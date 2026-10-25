# Chocolate Tiramisu by Esha

Online store for artisanal tiramisu (university project). Payments, email and SMS are **simulated** — no real money moves and nothing is really sent.

| Directory | Stack |
| --- | --- |
| `frontend/` | Vite + Tailwind CSS + vanilla JavaScript |
| `backend/` | Flask + SQLite (Flask is the only dependency) |
| `backend-fastapi/` | The same API in FastAPI + SQLite: same routes, responses, schema and tests (use one or the other) |

## Run it

You need Node 18+ and Python 3.10+. Use two terminals.

**1. Backend** (http://localhost:5000)

```sh
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/flask --app app init-db          # create + seed instance/tiramisu.sqlite
.venv/bin/flask --app app run --port 5000
```

On Windows use `.venv\Scripts\` instead of `.venv/bin/`.

Or run the FastAPI backend instead, on the same port:

```sh
cd backend-fastapi
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m app init-db           # same as flask init-db; add --reset to start over
.venv/bin/uvicorn app:create_app --factory --port 5000
```

Interactive API docs are at http://localhost:5000/docs. Tests: `.venv/bin/python -m unittest discover -s tests -t .`

**2. Frontend** (http://localhost:3000)

```sh
cd frontend
npm install
npm run dev
```

The dev server proxies `/api` to the backend, so open http://localhost:3000. Set `API_URL` if the backend runs elsewhere.

## Demo data

| What | Value |
| --- | --- |
| Admin login | `admin@esha.local` / `Admin@1234` |
| Customer login | `customer@esha.local` / `Customer@1234` |
| Vouchers | `WELCOME10` (10% off), `ESHA2025` (৳400 / $10 off) |
| bKash wallet | any `01XXXXXXXXX` succeeds; `01700000000` always fails (insufficient balance) |
| bKash OTP | shown in the payment window (demo mode); also in the admin Outbox |
| bKash PIN | any 5 digits; never stored |
| Password reset | the "Open reset link" button (demo mode), or the link in the admin Outbox |

Start over with a fresh database:

```sh
cd backend && .venv/bin/flask --app app init-db --reset
```

## What's where

- **Storefront**: Home, Menu (search, filters, pagination), Build a Box, Cart, Checkout (zones, date + time-window slots, bKash or Cash on Delivery), Account (orders, tracking, profile, wishlist), Order Tracking, Contact, content pages.
- **Admin console** (`/admin`): orders and status changes, products, vouchers, delivery fees and capacity, messages (enquiries + outbox), users and audit log. Staff see Orders and Messages; admins see everything.
- **API**: JSON under `/api`, errors as `{"error": {"code", "message", "fields"}}`. Writes need the `X-Requested-With: fetch` header (CSRF guard). See `backend/app/*.py`.

## Tests

```sh
cd backend && .venv/bin/python -m unittest discover -s tests -t .
```

## Settings (environment variables)

| Variable | Default | Purpose |
| --- | --- | --- |
| `SECRET_KEY` | `dev-only-change-me` | Signs the session cookie — set a real one outside development |
| `DEMO_MODE` | `1` | Return demo OTPs and reset tokens to the storefront |
| `FRONTEND_URL` | `http://localhost:3000` | Base of links in (simulated) emails |
| `ADMIN_PASSWORD`, `CUSTOMER_PASSWORD` | see above | Demo account passwords used when seeding |
| `API_URL` (frontend) | `http://localhost:5000` | Where the Vite dev server proxies `/api` |

Build progress is tracked in [CHECKLIST.md](CHECKLIST.md).
