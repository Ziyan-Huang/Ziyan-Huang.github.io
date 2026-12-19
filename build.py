"""Generate the bilingual static site with Python 3.10+ and no dependencies."""

import hashlib
import json
import re
import shutil
from datetime import date
from html import escape
from itertools import groupby
from pathlib import Path
from string import Template

from guide import render_guide
from sage import render_sage

ROOT = Path(__file__).resolve().parent
OUT = ROOT / '_site'
CONTENT = ROOT / 'content'
BASE = 'https://ziyan-huang.github.io'
LOCALES = {'en': 'en', 'zh': 'zh-CN'}
NAME = {'en': 'Ziyan Huang', 'zh': '黄子炎'}
SAGE = 'sage-med-harness/'
LAST_MODIFIED = {'': '2026-12-19', 'blog': '2026-12-19', SAGE: '2026-12-19'}
GUIDE = 'medical-breakthroughs'
EVIDENCE = 'medical-ai-second-half'
SEGMENTATION = 'medical-image-segmentation-bitter-lesson'
# Each pre-existing permalink still contains its original language without JS.
ORIGINAL = {'': 'en', 'publications': 'en', 'talks': 'en', 'blog': 'zh',
            SAGE: 'en', GUIDE: 'zh', EVIDENCE: 'zh', SEGMENTATION: 'zh', '404': 'en'}


def read_json(filename):
    return json.loads((CONTENT / filename).read_text(encoding='utf-8'))

PAPERS = read_json('publications.json')
TALKS = read_json('talks.json')
WRITING = read_json('writing.json')
NOTES = {n['url']: n for n in WRITING if not n['url'].startswith('https://')}
NAV = {'publications': ('Publications', '论文'), 'blog': ('Writing', '文章'), 'talks': ('Talks', '报告')}
LINKS = {'Paper': '论文', 'Code': '代码', 'Zhihu': '知乎解读', 'Website': '项目主页', 'Watch video': '观看录像'}
PAPER_LABELS = {'First author': '第一作者', 'Corresponding author': '通讯作者', 'Preprint': '预印本'}
STATIC = ['favicon.ico', 'favicon.svg', 'photo.jpg', '.nojekyll', 'robots.txt', 'main.css', 'language.js']
GUIDE_ASSETS = {'reader.css': 'guide.css', 'script.js': 'guide.js'}


def output(path, text):
    file = OUT / path
    file.parent.mkdir(exist_ok=True, parents=True)
    file.write_text(re.sub(r' +$', '', text.rstrip(), flags=re.M) + '\n', encoding='utf-8')


def template(filename, **values):
    return Template((ROOT / 'templates' / filename).read_text(encoding='utf-8')).substitute(values).strip()


def url(lang, page=''):
    return f'/{lang}/{page}'


def stamp(iso, lang):
    d = date.fromisoformat(iso[:10])
    return f'{d.year}年{d.month}月{d.day}日' if lang == 'zh' else f'{d:%b} {d.day}, {d.year}'


def external(href, label):
    return f'<a href="{escape(href)}" target="_blank" rel="noreferrer">{escape(label)}</a>'


def links(items, lang, feature=False):
    anchors = [external(href, LINKS[text] if lang == 'zh' else text) for text, href in items.items()]
    if feature:
        label = '专题解读' if lang == 'zh' else 'Interactive guide'
        anchors.insert(0, f'<a href="{url(lang, SAGE)}">{label}</a>')
    return '<div class="item-links">' + '\n          '.join(anchors) + '</div>'


def paper_label(label, lang):
    return escape(PAPER_LABELS.get(label, label) if lang == 'zh' else label)


def paper_id(p):
    if 'featured' in p:
        return p['featured']['name'].lower()
    return re.sub(r'[^a-z0-9]+', '-', p['links']['Code'].rstrip('/').split('/')[-1].lower()).strip('-')


def project(p, lang):
    info = p['featured']
    title = escape(info['name'])
    if paper_id(p) == SAGE.rstrip('/'):
        title = f'<a href="{url(lang, SAGE)}">{title}</a>'
    return f"""<article class="work-card" id="{paper_id(p)}">
          <p class="meta">{p['year']} · {paper_label(p['venue'], lang)}</p>
          <h3 lang="en">{title}</h3>
          <p>{escape(info[lang])}</p>
          {links(p['links'], lang, paper_id(p) == SAGE.rstrip('/'))}
        </article>"""


