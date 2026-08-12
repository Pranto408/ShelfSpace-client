# EJP-13 Store — Frontend

Next.js (App Router + TypeScript + Tailwind) frontend for the SCIC/EJP-13
Express + Prisma + PostgreSQL backend. Satisfies the project's frontend
integration requirements:

- Consumes every backend module: Auth, Categories, Products, Reviews, Orders
- Authentication works end-to-end (JWT stored client-side, sent on every
  protected request)
- CRUD operations update the UI immediately after each request

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Point the app at your backend. Edit `.env.local`:
   ```
   NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
   ```
   Change this to your deployed backend URL when you deploy the frontend.

3. Make sure your backend server (the Express/Prisma project) is running.

4. Run the dev server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

## Pages

| Route              | Purpose                                                        |
|---------------------|------------------------------------------------------------------|
| `/`                 | Landing page                                                    |
| `/register`         | Create an account — `POST /auth/register`                       |
| `/login`            | Log in, stores JWT — `POST /auth/login`                         |
| `/categories`       | List categories; admins can create/delete                       |
| `/products`         | List products with category; admins can create                  |
| `/products/[id]`    | Product detail, reviews list, and review form for logged-in users|
| `/orders`           | Build and place an order; admins see and update all orders       |

## Notes

- The JWT and logged-in user are kept in `localStorage` under the key
  `scic_ejp13_auth` and attached as `Authorization: Bearer <token>` on every
  request that needs it.
- Admin-only actions (creating categories/products, viewing all orders,
  changing order status) only appear in the UI when the logged-in user's
  role is `ADMIN` — but the backend also enforces this independently.
- To test admin features, promote a user's `role` to `ADMIN` directly in
  the database (e.g. via Prisma Studio or a SQL update), the same way you
  did on the backend.

## Build for production

```bash
npm run build
npm start
```
