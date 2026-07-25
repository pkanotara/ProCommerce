# BuyNow — Role-Based E-Commerce Platform

Full-stack MERN e-commerce application with three roles (**Admin**, **Salesperson**, **User**),
Cloudinary image uploads, and Razorpay checkout with server-side HMAC-SHA256 signature verification.

**Backend enforcement of permissions is the primary design principle** — every protected endpoint
verifies `req.user.role` and, where relevant, resource ownership server-side. Frontend role checks
are UX conveniences only; the API rejects unauthorized requests with `403 Forbidden`.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite) + Tailwind CSS + Axios + React Router + Context API |
| Backend | Node.js + Express + Mongoose (MongoDB) |
| Auth | JWT (7-day expiry) + bcryptjs (10 salt rounds), RBAC via Express middleware |
| Media | Cloudinary (Multer memory storage → upload_stream, no local disk writes) |
| Payments | Razorpay (test mode) with HMAC-SHA256 signature verification |
| Deployment | Render (backend) + Vercel (frontend) |

## Folder Structure

```
ecommerce/
├── README.md
├── server/
│   ├── src/
│   │   ├── config/         db.js, cloudinary.js, razorpay.js
│   │   ├── models/         User, Product, Cart, Wishlist, Order
│   │   ├── middleware/     auth.js, roleGuard.js, upload.js, errorHandler.js
│   │   ├── controllers/   auth, product, cart, wishlist, payment, order, admin
│   │   ├── routes/        auth, product, cart, wishlist, payment, order, admin
│   │   ├── utils/         generateToken.js, seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── client/
    ├── src/
    │   ├── api/            axios.js (axios instance with JWT interceptor)
    │   ├── context/        AuthContext.jsx, CartContext.jsx
    │   ├── components/     Navbar, ProductCard, ProtectedRoute
    │   ├── pages/          Products, Login, Register, Cart, Wishlist, Orders,
    │   │                   ManageProducts, SalesDashboard, AdminDashboard
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env.example
    └── package.json
```

## Local Setup

### 1. Backend

```bash
cd server
cp .env.example .env   # fill in real values (see below)
npm install
npm run dev             # http://localhost:5000
```

### 2. Seed Test Accounts

```bash
cd server
node src/utils/seed.js
```

### 3. Frontend

```bash
cd client
cp .env.example .env   # fill in real values
npm install
npm run dev             # http://localhost:5173
```

## Required Environment Variables

**server/.env**

| Key | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing JWTs |
| `JWT_EXPIRES_IN` | Token expiry (default: `7d`) |
| `CLOUDINARY_CLOUD_NAME` | From Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | From Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | From Cloudinary dashboard |
| `RAZORPAY_KEY_ID` | Razorpay **test mode** key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay **test mode** key secret |
| `CLIENT_URL` | Deployed frontend URL (for CORS) |
| `PORT` | Server port (default: `5000`) |

**client/.env**

| Key | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend URL + `/api` (e.g. `http://localhost:5000/api`) |
| `VITE_RAZORPAY_KEY_ID` | Same Razorpay test key (public, safe on frontend) |

## Roles & Permissions

| Role | Permissions |
|---|---|
| **admin** | Full control — manage all products, manage users & their roles, view/update all orders, view sales stats dashboard |
| **salesperson** | Add/edit/delete only products they own (`sellerId` matches their user ID); view only orders containing their own products |
| **user** | Browse/search/filter products; manage own wishlist and cart; view own order history only |

RBAC is enforced at the Express middleware layer (`protect`, `roleGuard`, `checkProductOwnership`) —
never only in the UI. Every protected endpoint checks `req.user.role` and returns `403 Forbidden` on violation.

## Test Credentials

Run `node src/utils/seed.js` from the `server` directory to create these accounts:

| Role | Email | Password |
|---|---|---|
| Admin | admin@BuyNow.com | Admin@123 |
| Salesperson | sales@BuyNow.com | Sales@123 |
| User | user@BuyNow.com | User@123 |

> **Note:** Registration only allows self-assigning `user` or `salesperson` roles (privilege-escalation guard).
> The seed script creates the admin account directly.

## Screenshots

<!-- Replace with actual screenshots -->
![Product listing page](screenshots/products.png)
![Admin dashboard](screenshots/admin-dashboard.png)
![Cart & checkout](screenshots/cart-checkout.png)

## Live Links

| Service | URL |
|---|---|
| Frontend (Vercel) | *TODO: add after deployment* |
| Backend (Render) | *TODO: add after deployment* |
| GitHub Repo | *TODO: add repo URL* |

## Deployment

### Backend → Render

1. New Web Service → connect repo → root directory `server`
2. Build command: `npm install`
3. Start command: `npm start`
4. Add all `server/.env` keys as environment variables in Render's dashboard
5. Set `CLIENT_URL` to your Vercel frontend URL once deployed

### Frontend → Vercel

1. Import repo → root directory `client`
2. Framework preset: Vite
3. Add `VITE_API_BASE_URL` (pointing at your Render backend + `/api`) and `VITE_RAZORPAY_KEY_ID`
4. Deploy

### CORS

The backend only allows requests from `CLIENT_URL` and `http://localhost:5173`.
Update `CLIENT_URL` in Render whenever the frontend URL changes.

## Git Workflow

Commit after each milestone. Example commit history:

```
chore: project scaffold and folder structure
feat: database schemas with indexes
feat: JWT auth with bcrypt and RBAC middleware
feat: product CRUD with Cloudinary upload
feat: wishlist and cart APIs
feat: Razorpay checkout with signature verification
feat: order history and admin/sales dashboards
feat: frontend with premium dark theme UI
feat: seed script for test accounts
docs: README with setup instructions
```

Create a feature branch (e.g. `feature/razorpay-checkout`) for at least one phase, then
open and merge a Pull Request into `main`.

## Security Notes

- Passwords hashed with bcrypt (10 salt rounds), never returned in API responses (`toJSON` strips it).
- Registration cannot self-assign `admin` (prevents privilege escalation).
- Razorpay order amount is computed server-side from the actual cart — never trusted from the client.
- Payment signature verified with HMAC-SHA256 before any order is recorded.
- Product images uploaded directly from server memory buffer to Cloudinary; raw files never hit disk.
- Product ownership checked server-side (`checkProductOwnership`) before update/delete — a salesperson
  cannot edit another seller's product even by guessing the product ID.
- All secrets loaded from environment variables — never hardcoded in source code.
