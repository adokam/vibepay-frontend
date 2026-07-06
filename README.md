# VibePay — Frontend

Full Next.js (App Router) + Tailwind frontend for VibePay, wired to the
`vibepay-backend` API. Installable as a PWA.

## Setup

```bash
npx create-next-app@latest vibepay --tailwind --app --src-dir=false
cd vibepay
```
Copy every file from this zip into that project (overwrite what conflicts —
see the note on file extensions below if you hit duplicates).

```bash
npm install lucide-react next-pwa
cp .env.example .env.local
```
Set `NEXT_PUBLIC_API_URL` in `.env.local` to wherever `vibepay-backend` is
running (`http://localhost:4000/api/v1` locally, or your Render URL + `/api/v1`
in production).

```bash
npm run dev
```

## A note on file extensions
This project is plain JavaScript (`.jsx`/`.js`). If your `create-next-app`
scaffold used TypeScript, you'll have duplicate files (e.g. `page.tsx` next
to this zip's `page.jsx`) — delete the `.tsx`/`.ts` ones so there's only one
per route, or Next.js won't know which to use.

## What's wired to the real backend
- **Auth**: signup → SMS OTP → session, login (with automatic redirect to
  finish OTP verification if a phone isn't verified yet), forgot/reset
  password, automatic access-token refresh (session survives past the
  15-minute token lifetime without forcing a re-login).
- **KYC**: `components/kyc/KycModal.jsx` — submits BVN/NIN, Monnify verifies
  instantly (no manual review, no admin queue). Opens automatically once per
  session for unverified users, and automatically whenever any page hits the
  backend's `403 KYC_REQUIRED` response.
- **Dashboard, Wallet, Services, Referral, Merchant, Profile** — all real
  data, no more mock arrays.
- **Public payment links** (`/pay/[code]`) — the page a merchant's customer
  actually lands on when paying via a generated link.
- **Notifications** — real bell icon + dropdown, backed by the backend's
  notifications endpoints, polls for unread count.

## PWA (installable on phones)
Manifest + icons are already in `public/`. After `npm install next-pwa`,
`npm run build && npm start` will generate the service worker automatically.
In dev (`npm run dev`) the service worker is disabled on purpose — this is
normal and avoids stale-cache confusion while you're iterating.

## Before you launch
- Fill in the bracketed placeholders in `app/terms`, `app/privacy`, and
  `app/support` (business name, support email/phone/hours) and have a lawyer
  review the legal pages.
- Swap the Unsplash placeholder images (login/signup backgrounds) for your
  own.
- See `PROJECT.md` → "Known gaps / next steps" for a few small things
  (bank-code lookup, real payment-link checkout) still using simplified
  stand-ins that match the backend's current stub state.

## Colors & style
Deep green `#008751`, accent orange-gold `#FF9F1C`, dark `#0A1428`, light
`#F8F9FA`. Lucide icons only — no emoji anywhere in the product.
