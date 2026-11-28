# FanDeal Frontend

React application for creating food combo posters and managing products and poster reviews.

## Tech stack

React, Vite, Redux Toolkit, React Router, Axios, CSS, React Toastify and Lucide React.

## Setup

Use Node.js 22.13 or newer and make sure the [backend](../backend/README.md) is running.

From the `frontend` folder:

```bash
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SERVER_URL=http://localhost:5000
```

Start the application:

```bash
npm run dev
```

Open http://localhost:5173.

## Features

User:
- Register and log in.
- Select or unselect one Burger, Side and Drink.
- Drag products onto the poster and submit it.
- View the submitted poster and its review status.
- Delete the existing poster before creating a new one.

Admin:
- Add, view, edit and delete products.
- View submitted posters and approve or reject Pending posters.

Submitted posters are locked. Approval and rejection are final for each poster. Confirmation dialogs are used for submission, deletion, review and logout.

## Build

```bash
npm run build
```

API documentation: http://localhost:5000/api-docs
