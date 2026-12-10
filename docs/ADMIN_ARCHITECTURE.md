# Nodra Admin Panel Architecture

Version: 1.0
Status: Implemented in the repository
Last Updated: December 2026

---

# Purpose

This document defines the architecture for Nodra's admin panel: live room visibility,
user management, VIP granting, badge granting outside the normal player/host flow, and
platform-wide analytics.

Read `docs/LOGIN_WALLET_ARCHITECTURE.md` first — the admin panel builds directly on
its login, profile, and RLS foundations, and reuses the same Supabase project.

---

# Core Principle: Every Admin Action Goes Through an Edge Function

Nothing in the admin panel — not reads, not writes — talks to Supabase directly with
the public anon key. Every admin operation, including ones that only display data
(live rooms, user list, analytics), goes through a Supabase Edge Function that:

1. Verifies the caller is signed in (checks their auth session).
2. Verifies the caller is an admin (looks them up server-side — see "Admin Identity"
   below).
3. Only then performs the read or write, using the service role key.

The service role key lives only in the Edge Function's environment, on Supabase's
servers. It is never sent to the browser, never appears in any file in this
repository, and is a different category of secret than the anon key — see
`LOGIN_WALLET_ARCHITECTURE.md`'s "Public Repository Discipline" section for why that
distinction matters given this repo is edited directly on GitHub.

This was a deliberate choice over a cheaper RLS-only alternative: an RLS policy bug is
directly exploitable by anyone with the (public, committed) anon key, with no need to
ever touch the admin panel's UI. Routing everything through Edge Functions means a bug
in the admin panel's client-side code can, at worst, get a request rejected — it
cannot leak data or grant privilege on its own, because the client never holds a key
capable of either.

---

# Admin Identity

Admin status lives in its own table, not as a column on `profiles`:

```sql
create table admins (
    id uuid primary key references auth.users(id) on delete cascade,
    granted_at timestamptz not null default now(),
    granted_by uuid references auth.users(id)
);
```

This table needs no RLS policy granting broad read access — it's checked only from
inside Edge Functions, using the service role key, which bypasses RLS by design. Regular client roles should have no access to this table.

Keeping this separate from `profiles` (rather than an `is_admin` boolean column) means
admin status is never at risk of being accidentally exposed through the profile system
— `profiles_public`, or any future profile-read path, has no column to leak.

## Bootstrapping the first admin

The very first admin can't be created through the panel — there's no admin yet to
authorize it. The first row in `admins` must be inserted manually, once, via the
Supabase SQL Editor, for one trusted account. Every admin after that can be granted
through the same database provisioning process. The current panel manages VIP access and user content.

---

# What the Panel Shows

- **Live rooms** from Time Attack, Show Down, Tap Rush and Roulette, plus tournaments. Quest Drop runs locally and has no live room table.
- **Users and VIP** with user search, tier selection, grants and revocation, redeemable codes and activity.
- **Content and badges** with badge inventory and revocation, direct grants of themes and question packs, and review queues for submitted themes and packs.
- **Support and analytics** with ticket replies and status changes, and platform metrics.

The browser calls the relevant `admin-*` Edge Function. The functions use the shared [admin authorization wrapper](../supabase/functions/_shared/adminAuth.ts).

---

# Placement

The admin panel is a new, separate, self-contained top-level folder — `admin/` —
following the same pattern as `about/`, `account/`, `academy/`: its own assets, own
translations, no cross-imports from `ndquest/` or elsewhere.

The panel's own login reuses the same Supabase Auth session as `account/` (one login
across the whole site, per `LOGIN_WALLET_ARCHITECTURE.md`) — there is no separate
admin login system. On load, the panel calls an Edge Function to check admin status;
if the caller isn't an admin, it shows a plain "not authorized" state and reveals
nothing else, not even which parts of the panel exist.

---

# Audit Log

Mutations such as granting VIP call `logAdminAction` with the admin ID, action, target and details. The helper writes to `admin_audit_log` in a separate database request. The audit entry and the change are therefore separate operations. Check each function for what it records. Access to audit data belongs in authorized server-side code.

---

# Final Principle

The admin panel is the highest-privilege surface in Nodra — it can grant VIP, manage
badges and other user content, and see any user's restricted data. It gets the
strongest protection in the codebase on purpose: the actual secret capable of doing
any of that never leaves Supabase's own servers.
