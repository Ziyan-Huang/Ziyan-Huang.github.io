"""Check generated documents, local links, feeds and language pairs before deployment."""

import json
import re
from html.parser import HTMLParser
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

from build import BASE, LOCALES, ORIGINAL, OUT, WRITING, url


class Document(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.file = file
        self.links = []
        self.ids = set()
        self.source = file.read_text(encoding='utf-8')
        self.feed(self.source)
        self.close()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == 'html':
            self.lang = attr['lang']
        if 'id' in attr:
            assert attr['id'] not in self.ids, (self.file, 'duplicate ID', attr['id'])
            self.ids.add(attr['id'])
        if tag == 'img':
            assert all(key in attr for key in ('alt', 'width', 'height')), (self.file, attr)
        for key in ('src', 'href', 'srcset'):
            if attr.get(key):
                self.links.append(attr[key])


def local(link):
    location = urlsplit(link)
    if location.netloc != urlsplit(BASE).netloc:
        return None
    path = OUT / unquote(location.path.lstrip('/'))
    if path.is_dir():
        path = path / 'index.html'
    if not path.suffix:
        path = path.with_suffix('.html')
    assert path.is_file(), ('missing file', link)
    return path


def validate():
    docs = {p: Document(p) for p in OUT.rglob('*.html')}
    for name, default in ORIGINAL.items():
        translations = []
        for lang, code in LOCALES.items():
            address = BASE + url(lang, name)
            doc = docs[local(address)]
            translations.append(doc)
            assert doc.lang == code and len(re.findall(r'class="languages"', doc.source)) == 1, address
            if name != '404':
                assert f'<link rel="canonical" href="{address}">' in doc.source
                for loc in LOCALES:
                    assert f'hreflang="{LOCALES[loc]}" href="{BASE + url(loc, name)}"' in doc.source
                schema = re.search('<script type="application/ld\\+json">(.+?)</script>', doc.source)
                assert json.loads(schema[1])['url'] == address
                if lang == default:
                    assert docs[local(BASE + '/' + name)].source == doc.source
        assert translations[0].ids == translations[1].ids, (name, 'unmatched anchors')
        citations = [re.findall('class="citation" href="(#[^"]+)"', doc.source) for doc in translations]
        assert citations[0] == citations[1], (name, 'unmatched citations')

    for file, doc in docs.items():
        base = BASE + '/' + str(file.relative_to(OUT))
        for target in doc.links:
            link = urljoin(base, target)
            dest = local(link)
            anchor = unquote(urlsplit(link).fragment)
            if dest in docs and dest.stem == 'medical-breakthroughs' and re.fullmatch(
                    r'main|honors|saved|compare(?:-[012])?|pool(?:-[a-z]+)?|item-\d+', anchor):
                continue  # Client-side routes of the interactive reader.
            if dest in docs and anchor:
                assert anchor in docs[dest].ids, (file, 'unknown anchor', link)

    for file in OUT.rglob('*.xml'):
        root = ElementTree.parse(file).getroot()
        if file.name == 'feed.xml':
            ids = [entry.findtext('{*}id') for entry in root.findall('{*}entry')]
            assert len(ids) == len(set(ids)) == len(WRITING)
            if file.parent == OUT:
                assert ids == [note['id'] for note in WRITING]
        for link in root.iter():
            if 'href' in link.attrib:
                local(link.attrib['href'])
            elif link.tag.endswith('}loc'):
                local(link.text)
    for file in OUT.rglob('*.css'):
        css = file.read_text(encoding='utf-8')
        assert css.count('{') == css.count('}'), file
    print(f'Checked {len(docs)} HTML files, local links, language pairs, feeds and sitemap.')


if __name__ == '__main__':
    validate()
