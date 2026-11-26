import hashlib
import hmac
import os
import sys

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import app as shop  # noqa: E402

CUSTOMER = {"name": "Mariam Khan", "email": "m@example.com", "phone": "9876543210",
            "address": "12 Road No 36", "city": "Hyderabad", "state": "Telangana", "pin": "500033"}


@pytest.fixture()
def client():
    # Set TEST_DATABASE_URL=postgresql://... to run the same tests against PostgreSQL
    app = shop.create_app({"TESTING": True, "SQLALCHEMY_DATABASE_URI": os.getenv("TEST_DATABASE_URL", "sqlite:///:memory:"),
                           "RATELIMIT_ENABLED": False, "ADMIN_EMAIL": "boss@example.com",
                           "RAZORPAY_KEY_ID": "rzp_test_x", "RAZORPAY_KEY_SECRET": "topsecret"})
    c = app.test_client()
    c.app = app
    yield c
    with app.app_context():
        shop.db.session.remove()
        shop.db.drop_all()


def order(client, items, payment="cod", promo=None, customer=None):
    body = {"items": items, "payment": payment, "customer": customer or CUSTOMER}
    if promo:
        body["promo"] = promo
    return client.post("/api/orders", json=body)


def stock(client, pid):
    return next(p for p in client.get("/api/products").json if p["id"] == pid)["stock"]


def test_products_and_config(client):
    assert len(client.get("/api/products").json) == 12
    cfg = client.get("/api/config").json
    assert cfg["free_ship_min"] == 3499 and cfg["razorpay_key"] == "rzp_test_x"


def test_server_computes_totals_and_decrements_stock(client):
    r = order(client, [{"id": 1, "size": "M", "qty": 2}])           # 2 x 1599 = 3198, under free-ship line
    assert r.status_code == 201
    o = r.json["order"]
    assert (o["subtotal"], o["shipping"], o["total"], o["status"]) == (3198, 99, 3297, "placed")
    assert stock(client, 1) == 38


def test_promo_and_free_shipping(client):
    o = order(client, [{"id": 4, "size": "L", "qty": 1}], promo="ranga10").json["order"]   # 6299 - 10%
    assert (o["discount"], o["shipping"], o["total"]) == (630, 0, 5669)
    assert order(client, [{"id": 1, "size": "M", "qty": 1}], promo="FAKE").status_code == 400


def test_rejects_bad_input(client):
    assert order(client, []).status_code == 400
    assert order(client, [{"id": 999, "size": "M", "qty": 1}]).status_code == 400
    assert order(client, [{"id": 1, "size": "XXL", "qty": 1}]).status_code == 400
    assert order(client, [{"id": 1, "size": "M", "qty": 0}]).status_code == 400
    assert order(client, [{"id": 1, "size": "M", "qty": 99}]).status_code == 400
    bad = dict(CUSTOMER, phone="123", pin="12")
    r = order(client, [{"id": 1, "size": "M", "qty": 1}], customer=bad)
    assert r.status_code == 400 and {"phone", "pin"} <= set(r.json["fields"])


def test_cannot_oversell(client):
    assert stock(client, 4) == 4
    assert order(client, [{"id": 4, "size": "M", "qty": 5}]).status_code == 409
    assert stock(client, 4) == 4                                     # failed order reserved nothing
    for _ in range(2):
        assert order(client, [{"id": 4, "size": "M", "qty": 2}]).status_code == 201
    r = order(client, [{"id": 4, "size": "M", "qty": 1}])
    assert r.status_code == 409 and "sold out" in r.json["error"].lower()


def test_auth_and_order_history_isolated(client):
    assert client.get("/api/orders").status_code == 401
    r = client.post("/api/auth/register", json={"name": "Asha", "email": "Asha@Example.com", "password": "longenough1"})
    assert r.status_code == 201 and r.json["user"]["email"] == "asha@example.com" and not r.json["user"]["is_admin"]
    assert client.post("/api/auth/register", json={"name": "A", "email": "asha@example.com", "password": "longenough1"}).status_code in (400, 409)
    assert client.post("/api/auth/register", json={"name": "Asha", "email": "x@example.com", "password": "short"}).status_code == 400
    order(client, [{"id": 1, "size": "M", "qty": 1}])
    assert len(client.get("/api/orders").json) == 1
    client.post("/api/auth/logout", json={})
    assert client.get("/api/auth/me").json["user"] is None
    assert client.post("/api/auth/login", json={"email": "asha@example.com", "password": "wrong-password"}).status_code == 401
    assert client.post("/api/auth/login", json={"email": "asha@example.com", "password": "longenough1"}).status_code == 200
    other = client.application.test_client()                         # a different visitor sees nothing
    assert other.get("/api/orders").status_code == 401


