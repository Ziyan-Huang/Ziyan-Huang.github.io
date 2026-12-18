"""Build the interactive medical history reader and its script-free reading view."""

import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent / 'content' / 'guide'
TIERS = {
    'zh': {'S': '重塑医学的突破', 'A': '开辟新方向', 'B': '改变研究与诊疗', 'C': '重要进展'},
    'en': {'S': 'Reshaping medicine', 'A': 'Opening new fields', 'B': 'Changing research and care',
           'C': 'Significant advances'},
}


def read(name):
    return (ROOT / name).read_text(encoding='utf-8')


def load(name):
    return json.loads(read(name + '.json'))


def english(source):
    """Only localize prose. References, item IDs and all quantitative data are shared."""
    labels = load('labels.en')
    result = dict(source, rule=read('methods.en.md'), records=[], prizes=[], refs={})
    for key in ('axes', 'fields', 'categories', 'scopes'):
        result[key] = labels[key]
    translation = load('records.en')
    for item in source['records']:
        text = translation.pop(str(item['i']))
        allowed = {'t', 'key', 'digest', 'why', 'proof', 'limit', 'reason', 'cap', 'notes'}
        if not text.keys() <= allowed.intersection(item) or (allowed.intersection(item) - {'key'}) - text.keys():
            raise ValueError(f'Inconsistent English record for item {item["i"]}')
        record = {**item, **text}
        record.pop('alt', None)  # Chinese aliases stay in the search index only.
        for key in ('kind', 'ev'):
            if key in item:
                record[key] = labels[key][item[key]]
        result['records'].append(record)
    if translation:
        raise ValueError(f'Translations without records: {list(translation)}')
    for award, text in zip(source['prizes'], load('prizes.en'), strict=True):
        if text['source'] != award['url']:
            raise ValueError(f'Unmatched award: {award["name"]}')
        result['prizes'].append(dict(award, name=labels['name'][award['name']],
                                     type=labels['name'].get(award['type'], award['type']),
                                     recipient=text['recipient'], note=text['note']))
    for key, ref in source['refs'].items():
        result['refs'][key] = dict(ref, org=labels['org'].get(ref['org'], ref['org'])) if 'org' in ref else ref
    return result


def search_text(other):
    """Index the other language too, without mixing it into the downloadable dataset."""
    return {
        'titles': {x['i']: x['t'] for x in other['records']},
        'items': {
            x['i']: ' | '.join(x[k] for k in ('t', 'key', 'alt', 'digest', 'reason', 'why', 'proof',
                                            'ev', 'kind', 'limit', 'cap') if k in x)
            for x in other['records']
        },
        'awards': [' | '.join((p['name'], p['recipient'], p['note'], other['categories'][p['cat']]))
                   for p in other['prizes']],
        'fields': other['fields'],
        'orgs': {k: p['org'] for k, p in other['refs'].items() if 'org' in p},
    }


