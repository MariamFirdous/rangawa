# Rangawa

Rangawa is a full-stack demo storefront for contemporary Indian ethnic streetwear. It pairs a responsive, animated shopping experience with a Flask API for product data, customer accounts, inventory, orders, contact messages, and administration.

The storefront focuses on heritage craft and streetwear silhouettes: hand-block prints, Ajrakh, Bandhani, Kantha stitching, oversized fits, and limited product drops. It includes a seeded collection of 12 sample products with illustrated garments; replace the sample content and artwork before using the project as a real shop.

## Features

### Storefront

- Responsive single-page storefront with hash-based navigation.
- Home page featuring collections, a limited-drop countdown, bestsellers, craft information, a lookbook, and customer testimonials.
- Product catalog with Men, Women, Unisex, New, Limited, and Sale filters, price ranges, and sorting.
- Product pages with product details, craft notes, size selection and guide, delivery PIN check, and related products.
- Product search, wishlist, and shopping bag with quantity controls.
- Free-shipping threshold indicator and promotional codes.
- Guest checkout and optional customer accounts with order history.
- Cash on delivery, plus Razorpay online checkout when credentials are configured.
- Story, contact, FAQ, and policy pages; newsletter signup.
- Browser-local demo behavior for browsing and simulated COD checkout when the backend is unavailable. Accounts and server-managed orders require the backend.

### Backend and administration

- Flask JSON API backed by SQLite locally or PostgreSQL in a hosted deployment.
- Seeded product catalog and server-side calculation of prices, discounts, shipping, and order totals.
- Stock reservation during checkout; expired unpaid online orders release reserved stock.
- Customer registration, login, logout, and session-based account access.
- Optional Razorpay order creation, payment signature verification, and webhook handling.
- Admin dashboard for viewing orders and contact messages, updating order statuses, and editing product prices and stock.
- Request validation, rate limits on selected endpoints, security headers, and protected admin endpoints.

## Technology

- **Frontend:** HTML, CSS, and vanilla JavaScript; no frontend build step or package manager.
- **Backend:** Python, Flask, Flask-SQLAlchemy, and Flask-Limiter.
- **Database:** SQLite by default; PostgreSQL for Render and Docker Compose deployments.
- **Payments:** Razorpay Checkout integration (optional; COD works without payment credentials).
- **Deployment:** Gunicorn, Docker, Render Blueprint, and Caddy for automatic HTTPS on a self-managed server.

## Project layout

```text
rangawa/
├── app.py                 Flask application, database models, API routes, and business rules
├── wsgi.py                Production WSGI entry point used by Gunicorn
├── static/
│   ├── index.html         Storefront HTML shell and shared UI elements
│   ├── app.js             Product data, page views, routing, cart, checkout, and interactions
│   ├── style.css          Storefront and admin styles, layout, and responsive behavior
│   └── admin.html         Admin dashboard UI; calls the protected admin API
├── tests/
│   └── test_app.py        Backend/API tests
├── .env.example           Environment-variable template; copy to .env for local configuration
├── .gitignore             Excludes local environment, database, and Python cache files
├── .dockerignore          Files excluded from the Docker build context
├── requirements.txt       Pinned Python runtime dependencies
├── Dockerfile             Production container image for the Flask application
├── compose.yaml           Self-hosted app, PostgreSQL, and Caddy services
├── Caddyfile              Reverse proxy configuration and HTTPS for Docker Compose
├── render.yaml            Render Blueprint for the web service and PostgreSQL database
└── README.md              Project overview and setup/deployment guide
```

### Main code responsibilities

- **`static/index.html`** provides the main page shell: navigation, announcement bar, footer, search overlay, shopping-bag drawer, and the `#app` container where JavaScript renders pages.
- **`static/app.js`** handles storefront rendering, client-side navigation, filtering and sorting, browser-persisted cart and wishlist, forms, and API requests. The server remains authoritative for order prices and stock.
- **`static/style.css`** contains the visual design, animations, and responsive layouts shared by the storefront and admin page.
- **`app.py`** defines the Flask app, SQLAlchemy models, seeded products, validation, authentication, order/payment workflows, and admin permissions.
- **`static/admin.html`** is a separate dashboard that requires a signed-in admin account.
- **`tests/test_app.py`** exercises backend behavior using the test configuration.

## Run locally on Windows

From PowerShell:

```powershell
cd "C:\path\to\rangawa"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
notepad .env
```

In `.env`, set `ADMIN_EMAIL` to the email address you intend to use for your admin account. Keep the Razorpay values empty if you only want to test browsing, accounts, and cash-on-delivery orders. Set a private random `SECRET_KEY` for your local environment.

If PowerShell prevents virtual-environment activation, allow it for the current terminal and activate again:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Start the backend:

```powershell
python app.py
```

