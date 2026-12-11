# Nodra Academy Architecture

Version: 2.2
Status: Stable
Last Updated: December 2026

---

# Purpose

This document defines the official architecture of the Nodra Academy.

Its purpose is to ensure that every module follows the exact same structure, behavior and user experience.

All future implementations must respect these rules.

Any implementation that violates this document should be considered incorrect.

---

# Architecture Philosophy

The Academy follows a fixed architecture.

Content evolves.

Architecture does not.

Every module should feel like another chapter of the same course instead of an independent webpage.

Consistency is more important than creativity.

The Academy keeps its assets, translations and lesson scripts in its own directory. Account navigation and the Supabase badge service integrate it with the rest of Nodra.

---

# Project Structure

The repository root contains one folder per Nodra vertical, plus the Nodra home page itself. Each of these is independent and self-contained.

Repository root:

academy/
ndquest/ (five games and tournament/)
account/
admin/
supabase/
about/
assets/ (home page only)
translations/ (home page only)
index.html (Nodra home page)
docs/
README.md

The Academy maintains its own lesson files and static assets. Current structure:

academy/
academy/assets/
academy/translations/
academy/index.html
academy/01-blockchain/
academy/02-wallets/
...

No new top-level folders should be created inside academy/ unless explicitly requested.

Keep Academy content and static assets inside `academy/`. Shared account links resolve to `account/`, and signed-in badge awards use the Academy Supabase client and its Edge Function.

---

# Academy Modules

- **Crypto A to Z** has ten modules, from Blockchain through Final Project. It includes Stablecoins and Security. Signed-in users earn one in-app badge per completed quiz. Final Project is the tenth badge.
- **Your First Cryptos** has three modules on buying, wallets and P2P. Each has a quiz. This track has no module badge grants.
- **How to Make Your Assets Earn** covers native staking and stablecoin yield products, lending with borrowing, hedging and looping examples, and liquidity pools with impermanent loss, pool weights, price ranges and bins. Each module includes a worked example, process maps, an illustrated walkthrough and a six-question practice quiz. The walkthroughs include source references, localized captions and alt text, and keyboard-accessible zoom. The Lending guide shows Aave supply, withdrawal and borrowing screens alongside a DeFi Saver Boost projection. The Liquidity Pools guide shows a Uniswap position, an 80/20 Balancer deposit preview and a Meteora position outside its selected bins.

