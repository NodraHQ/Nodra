# Nodra Login, Wallet & Payment Architecture

Version: 1.0
Status: Accounts, profiles, EVM addresses and in-app badges are implemented. VIP and theme submission payments use stablecoin verification.
Last Updated: December 2026

---

# Login

Login uses **Supabase Auth** (the same Supabase project NDQuest's game rooms already
run on) — email/password or Google. No new backend service.

## Site URL and Redirect URLs (Supabase Authentication → URL Configuration)

- **Site URL** must be the real production domain: `https://nodrahq.com`. Never point
  this at a Codespaces preview URL or `localhost` — Site URL is also used in
  transactional email templates, so it needs to be the real thing.
- **Redirect URLs** is a list, not a single value — add entries here, don't replace
  Site URL to make local testing work. At minimum: `https://nodrahq.com/**` plus
  whatever you're testing from.
- **Known annoyance, not a bug:** a GitHub Codespaces preview URL is not stable — it
  changes every time the Codespace is recreated, so the entry in Redirect URLs needs
  to be re-added each time. If this gets old, run the site with `python3 -m http.server`
  on your own machine instead — `http://localhost:PORT` stays fixed, so it only needs
  to be added to Redirect URLs once, permanently, instead of every session.

## Email rate limit (default Supabase SMTP)

Every new Supabase project ships with a shared SMTP provider for sending
confirmation/magic-link emails — fine for a handful of real signups, but its limit is
low enough that a few minutes of manual testing (creating and deleting test accounts
repeatedly) hits it fast. When that happens, signups can silently fail to send their
confirmation email, which then shows up later as a confusing "Invalid login
credentials" on the account's first sign-in attempt — the account exists, it's just
stuck unconfirmed with no way to confirm it.

- **While testing:** turn off Authentication → Providers → Email → **Confirm email**.
  No email needs to send at all, so there's nothing to rate-limit. Fully reversible.
- **Before real production traffic:** configure a real SMTP provider (Resend,
  SendGrid, Postmark, etc.) under Authentication → Emails → SMTP Settings, and turn
  Confirm email back on. Do this before launch, not after — the default provider isn't
  meant for production volume either.

Nodra supports guest play in NDQuest. Live games can create an anonymous Supabase session for guests. Features tied to a persistent account, such as earning Academy badges, require email/password or Google sign-in. Prize transfers are handled outside the current game flow.

---

# Profile

A signed-in visitor can open `/account/perfil.html?u=<username>`. The profile reads from `profiles_public` and displays the username, bio, avatar, social links, VIP status and the EVM address when one is available. The address is intentionally visible on that profile so event organizers can copy it and send rewards directly. Badge ownership is read from `user_badges`.

Profile edits are scoped to the owner. Event and payout records should follow their own access rules. The wallet address shown on a profile is separate from any record of prizes sent or received.

---

# Wallets

Signing in and adding a wallet are separate steps. A user can connect via Reown AppKit or enter an EVM address manually. The app can reuse the address from a wallet already connected through AppKit.

**v1 uses a single wallet-connect surface: Reown AppKit** (formerly WalletConnect),
covering EVM chains including Avalanche.

Connecting a wallet fills `wallet_evm` automatically; the field remains manually
editable afterward (a user can paste a different address without connecting).

---

# Existing payments

VIP purchases and theme submissions use server-side verification of stablecoin transfers. Supported network and token pairs are defined in [the shared payment verifier](../supabase/functions/_shared/paymentVerification.ts). These payments are independent of event prizes.

# Rooms & Host Scoping

Live rooms use `host_id` to identify the organizer. Keep host-only operations scoped to the corresponding room. See [Match history](MATCH_HISTORY_ARCHITECTURE.md) for account and guest result storage.

---

# Public Repository Discipline

The repository is edited and published directly on GitHub. Nothing about "the repo
being private" can ever be part of how user data stays protected — it isn't private,
and any code committed here is visible to anyone. This section exists to keep that
fact from ever becoming a data leak.

## What's safe to commit (by design, not by luck)

- The Supabase **publishable/anon key** and project URL. These are meant to be public
  — they identify which project a request talks to, they don't grant access on their
  own. The actual access boundary is Row Level Security on the tables behind them.
- The Reown **Project ID**. Same category — a public client-side identifier, not a
  secret.
- Full SQL schema, including table/column names and RLS policy definitions. Knowing
  the shape of the database is not the same as being able to read data out of it, as
  long as the RLS policies are actually correct — schema secrecy was never the
  defense, RLS was.

## What must never be committed

- A Supabase **service role / secret key**, or any key whose name contains "secret"
  or "service_role". These bypass RLS entirely — if one of these ever ends up in a
  commit, it must be rotated in the Supabase dashboard immediately, not just removed
  from the file (git history keeps it, deleting the file after the fact does not).
- Google OAuth client secret, or any provider's client secret. These belong only in
  Supabase's own Authentication → Providers settings, never in a repo file.
- Any real user data — a test account's real email, an actual wallet address used for
  debugging, exported rows from `profiles`. Test with throwaway values only, and never
  paste real query results into a file that gets committed.

## Database access rules

A publishable key is part of the browser application. Enforce permissions at the database and Edge Function layers for every client request. The EVM address is intentionally exposed on the signed-in profile to help organizers send rewards. Profile writes remain owner-scoped, and sensitive fields need dedicated access rules.

See [Security rules](SECURITY_RULES.md) for the current grants and server-side checks.

---
