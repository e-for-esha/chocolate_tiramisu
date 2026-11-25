# Chocolate Tiramisu by Esha

An online store for artisanal tiramisu, built as a university project. Customers browse the menu, build their own tasting box, reserve a delivery slot and pay with bKash or Cash on Delivery. The atelier runs the kitchen from an admin console.

Payments, email and SMS are **simulated**: no real money moves and nothing is really sent.

## For customers

- **Menu**: search and filter tiramisu by category, portion, flavor, dietary needs and budget
- **Build a Box**: choose a 4- or 6-piece box, fill each slot with a flavor, then pick a ribbon, wax seal and card message
- **Atelier Tray (cart)**: gift notes, ribbon colors, vouchers, and a progress bar towards free delivery
- **Checkout**: delivery zones around Dhaka, a delivery date up to two weeks ahead, and morning, afternoon or evening windows that fill up as they're booked
- **Payment**: a simulated bKash flow (wallet number → OTP → PIN, within 120 seconds) or Cash on Delivery
- **Account**: order history, order tracking, a saved profile and address, a wishlist, and password reset

## For the atelier

- **Orders**: move orders through *confirmed → hand-crafting → out for dispatch → delivered*, record cash payments and cancel orders
- **Catalog**: add and edit products and vouchers
- **Delivery**: set zone fees, the free-delivery threshold and how many orders each time window takes, and close days or windows
- **Messages**: contact-form enquiries and every simulated email and SMS the store has sent
- **People**: manage user roles and review the audit log. Staff see orders and messages; admins see everything.

## Demo data

| What | Value |
| --- | --- |
| Admin login | `esha@tiramisu.com` / `Admin@1234` |
| Customer login | `customer@esha.local` / `Customer@1234` |
| Vouchers | `WELCOME10` (10% off), `ESHA2025` (৳400 / $10 off) |
| bKash wallet | any `01XXXXXXXXX` succeeds; `01700000000` always fails (insufficient balance) |
| bKash OTP | shown in the payment window, and in the admin Outbox |
| bKash PIN | any 5 digits; never stored |
| Password reset | the "Open reset link" button, or the link in the admin Outbox |
