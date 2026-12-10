# Nodra Match History

Version: 1.2
Status: Match history and guest routing implemented.
Last Updated: December 2026

# Current implementation

- `match_history` stores account results across Time Attack, Show Down, Tap Rush and Roulette. `guest_participants` stores guest results for the host's history. Quest Drop has no live room.
- Guests in live games can have an anonymous Supabase session and a user ID. When routing from an active session, distinguish guests with `session.user.is_anonymous`.
- The write path varies by game. `roulette-record-winner` checks the winner's account type on the server and writes the appropriate result. `time-attack-update-ranking` updates placement in both tables using keys scoped to the matching round.
- VIPs can grant in-app badges through Account.

Use the current clients and Edge Functions as the implementation reference.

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

# VIP tiers

See [VIP tiers](VIP_TIER_ARCHITECTURE.md) for current quotas and enforcement. Match-history retention and tournament history have separate rules.

---
