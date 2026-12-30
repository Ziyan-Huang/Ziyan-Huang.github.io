"""Check generated documents, local links, sitemap and language pairs before deployment."""

import json
import re
from html.parser import HTMLParser
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

from build import BASE, CLINICAL, GUIDE, LOCALES, ORIGINAL, OUT, WRITING, url
from guide import load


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
        if tag == 'meta' and attr.get('property') == 'og:image':
            self.links.append(attr['content'])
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


def guide_checks(docs):
    """Verify that localization preserves the reading list, published rankings and sources."""
    def extract(doc, key):
        return json.loads(re.search(f'<script type="application/json" id="{key}">(.+?)</script>', doc.source)[1])

    zh = load('data')
    records = {x['i']: x for x in zh['records']}
    ranked = [x for x in records.values() if 'ranks' in x]
    assert len(zh['records']) == len(records) == 442 and len(ranked) == 409
    assert len(zh['prizes']) == 156 and len(zh['refs']) == 943
    assert len(zh['options']) == 46 and len(zh['weights']) == 3
    for x in records.values():
        assert str(x['rep']) == x['refs'][0] and set(x['refs']) <= zh['refs'].keys()
        assert all(1 <= j <= len(x['refs']) for j in x.get('quote', []))
        if 'm' in x:
            assert x['i'] in records[x['m']]['kids']
        assert set(x.get('prizes', [])) == {n for n, p in enumerate(zh['prizes']) if x['i'] in p['items']}
    for n, weights in enumerate(zh['weights']):
        def order(x):
            a = x['a']
            if n == 1:
                a = [x['h'], x['clinicalR'], a[2], a[3], x['clinicalE']]
            score = sum(v * w for v, w in zip(a, weights, strict=True)) / 5
            assert score == x['scores'][n], (x['i'], n, score)
            return -score, -a[2], -a[3], -a[4], -a[0], -a[1], x['y'], x['rep']

        ordered = sorted(ranked, key=order)
        assert all(x['ranks'][n] == j for j, x in enumerate(ordered, 1))
        assert len(set(zh['order']) & {x['i'] for x in ordered[:100]}) == (100, 47, 93)[n]
        if n == 0:
            assert zh['order'] == [x['i'] for x in ordered[:100]]
    assert sum(max(x['ranks']) <= 100 for x in ranked) == 40

    for lang in LOCALES:
        doc = docs[local(BASE + url(lang, GUIDE))]
        data = extract(doc, 'recordData')
        search = extract(doc, 'searchData')
        assert set(map(int, search['items'])) == set(map(int, search['titles'])) == records.keys()
        assert [int(i) for i in re.findall('<article id="read-([0-9]+)">', doc.source)] == zh['order']
        if lang == 'zh':
            assert data == zh
            continue
        assert not re.search(r'[\u3400-\u9fff]', json.dumps(data, ensure_ascii=False))
        for key in ('order', 'options', 'weights', 'period'):
            assert data[key] == zh[key]
        for original, translated in zip(zh['records'], data['records'], strict=True):
            for k, value in original.items():
                if not isinstance(value, str) and k != 'notes':
                    assert translated[k] == value, (original['i'], k)
            assert search['titles'][str(original['i'])] == original['t']
        for a, b in zip(zh['prizes'], data['prizes'], strict=True):
            assert all(a[k] == b[k] for k in ('year', 'cat', 'scope', 'url', 'items'))
            assert set(a['items']) <= records.keys()
        assert zh['refs'].keys() == data['refs'].keys()
        for key, source in zh['refs'].items():
            assert all(data['refs'][key][k] == v for k, v in source.items() if k != 'org')
    return records


def validate():
    docs = {p: Document(p) for p in OUT.rglob('*.html')}
    reader = docs[OUT / CLINICAL / 'index.html']
    assert list((OUT / CLINICAL).iterdir()) == [reader.file]
    for lang, suffix in [('en', ''), ('zh', '-zh')]:
        entry = f'/{CLINICAL}' + ('#index-zh' if suffix else '')
        home = docs[OUT / lang / 'index.html']
        assert entry not in home.source.split('id="latest-writing-title"')[0]
        assert docs[OUT / lang / 'blog.html'].links.count(entry) == 1
        if any(note['url'] == CLINICAL for note in WRITING[:2]):
            assert home.links.count(entry) == 1
        for page in ('index', 'catalog', 'about', 'smad', 'gata3', 'lung', 'gbm', 'gastric'):
            assert page + suffix in reader.ids, (lang, page)
    candidates = guide_checks(docs)
    for name, default in ORIGINAL.items():
        translations = []
        for lang, code in LOCALES.items():
            address = BASE + url(lang, name)
            doc = docs[local(address)]
            translations.append(doc)
            assert doc.lang == code and len(re.findall(r'class="languages"', doc.source)) == 1, address
            assert len(re.findall(r'<main\b', doc.source)) == 1, address
            if name == 'blog':
                assert doc.source.count('class="writing-item"') == len(WRITING)
                for note in WRITING:
                    target = note['url'] if note['url'].startswith('https://') else url(lang, note['url'])
                    assert target in doc.links, (address, 'missing article', target)
            other = 'en' if lang == 'zh' else 'zh'
            assert url(other, name) in doc.links, (address, 'missing language switch')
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
            if dest in docs and dest.stem == GUIDE:
                if anchor.startswith('item-'):
                    assert int(anchor[5:]) in candidates, (file, link)
                    continue
                if re.fullmatch(r'main|honors|saved|compare(?:-[012])?|pool(?:-[a-z]+)?', anchor):
                    continue  # Client-side routes of the interactive reader.
            if dest in docs and anchor:
                assert anchor in docs[dest].ids, (file, 'unknown anchor', link)

    sitemap = ElementTree.parse(OUT / 'sitemap.xml')
    for link in sitemap.iter():
        if 'href' in link.attrib:
            local(link.attrib['href'])
        elif link.tag.endswith('}loc'):
            local(link.text)
    for file in OUT.rglob('*.css'):
        css = file.read_text(encoding='utf-8')
        assert css.count('{') == css.count('}'), file
    print(f'Checked {len(docs)} HTML files, local links, language pairs, article lists and sitemap.')


if __name__ == '__main__':
    validate()
