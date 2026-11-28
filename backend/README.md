# FanDeal Backend

REST APIs for user authentication, product management and poster creation and review.

## Tech stack

Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Joi, Multer and Swagger UI.

## Setup

Requirements: Node.js 22.13 or newer and a running MongoDB server.

From the `backend` folder:

```bash
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/fandeal_db
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:5173
```

Replace `JWT_SECRET` with your own random secret. Do not commit the `.env` file.

```bash
npm run dev
```

Server: http://localhost:5000

## Admin setup

1. Register an account using the registration API or frontend.
2. In MongoDB Compass, open the `users` collection in `fandeal_db`.
3. Set the account's `is_admin` field to numeric `1`.
4. Log in again and add at least one Burger, Side and Drink with product images.

Use a separate regular user account to create posters.

## API documentation

Swagger UI: http://localhost:5000/api-docs

The documentation contains Admin and User APIs, request bodies, response examples and status codes. Log in and paste the JWT into the Authorize dialog to test protected APIs.

## Business rules

- Passwords are hashed using bcrypt. Admin APIs require admin privileges.
- Product images are stored locally in `uploads` (JPEG, PNG or WEBP, up to 5 MB).
- Each user can have one active poster with one product from each category.
- Submitted posters are locked and start with Pending status.
- Admin can approve or reject a Pending poster only once.
- Users can view their poster in any review status and delete it to start again.
- Products and posters use soft deletion. Products used in active posters cannot be edited or deleted.

Frontend setup: [Frontend README](../frontend/README.md)
