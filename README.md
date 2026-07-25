# ProCommerce — Full-Stack Role-Based E-Commerce Platform

A production-ready, full-stack MERN (MongoDB, Express, React, Node.js) e-commerce application featuring Role-Based Access Control (**Admin**, **Salesperson**, **User**), Cloudinary image uploads, Razorpay payment gateway integration with server-side HMAC-SHA256 signature verification, and dynamic analytics dashboards.

---

## 🔑 Key Features

- **Role-Based Access Control (RBAC)**:
  - **Admin**: Complete system overview, manage products, view/edit user roles, monitor overall platform sales and analytics.
  - **Salesperson**: Dedicated seller portal to add/manage own products, upload product images, and track sales performance for their products.
  - **User**: Interactive shopping experience, catalog filtering, wishlist, cart management, address book, checkout, and order history.
- **Server-Enforced Authorization**: Every restricted endpoint is strictly verified server-side via Express middleware (`auth`, `roleGuard`, `checkProductOwnership`). UI controls are added for convenience, but all security guarantees are backend-enforced.
- **Cloudinary Image Uploads**: Product images are handled via Multer memory storage and uploaded straight to Cloudinary using streams—no local file storage required.
- **Razorpay Checkout**: Seamless payment flow with server-side order generation and cryptographic HMAC-SHA256 signature verification before order completion and inventory auto-decrementing.
- **Interactive Dashboards & Analytics**: Visual charts powered by Recharts (sales trends, revenue breakdowns, top performing products, and status tracking).

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 (Vite), Tailwind CSS, Axios, React Router v6, Context API, Recharts |
| **Backend** | Node.js, Express.js, Mongoose (MongoDB) |
| **Authentication** | JSON Web Tokens (JWT, 7-day expiry), Bcrypt password hashing (10 salt rounds) |
| **Media Storage** | Cloudinary (via Multer memory storage stream) |
| **Payment Gateway** | Razorpay API (Test Mode) + HMAC-SHA256 Signature Verification |

---

## 📁 Directory Structure

```
ecommerce/
├── README.md
├── .env.example
├── backend/
│   ├── src/
│   │   ├── config/         # DB, Cloudinary, and Razorpay configuration
│   │   ├── controllers/    # Request handlers (auth, product, cart, wishlist, payment, order, admin)
│   │   ├── middleware/     # Auth, role guard, file upload, and error handling middleware
│   │   ├── models/         # Mongoose Schemas (User, Product, Cart, Wishlist, Order)
│   │   ├── routes/         # Express API routes
│   │   ├── utils/          # Token generation, data seed scripts
│   │   └── server.js       # Express server entry point
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/            # Axios instance with JWT request/response interceptors
    │   ├── components/     # UI components (Navbar, Footer, ProductCard, Modals, Timeline, etc.)
    │   │   └── dashboard/  # Dashboard widgets (StatCard, Charts, StatusPill, DataTable)
    │   ├── context/        # React Context (AuthContext, CartContext)
    │   ├── pages/          # Application views (Home, Products, Login, Register, Cart, Orders, Dashboards)
    │   ├── App.jsx         # Routes & ProtectedRoute setup
    │   ├── main.jsx        # Application root renderer
    │   └── index.css       # Tailwind CSS & custom styles
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## ⚡ Quick Start & How to Run

### Prerequisites

Ensure you have the following installed on your environment:
- **Node.js** (v18.x or higher)
- **npm** (v9.x or higher)
- **MongoDB** (Local instance or MongoDB Atlas connection URI)

---

### Step 1: Clone & Workspace Setup

```bash
git clone https://github.com/pkanotara/ProCommerce.git
cd ProCommerce
```

---

### Step 2: Configure & Run the Backend

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Create your `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Populate `backend/.env` with your variables:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/procommerce
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRES_IN=7d
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   RAZORPAY_KEY_ID=your_razorpay_test_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
   CLIENT_URL=http://localhost:5173
   ```

5. Seed test accounts and initial data into MongoDB:
   ```bash
   npm run seed
   ```

6. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend API will run at **`http://localhost:5000`**.

---

### Step 3: Configure & Run the Frontend

1. Open a new terminal tab/window and navigate to `frontend`:
   ```bash
   cd frontend
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Create your `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Populate `frontend/.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   VITE_RAZORPAY_KEY_ID=your_razorpay_test_key_id
   ```

5. Launch the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend app will run at **`http://localhost:5173`**.

---

## 🔐 Demo / Seed Credentials

When you run `npm run seed` in the `backend` directory, the following test accounts are populated:

