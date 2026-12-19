import { normalize, search } from './search.js';

const icons = {
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  close: 'M6 6l12 12M18 6 6 18',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  keyboard: 'M2 5h20v14H2zM6 9h.2M10 9h.2M14 9h.2M18 9h.2M6 12h.2M10 12h.2M14 12h.2M18 12h.2M8 15h8',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 5 2.2Q12 12.5 12 14m0 3h.1',
  home: 'M3 10l9-8 9 8v11h-6v-7H9v7H3z',
  window: 'M3 4h18v16H3zM3 9h18M6 6.5h.1',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  bell: 'M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3zM10 20q2 3 4 0',
  note: 'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8m-8 4h5',
  pin: 'M6 3h12v18l-6-5-6 5z',
  terminal: 'M4 5l7 7-7 7m9 0h7',
  shield: 'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
  code: 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10h.1',
  mail: 'M2 5h20v14H2zM2 5l10 8L22 5',
  file: 'M5 3h9l5 5v13H5zM14 3v5h5M9 12h6m-6 4h6',
  enter: 'M20 5v10H4m5-5-5 5 5 5',
};

function icon(name) {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
}

function highlight(label, query) {
  const terms = normalize(query);
  if (!terms) return document.createTextNode(label);
  // Only normalized ASCII words enter this pattern, never raw user input.
  const pattern = new RegExp('(' + terms.split(' ').join('|') + ')', 'ig');
  const fragment = document.createDocumentFragment();
  label.split(pattern).forEach((part, i) => {
    if (i % 2) {
      const mark = document.createElement('mark');
      mark.textContent = part;
      fragment.append(mark);
    } else fragment.append(part);
  });
  return fragment;
}

export function initPalette(closeMenu, navigate) {
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'search-trigger';
  trigger.setAttribute('aria-label', 'Search site');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-keyshortcuts', mac ? 'Meta+k' : 'Control+k');
  trigger.title = mac ? 'Search site (⌘K)' : 'Search site (Ctrl+K)';
  trigger.innerHTML = icon('search');
  document.querySelector('.nav-actions').prepend(trigger);

  const dialog = document.createElement('dialog');
  dialog.className = 'palette';
  dialog.setAttribute('aria-label', 'Search site');
  dialog.innerHTML = `
    <div class="palette-header">
      ${icon('search')}
      <input autofocus role="combobox" aria-label="Search pages, features and guides"
        aria-autocomplete="list" aria-expanded="true" aria-controls="search-results"
        maxlength="120"
        autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
      <button class="palette-clear" aria-label="Clear search">${icon('close')}</button>
      <button class="palette-close" aria-label="Close search"><kbd>Esc</kbd><span>Close</span></button>
    </div>
    <div class="palette-body">
      <div class="palette-heading"><span id="results-label"></span><span class="palette-count"></span></div>
      <div id="search-results" role="listbox" aria-labelledby="results-label"></div>
      <div class="palette-empty" hidden>
        <svg viewBox="0 0 20 20" width="52" height="52" aria-hidden="true" fill="currentColor">
          <path d="M5 1h6v2H5zM3 3h2v2H3zm8 0h2v2h-2zM1 5h2v6H1zm12 0h2v6h-2zM3 11h2v2H3zm8 0h2v2h-2zM5 13h6v2H5zm8 0h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2z"/>
          <path fill="var(--blue)" d="M6 6h1v2H6zm3 0h1v2H9zm-3 4h4v1H6z"/>
        </svg>
        <p>No matching results</p>Try “install”, “notes” or “privacy”
        <button>Clear search</button>
      </div>
    </div>
    <div class="palette-hints" aria-hidden="true">
      <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span><span><kbd>Esc</kbd> Close</span>
    </div>
    <span class="visually-hidden" role="status"></span>`;
  document.body.append(dialog);

  const input = dialog.querySelector('input');
  const compact = matchMedia('(max-width: 540px)');
  const syncPrompt = () => {
    input.placeholder = compact.matches ? 'Search the site…' : 'Search pages, features and guides…';
  };
  compact.addEventListener('change', syncPrompt);
  syncPrompt();
  const body = dialog.querySelector('.palette-body');
  const list = dialog.querySelector('[role=listbox]');
  const empty = dialog.querySelector('.palette-empty');
  const clear = dialog.querySelector('.palette-clear');
  const status = dialog.querySelector('[role=status]');
  let results = [];
  let active = -1;

  function select(index, scroll = false) {
    if (index === active) return;
    list.children[active]?.setAttribute('aria-selected', 'false');
    active = index;
    const option = list.children[index];
    option.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', option.id);
    if (scroll) option.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  function render() {
    const animate = dialog.open && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const previousHeight = animate ? body.offsetHeight : 0;
    const query = input.value.trim();
    const mode = query ? 'Search results' : 'Recommended';
    results = search(query);
    clear.hidden = !input.value;
    empty.hidden = results.length > 0;
    dialog.querySelector('.palette-heading').hidden = !results.length;
    dialog.querySelector('#results-label').textContent = mode;
    dialog.querySelector('.palette-count').textContent = query ? results.length : '';
    status.textContent = results.length ? `${mode}, ${results.length} available` : 'No matching results';
    input.removeAttribute('aria-activedescendant');
    active = -1;
    list.replaceChildren(...results.map((item, index) => {
      const option = document.createElement('div');
      option.id = 'search-option-' + index;
      option.className = 'palette-option';
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.innerHTML = `${icon(item.icon)}<span></span><small></small>${icon('enter')}`;
      option.querySelector('span').append(highlight(item.title, query));
      option.querySelector('small').textContent = item.category;
      option.addEventListener('pointermove', e => {
        if (e.pointerType === 'mouse') select(index);
      });
      option.addEventListener('click', () => openResult(item));
      return option;
    }));
    list.scrollTop = 0;
    if (results.length) select(0);
    if (animate) {
      body.getAnimations().forEach(animation => animation.cancel());
      const height = body.offsetHeight;
      if (previousHeight !== height) {
        body.animate([{ height: previousHeight + 'px' }, { height: height + 'px' }], { duration: 150, easing: 'ease-out' });
      }
      if (body.dataset.mode !== mode) body.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 120 });
    }
    body.dataset.mode = mode;
  }

  function reset() {
    input.value = '';
    render();
    if (dialog.open) input.focus();
  }

  // The on-screen keyboard can shrink the visual viewport without changing dvh.
  function fitViewport() {
    if (dialog.open && window.visualViewport) {
      dialog.style.setProperty('--visible-height', window.visualViewport.height + 'px');
    }
  }
  window.visualViewport?.addEventListener('resize', fitViewport);

  function open() {
    closeMenu();
    reset();
    dialog.showModal();
    fitViewport();
  }

  function openResult(item) {
    dialog.close();
    navigate(item.href);
  }

  trigger.addEventListener('click', open);
  clear.addEventListener('click', reset);
  empty.querySelector('button').addEventListener('click', reset);
  dialog.querySelector('.palette-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    // Escape dismisses this dialog without changing the demo underneath.
    if (event.key === 'Escape') event.stopPropagation();
  });
  input.addEventListener('input', render);
  input.addEventListener('keydown', event => {
    if (event.isComposing || !results.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      select((active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length, true);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      openResult(results[active]);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.isComposing || event.altKey || event.shiftKey || !(event.ctrlKey || event.metaKey) ||
        event.key.toLowerCase() !== 'k') return;
    if (!dialog.open && event.target.closest('input,textarea,[contenteditable]')) return;
    event.preventDefault();
    if (event.repeat) return;
    if (dialog.open) dialog.close();
    else open();
  });
}
