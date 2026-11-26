"""
Rangawa backend: Flask + SQLAlchemy.

  * Serves the storefront from ./static
  * JSON API under /api  (products, auth, orders, payments, contact, newsletter, admin)
  * SQLite by default, PostgreSQL in the cloud (set DATABASE_URL)
  * Prices, discounts, shipping and stock are ALWAYS computed here, never trusted from the browser
  * Card / UPI details never touch this server: online payments use Razorpay Checkout
"""
import hashlib
import hmac
import os
import re
import secrets
from datetime import datetime, timedelta, timezone
from functools import wraps
from urllib.parse import urlparse

import click
import requests
from flask import Flask, jsonify, request, send_from_directory, session
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_sqlalchemy import SQLAlchemy
from werkzeug.middleware.proxy_fix import ProxyFix
from werkzeug.security import check_password_hash, generate_password_hash

try:  # optional: load a local .env file during development
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")

db = SQLAlchemy()
limiter = Limiter(key_func=get_remote_address, storage_uri="memory://")

# ---------------------------------------------------------------- business rules
SIZES = ("XS", "S", "M", "L", "XL")
FREE_SHIP_MIN = 3499
SHIP_FEE = 99
PROMOS = {"RANGA10": 0.10, "FESTIVE15": 0.15}
ORDER_STATUSES = ("pending_payment", "placed", "paid", "packed", "shipped", "delivered", "cancelled", "refund_due")
PAYMENT_HOLD_MINUTES = 30      # unpaid online orders release their stock after this long
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def normalize_db_url(url):
    """Cloud hosts hand out postgres:// or postgresql:// URLs; SQLAlchemy needs to be told which driver to use."""
    for prefix in ("postgres://", "postgresql://"):
        if url.startswith(prefix):
            return "postgresql+psycopg2://" + url[len(prefix):]
    return url


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


# ---------------------------------------------------------------- models
class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    is_admin = db.Column(db.Boolean, default=False, nullable=False)
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email, "is_admin": self.is_admin}


class Product(db.Model):
    __tablename__ = "products"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    cat = db.Column(db.String(20), nullable=False)          # men | women | unisex
    type = db.Column(db.String(20), nullable=False)
    price = db.Column(db.Integer, nullable=False)           # whole rupees
    old_price = db.Column(db.Integer)
    base = db.Column(db.String(9), nullable=False)          # illustration colours (swap for image_url later)
    a = db.Column(db.String(9), nullable=False)
    b = db.Column(db.String(9), nullable=False)
    pat = db.Column(db.String(20), nullable=False)
    bg = db.Column(db.String(9), nullable=False)
    tag = db.Column(db.String(20), default="", nullable=False)
    stock = db.Column(db.Integer, default=0, nullable=False)
    craft = db.Column(db.String(160), default="")
    desc = db.Column(db.Text, default="")

    def to_dict(self):
        return {"id": self.id, "name": self.name, "cat": self.cat, "type": self.type, "price": self.price,
                "old": self.old_price, "base": self.base, "a": self.a, "b": self.b, "pat": self.pat,
                "bg": self.bg, "tag": self.tag, "stock": self.stock, "craft": self.craft, "desc": self.desc}


class Order(db.Model):
    __tablename__ = "orders"
    id = db.Column(db.Integer, primary_key=True)
    number = db.Column(db.String(16), unique=True, nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), index=True)
    name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(10), nullable=False)
    address = db.Column(db.String(240), nullable=False)
    city = db.Column(db.String(80), nullable=False)
    state = db.Column(db.String(80), nullable=False)
    pin = db.Column(db.String(6), nullable=False)
    payment_method = db.Column(db.String(10), nullable=False)    # cod | online
    status = db.Column(db.String(20), nullable=False, default="placed", index=True)
    promo = db.Column(db.String(20))
    subtotal = db.Column(db.Integer, nullable=False)
    discount = db.Column(db.Integer, nullable=False, default=0)
    shipping = db.Column(db.Integer, nullable=False, default=0)
    total = db.Column(db.Integer, nullable=False)
    rzp_order_id = db.Column(db.String(40))
    rzp_payment_id = db.Column(db.String(40))
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)
    items = db.relationship("OrderItem", backref="order", cascade="all, delete-orphan", lazy="selectin")

    def to_dict(self):
        eta = self.created_at + timedelta(days=5)
        return {"id": self.id, "number": self.number, "status": self.status, "payment": self.payment_method,
                "name": self.name, "email": self.email, "phone": self.phone,
                "address": f"{self.address}, {self.city}, {self.state} {self.pin}",
                "subtotal": self.subtotal, "discount": self.discount, "shipping": self.shipping,
                "total": self.total, "promo": self.promo, "created_at": self.created_at.isoformat() + "Z",
                "eta": f"{eta.day} {eta.strftime('%b')}",
                "items": [i.to_dict() for i in self.items]}


