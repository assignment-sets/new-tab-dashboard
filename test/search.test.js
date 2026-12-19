import assert from 'node:assert/strict';
import test from 'node:test';
import { destinations, search } from '../docs/search.js';

test('empty search recommends the four main destinations in order', () => {
  assert.deepEqual(search('   ').map(item => item.href), ['#install', '#features', '#shortcuts', '#faq']);
});

test('each title selects its own destination and links are unique', () => {
  assert.equal(new Set(destinations.map(item => item.href)).size, destinations.length);
  for (const item of destinations) assert.equal(search(item.title)[0], item);
});

test('prefixes, aliases, categories and multi-word queries are ranked consistently', () => {
  for (const [query, href] of Object.entries({
    abo: 'about.html', developer: 'about.html', install: '#install', setup: '#install',
    ' CLONE,  Git! ': '#git', 'git clone': '#git', notes: '#scratchpad', timer: '#reminders',
    weather: '#weather', keyboard: '#shortcuts', 'syntax markdown': '#markdown', faq: '#faq',
    'load unpacked': '#install', 'toolbar preview': '#popup', 'local data': '#local-storage',
  })) assert.equal(search(query)[0]?.href, href, query);
  assert.deepEqual(search('privacy').map(item => item.href), ['privacy.html', '#permissions', '#local-storage']);
  assert.ok(search('documentation').some(item => item.href === '#faq'));
});

test('one typo in longer words is tolerated only when no direct match exists', () => {
  for (const query of ['instalation', 'installlation', 'installatoin', 'installatien']) {
    assert.equal(search(query)[0]?.href, '#install', query);
  }
  assert.deepEqual(search('git').map(item => item.title), ['Git installation', 'GitHub', 'Report an issue']);
  assert.deepEqual(search('gti'), []);
});

test('unmatched terms and punctuation produce no spurious results', () => {
  for (const query of ['analytics dashboard', 'privacy weather', '.*[', '<script>', '🪴']) {
    assert.deepEqual(search(query), [], query);
  }
});
