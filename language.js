// Language links are ordinary links. Storage only enhances return visits and reading position.
(() => {
  'use strict';
  const root = document.documentElement;
  const page = root.dataset.page;
  const preference = 'zh-homepage-language';
  const transfer = 'zh-homepage-reading-position';
  const locationURL = new URL(location.href);
  const prefixed = location.pathname.match(/^\/(zh|en)(?:\/|$)/)?.[1];
  const requested = locationURL.searchParams.get('lang')?.toLowerCase().split('-')[0];
  const choice = ['zh', 'en'].includes(requested) ? requested : '';
  const browser = /^zh\b/i.test(navigator.language) ? 'zh' : 'en';
  const original = root.lang.slice(0, 2);
  const missing = page === '404' && !/^\/(en|zh)\/404(?:\.html)?$/.test(location.pathname);
  let saved;
  try { saved = localStorage.getItem(preference); } catch {}
  if (!['en', 'zh'].includes(saved)) saved = '';
  // An explicit locale in a shared URL takes precedence over the visitor's last choice.
  const language = choice || prefixed || saved || (page === 'home' || missing ? browser : original);
  if (choice) locationURL.searchParams.delete('lang');
  if (choice || prefixed) {
    try { localStorage.setItem(preference, language); } catch {}
  }
  if (!missing && (language !== original || choice)) {
    const path = '/' + language + '/' + (page === 'home' ? '' : page);
    location.replace(path + locationURL.search + locationURL.hash);
    return;
  }
  if (!missing && /\.html$/.test(location.pathname) && location.protocol !== 'file:') {
    const path = location.pathname.replace(/(\/)index\.html$/, '$1').replace(/\.html$/, '');
    history.replaceState(history.state, '', path + location.search + location.hash);
  }

  // The two versions have matching paragraph, figure and list order.
  const units = '.profile, .home-section, .work-card, .writing-item, .publication-entry, ' +
    '.talk-entry, .article-header, .article-hero, .article-toc, .article-body > *, .article-references > li, ' +
    '.sage-article > header, .sage-opening p, .sage-article .section-title, .sage-article details, ' +
    '.sage-article .card, .formula-row, .composer-stepper, .stage-detail-card, .case-tabs, .case-top, ' +
    '.case-grid, .viz-panel, .gallery-tabs, .quickstart-box, .authors-card';
  function capture() {
    const data = {page, at: Date.now(), toc: document.querySelector('.article-toc')?.open};
    document.dispatchEvent(new CustomEvent('language-save', {detail: data}));
    if (!data.guide && scrollY > 32) {
      const top = document.querySelector('.site-header').offsetHeight;
      const list = Array.from(document.querySelectorAll(units));
      let best = Infinity;
      list.forEach((node, index) => {
        const rect = node.getBoundingClientRect();
        if (rect.height && rect.bottom >= top && Math.abs(rect.top - top) < best) {
          best = Math.abs(rect.top - top);
          data.index = index;
          data.offset = rect.top - top;
          data.height = rect.height;
        }
      });
      data.bottom = document.documentElement.scrollHeight - innerHeight - scrollY < 5;
    }
    return data;
  }

  function restore() {
    let data;
    try {
      data = JSON.parse(sessionStorage.getItem(transfer));
      sessionStorage.removeItem(transfer);
    } catch {}
    if (!data || data.page !== page || data.to !== root.lang || Date.now() - data.at > 60000) return;
    const toc = document.querySelector('.article-toc');
    if (toc) toc.open = data.toc;
    if (data.guide) {
      document.dispatchEvent(new CustomEvent('language-restore', {detail: data.guide}));
      return;
    }
    if (data.project) document.dispatchEvent(new CustomEvent('language-restore', {detail: data.project}));
    const item = document.querySelectorAll(units)[data.index];
    if (!data.bottom && !item) return;
    const top = document.querySelector('.site-header').offsetHeight;
    const offset = item && data.offset < 0 ? item.offsetHeight * data.offset / data.height : data.offset;
    const y = data.bottom ? document.documentElement.scrollHeight : scrollY + item.getBoundingClientRect().top - offset - top;
    window.scrollTo({top: y, behavior: 'instant'});
  }

  document.addEventListener('DOMContentLoaded', () => {
    // GitHub Pages serves the same 404 document for any unknown nested URL.
    if (missing && language === 'zh') {
      const copy = document.querySelector('#zh-404');
      if (copy) {
        document.title = copy.dataset.title;
        root.lang = 'zh-CN';
        document.body.innerHTML = JSON.parse(copy.textContent);
        document.querySelector('meta[name="description"]').content = document.querySelector('.page-header p:last-of-type').textContent;
        document.querySelector('link[type="application/atom+xml"]').href = '/zh/feed.xml';
      }
    }
    const link = document.querySelector('.languages a');
    const target = link.lang.slice(0, 2);
    const destination = new URL(missing ? location.href : link.href);
    function refreshLink() {
      destination.search = location.search;
      if (missing) destination.searchParams.set('lang', target);
      else destination.searchParams.delete('lang');
      destination.hash = location.hash;
      link.href = destination.href;
    }
    refreshLink();
    window.addEventListener('hashchange', refreshLink);
    document.addEventListener('language-route', refreshLink);
    link.addEventListener('click', event => {
      refreshLink();
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
      try { localStorage.setItem(preference, target); } catch {}
      const data = capture();
      data.to = link.lang;
      try { sessionStorage.setItem(transfer, JSON.stringify(data)); } catch {}
    });
    // A native fragment scroll runs after parsing. Restore after that and before the next paint.
    requestAnimationFrame(restore);
  });
})();