class OrderItem(db.Model):
    __tablename__ = "order_items"
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), nullable=False, index=True)
    product_id = db.Column(db.Integer, db.ForeignKey("products.id"), nullable=False)
    name = db.Column(db.String(120), nullable=False)      # snapshot: history survives later edits
    size = db.Column(db.String(3), nullable=False)
    qty = db.Column(db.Integer, nullable=False)
    unit_price = db.Column(db.Integer, nullable=False)

    def to_dict(self):
        return {"product_id": self.product_id, "name": self.name, "size": self.size,
                "qty": self.qty, "unit_price": self.unit_price}


class Message(db.Model):
    __tablename__ = "messages"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    body = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)


class Subscriber(db.Model):
    __tablename__ = "subscribers"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)


# ---------------------------------------------------------------- seed data
SEED = [
    (1, "Kalamkari Oversized Tee", "men", "tee", 1599, None, "#b4492b", "#f3ede2", "#d8a03a", "buta", "#ebcfbe", "NEW", 40, "Hand-block printed in Machilipatnam", "A heavyweight 240gsm boxy tee carrying a Kalamkari-inspired buta print. Drop shoulders, ribbed neck, pre-washed so it feels lived in from day one."),
    (2, "Ajrakh Boxy Shirt", "men", "shirt", 2799, 3299, "#2b3a67", "#f3ede2", "#b4492b", "ajrakh", "#e7dccb", "SALE", 40, "Natural indigo, resist-dyed in Kutch", "Camp-collar shirt in breathable cotton with a geometric Ajrakh pattern. Wear it open over a tee or buttoned up to the neck."),
    (3, "Bandhani Hoodie", "unisex", "hoodie", 3599, None, "#d8a03a", "#b4492b", "#171310", "bandhani", "#f3ede2", "LIMITED", 6, "Tie-dyed dot by dot in Jamnagar", "420gsm brushed fleece, oversized fit, and a tie-dye dot pattern that is different on every piece. Kangaroo pocket, double-layer hood."),
    (4, "Kantha Stitch Bomber", "unisex", "jacket", 6299, None, "#5f6b4a", "#f3ede2", "#d8a03a", "kantha", "#ebcfbe", "LIMITED", 4, "Running-stitch quilting from Bengal", "A bomber quilted with kantha running stitches in contrast thread. Satin lining, ribbed cuffs, brass snap closures."),
    (5, "Dhoti Cargo Pants", "men", "pants", 3199, None, "#e7dccb", "#171310", "#b4492b", "stripe", "#ebcfbe", "", 40, "Draped dhoti cut, cargo utility", "The drape of a dhoti meets cargo pockets. Wide leg, tapered ankle with toggles, and a pull-on waist that works with everything."),
    (6, "Mirror-Work Crop Kurta", "women", "crop", 2299, None, "#b4492b", "#d8a03a", "#f3ede2", "mandala", "#f3ede2", "NEW", 40, "Shisha mirror embroidery", "A cropped boxy kurta with mandala motifs and hand-set mirrors. Pair with the Patiala joggers for a full fit."),
    (7, "Lehenga Street Skirt", "women", "skirt", 2699, 3199, "#2b3a67", "#d8a03a", "#f3ede2", "mandala", "#ebcfbe", "SALE", 40, "Panelled for twirl, cut for the street", "A tiered midi skirt with a lehenga sweep and an elasticated waist. Moves like festival wear, wears like denim."),
    (8, "Chikankari Longline Kurta", "women", "kurta", 3099, None, "#f3ede2", "#171310", "#b4492b", "chevron", "#e7dccb", "", 40, "Shadow-work embroidery from Lucknow", "An ivory longline kurta with chikankari-style chevron embroidery. Side slits, mandarin collar, easy on the shoulders."),
    (9, "Nehru Puffer Jacket", "men", "jacket", 5799, 6799, "#171310", "#d8a03a", "#b4492b", "chevron", "#e7dccb", "NEW", 40, "Quilted with a mandarin Nehru collar", "A lightweight puffer with a Nehru collar and gold chevron quilting. Water-resistant shell, hidden zip pockets."),
    (10, "Jaipur Block-Print Kurta", "women", "kurta", 3499, None, "#5f6b4a", "#f3ede2", "#d8a03a", "buta", "#f3ede2", "", 40, "Hand-block printed in Sanganer", "A relaxed kurta dress with an all-over hand-block buta print. Throw on sneakers and a puffer and you are done."),
    (11, "Patiala Joggers", "unisex", "pants", 2399, None, "#d8a03a", "#171310", "#f3ede2", "stripe", "#ebcfbe", "NEW", 40, "Pleated Patiala volume, jogger cuff", "Pleated, gathered and cuffed. Soft cotton-linen with an elasticated waist and side pockets."),
    (12, "Phulkari Stole", "unisex", "stole", 1299, None, "#b4492b", "#d8a03a", "#f3ede2", "ajrakh", "#e7dccb", "", 40, "Inspired by Punjab Phulkari", "An oversized woven stole with a geometric Phulkari-style border. Wear as a scarf, a shawl or a bag charm."),
]


