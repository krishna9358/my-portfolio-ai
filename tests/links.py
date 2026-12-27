"""Verify the static site and on-page references without network access."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, urljoin
import re

root = Path('site')

class Parser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, (path, attrs['id'])
            self.ids.add(attrs['id'])
        for key in ['src', 'href']:
            if key in attrs:
                self.refs.append(attrs[key])

pages = {}
for path in root.rglob('index.html'):
    page = Parser()
    page.feed(path.read_text())
    pages['/'+str(path.relative_to(root))[:-10]] = page
for url, page in pages.items():
    for ref in page.refs:
        link = urlsplit(urljoin(url, ref))
        assert link.hostname != 'krishna-mohan.vercel.app', (url, ref)
        if link.scheme or link.netloc:
            continue
        assert link.path in pages or (root/link.path.lstrip('/')).is_file(), (url,ref)
        if link.fragment:
            assert link.fragment in pages[link.path].ids, (url,ref)
for path in root.glob('*.css'):
    for ref in re.findall(r'url\(([^)]+)\)', path.read_text()):
        if not ref.startswith('data:'):
            assert (root / ref.strip('/')).is_file(), (path,ref)
print('Verified', len(pages), 'pages and all static internal links, anchors and style assets.')
