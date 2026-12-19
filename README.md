# CaterPro — Catering Service Management Platform (Client)

CaterPro is an online catering marketplace that connects customers with verified catering businesses. Customers compare fixed-price packages, see the full menu, request a booking and **pay only after the event is completed**. Catering managers and admins get dedicated dashboards.

**Live URL:** https://YOUR-CLIENT-URL.vercel.app  
**API URL:** https://YOUR-SERVER-URL.vercel.app  
**Server repository:** see the `server/` folder / your server repo link

## Purpose

Replace the phone calls, price negotiation and advance-payment risk of event catering with one transparent platform: fixed price per person, server-calculated totals, step-by-step event tracking and secure post-service payment.

## Key Features

- **Three roles with RBAC** — Customer (default), Catering Manager (admin-authorised only), Admin
- **BetterAuth** (MongoDB adapter) — email/password + Google login, persistent sessions, JWT issued for the Express API
- **Packages** — public listing with backend search, category + price filters, sorting and pagination; details page with grouped menu items
- **Booking flow** — customer request → manager accepts/rejects → Preparation → In Progress → Completed → customer pays
- **Pay after service (Stripe)** — only for Completed bookings, amount calculated on the server, verified on the server, duplicate payments blocked
- **Manager dashboard** — package CRUD with embedded menu items, requests, events workflow, payments/revenue, business profile
- **Admin dashboard** — managers, customers (role change), packages moderation, categories CRUD, bookings monitor, transactions
- **Analytics** — MongoDB aggregation pipelines + Recharts (monthly revenue, status distribution, popular packages, bookings per manager)
- **CaterPro Assistant (AI)** — Gemini chatbot grounded in live package data (never invents prices)
- In-app notifications, reviews and testimonials, toast feedback, skeleton/empty/error states, confirmation dialogs
- Responsive design (mobile, tablet, desktop), custom 404 and Unauthorized pages, Framer Motion (Motion) animations

## npm Packages Used

| Package | Purpose |
| --- | --- |
| `next`, `react`, `react-dom` | App Router framework |
| `tailwindcss`, `daisyui` | Styling and UI components (custom `caterpro` theme) |
| `better-auth` | Authentication (MongoDB adapter, JWT plugin, Google OAuth) |
| `mongodb` | Database driver for BetterAuth |
| `motion` | Animations (Framer Motion successor) |
| `recharts` | Dashboard charts |
| `sonner` | Toast notifications |
| `lucide-react` | Icons |
| `react-hook-form` | Form utilities |

## Getting Started

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
```

### Environment variables (`.env.local`)

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Express API base, e.g. `http://localhost:5000/api` |
| `NEXT_PUBLIC_APP_URL` | This site's URL |
| `BETTER_AUTH_SECRET` | Long random secret |
| `BETTER_AUTH_URL` | This site's URL |
| `MONGODB_URI`, `DB_NAME` | Same database as the server |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |

No secrets are committed — `.env*` files are git-ignored.
