# Mana ✳ Archive

**Good cards. Strange worlds.**

[Launch Mana Archive](https://jamdanie.github.io/mana-archive/) · [Development roadmap](docs/roadmap.md) · [Security](SECURITY.md) · [Scryfall](https://scryfall.com/)

An independent, noncommercial Magic: The Gathering reference and deck studio. The original visual identity uses abstract psychedelic poster geometry, typography and high-contrast color.

## Current features

- Live Scryfall card, printing and unique-art search with authentic hosted card images, pagination and reference USD prices by finish.
- Deck workspace with editable quantities, exact-printing ownership, budget estimates, artwork substitution, text imports/exports, local backup and opening-hand draws.
- Five original educational casual 60-card templates, Angels, Faeries, Black Attrition, Red Burn and Green Stompy. These are not published tournament lists.
- Budget candidate searches filtered by format, preferred color identity, role text, printing preference and price cap.
- Collection entries independent of the active deck, missing-card purchase list/export, owned alternate-printing swaps and mana curve.
- Source-linked format guide and December 14, 2026 Commander bracket/Game Changer assessment.
- Authentic featured Secret Lair printings, art-only browsing, local favorites, multiple saved decks, and exact opening-hand probability calculator.
- Rules field guide with links to official resources.

## Run and test

Requires Node.js 22+ for tests and a local HTTP server (Python 3 works). No packages or API keys are needed.

```sh
node --test tests/*.test.mjs
python3 -m http.server 8000
```

Open http://localhost:8000/. Hosting uses GitHub Pages branch publishing from `main` / `(root)` with `.nojekyll`. The Application CI workflow independently tests each revision. Branch publishing does not wait for CI to pass; check the Actions results before relying on a release. The live URL requires Pages to be enabled.

## Card data engineering

The [bulk-data pipeline](docs/data-pipeline.md) builds a separate SQLite index from Scryfall's all_cards export, including alternate printings and face-level art references. Its artifact and measured coverage are available only after a successful import workflow. The website remains live-query based for now.

## Architecture

Browser UI (HTML/CSS/ES modules) → paced Scryfall API requests → safe DOM rendering → printing-level deck and collection state in localStorage. Pure functions in `assets/core.mjs` handle prices, quantities, basic legality warnings, imports and randomized hands. User decks are stored locally, not sent to a Mana Archive server; card lookup names are sent to Scryfall.

The initial release deliberately avoids a build system and dependencies. A larger indexed dataset, richer component framework, recommendation solver and modular backend will be evaluated against measurable needs.

## Limitations

This is a live-query archive, not a completed bulk import. Coverage depends on Scryfall; prices have no guaranteed freshness and missing prices remain unknown. Same-card owned-printing substitutions preserve Oracle identity, but do not certify legality. The candidate search is a heuristic filter, not automated optimization, combo detection or a certified legal deck generator. Commander designation, sideboards and special rules are not fully modeled. The bracket check counts listed Game Changers and permanent fast mana, not intent or all combos. Saved-deck and favorite libraries use separate browser storage and are not included in the active-workspace JSON backup. Import supports up to 500 distinct exact names and 500 cards, resolved in batches of at most 75; the plain text export does not preserve printings, while JSON backup does. Decks and saved artwork are local to one browser. Card art is referenced, not copied into Git. No browser end-to-end tests are claimed until executed.

## Attribution

Mana Archive is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.

[Wizards Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy) · [Scryfall API](https://scryfall.com/docs/api) · [Official formats](https://magic.wizards.com/en/formats) · [Secret Lair](https://secretlair.wizards.com/)

Third-party artwork, rules text and card data remain subject to their respective rights and provider terms. This repository does not grant rights to third-party material.