def test_admin_permissions_and_cancel_restocks(client):
    order(client, [{"id": 1, "size": "M", "qty": 3}])
    assert client.get("/api/admin/orders").status_code == 401
    client.post("/api/auth/register", json={"name": "Asha", "email": "asha@example.com", "password": "longenough1"})
    assert client.get("/api/admin/orders").status_code == 403
    client.post("/api/auth/logout", json={})
    r = client.post("/api/auth/register", json={"name": "Boss", "email": "boss@example.com", "password": "longenough1"})
    assert r.json["user"]["is_admin"] is True
    orders = client.get("/api/admin/orders").json
    assert stock(client, 1) == 37
    assert client.patch(f"/api/admin/orders/{orders[0]['id']}", json={"status": "shipped"}).status_code == 200
    assert client.patch(f"/api/admin/orders/{orders[0]['id']}", json={"status": "nonsense"}).status_code == 400
    assert client.patch(f"/api/admin/orders/{orders[0]['id']}", json={"status": "cancelled"}).status_code == 200
    assert stock(client, 1) == 40
    assert client.patch("/api/admin/products/1", json={"stock": 5, "price": 1700}).status_code == 200
    assert client.patch("/api/admin/products/1", json={"stock": -1}).status_code == 400
    assert stock(client, 1) == 5


def test_csrf_guards(client):
    assert client.post("/api/newsletter", data="email=a@b.co").status_code == 415            # must be JSON
    r = client.post("/api/newsletter", json={"email": "a@b.co"}, headers={"Origin": "https://evil.example"})
    assert r.status_code == 403
    assert client.post("/api/newsletter", json={"email": "a@b.co"}).status_code == 201


def test_contact_and_newsletter(client):
    assert client.post("/api/contact", json={"name": "A", "email": "bad", "msg": "x"}).status_code == 400
    assert client.post("/api/contact", json={"name": "Asha", "email": "a@b.co", "msg": "Is this oversized?"}).status_code == 201
    assert client.post("/api/newsletter", json={"email": "a@b.co"}).status_code == 201
    assert client.post("/api/newsletter", json={"email": "a@b.co"}).status_code == 201       # idempotent
    assert client.post("/api/newsletter", json={"email": "nope"}).status_code == 400


def sign(order_id, pay_id, secret="topsecret"):
    return hmac.new(secret.encode(), f"{order_id}|{pay_id}".encode(), hashlib.sha256).hexdigest()


def test_online_payment_flow(client, monkeypatch):
    monkeypatch.setattr(shop, "rzp_create_order", lambda app, paise, receipt: "order_TEST123")
    r = order(client, [{"id": 3, "size": "M", "qty": 1}], payment="online")
    assert r.status_code == 201 and r.json["razorpay"]["amount"] == r.json["order"]["total"] * 100
    num = r.json["order"]["number"]
    assert r.json["order"]["status"] == "pending_payment" and stock(client, 3) == 5
    bad = client.post("/api/payments/verify", json={"order_number": num, "razorpay_order_id": "order_TEST123",
                                                    "razorpay_payment_id": "pay_1", "razorpay_signature": "forged"})
    assert bad.status_code == 400
    good = client.post("/api/payments/verify", json={"order_number": num, "razorpay_order_id": "order_TEST123",
                                                     "razorpay_payment_id": "pay_1", "razorpay_signature": sign("order_TEST123", "pay_1")})
    assert good.status_code == 200 and good.json["order"]["status"] == "paid"
    client.post("/api/payments/cancel", json={"order_number": num})                       # cannot cancel a paid order
    assert stock(client, 3) == 5


