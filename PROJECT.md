# VibePay — Project Tracker

## Brand
- Name: VibePay | Tagline: "Pay smooth"
- Green: #008751 | Orange: #FF9F1C | Dark: #0A1428 | Light: #F8F9FA
- Font: Inter | Icons: Lucide only (no emoji)
- Tone: Direct, friendly, Nigerian fintech — no corporate filler copy

## Stack
- Framework: Next.js (App Router)
- Styling: Tailwind CSS (custom tokens, no shadcn)
- Icons: lucide-react
- Auth: JWT + OTP (Termii for SMS — backend phase)
- Payments: Monnify (virtual accounts, webhooks, payouts — backend phase)
- VTU/Bills: TBD (VTpass / Baxi / Flutterwave Bills — backend phase)

## Shared Components (components/)
### ui/
- [x] Button.jsx     — variants: primary, accent, outline, ghost, dark
- [x] Card.jsx       — variants: default, dark, green, flat
- [x] Input.jsx      — with icon, error state, password toggle
- [x] Badge.jsx      — tones: green, orange, neutral, dark
- [x] Modal.jsx      — bottom-sheet on mobile, centered on desktop

### layout/
- [x] Logo.jsx           — SVG mark + wordmark, configurable size + color
- [x] Navbar.jsx         — sticky, for marketing/public pages
- [x] Footer.jsx         — for marketing/public pages
- [x] BottomNav.jsx      — fixed tab bar for logged-in pages (mobile/tablet, hidden md+)
- [x] DesktopSidebar.jsx — fixed left nav for logged-in pages (desktop, md+)
- [x] AppTopBar.jsx      — shared sticky top bar (logo on mobile, bell + avatar always) for logged-in pages

## Authenticated layout (app/(authenticated)/)
Dashboard, Services, Wallet, Referral, Merchant, and Profile all live inside the
`(authenticated)` route group and share `app/(authenticated)/layout.jsx`, which
renders `DesktopSidebar` + `AppTopBar` + `BottomNav` once instead of each page
duplicating its own header. URLs are unchanged (route groups don't add a
path segment) — `/dashboard`, `/wallet`, etc. still resolve the same way.

