# API Routes

🔒 = signed in · 👤 = staff · 🛡️ = admin

## Health
| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | Service health check |

## Auth
| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/signin` | Sign in |
| POST | `/api/auth/signout` | Sign out and clear session |
| GET | `/api/auth/me` | Current user (or null) |
| POST | `/api/auth/password/forgot` | Request a password reset |
| POST | `/api/auth/password/reset` | Reset password with token |

## Account 🔒
| Method | Route | Description |
|---|---|---|
| PATCH | `/api/me` | Update profile |
| GET | `/api/wishlist` | List wishlist |
| POST | `/api/wishlist` | Add product to wishlist |
| DELETE | `/api/wishlist/<product_id>` | Remove product from wishlist |

## Catalog
| Method | Route | Description |
|---|---|---|
| GET | `/api/products` | List/search/filter products |
| GET | `/api/products/featured` | Featured products |
| GET | `/api/products/<product_id>` | Product detail |
| GET | `/api/box/options` | Build-a-box sizes and options |

## Cart
| Method | Route | Description |
|---|---|---|
| GET | `/api/cart` | Current cart with totals |
| POST | `/api/cart/items` | Add item |
| PATCH | `/api/cart/items/<item_id>` | Change item quantity |
| DELETE | `/api/cart/items/<item_id>` | Remove item |
| PUT | `/api/cart/gift` | Set gift options |
| POST | `/api/cart/voucher` | Apply voucher |
| DELETE | `/api/cart/voucher` | Remove voucher |

## Delivery
| Method | Route | Description |
|---|---|---|
| GET | `/api/delivery/zones` | Delivery zones and fees |
| GET | `/api/delivery/windows` | Time windows |
| GET | `/api/delivery/dates` | Bookable date range and blocked dates |
| GET | `/api/delivery/slots?date=` | Slot availability for a date |

## Orders
| Method | Route | Description |
|---|---|---|
| POST | `/api/orders` | Place order from cart |
| GET | `/api/orders` | My order history 🔒 |
| GET | `/api/orders/track?number=` | Track an order by number |
| GET | `/api/orders/<number>` | Order detail |
| POST | `/api/orders/<number>/cancel` | Cancel order |

## Payments (bKash)
| Method | Route | Description |
|---|---|---|
| GET | `/api/payments/<payment_id>` | Payment status |
| POST | `/api/payments/<payment_id>/wallet` | Submit wallet number |
| POST | `/api/payments/<payment_id>/otp` | Submit OTP |
| POST | `/api/payments/<payment_id>/confirm` | Confirm with PIN |
| POST | `/api/payments/<payment_id>/cancel` | Cancel payment |

## Enquiries
| Method | Route | Description |
|---|---|---|
| POST | `/api/enquiries` | Submit contact form |

## Admin
| Method | Route | Description |
|---|---|---|
| GET | `/api/admin/orders` | List orders by status 👤 |
| POST | `/api/admin/orders/<number>/status` | Set order status (`confirmed`, `in_production`, `dispatched`, `delivered`, any direction) 👤 |
| POST | `/api/admin/orders/<number>/cod-paid` | Record cash on delivery 👤 |
| POST | `/api/admin/orders/<number>/cancel` | Cancel order 👤 |
| GET | `/api/admin/outbox` | Sent notifications 👤 |
| GET | `/api/admin/enquiries` | Contact enquiries 👤 |
| GET | `/api/admin/products` | Products, searchable (`q`) and paginated (`page`, `pageSize` ≤ 48, default 20) 🛡️ |
| POST | `/api/admin/products` | Create product 🛡️ |
| PATCH | `/api/admin/products/<product_id>` | Update product 🛡️ |
| GET | `/api/admin/vouchers` | List vouchers 🛡️ |
| POST | `/api/admin/vouchers` | Create voucher 🛡️ |
| PATCH | `/api/admin/vouchers/<code>` | Update voucher 🛡️ |
| GET | `/api/admin/delivery` | Delivery settings 🛡️ |
| PATCH | `/api/admin/zones/<zone_id>` | Update zone 🛡️ |
| PATCH | `/api/admin/windows/<window_id>` | Update time window 🛡️ |
| PUT | `/api/admin/slots` | Set slot override 🛡️ |
| DELETE | `/api/admin/slots/<override_id>` | Remove slot override 🛡️ |
| PATCH | `/api/admin/settings` | Update store settings 🛡️ |
| GET | `/api/admin/users` | List users, searchable by name or email (`q`) 🛡️ |
| PATCH | `/api/admin/users/<user_id>` | Change user role 🛡️ |
| GET | `/api/admin/audit` | Audit log 🛡️ |
