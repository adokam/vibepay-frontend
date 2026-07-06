# VibePay — Backend Readiness Review

Frontend polish is complete. This document reviews the current architecture
and lays out what should happen before backend work starts. No backend code
has been written — this is planning only.

## 1. Architecture review — what's already in good shape

- **Component system.** `Button`, `Card`, `Input`, `Badge`, `Modal` are the
  single source of truth for their concerns and are used consistently across
  every page. No page reaches for a raw `<button>`/`<div>` styled ad hoc for
  things these already cover, with the exception of a few one-off `<select>`
  elements (see §2).
- **Shared authenticated shell.** `app/(authenticated)/layout.jsx` now owns
  the sidebar/top bar/bottom nav for Dashboard, Services, Wallet, Referral,
  Merchant, and Profile. Adding a new authenticated page means adding a
  `page.jsx` under that group — no chrome to duplicate.
- **Design tokens.** Brand colors, radii, and font are centralized in
  `tailwind.config.js` / `globals.css`, not hardcoded ad hoc in most places
  (though see §2 for the exception).
- **Role system.** Dashboard and Profile already branch on a `role` value
  (`user` | `pending` | `merchant`). This maps cleanly onto a JWT claim or
  session field later — no rework needed, just swap `MOCK_ROLE` /
  `USER.role` for real values from an auth context.

## 2. What to clean up before backend work starts

1. **Colors are hardcoded as hex strings in most components** (`"#008751"`,
   `"#0A1428"`, etc.) instead of Tailwind classes (`bg-green`, `text-dark`)
   even though those tokens already exist in `tailwind.config.js`. This
   isn't a functional problem, but it means a future rebrand or dark-mode
   pass has to find-and-replace hex strings across ~15 files instead of
   editing the token file. Worth a pass to swap literal hexes for the
   Tailwind color classes where they're already defined equivalents.
2. **No shared data-fetching or auth layer yet.** Every page currently
   imports its own mock arrays (`transactions`, `stats`, `referrals`, etc.)
   directly in the component file. Before wiring real endpoints, introduce:
   - `lib/api.js` — a single fetch wrapper (base URL, auth header
     injection, error normalization) so every page doesn't hand-roll fetch.
   - `context/AuthContext.jsx` — wraps the app, exposes `user`, `role`,
     `token`, `login()`, `logout()`. Replaces `MOCK_ROLE` / the hardcoded
     `USER` object and the `window.location.href = "/login"` logout calls
     with a real session teardown.
3. **Forms don't validate or submit anywhere yet.** Signup step 1 has basic
   required-field checks; every other form (login, merchant apply, add
   bank, change PIN, generate payment link) has no client-side validation
   and no submit handler. These need real validation (matching whatever the
   backend requires — e.g. Nigerian phone number format, 10-digit NUBAN)
   before they're wired to endpoints, so bad input fails fast in the UI
   instead of round-tripping to the API.
4. **No loading/error/empty states for async data.** Every list (dashboard
   transactions, wallet transactions, referral list, merchant transactions)
   currently assumes data is always present. Once these come from an API,
   each needs a loading skeleton, an error state, and an empty state
   (e.g. "No transactions yet — your first purchase will show up here").
5. **OTP and PIN inputs manage focus manually with `document.getElementById`.**
   Works, but is the kind of thing that gets flaky once these are wrapped
   in real submit/resend/error-timeout logic. Worth extracting into a
   single `OtpInput` component now, before the signup, login-2FA, and
   phone-change flows all reimplement it slightly differently against a
   real OTP endpoint.
6. **Money is formatted inline everywhere** (`` `₦${n.toLocaleString()}` ``
   repeated across every page). Extract a `formatNaira(amount)` helper in
   `lib/format.js` now, so kobo-precision rounding rules (once real money is
   involved) are enforced in one place instead of wherever a page happens to
   interpolate a number.

## 3. Backend build order

This matches the order already listed in `PROJECT.md`, expanded with what
each phase needs from the frontend cleanup above:

1. **Auth (signup, login, OTP verify, JWT).**
   Needs: `AuthContext`, `lib/api.js`, real signup-form validation, the
   extracted `OtpInput`. Frontend: swap the 3-step signup's local `step`
   state to also carry the server-issued OTP session id; store the JWT via
   `AuthContext.login()`; protect the `(authenticated)` route group with a
   redirect-to-`/login` check (e.g. a small client check in the layout, or
   Next.js middleware once the JWT is stored in a cookie).
2. **DB schema** — `users`, `wallets`, `transactions`, `merchant_applications`.
   Frontend: none yet; this is purely backend, but the transaction shape
   (`id`, `type`, `amount`, `direction`, `status`, `timestamp`) should mirror
   the mock objects already used on Dashboard/Wallet/Merchant so the list
   components don't need to change once real data lands.
3. **Monnify: virtual account creation on signup.**
   Frontend: the "wallet ready" success screen (signup Step 3) and the
   "Your dedicated account" card (Wallet page) already render exactly this
   shape (`bank`, `accountNumber`, `accountName`) — just swap the constants
   for the API response.
4. **Monnify: webhook → credit wallet on transfer.**
   Frontend: wallet balance needs to go from a hardcoded string to a
   value that can update without a full page reload — either polling or a
   websocket/SSE subscription. Decide which before this phase; polling is
   the simpler default given the transaction volume expected here.
5. **VTU provider: airtime purchase.**
   Frontend: `AirtimeTab`'s confirm modal already produces the exact
   payload backend needs (network, phone, amount) — wire its "Confirm & pay"
   button to a real POST and handle the pending/success/failure result in
   the modal instead of just closing it.
6. **VTU provider: data purchase.** Same pattern as airtime, via `DataTab`.
7. **VTU provider: bills (electricity, cable TV, water, school fees).**
   Same pattern via `BillsTab`; note providers currently vary the
   "reference" field label (meter number / smart card / registration
   number) — the backend payload needs a `referenceType` alongside
   `referenceValue` to route correctly per category.
8. **Merchant: application submission + admin review flow.**
   Frontend: `merchant/apply`'s 4-step wizard already collects the full
   payload; wire "Submit application" to POST it and swap the local
   `submitted` boolean for the real application status once it's the
   `pending` role.
9. **Merchant: commission/markup logic on VTU purchases.**
   Frontend: none required beyond showing the resulting profit figures,
   which the Merchant dashboard already displays.
10. **Referral: bonus trigger on referee's first transaction.**
    Frontend: none required; the Referral page already renders
    active/pending referral status and running totals from a list.
11. **Payouts: withdrawal to bank via Monnify.**
    Frontend: `WithdrawModal` (Wallet + Merchant) needs real bank-account
    validation and a submit handler; currently just closes on click.
12. **Admin dashboard.** Out of scope for this frontend; separate app/section.

## 4. Suggested immediate next steps

1. Extract `lib/format.js` (money) and `lib/api.js` (fetch wrapper) — quick,
   unblocks everything else.
2. Add `AuthContext` and gate the `(authenticated)` route group behind it
   (even with a mock "logged in" flag for now) — this is the seam every
   later phase plugs into.
3. Then start backend Phase 1 (Auth) against that seam.
