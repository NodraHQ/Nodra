# Nodra

> Knowledge before capital.

Nodra is an open education and gaming platform focused on blockchain, DeFi and digital finance.

Our goal is simple:

- Teach everything for free.
- Help people apply that knowledge in the real world.
- Build an open community around digital finance.

---

## Products

### 📚 Nodra Academy

A free learning platform designed to help anyone understand blockchain from the ground up.

**Crypto A to Z** has ten modules:

- Blockchain
- Wallets
- Networks
- Digital Assets
- DeFi
- Lending
- Yield
- Stablecoins
- Security
- Final Project

**Your First Cryptos** has three modules on buying, wallets, and peer-to-peer trading.

### 🎮 NDQuest

Nodra's game platform: quizzes, party games and live activations built for events, communities and creators. Sponsor-brandable, with white-label theming and question packs per company.

Live games:

- **Quest Drop** — pick a difficulty, open an envelope, answer to reveal a prize.
- **Time Attack** — race the clock, right answers add time, wrong answers take it away.
- **Show Down** — everyone answers together live, speed rewards more points.
- **Tap Rush** — race to a target, endless tapping, or team tug of war.
- **Roulette** — gather names (import, QR/code, or paste a list), spin, draw a winner.

NDQuest also includes **Tournament**, which manages knockout brackets and points-table leagues from results entered by the organizer.

### ℹ️ About

The public-facing page explaining Nodra's vision, roadmap and what's live across both products.

---

## Roadmap

- [x] Repository created
- [x] Academy Landing Page
- [x] Blockchain
- [x] Wallets
- [x] Networks
- [x] Digital Assets
- [x] DeFi
- [x] Lending
- [x] Yield
- [x] Stablecoins
- [x] Security
- [x] Final Project
- [x] Your First Cryptos
- [x] NDQuest (five games and Tournament)
- [x] NDQuest white-label theming
- [x] Accounts (email/password and Google sign-in, profiles, and match history)
- [x] In-app badges (Crypto A to Z, VIP grants, and claim codes)
- [ ] Cross-event progression beyond match history and earned badges
- [ ] Automatic game achievements based on match results
- [ ] On-chain badge minting

---

## Philosophy

We believe education should be accessible.

Knowledge comes before capital.

Instead of selling expensive courses, Nodra focuses on providing free, high-quality educational content while offering personalized guidance for people who want help applying that knowledge.

---

## License

MIT

## Documentation

- Academy content: [Architecture](docs/ACADEMY_ARCHITECTURE.md), [Authoring guide](docs/CLAUDE_EXECUTOR.md), and [Module template](docs/MODULE_TEMPLATE.md).
- NDQuest: [Architecture](docs/NDQUEST_ARCHITECTURE.md), [Quest Drop](ndquest/quest-drop/README.md), [Tournament](docs/TOURNAMENT_ARCHITECTURE.md), and [Match history](docs/MATCH_HISTORY_ARCHITECTURE.md).
- Accounts and operations: [Login, wallet and payouts](docs/LOGIN_WALLET_ARCHITECTURE.md), [Badge integrity](docs/BADGE_INTEGRITY_ARCHITECTURE.md), [VIP tiers](docs/VIP_TIER_ARCHITECTURE.md), and [Admin](docs/ADMIN_ARCHITECTURE.md).
- Shared rules: [Frontend conventions](docs/FRONTEND_CONVENTIONS.md) and [Security rules](docs/SECURITY_RULES.md).

## Run locally

From the repository root, serve the static files over HTTP:

```sh
python3 -m http.server 3000
```

Open `http://localhost:3000/`. The static pages require no build. Account and live NDQuest features connect to the Supabase project configured by the site. For Google sign-in, the local callback URL needs to be allowed in that project's [Auth configuration](docs/LOGIN_WALLET_ARCHITECTURE.md#site-url-and-redirect-urls-supabase-authentication--url-configuration).