def publication(p, lang):
    meta = ' · '.join(paper_label(value, lang) for value in [p['role'], p['venue']] if value)
    original = f'<p class="original-title" lang="en">{escape(p["en"])}</p>' if lang == 'zh' else ''
    authors = escape(p['authors']).replace('Ziyan Huang', '<strong>Ziyan Huang</strong>')
    return f"""<article class="publication-entry" id="{paper_id(p)}">
          <p class="meta">{meta}</p>
          <h3>{escape(p[lang])}</h3>
          {original}
          <p class="entry-authors" lang="en">{authors}</p>
          {links(p['links'], lang, paper_id(p) == SAGE.rstrip('/'))}
        </article>"""


def talk(item, lang):
    venue, title, note = item[lang]
    text = f'<p class="entry-description">{escape(note)}</p>' if note else ''
    video = links({'Watch video': item['video']}, lang) if item.get('video') else ''
    return f"""<article class="talk-entry">
          <p class="meta">{escape(venue)}</p>
          <h3>{escape(title)}</h3>
          {text}
          {video}
        </article>"""


def writing(note, lang):
    outside = note['url'].startswith('https://')
    source = ('知乎 · GMAI 团队成果' if lang == 'zh' else 'Zhihu · GMAI · Chinese') if outside else (
        ('交互专题' if lang == 'zh' else 'Interactive guide') if note['url'] in (GUIDE, SAGE)
        else ('研究随笔' if lang == 'zh' else 'Essay'))
    link = note['url'] if outside else url(lang, note['url'])
    attr = ' target="_blank" rel="noreferrer" hreflang="zh-CN"' if outside else ''
    return f"""<article class="writing-item">
          <a href="{escape(link)}"{attr}>
            <div class="writing-meta">
              <time datetime="{note['published'][:10]}">{stamp(note['published'], lang)}</time>
              <span>{source}</span>
            </div>
            <div>
              <h3>{escape(note[lang]['title'])}</h3>
              <p>{escape(note[lang]['summary'])}</p>
            </div>
            <span class="arrow" aria-hidden="true">{'↗' if outside else '→'}</span>
          </a>
        </article>"""


def home(lang):
    zh = lang == 'zh'
    work = '\n        '.join(project(p, lang) for p in PAPERS
                             if p.get('featured') and not p['featured'].get('hidden'))
    articles = '\n        '.join(writing(n, lang) for n in WRITING[:2])
    sections = f"""<section class="home-section" aria-labelledby="work-title">
        <header class="section-heading">
          <h2 id="work-title">{'代表工作' if zh else 'Selected work'}</h2>
          <a href="{url(lang, 'publications')}">{'全部论文' if zh else 'All publications'} <span aria-hidden="true">→</span></a>
        </header>
        <div class="work-grid">
        {work}
        </div>
      </section>
      <section class="home-section" aria-labelledby="latest-writing-title">
        <header class="section-heading">
          <h2 id="latest-writing-title">{'最新文章' if zh else 'Latest writing'}</h2>
          <a href="{url(lang, 'blog')}">{'全部文章' if zh else 'All writing'} <span aria-hidden="true">→</span></a>
        </header>
        <div class="writing-list">
        {articles}
        </div>
      </section>"""
    return template(f'home.{lang}.html', sections=sections)


