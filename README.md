# Rangawa: ethnic streetwear store (storefront + backend)

```
rangawa/
├── app.py            Flask API: products, accounts, orders, stock, Razorpay payments, admin, contact
├── wsgi.py           entry point for production servers (gunicorn wsgi:app)
├── static/           the storefront (index.html, style.css, app.js) + admin.html
├── tests/            14 automated tests (pytest)
├── requirements.txt  pinned Python packages
├── Dockerfile        container image
├── render.yaml       one-click deploy to Render (web service + Postgres)
├── compose.yaml      own-server deploy: app + Postgres + automatic HTTPS (Caddy)
└── .env.example      configuration template
```

## 1. Run it on your computer

```bash
cd rangawa
python -m venv .venv && source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                     # then edit ADMIN_EMAIL (and SECRET_KEY)
python app.py                                            # http://localhost:5000
```

* Register on the site with your `ADMIN_EMAIL`, then open **http://localhost:5000/admin** to see orders, change status, edit stock and prices, and read contact messages.
* Run the tests: `python -m pytest -q tests`
* The SQLite file `rangawa.db` is created automatically with the 12 starter products.
* Opening `static/index.html` directly (no server) still works as a demo with local data. Accounts/orders need the server.

## 2. What the backend does

| Concern | How it's handled |
|---|---|
| Prices, discounts, shipping | **Always calculated on the server**; the browser only sends item ids, sizes, quantities |
| Stock | Atomic reservation so two buyers can't take the last piece. Unpaid online orders release stock after 30 minutes |
| Accounts | Passwords hashed (never stored plain), HttpOnly + SameSite session cookie, Secure in production |
| Card / UPI data | **Never touches your server.** Customers pay inside Razorpay's own window |
| Payment proof | Razorpay signature verified server-side, plus a webhook so a paid order is never lost if the customer closes the tab |
| Abuse | Rate limits on login/register/orders/contact, CSRF origin check, JSON-only API, security headers |
| Admin | `/admin` is limited to the `ADMIN_EMAIL` account |

API: `GET /api/products` · `GET /api/config` · `POST /api/auth/{register,login,logout}` · `GET /api/auth/me` · `POST /api/orders` · `GET /api/orders` (mine) · `POST /api/payments/{verify,cancel,webhook}` · `POST /api/{contact,newsletter}` · `/api/admin/*`

## 3. Put it on the cloud

You need: the project in a **GitHub** repository (`git init`, commit, push). `.env` and `*.db` are already in `.gitignore`.

### Option A: Render (easiest, good for a first launch)

1. Push the project to GitHub.
2. On [render.com](https://render.com): **New → Blueprint** → pick your repo. It reads `render.yaml` and creates the web service and a PostgreSQL database.
3. When asked, set `ADMIN_EMAIL` to your email. Leave the Razorpay values empty for now (cash on delivery works without them).
4. Click **Apply**. In a few minutes you get a `https://….onrender.com` address with HTTPS.
5. Open it, register with your admin email, then visit `/admin`.
6. Own domain: Render dashboard → your service → **Settings → Custom Domains**, then add the DNS record it shows.

Free plans are fine for testing but they sleep when idle and free databases are limited. Check Render's current plan limits and use a paid plan for a real shop.

### Option B: Your own server (AWS Lightsail/EC2, DigitalOcean, any Ubuntu VPS)

1. Create an Ubuntu server and point your domain's **A record** at its IP. Open ports 80 and 443.
2. On the server:
   ```bash
   sudo apt update && sudo apt install -y docker.io docker-compose-v2 git
   git clone <your-repo-url> rangawa && cd rangawa
   cp .env.example .env && nano .env      # set SECRET_KEY, DB_PASSWORD, DOMAIN, ADMIN_EMAIL
   sudo docker compose up -d --build
   ```
3. Caddy gets a free HTTPS certificate automatically. Visit `https://your-domain`.
4. Update later: `git pull && sudo docker compose up -d --build`
5. **Back up the database**: `sudo docker compose exec db pg_dump -U rangawa rangawa > backup-$(date +%F).sql`

## 4. Turn on real payments (Razorpay)

1. Create a Razorpay account and, in **Test mode**, copy the API Key ID and Secret.
2. Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to your environment (Render: service → Environment). The checkout now shows **Pay online** (UPI / cards / netbanking) next to cash on delivery.
3. Razorpay dashboard → **Settings → Webhooks → Add**:
   URL `https://YOUR-DOMAIN/api/payments/webhook`, events `payment.captured` and `order.paid`, and a secret of your choice. Put the same secret in `RAZORPAY_WEBHOOK_SECRET`.
4. Test with Razorpay's test card/UPI details. When ready, complete their KYC to get **Live keys** and swap them in.

## 5. Before you tell customers

- [ ] Replace the placeholder policy text (`#/policies`), address and contact details with real, reviewed ones (Razorpay checks these)
- [ ] Replace the illustrated garments with real photos (add an `image_url` column, or upload to your host)
- [ ] `SECRET_KEY` set to a long random value, `.env` never committed
- [ ] Regular database backups
- [ ] Order emails (e.g. via Resend, SendGrid or SES). Not included yet: add a `send_email()` call after an order is placed
- [ ] Later schema changes: add [Flask-Migrate](https://flask-migrate.readthedocs.io). Right now tables are created once with `create_all`
- [ ] Taxes/GST invoices if you're registered
