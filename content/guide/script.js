(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const tr = (english, chinese) => (en ? english : chinese);
  const quantity = (n, unit = '项', one = 'entry', many = 'entries') =>
    en ? n + ' ' + (n === 1 ? one : many) : n + ' ' + unit;
  const year = (n) => (en ? String(n) : n + ' 年');
  const bookText = (on) => (on ? tr('Remove bookmark', '取消收藏') : tr('Save', '加入收藏'));
  const originalTitle = document.title;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const byId = (id) => document.getElementById(id);
  const data = JSON.parse(byId('recordData').textContent);
  const { records: all, refs, fields, axes, weights, options } = data;
  const aliases = JSON.parse(byId('searchData').textContent);
  const byNum = new Map(all.map((x) => [x.i, x]));
  const find = (id) => byNum.get(+id);
  const main = data.order.map(find);
  const isIn = (x) => x.ranks && x.ranks[0] <= 100;
  const isShared = (x) => x.ranks && x.ranks.every((n) => n <= 100);
  const steady = (x) => x.grid === options.length;
  const safe = (x) => x.range && x.range[1] <= 100;
  const eligible = all.filter((x) => x.ranks);
  const tier = (x) => x.tier || '';
  const tiers = en
    ? {
        S: ['Reshaping medicine', '92 and above'],
        A: ['Opening new fields', '84–91'],
        B: ['Changing research and care', '78–83'],
        C: ['Significant advances', '76–77 on this list'],
      }
    : {
        S: ['重塑医学的突破', '92 分及以上'],
        A: ['开辟新方向', '84 至 91 分'],
        B: ['改变研究与诊疗', '78 至 83 分'],
        C: ['重要进展', '本榜 76 至 77 分'],
      };
  const menus = en
    ? {
        main: 'Top 100',
        honors: 'Awards',
        compare: 'Compare',
        pool: 'Candidates',
        method: 'Methods',
        saved: 'Saved',
      }
    : {
        main: '百项突破',
        honors: '获奖记录',
        compare: '换个标准',
        pool: '全部候选',
        method: '如何评选',
        saved: '我的收藏',
      };
  const { prizes, categories, scopes } = data;
  const honors = (x) => (x.prizes || []).map((i) => prizes[i]);
  const hasHonor = (x, k) =>
    !k || (k === 'any' ? !!x.prizes : k === 'none' ? !x.prizes : honors(x).some((p) => p.cat === k));
  const namesEn = {
    nd: 'Nobel Prize',
    nf: 'Nobel · Foundations',
    l: 'Lasker',
    b: 'Breakthrough Prize',
    s: 'Science · Breakthrough',
    r: 'Science · Runner-up',
    g: 'Gairdner',
    f: 'Future Science',
    w: 'Shaw',
    t: 'Tang',
    m: 'Nature Methods',
  };
  const namesZh = {
    nd: '诺贝尔奖',
    nf: '诺奖奠基',
    l: '拉斯克奖',
    b: '生命科学突破奖',
    s: 'Science 年度突破',
    r: 'Science 年度入围',
    g: '盖尔德纳奖',
    f: '未来科学大奖',
    w: '邵逸夫奖',
    t: '唐奖',
    m: 'Nature Methods 年度方法',
  };
  const shortNames = en ? namesEn : namesZh;
  const filters = {
    all: [tr('All candidates', '全部候选'), () => true],
    ranked: [tr('Ranked', '独立参评'), (x) => !!x.ranks],
    missing: [tr('Below the cutoff', '未入选主榜'), (x) => x.ranks && !isIn(x)],
    common: [tr('On all three lists', '三套标准都入选'), isShared],
    tie: [tr('Tied at the cutoff', '入选线同分项'), (x) => x.scores?.[0] === 76],
    recent: [tr('Past three years', '近三年的候选'), (x) => x.y >= 2024],
    merged: [tr('Grouped entries', '合并讨论'), (x) => !!x.m],
    watch: [tr('Watchlist', '继续观察'), (x) => !x.m && !x.ranks],
    grid: [tr('Stable across weights', '换权重都入选'), steady],
    robust: [tr('Stable after a rating change', '改一项评分仍入选'), safe],
    strict: [tr('Strictest test', '最严检验仍入选'), (x) => x.stress?.[0] <= 100],
    swing: [tr('Could move up', '改分可能入选'), (x) => x.range?.[0] <= 100 && !isIn(x)],
  };
  const descriptions = en
    ? {
        all: 'Each entry lists a representative paper and the reasons behind its status. The 409 ranked advances come first, followed by the watchlist and grouped records.',
        ranked:
          'Each advance has a distinct, testable claim and an evidence rating of at least 3. Applying the main weights reproduces this order.',
        missing:
          'These entries qualified for ranking but fell outside the main top 100. Some rank highly under different priorities.',
        common:
          'These advances made the top 100 under all three approaches, whether balancing research and care, prioritizing patients or emphasizing science.',
        tie: 'These entries share 76 points and ranks 98 through 110. The first three made the list under the tie rule. Numbers 100 and 101 even share the same five ratings. Read them together.',
        recent:
          'These records have milestone years between 2024 and 2026. Recent advances have less time to accumulate long-term evidence. Many earlier discoveries on the main list also have recent follow-up.',
        merged:
          'Later trials and variants of a technology share an entry when they address the same purpose through the same mechanism. Open a grouped entry to find the main one.',
        watch:
          'Evidence remains below level 3, often because of small samples, individual cases or uncertainty about key outcomes. These records are kept for future review without a rank.',
        grid: 'These entries stayed in the top 100 under all 46 combinations near the main weights. Only the weights changed. The original ratings stayed the same.',
        robust:
          'These entries stayed in the main list after any one of their five ratings rose or fell one level, with other entries held fixed.',
        strict:
          'Each entry lost one level on a single dimension at a time, came last in every tie and faced 48 sets of weights. It made the top 100 every time. This is particularly demanding for discoveries with no direct patient outcomes.',
        swing:
          'These entries missed the main list but could enter it with a one-level increase in one rating. Open an entry to see which dimensions could change selection.',
      }
    : {
        all: '每项都能查到代表论文和入选、落选或合并的理由。列表先显示 409 项独立参评的成果，再列出仍在观察和合并讨论的记录。',
        ranked: '每项都有可单独检验的主张，证据至少达到 3 级。按主榜权重重新计算可得到相同次序。',
        missing: '这些成果具备参评条件，按本次标准排在第 100 名以后。换个角度，其中一些会排在前列。',
        common: '不论兼顾科学与临床、优先看患者获益，还是优先看科学突破，这些成果都进入了前 100。',
        tie: '这些项目都得到 76 分，名次从 98 到 110。按统一的同分规则取前三项。第 100 和 101 项连五个分项都相同，不妨把这一组放在一起看。',
        recent:
          '以 2024 至 2026 年为关键年的记录。新成果积累长期证据的时间更短。本期主榜里还收录了不少有近期随访的较早发现。',
        merged:
          '若同一机制和用途已有一项代表记录，后续试验或技术变体放在一起讨论。点进合并条目可以回到相关主项。',
        watch: '证据尚未达到 3 级，常见原因是仅有个案、小样本或关键结局仍不确定。保留资料，暂不排序。',
        grid: '在主榜附近的 46 种权重下都进入前 100。改变的是各项比重，最初的等级判断保持不变。',
        robust: '主榜的五项等级中，任选一个上调或下调一级，其他条目保持原评分，这些成果仍能入选。',
        strict:
          '把这项成果的一项评分降低一级，同分时把它放在最后，再轮流试过 48 组权重。这里列出的成果在所有这些情形下都能入选。此检验对没有直接患者结局的基础发现特别严苛。',
        swing:
          '这些候选原本未入选。只要把其中一项评分提高一级，就有机会进入主榜。每项的评分说明里列出了会改变入选结果的维度。',
      };
  const escapeMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => escapeMap[c]);
  const icon = (s) => `<svg class="ic" aria-hidden="true"><use href="#i-${s}"/></svg>`;
  const padded = (n) => String(n).padStart(2, '0');
  const pmURL = (id) => refs[id].url || `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
  const external = (u, label, cls = '', tip = '') =>
    `<a target="_blank" rel="noopener noreferrer" class="${cls}" href="${h(u)}"${tip ? ' title="' + h(tip) + '"' : ''}>${label}</a>`;
  const change = (dest, scope, text) =>
    `<button type="button" class="txt" data-goto="${dest}" data-scope="${scope}">${text}</button>`;
  const norm = (s) =>
    String(s || '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\u200b\s-–—/、:，。·._()：]/g, '');
  const synonyms = [
    ['癌症 肿瘤 癌 抗癌 恶性肿瘤 cancer oncology', 'B', [14, 112, 199, 200, 365]],
    [
      '中风 脑卒中 卒中 stroke',
      null,
      [39, 40, 43, 48, 151, 152, 157, 158, 165, 185, 271, 321, 374, 375, 376, 380],
    ],
    ['心血管 心血管病', 'C', [52, 53, 67, 305]],
    ['心肌梗死 心梗 冠心病', null, [37, 38, 41, 42, 149, 150, 153, 164, 183, 253, 254, 381, 388, 427]],
    ['高血压 降压 血压控制 hypertension', null, [39, 40, 54, 154, 155, 156, 264, 356]],
    ['心力衰竭 心衰', null, [46, 47, 53, 147, 148, 159, 161, 266, 379]],
    [
      '艾滋 HIV 艾滋病 AIDS HIV感染',
      null,
      [1, 2, 3, 4, 104, 265, 267, 280, 284, 285, 292, 345, 346, 347, 348, 383, 413, 439],
    ],
    ['乙肝 乙型肝炎 HBV', null, [5, 112, 113]],
    ['丙肝 丙型肝炎 HCV', null, [6, 182, 352]],
    ['基因疗法 基因治疗 基因替代', null, [78, 86, 88, 213, 214, 215, 216, 218]],
    ['新冠 疫情 COVID-19 COVID19 COVID', null, [17, 18, 121, 122, 124, 273, 274, 428]],
    ['基因剪刀 CRISPR 基因编辑', null, [88, 216, 317]],
    ['脑梗 脑梗死 缺血性卒中', null, [48, 151, 152, 321, 374, 375]],
    [
      '防疫 免疫接种 预防接种 vaccination immunization vaccines',
      null,
      [
        11, 12, 13, 14, 15, 16, 17, 20, 107, 108, 109, 110, 111, 112, 114, 120, 122, 127, 137, 270, 273, 281,
        282, 291, 363, 393, 406,
      ],
    ],
    ['眼科 视力', null, [76, 77, 78, 134, 251, 257, 268, 269, 307, 419, 437]],
    ['阿兹海默 阿尔茨海默 痴呆 老年痴呆', null, [71, 72, 399]],
    [
      '精神健康 心理 精神科 心理健康',
      null,
      [74, 75, 175, 176, 227, 301, 302, 303, 323, 370, 371, 372, 411, 412, 433],
    ],
    ['减肥 减重 肥胖 obesity', null, [51, 52, 167, 168]],
    ['人工智能 AI 机器学习', null, [79, 100, 204, 251, 272]],
    ['戒烟 控烟 烟草', null, [56, 174, 325]],
    ['SMA 脊髓性肌萎缩症', null, [86, 319, 395]],
    ['CAR-T CART', null, [29, 384]],
    ['抗体药物偶联物 ADC 抗体偶联药物', null, [30]],
    ['免疫治疗 免疫疗法 immunotherapy', null, [23, 28, 29, 83, 199, 197, 198, 200, 310, 313, 384, 391]],
    ['结核病 肺结核 抗结核 结核 TB tuberculosis', null, [7, 8, 119, 129, 270, 293, 346, 355, 394, 431, 438]],
    ['NIPT 无创DNA 无创产前检测', null, [58]],
    ['TAVR TAVI 主动脉瓣置换', null, [45]],
    ['GLP1 司美格鲁肽', null, [52]],
  ];
  const exactTopic = new Map();
  for (const [keys, g, ids] of synonyms) {
    const matches = new Set([...ids, ...all.filter((x) => x.g === g).map((x) => x.i)]);
    for (const v of keys.split(' ')) exactTopic.set(norm(v), matches);
  }
  // Include both languages in each index, while keeping exported records monolingual.
  const otherAward = new Map(prizes.map((p, i) => [p, aliases.awards[i]]));
  const index = new Map(
    all.map((x) => {
      const words = [
        x.t,
        x.y,
        x.key,
        x.alt,
        aliases.items[x.i],
        x.digest,
        x.reason,
        x.why,
        x.proof,
        x.ev,
        x.kind,
        x.limit,
        x.cap,
        ...honors(x).flatMap((p) => [
          p.name,
          p.recipient,
          p.note,
          categories[p.cat],
          namesEn[p.cat],
          namesZh[p.cat],
          otherAward.get(p),
        ]),
      ];
      const mts = x.refs.flatMap((id) => {
        const p = refs[id];
        return [id, p.title, p.doi, p.org, aliases.orgs[id], p.journal, ...(p.authors || [])];
      });
      const parts = words.concat(mts).filter(Boolean);
      const tokens = new Set(
        words
          .concat(x.refs.map((k) => refs[k].title))
          .join(' ')
          .normalize('NFKC')
          .toLowerCase()
          .split(/[^a-z0-9]+/)
      );
      return [x.i, [parts.map(norm).join('|'), tokens]];
    })
  );
  const match = (x, query) => {
    if (!query.trim()) return true;
    const [txt, latin] = index.get(x.i);
    return query
      .trim()
      .split(/\s+/)
      .every((word) => {
        let q = norm(word);
        if (!q) return true;
        if (/^\d{4}$/.test(q))
          return (
            q === String(x.y) ||
            honors(x).some((p) => q === String(p.year)) ||
            x.refs.some((k) => String(refs[k].year) === q)
          );
        if (['诺奖', '诺贝尔奖', 'nobel'].includes(q)) return hasHonor(x, 'nd') || hasHonor(x, 'nf');
        if (q === '诺贝尔医学奖') return honors(x).some((p) => p.type === 'NM');
        if (['science年度突破', '年度突破', 'science年度首选'].includes(q)) return hasHonor(x, 's');
        if (q === '拉斯克奖' || q === 'lasker') return hasHonor(x, 'l');
        if (q === norm(fields[x.g]) || q === norm(aliases.fields[x.g])) return true;
        if (exactTopic.has(q) && exactTopic.get(q).has(x.i)) return true;
        if (['ai', 'sma', 'cart', '肿瘤'].includes(q)) return false;
        if (/^[a-z]{1,4}$/.test(q)) return latin.has(q);
        return txt.includes(q);
      });
  };

  const EMPTY = {
    page: 'main',
    scope: 'all',
    standard: 2,
    diff: 'all',
    grade: '',
    field: '',
    year: 0,
    award: '',
    awscope: 'main',
    q: '',
    sort: 'rank',
    focus: 0,
  };
  let s = { ...EMPTY };
  const storage = 'med30-bookmarks-20261217';
  let saved = new Set(),
    volatile = false;
  try {
    saved = new Set(JSON.parse(localStorage.getItem(storage) || '[]').filter((id) => find(id)));
  } catch {
    volatile = true;
  }
  let noteTimer = 0;
  const toast = (msg) => {
    const pop = $('#toast');
    pop.textContent = msg;
    pop.hidden = false;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => (pop.hidden = true), 2400);
  };
  function saveRefresh() {
    $('#howMany').textContent = saved.size;
    $('#saveNav').setAttribute('aria-label', tr('View saved entries', '查看收藏') + ' · ' + saved.size);
    for (const b of $$('[data-save]')) {
      const id = +b.dataset.save,
        yes = saved.has(id);
      b.setAttribute('aria-pressed', yes);
      b.setAttribute('aria-label', bookText(yes) + ' ' + find(id).t);
      b.title = bookText(yes);
    }
  }
  function toggleSave(id) {
    const on = !saved.has(id);
    if (on) saved.add(id);
    else saved.delete(id);
    try {
      localStorage.setItem(storage, JSON.stringify([...saved]));
    } catch {
      volatile = true;
    }
    if (s.page === 'saved' && !on) {
      paintIntro();
      draw('keep');
    }
    saveRefresh();
    toast(
      (on ? tr('Saved', '已收藏') : tr('Bookmark removed', '已取消收藏')) +
        (volatile ? tr(' · This session only', ' · 本次打开期间有效') : '')
    );
  }
  const weightOf = (n) => (n < 3 ? weights[n] : options[n - 3]);
  const chosen = () => (s.page === 'compare' ? s.standard : 0);
  const gradeOf = (a, w) => a.reduce((v, g, j) => v + g * w[j], 0) / 5;
  const stdNames = en ? ['Main', 'Patient-first', 'Science-first'] : ['主榜', '患者优先', '科学优先'];
  const points = (x, n) => (n === 1 ? [x.h, x.clinicalR, x.a[2], x.a[3], x.clinicalE] : x.a);
  function ranker(w, n) {
    const arr = new Map(eligible.map((x) => [x.i, points(x, n)]));
    const vals = new Map(eligible.map((x) => [x.i, gradeOf(arr.get(x.i), w)]));
    const cmp = (a, b) => {
      const u = arr.get(a.i),
        v = arr.get(b.i);
      return (
        vals.get(b.i) - vals.get(a.i) ||
        v[2] - u[2] ||
        v[3] - u[3] ||
        v[4] - u[4] ||
        v[0] - u[0] ||
        v[1] - u[1] ||
        a.y - b.y ||
        a.rep - b.rep
      );
    };
    const order = eligible.slice().sort(cmp);
    const ranks = new Map(order.map((x, n) => [x.i, n + 1]));
    const span = new Map();
    order.forEach((x, n) => {
      const grade = vals.get(x.i);
      if (!span.has(grade)) span.set(grade, [n + 1, n + 1]);
      else span.get(grade)[1] = n + 1;
    });
    return { order, ranks, vals, span, kept: order.slice(0, 100).filter(isIn).length };
  }
  const rankings = weights.concat(options).map(ranker);
  const position = (x, n = chosen()) => rankings[n].ranks.get(x.i);
  const value = (x, n = chosen()) => rankings[n].vals.get(x.i);
  const standardLabel = (n) => stdNames[n] || tr('Set ', '组合 ') + padded(n - 2);
  const count = (arr, f) => arr.reduce((v, x) => v + (f(x) ? 1 : 0), 0);
  const counts = Object.fromEntries(Object.entries(filters).map(([k, [t, f]]) => [k, count(all, f)]));
  function setChart() {
    const years = Array.from({ length: 30 }, (_, n) => 1997 + n);
    $('#pickYear').innerHTML =
      choose(0, 0, tr('All years', '全部年份')) +
      years
        .map((y) => {
          const n = count(main, (x) => x.y === y);
          const pool = count(all, (x) => x.y === y);
          const text = en
            ? n
              ? n + ' selected'
              : 'None selected · ' + quantity(pool, '', 'candidate', 'candidates')
            : n
              ? n + ' 项入选'
              : '无独立入选 · 看 ' + pool + ' 个候选';
          return choose(y, 0, year(y) + ' · ' + text);
        })
        .join('');
    const cols = years.map((y) => {
      const xs = main.filter((x) => x.y === y),
        a = xs.filter((x) => tier(x) === 'S').length;
      const summary =
        year(y) + ' · ' + quantity(xs.length) + (a ? tr(` (${a} in S)`, `（含 S 档 ${a} 项）`) : '');
      const action = xs.length
        ? tr('Show selected entries', '查看该年入选项')
        : tr('Show all candidates', '查看该年全部候选');
      return `<button type="button" data-year="${y}" aria-label="${summary} · ${action}" data-label="${summary}" aria-pressed="false">${xs.map((x) => `<i class="dot grade${tier(x)}"></i>`).join('')}${xs.length ? '' : '<i class="none"></i>'}</button>`;
    });
    $('#years').innerHTML = cols.join('');
    $('#tickYears').innerHTML = [1997, 2002, 2007, 2012, 2017, 2022, 2026]
      .map((y) => `<span style="grid-column:${y - 1996}">${y}</span>`)
      .join('');
    const label = (el) =>
      ($('#chartCaption').textContent =
        el?.dataset.label || tr('One dot per entry · Color by tier', '每点 1 项 · 颜色对应分档'));
    for (const b of $$('#years button')) {
      b.onmouseenter = b.onfocus = () => label(b);
      b.onmouseleave = b.onblur = () => label(null);
    }
  }
  function paintIntro() {
    const target = $('#intro');
    const { page, scope, standard: k, diff } = s;
    $('#hero').hidden = page !== 'main';
    $('#listView').hidden = specialPage();
    $('#method').hidden = page !== 'method';
    target.hidden = ['method', 'main', 'honors'].includes(page);
    for (const a of $$('#head [data-go]')) {
      if (a.dataset.go === page) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    document.title = (page === 'main' ? '' : menus[page] + ' · ') + originalTitle;
    if (page === 'main' || page === 'method' || page === 'honors') {
      target.innerHTML = '';
      return;
    }
    if (page === 'pool') {
      const group = filters[scope][0];
      const link =
        scope === 'tie'
          ? ['ties', tr('How ties work', '分差说明')]
          : scope === 'all'
            ? ['pick', tr('Choosing candidates', '候选从哪里来')]
            : ['merged', 'watch'].includes(scope)
              ? ['pick', tr('Eligibility', '查看准入规则')]
              : ['stable', tr('How we tested the ranking', '了解评选与检验')];
      target.innerHTML = `<div class="miniLead"><h1>${group}<small>${quantity(counts[scope], '条')}</small></h1>
      <p>${descriptions[scope]} <button class="txt" data-section="${link[0]}">${link[1]} →</button></p></div>`;
      return;
    }
    if (page === 'saved') {
      const info = volatile
        ? tr(
            'Storage is restricted. Your saved entries will last only for this visit.',
            '当前浏览器限制存储，收藏只在本次打开期间有效。'
          )
        : tr(
            'Bookmarks are stored in this browser. Clearing site data removes them.',
            '收藏保存在此浏览器中。清除网站数据后，收藏也会丢失。'
          );
      target.innerHTML = `<div class="miniLead"><h1>${menus.saved}<small>${quantity(saved.size)}</small></h1><p>${tr('Use the bookmark beside any title to save or remove an entry. ', '点标题旁的书签可收藏或移除。')}${info}</p></div>`;
      return;
    }
    const w = weightOf(k),
      kept = rankings[k].kept;
    const cut = value(rankings[k].order[99], k),
      high = count(eligible, (x) => value(x, k) > cut),
      tied = count(eligible, (x) => value(x, k) === cut);
    const last100 =
      tied + high > 100
        ? tr(
            `${tied} entries tied at ${cut} points. The first ${100 - high} made the cut.`,
            `入选线为 ${cut} 分，${tied} 项同分，按规则取前 ${100 - high} 项。`
          )
        : tr(
            `The cutoff was ${cut} points. All entries with that score were selected.`,
            `入选线为 ${cut} 分，这一分数的 ${tied} 项全部入选。`
          );
    const priorities = en
      ? ['Research and care', 'Benefits to patients', 'New approaches']
      : ['科学与患者获益并重', '更看重诊疗收益', '更看重开创新方法'];
    const modes = [
      ['all', tr('All 100', '全部 100')],
      ['new', tr('Added ', '新入选 ') + (100 - kept)],
      ['drop', tr('Dropped ', '退出 ') + (100 - kept)],
    ];
    target.innerHTML = `<div class="comparison"><div class="compareHead"><h1>${tr('Who makes the cut?', '换个标准，谁会入选？')}</h1><button data-section="points" class="txt">${tr('Scoring', '评分方法')} ${icon('arrow')}</button></div>
  <p>${tr('The main list gives half the weight to changes in scientific thinking and their wider influence. Patient-first counts observed benefits in care for the first dimension. Science-first gives more weight to opening new paths in research or treatment.', '主榜给科学上的改变和后续影响一半权重。患者优先只按已观察到的诊疗收益给第一项打分。科学优先更看重有没有开辟新的研究或治疗方向。')}</p>
  <div class="choices" role="group" aria-label="${tr('Choose priorities', '切换评选标准')}">${stdNames.map((n, i) => `<button data-standard="${i}" aria-pressed="${k === i}"><strong>${n}</strong><span>${priorities[i]}</span><small>${i ? tr(`${rankings[i].kept} also on main list`, `与主榜重合 ${rankings[i].kept} 项`) : tr('Baseline', '作为比较基准')}</small></button>`).join('')}</div>
  <div class="wstrip"><div>${w.map((n, i) => `<span>${i === 0 && k === 1 ? tr('Patient benefit', '患者获益') : axes[i]} <b>${n}%</b></span>`).join('')}</div>
  <label class="gridSelect"><span>${k >= 3 ? standardLabel(k) : tr('Try other weights', '试试其他权重')}</span> ${icon('down')}<select id="gridChoice" aria-label="${tr('Choose among 46 combinations for impact, reach, paradigm shift, further influence and evidence', '在主榜附近的 46 组权重中选择，每组五个数值依次表示实际改变、应用范围、范式变化、后续影响和证据强度')}">
  <option value="-1" disabled ${k < 3 ? 'selected' : ''}>${tr('Impact / Reach / Shift / Influence / Evidence', '改变 / 应用 / 范式 / 影响 / 证据')}</option>
  ${options.map((v, i) => `<option value="${i + 3}" ${i + 3 === k ? 'selected' : ''}>${padded(i + 1)}　${v.join(' / ')}${v.every((m, h) => m === weights[0][h]) ? '　' + stdNames[0] : ''}</option>`).join('')}</select></label></div>
  <div class="changes">${kept === 100 ? `<b>${tr('Same selections as the main list', '与主榜入选名单一致')}</b>` : `<div class="miniSwitch" role="group" aria-label="${tr('Compare selections', '比较入选名单')}">${modes.map(([d, t]) => `<button aria-pressed="${d === diff}" data-diff="${d}">${t}</button>`).join('')}</div>`}
  ${change('pool', 'common', tr('40 on all three lists ', '查看三套标准都入选的 40 项 ') + icon('arrow'))}</div><p class="cutText">${last100} <button type="button" class="txt" data-section="ties">${tr('Tie rules', '同分规则')}</button></p></div>`;
  }
  function base() {
    const { page, scope, standard, diff } = s;
    if (page === 'main') return main;
    if (page === 'pool') return all.filter(filters[scope][1]);
    if (page === 'saved') return [...saved].map(find);
    if (page === 'compare') {
      const over = rankings[standard].order.slice(0, 100);
      return diff === 'drop'
        ? main.filter((x) => position(x) > 100)
        : diff === 'new'
          ? over.filter((x) => !isIn(x))
          : over;
    }
    return [];
  }
  const gradeName = (key) => (key ? tr('Tier ' + key, key + ' 档') : tr('All', '全部'));
  const arrow = icon('down');
  function choose(value, target, label) {
    return `<option value="${value}" ${String(target) === String(value) ? 'selected' : ''}>${h(label)}</option>`;
  }
  function selectMenu(id, aria, inside) {
    return `<label class="simpleSelect"><select id="${id}" aria-label="${aria}">${inside}</select>${arrow}</label>`;
  }
  function sideButton(key, v, t, num, active, cl = '') {
    return `<button data-${key}="${v}" class="lineOpt ${cl}" aria-pressed="${active === v}"><span>${t}</span>${num === '' ? '' : `<small>${num}</small>`}</button>`;
  }
  function filtersView(items) {
    const isMain = s.page === 'main',
      pool = s.page === 'pool';
    const gr = ['', 'S', 'A', 'B', 'C'];

    const withHon = items.filter((x) => hasHonor(x, s.award));
    const gradeNums = gr.map((k) => count(withHon, (x) => !k || k === tier(x)));
    const bank = withHon.filter((x) => !s.grade || tier(x) === s.grade);
    const fieldTab = Object.entries(fields)
      .map(([k, v]) => [k, v, count(bank, (x) => x.g === k)])
      .filter((a) => a[2] || a[0] === s.field);
    fieldTab.unshift(['', tr('All fields', '全部领域'), bank.length]);
    const optionsY = Array.from(new Set([...bank.map((x) => x.y), ...(s.year ? [s.year] : [])])).sort(
      (a, b) => b - a
    );
    const yearSelect = (id) =>
      selectMenu(
        id,
        tr('Filter by milestone year', '按关键年份筛选'),
        choose(0, s.year, id === 'smallYear' ? tr('Year', '年份') : tr('All years', '全部年份')) +
          optionsY.map((y) => choose(y, s.year, year(y))).join('')
      );
    let before = '';
    if (isMain)
      before = `<section><h2>${tr('Tiers ', '重要性分档 ')}<button type="button" data-section="points" aria-label="${tr('About tiers', '如何分档')}">${icon('help')}</button></h2>${gr.map((k, j) => sideButton('grade', k, k ? `<i class="letter">${k}</i>${tiers[k][0]}` : tr('All breakthroughs', '全部突破'), gradeNums[j], s.grade, k ? 'grade' + k : '')).join('')}</section>`;
    else if (pool)
      before = `<section><h2>${tr('Candidate sets', '候选范围')}<button type="button" data-section="pick" aria-label="${tr('About eligibility', '候选的选择范围')}">${icon('help')}</button></h2>${Object.keys(
        filters
      )
        .map((k) => sideButton('filter', k, filters[k][0], counts[k], s.scope))
        .join('')}</section>`;
    const showFocus = isMain || s.page === 'compare';
    $('#rail').innerHTML =
      before +
      `<section><h2>${tr('Recognition', '获奖与评选')}<button type="button" data-section="honors" aria-label="${tr('About awards', '如何理解获奖记录')}">${icon('help')}</button></h2>${[
        'nd',
        'nf',
        'l',
        'b',
        's',
      ]
        .map((k) =>
          sideButton(
            'award',
            k,
            categories[k],
            count(items, (x) => hasHonor(x, k)),
            s.award,
            'honKey'
          )
        )
        .join(
          ''
        )}<button class="allHon" data-go="honors">${tr('Browse all awards', '全部获奖记录')} ${icon('arrow')}</button></section>
 <section><h2>${tr('By field', '按领域')}</h2>${fieldTab.map(([k, n, c]) => sideButton('field', k, n, c, s.field)).join('')}</section>
 <section class="byYear"><h2>${tr('Milestone year', '按关键年')}</h2>${yearSelect('sideYear')}</section>` +
      (showFocus
        ? `<section class="shortcuts"><h2>${tr('Compare', '值得对照')}</h2>${change('pool', 'common', tr(counts.common + ' on all lists', '三套标准都入选的 ' + counts.common + ' 项') + icon('arrow'))}${change('pool', 'tie', tr(counts.tie + ' tied at cutoff', '入选线同分的 ' + counts.tie + ' 项') + icon('arrow'))}${change('pool', 'recent', tr(counts.recent + ' recent entries', '近三年的 ' + counts.recent + ' 条候选') + icon('arrow'))}</section>`
        : '');
    const list = honorMenu(s.award, items, tr('Awards', '奖项与评选'));
    $('#selectAward').innerHTML = list;
    $('#mobileFilters').innerHTML = `<div class="mobileBox ${isMain ? 'withGrade' : ''}">
 ${isMain ? `<div class="mobileGrade" role="group" aria-label="${tr('Filter by tier', '按重要性分档筛选')}">${gr.map((k, j) => `<button class="grade${k}" data-grade="${k}" aria-pressed="${s.grade === k}">${k || tr('All', '全部')} <span>${gradeNums[j]}</span></button>`).join('')}</div>` : ''}
 ${
   pool
     ? selectMenu(
         'smallScope',
         tr('Choose a subset', '选择候选范围'),
         Object.entries(filters)
           .map(([k, [name]]) => choose(k, s.scope, name + ' ' + counts[k]))
           .join('')
       )
     : ''
 }
 ${selectMenu('smallField', tr('Filter by field', '按领域筛选'), fieldTab.map(([k, n, c]) => choose(k, s.field, k ? n + ' ' + c : tr('Field', '领域'))).join(''))}
 ${selectMenu('smallAward', tr('Filter by award or annual selection', '按奖项和年度评选筛选'), list.replace('奖项与评选', '奖项'))}${!pool ? yearSelect('smallYear') : ''}</div>`;
    $('#pickYear').value = String(s.year || 0);
    for (const b of $$('#years button')) b.setAttribute('aria-pressed', +b.dataset.year === s.year);
  }
  function where(rows) {
    const searched = rows.filter(
      (x) =>
        hasHonor(x, s.award) &&
        (!s.grade || tier(x) === s.grade) &&
        (!s.field || x.g === s.field) &&
        (!s.year || x.y === s.year) &&
        match(x, s.q)
    );
    const primary = (x, y) =>
      (position(x) || (x.m ? 900 : 850)) - (position(y) || (y.m ? 900 : 850)) || y.y - x.y || x.i - y.i;
    return searched.sort(
      (x, y) =>
        (s.sort === 'late'
          ? y.y - x.y
          : s.sort === 'early'
            ? x.y - y.y
            : s.sort === 'field'
              ? x.g.localeCompare(y.g)
              : 0) || primary(x, y)
    );
  }
  function crumb(label, what) {
    return `<button class="chip" title="${tr('Remove filter', '移除这个筛选')}" data-remove="${what}">${h(label)}${icon('cross')}</button>`;
  }
  function activeFilters(length) {
    const selected = [
      s.award &&
        crumb(
          categories[s.award] ||
            (s.award === 'any' ? tr('With recognition', '有认可记录') : tr('No record listed', '未列认可记录')),
          'award'
        ),
      s.grade && crumb(gradeName(s.grade), 'grade'),
      s.field && crumb(fields[s.field], 'field'),
      s.year ? crumb(year(s.year), 'year') : '',
    ].filter(Boolean);
    const a = $('#credit'),
      typing = s.q.trim() !== '';
    a.hidden = !selected.length && !typing;
    let extra = '';
    if (typing && !(s.page === 'pool' && s.scope === 'all' && !s.field && !s.year)) {
      const num = count(all, (x) => match(x, s.q));
      if (num > length)
        extra = `<button class="txt" data-entire>${tr(num + ' in full list', '全库共 ' + num + ' 条')} ${icon('arrow')}</button>`;
    }
    a.innerHTML = `<b>${quantity(length)}</b>${selected.join('')}${extra}<button class="txt reset" data-reset>${tr('Clear filters', '清除筛选')}</button>`;
  }
  function citation(x) {
    return (x.quote || [])
      .map((n) => {
        const r = x.refs[n - 1],
          p = refs[r];
        return external(pmURL(r), `[${n}]<span class="sr"> ${h(p.title)}</span>`, 'bracket', p.title);
      })
      .join(' ');
  }
  const dated = (a, b) =>
    b.year - a.year || Object.keys(categories).indexOf(a.cat) - Object.keys(categories).indexOf(b.cat);
  const science = (p) => ['s', 'r', 'm'].includes(p.cat);
  const typeNote = (p) => scopes[p.scope];
  const medal = () =>
    '<svg class="ic medal" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="9.5" r="6.5"/><path d="M8 15l-1 6 5-2 5 2-1-6M10 9.5l1.3 1.3L14.5 8"/></svg>';
  function marks(x) {
    if (!x.prizes) return '';
    return `<span class="honors">${honors(x)
      .map((p) => {
        const part = p.scope === 'D' ? '' : typeNote(p);
        const label = en
          ? p.cat === 'nd'
            ? p.type === 'NM'
              ? 'Nobel · Medicine'
              : 'Nobel · Chemistry'
            : p.cat === 'nf'
              ? 'Nobel'
              : shortNames[p.cat] || p.name
          : p.cat === 'nd'
            ? p.name.replace('诺贝尔生理学或医学奖', '诺贝尔医学奖')
            : p.cat === 'nf'
              ? '诺奖'
              : shortNames[p.cat] ||
                p.name
                  .replace('·生物医学', '')
                  .replace('生物医学', '')
                  .replace('美国心脏协会年度十大研究进展', '美国心脏协会年度十大进展')
                  .replace('美国糖尿病学会班廷科学成就奖章', '班廷奖章')
                  .replace('《英国医学杂志》英国年度研究论文', 'BMJ 年度研究论文');
        const suffix = en
          ? p.cat === 'p'
            ? ' · Product'
            : p.cat === 'nf'
              ? ' · Foundations'
              : part
                ? ' · ' + (science(p) && p.scope === 'T' ? 'Shared theme' : part)
                : ''
          : p.cat === 'p'
            ? ' · 产品'
            : p.cat === 'nf'
              ? ' · 奠基发现'
              : part
                ? ' · ' + (science(p) && p.scope === 'T' ? '主题涵盖' : part)
                : '';
        return `<span class="tag cat-${p.cat}" title="${h(p.year + ' · ' + p.name + ' · ' + p.recipient + ' · ' + p.note)}">${p.cat === 'nd' || p.cat === 'nf' ? medal() : ''}${p.year} ${h(label + suffix)}</span>`;
      })
      .join('')}</span>`;
  }
  const visibleItems = (p) => p.items.filter((i) => s.awscope === 'all' || isIn(find(i)));
  function awardLine(p, showItems = false) {
    return `<article class="recognition cat-${p.cat}">
  <div class="awardName">${external(p.url, h(year(p.year) + ' · ' + p.name) + ' ' + icon('out'), 'awardLink', tr('Open the source', '打开表彰或评选记录'))}<span class="relation">${p.scope === 'T' && science(p) ? tr('Shared annual theme', '年度主题涵盖') : typeNote(p)}</span></div>
  <p class="awardWho">${science(p) ? tr('Topic · ', '选题 · ') : ''}${h(p.recipient)}</p>
  <p>${h(p.note)}</p>
  ${
    !showItems
      ? ''
      : visibleItems(p)
          .map((i) => {
            const x = find(i);
            return `<a href="#item-${i}" data-open="${i}" class="readItem"><span>${isIn(x) ? tr('Main ', '主榜 ') + padded(x.ranks[0]) : tr('Candidate', '候选')}</span>${h(x.t)} ${icon('arrow')}</a>`;
          })
          .join('')
  }
 </article>`;
  }
  function honorMenu(k, items, allLabel = tr('All awards', '全部荣誉')) {
    const names = {
      any: tr('With recognition', '有认可记录'),
      ...categories,
      none: tr('No record listed', '未列认可记录'),
    };
    return (
      choose('', k, allLabel) +
      Object.keys(names)
        .map((c) => choose(c, k, names[c] + '　' + count(items, (x) => hasHonor(x, c))))
        .join('')
    );
  }
  function ribbon() {
    const c = $('#honorContent');
    const eligiblePrizes = prizes.filter((p) => s.awscope === 'all' || p.items.some((i) => isIn(find(i))));
    const filtered = eligiblePrizes
      .filter((p) => !s.award || s.award === p.cat)
      .filter((p) => {
        if (!s.q.trim()) return true;
        const titles = visibleItems(p).flatMap((i) => [find(i).t, aliases.titles[i]]);
        const haystack = norm(
          [
            p.name,
            p.recipient,
            p.note,
            p.year,
            otherAward.get(p),
            ...titles,
            categories[p.cat],
            namesEn[p.cat],
            namesZh[p.cat],
          ].join(' | ')
        );
        return s.q
          .trim()
          .split(/\s+/)
          .every((t) => haystack.includes(norm(t)));
      });
    const groups = new Map();
    filtered
      .slice()
      .sort(dated)
      .forEach((p) => {
        const gr = p.year;
        if (!groups.has(gr)) groups.set(gr, []);
        groups.get(gr).push(p);
      });
    const records = new Set(filtered.flatMap(visibleItems)).size;
    $('#honorCount').textContent = en
      ? `${quantity(filtered.length, '', 'record', 'records')} covering ${s.awscope === 'all' ? quantity(records, '', 'candidate', 'candidates') : quantity(records, '', 'top 100 entry', 'top 100 entries')}`
      : `共 ${filtered.length} 条记录，涉及 ${records} 项${s.awscope === 'all' ? tr('Candidate', '候选') : '入选成果'}`;
    c.innerHTML =
      Array.from(groups)
        .map(
          ([y, rows]) =>
            `<section class="annual"><h2>${y}</h2><div>${rows.map((p) => awardLine(p, true)).join('')}</div></section>`
        )
        .join('') ||
      `<div class="empty"><p>${tr('No awards or annual selections match these filters.', '这个范围内没有匹配的获奖或年度评选记录。')}</p><button class="rowAction" data-go="honors">${tr('Clear all filters', '清除全部条件')}</button></div>`;
    const names = Object.entries(categories);
    $('#awardType').innerHTML =
      choose('', s.award, tr('All awards and selections', '所有奖项与评选')) +
      names.map(([k, v]) => choose(k, s.award, v + '　' + count(eligiblePrizes, (p) => p.cat === k))).join('');
    $('#honorScope').value = s.awscope;
    if ($('#honorQuery').value !== s.q) $('#honorQuery').value = s.q;
    for (const b of $$('[data-honorkey]')) b.setAttribute('aria-pressed', s.award === b.dataset.honorkey);
    sync();
  }
  function specialPage() {
    $('#awPage').hidden = s.page !== 'honors';
    if (s.page === 'honors') {
      ribbon();
      return true;
    }
    return s.page === 'method';
  }
  function tieText(x, n = chosen(), mode = '') {
    if (!x.ranks) return '';
    const [a, b] = rankings[n].span.get(value(x, n));
    const t = a === b ? '' : tr(`Tied ${a}–${b}`, `${a}–${b} 同分`);
    return t && mode === 'tiny' ? `<span class="tieMeta">${t}</span>` : t;
  }
  function references(x) {
    const info = x.refs.map((r, j) => {
      const p = refs[r],
        num = j + 1;
      const link = external(pmURL(r), h(p.title) + ' ' + icon('out'), 'refTitle');
      const dobj = p.doi
        ? external('https://doi.org/' + encodeURI(p.doi).replace(/#/g, '%23'), 'DOI', 'doi', p.doi)
        : '';
      return `<li class="ref"><div class="citeFrom"><span>[${num}]</span>${j === 0 ? tr('<b>Representative paper</b>', '<b>代表论文</b>') : ''}${x.quote?.includes(num) ? tr('<em>Source for finding</em>', '<em>结果出处</em>') : ''}${h([p.journal || p.org, p.year].filter(Boolean).join(' · '))}${p.first ? tr(' (online ' + p.first + ')', '（' + p.first + ' 年在线发表）') : ''}</div>
    <div lang="en">${link}</div>${p.journal ? `<div class="bibNote"><span lang="en">${h((p.authors || []).slice(0, 3).join(', ') + ((p.authors || []).length > 3 ? ', et al.' : ''))}</span> ${external(pmURL(r), 'PMID ' + r, 'doi')} ${dobj}</div>` : ''}</li>`;
    });
    return `<section class="readRefs"><h3>${tr('Papers and sources', '论文与资料')} <small>${quantity(info.length, '份', 'source', 'sources')}</small></h3><ol class="references">${info.join('')}</ol></section>`;
  }
  function analysisBlock(x) {
    if (x.m) return '';
    if (!x.ranks) {
      const status = tr(
        `An evidence rating of ${x.a[4]} keeps this entry outside the ranking.`,
        `证据强度为 ${x.a[4]} 级，没有纳入排序。`
      );
      return `<div class="judgement"><h3>${tr('Why this is on the watchlist', '为什么还需观察')}</h3><p>${h(x.reason)} ${status}</p></div>`;
    }
    const n = chosen(),
      current = points(x, n),
      w = weightOf(n),
      name = standardLabel(n);
    const [a, b] = x.range;
    const [l, r] = rankings[n].span.get(value(x, n));
    const overlap = l === r ? '' : tr(` · tied at ranks ${l}–${r}`, `，第 ${l} 至 ${r} 项同分`);
    const dimension = (j, k) => {
      if (j !== 0) return axes[j];
      if (k === 1 || !x.cap) return tr('Patient benefit', '患者获益');
      return x.kind === tr('Diagnosis', '诊断')
        ? tr('Diagnostic value', '检测能力')
        : tr('Research value', '研究能力');
    };
    const alternative = n === 1 ? 0 : 1;
    const differences = x.a.flatMap((v, j) => {
      if (points(x, 1)[j] === v) return [];
      const label = dimension(j, alternative),
        score = points(x, alternative)[j];
      return [tr(`${label} ${score}`, `${label}按 ${score} 级计`)];
    });
    const pvalues = differences.length
      ? `<p class="adjust">${stdNames[alternative]}${tr(' · ', '时，')}${differences.join(tr(', ', '，'))}${tr('.', '。')}</p>`
      : '';
    const reason = x.notes?.length ? x.notes.join(tr(' ', '')) : x.reason;
    const ch = x.flip?.length
      ? tr(
          ` Selection can change with ${x.flip.map((j) => axes[j].toLowerCase()).join(', ')}.`,
          `影响入选的分项有${x.flip.map((j) => axes[j]).join('、')}。`
        )
      : '';
    const range =
      b > eligible.length
        ? tr(
            `the entry can rank as high as ${a} or fall below the evidence threshold`,
            `最高排第 ${a} 名，也可能因证据不足暂不参评`
          )
        : a === b
          ? tr('the rank stays the same', '名次不变')
          : tr(`the rank ranges from ${a} to ${b}`, `名次范围为第 ${a} 至 ${b} 位`);
    return `<section class="judgement">
 <h3>${tr('Why it ranks here', '为什么排在这里')} <button type="button" data-section="points" class="txt">${tr('Scoring rules', '评选规则')} ${icon('arrow')}</button></h3>
 ${x.why ? '<p>' + h(reason) + '</p>' : ''}
 <div class="subscores">${current.map((v, i) => `<div><span>${dimension(i, n)}</span><strong>${v}<small> / 5</small></strong><span class="barVal"><i style="width:${v * 20}%"></i></span><small>${tr('Weight', '权重')} ${w[i]}%</small></div>`).join('')}</div>
 <p class="scoreLabel"><b>${name} · ${value(x, n)} ${tr('points', '分')}</b>${overlap}${tr(`. Selected under ${x.grid} of ${options.length} similar weight combinations.`, `。${x.grid} 组相近权重入选，共 ${options.length} 组。`)}</p>${pvalues}
 <div class="miniRanks">${stdNames.map((v, i) => `<span>${v} <b>${x.ranks[i]}</b></span>`).join('')}</div>
 <p class="adjust">${tr('If one rating in the main list rises or falls by one level, ', '按主榜将本项的一个维度上调或下调一级，')}${range}${tr('.', '。')}${ch}</p>
 </section>`;
  }
  function profile(x) {
    const story = x.why
      ? `<div class="exposure">
  <h3>${tr('What changed', '关键变化')}</h3><p>${h(x.why)}</p>
  <h3>${tr('Findings', '研究发现')} ${x.ev ? `<span class="ev">${h(x.ev)}</span>` : ''}</h3>
  <p>${h(x.proof)} ${citation(x)}</p>
  <h3>${tr('Limitations', '结果的局限')}</h3><p>${h(x.limit)}</p></div>`
      : '';
    const related = (i, t) =>
      `<a href="#item-${i}" data-open="${i}" class="readItem"><span>${t}</span>${h(find(i).t)} ${icon('arrow')}</a>`;
    const prizesHere = honors(x);
    return `<div class="inside">${story}
 ${prizesHere.length ? `<section class="honorStory"><h3>${tr('Awards and selections', '获奖与年度评选')} <small>${quantity(prizesHere.length, '条', 'record', 'records')}</small></h3>${prizesHere.map((p) => awardLine(p)).join('')}</section>` : ''}
 ${x.key ? `<div class="keywords">${h(x.key)}</div>` : ''}
 ${x.m ? related(x.m, tr('Grouped with', '合并到')) : ''}
 ${x.kids ? `<div class="related">${x.kids.map((i) => related(i, tr('Related', '一并讨论'))).join('')}</div>` : ''}
 ${references(x)}
 ${analysisBlock(x)}
 <div class="detailNav"><button data-fold="${x.i}">${tr('Collapse ', '收起 ')}${icon('up')}</button><button data-copy="${x.i}">${icon('link')}${tr(' Copy link', ' 复制链接')}</button><button data-next="${x.i}">${tr('Read next', '读下一项')} ${icon('arrow')}</button></div>
 </div>`;
  }
  async function copyLink(id) {
    const link = location.origin + '/' + (en ? 'en' : 'zh') + '/medical-breakthroughs#item-' + id;
    try {
      await navigator.clipboard.writeText(link);
      toast(tr('Link to this entry copied', '已复制这项突破的网页链接'));
    } catch {
      const el = document.createElement('textarea');
      el.value = link;
      document.body.append(el);
      el.select();
      let success = false;
      try {
        success = document.execCommand('copy');
      } catch {}
      el.remove();
      if (success) toast(tr('Link copied', '已复制网页链接'));
      else window.prompt(tr('Copy the link to this entry', '复制这项突破的网页链接'), link);
    }
  }
  function groupKey(x) {
    if (s.sort === 'late' || s.sort === 'early') return year(x.y);
    if (s.sort === 'field') return fields[x.g];
    if (s.page === 'main') return tier(x);
    if (s.page === 'compare')
      return (
        standardLabel(chosen()) +
        (s.diff === 'new'
          ? tr(' · Added', ' · 新入选')
          : s.diff === 'drop'
            ? tr(' · Out of the top 100', ' · 退出前 100')
            : '')
      );
    if (s.page === 'saved') return tr('Saved', '已收藏');
    if (!x.ranks) return x.m ? tr('Grouped entries', '合并评价') : tr('Watchlist', '证据待验证');
    if (s.scope === 'tie')
      return isIn(x)
        ? tr('76 points · Selected', '76 分 · 入选')
        : tr('76 points · Outside the cutoff', '76 分 · 未入选');
    return isIn(x) ? tr('In the top 100', '已入选主榜') : tr('Outside the top 100', '未进入主榜');
  }
  function groupTop(name, num) {
    const grad = tiers[name];
    const headline = grad
      ? `<i class="letter">${name}</i>${grad[0]}<span class="note">${grad[1]}</span>`
      : h(name);
    return `<h2 class="listTitle ${grad ? 'grade' + name : ''}"><span>${headline}</span><small>${quantity(num)}</small></h2>`;
  }
  function oneLine(x) {
    return x.digest || x.why || x.reason;
  }
  function row(x, open, i, total) {
    const number = position(x),
      score = value(x);
    const pos = number ? padded(number) : '—';
    const tint = tier(x) ? 'grade' + tier(x) : 'other';
    const bookmark = saved.has(x.i);
    const badge = !x.ranks
      ? x.m
        ? tr('Grouped', '已合并')
        : tr('Watchlist', '待验证')
      : chosen() !== 0
        ? `${stdNames[0]} ${x.ranks[0]}`
        : s.page !== 'main' && !isIn(x)
          ? tr('Outside top 100', '未入选')
          : '';
    const gradeLabel =
      (s.page === 'main' && s.sort === 'rank') || !tier(x)
        ? ''
        : `<span class="pill">${tr('Main · ' + tier(x), '主榜 ' + tier(x) + ' 档')}</span>`;
    const cap = s.sort === 'field' ? x.kind || '' : fields[x.g];
    const extras = s.page === 'main' && s.sort === 'rank' && number <= 100;
    const tied = tieText(x, chosen(), 'tiny');
    return `<div class="item ${tint}" id="row-${x.i}" data-id="${x.i}">
 <details class="entry" ${open ? 'open' : ''}>
 <summary>
 <span class="rank">${pos}</span>
 <span class="lineBody">
 <span class="headline">${h(x.t)}</span>
 <span class="oneLine">${h(oneLine(x))}</span>
 ${marks(x)}
 <span class="meta">${gradeLabel}${s.sort === 'late' || s.sort === 'early' ? '' : `<span>${year(x.y)}</span>`}${cap ? `<span>${h(cap)}</span>` : ''}${score && !extras ? `<span>${score} ${tr('points', '分')}</span>` : ''}${!extras || number <= 6 ? tied : ''}${badge ? `<span class="status">${badge}</span>` : ''}${extras && isShared(x) ? tr('<span class="status">On all three lists</span>', '<span class="status">三套标准都入选</span>') : ''}</span>
 </span><span class="fold">${arrow}</span>
 </summary>
 <div class="detailsBox">${open ? profile(x) : ''}</div>
 </details>
 <button class="bookmark" type="button" data-save="${x.i}" aria-pressed="${bookmark}" aria-label="${bookText(bookmark) + ' '}${h(x.t)}" title="${bookText(bookmark)}">${icon('mark')}</button>
 </div>`;
  }
  function fill(d) {
    const box = $('.detailsBox', d);
    if (!box.firstElementChild) box.innerHTML = profile(find(d.closest('.item').dataset.id));
    const last = !d.closest('.item').nextElementSibling;
    if (last) $('[data-next]', box).hidden = true;
  }
  const expanded = () => $$('#results .entry[open]').map((v) => +v.parentNode.dataset.id);
  let expandTimer;
  function expandBtn() {
    let count = $$('#results .entry').length;
    const full = count && expanded().length === count;
    $('#expand').disabled = !count;
    $('#expand').innerHTML =
      icon(full ? 'close' : 'expand') +
      `<span>${full ? tr('Collapse all', '全部收起') : tr('Expand all', '全部展开')}</span>`;
    $('#expand').title = full
      ? tr('Collapse all entries in this list', '收起当前列表')
      : tr('Expand all entries in this list', '展开当前列表');
    $('#expand').setAttribute('aria-label', $('#expand').title);
  }
  $('#results').addEventListener(
    'toggle',
    (ev) => {
      const d = ev.target;
      if (!d.classList.contains('entry')) return;
      if (d.open) fill(d);
      if (s.focus && s.focus === +d.closest('.item').dataset.id && !d.open) {
        s.focus = 0;
        remember();
      }
      clearTimeout(expandTimer);
      expandTimer = setTimeout(expandBtn, 35);
    },
    true
  );
  function toggleAll(open) {
    for (const d of $$('#results .entry')) {
      if (open) fill(d);
      d.open = open;
    }
    expandBtn();
  }
  function empty() {
    if (s.page === 'saved' && !saved.size)
      return `<div class="empty">${icon('mark')}<h2>${tr('Save studies for later', '把想细读的研究留在这里')}</h2><p>${tr('Select the bookmark beside a title to keep it here.', '在每项标题旁，点一下书签就能收藏。')}</p><button data-go="main" class="rowAction">${tr('Browse the top 100', '浏览百项突破')} ${icon('arrow')}</button></div>`;
    const n = s.q.trim() ? count(all, (x) => match(x, s.q)) : 0;
    return `<div class="empty">${icon('search')}<h2>${tr('No results within these filters', '当前范围没有找到结果')}</h2>
 ${n ? `<p>${tr(quantity(n) + (n === 1 ? ' in the full catalog matches this search.' : ' in the full catalog match this search.'), '在完整候选库里，有 ' + n + ' 条记录符合搜索词。')}</p><button class="rowAction" data-entire>${tr('Search all candidates', '搜索全部候选')} ${icon('arrow')}</button>` : `<p>${tr('Try a disease name, a generic drug name or a shorter keyword.', '试试疾病名称、药物通用名或较短的关键词。')}</p><button class="rowAction" data-reset>${tr('Clear filters', '清除筛选')}</button>`}</div>`;
  }
  function tail(items) {
    if (!items.length) return '';
    if (s.page === 'main' && !s.award && !s.grade && !s.field && !s.q && !s.year && s.sort === 'rank')
      return `<div class="endBox"><h2>${tr('What separates numbers 100 and 101?', '第 100 项和第 101 项，差在哪里？')}</h2><p>${tr('Both scored 76 and had identical ratings across all five dimensions. Coiling a brain aneurysm came first because its milestone year was earlier. Newborn metabolic screening is just as worth reading.', '两项都得了 76 分，五个分项也完全相同。按同分规则，关键年份更早的颅内动脉瘤栓塞排在前面。新生儿代谢病筛查同样值得读。')}</p>${change('pool', 'tie', tr('See the 13 tied entries', '看入选线同分的 13 项 ') + icon('arrow'))}<button class="txt" data-go="compare">${tr('Change priorities', '换一套标准')} ${icon('arrow')}</button></div>`;
    return `<div class="bottomNote"><span>${tr('Showing ' + quantity(items.length), '已显示 ' + items.length + ' 项')}</span><button class="txt" data-go="main">${tr('Back to the top 100', '返回完整主榜')} ${icon('arrow')}</button></div>`;
  }
  function draw(preserve = '', openList = null) {
    const items = base(),
      shown = where(items);
    const keep = new Set(openList || (preserve === 'keep' ? expanded() : []));
    if (preserve !== 'search') filtersView(items);
    $('#sort').value = s.sort;
    if ($('#find').value !== s.q) $('#find').value = s.q;
    activeFilters(shown.length);
    const groups = new Map();
    for (const x of shown) groups.set(groupKey(x), 1 + (groups.get(groupKey(x)) || 0));
    let prev = '',
      out = '';
    shown.forEach((x, i) => {
      const g = groupKey(x);
      if (g !== prev) {
        out += groupTop(g, groups.get(g));
        prev = g;
      }
      out += row(x, keep.has(x.i), i, shown.length);
    });
    $('#results').innerHTML = out || empty();
    for (const d of $$('#results .entry[open]')) fill(d);
    $('#tail').innerHTML = tail(shown);
    $('#info').textContent =
      menus[s.page] + tr(' · Showing ' + quantity(shown.length), ' · 当前显示 ' + shown.length + ' 项');
    $('#listBody').classList.toggle('unchanged', !s.field && !s.grade && !s.year && !s.q && !s.award);
    expandBtn();
    sync();
  }
  function sync() {
    const max = document.documentElement.scrollHeight - innerHeight;
    $('#track').style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / Math.max(max, 1))) + ')';
    $('#rise').hidden = scrollY < 750;
  }
  const headerHeight = () => $('.site-header').offsetHeight + $('#head').offsetHeight;
  function sticky() {
    const toolbar = $('#toolbar');
    return (
      headerHeight() +
      (!$('#listView').hidden && getComputedStyle(toolbar).position === 'sticky' ? toolbar.offsetHeight : 0)
    );
  }
  function scrollHere(el, gap = 10) {
    if (el)
      scrollTo({
        top: Math.max(0, scrollY + el.getBoundingClientRect().top - sticky() - gap),
        behavior: 'instant',
      });
  }
  function showList(force = false) {
    if (
      force ||
      $('#toolbar').getBoundingClientRect().top < headerHeight() + 1 ||
      $('#results').getBoundingClientRect().top > innerHeight * 0.65
    )
      scrollHere($('#results'), 0);
  }
  function applyFilter(update, force = false) {
    Object.assign(s, update, { focus: 0 });
    draw();
    showList(force);
    remember();
  }
  function chartFilter(y) {
    if (y && !main.some((x) => x.y === y)) route('pool', { scope: y >= 2024 ? 'recent' : 'all', year: y });
    else applyFilter({ year: s.year === y ? 0 : y, grade: '', field: '', q: '', sort: 'rank' }, true);
  }

  const parseHash = () => {
    const v = location.hash.slice(1),
      [cat, t] = v.split('-');
    if ((cat === 'item' || cat === 'read') && find(t))
      return { page: isIn(find(t)) ? 'main' : 'pool', focus: +t };
    if (cat === 'honors' && Object.hasOwn(categories, t)) return { page: 'honors', award: t };
    if (cat === 'm' && ['pick', 'points', 'ties', 'stable', 'blind', 'source', 'honors'].includes(t))
      return { page: 'method', anchor: t };
    if (cat === 'pool' && Object.hasOwn(filters, t)) return { page: 'pool', scope: t };
    if (cat === 'compare' && /^\d+$/.test(t) && weightOf(+t)) return { page: 'compare', standard: +t };
    return { page: Object.hasOwn(menus, cat) ? cat : 'main' };
  };
  const makeHash = () =>
    s.focus
      ? '#item-' + s.focus
      : s.page === 'honors' && s.award
        ? '#honors-' + s.award
        : s.page === 'method' && s.anchor
          ? '#m-' + s.anchor
          : s.page === 'pool'
            ? '#pool-' + s.scope
            : s.page === 'compare'
              ? '#compare-' + s.standard
              : '#' + s.page;
  function remember(push = false) {
    const memo = { state: { ...s }, marks: expanded(), y: scrollY };
    try {
      history[push ? 'pushState' : 'replaceState'](memo, '', makeHash());
    } catch {}
    document.dispatchEvent(new Event('language-route'));
  }
  function render(marks = null, oldY = null) {
    paintIntro();
    if (!['method', 'honors'].includes(s.page)) {
      draw('', marks || (s.focus ? [s.focus] : []));
      $('#rail').scrollTop = 0;
    } else {
      $('#results').innerHTML = '';
      $('#tail').innerHTML = '';
    }
    if (oldY !== null) scrollTo(0, oldY);
    else if (s.focus) {
      const el = byId('row-' + s.focus);
      scrollHere(el, 2);
      if (el) {
        el.tabIndex = -1;
        el.focus({ preventScroll: true });
      }
    } else if (s.page === 'method' && s.anchor) {
      scrollHere(byId('m-' + s.anchor), 22);
    } else {
      scrollTo(0, 0);
      $('#content').focus({ preventScroll: true });
    }
    sync();
  }
  function route(page, p = {}) {
    remember();
    s = { ...EMPTY, page, ...p };
    remember(true);
    render();
    remember();
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function validState(v) {
    return (
      v &&
      Object.hasOwn(menus, v.page) &&
      Object.hasOwn(filters, v.scope) &&
      Number.isInteger(v.standard) &&
      !!weightOf(v.standard) &&
      ['all', 'new', 'drop'].includes(v.diff) &&
      ['', 'S', 'A', 'B', 'C'].includes(v.grade) &&
      (v.field === '' || Object.hasOwn(fields, v.field)) &&
      Number.isInteger(v.year) &&
      ['main', 'all'].includes(v.awscope) &&
      (['', 'any', 'none'].includes(v.award) || Object.hasOwn(categories, v.award)) &&
      typeof v.q === 'string' &&
      ['rank', 'early', 'late', 'field'].includes(v.sort) &&
      Number.isInteger(v.focus) &&
      (!v.focus || find(v.focus)) &&
      (!v.anchor || ['pick', 'points', 'honors', 'ties', 'stable', 'blind', 'source'].includes(v.anchor))
    );
  }
  window.addEventListener('popstate', (ev) => {
    const memory = ev.state;
    const valid = validState(memory?.state);
    s = { ...EMPTY, ...(valid ? memory.state : parseHash()) };
    render(valid ? memory.marks : null, valid ? memory.y : null);
    document.dispatchEvent(new Event('language-route'));
  });

  // Match the same paragraph, award or reference across languages. Translating
  // changes line counts, so preserve the fraction scrolled within that element.
  function readingUnits() {
    if (s.page === 'method')
      return $$(
        '#method .methodHead, .story > section > :not(.rubric, .tightTable, .checkList), .rubric > div, .checkList a, .fieldTable tr'
      );
    if (s.page === 'honors')
      return $$('#awPage .methodHead, .awGuide, .awBar, .annual > h2, .annual .recognition');
    return $$(
      '#hero:not([hidden]), #intro:not([hidden]) > *, #results .listTitle, #results summary, #results details[open] :is(.exposure > *, .recognition, .keywords, .readItem, .ref, .judgement > *, .detailNav), #tail'
    );
  }
  document.addEventListener('language-save', (ev) => {
    const memo = { state: { ...s }, marks: expanded(), y: scrollY, rail: $('#rail').scrollTop };
    ev.detail.guide = memo;
    if (scrollY <= 2) return;
    memo.bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const top = sticky() + 6;
    const units = readingUnits();
    for (let i = 0; i < units.length; i++) {
      const rect = units[i].getBoundingClientRect();
      if (!rect.height || rect.bottom < top) continue;
      if (rect.top > innerHeight) break;
      memo.index = i;
      memo.id = units[i].closest('.item')?.id;
      memo.offset = rect.top - top;
      memo.height = rect.height;
      break;
    }
  });
  document.addEventListener('language-restore', (ev) => {
    const memo = ev.detail;
    if (!validState(memo?.state) || !Array.isArray(memo.marks)) return;
    s = { ...EMPTY, ...memo.state };
    render(
      memo.marks.filter((id) => find(id)),
      0
    );
    const unit = readingUnits()[memo.index];
    const anchor = memo.id && unit?.closest('.item')?.id !== memo.id ? byId(memo.id) : unit;
    let y = memo.y;
    if (memo.bottom) y = document.documentElement.scrollHeight;
    else if (anchor && memo.height) {
      const rect = anchor.getBoundingClientRect();
      const offset = memo.offset < 0 ? (memo.offset * rect.height) / memo.height : memo.offset;
      y = scrollY + rect.top - sticky() - 6 - offset;
    }
    scrollTo({ top: y, behavior: 'instant' });
    $('#rail').scrollTop = memo.rail || 0;
    saveRefresh();
    remember();
    sync();
  });
  function openEntry(id) {
    const x = find(+id);
    if (!x) return;
    route(isIn(x) ? 'main' : 'pool', { focus: x.i });
  }
  function setGrid(k) {
    if (k < 0 || !weightOf(k)) return;
    s = { ...EMPTY, page: 'compare', standard: k };
    paintIntro();
    draw();
    remember();
    scrollTo(0, 0);
  }
  function nextEntry(id) {
    const rows = $$('.item', $('#results')),
      index = rows.findIndex((x) => +x.dataset.id === id);
    if (index < 0 || index >= rows.length - 1) return;
    const el = rows[index + 1],
      d = $('details', el);
    d.open = true;
    fill(d);
    scrollHere(el);
    $('summary', d).focus({ preventScroll: true });
  }
  let beforePrint;
  function printReady() {
    if (['method', 'honors'].includes(s.page)) {
      beforePrint = $$('#method details:not([open])');
    } else {
      beforePrint = $$('#results details.entry:not([open])');
      toggleAll(true);
    }
    for (const node of beforePrint) node.open = true;
  }
  function printDone() {
    if (beforePrint) for (const d of beforePrint) d.open = false;
    beforePrint = null;
    expandBtn();
    sync();
  }
  addEventListener('beforeprint', printReady);
  addEventListener('afterprint', printDone);
  function ris() {
    return main
      .map((x) => {
        const id = x.refs[0],
          p = refs[id];
        const list = [
          ['TY', 'JOUR'],
          ['TI', p.title],
          ...p.authors.map((a) => ['AU', a.replace(/\s(\p{Lu}{1,5})$/u, ', $1')]),
          ['JO', p.journal],
          ['PY', p.year],
          ['VL', p.vol],
          ['SP', p.pages],
          ['DO', p.doi],
          ['AN', id],
          ['DB', 'PubMed'],
          ['UR', pmURL(id)],
          [
            'N1',
            tr(
              `100 medical breakthroughs · Rank ${position(x, 0)} · ${x.t}`,
              `全球医学突破 100 项 · 主榜第 ${position(x, 0)} 项 · ${x.t}`
            ),
          ],
        ];
        return (
          list
            .filter((v) => v[1])
            .map(([k, v]) => `${k}  - ${String(v).replace(/[\r\n]/g, ' ')}`)
            .join('\r\n') + '\r\nER  - \r\n'
        );
      })
      .join('\r\n');
  }
  function saveFile(code) {
    if (code === 'print') {
      window.print();
      return;
    }
    const bib = code === 'ris';
    const explanation = en
      ? {
          'Record fields':
            'i is the stable ID for grouped entries and shared links. t is the title, g the field, y the milestone year and a the five ratings from 0 to 5 in axes order. reason explains the judgment and ev gives the study design. digest, why, proof and limit give the summary, change, findings and limitations.',
          Impact:
            'For records with cap, the first main-list dimension assesses a demonstrated research or diagnostic capability described in cap. Patient-first uses [h,clinicalR,a[2],a[3],clinicalE]. notes add detail on selected dimensions. See rule for ratings and ties.',
          References:
            'Each refs list holds ordered keys into the refs dictionary. The first key is the representative paper rep. Numeric keys are PubMed IDs. quote gives one-based positions of sources for reported findings. Representative papers in the top 100 have complete author lists. Some supporting sources retain only the first three authors.',
          Awards:
            'Each prizes list holds zero-based indices into the prizes table. cat, scope and url provide category, relationship and source. items holds related entry IDs. One annual selection may cover several entries. The number of records is not a count of distinct prizes.',
          'Grouping and ranking':
            'm is the ID of the parent and kids lists related entries. Ranked entries have no m and evidence of at least 3. ranks, scores and weights use the order main, patient-first, science-first. order holds the 100 main-list IDs.',
          Sensitivity:
            'options contains 46 weight sets and grid counts selections under them. range gives the highest and lowest main ranks after a one-level change in a single rating, including the original rank. A value of 410 indicates insufficient evidence. flip holds zero-based dimension indices that can change selection. For main entries, stress records the worst rank in the strictest test, the index of the lowered dimension and the five weights in that scenario.',
        }
      : {
          记录字段:
            'i 为合并记录与分享使用的编号。t 为标题，g 为所属领域，y 为关键年，a 为按 axes 排列的五项 0 至 5 级判断，reason 为评语，ev 为主要证据设计。digest、why、proof、limit 分别为导读、关键变化、研究结果和局限。',
          评分对象:
            '有 cap 的记录，主榜第一维评价已实现的研究或诊断能力，cap 是依据。患者优先使用 [h,clinicalR,a[2],a[3],clinicalE]。notes 是部分维度的补充说明。分级和同分处理详见 rule。',
          文献: '每项 refs 按顺序指向资料字典 refs 的键，首项对应代表论文 rep。数字键为 PubMed 编号。quote 为结果出处在该条资料中的位置，从 1 起算。主榜代表论文保留完整作者，部分补充资料的作者只保留前三位。',
          奖项: '记录的 prizes 是从 0 起算的奖项表下标。获奖或评选的类别、范围、原文分别见 cat、scope、url。items 指可以联系到的成果编号。一个年度主题可能覆盖多条，不能把记录数解释为奖项总数。',
          合并和排序:
            'm 代表并入哪条记录，kids 为一并讨论的条目。无 m 且证据至少 3 级才排序。ranks、scores、weights 依次为主榜、患者优先、科学优先。order 是主榜 100 个编号。',
          敏感性检验:
            'options 为 46 组权重，grid 为其中入选次数。range 是主榜单项上下调一级的最高和最低名次，含原值，410 表示证据不足。flip 为会改变入选状态的维度下标，从 0 起算。主榜 stress 依次为最严格检验中的最不利名次、降一级的维度下标及当时的五项权重。',
        };
    const bytes = bib ? ris() : JSON.stringify({ explanation, ...data }, null, 2);
    const link = document.createElement('a');
    const url = URL.createObjectURL(
      new Blob([bytes], {
        type: bib ? 'application/x-research-info-systems;charset=utf-8' : 'application/json;charset=utf-8',
      })
    );
    link.href = url;
    link.download = bib
      ? tr('medical-breakthroughs-100.ris', '全球医学突破100项_代表论文.ris')
      : tr('medical-breakthroughs-442.en.json', '全球医学突破_442条候选与评分.json');
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  $('#exports').onclick = () => {
    $('#printNote').textContent =
      s.page === 'method'
        ? tr('Print the full selection and scoring methods', '打印评选说明和完整方法')
        : s.page === 'honors'
          ? tr('Print all awards and selections matching these filters', '打印全部符合条件的获奖与评选记录')
          : tr(
              'Print ' + quantity($$('.item').length) + ' with full text and papers',
              `打印筛选出的 ${$$('.item').length} 项，含正文和代表论文`
            );
    $('#outPanel').showModal();
  };
  $('#outPanel').addEventListener('click', (e) => {
    if (e.target === $('#outPanel')) $('#outPanel').close();
  });
  $('#honorQuery').addEventListener('input', (ev) => {
    s.q = ev.currentTarget.value;
    ribbon();
    remember();
  });
  $('#find').addEventListener('input', (ev) => {
    s.q = ev.currentTarget.value;
    s.focus = 0;
    draw('search');
    showList();
    remember();
  });
  $('#expand').onclick = () => {
    const open = expanded().length !== $$('#results .entry').length;
    toggleAll(open);
    showList();
    remember();
  };
  document.addEventListener('change', (ev) => {
    const { id, value: v } = ev.target;
    if (id === 'pickYear') chartFilter(+v);
    if (id === 'sort') applyFilter({ sort: v });
    if (['smallYear', 'sideYear'].includes(id)) applyFilter({ year: +v }, true);
    if (id === 'smallScope') route('pool', { scope: v });
    if (id === 'smallField') applyFilter({ field: v }, true);
    if (id === 'selectAward' || id === 'smallAward') applyFilter({ award: v }, true);
    if (id === 'awardType') {
      s.award = v;
      ribbon();
      remember();
    }
    if (id === 'honorScope') {
      s.awscope = v;
      ribbon();
      remember();
    }
    if (id === 'gridChoice') setGrid(+v);
  });
  document.addEventListener('click', (ev) => {
    if (ev.button !== 0 || ev.altKey || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    const el = ev.target.closest('a,button');
    if (!el) return;
    const d = el.dataset;
    if (!Object.keys(d).length) return;
    ev.preventDefault();
    if (d.go) route(d.go, { ...(d.standard ? { standard: +d.standard } : {}) });
    else if (d.domain) route('pool', { scope: 'ranked', field: d.domain });
    else if (d.goto) route(d.goto, { scope: d.scope || 'all' });
    else if (d.open) openEntry(d.open);
    else if (d.section) route('method', { anchor: d.section });
    else if ('honorkey' in d) {
      s.award = s.award === d.honorkey ? '' : d.honorkey;
      ribbon();
      remember();
    } else if (d.copy) copyLink(+d.copy);
    else if ('award' in d) applyFilter({ award: s.award === d.award ? '' : d.award }, true);
    else if (d.save) toggleSave(+d.save);
    else if (d.filter) route('pool', { scope: d.filter });
    else if ('reset' in d) applyFilter({ q: '', field: '', grade: '', award: '', year: 0 });
    else if ('entire' in d) {
      route('pool', { q: s.q });
      showList(true);
    } else if (d.remove) applyFilter({ [d.remove]: EMPTY[d.remove] });
    else if ('grade' in d) applyFilter({ grade: d.grade, field: '', year: 0 }, true);
    else if ('field' in d) applyFilter({ field: d.field }, true);
    else if ('standard' in d) setGrid(+d.standard);
    else if (d.diff) {
      s = { ...EMPTY, page: 'compare', standard: s.standard, diff: d.diff };
      paintIntro();
      draw();
      remember();
    } else if (d.year) chartFilter(+d.year);
    else if (d.next) nextEntry(+d.next);
    else if (d.fold) {
      const node = byId('row-' + d.fold);
      $('.entry', node).open = false;
      scrollHere(node);
      $('summary', node).focus({ preventScroll: true });
    } else if ('top' in d) {
      scrollTo(0, 0);
      $('.site-brand').focus({ preventScroll: true });
    } else if ('dismiss' in d) $('#outPanel').close();
    else if (d.download) {
      $('#outPanel').close();
      saveFile(d.download);
    }
  });
  document.addEventListener('keydown', (ev) => {
    if ($('#outPanel').open) return;
    if (
      ev.key === '/' &&
      !ev.ctrlKey &&
      !ev.altKey &&
      !ev.metaKey &&
      !ev.isComposing &&
      !['INPUT', 'SELECT', 'TEXTAREA'].includes(ev.target.tagName)
    ) {
      ev.preventDefault();
      if (s.page === 'honors') {
        $('#honorQuery').focus();
        return;
      }
      if (s.page === 'method') route('main');
      $('#find').focus({ preventScroll: true });
      showList(true);
    }
  });
  let frame = 0;
  addEventListener(
    'scroll',
    () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          sync();
          frame = 0;
        });
    },
    { passive: true }
  );
  function refreshViewport() {
    sync();
    $('#find').placeholder = en
      ? innerWidth < 365
        ? 'Search'
        : innerWidth < 620
          ? 'Disease or name'
          : innerWidth < 1160
            ? 'Search the list'
            : 'Search diseases, names or papers'
      : innerWidth < 365
        ? '搜疾病或人名'
        : innerWidth < 525
          ? '搜疾病、药物或人名'
          : innerWidth < 1160
            ? '搜索疾病、药物或获奖人'
            : '搜索疾病、疗法、获奖人或论文';
  }
  addEventListener('resize', refreshViewport);
  function fieldTable() {
    const groups = [eligible, ...rankings.slice(0, 3).map((o) => o.order.slice(0, 100))];
    $('#sectors').innerHTML = `<table class="fieldTable">
 <caption>${tr('Select a field to see its ranked entries', '按主要领域统计 · 选择领域查看参评项目')}</caption>
 <thead><tr>${[tr('Field', '领域'), tr('Ranked', '参评数'), ...stdNames].map((label) => '<th>' + label + '</th>').join('')}</tr></thead>
 <tbody>${Object.entries(fields)
   .map(
     ([key, label]) =>
       `<tr><td><button class="txt" data-domain="${key}">${label}</button></td>${groups.map((list) => `<td>${count(list, (x) => x.g === key)}</td>`).join('')}</tr>`
   )
   .join('')}</tbody>
 <tfoot><tr><th>${tr('Total', '合计')}</th><td>409</td><td>100</td><td>100</td><td>100</td></tr></tfoot></table>`;
  }
  fieldTable();
  setChart();
  s = { ...EMPTY, ...parseHash() };
  $('#web').hidden = false;
  $('#fallback').hidden = true;
  render();
  saveRefresh();
  remember();
  refreshViewport();
  $('#fallback').remove();
  const skipLink = $('.skip-link');
  skipLink.href = '#content';
  skipLink.addEventListener('click', (e) => {
    e.preventDefault();
    $('#content').focus({ preventScroll: true });
    scrollHere($('#content'), 0);
  });
})();