def listing(page, lang, title, intro):
    zh = lang == 'zh'
    if page == 'blog':
        rows = '\n        '.join(writing(n, lang) for n in WRITING)
        body = f'<div id="writing-title" class="writing-list">{rows}</div>'
        # The list has no year headings, so the entries follow the page title.
        body = body.replace('<h3>', '<h2>').replace('</h3>', '</h2>')
    else:
        entries, renderer, prefix = (PAPERS, publication, 'year') if page == 'publications' else (TALKS, talk, 'talk-year')
        groups = []
        for year, entries_for_year in groupby(entries, key=lambda row: row['year']):
            rows = '\n        '.join(renderer(entry, lang) for entry in entries_for_year)
            groups.append(f"""<section class="year-group" aria-labelledby="{prefix}-{year}">
        <h2 id="{prefix}-{year}">{year}</h2>
        <div>{rows}</div>
      </section>""")
        body = '\n      '.join(groups)
    action = ''
    if page == 'publications':
        label = '在谷歌学术查看完整列表' if zh else 'Full list on Google Scholar'
        action = f'<a class="more" href="https://scholar.google.com/citations?user=BshL3fUAAAAJ&amp;hl={LOCALES[lang]}" target="_blank" rel="noreferrer">{label} <span aria-hidden="true">↗</span></a>'
    if page == 'blog':
        action = f'<a class="more" href="/{lang}/feed.xml">{"订阅文章" if zh else "Subscribe"} <span>RSS</span></a>'
    return f"""<main id="main" class="site-shell page-main">
      <header class="page-header">
        <h1 id="{page}-title">{title}</h1>
        <p>{intro}</p>
        {action}
      </header>
      {body}
    </main>"""


def essay(page, lang):
    zh = lang == 'zh'
    note = NOTES[page]
    evidence = page == EVIDENCE
    if evidence:
        cover, kind = 'medical-ai-second-half-cover', 'jpg'
        alt = '医学 AI 从权重中心走向证据中心' if zh else 'Medical AI moves from model weights to an evidence system.'
        caption = '封面由 AI 辅助生成，信息图为作者绘制。' if zh else 'AI-assisted cover. The diagrams below adapt the author’s original figures.'
        deck = ('上半场把医学模式压进权重；下半场让患者事实、外部证据、适用性判断与真实结局进入同一条可复核链。' if zh else
                'In the first half, we encoded medical patterns in model weights. In the second, we need to show how the facts of a case, the evidence and its relevance to a patient lead to a decision we can check against outcomes.')
    else:
        cover, kind = 'medical-segmentation-interface', 'png'
        alt = '医学图像分割作为临床行动闭环中的中间接口' if zh else 'A CT scan, a segmented liver and a sequence of clinical decisions.'
        caption = ('分割提供空间信息，但临床系统最终要回答的是诊断、风险、治疗与随访中的行动问题。' if zh else
                   'Segmentation supplies spatial information. A clinical system also needs to help decide how to diagnose, assess risk, treat and follow up.')
        deck = note[lang]['summary']
    body = (CONTENT / 'essays' / f'{page}.{lang}.html').read_text(encoding='utf-8')
    label = '参考来源' if zh else 'Reference'
    body = re.sub(r'\{\{ref-(\d+)\}\}', rf'<a class="citation" href="#ref-\1" aria-label="{label} \1">[\1]</a>', body)
    toc = '\n            '.join(f'<li><a href="#{anchor}">{re.sub("^[一二三四五六七八九十]+、", "", heading)}</a></li>'
                              for anchor, heading in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body))
    minutes = 10 if evidence else 6
    reading_time = f'约 {minutes} 分钟' if zh else f'{minutes} min read'
    return f"""<main id="main" class="article-main">
      <article>
        <header class="article-header">
          <a class="back" href="{url(lang, 'blog')}"><span aria-hidden="true">←</span> {'文章' if zh else 'Writing'}</a>
          <h1>{escape(note[lang]['title'])}</h1>
          <p class="article-deck">{deck}</p>
          <p class="byline">{NAME[lang]} · <time datetime="{note['published'][:10]}">{stamp(note['published'], lang)}</time> · {reading_time}</p>
        </header>
        <figure class="article-hero">
          <picture>
            <source srcset="/assets/{cover}.webp" type="image/webp">
            <img src="/assets/{cover}.{kind}" alt="{escape(alt)}" width="1672" height="941" fetchpriority="high">
          </picture>
          <figcaption>{caption}</figcaption>
        </figure>
        <details class="article-toc" open>
          <summary>{'目录' if zh else 'Contents'}</summary>
          <ol>
            {toc}
          </ol>
        </details>
        <div class="article-body">
          {body}
        </div>
        <p class="article-end"><a class="back" href="{url(lang, 'blog')}"><span aria-hidden="true">←</span> {'返回文章列表' if zh else 'All writing'}</a></p>
      </article>
    </main>"""


