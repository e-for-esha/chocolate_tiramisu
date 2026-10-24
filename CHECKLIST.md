# Tiramisu — Build Checklist

Stack: frontend = Vite + Tailwind + vanilla JS (`frontend/`), backend = Flask + SQLite (`backend/`).
Backend dependencies: **Flask only** (sqlite3, hashing via Werkzeug, tests via `unittest` — all already included).
Payments: **simulated bKash** + **Cash on Delivery** (university project, no real money).
Email/SMS: **simulated outbox** (stored in DB, visible in admin). No Google sign-in.
One commit per finished task.

## Phase 0 — Restructure

- [x] 0.1 Move the frontend into `frontend/` and add a root `README.md` with run instructions

## Phase 1 — Frontend gaps (UI first, local data)

- [x] 1.1 Build a Box: keep flavors, ribbon, wax seal and card message on the cart line; show them in cart and checkout; restore "Build a Box" in the header nav
- [x] 1.2 Cart: attach gift note + ribbon to the order; fix wishlist modal showing € prices
- [x] 1.3 Checkout: real validation (required fields, email, BD phone `+8801XXXXXXXXX`, date picker from tomorrow to +14 days), remove demo pre-fill, zone labels with ৳ and $ fees
- [x] 1.4 Simulated bKash checkout modal: wallet number → OTP → PIN, 120 s countdown, success and failure paths; COD kept as second option
- [x] 1.5 Forgot / reset password screens (replace the `alert()`)
- [x] 1.6 Account: order history + tracking timeline from real orders (no hard-coded order), profile and saved address editing
- [x] 1.7 Guest order tracking page (`#/track`), linked from the footer "Order Tracking"
- [x] 1.8 Content pages for dead footer links: Privacy, Terms, Allergen Guide, Corporate Gifting, Masterclasses
- [x] 1.9 Admin console (`#/admin`): products, vouchers, zones and slots, orders and status changes
- [x] 1.10 Accessibility: respect `prefers-reduced-motion` (loading curtain, shake, confetti); remove unused EUR state; remove the Google sign-in button

## Phase 2 — Backend (Flask + SQLite)

- [x] 2.1 Scaffold: app factory, `requirements.txt`, `schema.sql`, seed data (products, box options, zones, vouchers), JSON error format
- [x] 2.2 Catalog: `GET /api/products` (search, filters, sort, pagination), `/products/:id`, `/products/featured`, `/box/options`
- [ ] 2.3 Cart + totals + vouchers (session-based for guests, merged on sign-in)
- [ ] 2.4 Delivery zones and time slots with daily capacity
- [ ] 2.5 Auth: sign-up, sign-in, sign-out, `/auth/me`, password rules, forgot/reset tokens
- [ ] 2.6 Account: profile, addresses, wishlist
- [ ] 2.7 Orders: create, list, detail, guest tracking, cancel before production, status events
- [ ] 2.8 Simulated bKash: create payment, OTP + PIN confirm, 120 s expiry, failure test number, `TRX` ids
- [ ] 2.9 Contact enquiries + simulated email/SMS outbox
- [ ] 2.10 Admin API with role check (products, vouchers, zones, slots, orders)
- [ ] 2.11 Tests (`unittest` + Flask test client) for totals, vouchers, slots, orders, payments

## Phase 3 — Connect frontend to backend

- [ ] 3.1 `api.js` fetch helper + Vite dev proxy `/api` → Flask
- [ ] 3.2 Catalog, featured items and box options from the API
- [ ] 3.3 Cart, vouchers and totals from the API
- [ ] 3.4 Checkout, zones, slots, order creation and bKash simulation
- [ ] 3.5 Auth, account, wishlist, order history and tracking
- [ ] 3.6 Contact form posts to the API
- [ ] 3.7 Admin console wired to the admin API
- [ ] 3.8 Final pass: README, demo accounts, seed reset command