Open [http://localhost:5000](http://localhost:5000). Keep the terminal running while you use the site. The SQLite database is created and populated with the sample products automatically.

To try the admin dashboard, register on the site using the email configured as `ADMIN_EMAIL`, then open [http://localhost:5000/admin](http://localhost:5000/admin).

### Run the tests

With the virtual environment activated:

```powershell
python -m pip install pytest
python -m pytest -q tests
```

## Browser-only demo

You can open `static/index.html` directly for a front-end demo without starting Flask. Browsing, product filtering, cart, and wishlist features use built-in sample data and browser storage. When the API is unavailable, checkout simulates a COD order; it does not create a real server-side order. Accounts, persisted orders, admin tools, and real payment processing require the backend.

## Configuration

Copy `.env.example` to `.env`. Never commit `.env` or put production credentials in source control.

| Variable | Purpose |
|---|---|
| `APP_ENV` | Runtime environment; use `development` locally and `production` when deployed. |
| `SECRET_KEY` | Flask session signing key. Set a long, random value outside local throwaway testing. |
| `DATABASE_URL` | Database connection string. Leave empty locally to use SQLite; provide PostgreSQL for hosted deployments. |
| `ADMIN_EMAIL` | Email address granted admin access after registration/sign-in. |
| `RAZORPAY_KEY_ID` | Razorpay key ID. Leave empty to disable online payments. |
| `RAZORPAY_KEY_SECRET` | Server-side Razorpay secret used to create orders and verify payments. |
| `RAZORPAY_WEBHOOK_SECRET` | Secret used to validate Razorpay webhooks. |
| `DOMAIN` | Domain name used by the self-hosted Caddy setup. |
| `DB_PASSWORD` | PostgreSQL password used by Docker Compose. |

## API overview

The storefront and admin dashboard communicate with the Flask JSON API:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/config` | Public checkout configuration, including shipping threshold and available payment setup. |
| `GET` | `/api/products` | Read the product catalog. |
| `GET` | `/api/auth/me` | Get the current session user, if signed in. |
| `POST` | `/api/auth/register` | Register a customer and start a session. |
| `POST` | `/api/auth/login` | Sign in and start a session. |
| `POST` | `/api/auth/logout` | End the current session. |
| `POST` | `/api/orders` | Validate checkout details, calculate totals, reserve stock, and create an order. |
| `GET` | `/api/orders` | List the signed-in customer's orders. |
| `POST` | `/api/payments/verify` | Verify a Razorpay payment. |
| `POST` | `/api/payments/cancel` | Cancel a pending online payment and release its reservation. |
| `POST` | `/api/payments/webhook` | Receive configured Razorpay payment events. |
| `POST` | `/api/contact` | Submit a contact message. |
| `POST` | `/api/newsletter` | Subscribe an email address to the newsletter. |
| `GET` | `/api/admin/orders` | List orders for an admin. |
| `PATCH` | `/api/admin/orders/<id>` | Update an order status. |
| `GET` | `/api/admin/messages` | List contact messages for an admin. |
| `PATCH` | `/api/admin/products/<id>` | Update a product's price or stock for an admin. |
| `GET` | `/healthz` | Check app and database availability. |

## Deploy

### Render

1. Push the project to a GitHub repository.
2. In Render, choose **New → Blueprint** and select the repository. Render reads `render.yaml` to configure the web service and PostgreSQL database.
3. Set `ADMIN_EMAIL` in the service environment. Leave Razorpay variables empty to start with COD.
4. Deploy, open the assigned HTTPS URL, register with the admin email, and visit `/admin`.
5. Add a custom domain from the Render service settings if needed.

Check Render's current plan and database limits before using it for a live store.

### Self-host with Docker Compose

On an Ubuntu server with Docker Compose installed:

1. Point your domain's DNS A record to the server and allow inbound ports 80 and 443.
2. Clone the repository and configure `.env`:

   ```bash
   git clone https://github.com/MariamFirdous/rangawa.git
   cd rangawa
   cp .env.example .env
   ```

3. Set a strong `SECRET_KEY`, `DB_PASSWORD`, `DOMAIN`, and `ADMIN_EMAIL` in `.env`.
4. Build and start the services:

   ```bash
   docker compose up -d --build
   ```

Caddy requests and renews HTTPS certificates for the configured domain. Back up the PostgreSQL database regularly. For example:

```bash
docker compose exec db pg_dump -U rangawa rangawa > backup.sql
```

## Enable Razorpay test payments

1. Create a Razorpay account and get the API key ID and secret from **Test mode**.
2. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in the local `.env` or deployment environment.
3. Configure a Razorpay webhook at `https://YOUR-DOMAIN/api/payments/webhook` for `payment.captured` and `order.paid`, and set the matching `RAZORPAY_WEBHOOK_SECRET`.
4. Restart or redeploy the app, then test checkout with Razorpay's test payment details.
5. Do not use live payment keys until your store policies, contact information, deployment security, and Razorpay account are ready for production.

Without Razorpay configuration, online payment is unavailable and checkout offers COD. Card and UPI details are collected by Razorpay Checkout, not stored by this application.

## Before using this as a live store

- Replace sample product copy and illustrated garments with reviewed product content and real product photography.
- Replace the example contact details and review shipping, returns, privacy, and terms text (`#/policies`) with accurate, legally reviewed policies.
- Set a strong production `SECRET_KEY`; keep all credentials out of Git.
- Configure and test payment webhooks before accepting online payments.
- Plan regular database backups and test recovery.
- Add and verify transactional order emails; automated order emails are not implemented.
- Use a database migration tool such as Flask-Migrate before evolving production database schemas; the current app creates tables with SQLAlchemy `create_all`.
- Add applicable tax calculations and invoices for your business.
