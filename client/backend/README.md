# E-commerce Backend

This backend is a lightweight Node/Express API for the Expo e-commerce client.

## Run locally

1. Install dependencies from the `backend` folder:

```bash
cd backend
npm install
```

2. Start the backend:

```bash
npm start
```

3. The API will be available at `http://localhost:4000`.

## Available API routes

- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `GET /api/orders`
- `GET /api/orders/:id`
- `GET /api/addresses`
- `POST /api/addresses`
- `PUT /api/addresses/:id`
- `DELETE /api/addresses/:id`
- `GET /api/admin/stats`
- `GET /api/admin/products`
- `GET /api/admin/orders`
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

Use `admin@example.com` / `Admin123!` or `user@example.com` / `User123!` for the seeded accounts.