- Mobile/tablet (< md): single column, fixed `BottomNav`, unchanged from before.
- Desktop (md+): fixed 256px left sidebar with nav, `BottomNav` hidden, and each
  page arranges its content in a real dashboard grid (e.g. wallet balance +
  account details in a left rail with transactions in a wider right column,
  dashboard's wallet card + quick actions next to a transactions rail on `lg+`)
  instead of a single mobile-width column stretched into empty whitespace.

`app/merchant/apply/page.jsx` (the 4-step application wizard) intentionally
stays outside the group — it's a focused, full-bleed flow without the
sidebar/bottom nav chrome, same as `login` and `signup`.


## Pages — FRONTEND + BACKEND WIRED
- [x] Landing              app/page.jsx
- [x] Login                app/login/page.jsx          — real auth, redirects to signup OTP step if phone unverified
- [x] Forgot password      app/forgot-password/page.jsx — 2-step: request code → reset
- [x] Signup               app/signup/page.jsx          (3-step: form → OTP → wallet ready), real signup/OTP verify
- [x] Dashboard            app/(authenticated)/dashboard/page.jsx — real wallet + transactions + role from session
- [x] Services             app/(authenticated)/services/page.jsx  — real airtime/data/bills purchase, ?tab= deep link
- [x] Merchant dashboard   app/(authenticated)/merchant/page.jsx  — real stats, payment link generation, withdraw
- [x] Merchant apply       app/merchant/apply/page.jsx  — real submission; address now required (matches backend)
- [x] Wallet               app/(authenticated)/wallet/page.jsx    — real balance, virtual account, tx history, withdraw
- [x] Referral             app/(authenticated)/referral/page.jsx  — real code/link, referrals, leaderboard
- [x] Profile & settings   app/(authenticated)/profile/page.jsx   — real profile edit, phone change, PIN, bank accounts
- [x] Public payment link  app/pay/[code]/page.jsx      — NEW: customer-facing page for merchant payment links
- [x] Terms                app/terms/page.jsx           — template content, needs legal review + business name filled in
- [x] Privacy              app/privacy/page.jsx         — template content, needs legal review
- [x] Support              app/support/page.jsx         — FAQ + contact; email/phone/hours are placeholders to fill in

## Backend integration (lib/)
- `lib/api.js` — fetch wrapper; automatically retries once on a 401 by
  refreshing the access token (see AuthProvider), so a session survives past
  the 15-minute access token lifetime without forcing a re-login.
- `lib/auth.jsx` — AuthProvider/useAuth: signup, OTP verify, login, logout,
  forgot/reset password, session restore on page load, KYC modal open/close.
- `lib/useAuthedApi.js` — wraps api.js with the current token AND catches
  the backend's `403 { code: "KYC_REQUIRED" }` response to auto-open the
  shared KYC modal — any page calling a money-moving endpoint gets this for
  free without its own try/catch for it.
- `lib/format.js` — formatNaira, shared across all pages.
- `(authenticated)/layout.jsx` — guards the whole route group (redirects to
  /login if no session) and nudges unverified users toward the KYC modal
  once per session on first load.

## KYC flow (matches backend exactly)
- No manual review, no admin queue — `components/kyc/KycModal.jsx` submits
  BVN/NIN straight to `/kyc/submit`, which Monnify verifies as part of
  creating the virtual account. Verified → wallet has an account number
  immediately. Rejected → Monnify's specific reason is shown, user can retry.
- Browsing/dashboard works before KYC; only money-moving actions trigger the modal.

## Notifications
- Real Lucide icons only (Bell for the trigger, Wallet/ShieldCheck/Store/Gift/Receipt
  per notification type) — no emoji anywhere, matching the rest of the app.
- `components/layout/NotificationsBell.jsx` — dropdown panel, polls unread
  count every 30s, mark-one-read and mark-all-read, backed by the backend's
  `notifications` module (list/unread-count/mark-read/mark-all-read).

## PWA (installable on phones)
- `public/manifest.json` + `public/icons/*` (generated from the VibePay mark,
  72px–512px + a maskable variant for Android's adaptive icons).
- `next.config.js` wrapped with `next-pwa` (auto-generates the service worker
  at build time — nothing to hand-write). Disabled in dev to avoid stale-cache
  headaches while iterating.
- `components/pwa/InstallPrompt.jsx` — custom "Install VibePay" banner using
  the `beforeinstallprompt` event (Android/desktop Chrome/Edge). iOS doesn't
  fire that event; iOS users install via Share → Add to Home Screen instead,
  and still get the right icon/name from manifest.json.
- **You'll need to `npm install next-pwa` before building** — it's not in a
  committed package.json since this repo doesn't ship one (see README).

## Role system (real, from session — no more mock)
- Roles come from `useAuth().user.role`: `"user"` | `"pending_merchant"` | `"merchant"`
- `"user"`             → sees BecomeMerchantStrip (dashed card, apply CTA)
- `"pending_merchant"` → sees PendingStrip (orange, under review message)
- `"merchant"`         → sees MerchantStrip (dark card, today's sales + profit, real data)
- Profile and BottomNav/DesktopSidebar all read the same session state

## Decisions Made
- Plain custom components, no shadcn/ui
- Mobile-first; BottomNav on mobile/tablet, DesktopSidebar on desktop (md+)
- Images: Unsplash placeholders — swap for Nigerian lifestyle shots before launch
- No emoji anywhere, Lucide icons only
- Signup: 3-step (form → OTP → success + account number shown)
- Services: tabs with confirm modal before every purchase
- Merchant apply: 4-step (business info → use cases → bank → review & submit)
- Auth tokens persisted in localStorage (access + refresh) — this is a real
  deployed app, not a sandboxed preview, so this is the normal/correct pattern
- Custom JWT auth (not Supabase Auth) — matches the role system and lets the
  backend use Termii directly for OTP, see BACKEND_READINESS.md

## Known gaps / next steps
1. Fill in the bracketed placeholders in Terms/Privacy/Support with real
   business details, then have a lawyer review Terms + Privacy before launch.
2. `npm install next-pwa` (and add a `package.json` generally, if you haven't
   from `create-next-app` already — see README).
3. Bank account add currently derives a fake "bank code" from the bank name
   (`bankName.slice(0,3).toUpperCase()`) since there's no real bank-code list
   wired in yet — swap for a real Nigerian bank list (with NIP codes) before
   withdrawals go live, or Monnify's transfer API will reject it.
4. The public payment-link page (`/pay/[code]`) simulates payment success
   immediately, matching the backend's current stub — wire in a real Monnify
   hosted checkout there before accepting real customer payments.
5. Image uploads (e.g. profile picture) aren't wired yet — see the Supabase
   Storage walkthrough from our conversation for a free option.