def continuous(data, lang):
    """Keep the top 100, sources and awards readable with scripts disabled."""
    def tr(en, zh):
        return en if lang == 'en' else zh

    def link(url, label):
        return f'<a rel="noopener noreferrer" target="_blank" href="{escape(url)}">{escape(label)}</a>'

    def citation(key, label=None):
        item = data['refs'][key]
        url = item.get('url') or f'https://pubmed.ncbi.nlm.nih.gov/{key}/'
        if label:
            return link(url, label)
        journal = item.get('journal') or item.get('org') or ''
        return f'<li>{link(url, item["title"])} {escape(journal)} {escape(str(item.get("year", "")))}</li>'

    def award(index):
        p = data['prizes'][index]
        label = link(p['url'], f'{p["year"]} · {p["name"]}')
        return (f'<li>{label} · {data["scopes"][p["scope"]]} · {escape(p["recipient"])}'
                f'<br>{escape(p["note"])}</li>')

    tiers = TIERS[lang]
    items = {x['i']: x for x in data['records']}
    title = tr('100 breakthroughs that changed medicine', '改变医学的 100 项突破')
    period = tr('17 December 1996 – 17 December 2026', '1996 年 12 月 17 日至 2026 年 12 月 17 日')
    lead = tr('100 advances selected from 442 candidates worldwide, balancing scientific progress with '
              'benefits for patients. Entries are grouped into four tiers. Ties are ordered for consistency.',
              '从全球 442 条候选中选出 100 项，兼顾科学进展与患者获益。按影响分四档，同分项目不代表有明确高下。')
    hint = tr('Read all 100 entries and their sources below. Enable JavaScript to search, compare weights '
              'or explore all candidates.', '这是连续阅读版。打开浏览器的 JavaScript 后可搜索、比较权重或查看全部候选。'
              '所有主榜内容和出处都可直接往下阅读。')
    principles = tr(
        'Each dimension is rated from 0 to 5. Impact counts for 25%, reach 15%, paradigm shift 30%, '
        'further influence 20% and evidence 10%. Impact reflects outcomes for patients or capabilities '
        'demonstrated in research. Awards carry no points. Across the main, patient-first and science-first '
        'rankings, 40 entries appear in all three. This AI-assisted review of medical history has no independent '
        'expert review and cannot replace medical advice.',
        '五项各评 0 至 5 级。实际改变占 25%，应用范围 15%，范式变化 30%，后续影响 20%，证据强度 10%。'
        '临床项目按患者获益、科研项目按已经实现的能力评价实际改变。奖项只作参考。主榜也有 40 项同时入选患者优先和'
        '科学优先两份名单。AI 辅助整理，未经过独立专家评审，不能代替诊疗建议。')
    parts = ['<div id="fallback"><div class="plain" id="read" tabindex="-1">',
             f'<p class="kicker">{period}</p><h1>{title}</h1><p>{lead}</p><p class="plainHint">{hint}</p>',
             '<nav aria-label="' + tr('Breakthroughs by tier', '按分档阅读') + '">']
    for k, name in tiers.items():
        parts.append(f'<a class="grade{k}" href="#read{k}"><b>{tr("Tier "+k, k+" 档")}</b>{name}</a>')
    parts.append(f'</nav><p class="plainHow">{principles}</p>')
    current = ''
    for i in data['order']:
        x = items[i]
        if current != x['tier']:
            current = x['tier']
            head = tr('Tier ' + current, current + ' 档') + ' · ' + tiers[current]
            parts.append(f'<h2 class="grade{current}" id="read{current}">{head}</h2>')
        refs = ' '.join(citation(x['refs'][n-1], f'[{n}]') for n in x['quote'])
        meta = f'{x["y"]} · {data["fields"][x["g"]]} · {x["scores"][0]}' + tr(' points', ' 分')
        parts.append(f'<article id="read-{i}"><p class="kicker">{meta}</p>'
                     f'<h3>{x["ranks"][0]:02}　{escape(x["t"])}</h3><p>{escape(x["digest"])}</p>'
                     f'<p>{escape(x["why"])}</p><p><b>{tr("Findings", "研究发现")}</b> {escape(x["proof"])} {refs}</p>'
                     f'<p><b>{tr("Interpretation", "如何理解")}</b> {escape(x["limit"])}</p>')
        if x.get('prizes'):
            parts.append(f'<h4>{tr("Awards and selections", "获奖与评选")}</h4><ol>'
                         + ''.join(award(q) for q in x['prizes']) + '</ol>')
        parts.append(f'<h4>{tr("Papers and sources", "论文与资料")}</h4><ol>'
                     + ''.join(citation(q) for q in x['refs']) + '</ol>'
                     + f'<a class="returnPlain" href="#read">{tr("Back to top", "回到顶部")} ↑</a></article>')
    return '\n'.join(parts) + '\n</div></div>'


def embedded(node_id, value):
    text = json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    return f'<script type="application/json" id="{node_id}">{text}</script>'


def render_guide(lang, version):
    zh = load('data')
    en = english(zh)
    data, other = (en, zh) if lang == 'en' else (zh, en)
    return '\n'.join([
        read('icons.html').strip(),
        '<main class="guide-body">',
        continuous(data, lang),
        read(f'view.{lang}.html').strip(),
        '</main>',
        embedded('recordData', data),
        embedded('searchData', search_text(other)),
        f'<script src="/guide.js?v={version}"></script>',
    ])
