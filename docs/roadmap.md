# Development roadmap

The project is a phased implementation, not a claim of completed features.

## What is ready to explore?

The live archive, collection-aware recipes, printing comparisons, four constructed examples and manual playtest table are available. The [player guide](start-here.md) explains those features with small projects; the site also includes 22 decision challenges with topic filters and answer feedback. The mana planner now estimates source availability for a two-color cost without assuming dual sources can produce two mana. It is separate from the workspace and does not model actual turn sequencing. See the [README](../README.md) for implementation limits.

## Remaining work and direction

1. Release the original landing page, live card explorer, local deck workspace and transparent budget estimates.
2. Implement bulk ingestion from Scryfall all_cards, oracle_cards and rulings. Stream data, validate identifiers, separate card identity from printing and illustrations, publish partitioned indexes and actual coverage metrics. Do not store the full image library or changing raw JSON in Git. Enforce deployment size limits.
3. Add complete, source-verified rules guides with update dates, legal deck templates for every supported constructed format, set-specific Limited examples and Commander brackets 1–5. Store deck provenance and validation reports.
4. Build collection-aware optimization with a hard spending limit, card locks, quantity and format constraints, mana-source analysis, multiple candidate decks, explained substitutions and a missing-card shopping plan. Separate owned costs from total reference value.
5. Add versioned deck comparisons, art-only gallery, printing comparison, collection imports, staged upgrades and configurable visual preferences. Research provider licensing before historical pricing integration.
6. Add a manual practice battlefield, draft and sealed simulations (label approximate collation), hypergeometric tools and educational quizzes.
7. Add browser tests, accessibility audits, performance budgets, data refresh automation, security checks and documented architectural decisions.

## Decisions

Initial static site uses standard browser APIs and zero runtime dependencies. This allows free static hosting, no account requirements and fewer supply-chain dependencies. A future component framework or backend must be justified by demonstrated requirements.

## Source verification

Use current Wizards rules, format pages, banned/restricted announcements and Commander bracket guidance. Use Scryfall bulk data for mass ingestion; respect rate limits and image policies. Evaluate MTGJSON and any deck source terms before importing. Do not invent tournament results, win rates, prices, coverage counts or test outcomes.
