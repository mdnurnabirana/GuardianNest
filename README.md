# GuardianNest

Trusted caregiver booking for families in Bangladesh — baby care, elderly
companionship, and sick care at home. Customers book hourly or daily care for
background-checked, ID-verified caregivers, pay securely via Stripe, and
track everything from booking to printable receipt.

**Stack:** TypeScript (strict) · Next.js 16 (App Router) · React 19 ·
Tailwind CSS v4 · shadcn/ui + Radix · Motion · MongoDB/Mongoose · NextAuth v5
(Credentials + Google) · Stripe · Resend · imgBB uploads.

> This branch (`redesign/next16-typescript`) is a full rebuild/migration of
> the legacy Next 15/JavaScript app (`origin/main`, kept locally on
> `archive/next15-js`). Live legacy product: https://guardiannest.vercel.app

## Quick start

```bash
npm install
cp .env.example .env   # then fill in real values (see below)
npm run dev            # http://localhost:3000
```

Scripts: `dev` · `build` · `start` · `lint` · `seed` (guarded, see below) ·
`node scripts/optimize-images.mjs` (re-optimize `public/images/`).

Quality gates before committing: `npx tsc --noEmit`, `npm run lint`,
`npm run build` — all must pass.

## Environment variables

Copy `.env.example` to `.env`. Never commit `.env`.

| Variable | Required for |
|---|---|
| `MONGODB_URI` | Database (Atlas) |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL` | Sessions. Note: `NEXTAUTH_URL` also sets the OAuth callback + email links — localhost sign-out redirects use it, so keep it matching your deployment |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional Google login |
| `RESEND_API_KEY`, `EMAIL_FROM` | Booking confirmations + password-reset mail |
| `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` | Checkout + webhook-verified payments (test keys work locally; webhook needs `stripe listen` or a deployed endpoint) |
| `IMGBB_API_KEY` | Profile-photo uploads (`/api/upload/image`) |

## Accounts & roles

Three roles with separate dashboards under `/dashboard`:

- **Customer** — browse services/caregivers, book, pay, cancel/reschedule,
  review, favourites, profile & settings
- **Caregiver** — booking requests (accept/decline), schedule, earnings,
  received reviews, public-profile editor, availability/payout settings
- **Admin** — overview stats + revenue, all bookings (assign caregivers,
  status changes incl. Disputed), caregiver verification, customer
  management (deactivate, promote/demote), review moderation, payments,
  platform settings (incl. the bookings on/off switch)

Legacy accounts with role `user` are treated as customers. New signups are
`customer`. Admins can promote an account to `caregiver` from the admin
Customers page.

**Seeding (dev databases only):** `npm run seed` refuses to run unless
`ALLOW_SEED=1` is set and `NODE_ENV` is not production. It upserts demo
admin/customer/caregiver accounts. Never seed a production database.

## Routes map

Public: `/`, `/services`, `/service/[service_id]`, `/caregivers`,
`/caregivers/[id]`, `/about`, `/contact`, `/login`, `/register`,
`/forgot-password`, `/reset-password`.

Dashboards: `/dashboard/admin/*` (overview, bookings, caregivers, customers,
reviews, payments, settings) · `/dashboard/customer/*` (overview, bookings,
favourites, reviews, settings) · `/dashboard/caregiver/*` (overview,
requests, schedule, earnings, reviews, profile, settings).

Legacy URLs redirect into the dashboards: `/my-bookings` →
`/dashboard/customer/bookings`, `/profile` →
`/dashboard/customer/settings`, `/admin/bookings` →
`/dashboard/admin/bookings`. Booking/payment/receipt flow:
`/booking/[service_id]` → Stripe Checkout → `/payment/success` + `/receipt`.

## Design system

Tokens live in `app/globals.css` (Tailwind v4 `@theme`): trust navy + teal,
light-first with dark tokens, Fraunces display serif + Inter, Lucide icons
only. UI primitives are shadcn/ui in `components/ui/` (Radix base, CSS
variables mapped onto the GuardianNest palette) plus Animate UI registry
pieces in `components/animate-ui/`. Motion patterns live in
`components/motion/` (Reveal, CountUp, SpotlightCard, Magnetic, custom
cursor, scroll progress) — all restrained, transform/opacity only, and
`prefers-reduced-motion` safe. Component libraries: shadcn MCP
(`opencode.json`, local-only) and the 21st.dev MCP/CLI for reference finds.
A dev-only `/design-system` showcase existed during development and was
removed before launch.

## Imagery & demo data

All site imagery in `public/images/` is AI-generated (Gemini) for this demo
build and optimized by `scripts/optimize-images.mjs`. Featured caregivers in
`lib/constants/caregivers.ts` and testimonial quotes in `data/reviews.json`
are **placeholder demo data** — real caregiver profiles (database-backed)
appear first in listings as they are created/verified; replace the
placeholder entries before production launch.

## Deployment

Vercel-ready: set every variable from `.env.example` in the project, use
live Stripe keys + webhook secret pointing at `/api/payment/webhook`, and a
verified Resend sending domain for `EMAIL_FROM`. Run `npm run build` as the
build command.

## Known limitations

- Lighthouse performance (simulated Moto G, localhost): ~70–82 across
  home/caregivers/login (TBT-bound React hydration); accessibility 97–100,
  SEO/Best Practices 100, CLS ≈ 0. See repo history (Step 13) for detail.
- No messaging/chat, maps, or calendar sync (by design).
- imgBB still hosts uploaded profile photos; swap `POST /api/upload/image`
  for object storage when ready (clients already tolerate failures with
  fallback avatars).
