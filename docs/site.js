import { initInstallCopy } from './install-copy.js';
import { initPalette } from './palette.js';

// 1. Sticky Header & Mobile Drawer
function initNavigation() {
  const header = document.querySelector('#site-header');
  const toggle = document.querySelector('#mobile-menu-toggle');
  const mobileMenu = document.querySelector('#mobile-menu');

  const syncScrollHairline = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 4);
  };
  syncScrollHairline();
  window.addEventListener('scroll', syncScrollHairline, { passive: true });

  const setMenuOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    mobileMenu.hidden = !open;
  };

  initPalette(() => setMenuOpen(false), navigate);

  toggle.addEventListener('click', () => {
    setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileMenu.hidden) {
      setMenuOpen(false);
      toggle.focus();
    }
  });

  window.matchMedia('(min-width: 768px)').addEventListener('change', (event) => {
    if (event.matches && !mobileMenu.hidden) setMenuOpen(false);
  });
}

// Resolve from the shared script, including on a 404 at an arbitrary depth.
function navigate(href) {
  if (href.startsWith('#') && document.getElementById('demo')) {
    if (location.hash === href) revealSection();
    else location.hash = href;
    return;
  }
  const destination = new URL(href.startsWith('#') ? 'index.html' + href : href, import.meta.url);
  if (destination.origin !== location.origin) window.open(destination, '_blank', 'noopener,noreferrer');
  else location.assign(destination);
}

// Reuse the existing tab controls before scrolling to the requested content.
const tabRoutes = {
  '#demo': ['stage-tab-newtab', 'demo'],
  '#popup': ['stage-tab-popup', 'demo'],
  '#install': ['install-tab-zip', 'install'],
  '#git': ['install-tab-git', 'install'],
  '#permissions': ['docs-tab-privacy', 'docs'],
  '#shortcuts': ['docs-tab-syntax', 'docs'],
  '#markdown': ['docs-tab-syntax', 'markdown'],
  '#faq': ['docs-tab-faq', 'docs'],
};

function revealSection() {
  const [tab, destination] = tabRoutes[location.hash] ?? [null, location.hash.slice(1)];
  const target = document.getElementById(destination);
  if (!target?.matches('section, article, #demo, #markdown')) return;
  const control = tab && document.getElementById(tab);
  control?.click();
  const focusTarget = control && destination !== 'markdown'
    ? control
    : target.querySelector('h1, h2, h3') ?? target;
  if (focusTarget !== control) focusTarget.tabIndex = -1;
  focusTarget.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start' });
}

if (document.getElementById('demo')) {
  document.addEventListener('DOMContentLoaded', revealSection);
  window.addEventListener('hashchange', revealSection);
}

initNavigation();
initInstallCopy();

const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
if (links.length) {
  const sections = links.map(link => document.querySelector(link.hash));
  const updateIndicator = () => {
    const active = sections.findLastIndex(section => section.getBoundingClientRect().top <= 120);
    links.forEach((link, index) => {
      if (active === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const current = links[active];
    if (current) {
      current.parentElement.style.setProperty('--left', current.offsetLeft + 'px');
      current.parentElement.style.setProperty('--width', current.offsetWidth + 'px');
    }
  };
  window.addEventListener('scroll', updateIndicator, { passive: true });
  window.addEventListener('resize', updateIndicator);
  document.fonts.ready.then(updateIndicator);
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.bento-tile, .privacy-band, .closing').forEach(el => observer.observe(el));
}

const wordmark = document.querySelector('.wordmark');
const spotlight = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');

if (wordmark) {
  wordmark.dataset.text = wordmark.textContent;
  wordmark.addEventListener('pointermove', event => {
    if (!spotlight.matches || event.pointerType === 'touch') return;
    const rect = wordmark.getBoundingClientRect();
    wordmark.style.setProperty('--light-x', `${event.clientX - rect.left}px`);
    wordmark.style.setProperty('--light-y', `${event.clientY - rect.top}px`);
    wordmark.classList.add('lit');
  });

  const dim = () => wordmark.classList.remove('lit');
  wordmark.addEventListener('pointerleave', dim);
  wordmark.addEventListener('pointercancel', dim);
  spotlight.addEventListener('change', dim);
}
