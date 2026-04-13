# Best Buy

This is a full-stack ecommerce demo using:
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, Stripe payments
- **Frontend:** Plain HTML/CSS/JS (no framework)

## 1. Configure environment variables

Create `backend/.env`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=sk_test_your_secret_key
PORT=5000
```

Set frontend config in `frontend/js/config.js`:

```js
window.API_BASE = "http://localhost:5000";
window.STRIPE_PK = "pk_test_YOUR_KEY_HERE";
```

## 2. Run the app

```bash
cd backend
node server.js
```

The backend serves frontend files statically, so open:
- `http://localhost:5000/login.html`

## 3. Stripe test cards

- `4242 4242 4242 4242` (success)
- `4000 0000 0000 9995` (insufficient funds)
- `4000 0000 0000 0002` (card declined)

Use any future expiry date, any 3-digit CVC, and any ZIP/postal code.

## 4. How to create an admin account

1. Open `signup.html`
2. Enter name, email, password
3. Choose **Admin** in role dropdown
4. Submit and login

## 5. What each file does

### Root

- `README.md`  
  Project setup, run instructions, Stripe test info, and file responsibilities.

---

### Backend (`/backend`)

- `.env`  
  Environment variables (Mongo URI, JWT secret, Stripe secret key, PORT).

- `package.json`  
  Backend dependencies and npm metadata.

- `server.js`  
  Entry point: loads env, configures Express middleware, serves frontend static files, mounts API routes, connects MongoDB, and starts server.

#### Models (`/backend/models`)

- `User.js`  
  User schema/model: name, email, hashed password, role, timestamps.

- `Product.js`  
  Product schema/model: name, description, price, category, image URL, stock, timestamps.

- `Order.js`  
  Order schema/model: user ref, order items (product ref + qty + price), total amount, payment status, Stripe payment ID, timestamps.

#### Middleware (`/backend/middleware`)

- `auth.js`  
  JWT auth middleware (`auth`) and admin guard middleware (`adminOnly`).

#### Controllers (`/backend/controllers`)

- `authController.js`  
  Register/login logic, password hashing, JWT generation.

- `productController.js`  
  Product CRUD handlers (public read, admin create/update/delete).

- `orderController.js`  
  Order creation, Stripe PaymentIntent creation, payment confirmation, user/admin order listing, stock validation/decrement on successful payment.

#### Routes (`/backend/routes`)

- `authRoutes.js`  
  Auth endpoints (`/api/auth/register`, `/api/auth/login`).

- `productRoutes.js`  
  Product endpoints (`/api/products` etc.), with admin protection on write operations.

- `orderRoutes.js`  
  Order endpoints (`/api/orders/create`, `/confirm`, `/my`, `/all`) with auth/admin guards.

---

### Frontend (`/frontend`)

- `login.html`  
  Login form page. Calls `/api/auth/login`, saves token/role, redirects by role.

- `signup.html`  
  Signup form page. Calls `/api/auth/register` with selected role.

- `index.html`  
  Main product listing page with search/filter/sort, image cards, add-to-cart flow, and stock-aware add behavior.

- `cart.html`  
  Cart page with quantity controls, remove item, stock sync checks, total calculation, checkout navigation.

- `checkout.html`  
  Checkout page with Stripe Card Element; creates order, confirms payment, confirms order status, clears cart.

- `orders.html`  
  User orders page; shows order history, line items with product images, total, status badges, and status filters.

- `admin-dashboard.html`  
  Admin panel with sidebar views:
  - Dashboard stats (products/orders/revenue)
  - Product management table + add/edit modal + delete
  - All orders table

#### Frontend assets

- `css/style.css`  
  Shared styling for all pages (auth UI, storefront UI, admin layout, cards, tables, modal, controls).

- `js/config.js`  
  Frontend runtime config (`window.API_BASE`, `window.STRIPE_PK`).

- `js/auth.js`  
  Auth helper utilities: token/role getters, auth headers, logout helper.

## 6. Image handling

Product images use URL strings (`image` field).  
Local upload storage is not used in this version (no multer setup).