def seed_products():
    if Product.query.count():
        return
    for (pid, name, cat, typ, price, old, base, a, b, pat, bg, tag, stock, craft, desc) in SEED:
        db.session.add(Product(id=pid, name=name, cat=cat, type=typ, price=price, old_price=old, base=base,
                               a=a, b=b, pat=pat, bg=bg, tag=tag, stock=stock, craft=craft, desc=desc))
    db.session.commit()


# ---------------------------------------------------------------- helpers
def err(message, code=400, fields=None):
    body = {"error": message}
    if fields:
        body["fields"] = fields
    return jsonify(body), code


def text(value, maxlen):
    return value.strip()[:maxlen] if isinstance(value, str) else ""


def current_user():
    uid = session.get("uid")
    return db.session.get(User, uid) if uid else None


def login_required(fn):
    @wraps(fn)
    def wrapper(*a, **kw):
        user = current_user()
        if not user:
            return err("Please sign in first", 401)
        return fn(user, *a, **kw)
    return wrapper


def admin_required(fn):
    @wraps(fn)
    def wrapper(*a, **kw):
        user = current_user()
        if not user:
            return err("Please sign in first", 401)
        if not user.is_admin:
            return err("Admins only", 403)
        return fn(*a, **kw)
    return wrapper


def validate_customer(c):
    """Returns (clean_dict, errors_by_field)."""
    c = c if isinstance(c, dict) else {}
    out = {k: text(c.get(k), n) for k, n in
           (("name", 80), ("email", 120), ("phone", 10), ("address", 240), ("city", 80), ("state", 80), ("pin", 6))}
    errors = {}
    if len(out["name"]) < 2: errors["name"] = "Enter your full name"
    if not EMAIL_RE.match(out["email"]): errors["email"] = "Enter a valid email"
    if not re.fullmatch(r"[6-9]\d{9}", out["phone"]): errors["phone"] = "Enter a 10-digit mobile number"
    if not re.fullmatch(r"\d{6}", out["pin"]): errors["pin"] = "Enter a 6-digit PIN code"
    for k in ("address", "city", "state"):
        if len(out[k]) < 2: errors[k] = "Required"
    out["email"] = out["email"].lower()
    return out, errors


def reserve_stock(product_id, qty):
    """Atomic 'decrement if enough left' so two buyers can't both take the last piece."""
    n = Product.query.filter(Product.id == product_id, Product.stock >= qty).update(
        {"stock": Product.stock - qty}, synchronize_session=False)
    return n == 1


def release_order(order):
    for item in order.items:
        Product.query.filter_by(id=item.product_id).update({"stock": Product.stock + item.qty}, synchronize_session=False)
    order.status = "cancelled"


