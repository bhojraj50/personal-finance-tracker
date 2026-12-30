# Personal Finance Tracker

A responsive web app for recording income and expenses, seeing where the money goes, and keeping to a monthly budget. Each user logs in and sees only their own data.

**Submitted by:** YOUR NAME HERE
**Live demo:** add your Vercel link here after deploying

![Dashboard with totals, charts and recent transactions](docs/dashboard.png)

| Budget | Phone, dark mode |
|---|---|
| ![Budget page](docs/budget.png) | ![Dashboard on a phone](docs/mobile-dark.png) |

The screenshots show made-up data from the demo account.

## Features

- Sign up, log in and log out with JWT; pages and API routes are protected
- Add, edit and delete income and expenses with a category, date and notes
- Totals for income, expenses and balance
- Pie chart by category and bar chart by month, updated after every change
- Filters by type, category and dates, which also update the charts
- Full history in pages, with CSV export
- Monthly limit per category, showing what is left or overspent
- Phone, tablet and desktop layouts, with light and dark mode
- Form checks, loading indicators and toast messages

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, Tailwind CSS, Context API, React Router, Axios, Recharts, react-hot-toast |
| Backend | Node.js, Express, Zod |
| Database | MongoDB with Mongoose |
| Security | JWT, bcrypt, Helmet, CORS, login rate limit |
| Tests | Node test runner, Supertest |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer and a MongoDB database: a free [Atlas](https://www.mongodb.com/atlas) cluster or a local install.

**1. API** (first terminal)

```bash
cd server
npm install
cp .env.example .env     # Windows: copy .env.example .env
```

Open `.env` and set `MONGO_URI` and `JWT_SECRET` (the file shows how to generate one). Then:

```bash
npm run seed             # optional: demo account with six months of data
npm run dev              # http://localhost:4000
```

**2. Website** (second terminal)

```bash
cd client
npm install
npm run dev              # http://localhost:5173
```

After seeding, log in with `demo@example.com` and `demo-password`. Do not seed a public deployment with this known password.

## Tests

```bash
cd server
npm test
```

13 tests run against a real temporary MongoDB, never your own data. The first run downloads MongoDB. They cover login, expired and forged tokens, bad input, keeping users' data apart, filters, exact totals, CSV export and budgets.

## API

All routes except register, login and health need the header `Authorization: Bearer <token>`.

| Method and path | Purpose |
|---|---|
| `POST /auth/register`, `POST /auth/login` | Returns a token and the user |
| `GET /auth/me` | The logged-in user |
| `GET /transactions` | List; accepts `type`, `category`, `from`, `to`, `page`, `limit` |
| `POST /transactions` | Add |
| `PUT /transactions/:id` | Edit |
| `DELETE /transactions/:id` | Delete |
| `GET /transactions/summary` | Totals, by category and by month; same filters |
| `GET /transactions/export` | CSV download; same filters |
| `GET /budgets?month=2026-12` | Limits and spending for a month |
| `PUT /budgets` | Set a category's limit from a month onwards |
| `GET /health` | Check that the API is running |

## Folders

```
client/src   api (Axios), context (login and data), components, pages, utils
server/src   routes > middleware > controllers > services > models
server/tests API tests
docs         screenshots and HOW-IT-WORKS.md
```

## Deploy

1. **MongoDB Atlas:** create a free cluster and a database user, and allow network access from anywhere (`0.0.0.0/0`), because Render's free addresses change. Use a long password. Copy the connection string and put a database name such as `finance-tracker` before the `?`.
2. **Render:** choose New > Blueprint and pick this repository. Paste the connection string as `MONGO_URI`, and `http://localhost:5173` as `CLIENT_URL` for now. Copy the API's address.
3. **Vercel:** import this repository, set **Root Directory** to `client`, and add `VITE_API_URL` with the API's address. Deploy.
4. **Render again:** change `CLIENT_URL` to the Vercel address, so that the browser may call the API.

Secrets live in `.env` or the host's settings, never in the repository.

## Limits

- Amounts are in Indian rupees only.
- There is no password reset or email confirmation.
- The token is kept in localStorage, so logging out clears it on that device only.
- A free Render server sleeps when idle, so the first visit can take about a minute.
- Not built from the bonus list: PDF export, email reports, recurring transactions, installable app.
