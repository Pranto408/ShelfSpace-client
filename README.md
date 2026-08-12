# ShelfSpace — Frontend

The client application for ShelfSpace, a small e-commerce storefront built
to consume the ShelfSpace backend API end-to-end — authentication, product
browsing, reviews, and order placement.

**Live site:** https://shelf-space-client.vercel.app
**Repository:** https://github.com/Pranto408/ShelfSpace-client
**Backend API:** https://shelfspace-server-x093.onrender.com

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Deployment:** Vercel

## Features

- Registration and login with JWT stored client-side and attached to every
  protected request
- Category browsing, with admin-only create/delete
- Product catalog with category info, admin-only create
- Product detail pages with customer reviews and a review form
- Order builder — add multiple products with quantities, submit as a
  single order, see the live total
- Admin view of all orders with inline status updates
- Every CRUD action updates the UI immediately after the request completes

## Pages

| Route             | Purpose                                            |
|--------------------|-----------------------------------------------------|
| `/`                | Landing page                                        |
| `/register`        | Create an account                                    |
| `/login`           | Log in (stores JWT)                                  |
| `/categories`      | Browse / manage categories                           |
| `/products`        | Browse / manage products                             |
| `/products/[id]`   | Product detail, reviews, review form                 |
| `/orders`          | Place orders, view/manage orders (admin)             |

## Getting Started Locally

```bash
git clone https://github.com/Pranto408/ShelfSpace-client.git
cd ShelfSpace-client
npm install
```

Create a `.env.local` file:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
```
(Point this at the ShelfSpace backend — local or deployed.)

```bash
npm run dev
```

Runs at `http://localhost:3000`.

## Notes

- Admin-only UI (create/delete buttons, all-orders view) only appears when
  the logged-in user's role is `ADMIN`. The backend enforces this
  independently, regardless of what the UI shows.
- The backend runs on Render's free tier, which sleeps after inactivity —
  the first request after idle time can take 30-60 seconds to respond.
