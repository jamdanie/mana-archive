"""Stream Scryfall all_cards into a searchable, printing-level SQLite archive."""
import argparse
import gzip
import io
import json
import sqlite3
import tempfile
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

HEADERS = {"User-Agent": "ManaArchive/0.4 (https://github.com/jamdanie/mana-archive)", "Accept": "application/json;q=0.9,*/*;q=0.8"}
FIELDS = ("id", "oracle_id", "illustration_id", "name", "printed_name", "lang", "layout", "set", "set_name", "collector_number", "released_at", "rarity", "artist", "artist_ids", "mana_cost", "cmc", "colors", "color_identity", "type_line", "printed_type_line", "oracle_text", "printed_text", "flavor_text", "power", "toughness", "loyalty", "defense", "keywords", "games", "digital", "promo", "promo_types", "frame", "frame_effects", "border_color", "full_art", "finishes", "prices", "legalities", "image_uris", "card_faces", "scryfall_uri", "rulings_uri")

def get(url, timeout=90):
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.hostname not in {"api.scryfall.com", "data.scryfall.io"}:
        raise ValueError("Unexpected Scryfall URL")
    response = urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=timeout)
    final = urlparse(response.geturl())
    if final.scheme != "https" or final.hostname not in {"api.scryfall.com", "data.scryfall.io"}:
        response.close()
        raise ValueError("Unexpected redirect")
    return response

def iter_array(stream, chunk=65536):
    """Decode a JSON array incrementally; reject truncation and trailing garbage."""
    decoder = json.JSONDecoder()
    buf, pos, eof = "", 0, False
    def refill():
        nonlocal buf, pos, eof
        part = stream.read(chunk)
        buf = buf[pos:] + part
        pos = 0
        eof = not part
    def whitespace():
        nonlocal pos
        while True:
            while pos < len(buf) and buf[pos].isspace():
                pos += 1
            if pos < len(buf) or eof:
                return
            refill()
    whitespace()
    if pos >= len(buf) or buf[pos] != "[":
        raise ValueError("Expected JSON array")
    pos += 1
    whitespace()
    if pos < len(buf) and buf[pos] == "]":
        pos += 1
    else:
        while True:
            whitespace()
            while True:
                try:
                    record, end = decoder.raw_decode(buf, pos)
                    pos = end
                    break
                except json.JSONDecodeError:
                    if eof:
                        raise
                    if len(buf) - pos > 8_000_000:
                        raise ValueError("Card record exceeds parser bound")
                    refill()
            if not isinstance(record, dict):
                raise ValueError("Expected card object")
            yield record
            whitespace()
            if pos >= len(buf):
                raise ValueError("Truncated array")
            sep = buf[pos]
            pos += 1
            if sep == "]":
                break
            if sep != ",":
                raise ValueError("Expected comma or closing bracket")
    whitespace()
    if pos < len(buf):
        raise ValueError("Trailing content")

def bulk_download(meta):
    """Prefer current JSON Lines exports; support legacy array exports."""
    if isinstance(meta.get("jsonl_download_uri"), str) and meta["jsonl_download_uri"]:
        return meta["jsonl_download_uri"], "jsonl"
    if isinstance(meta.get("download_uri"), str) and meta["download_uri"]:
        return meta["download_uri"], "array"
    raise ValueError("Bulk metadata does not contain a supported download URL")


def iter_jsonl(stream):
    for line_no, line in enumerate(stream, 1):
        if not line.strip():
            continue
        if len(line) > 8_000_000:
            raise ValueError("Card record exceeds parser bound")
        record = json.loads(line)
        if not isinstance(record, dict):
            raise ValueError(f"Expected card object on line {line_no}")
        yield record