def metadata(page, lang, title, description):
    if page == '404':
        return '<meta name="robots" content="noindex">'
    zh = lang == 'zh'
    link = BASE + url(lang, page)
    article = NOTES.get(page)
    kind = 'article' if article else 'profile' if not page else 'website'
    image = BASE + '/assets/' + {GUIDE: 'medical-breakthroughs', EVIDENCE: 'medical-ai-second-half',
                                 SEGMENTATION: 'medical-segmentation-interface'}.get(page, 'ziyan-huang') + '-og.jpg'
    width, height = 1200, 630
    if not article:
        image, width, height = BASE + '/photo.jpg', 1280, 1280
    if page == SAGE:
        image, width, height = BASE + '/sage-med-harness/assets/art/hero-editorial.jpg', 1344, 756
    attrs = [
        f'<link rel="canonical" href="{link}">',
        *[f'<link rel="alternate" hreflang="{code}" href="{BASE + url(loc, page)}">' for loc, code in LOCALES.items()],
        f'<link rel="alternate" hreflang="x-default" href="{BASE}/{page}">',
        f'<meta property="og:locale" content="{"zh_CN" if zh else "en_US"}">',
        f'<meta property="og:locale:alternate" content="{"en_US" if zh else "zh_CN"}">',
        f'<meta property="og:type" content="{kind}">',
        f'<meta property="og:site_name" content="{NAME[lang]}">',
        f'<meta property="og:url" content="{link}">',
        f'<meta property="og:image:width" content="{width}">',
        f'<meta property="og:image:height" content="{height}">',
        f'<meta name="twitter:card" content="{"summary_large_image" if article else "summary"}">',
    ]
    for prefix, key in [('og', 'property'), ('twitter', 'name')]:
        for field, value in [('title', title), ('description', description), ('image', image), ('image:alt', title)]:
            attrs.append(f'<meta {key}="{prefix}:{field}" content="{escape(value)}">')
    author = {'@type': 'Person', 'name': NAME[lang], 'alternateName': NAME['en' if zh else 'zh'],
              'url': BASE + url(lang)}
    schema = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': title,
              'url': link, 'inLanguage': LOCALES[lang], 'description': description}
    if not page:
        author.update({
            'image': BASE + '/assets/photo-480.webp',
            'jobTitle': '研究人员' if zh else 'Researcher', 'email': 'mailto:huangziyan@pjlab.org.cn',
            'worksFor': {'@type': 'Organization', 'name': '上海人工智能实验室' if zh else 'Shanghai AI Laboratory',
                         'url': 'https://www.shlab.org.cn/'},
            'alumniOf': [{'@type': 'CollegeOrUniversity', 'name': '上海交通大学' if zh else 'Shanghai Jiao Tong University', 'url': 'https://www.sjtu.edu.cn/'},
                         {'@type': 'CollegeOrUniversity', 'name': '西安交通大学' if zh else "Xi'an Jiaotong University", 'url': 'https://www.xjtu.edu.cn/'}],
            'knowsAbout': (['医学智能体', '循证医学', '医学发现'] if zh else
                           ['Medical AI agents', 'Evidence-based medicine', 'Medical discovery']),
            'sameAs': ['https://scholar.google.com/citations?user=BshL3fUAAAAJ&hl=en', 'https://github.com/Ziyan-Huang',
                       'https://www.xiaohongshu.com/user/profile/6337d777000000001901c2d0', 'https://www.zhihu.com/people/huang-zi-yan-65-52', 'https://uni-medical.github.io/gmai-web/team/ziyan-huang/']
        })
        schema.update({'@type': 'ProfilePage', 'mainEntity': author})
    if article:
        attrs.extend([f'<meta property="article:published_time" content="{article["published"]}">',
                      f'<meta property="article:modified_time" content="{article["updated"]}">',
                      f'<meta property="article:author" content="{author["url"]}">'])
        schema.update({'@type': 'Article' if page == GUIDE else 'BlogPosting', 'headline': article[lang]['title'],
                       'author': author, 'datePublished': article['published'], 'dateModified': article['updated'],
                       'mainEntityOfPage': link, 'image': image})
    attrs.append('<script type="application/ld+json">' + json.dumps(schema, ensure_ascii=False).replace('<', r'\u003c') + '</script>')
    return '\n    '.join(attrs)


