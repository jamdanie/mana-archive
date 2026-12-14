# Full card data pipeline

The live site searches Scryfall on demand. The separate card-index workflow downloads the all_cards bulk file once, streams its JSON array, and builds a SQLite index. It preserves printing IDs, Oracle IDs, languages, prices by finish, artwork/face identifiers and image URLs. It also records a timestamped count of distinct identities, printings, sets, languages and images. No images are downloaded.

Run locally with Python 3:

```sh
python3 -m unittest discover -s tests -p 'test_*.py'
python3 scripts/import_cards.py --output generated
```

Or use Actions → Build full card index → Run workflow. The workflow also runs when the importer changes, and retains the resulting database and manifest as a short-lived Actions artifact. The artifact is not served by Pages and is not stored in Git history. An actual completed run must be checked before claiming any count or coverage. Bulk data provider policies apply; verify the dataset and current terms before redistributing it.

Example local query:

```sql
SELECT name, set_code, lang, artist FROM printings
WHERE name = 'Giada, Font of Hope' COLLATE NOCASE;
```

Missing fields remain missing; artwork counts use distinct non-null illustration IDs. Special cards without an Oracle identifier remain individual printing records. A complete Scryfall import is not proof that every card ever physically produced is represented.