def ingest(records, db, source):
    db.executescript("""
      CREATE TABLE printings (
        id TEXT PRIMARY KEY, oracle_id TEXT, name TEXT NOT NULL,
        set_code TEXT, lang TEXT, released_at TEXT, artist TEXT,
        illustration_id TEXT, paper INTEGER NOT NULL, image_present INTEGER NOT NULL,
        data TEXT NOT NULL
      );
      CREATE TABLE artwork (printing_id TEXT NOT NULL REFERENCES printings(id),
        face INTEGER NOT NULL, illustration_id TEXT, artist TEXT, image_url TEXT,
        PRIMARY KEY(printing_id, face));
      CREATE INDEX by_oracle ON printings(oracle_id);
      CREATE INDEX by_name ON printings(name COLLATE NOCASE);
      CREATE INDEX by_set ON printings(set_code);
      CREATE INDEX by_art ON artwork(illustration_id);
      CREATE INDEX by_artist ON artwork(artist COLLATE NOCASE);
    """)
    count = 0
    for card in records:
        if not isinstance(card.get("id"), str) or not card.get("id") or not isinstance(card.get("name"), str):
            raise ValueError("Missing printing identity")
        faces = card.get("card_faces") or []
        # Split/adventure layouts may use one full-card image and multiple text faces.
        art = [card] if card.get("image_uris") or not faces else faces
        has_image = any(x.get("image_uris", {}).get("normal") for x in art)
        payload = {k: card[k] for k in FIELDS if k in card}
        db.execute("INSERT INTO printings VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                   (card["id"], card.get("oracle_id"), card["name"], card.get("set"),
                    card.get("lang"), card.get("released_at"), card.get("artist"),
                    card.get("illustration_id"), int("paper" in card.get("games", [])),
                    int(has_image), json.dumps(payload, ensure_ascii=False, separators=(",", ":"))))
        for face, image in enumerate(art):
            db.execute("INSERT INTO artwork VALUES (?,?,?,?,?)",
                       (card["id"], face, image.get("illustration_id"), image.get("artist") or card.get("artist"),
                        image.get("image_uris", {}).get("normal")))
        count += 1
    if not count:
        raise ValueError("Refusing an empty archive")
    db.commit()
    def scalar(sql):
        return db.execute(sql).fetchone()[0]
    return {"dataset": "all_cards", "source_updated_at": source,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "printings": count, "oracle_identities": scalar("SELECT COUNT(DISTINCT oracle_id) FROM printings"),
            "illustrations": scalar("SELECT COUNT(DISTINCT illustration_id) FROM artwork"),
            "paper_printings": scalar("SELECT COUNT(*) FROM printings WHERE paper=1"),
            "printings_with_images": scalar("SELECT COUNT(*) FROM printings WHERE image_present=1"),
            "languages": scalar("SELECT COUNT(DISTINCT lang) FROM printings"),
            "sets": scalar("SELECT COUNT(DISTINCT set_code) FROM printings")}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=Path("generated"))
    parser.add_argument("--fixture", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.output) as tmp:
        database = Path(tmp) / "cards.sqlite"
        manifest = Path(tmp) / "manifest.json"
        with sqlite3.connect(database) as db:
            db.execute("PRAGMA foreign_keys=ON")
            if args.fixture:
                with args.fixture.open(encoding="utf-8") as src:
                    stats = ingest(iter_array(src), db, "fixture")
            else:
                with get("https://api.scryfall.com/bulk-data") as response:
                    meta = next(d for d in json.load(response)["data"] if d["type"] == "all_cards")
                url, encoding = bulk_download(meta)
                with get(url) as response:
                    buffered = io.BufferedReader(response)
                    stream = gzip.GzipFile(fileobj=buffered) if buffered.peek(2)[:2] == b"\x1f\x8b" else buffered
                    with io.TextIOWrapper(stream, encoding="utf-8") as src:
                        records = iter_jsonl(src) if encoding == "jsonl" else iter_array(src)
                        stats = ingest(records, db, meta["updated_at"])
            if db.execute("PRAGMA quick_check").fetchone()[0] != "ok":
                raise ValueError("Database integrity check failed")
        stats["database_bytes"] = database.stat().st_size
        manifest.write_text(json.dumps(stats, indent=2) + "\n", encoding="utf-8")
        database.replace(args.output / "cards.sqlite")
        manifest.replace(args.output / "manifest.json")
        print(json.dumps(stats, indent=2))

if __name__ == "__main__":
    main()