def page_html(page, lang, version):
    zh = lang == 'zh'
    name = NAME[lang]
    def tr(english, chinese):
        return chinese if zh else english

    if not page:
        title = name + tr(' | Medical AI Researcher', ' | 医学 AI 研究者')
        description = tr('Ziyan Huang is a researcher on the General Medical AI team at Shanghai AI Laboratory.',
                         '黄子炎，上海人工智能实验室通用医学 AI（GMAI）研究组成员。')
        content = home(lang)
    elif page in NAV:
        intro = {
            'publications': ('Selected work on medical AI agents, medical imaging, multimodal models and evaluation.',
                             '这里收录我参与的部分研究，涵盖医学智能体、医学影像、多模态模型与评测。'),
            'blog': ('Essays on medical AI, interactive guides and notes on research I’ve worked on.',
                     '我对医学 AI 的思考、交互专题，以及对参与研究的解读。'),
            'talks': ('Invited talks on adaptive methods, model scaling and transfer learning for medical image segmentation.',
                      '我受邀分享的研究，主题包括医学图像分割的自适应方法、模型扩展与迁移学习。'),
        }
        title = tr(*NAV[page]) + ' | ' + name
        description = tr(*intro[page])
        content = listing(page, lang, tr(*NAV[page]), description)
    elif page in NOTES:
        title = NOTES[page][lang]['title'] + ' | ' + name
        description = NOTES[page][lang]['summary']
        if page == GUIDE:
            content = render_guide(lang, version)
        elif page == SAGE:
            content = render_sage(lang, NOTES[page][lang]['title'], version)
        else:
            content = essay(page, lang)
    else:
        heading = tr('Page not found', '找不到这个页面')
        title = heading + ' | ' + name
        description = tr('The page may have moved, or the address may be incomplete.', '页面可能已移动，或链接地址不完整。')
        content = f"""<main id="main" class="site-shell page-main">
      <header class="page-header">
        <p class="kicker">404</p><h1>{heading}</h1>
        <p>{description}</p>
        <nav class="item-links" aria-label="{tr('Return links', '返回站内页面')}">
          <a href="{url(lang)}">{tr('Return home', '返回首页')}</a>
          <a href="{url(lang, 'blog')}">{tr('Browse writing', '浏览文章')}</a>
        </nav>
      </header>
    </main>"""

    current = ' aria-current="page"'
    active = 'blog' if page in NOTES else page
    navigation = '\n          '.join(
        f'<a href="{url(lang, slug)}"{current if active == slug else ""}>{tr(*labels)}</a>'
        for slug, labels in NAV.items())
    switch = []
    for target, label, full in [('en', 'EN', 'English'), ('zh', '中文', '简体中文')]:
        attrs = f'lang="{LOCALES[target]}" aria-label="{full}"'
        switch.append(f'<span lang="{LOCALES[target]}" title="{full}" aria-current="true">{label}</span>' if target == lang else
                      f'<a {attrs} hreflang="{LOCALES[target]}" href="{url(target, page)}">{label}</a>')
    extra = f'<link rel="stylesheet" href="/guide.css?v={version}">' if page == GUIDE else ''
    if page == SAGE:
        extra = f'<link rel="stylesheet" href="/{SAGE}styles.css?v={version}">\n    <noscript><style>.needs-js {{display:none}}</style></noscript>'
    return template('page.html', language=LOCALES[lang], page=page or 'home', title=escape(title),
                    description=escape(description), metadata=metadata(page, lang, title, description),
                    feed_title=tr('Ziyan Huang’s Notes', '黄子炎的研究随笔'), feed=url(lang, 'feed.xml'),
                    version=version, class_name={GUIDE: 'guide-page', SAGE: 'sage-page'}.get(page, 'site-page'),
                    extra_head=extra, main='read' if page == GUIDE else 'main',
                    skip=tr('Skip to content', '跳到正文'), home=url(lang),
                    go_home=name + tr(' · Home', ' · 首页'), current_home='' if page else current,
                    name=name, menu=tr('Primary navigation', '主导航'), navigation=navigation,
                    language_label=tr('Language', '语言'), switch='\n          '.join(switch),
                    content=content, footer=tr('Footer links', '页脚链接'), scholar_lang=LOCALES[lang],
                    scholar=tr('Scholar', '谷歌学术'), email=tr('Email', '邮箱'))



