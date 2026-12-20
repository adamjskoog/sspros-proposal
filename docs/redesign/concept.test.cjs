const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
function open(t, query = '') {
  const dom = new JSDOM(read('index.html'), { runScripts: 'outside-only', url: 'https://concept.example/index.html' + query });
  t.after(() => dom.window.close());
  const w = dom.window; w.confirm = () => true; w.eval(read('concept.js'));
  const get = id => w.document.getElementById(id);
  const row = id => get('request-' + id);
  const change = (id, value, event = 'change') => { get(id).value = value; get(id).dispatchEvent(new w.Event(event, { bubbles: true })); };
  const navigate = view => w.document.querySelector('[data-view="' + view + '"]').click();
  return { w, get, row, change, navigate };
}
test('queue prioritizes urgent and overdue work, and view counts agree', t => {
  const { w, get, navigate } = open(t);
  const ids = () => [...get('requests').querySelectorAll('button')].map(item => item.dataset.id);
  assert.deepEqual(ids().slice(0, 3), ['p1', 'p3', 'p7']);
  assert.equal(ids().length, 8);
  assert.equal(get('summary-attention').textContent, '3');
  navigate('attention'); assert.equal(ids().length, 3);
  assert.match(get('result-count').textContent, /^3 of 3/);
  navigate('completed'); assert.deepEqual(ids(), ['p9']);
  assert.equal(w.document.querySelector('[data-view="completed"]').getAttribute('aria-current'), 'page');
});
test('working reply survives reassignment, closing, filters, and reopening', t => {
  const { get, row, change, navigate } = open(t);
  change('draft', 'Edited reply to preserve.', 'input');
  change('owner', 'Alex');
  assert.equal(get('draft').value, 'Edited reply to preserve.');
  get('close-detail').click();
  navigate('review'); row('p2').click();
  assert.equal(get('owner').value, 'Alex');
  assert.equal(get('draft').value, 'Edited reply to preserve.');
});
test('approval is not delivery and editing invalidates the approved revision', t => {
  const { get, row, change } = open(t);
  get('approve-draft').click();
  assert.match(row('p2').textContent, /Approved · not sent/);
  assert.equal(get('approve-draft').disabled, true);
  change('draft', 'A newly edited reply.', 'input');
  assert.match(row('p2').textContent, /Review draft/);
  assert.equal(get('approve-draft').disabled, false);
  assert.match(get('activity-list').textContent, /previous approval cleared/);
});
test('urgent callback stays open and has no reply editor', t => {
  const { get, row, change, navigate } = open(t);
  row('p1').click();
  assert.equal(get('reply-section').hidden, true);
  change('callback-outcome', 'attempted'); get('record-callback').click();
  assert.match(get('next-action-text').textContent, /No answer/);
  navigate('attention'); assert.ok(row('p1'));
  navigate('completed'); assert.equal(row('p1'), null);
});
test('a follow-up requires an owner and appears in the follow-up queue', t => {
  const { w, get, row, change, navigate } = open(t);
  row('p7').click();
  change('followup-action', 'Ask for project notes.', 'input');
  change('followup-date', '2027-01-18', 'input');
  const submit = () => get('followup-form').dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true }));
  submit(); assert.match(get('followup-feedback').textContent, /Choose an owner/);
  change('owner', 'Sam'); submit();
  navigate('followups'); assert.ok(row('p7'));
  row('p7').click(); assert.equal(get('next-action-text').textContent, 'Ask for project notes.');
  assert.equal(get('followup-date').value, '2027-01-18');
});
test('combined filters have a useful no-match recovery and summaries clear filters', t => {
  const { w, get, change } = open(t);
  change('channel', 'Phone'); change('search', 'unmatched phrase', 'input');
  assert.equal(get('empty-state').hidden, false);
  get('clear-filters').click(); assert.equal(get('requests').children.length, 8);
  change('channel', 'Phone');
  w.document.querySelector('[data-summary="review"]').click();
  assert.equal(get('channel').value, 'all');
  assert.equal(get('requests').children.length, 4);
});
test('new example text is safe, unassigned, and clearly awaiting manual review', t => {
  const { w, get } = open(t);
  get('add-example').click();
  get('new-name').value = '<b>Example person</b>';
  get('new-message').value = '<img src=x onerror=alert(1)> Please review this fictional message.';
  get('new-form').dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true }));
  assert.equal(get('original-message').querySelector('img'), null);
  assert.match(get('original-message').textContent, /<img/);
  assert.equal(get('owner').value, 'Unassigned');
  assert.match(get('activity-list').textContent, /No AI classification/);
});
test('connections are proposals and deep links open the intended example', t => {
  const { get, navigate } = open(t, '?request=p2');
  assert.match(get('detail-title').textContent, /Office build-out/);
  navigate('connections');
  assert.equal(get('connections-view').hidden, false);
  assert.equal(get('inbox-view').hidden, true);
  assert.equal(get('connections-view').querySelectorAll('.status-pill').length, 4);
  assert.ok([...get('connections-view').querySelectorAll('.status-pill')].every(node => node.textContent === 'Planned'));
});
