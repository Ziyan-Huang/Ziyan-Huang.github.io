"""Build the Sage-Med-Harness article and its interactive figures."""

import json
import re
from html import escape
from pathlib import Path

SOURCE = Path(__file__).resolve().parent / 'sage-med-harness'


def render_sage(lang, title, version):
    data = json.loads((SOURCE / 'data.json').read_text(encoding='utf-8'))
    copy = data.pop('i18n')[lang]
    copy['overview']['components'] = copy['overview']['formulaTerms'][3]['detail']
    copy.update(lang=lang, title=title, version=version, bibtex=data.pop('bibtex'))
    raw = {
        'authors': ''.join('<span' + (' class="author-corresp"' if '†' in author else '') +
                           '>' + escape(author) + '</span>' for author in data.pop('authors')),
        'fallbackCases': ''.join(f'<h3>{escape(case["title"][lang])}</h3><p>{escape(case["summary"][lang])}</p>'
                                 for case in data['caseDetails'].values()),
        'fallbackSteps': '<ol>' + ''.join(f'<li>{escape(stage["summary"])}</li>'
                                          for stage in copy['composer']['stages']) + '</ol>',
    }
    data['labels'] = {key: copy[key] for key in ('overview', 'ecosystem', 'composer', 'cases', 'workbench',
                                                  'themeDark', 'themeLight', 'hero')}
    raw['data'] = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')

    def field(match):
        name = match[1]
        if name in raw:
            return raw[name]
        value = copy
        for key in name.split('.'):
            value = value[key]
        return escape(value)

    template = (SOURCE / 'article.html').read_text(encoding='utf-8')
    return re.sub(r'\{\{([\w.]+)\}\}', field, template).strip()