The Academy landing page describes its learning materials as free guides in Portuguese and English. In Liquidity Pools, the worked example compares holding tokens in a wallet with supplying the same starting assets to a pool. The [impermanent loss section](../academy/earn-03-liquidity/index.html#impermanent-loss) uses those results to explain the gap before fees, how it can change, and how swap fees and costs affect the final result. A separate table compares proportional deposits in 50/50 and 80/20 pools, and an ordered example shows how trades move across bins and when a position stops earning swap fees.

Each module is an independent page.

Each module has its own folder, inside academy/.

Example:

academy/

01-blockchain/

02-wallets/

03-networks/

04-assets/

...

Each module contains:

index.html

No additional HTML files should be created inside module folders unless explicitly requested.

---

# Academy Assets

All resources shared across Academy modules are located inside:

academy/assets/

academy/assets/css/

academy/assets/js/

Shared CSS (variables, components, academy-wide layout)

Shared JavaScript (translation engine, Academy-wide behavior)

Module-specific CSS

Module-specific JavaScript

Images, icons and fonts, if needed

These files are considered global to the Academy, and only to the Academy.

Global Academy files must never be modified unless explicitly requested.

Academy modules reference lesson assets using paths relative to `academy/`.

The three earning guides share `academy/assets/css/defi-guide.css` for process maps and comparison tables. Each module stores its walkthrough images in an `img/` folder beside its page.

The three walkthrough sections render directly, so opening a lesson at `#walkthrough` works independently of the scroll animation. The Lending guide compares the value of holding ETH with a one-loop position after a 25% rise or fall, before interest and fees.

The Nodra home page and any other Nodra vertical (NDQuest, About, or future verticals) maintain their own separate assets/, and must never be referenced from inside academy/, and vice versa. A small amount of duplication (for example, variables.css existing both in academy/assets/ and in the root assets/) is expected and accepted, in exchange for each vertical being independently changeable.

---

# Translation System

Academy translations are centralized within the Academy, and only within the Academy.

Location:

academy/translations/en/

academy/translations/pt/

Inside each language folder:

shared.json contains strings used across the whole Academy: navigation, footer, and any other text that is not specific to a single module.

Each module has its own translation file, named after the module folder. Example:

academy/translations/en/01-blockchain.json

academy/translations/en/05-defi.json

academy/translations/pt/05-defi.json

Every module page loads shared.json plus its own module file for the active language. The translation engine is responsible for merging these into a single lookup table before applying data-i18n bindings.

Every module must use the same translation engine.

Never create a second translation system.

Never duplicate translation logic.

Never hardcode translatable text when translation keys already exist.

Never split a single module's translations across more than one file.

Never place Academy translation files outside of academy/translations/.

---

# Module Independence

Every module is independent.

Each module may contain its own:

CSS

JavaScript

Translation namespace

Quiz

Glossary

Examples

But all modules must behave consistently.

---

# User Experience

Every module must preserve the same experience.

Navigation

Sidebar

Table of Contents

ScrollSpy

Reading Progress

Language Switch

Quiz

Glossary

Previous / Next navigation

These elements must remain visually and functionally consistent across all modules.

---

# Visual Identity

The visual identity is frozen.

Do not redesign.

Do not introduce new visual styles.

Do not replace components.

Do not modify spacing rules.

Do not modify typography.

Do not introduce different animations.

Do not change colors.

Consistency has priority.

---

# HTML Rules

Every module must preserve:

Section hierarchy

Heading structure

Anchor IDs

Navigation IDs

Accessibility attributes

Existing component structure

Never redesign HTML.

Only replace content.

---

# CSS Rules

Global CSS is immutable.

Module CSS should only contain styles required by that module.

Never duplicate global styles.

Never modify variables unless explicitly requested.

Never create alternative themes.

---

# JavaScript Rules

Shared JavaScript is immutable.

Module JavaScript must only implement module-specific behavior.

Never duplicate global logic.

Never modify translation logic.

Never modify navigation logic.

Never modify reading progress logic.

Never modify ScrollSpy logic.

Never modify language switching.

---

# Translation Rules

Each module owns its own translation namespace, and its own translation file.

Example:

blockchain.* lives in academy/translations/{en,pt}/01-blockchain.json

wallets.* lives in academy/translations/{en,pt}/02-wallets.json

networks.* lives in academy/translations/{en,pt}/03-networks.json

assets.* lives in academy/translations/{en,pt}/04-assets.json

Future modules should follow the same pattern: one namespace, one pair of files (en and pt), named after the module folder.

Shared strings (navigation, footer, and anything not specific to one module) live in shared.json, under a shared namespace such as academyNav.* or footer.*. Never place module-specific strings inside shared.json, and never place shared strings inside a module's own file.

Never rename existing namespaces.

Never reuse another module's namespace.

Never merge two modules' translation files into one.

---

# Quiz System

Every module includes one quiz. The [Module template](MODULE_TEMPLATE.md) defines the reference pages and badge behavior.

The quiz must follow the same interaction pattern used throughout the Academy.

Question flow

Feedback

Correct answers

Wrong answers

Progress

Completion

must remain identical.

---

# Glossary

Each module includes its own glossary.

Glossary entries must only explain concepts introduced inside that module.

Avoid duplicated definitions across modules whenever possible.

---

# Navigation

Every module contains:

Previous Module

Next Module

Navigation structure must remain identical throughout the Academy.

---

# Table of Contents

Every module includes a Table of Contents.

Every heading must appear correctly.

Every anchor must function.

Never change TOC behavior.

---

# Reading Progress

Reading progress is standardized.

Never redesign.

Never replace.

Never remove.

---

# ScrollSpy

ScrollSpy behavior is shared.

Never modify its logic.

Never replace its implementation.

---

# Responsive Design

All modules must support:

Desktop

Notebook

Tablet

Mobile

No module may intentionally break responsiveness.

---

# Performance

Avoid unnecessary JavaScript.

Avoid duplicated CSS within the Academy.

Avoid duplicated HTML structures.

Reuse existing architecture whenever possible.

This applies within the Academy's own assets. Duplication of shared files (such as variables.css) across different Nodra verticals is expected and accepted, since each vertical is self-contained by design.

---

# File Modification Policy

When implementing a new module, modify only the files that are strictly necessary.

Avoid touching unrelated files.

Avoid unnecessary formatting changes.

Avoid project-wide refactoring.

---

# Forbidden Changes

Do NOT:

Redesign layouts.

Change architecture.

Rename folders.

Rename translation namespaces.

Replace shared components.

Rewrite global CSS.

Rewrite global JavaScript.

Create alternative navigation systems.

Create a second translation engine.

Move project files.

Refactor unrelated modules.

Reference any file outside of academy/ from inside an Academy page.

Reference any file outside of the current vertical from inside another vertical's pages (Community must never reference Academy's assets, and vice versa).

Split a module's translations across more than one file, or merge multiple modules' translations into one file.

---

# Allowed Changes

You MAY:

Create a new module.

Create module-specific CSS.

Create module-specific JavaScript.

Add translation keys.

Add quiz content.

Add glossary entries.

Add illustrations.

Add educational content.

Improve explanations.

Fix implementation bugs.

---

# Final Principle

The Nodra Academy is a single product.

Every module should feel like another chapter of the same learning experience.

Architecture is permanent.

Content is replaceable.

Always preserve consistency over creativity.
