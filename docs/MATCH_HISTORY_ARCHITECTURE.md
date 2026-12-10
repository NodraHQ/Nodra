# Nodra Match History and Planned Host Payouts

Version: 1.2
Status: Match history and guest routing implemented. Automated prize payouts and grants from the results screen are planned.
Last Updated: December 2026

# Current implementation

- `match_history` stores account results across Time Attack, Show Down, Tap Rush and Roulette. `guest_participants` stores guest results for the host's history. Quest Drop has no live room.
- Guests in live games can have an anonymous Supabase session and a user ID. When routing from an active session, distinguish guests with `session.user.is_anonymous`.
- The write path varies by game. `roulette-record-winner` checks the winner's account type on the server and writes the appropriate result. `time-attack-update-ranking` updates placement in both tables using keys scoped to the matching round.
- VIPs can grant in-app badges through Account. Match results and the planned payout screen are independent of those grants.

The sections below describe the original schema and the proposed payout flow. Use the current clients and Edge Functions as the implementation reference.

---

# Purpose

This document covers three things decided together, because they share the same
foundation and the same screen: match history, the host's end-of-game payout screen
(profile/wallet access + sending a prize), and what VIP actually unlocks in v1.

Read `LOGIN_WALLET_ARCHITECTURE.md` first — this document extends its Profile,
Badges, and Prize Payment sections rather than repeating them. Read
`NDQUEST_ARCHITECTURE.md` for the per-game self-containment rule this still respects
(each game keeps its own copy of anything it needs; no cross-imports between games).

---

# The Foundational Gap: Rooms and Players Don't Know Who's Real

Everything in this document is blocked on the same missing piece: today, a game
room's `host_name` and a player's `nickname` are free-typed text, even when that
person is logged in (the `accountIdentity.js` integration auto-fills the text with
their username, but it's still just text — nothing links that row back to a real
`auth.users` account). There is no reliable way to know "this ranked player is
actually this account" — only a naming convention that a manually-edited nickname can
break.

This has to be fixed before match history or the host payout screen can exist, in any
of the 4 games with live rooms (Time Attack, Show Down, Tap Rush, Roulette — Quest
Drop still excluded, no live room concept there).

## Schema addition (all 4 games, 8 tables total)

Each game's room table gains:
```sql
alter table <game>_rooms add column host_id uuid references auth.users(id);
```

Each game's player table gains:
```sql
alter table <game>_players add column user_id uuid references auth.users(id);
```

Both columns are **nullable**. A host or player who isn't logged in leaves it null —
they still play/host exactly as before, they just don't get a `host_id`/`user_id`
link, which means no match history entry and no clickable profile for them on the
payout screen. This matches what was already decided: login stays fully optional,
only logged-in people opt into being tracked.

Populated client-side, at the moment of creating/joining a room: if a session exists,
send the real `auth.uid()` alongside the existing nickname text. The nickname text
itself doesn't change — it's still what displays during the game — this just adds a
parallel, reliable identity link for whoever's actually logged in.

---

# Match History

## Table

One shared table across all 4 games (not 4 separate tables) — a single `game` column
distinguishes them, matching the same union pattern `admin-list-rooms` already uses.

```sql
create table match_history (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id),
    role text not null check (role in ('player', 'host')),
    game text not null check (game in ('time_attack', 'show_down', 'tap_rush', 'roulette')),
    room_code text not null,
    placement integer,          -- ranking position, null for host rows
    details jsonb,               -- game-specific extras (score, time, etc.) — flexible on purpose
    created_at timestamptz not null default now()
);
```

A person can have two rows for the same room — one as host, one as player — if they
did both, which is allowed and not deduplicated.

## Visibility and writes