def atom(lang, legacy=False):
    zh = lang == 'zh'
    base = BASE + ('/' if legacy else url(lang))
    title = '黄子炎的研究随笔' if zh else 'Ziyan Huang’s Notes'
    subtitle = '关于医学 AI、智能体与多模态系统的个人思考和研究解读。' if zh else 'Research notes on medical AI, agents and multimodal systems.'
    entries = []
    for n in WRITING:
        external_post = n['url'].startswith('https://')
        href = n['url'] if external_post else base + n['url']
        item_id = n['id'] if legacy or external_post else href
        summary = n[lang]['summary']
        if external_post and not zh:
            summary += ' (In Chinese on Zhihu.)'
        entry_lang = 'zh-CN' if external_post else LOCALES[lang]
        entries.append(f"""  <entry>
    <title>{escape(n[lang]['title'])}</title>
    <link href="{escape(href)}" hreflang="{entry_lang}" />
    <id>{escape(item_id)}</id>
    <published>{n['published']}</published>
    <updated>{n['updated']}</updated>
    <summary>{escape(summary)}</summary>
  </entry>""")
    return f"""<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="{LOCALES[lang]}">
  <title>{title}</title>
  <subtitle>{subtitle}</subtitle>
  <link href="{base}feed.xml" rel="self" type="application/atom+xml" />
  <link href="{base}blog" rel="alternate" type="text/html" />
  <id>{base}</id>
  <updated>{max(n['updated'] for n in WRITING)}</updated>
  <author><name>{NAME[lang]}</name><uri>{base}</uri></author>
""" + '\n'.join(entries) + '\n</feed>'


def sitemap():
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for page in ORIGINAL:
        if page == '404':
            continue
        alternates = [f'    <xhtml:link rel="alternate" hreflang="{code}" href="{BASE + url(loc, page)}" />'
                      for loc, code in LOCALES.items()]
        alternates.append(f'    <xhtml:link rel="alternate" hreflang="x-default" href="{BASE}/{page}" />')
        updated = LAST_MODIFIED.get(page, '2026-12-18')
        for loc in LOCALES:
            lines.extend(['  <url>', f'    <loc>{BASE + url(loc, page)}</loc>',
                          f'    <lastmod>{updated}</lastmod>', *alternates, '  </url>'])
    return '\n'.join(lines + ['</urlset>'])


def build():
    OUT.mkdir(exist_ok=True)
    shutil.copytree(ROOT / 'assets', OUT / 'assets', dirs_exist_ok=True)
    shutil.copytree(ROOT / SAGE / 'assets', OUT / SAGE / 'assets', dirs_exist_ok=True)
    for filename in (SAGE + 'app.js', SAGE + 'styles.css', *STATIC):
        shutil.copyfile(ROOT / filename, OUT / filename)
    for filename, dest in GUIDE_ASSETS.items():
        shutil.copyfile(CONTENT / 'guide' / filename, OUT / dest)
    digest = hashlib.sha256()
    for file in sorted([*OUT.rglob('*.css'), *OUT.rglob('*.js')]):
        digest.update(file.read_bytes())
    version = digest.hexdigest()[:10]
    for lang in LOCALES:
        for page, original in ORIGINAL.items():
            html = page_html(page, lang, version)
            filename = (page + 'index' if not page or page.endswith('/') else page) + '.html'
            output(f'{lang}/{filename}', html)
            if original == lang:
                output(filename, html)
        output(f'{lang}/feed.xml', atom(lang))
    error_en = (OUT / 'en/404.html').read_text(encoding='utf-8')
    error_zh = (OUT / 'zh/404.html').read_text(encoding='utf-8')
    body = error_zh.split('<body class="site-page">')[1].split('</body>')[0]
    fragment = json.dumps(body, ensure_ascii=False).replace('<', r'\u003c')
    alternate = f'<script type="application/json" id="zh-404" data-title="找不到这个页面 | 黄子炎">{fragment}</script>'
    output('404.html', error_en.replace('</body>', alternate + '</body>'))
    output('feed.xml', atom('zh', legacy=True))
    output('sitemap.xml', sitemap())
    print(f'Built {len(ORIGINAL)} pages in {len(LOCALES)} languages, original URLs and feeds in {OUT.name}/')


if __name__ == '__main__':
    build()
