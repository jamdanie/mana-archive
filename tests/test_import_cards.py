import io
import json
import sqlite3
import unittest
from scripts.import_cards import iter_array, iter_jsonl, bulk_download, ingest

CARDS = [
    {"id":"p1","oracle_id":"o1","name":"Test card","lang":"en","set":"abc","games":["paper"],
     "illustration_id":"a1","image_uris":{"normal":"https://cards.scryfall.io/example.jpg"},"prices":{"usd":None}},
    {"id":"p2","oracle_id":"o1","name":"Test card","lang":"ja","set":"def","games":["paper"],
     "card_faces":[{"illustration_id":"a2","image_uris":{"normal":"https://cards.scryfall.io/front.jpg"}},
                   {"illustration_id":"a3","image_uris":{"normal":"https://cards.scryfall.io/back.jpg"}}]}
]

class ImportTests(unittest.TestCase):
    def test_chunked_json(self):
        self.assertEqual(list(iter_array(io.StringIO(json.dumps(CARDS)), chunk=7)), CARDS)
    def test_json_lines_and_download_selection(self):
        data = "\n".join(json.dumps(card) for card in CARDS) + "\n"
        self.assertEqual(list(iter_jsonl(io.StringIO(data))), CARDS)
        self.assertEqual(bulk_download({"jsonl_download_uri":"https://data.scryfall.io/new", "download_uri":"https://data.scryfall.io/old"}), ("https://data.scryfall.io/new", "jsonl"))
        self.assertEqual(bulk_download({"download_uri":"https://data.scryfall.io/old"}), ("https://data.scryfall.io/old", "array"))
        with self.assertRaises(ValueError):
            bulk_download({})
        with self.assertRaises(ValueError):
            list(iter_jsonl(io.StringIO("[]\n")))

    def test_invalid_input(self):
        for source in ['[{}', '[{},]', '[{}]junk', '{}']:
            with self.subTest(source=source), self.assertRaises(ValueError):
                list(iter_array(io.StringIO(source), chunk=3))
    def test_printings_and_faces(self):
        with sqlite3.connect(":memory:") as db:
            stats = ingest(CARDS, db, "fixture")
            self.assertEqual(stats["printings"], 2)
            self.assertEqual(stats["oracle_identities"], 1)
            self.assertEqual(stats["illustrations"], 3)
            self.assertEqual(stats["languages"], 2)
            self.assertEqual(stats["printings_with_images"], 2)
            payload = json.loads(db.execute("SELECT data FROM printings WHERE id='p1'").fetchone()[0])
            self.assertIsNone(payload["prices"]["usd"])
    def test_duplicate_ids_rejected(self):
        with sqlite3.connect(":memory:") as db, self.assertRaises(sqlite3.IntegrityError):
            ingest([CARDS[0], CARDS[0]], db, "fixture")
    def test_empty_rejected(self):
        with sqlite3.connect(":memory:") as db, self.assertRaises(ValueError):
            ingest([], db, "fixture")

if __name__ == "__main__":
    unittest.main()
