# Commerce API

REST API for the **Commerce** storefront: account registration and login with JWT, product catalog management, authenticated carts with product sizes and quantities, and order creation with shipping details. Built with Express 5, Mongoose 9, and MongoDB.

The companion frontend is [Tocxiseifo/commerce-web](https://github.com/Tocxiseifo/commerce-web).

## Live Demo

Not deployed yet. The API is intended to run locally or behind any Node.js host with access to a MongoDB database. The frontend expects a base URL such as `http://localhost:5000/api`.

## Screenshots

Commerce API has no user interface, so there are no UI screenshots. The architecture diagram and endpoint reference below describe the API surface; screenshots of the storefront belong in the [Commerce Web repository](https://github.com/Tocxiseifo/commerce-web).

## Features

- Email/password registration with bcrypt password hashing (cost factor 10)
- Login with JWT access tokens (`7d` expiry; registration returns a token valid for `30d`)
- Public product listing, product lookup by id, and admin-only product creation
- JWT-protected cart endpoints: add an item, read the cart, change quantity, and remove an item
- Per-user cart stored in MongoDB with a required `size` on each item
- Order creation from the current cart: snapshots product prices, stores shipping details, and clears the cart
- Customers can view only their own orders; admins can view any order and update its status
- Order cancellation for pending orders (owner or admin)
- Request validation with consistent HTTP status codes for common failure cases
- Open CORS for local frontend development

## Architecture

```text
Commerce Web (Next.js) ──HTTP/JSON──▶ Express 5 app (index.js)
                                          │
                                          ├── /api/auth    → AuthController
                                          ├── /api/product → ProductController
                                          ├── /api/cart    → CartController   (JWT required)
                                          └── /api/order   → OrderController  (JWT required)
                                          │
                              routerProtector verifies Bearer JWT
                              and loads the user from MongoDB
                                          │
                                          ▼
                                     MongoDB via Mongoose 9
                                     collections: users, products,
                                     carts, orders
```

- `index.js` loads environment variables with `dotenv/config`, enables `express.json()` and open CORS, connects to MongoDB, mounts the four routers under `/api`, and listens on `PORT || 5000`.
- `src/middlewares/protectores.js` exposes `routerProtector`, which validates `Authorization: Bearer <token>`, loads the matching user, and attaches it to `req.user`; `verifyAdmin` checks `req.user.role === 'admin'`.
- Controllers use Mongoose models directly. The cart stores references to products and is populated on read; orders copy `priceAtPurchase` so later product price changes do not rewrite order history.
- There is no service or repository layer; route handlers call controllers, and controllers query models.

## Tech Stack

| Area | Tools |
|---|---|
| Runtime | Node.js (tested on Node 24; uses ES modules) |
| Web framework | Express 5.2 |
| Database | MongoDB with Mongoose 9.8 |
| Authentication | `jsonwebtoken` (JWT), `bcrypt` |
| Configuration | `dotenv` |
| Middleware | `cors`, built-in `express.json()` |

## Folder Structure

```text
commerce-api/
├── index.js                              # App entry point, DB connection, route mounting
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── src/
    ├── controllers/
    │   ├── AuthController.js             # register, login
    │   ├── ProductControllers.js         # createProduct, getAllProducts, getSpecificProduct
    │   ├── CartControllers.js            # addToCart, getCart, editCart, deleteItem
    │   └── OrderControllers.js           # createOrder, UserOrder, SpecificOrder, DeleteOrder, UpdateOrderStatus
    ├── middlewares/
    │   └── protectores.js                # routerProtector, verifyAdmin
    ├── Models/
    │   ├── userModel.js                  # name, email, password hash, role (user | admin)
    │   ├── ProductModel.js               # title, description, price, images, category, stock
    │   ├── CartModel.js                  # user ref + items[{ product ref, quantity, size }]
    │   └── OrderModel.js                 # user ref, product snapshots, shippingInfo, totalPrice, status
    └── routes/
        ├── authRoutes.js
        ├── productRoutes.js
        ├── cartRoutes.js
        └── orderRoutes.js
```

Folder and file names such as `Models/` and `protectores.js` are kept as-is to preserve existing imports.

## Project Structure

- **Entry point:** `index.js` wires middleware, database connection, routers, and the server listener in one file.
- **Routes** define HTTP methods and apply `routerProtector`/`verifyAdmin` where required.
- **Controllers** contain all business logic and response formatting.
- **Models** define the four MongoDB schemas and references between them.
- **Middleware** centralizes token verification and the admin role check.

## Installation

### Prerequisites

- Node.js 20 or newer
- A running MongoDB instance (local or Atlas) and its connection string
- npm

### Run locally

```bash
git clone https://github.com/Tocxiseifo/commerce-api.git
cd commerce-api
npm install
cp .env.example .env
npm run dev
```

On PowerShell, create the env file with `Copy-Item .env.example .env`.

`npm run dev` uses `node --watch index.js`. For a plain start, run `npm start`.

The server logs the port and MongoDB connection status. Example: `Server is running on port 5000`.

### Create an admin user

Registration always creates a user with the `user` role. To create products through the API, promote an existing account directly in MongoDB (the collection is `users`):

```bash
mongosh "$MONGODB_URL" --eval 'db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })'
```

Log in again after changing the role so the new token reflects it.

### Production notes

- Set `MONGODB_URL`, `JWT_SECRET`, and optionally `PORT` in the host's environment.
- `JWT_SECRET` must be a long random value; tokens signed with a different secret are rejected.
- The API enables open CORS and has no rate limiting; review those settings before exposing it publicly.

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `MONGODB_URL` | Yes | — | MongoDB connection string used by `mongoose.connect`. |
| `JWT_SECRET` | Yes | — | Secret used to sign and verify JWTs. A missing or weak value makes authentication unreliable or insecure. |
| `PORT` | No | `5000` | TCP port for the Express server. |

### `.env.example`

```dotenv
MONGODB_URL=mongodb://127.0.0.1:27017/commerce
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
```

Never commit a real `.env` file; `.gitignore` excludes `.env` while allowing `.env.example`.

## API

Base URL: `http://localhost:5000/api`

Protected routes require the header `Authorization: Bearer <accessToken>`. Error responses generally use `{ "msg": "..." }`, while some controller catch blocks return `{ "message": "..." }`.

### Auth

| Method | Endpoint | Auth | Body | Success response |
|---|---|---|---|---|
| `POST` | `/auth/register` | Public | `{ "name", "email", "password" }` — password at least 8 characters | `201` `{ msg, user: { id, name, email }, accessToken }` |
| `POST` | `/auth/login` | Public | `{ "email", "password" }` | `200` `{ msg, user: { id, name, role, email }, accessToken }` |

- Emails are trimmed and lowercased on register and login.
- Duplicate registration returns `409`; invalid login returns `401`; missing fields or a password shorter than 8 characters returns `400`.
- Registration returns a token valid for `30d`; login returns a token valid for `7d`. Both payloads contain `{ id, role }`.
- New accounts always have `role: "user"`.

### Products

| Method | Endpoint | Auth | Body / Params | Success response |
|---|---|---|---|---|
| `GET` | `/product` | Public | — | `200` `{ msg, allProducts: [...] }`; `404` `{ msg }` when no products exist |
| `GET` | `/product/:id` | Public | Product id | `200` `{ msg, product }`; `404` when not found |
| `POST` | `/product` | Bearer + admin | `{ "title", "description", "price", "images": [...], "category", "stock" }` | `201` `{ msg, Product }` |

- `images` is an array of image URLs.
- `price: 0` and `stock: 0` are accepted; missing required fields return `400`.
- Non-admin authenticated users receive `403` on `POST /product`; a missing or invalid token receives `401`.

### Cart

All cart routes require a valid Bearer token and operate on the logged-in user's cart.

| Method | Endpoint | Body / Params | Success response |
|---|---|---|---|
| `POST` | `/cart` | `{ "product": "<productId>", "quantity"?: number, "size": "M" }` | `200` `{ msg, item: populatedCart }` |
| `GET` | `/cart` | — | `200` `{ msg, Cart: populatedCart }` or `200` `{ msg, cart: [] }` when no cart exists |
| `PATCH` | `/cart/:product` | `{ "quantity": number }` (must be at least 1) | `200` `{ msg, Cart: populatedCart }` |
| `DELETE` | `/cart/:productId` | Product id | `200` `{ msg, cart: populatedCart }` |

- `POST /cart` requires `product` and `size`; `quantity` defaults to `1`.
- Cart items are matched by product id only. Adding the same product again increases its existing quantity rather than creating a second line with a different size.
- Cart reads populate each item's `product` with title, description, price, images, category, and stock.

### Orders

All order routes require a valid Bearer token.

| Method | Endpoint | Auth | Body / Params | Success response |
|---|---|---|---|---|
| `POST` | `/order` | Bearer | `{ "fullName", "address", "phone", "email", "city"? }` | `201` `{ msg, order }` |
| `GET` | `/order` | Bearer | — | `200` `{ msg, userOrders: [...] }` (empty array when the user has no orders) |
| `GET` | `/order/:orderId` | Bearer, owner or admin | Order id | `200` `{ msg, userOrder }` |
| `DELETE` | `/order/:orderId` | Bearer, owner or admin | Order id | `200` `{ msg, userOrder: deletedOrder }` — only while status is `pending` |
| `PATCH` | `/order/:orderId` | Bearer + admin | `{ "status": "pending" \| "shipped" \| "delivered" \| "cancelled" }` | `200` `{ msg, updatedOrder }` |

- `POST /order` reads the user's cart, requires at least one item, snapshots each item's current price and size into `products`, computes `totalPrice` from the populated product prices, stores the shipping details, and deletes the cart after the order is created.
- Owner/admin checks return `403` when a customer tries to read or cancel another user's order.
- Cancelling through `DELETE` removes the order document; the `cancelled` status can be assigned through the admin `PATCH` endpoint instead.
- Order listing is returned in MongoDB's natural order; the frontend does not currently sort it.

### Response examples

```json
// POST /api/auth/login
{
  "msg": "user login successfully",
  "user": { "id": "64f...", "name": "Seif", "role": "user", "email": "you@example.com" },
  "accessToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

```json
// POST /api/order
{
  "msg": "order made successfully",
  "order": {
    "_id": "64f...",
    "user": "64e...",
    "products": [
      { "productId": "64d...", "quantity": 2, "size": "M", "priceAtPurchase": 450 }
    ],
    "shippingInfo": {
      "fullName": "Seif Ahmad",
      "address": "123 Example Street",
      "phone": "01000000000",
      "email": "you@example.com",
      "city": "Alexandria"
    },
    "totalPrice": 900,
    "status": "pending"
  }
}
```

## Engineering Decisions

- **JWT with role claims plus a database lookup:** `routerProtector` verifies the token and reloads the user, so a deleted account or changed role takes effect on the next request.
- **Server-side price snapshots:** orders copy `priceAtPurchase` at creation time, keeping historical totals stable if a product price changes later.
- **Cart clears on successful order:** the cart is deleted only after the order document is created, so a failed order leaves the cart intact.
- **Admin-only product creation:** `POST /api/product` is protected by `routerProtector` and `verifyAdmin`, preventing anonymous catalog writes.
- **Explicit environment port:** `PORT` is configurable and defaults to `5000`, matching the `commerce-web` default API URL.
- **ES modules and `node --watch`:** the project declares `"type": "module"` and uses Node's built-in watch mode instead of adding nodemon.
- **Owner-or-admin checks on order reads and cancellation:** customers cannot inspect or delete other customers' orders even with a valid token.
- **Dependency cleanup:** removed the unused `jwt-decode` dependency and the misspelled extra `moongoose` entry from the lockfile, and stopped tracking `node_modules` in Git.

## Known Limitations

- No automated tests, API documentation generator, lint script, or CI workflow is configured.
- Cart items are matched by product id only, so the same product cannot appear twice with different sizes in one cart.
- Stock is informational only: adding to cart and placing an order do not decrement or reserve stock, and there is no overselling check.
- No payment integration, shipping-cost calculation, tax, or order confirmation email exists.
- Order cancellation deletes the document instead of setting `status: "cancelled"`; there is no order history audit trail.
- No admin seeding endpoint exists; admins must be promoted directly in MongoDB.
- Tokens are stored in the browser's `localStorage` by the frontend, there are no refresh tokens or revocation lists, and logout is client-side only.
- CORS is open to all origins, there is no rate limiting or request-size hardening beyond Express defaults, and error responses mix `msg` and `message` fields.
- Product `images` accepts any string array; there is no upload handling or URL validation.
- Product listing has no pagination, search, filtering, or sorting.
- Passwords are validated for length at registration, but there is no password reset or email verification flow.
- The API has no deployed live URL yet.
- No license file is included.

## Future Improvements

- Add integration tests with a temporary MongoDB instance (for example `mongodb-memory-server`) or Vitest/Supertest against a test database.
- Decrement stock atomically when an order is placed and restore it on cancellation.
- Include `size` in cart item identity so the same product can exist in multiple sizes.
- Return a consistent error envelope and add centralized error-handling middleware.
- Add validation middleware (for example Zod or express-validator) for request bodies and ObjectIds.
- Add refresh tokens, token revocation, configurable CORS origins, rate limiting, and security headers (Helmet).
- Support order cancellation by status change instead of deletion, with an order status history.
- Add admin/product seeding scripts and pagination/search for products.
- Deploy the API and connect it to a deployed instance of Commerce Web.

## License

No license has been specified for this repository. All rights are reserved by the author unless a license is added.

## Contact

**Seif Ahmad** — Full-Stack Software Engineer, Alexandria, Egypt

- Email: [seifahmad200811@gmail.com](mailto:seifahmad200811@gmail.com)
- LinkedIn: [linkedin.com/in/seif-venom-19646a438](https://www.linkedin.com/in/seif-venom-19646a438)
- Portfolio: [my-new-portfolio-gamma-eight.vercel.app](https://my-new-portfolio-gamma-eight.vercel.app/)