def release_stale_reservations():
    cutoff = utcnow() - timedelta(minutes=PAYMENT_HOLD_MINUTES)
    for o in Order.query.filter(Order.status == "pending_payment", Order.created_at < cutoff).all():
        release_order(o)
    db.session.commit()


def rzp_create_order(app, amount_paise, receipt):
    r = requests.post("https://api.razorpay.com/v1/orders",
                      auth=(app.config["RAZORPAY_KEY_ID"], app.config["RAZORPAY_KEY_SECRET"]),
                      json={"amount": amount_paise, "currency": "INR", "receipt": receipt}, timeout=10)
    r.raise_for_status()
    return r.json()["id"]


def rzp_signature_ok(secret, rzp_order_id, payment_id, signature):
    expected = hmac.new(secret.encode(), f"{rzp_order_id}|{payment_id}".encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature or "")


# ---------------------------------------------------------------- app factory
def create_app(test_config=None):
    app = Flask(__name__, static_folder=STATIC_DIR, static_url_path="")
    production = os.getenv("APP_ENV") == "production"

    db_url = os.getenv("DATABASE_URL") or "sqlite:///" + os.path.join(BASE_DIR, "rangawa.db")

    secret = os.getenv("SECRET_KEY")
    if production and not secret:
        raise RuntimeError("SECRET_KEY must be set when APP_ENV=production")

    app.config.update(
        SECRET_KEY=secret or "dev-only-change-me",
        SQLALCHEMY_DATABASE_URI=db_url,
        SQLALCHEMY_ENGINE_OPTIONS={"pool_pre_ping": True},
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=production,
        PERMANENT_SESSION_LIFETIME=timedelta(days=14),
        MAX_CONTENT_LENGTH=64 * 1024,
        ADMIN_EMAIL=(os.getenv("ADMIN_EMAIL") or "").strip().lower(),
        RAZORPAY_KEY_ID=os.getenv("RAZORPAY_KEY_ID") or "",
        RAZORPAY_KEY_SECRET=os.getenv("RAZORPAY_KEY_SECRET") or "",
        RAZORPAY_WEBHOOK_SECRET=os.getenv("RAZORPAY_WEBHOOK_SECRET") or "",
    )
    if test_config:
        app.config.update(test_config)
    app.config["SQLALCHEMY_DATABASE_URI"] = normalize_db_url(app.config["SQLALCHEMY_DATABASE_URI"])

    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)   # correct IP/HTTPS behind a cloud proxy
    db.init_app(app)
    limiter.init_app(app)

    with app.app_context():
        db.create_all()
        seed_products()

    def razorpay_on():
        return bool(app.config["RAZORPAY_KEY_ID"] and app.config["RAZORPAY_KEY_SECRET"])

    # ---- security: CSRF guard + headers
    @app.before_request
    def api_guard():
        if not request.path.startswith("/api/"):
            return None
        if request.method in ("POST", "PUT", "PATCH", "DELETE"):
            origin = request.headers.get("Origin")
            if origin and urlparse(origin).netloc != request.host:
                return err("Cross-site request blocked", 403)
            if not request.is_json:
                return err("Send JSON (Content-Type: application/json)", 415)
        return None

    @app.after_request
    def headers(resp):
        resp.headers.setdefault("X-Content-Type-Options", "nosniff")
        resp.headers.setdefault("X-Frame-Options", "DENY")
        resp.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        if request.path.startswith("/api/"):
            resp.headers["Cache-Control"] = "no-store"
        if production and request.is_secure:
            resp.headers.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
        return resp

    @app.errorhandler(404)
    def not_found(_e):
        if request.path.startswith("/api/"):
            return err("Not found", 404)
        return send_from_directory(STATIC_DIR, "index.html")

    @app.errorhandler(429)
    def too_many(_e):
        return err("Too many requests. Please slow down and try again shortly.", 429)

    @app.errorhandler(413)
    def too_big(_e):
        return err("Request too large", 413)

    # ---- pages
    @app.get("/")
    def index():
        return send_from_directory(STATIC_DIR, "index.html")

    @app.get("/admin")
    def admin_page():
        return send_from_directory(STATIC_DIR, "admin.html")

    @app.get("/healthz")
    def healthz():
        db.session.execute(db.text("SELECT 1"))
        return jsonify(status="ok")

    # ---- public API
    @app.get("/api/config")
    def config():
        return jsonify(free_ship_min=FREE_SHIP_MIN, ship_fee=SHIP_FEE, promos=PROMOS,
                       razorpay_key=app.config["RAZORPAY_KEY_ID"] if razorpay_on() else None)

    @app.get("/api/products")
    def products():
        return jsonify([p.to_dict() for p in Product.query.order_by(Product.id).all()])

    # ---- auth
    @app.get("/api/auth/me")
    def me():
        u = current_user()
        return jsonify(user=u.to_dict() if u else None)

    @app.post("/api/auth/register")
    @limiter.limit("10/hour")
    def register():
        d = request.get_json(silent=True) or {}
        name, email, pw = text(d.get("name"), 80), text(d.get("email"), 120).lower(), d.get("password")
        fields = {}
        if len(name) < 2: fields["name"] = "Enter your name"
        if not EMAIL_RE.match(email): fields["email"] = "Enter a valid email"
        if not isinstance(pw, str) or not 8 <= len(pw) <= 128: fields["password"] = "Password must be 8 to 128 characters"
        if fields:
            return err(next(iter(fields.values())), 400, fields)
        if User.query.filter_by(email=email).first():
            return err("An account with this email already exists", 409, {"email": "Already registered"})
        u = User(name=name, email=email, password_hash=generate_password_hash(pw),
                 is_admin=bool(app.config["ADMIN_EMAIL"]) and email == app.config["ADMIN_EMAIL"])
        db.session.add(u)
        db.session.commit()
        session.clear()
        session["uid"] = u.id
        session.permanent = True
        return jsonify(user=u.to_dict()), 201

    @app.post("/api/auth/login")
    @limiter.limit("20/hour")
    def login():
        d = request.get_json(silent=True) or {}
        email, pw = text(d.get("email"), 120).lower(), d.get("password")
        u = User.query.filter_by(email=email).first()
        # always run a hash check so response time doesn't reveal whether the email exists
        ok = check_password_hash(u.password_hash if u else generate_password_hash("x"), pw if isinstance(pw, str) else "")
        if not (u and ok):
            return err("Incorrect email or password", 401)
        if app.config["ADMIN_EMAIL"] and email == app.config["ADMIN_EMAIL"] and not u.is_admin:
            u.is_admin = True
            db.session.commit()
        session.clear()
        session["uid"] = u.id
        session.permanent = True
        return jsonify(user=u.to_dict())

    @app.post("/api/auth/logout")
    def logout():
        session.clear()
        return jsonify(ok=True)

    # ---- orders
    @app.post("/api/orders")
    @limiter.limit("30/hour")
    def create_order():
        d = request.get_json(silent=True) or {}
        release_stale_reservations()

        customer, cust_errors = validate_customer(d.get("customer"))
        if cust_errors:
            return err("Please check your delivery details", 400, cust_errors)

        method = d.get("payment")
        if method not in ("cod", "online"):
            return err("Choose a payment method")
        if method == "online" and not razorpay_on():
            return err("Online payments are not enabled yet. Please choose cash on delivery.")

        raw = d.get("items")
        if not isinstance(raw, list) or not 0 < len(raw) <= 30:
            return err("Your bag is empty")
        lines = {}
        for it in raw:
            try:
                pid, size, qty = int(it["id"]), it["size"], int(it["qty"])
            except (KeyError, TypeError, ValueError):
                return err("Invalid item in bag")
            if size not in SIZES or not 1 <= qty <= 10:
                return err("Invalid size or quantity")
            lines[(pid, size)] = lines.get((pid, size), 0) + qty

        prods = {p.id: p for p in Product.query.filter(Product.id.in_({k[0] for k in lines})).all()}
        if any(pid not in prods for pid, _ in lines):
            return err("One of the items is no longer available")

        subtotal = sum(prods[pid].price * qty for (pid, _), qty in lines.items())
        promo = text(d.get("promo"), 20).upper() or None
        if promo and promo not in PROMOS:
            return err("That promo code is not valid", 400, {"promo": "Invalid code"})
        discount = round(subtotal * PROMOS[promo]) if promo else 0
        shipping = 0 if subtotal - discount >= FREE_SHIP_MIN else SHIP_FEE
        total = subtotal - discount + shipping

        user = current_user()
        order = Order(number="RG-" + secrets.token_hex(3).upper(), user_id=user.id if user else None,
                      payment_method=method, status="placed" if method == "cod" else "pending_payment",
                      promo=promo, subtotal=subtotal, discount=discount, shipping=shipping, total=total, **customer)
        db.session.add(order)

        per_product = {}
        for (pid, size), qty in lines.items():
            order.items.append(OrderItem(product_id=pid, name=prods[pid].name, size=size, qty=qty,
                                         unit_price=prods[pid].price))
            per_product[pid] = per_product.get(pid, 0) + qty
        for pid, qty in per_product.items():
            if not reserve_stock(pid, qty):
                db.session.rollback()
                left = db.session.get(Product, pid).stock
                msg = f"Sorry, {prods[pid].name} is sold out" if left <= 0 else f"Only {left} left of {prods[pid].name}"
                return err(msg, 409)

        payload = {}
        if method == "online":
            try:
                order.rzp_order_id = rzp_create_order(app, total * 100, order.number)
            except Exception:
                app.logger.exception("Razorpay order creation failed")
                db.session.rollback()
                return err("Could not start the payment. Please try again.", 502)
            payload["razorpay"] = {"key": app.config["RAZORPAY_KEY_ID"], "order_id": order.rzp_order_id,
                                   "amount": total * 100}
        db.session.commit()
        return jsonify(order=order.to_dict(), **payload), 201

    @app.post("/api/payments/verify")
    @limiter.limit("60/hour")
    def verify_payment():
        d = request.get_json(silent=True) or {}
        order = Order.query.filter_by(number=text(d.get("order_number"), 16)).first()
        if not order or order.payment_method != "online" or not order.rzp_order_id:
            return err("Order not found", 404)
        if order.status == "paid":
            return jsonify(order=order.to_dict())
        if order.status != "pending_payment":
            return err("This order can no longer be paid", 409)
        rzp_order_id, pay_id = text(d.get("razorpay_order_id"), 40), text(d.get("razorpay_payment_id"), 40)
        if rzp_order_id != order.rzp_order_id or not rzp_signature_ok(
                app.config["RAZORPAY_KEY_SECRET"], rzp_order_id, pay_id, text(d.get("razorpay_signature"), 128)):
            return err("Payment verification failed", 400)
        order.status, order.rzp_payment_id = "paid", pay_id
        db.session.commit()
        return jsonify(order=order.to_dict())

    @app.post("/api/payments/cancel")
    @limiter.limit("60/hour")
    def cancel_payment():
        d = request.get_json(silent=True) or {}
        order = Order.query.filter_by(number=text(d.get("order_number"), 16)).first()
        if order and order.status == "pending_payment":      # never touches paid orders
            release_order(order)
            db.session.commit()
        return jsonify(ok=True)

    @app.post("/api/payments/webhook")
    def razorpay_webhook():
        """Razorpay calls this server-to-server, so a paid order is never lost if the customer closes the tab
        before the browser confirms. Set the same secret in the Razorpay dashboard (Webhooks)."""
        secret = app.config["RAZORPAY_WEBHOOK_SECRET"]
        raw = request.get_data()
        expected = hmac.new(secret.encode(), raw, hashlib.sha256).hexdigest() if secret else ""
        if not secret or not hmac.compare_digest(expected, request.headers.get("X-Razorpay-Signature", "")):
            return err("Invalid signature", 400)
        event = request.get_json(silent=True) or {}
        if event.get("event") not in ("order.paid", "payment.captured"):
            return jsonify(ok=True)
        pay = (((event.get("payload") or {}).get("payment") or {}).get("entity")) or {}
        rzp_order_id, pay_id = pay.get("order_id"), pay.get("id")
        order = Order.query.filter_by(rzp_order_id=rzp_order_id).first() if rzp_order_id else None
        if not order or order.status not in ("pending_payment", "cancelled"):
            return jsonify(ok=True)                               # already handled
        if order.status == "pending_payment":
            order.status = "paid"
        elif all(reserve_stock(i.product_id, i.qty) for i in order.items):
            order.status = "paid"                                 # was auto-cancelled but money arrived: take stock back
        else:
            db.session.rollback()                                 # undo partial re-reservation
            order = Order.query.filter_by(rzp_order_id=rzp_order_id).first()
            order.status = "refund_due"                           # paid but stock gone: admin must refund
        order.rzp_payment_id = pay_id
        db.session.commit()
        return jsonify(ok=True)

    @app.get("/api/orders")
    @login_required
    def my_orders(user):
        rows = Order.query.filter_by(user_id=user.id).order_by(Order.created_at.desc()).limit(50).all()
        return jsonify([o.to_dict() for o in rows])

    # ---- contact + newsletter
    @app.post("/api/contact")
    @limiter.limit("5/hour")
    def contact():
        d = request.get_json(silent=True) or {}
        name, email, body = text(d.get("name"), 80), text(d.get("email"), 120), text(d.get("msg"), 2000)
        fields = {}
        if len(name) < 2: fields["name"] = "Enter your name"
        if not EMAIL_RE.match(email): fields["email"] = "Enter a valid email"
        if len(body) < 5: fields["msg"] = "Write us a few words"
        if fields:
            return err(next(iter(fields.values())), 400, fields)
        db.session.add(Message(name=name, email=email.lower(), body=body))
        db.session.commit()
        return jsonify(ok=True), 201

    @app.post("/api/newsletter")
    @limiter.limit("10/hour")
    def newsletter():
        email = text((request.get_json(silent=True) or {}).get("email"), 120).lower()
        if not EMAIL_RE.match(email):
            return err("Enter a valid email", 400, {"email": "Invalid"})
        if not Subscriber.query.filter_by(email=email).first():
            db.session.add(Subscriber(email=email))
            db.session.commit()
        return jsonify(ok=True), 201

    # ---- admin
    @app.get("/api/admin/orders")
    @admin_required
    def admin_orders():
        rows = Order.query.order_by(Order.created_at.desc()).limit(200).all()
        return jsonify([o.to_dict() for o in rows])

    @app.patch("/api/admin/orders/<int:oid>")
    @admin_required
    def admin_update_order(oid):
        order = db.session.get(Order, oid)
        status = (request.get_json(silent=True) or {}).get("status")
        if not order:
            return err("Order not found", 404)
        if status not in ORDER_STATUSES:
            return err("Invalid status")
        if status == "cancelled" and order.status != "cancelled":
            release_order(order)                              # put the stock back
        elif order.status == "cancelled":
            return err("Cancelled orders cannot be reopened", 409)
        else:
            order.status = status
        db.session.commit()
        return jsonify(order=order.to_dict())

    @app.get("/api/admin/messages")
    @admin_required
    def admin_messages():
        rows = Message.query.order_by(Message.created_at.desc()).limit(100).all()
        return jsonify([{"id": m.id, "name": m.name, "email": m.email, "body": m.body,
                         "created_at": m.created_at.isoformat() + "Z"} for m in rows])

    @app.patch("/api/admin/products/<int:pid>")
    @admin_required
    def admin_update_product(pid):
        p = db.session.get(Product, pid)
        d = request.get_json(silent=True) or {}
        if not p:
            return err("Product not found", 404)
        for field, col in (("stock", "stock"), ("price", "price")):
            if field in d:
                if not isinstance(d[field], int) or isinstance(d[field], bool) or d[field] < 0 or d[field] > 10_000_000:
                    return err(f"Invalid {field}")
                setattr(p, col, d[field])
        db.session.commit()
        return jsonify(product=p.to_dict())

    # ---- CLI helpers:  flask --app wsgi init-db | make-admin you@example.com
    @app.cli.command("init-db")
    def init_db_cmd():
        db.create_all()
        seed_products()
        click.echo("Database ready.")

    @app.cli.command("make-admin")
    @click.argument("email")
    def make_admin_cmd(email):
        u = User.query.filter_by(email=email.strip().lower()).first()
        if not u:
            raise click.ClickException("No user with that email. Register on the site first.")
        u.is_admin = True
        db.session.commit()
        click.echo(f"{u.email} is now an admin.")

    return app


if __name__ == "__main__":
    create_app().run(debug=True, port=int(os.getenv("PORT", 5000)))
