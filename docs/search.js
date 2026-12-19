// The first four destinations double as the recommendations, in display order.
const repository = 'https://github.com/assignment-sets/new-tab-dashboard';
export const destinations = [
  ['Installation guide', '#install', 'Get started', 'download', 'setup set up download chrome zip load unpacked extension how to install'],
  ['Explore features', '#features', 'Overview', 'grid', 'overview tools'],
  ['Keyboard shortcuts', '#shortcuts', 'Documentation', 'keyboard', 'hotkeys controls context menus keys docs'],
  ['Frequently asked questions', '#faq', 'Documentation', 'help', 'faq help troubleshooting updates updating offline sync notifications tests web store docs'],
  ['Home', '#top', 'Overview', 'home', 'homepage new tab dashboard'],
  ['Interactive demo', '#demo', 'Overview', 'window', 'preview try playground dashboard tasks todo new tab'],
  ['Toolbar popup', '#popup', 'Overview', 'window', 'extension popup toolbar preview tasks'],
  ['Clock & weather', '#weather', 'Features', 'sun', 'time date forecast temperature pixel open meteo'],
  ['Reminders', '#reminders', 'Features', 'bell', 'timer alarm notification chime'],
  ['Scratchpad', '#scratchpad', 'Features', 'note', 'notes markdown editor'],
  ['Pinned sites', '#pins', 'Features', 'pin', 'bookmarks shortcuts favorites links'],
  ['Git installation', '#git', 'Get started', 'terminal', 'git clone repository terminal setup install'],
  ['Privacy Policy', 'privacy.html', 'Page', 'file', 'personal data'],
  ['Privacy & permissions', '#permissions', 'Documentation', 'shield', 'storage access permissions docs'],
  ['Markdown syntax', '#markdown', 'Documentation', 'code', 'formatting syntax limits notes scratchpad'],
  ['Local storage & privacy', '#local-storage', 'Overview', 'lock', 'offline tracking data accounts'],
  ['About', 'about.html', 'Page', 'info', 'author creator maintainer developer gourab mondal'],
  ['Contact', 'contact.html', 'Page', 'mail', 'email support feedback'],
  ['Cookie Policy', 'cookies.html', 'Page', 'file', 'cookies'],
  ['Terms & license', 'terms.html', 'Page', 'file', 'mit legal license'],
  ['GitHub', repository, 'Project', 'code', 'source code repository open source'],
  ['Report an issue', repository + '/issues', 'Project', 'help', 'bug issue feedback github'],
].map(([title, href, category, icon, keywords]) => ({ title, href, category, icon, keywords }));

export function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

const index = destinations.map(item => ({
  item,
  title: normalize(item.title),
  aliases: normalize(item.keywords),
  category: normalize(item.category),
}));

// Allow one insertion, deletion, substitution or adjacent transposition.
function nearMatch(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) return nearMatch(b, a);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

function scoreTerm({ title, aliases, category }, term, fuzzy) {
  if (title.startsWith(term)) return 10;
  if (title.includes(term)) return 8;
  if (aliases.includes(term)) return 6;
  if (category.includes(term)) return 3;
  if (fuzzy && term.length >= 5 && (title + ' ' + aliases).split(' ').some(word => nearMatch(term, word))) return 1;
  return 0;
}

export function search(query) {
  const phrase = normalize(query);
  if (!query.trim()) return destinations.slice(0, 4);
  if (!phrase) return [];
  const terms = [...new Set(phrase.split(' '))];
  function rank(fuzzy) {
    return index.map(entry => {
      const scores = terms.map(term => scoreTerm(entry, term, fuzzy));
      if (scores.includes(0)) return null;
      const bonus = entry.title === phrase ? 100 : entry.title.startsWith(phrase) ? 20 : 0;
      return { item: entry.item, score: bonus + scores.reduce((sum, n) => sum + n, 0) };
    }).filter(Boolean).sort((a, b) => b.score - a.score).map(result => result.item);
  }
  const matches = rank(false);
  return matches.length ? matches : rank(true);
}
