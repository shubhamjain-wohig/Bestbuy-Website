# Best Buy (Ecommerce Web)

## Project Structure

- **Backend:** Node.js/Express API in `Best Buy/backend/`
- **Frontend:** Plain HTML/CSS/JS in `Best Buy/frontend/`
- **Entry point:** `Best Buy/backend/server.js`

## Running the App

```bash
cd Best Buy/backend
node server.js
```

Server serves frontend statically. Access at: `http://localhost:5000/login.html`

## Required Setup

1. **Backend env** - Create `Best Buy/backend/.env` with:
   ```
   MONGO_URI=mongodb_connection_string
   JWT_SECRET=your_secret
   STRIPE_SECRET_KEY=sk_test_xxx
   PORT=5000
   ```

2. **Frontend config** - Edit `Best Buy/frontend/js/config.js`:
   ```js
   window.API_BASE = 'http://localhost:5000';
   window.STRIPE_PK = 'pk_test_xxx';
   ```

## No Test Suite

`npm test` is not configured (echo error). No lint/typecheck commands exist.

## Key Files

- `backend/server.js` - Express entry, serves frontend statically, mounts `/api/auth`, `/api/products`, `/api/orders`
- `backend/middleware/auth.js` - JWT verify + admin role guard
- `frontend/js/auth.js` - Client-side token/role helpers
- `frontend/js/config.js` - API base and Stripe public key

## Stripe Test Cards

- Success: `4242 4242 4242 4242`
- Insufficient funds: `4000 0000 0000 9995`
- Declined: `4000 0000 0000 0002`

## Admin Creation

1. Go to `signup.html`
2. Select **Admin** role from dropdown
3. Submit → login as admin

## Important Notes

- Product images are URL strings only (no file upload/multer)
- Backend serves frontend from `../frontend` relative to server.js
- No hot reload - restart server after code changes