| Role | Email | Password | Allowed Privileges |
|---|---|---|---|
| **Admin** | `admin@BuyNow.com` | `Admin@123` | Full access, user management, global sales dashboard |
| **Salesperson** | `sales@BuyNow.com` | `Sales@123` | Manage own products, view sales for owned items |
| **User** | `user@BuyNow.com` | `User@123` | Shop products, cart, wishlist, place orders |

> ℹ️ **Note**: Public user registration defaults to the `user` or `salesperson` role to prevent privilege escalation. `Admin` accounts must be granted by an existing Admin or created via seed scripts.

---

## ⚙️ Environment Variables Summary

### Backend (`backend/.env`)

| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | Server listener port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/procommerce` |
| `JWT_SECRET` | Secret key used to sign access tokens | Secret string |
| `JWT_EXPIRES_IN` | Token duration | `7d` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary Account Name | String |
| `CLOUDINARY_API_KEY` | Cloudinary API Key | Numeric String |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret | Secret string |
| `RAZORPAY_KEY_ID` | Razorpay Test Key ID | `rzp_test_...` |
| `RAZORPAY_KEY_SECRET` | Razorpay Test Key Secret | Secret string |
| `CLIENT_URL` | Frontend URL allowed by CORS | `http://localhost:5173` |

### Frontend (`frontend/.env`)

| Variable | Description | Default / Example |
|---|---|---|
| `VITE_API_BASE_URL` | Base endpoint URL for REST API | `http://localhost:5000/api` |
| `VITE_RAZORPAY_KEY_ID` | Public Razorpay Test Key ID | `rzp_test_...` |

---

## 🛡️ Role-Based Access Control (RBAC) Matrix

| Endpoint Group | Description | Allowed Roles |
|---|---|---|
| `/api/auth/register`, `/login` | Authentication & Signup | Public |
| `/api/products` (GET) | View product catalog | Public |
| `/api/products` (POST, PUT, DELETE) | Create, edit, delete products | `admin`, `salesperson` (owned only) |
| `/api/cart/*` | Shopping cart operations | Authenticated Users |
| `/api/wishlist/*` | Wishlist management | Authenticated Users |
| `/api/payment/*` | Razorpay order creation & signature verification | Authenticated Users |
| `/api/orders/*` | Order placement and user order history | Authenticated Users |
| `/api/admin/*` | User management, role promotion, global system stats | `admin` only |

---

## 🚀 Deployment Guide

### Deploying Backend on Render

> ⚠️ **Root Cause of `ENOENT package.json` errors**: Render defaults to the repository root `/` as the working directory. Since this is a monorepo, you **must** set the Root Directory to `backend` so Render finds `backend/package.json`.

#### Render Web Service Settings

| Setting | Value |
|---|---|
| **Root Directory** | `backend` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |

> ✅ `npm start` runs `node src/server.js` — no `nodemon`, no `npm run dev`. This is already configured in `backend/package.json`.

#### Required Environment Variables (set in Render Dashboard → Environment)

| Variable | Description | Example Value |
|---|---|---|
| `PORT` | Render injects this automatically — do **not** hardcode | _(auto-injected by Render)_ |
| `NODE_ENV` | Set to `production` | `production` |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster.mongodb.net/procommerce` |
| `JWT_SECRET` | Secret for signing JWTs | Long random string |
| `JWT_EXPIRES_IN` | Token expiry duration | `7d` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account cloud name | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary API Key | `123456789012345` |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret | `secret_string` |
| `RAZORPAY_KEY_ID` | Razorpay Test Key ID | `rzp_test_...` |
| `RAZORPAY_KEY_SECRET` | Razorpay Test Key Secret | `secret_string` |
| `CLIENT_URL` | Your deployed frontend URL (for CORS) | `https://your-app.vercel.app` |

> ⚠️ **Important**: `PORT` is injected automatically by Render at runtime. The server already reads `process.env.PORT || 5000`, so this works correctly without any code changes.

### Deploying Frontend (Vercel / Netlify)

1. Connect your repository to **Vercel**.
2. Set Root Directory to `frontend`.
3. Select Framework Preset: **Vite**.
4. Set Build Command to `npm run build` and Output Directory to `dist`.
5. Add the following environment variables:

| Variable | Value |
|---|---|
| `VITE_API_BASE_URL` | `https://<your-render-backend>.onrender.com/api` |
| `VITE_RAZORPAY_KEY_ID` | `rzp_test_...` |

6. Click **Deploy**.

---

## 📜 License

This project is open-source and available under the [MIT License](LICENSE).
