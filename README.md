# Mana ✳ Archive

**Good cards. Strange worlds.**

[Launch Mana Archive](https://jamdanie.github.io/mana-archive/) · [Development roadmap](docs/roadmap.md) · [Security](SECURITY.md) · [Scryfall](https://scryfall.com/)

Mana Archive is a free, independent Magic: The Gathering reference and deck studio. Have a favorite Angel illustration? A binder full of cards you rarely use? A deck idea and a $60 budget? This is a place to explore them together.

## Start playing

[Open the archive](https://jamdanie.github.io/mana-archive/#archive) to find a card and its alternate printings. [Open the deck studio](https://jamdanie.github.io/mana-archive/#studio) to try a sample deck or build your own. [Visit the practice lab](https://jamdanie.github.io/mana-archive/#lab) to draw hands, test your mana and play through your first few turns. The [field guide](https://jamdanie.github.io/mana-archive/#field-guide) offers short decision challenges with feedback for every answer.

## Read what you need

| If you're wondering… | Read this |
| --- | --- |
| Where do I start? | [Your first night with Mana Archive](docs/start-here.md) |
| How can I find the prettiest version of a card? | [Art, printings and the binder](docs/collecting-and-art.md) |
| What makes a deck actually work? | [Build a deck that gets to do its thing](docs/deck-building.md) |
| Can I build a deck without going over budget? | [Guided budget build](docs/deck-generator.md) |
| Should I keep this hand? | [Practice night](docs/practice-night.md) |
| What's different about Pauper, Commander and Modern? | [Choose your table](docs/format-field-guide.md) |
| What does that word mean? | [Magic vocabulary in plain language](docs/glossary.md) |

### More ways to learn

- [Mana base workshop](docs/mana-base.md): why three lands do not always pay for a three-mana spell, with a [two-color calculator](https://jamdanie.github.io/mana-archive/#mana-planner).
- [Combat workshop](docs/combat-workshop.md) and [stack workshop](docs/stack-workshop.md): practice attacks, blocks, tricks and responses.
- [Commander night](docs/commander-night.md): start the game with a conversation about what your list actually does.
- [Deck upgrade journal](docs/deck-upgrade-journal.md): make a change, compare versions and record what worked.
- [Angels](docs/playstyles/white-angels.md), [Faeries](docs/playstyles/blue-faeries.md), [Black Attrition](docs/playstyles/black-attrition.md), [Red Burn](docs/playstyles/red-burn.md), and [Green Stompy](docs/playstyles/green-stompy.md): five short workshops built around the existing recipes.

### Before and after a game

- [First game with another person](docs/first-table.md): turn structure, communication and table setup.
- [Limited night](docs/limited-night.md) and [sideboarding](docs/sideboard-workshop.md): understand your pool and use information from a match.
- [Find a card without its name](docs/search-workshop.md), [back up your collection](docs/collection-backup.md), and [audit your budget](docs/budget-audit.md).
- [Match notes](docs/match-notes.md): record a decision and use what you learned to plan a small change.

## What you can do

**Discover and collect.** Search live Scryfall cards, printings and distinct illustrations with authentic hosted images, reference USD prices by finish and pagination. Explore Secret Lair printings, art-only browsing and local artwork favorites. Track your collection independently of a deck, by exact printing and finish.

**Build within your budget.** Try five original casual 60-card samples (Angels, Faeries, Black Attrition, Red Burn and Green Stompy), or use the [guided budget generator](docs/deck-generator.md). Candidate searches filter by format, color, role text, preferred printing and price. The generator works from a bounded mono-color recipe, tracks owned copies, and previews the result before replacing anything. Review your shopping list, known costs, mana curve, owned alternative printings and gameplay substitutions.

**Test ideas.** Draw opening hands, calculate opening-hand and two-color mana-source probabilities, and use the manual practice table for mulligans and sequencing. Explore four original constructed teaching examples (Pauper, Modern, Pioneer and Legacy), which request current card legality before loading. Review missed first attempts without changing your original score. Practice 22 hypothetical decisions across five topics, from keeping an opening hand to sharing cards between decks. Strategy examples explain the reasoning, not a universal correct play.

**Compare and organize.** Save multiple decks, compare gameplay identities or exact printing/finish, review known cost changes and conflicting allocations, and export missing-card lists. Use text imports/exports or an active-workspace and collection JSON backup.

**Check the rules.** Use the source-linked format guide, December 14, 2026 Commander bracket/Game Changer assessment and [official rules sources](docs/rules-sources.md). These are research aids rather than tournament rulings.

## Run and test

Requires Node.js 22+ for tests and a local HTTP server (Python 3 works). No packages or API keys are needed.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -p 'test_*.py'
python3 -m http.server 8000
```

Open http://localhost:8000/. Hosting uses GitHub Pages branch publishing from `main` / `(root)` with `.nojekyll`. The Application CI workflow independently tests each revision. Branch publishing does not wait for CI to pass; check the Actions results before relying on a release. The live URL requires Pages to be enabled.

## Card data engineering

The [bulk-data pipeline](docs/data-pipeline.md) builds a separate SQLite index from Scryfall's all_cards export, including alternate printings and face-level art references. The [successful December 14, 2026 import](https://github.com/jamdanie/mana-archive/actions/runs/49353196510) measured 552,204 printings, 39,412 Oracle identities, 57,090 illustration IDs, 1,070 sets and 20 languages. The homepage displays this dated snapshot; the website remains live-query based for now.

## Architecture

Browser UI (HTML/CSS/ES modules) → paced Scryfall API requests → safe DOM rendering → printing-level deck and collection state in localStorage. Pure functions in `assets/core.mjs` handle prices, quantities, basic legality warnings, imports and randomized hands. User decks are stored locally, not sent to a Mana Archive server; card lookup names are sent to Scryfall.

The initial release deliberately avoids a build system and dependencies. A larger indexed dataset, richer component framework, recommendation solver and modular backend will be evaluated against measurable needs.

## Limitations

This is a live-query website with a separate completed bulk import; the full index is not hosted as a website backend. Coverage depends on Scryfall; prices have no guaranteed freshness and missing prices remain unknown. Same-card owned-printing substitutions preserve Oracle identity, but do not certify legality. The guided generator searches a bounded curated recipe pool, not every printing or possible deck. Art preference breaks price ties. Candidate search is a heuristic filter, not combo detection or certified format legality. Commander designation, sideboards and special rules are not fully modeled. The bracket check counts listed Game Changers and permanent fast mana, not intent or all combos. Saved-deck and favorite libraries use separate browser storage and are not included in the active-workspace JSON backup. Import supports up to 500 distinct exact names and 500 cards, resolved in batches of at most 75; the plain text export does not preserve printings, while JSON backup does. Decks and saved artwork are local to one browser. Card art is referenced, not copied into Git. The manual playtest does not enforce timing, mana, combat, free multiplayer mulligans or commander-zone rules. Gameplay replacement suggestions cover curated recipe slots only. Constructed examples are main-deck teaching lists, not tournament lists; sideboards are not modeled. Allocation conflicts are calculated only across explicitly selected decks and exact printing/finish entries, not interchangeable artwork. The mana planner models independent single-mana sources in randomly sampled cards, not turn-specific castability, tapped lands, ramp timing, special costs, or mulligans. The decision challenges record first attempts in the page session only and do not simulate an opponent. No browser end-to-end tests are claimed until executed.

## Attribution

Mana Archive is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.

[Wizards Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy) · [Scryfall API](https://scryfall.com/docs/api) · [Official formats](https://magic.wizards.com/en/formats) · [Secret Lair](https://secretlair.wizards.com/)

Third-party artwork, rules text and card data remain subject to their respective rights and provider terms. This repository does not grant rights to third-party material.