def test_abandoned_payment_releases_stock(client, monkeypatch):
    monkeypatch.setattr(shop, "rzp_create_order", lambda app, paise, receipt: "order_X")
    num = order(client, [{"id": 3, "size": "M", "qty": 2}], payment="online").json["order"]["number"]
    assert stock(client, 3) == 4
    client.post("/api/payments/cancel", json={"order_number": num})
    assert stock(client, 3) == 6
    # a pending order that is simply left alone expires after the hold time
    num2 = order(client, [{"id": 3, "size": "M", "qty": 1}], payment="online").json["order"]["number"]
    with client.application.app_context():
        from datetime import timedelta
        o = shop.Order.query.filter_by(number=num2).first()
        o.created_at = shop.utcnow() - timedelta(minutes=shop.PAYMENT_HOLD_MINUTES + 1)
        shop.db.session.commit()
    order(client, [{"id": 1, "size": "M", "qty": 1}])                                     # any new order triggers cleanup
    assert stock(client, 3) == 6


def test_online_disabled_without_keys():
    app = shop.create_app({"TESTING": True, "SQLALCHEMY_DATABASE_URI": os.getenv("TEST_DATABASE_URL", "sqlite:///:memory:"),
                           "RATELIMIT_ENABLED": False, "RAZORPAY_KEY_ID": "", "RAZORPAY_KEY_SECRET": ""})
    c = app.test_client()
    assert c.get("/api/config").json["razorpay_key"] is None
    assert c.post("/api/orders", json={"items": [{"id": 1, "size": "M", "qty": 1}], "payment": "online", "customer": CUSTOMER}).status_code == 400
    with app.app_context():
        shop.db.session.remove()
        shop.db.drop_all()


def test_pages_and_health(client):
    assert client.get("/").status_code == 200 and b"RANGAWA" in client.get("/").data
    assert client.get("/admin").status_code == 200
    assert client.get("/healthz").json == {"status": "ok"}
    assert client.get("/api/nope").status_code == 404


def test_webhook_recovers_paid_orders(client, monkeypatch):
    client.application.config["RAZORPAY_WEBHOOK_SECRET"] = "whsec"
    monkeypatch.setattr(shop, "rzp_create_order", lambda app, paise, receipt: "order_W1")

    def hook(rzp_order, pay_id, secret="whsec"):
        import json
        body = json.dumps({"event": "payment.captured", "payload": {"payment": {"entity": {"id": pay_id, "order_id": rzp_order}}}}).encode()
        sig = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
        return client.post("/api/payments/webhook", data=body, headers={"X-Razorpay-Signature": sig, "Content-Type": "application/json"})

    num = order(client, [{"id": 3, "size": "M", "qty": 1}], payment="online").json["order"]["number"]
    assert hook("order_W1", "pay_1", secret="wrong").status_code == 400                  # forged webhook rejected
    assert hook("order_W1", "pay_1").status_code == 200                                  # customer closed the tab; webhook still marks it paid
    with client.application.app_context():
        assert shop.Order.query.filter_by(number=num).first().status == "paid"

    # auto-cancelled (abandoned) but the money arrived anyway: stock is taken back
    monkeypatch.setattr(shop, "rzp_create_order", lambda app, paise, receipt: "order_W2")
    num2 = order(client, [{"id": 3, "size": "M", "qty": 1}], payment="online").json["order"]["number"]
    client.post("/api/payments/cancel", json={"order_number": num2})
    before = stock(client, 3)
    assert hook("order_W2", "pay_2").status_code == 200
    assert stock(client, 3) == before - 1
    with client.application.app_context():
        assert shop.Order.query.filter_by(number=num2).first().status == "paid"

    # cancelled, money arrived, and the piece is now gone: flag for refund instead of overselling
    monkeypatch.setattr(shop, "rzp_create_order", lambda app, paise, receipt: "order_W3")
    num3 = order(client, [{"id": 3, "size": "M", "qty": 1}], payment="online").json["order"]["number"]
    client.post("/api/payments/cancel", json={"order_number": num3})
    with client.application.app_context():
        shop.Product.query.filter_by(id=3).update({"stock": 0})
        shop.db.session.commit()
    assert hook("order_W3", "pay_3").status_code == 200
    with client.application.app_context():
        assert shop.Order.query.filter_by(number=num3).first().status == "refund_due"
    assert stock(client, 3) == 0