Account history is intended to be visible to signed-in users. Guest results are scoped to the host. The EVM address displayed in the profile has its own visibility rules, documented in [Login, wallet and payouts](LOGIN_WALLET_ARCHITECTURE.md#profile).

The original policy for client inserts scopes writes to `auth.uid() = user_id`. Server-side paths such as the Roulette winner and Time Attack ranking functions also write results. The SQL above is a historical schema sketch. Current game flows also use fields such as `round_number`.

## Where it lives in the UI

A dedicated tab in the account profile — not a list dumped into the main profile
view. Filterable by game. This was explicit: a giant unfiltered list on the main
profile page was rejected in favor of its own tab.

## Planned retention

The proposed cutoff for match history is 30 days for Free and 180 days for VIP. The checkout does not define a scheduled cleanup job for match history.

---

# Host Payout Screen

This is the real screen behind the flow already sketched in
`LOGIN_WALLET_ARCHITECTURE.md`'s "End-of-game flow" — now specified with what the
host actually sees and can do, per ranked player:

```
Ranking final
  -> por jogador logado (com user_id):
       nome + avatar + wallet_evm cadastrada (se houver)
       botão: ver perfil completo (bio, socials, badges — a parte pública)
       botão: enviar prêmio (Direct, já assinado pelo host — ou Manual, lista)
       botão: conceder badge (mintar agora / disponibilizar — ver Badges abaixo)
  -> por jogador sem login (sem user_id):
       só o nome que foi digitado, nenhum botão de perfil/wallet
       prêmio, se houver, só pelo caminho manual (endereço digitado na hora)
```

This is exactly what "host vê o nome no ranking, e mais nada" was missing — the host
now has a real reason to click into a name: send the prize, or look at who they're
paying before doing it. The access rule itself was already correct in
`LOGIN_WALLET_ARCHITECTURE.md` (host of that specific room sees that room's
participants' restricted data) — what was missing was `host_id`/`user_id` existing at
all to check against, and a screen that does anything with it.

## What the host is allowed to see here

Per the reasoning given live: "nada que solicitamos é fundamentalmente secreto" — the
host sees the participant's full profile (public layer + `wallet_evm`) for anyone who
played in *that specific room*. This does not change the existing rule that a host
never sees a participant's data from a room they didn't host — scoping is still
per-room, not "any host sees any player."

---

# Badges — grant hook lives on this same screen, mechanism is a separate build

The "conceder badge" button on the payout screen is the same two-option flow already
defined in `LOGIN_WALLET_ARCHITECTURE.md`'s Badges section (mint now / make
available). This document places that button on the real screen; it does not design
the signed-voucher issuing mechanism or the mint contract itself — that's still
unbuilt, and remains its own follow-up (needs an Edge Function to sign vouchers, and
the actual mint contract on Avalanche, neither of which exist yet). Building this
screen now with the button present (calling into that mechanism once it exists) is
intentional, not a shortcut — it avoids re-opening the payout screen a second time
later just to add a button that was always going to belong there.

---

# VIP tiers

See [VIP tiers](VIP_TIER_ARCHITECTURE.md) for current quotas and enforcement. Match-history retention and tournament history have separate rules.

---

# Open Items (known, deliberately deferred, not forgotten)

- The retention cleanup job itself (prune `match_history` and host room/payout
  records past the 30-day/180-day window) — still not built, flagged before, still
  open.
- The badge voucher-signing Edge Function and the mint contract on Avalanche — the
  button on the payout screen will call into this once it exists; it doesn't exist
  yet.
- Rolling this same host-payout-screen pattern to Quest Drop once it gains a live room
  concept (it doesn't have one today, so it's excluded from this document entirely).
- Roulette's "import players from another game's room" mode always records
  imported players as guests in history, even when the original player was a real
  account. Attempted once (Sept 2026) by carrying the source `user_id` into the
  client-side `roulette_players` insert — this broke the entire insert, because RLS
  rejects any insert where `user_id` doesn't match `auth.uid()` (a host can't insert
  a row claiming to be someone else). Reverted. The correct fix needs an Edge
  Function running with the service role to do this insert, not a direct client
  write — not yet built.
- Check the configured retention job and policy for match history before describing the proposed 30/180-day windows as active.
