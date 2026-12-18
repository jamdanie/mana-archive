"""Check local guide links and required learning section elements."""
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GUIDES = ('start-here', 'collecting-and-art', 'deck-building',
          'practice-night', 'format-field-guide', 'glossary',
          'mana-base', 'combat-workshop', 'stack-workshop', 'commander-night',
          'deck-upgrade-journal', 'playstyles/white-angels', 'playstyles/blue-faeries',
          'playstyles/black-attrition', 'playstyles/red-burn', 'playstyles/green-stompy', 'first-table', 'limited-night', 'sideboard-workshop',
          'search-workshop', 'collection-backup', 'budget-audit', 'match-notes')


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.links = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        if tag == 'a' and 'href' in attrs:
            self.links.append(attrs['href'])


class GuideLinks(unittest.TestCase):
    def test_learning_page_has_unique_ids_and_all_guide_links(self):
        page = Page()
        page.feed((ROOT / 'index.html').read_text(encoding='utf-8'))
        self.assertEqual(len(page.ids), len(set(page.ids)))
        for element in ('field-guide', 'field-challenges', 'challenge-topic',
                        'challenge-progress', 'challenge-reset', 'challenge-review', 'challenge-list',
                        'mana-planner', 'mana-planner-status', 'mana-planner-results'):
            self.assertIn(element, page.ids)
        for guide in GUIDES:
            self.assertIn('https://github.com/jamdanie/mana-archive/blob/main/docs/' + guide + '.md', page.links)
        for link in page.links:
            if link.startswith('#') and len(link) > 1:
                self.assertIn(link[1:], page.ids)

    def test_relative_markdown_links_resolve(self):
        files = [ROOT / 'README.md'] + list((ROOT / 'docs').rglob('*.md'))
        for file in files:
            for target in re.findall(r'\]\(([^)]+)\)', file.read_text(encoding='utf-8')):
                if '://' in target or target.startswith('#'):
                    continue
                with self.subTest(file=file.name, target=target):
                    self.assertTrue((file.parent / target.split('#')[0]).is_file())
