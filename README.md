# GuardianNest

Caregiver booking for families in Bangladesh: baby care, elderly companionship and sick care at home. Families book verified caregivers by the hour or day, pay online, and follow each booking from request to receipt.

**Live:** https://guardiannest.vercel.app

This is a demo project. Payments run in **test / sandbox mode**, and the login page has one-tap demo accounts for all three roles.

## Features

**Public site**
- Services, caregiver directory with search and filters, caregiver profiles with reviews
- About and contact pages, FAQ on the home page
- Light and dark themes, responsive from 375px up

**Customers**
- Step-by-step booking with date, location (division, district, city, area) and care notes
- Pay with **Moneybag** (mobile wallets and local cards, BDT) or **Stripe** (cards)
- Booking timeline, reschedule, cancel, printable receipt, email confirmation
- Reviews, favourite caregivers, profile and password settings

**Caregivers**
- Accept or decline requests, schedule, earnings, received reviews
- Public profile editor, availability and payout settings

**Admins**
- Overview with revenue and booking charts
- Bookings as a table or a drag-and-drop board that only allows legal status changes
- Caregiver verification, customer management, review moderation, payments
- Command palette (`Ctrl/Cmd + K`) to jump to pages, actions and records
- Appearance settings applied site-wide: brand colours, corner radius, sidebar style, colour mode, text size, heading font, table density, animations
- Platform settings, including a switch that pauses new bookings

**Accounts and security**
- Email/password and Google sign-in, password reset by email
- Role-based route protection, sign-in rate limiting
- A booking is marked Paid only after the payment provider confirms it to the server

## Tech stack

| Area | Used |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript (strict) |
| Styling and UI | Tailwind CSS 4, shadcn/ui on Radix, Lucide icons, Motion |
| Data | MongoDB with Mongoose |
| Auth | NextAuth v5 (credentials and Google) |
| Forms and validation | React Hook Form, Zod |
| Tables, charts, drag and drop | TanStack Table, Recharts, dnd-kit |
| Payments | Stripe, Moneybag |
| Email and uploads | Resend, imgBB |
| Hosting | Vercel |

## Getting started

You need Node.js 20 or newer and a MongoDB database (a free Atlas cluster works).

```bash
git clone https://github.com/mdnurnabirana/GuardianNest.git
cd GuardianNest
npm install
cp .env.example .env    # then fill in the values
npm run dev             # http://localhost:3000
```

### Demo data (optional, development databases only)

The seed script creates the demo admin, customer and caregiver accounts plus sample caregivers, bookings and reviews. It refuses to run without `ALLOW_SEED=1`.

```bash
ALLOW_SEED=1 npm run seed                      # macOS, Linux, Git Bash
$env:ALLOW_SEED="1"; npm run seed              # Windows PowerShell
```

The demo password is defined in [`scripts/seed.mjs`](scripts/seed.mjs). Because it is public, do not seed a database that holds real people's data.

### Scripts

| Command | Does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run seed` | Demo data (see above) |
| `node scripts/optimize-images.mjs` | Re-optimise `public/images/` |

## Environment variables

Copy [`.env.example`](.env.example) to `.env`. Never commit `.env`.

| Variable | Needed for |
|---|---|
| `MONGODB_URI` | Database |
| `NEXTAUTH_SECRET` | Signing sessions (any long random string) |
| `NEXTAUTH_URL` | The app's own address. Use `http://localhost:3000` locally; payment providers send customers back here |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in |
| `RESEND_API_KEY`, `EMAIL_FROM` | Booking confirmations and password reset email |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY` | Stripe checkout |
| `STRIPE_WEBHOOK_SECRET` | Verifying Stripe webhooks |
| `MONEYBAG_API_KEY` | Moneybag checkout |
| `MONEYBAG_BASE_URL` | Defaults to the sandbox API |
| `MONEYBAG_WEBHOOK_SECRET` | Verifying Moneybag webhooks |
| `IMGBB_API_KEY` | Profile photo uploads |

## Payments

Webhooks need a public HTTPS address, so they are registered against the deployed site.

| Provider | Webhook URL | Events | Dashboard |
|---|---|---|---|
| Stripe | `/api/payment/webhook` | `checkout.session.completed` | [Stripe](https://dashboard.stripe.com/test/workbench/webhooks) |
| Moneybag | `/api/payment/moneybag/webhook` | `payment.success`, `payment.failed` | [Moneybag](https://developers.moneybag.com.bd/dashboard) |

To test Stripe webhooks on your machine, run `stripe listen --forward-to localhost:3000/api/payment/webhook` and use the secret it prints. Stripe's test card is `4242 4242 4242 4242` with any future date and CVC.

Going live needs live keys from both providers, and Moneybag's production API address in `MONEYBAG_BASE_URL`.

## Project structure

```
app/            routes: (public), (auth), (protected), dashboard, api
components/     ui primitives, dashboard, home, layout, motion
lib/            auth, data access, payments, email, theme, validation
models/         Mongoose models
data/           service catalogue and location data
scripts/        seed and image optimisation
proxy.ts        route protection
```

## Deployment

Import the repository into Vercel, add every variable above to the project, and set `NEXTAUTH_URL` to the production address. Then register the two webhooks and redeploy so the new secrets take effect.

## Known limitations

- No chat, maps or calendar sync.
- Sign-in rate limiting is held in memory, per server instance.
- Images and testimonials are demo content; replace them before a real launch.
