/* KOL Scout case-study localization. Original Korean content stays in kol-scout.html. */
(() => {
  'use strict';
  const root = document.documentElement;
  const localeButton = (document.getElementById('language-switch') || document.createElement('button'));
  const entries = [];

  function html(selector, english) {
    const node = document.querySelector(selector);
    if (!node) throw new Error('KOL Scout i18n: missing ' + selector);
    entries.push({node, property: 'innerHTML', korean: node.innerHTML, english});
  }
  function attribute(selector, name, english) {
    const node = document.querySelector(selector);
    if (!node) throw new Error('KOL Scout i18n: missing ' + selector);
    entries.push({node, property: 'attribute', name, korean: node.getAttribute(name), english});
  }
  function leadingText(selector, english) {
    const node = document.querySelector(selector);
    if (!node?.firstChild || node.firstChild.nodeType !== Node.TEXT_NODE) {
      throw new Error('KOL Scout i18n: missing text in ' + selector);
    }
    entries.push({node: node.firstChild, property: 'nodeValue', korean: node.firstChild.nodeValue, english});
  }

  attribute('meta[name="description"]', 'content',
    'How I built and operated an influencer outreach workflow, automating KOL discovery and partnership messages, then expanding from Japan to group buying in Taiwan.');
  attribute('.header-brand', 'aria-label', 'Go to portfolio home');
  attribute('.detail-nav', 'aria-label', 'Main navigation');
  html('.detail-nav .back-link:first-child', '← All projects');
  attribute('.project-facts', 'aria-label', 'Project details');
  html('.project-heading .subtitle', 'AI agent for influencer discovery and personalized outreach');
  html('.project-fact:nth-child(1) dt', 'Project');
  html('.project-fact:nth-child(1) dd', 'Influencer outreach automation');
  html('.project-fact:nth-child(2) dt', 'My role');
  html('.project-fact:nth-child(2) dd', 'Planning, coding, outreach');
  html('.project-fact:nth-child(3) dt', 'Period');
  html('.project-fact:nth-child(3) dd', 'Jun–Sep 2026');
  if (document.querySelector('.project-facts__link')) leadingText('.project-facts__link', 'View live service\n              ');
  if (document.querySelector('.project-facts__link')) attribute('.project-facts__link', 'aria-label', 'Open KOL Scout in a new tab');
  attribute('.demo-shell > img', 'alt', 'KOL Scout dashboard showing candidate activity, Japanese and Taiwanese influencer lists, and the Scout chat');
  attribute('#scout-motion', 'title', 'V3 influencer seeding agent demonstration');
  if (document.querySelector('.hero-media figcaption')) html('.hero-media figcaption', 'V3 influencer seeding agent interface');

  document.querySelectorAll("[data-case-copy]").forEach(node => entries.push({node, property: "textContent", korean: node.textContent, english: node.dataset.caseEn}));

  attribute('nav[data-project-navigation]', 'aria-label', 'Explore other projects');
  html('nav[data-project-navigation] .project-list-link', 'All projects ↗');

  const koreanTitle = document.title;
  const englishTitle = 'KOL Scout | Dongho Park Portfolio';

  function applyLanguage(nextLanguage) {
    const english = nextLanguage === 'en';
    root.lang = english ? 'en' : 'ko';
    document.title = english ? englishTitle : koreanTitle;
    for (const entry of entries) {
      const value = english ? entry.english : entry.korean;
      if (entry.property === 'attribute') {
        if (value === null) entry.node.removeAttribute(entry.name);
        else entry.node.setAttribute(entry.name, value);
      } else entry.node[entry.property] = value;
    }
    localeButton.setAttribute('aria-pressed', String(english));
    localeButton.setAttribute('aria-label', english ? 'Switch to Korean' : 'Switch to English');
    localeButton.title = english ? 'Switch to Korean' : 'Switch to English';
    const light = root.dataset.theme === 'light';
    document.getElementById('theme-switch').setAttribute('aria-label', english
      ? (light ? 'Switch to dark mode' : 'Switch to light mode')
      : (light ? '블랙 모드로 전환' : '화이트 모드로 전환'));
    try { localStorage.setItem('portfolio-language', english ? 'en' : 'ko'); } catch (_) {}
  }

  let language = root.lang === 'en' ? 'en' : 'ko';
  localeButton.addEventListener('click', () => {
    language = language === 'ko' ? 'en' : 'ko';
    applyLanguage(language);
  });
  window.addEventListener('pageshow', () => {
    let stored;
    try { stored = localStorage.getItem('portfolio-language'); } catch (_) {}
    if (stored === 'en' || stored === 'ko') language = stored;
    applyLanguage(language);
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== 'portfolio-language') return;
    language = event.newValue === 'en' ? 'en' : 'ko';
    applyLanguage(language);
  });
  applyLanguage(language);
})();
