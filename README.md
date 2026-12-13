# GoCart

A multi-vendor e-commerce website. Customers shop from many stores in one place, sellers run their own store, and admins manage the whole platform.

Built with Next.js, React, Redux Toolkit, Tailwind CSS and MongoDB.

![GoCart home page](docs/screenshots/home.png)

| Shop | Seller dashboard | Admin dashboard |
|---|---|---|
| ![Shop page with product filters](docs/screenshots/shop.png) | ![Seller dashboard with sales chart](docs/screenshots/seller.png) | ![Admin dashboard with platform totals](docs/screenshots/admin.png) |

The screenshots use the sample data from `npm run seed`.

## Features

**Customers**
- Create an account, log in, edit the profile and change the password
- Search products, filter by category and stock, and sort by price, rating or popularity
- Cart that works before login and joins the account's cart after login
- Saved addresses, coupons, cash on delivery and optional card payments
- Order history with live status, cancelling, and reviews for delivered products
- GoCart Plus membership with free shipping and members-only coupons

**Sellers**
- Apply to open a store
- Dashboard with earnings, orders per day and latest reviews
- Add, edit and delete products with image upload, and mark them in or out of stock
- See orders and update their status

**Admins**
- Dashboard with platform totals and an orders chart
- Approve or reject new stores, and turn stores on or off
- Create and delete coupons
- Manage Plus members and read contact messages

## Getting started

You need [Node.js](https://nodejs.org) 20 or newer and [MongoDB Community Server](https://www.mongodb.com/try/download/community), or a free [MongoDB Atlas](https://www.mongodb.com/atlas) database.

1. Install the packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to a new file named `.env` and fill in `JWT_SECRET` with a long random text. This command makes one:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

3. Start the database and leave this terminal open. Skip this step if MongoDB already runs on your computer or if you use Atlas (then put your Atlas address in `MONGODB_URI`).

   ```bash
   npm run db
   ```

4. In a second terminal, add the demo data and start the website:

   ```bash
   npm run seed
   npm run dev
   ```

5. Open http://localhost:3000

## Demo accounts

`npm run seed` creates these accounts. The password for all of them is `Demo1234`.

| Email | Role |
| --- | --- |
| `admin@gocart.test` | Admin |
| `seller@gocart.test` | Seller, Happy Shop |
| `seller2@gocart.test` | Seller, Tech Corner |
| `customer@gocart.test` | Customer with past orders |
| `plus@gocart.test` | Customer with Plus |
| `new@gocart.test` | New customer without orders |

Coupons to try: `NEW20` (first order), `OFF10` (everyone) and `PLUS15` (Plus members).

The demo accounts are for your own computer only. Never add them to a public website.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the website for development |
| `npm run build` | Builds the website for production |
| `npm start` | Runs the built website |
| `npm run db` | Starts a local MongoDB database |
| `npm run seed` | Adds the demo data to an empty database |
| `npm run seed -- --reset` | Deletes everything in the database and adds the demo data again |
| `npm run make-admin -- you@example.com` | Makes an existing account an admin |

## Card payments (optional)

Without a Stripe key the shop offers cash on delivery only. To accept cards:

1. Put your Stripe secret key in `STRIPE_SECRET_KEY`. Use a test key (`sk_test_...`) while developing.
2. In the Stripe dashboard, add a webhook to `https://your-site/api/payments/webhook` for the event `checkout.session.completed`, and put its signing secret in `STRIPE_WEBHOOK_SECRET`.
3. Set `APP_URL` to the public address of your website.

## Project structure

```
app/(public)    Shop, cart, orders, login and other customer pages
app/store       Seller pages
app/admin       Admin pages
app/api         The API used by all pages
components      Shared interface parts
lib             Redux store, price rules and browser helpers
lib/server      Database models, login and other server code
scripts         Database, demo data and admin commands
```

## Credits and license

The original interface design comes from the open-source [GoCart](https://github.com/GreatStackDev/goCart) template by GreatStack. The database, API, login, checkout and the working customer, seller and admin features were added in this project.

Released under the [MIT License](./LICENSE.md).
