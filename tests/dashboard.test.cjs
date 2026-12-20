const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const { sortMessage } = require('../sorter.js');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const savedResults = () => JSON.parse(read('eval-results.js').replace(/^[^{]*/, '').replace(/;?\s*$/, ''));
const KEY = 'sspros-dashboard-v2';

let counter = 0;
function open({ query = '', recorded = true, results, storage, legacy, brokenStorage = false, mobile = false } = {}) {
  const dom = new JSDOM(read('dashboard.html'), { runScripts: 'outside-only', url: `https://t${++counter}.example.test/dashboard.html${query}` });
  const w = dom.window;
  if (brokenStorage) Object.defineProperty(w, 'localStorage', { get() { throw new Error('blocked'); } });
  else if (storage) w.localStorage.setItem(KEY, JSON.stringify(storage));
  if (legacy) w.localStorage.setItem('sspros-dashboard-v1', JSON.stringify(legacy));
  w.matchMedia = () => ({ matches: mobile, addEventListener() {} });
  if (results) w.EVAL_RESULTS = results;
  else if (recorded) w.eval(read('eval-results.js'));
  w.eval(read('sorter.js'));
  w.eval(read('dashboard-data.js'));
  w.eval(read('dashboard-state.js'));
  w.eval(read('dashboard.js'));
  const get = id => w.document.getElementById(id);
  const ids = lane => [...get('requests').querySelectorAll('.request-row')].map(c => c.dataset.id).filter(id => !lane || (lane === 'urgent' ? w.Dashboard.item(id).urgent : w.Dashboard.item(id).department === lane && !w.Dashboard.item(id).urgent));
  const click = id => w.document.querySelector(`.request-row[data-id="${id}"]`).click();
  const change = (id, value) => { get(id).value = value; get(id).dispatchEvent(new w.Event('change', { bubbles: true })); };
  const submit = id => get(id).dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
  const stored = () => JSON.parse(w.localStorage.getItem(KEY));
  return { dom, w, get, ids, click, change, submit, stored };
}
const closeAll = (t, ...doms) => t.after(() => doms.forEach(d => d.window.close()));

/* ---------- Sorting rules ---------- */
test('the safety check sends hazards to a person, in English and Spanish', () => {
  for (const text of ['The outlet sparked and smells like burning plastic', 'Hola, huele a quemado cerca del panel', 'Water is dripping onto the breaker panel', 'I got a shock from the light switch']) {
    const r = sortMessage(text);
    assert.equal(r.lane, 'urgent', text);
    assert.equal(r.draft, null, 'no automatic reply for hazards');
    assert.ok(r.hazards.length);
  }
});

test('ordinary messages go to the right lane with honest missing details', () => {
  const quote = sortMessage('Need a quote for four EV chargers at our office in Orlando next month');
  assert.equal(quote.lane, 'electrical'); assert.deepEqual(quote.missing, []);
  const vague = sortMessage('Do you install generators? How much?');
  assert.equal(vague.lane, 'comms'); assert.deepEqual(vague.missing, ['location', 'timing']);
  assert.match(vague.draft, /city or ZIP/);
  const web = sortMessage('Your Google listing has the wrong hours');
  assert.equal(web.lane, 'web'); assert.deepEqual(web.missing, []);
  assert.equal(sortMessage('   '), null);
});

/* ---------- Board ---------- */
test('the inbox retains the saved and written examples with urgent work first', t => {
  const { dom, get, ids } = open(); closeAll(t, dom);
  assert.deepEqual(new Set(ids('urgent')), new Set(['C21', 'C25', 'C26', 'P1']));
  assert.deepEqual(new Set(ids('electrical')), new Set(['C01', 'C34', 'E1', 'E2']));
  assert.deepEqual(new Set(ids('comms')), new Set(['C18', 'C37', 'P2', 'T1']), 'done items are hidden by default');
  assert.deepEqual(new Set(ids('web')), new Set(['W1', 'W2', 'W3']));
  assert.equal(get('summary-attention').textContent, '5');
  assert.equal(get('summary-followups').textContent, '3');
  assert.equal(ids()[0], 'C26');
  assert.equal(get('saved-note').hidden, true);
  assert.equal(get('panel').hidden, true);
});

test('a saved card shows the exact recorded AI answer', t => {
  const { dom, w, get } = open({ query: '?case=C01' }); closeAll(t, dom);
  const source = w.EVAL_RESULTS.cases.find(c => c.id === 'C01').handoff;
  assert.equal(get('panel').hidden, false);
  assert.equal(get('panel-kind').textContent, 'Saved AI answer');
  assert.equal(get('panel-service').textContent, source.service_summary);
  assert.equal(get('panel-next').textContent, source.next_action);
  assert.equal(get('f-draft').value, source.draft_reply);
  assert.equal(get('f-assignee').value, 'estimator');
});

test('urgent contact outcomes remain open until an explicit resolution', t => {
  const { dom, get, click } = open(); closeAll(t, dom);
  click('P1');
  assert.equal(get('panel-kind').textContent, 'Written example');
  assert.equal(get('draft-block').hidden, true);
  assert.match(get('no-draft').textContent, /handles contact directly/);
  assert.equal(get('callback-section').hidden, false);
  get('callback-outcome').value = 'attempted';
  get('btn-called').click();
  assert.equal(get('summary-attention').textContent, '5');
  assert.match(get('panel-log').textContent, /Contact attempted; no answer/);
});

test('approving an edited reply updates status, history, and saved state', t => {
  const { dom, w, get, click, stored } = open(); closeAll(t, dom);
  click('T1');
  get('f-draft').value = 'Hi Maria, Thursday works. See you then.';
  get('btn-approve').click();
  const card = w.document.querySelector('.request-row[data-id="T1"]');
  assert.match(card.textContent, /Approved · not sent/);
  assert.match(get('panel-log').textContent, /Reply approved by Alex \(edited\)\. Example only; nothing was sent\./);
  assert.equal(stored().overrides.T1.draft, 'Hi Maria, Thursday works. See you then.');
  assert.equal(get('btn-approve').disabled, true);
  assert.match(get('toast').textContent, /Approved/);
});

test('reassigning, moving lanes, escalating, and notes are all logged', t => {
  const { dom, get, ids, click, change, submit } = open(); closeAll(t, dom);
  click('W2');
  change('f-assignee', 'owner');
  assert.match(get('panel-log').textContent, /Assigned to Owner/);
  change('f-lane', 'comms');
  assert.ok(ids('comms').includes('W2'));
  get('btn-escalate').click();
  assert.ok(ids('urgent').includes('W2'));
  get('f-note').value = 'Owner says we close at 5.';
  submit('note-form');
  assert.match(get('panel-note-list').textContent, /we close at 5/);
  assert.equal(get('f-note').value, '');
});

test('channel, search, and completed views narrow the inbox', t => {
  const { dom, w, get, ids } = open(); closeAll(t, dom);
  get('channel').value = 'phone'; get('channel').dispatchEvent(new w.Event('change'));
  assert.deepEqual(ids('urgent'), ['P1']);
  assert.deepEqual(ids('comms'), ['P2']);
  assert.equal(ids('web').length, 0);
  get('channel').value = 'all'; get('channel').dispatchEvent(new w.Event('change'));
  get('search').value = 'lakeland'; get('search').dispatchEvent(new w.Event('input'));
  assert.deepEqual(ids('electrical'), ['E1']);
  assert.match(get('result-count').textContent, /Showing 1 of 15/);
  get('search').value = ''; get('search').dispatchEvent(new w.Event('input'));
  w.document.querySelector('[data-view="completed"]').click();
  assert.ok(ids('comms').includes('T2') && ids('comms').includes('C36'));
});

test('the new-message form validates, sorts, and opens the new item', t => {
  const { dom, w, get, submit, ids, stored } = open(); closeAll(t, dom);
  get('open-new').click();
  submit('new-form');
  assert.equal(get('n-error').hidden, false);
  assert.equal(get('n-from').getAttribute('aria-invalid'), 'true');
  w.document.querySelector('[data-example^="phone|Linda"]').click();
  submit('new-form');
  const added = stored().added[0];
  assert.equal(added.urgent, true);
  assert.ok(ids('urgent').includes(added.id));
  assert.equal(get('panel-kind').textContent, 'Sorted in your browser');
  assert.match(get('panel-notes').textContent, /“sparks”/);
  assert.equal(get('summary-attention').textContent, '6');
  assert.match(get('toast').textContent, /flagged for urgent human review/);
});

test('typed text is shown as text, never as HTML', t => {
  const { dom, w, get, submit } = open(); closeAll(t, dom);
  get('open-new').click();
  get('n-from').value = '<b>Mallory</b>';
  get('n-message').value = '<img src=x onerror=alert(1)> please call about the panel in Tampa tomorrow';
  submit('new-form');
  assert.equal(get('panel-message').querySelector('img'), null);
  assert.match(get('panel-message').textContent, /<img src=x/);
  assert.equal(w.document.querySelector('.request-row b'), null);
});

test('team names can be set and show across the board', t => {
  const { dom, w, get, submit, click } = open(); closeAll(t, dom);
  get('open-team').click();
  get('team-form').elements.estimator.value = 'Rick';
  submit('team-form');
  assert.match(get('owner-filter').textContent, /Rick/);
  click('E1');
  assert.match(get('f-assignee').selectedOptions[0].textContent, /Rick · Estimator/);
  assert.match(w.document.querySelector('.request-row[data-id="E1"]').textContent, /Rick/);
});

test('reset restores the original example', t => {
  const { dom, get, click, ids } = open({ legacy: { overrides: { T1: { lane: 'urgent', log: [] } }, added: [], team: { office: 'Pat' } } }); closeAll(t, dom);
  assert.ok(ids('urgent').includes('T1'));
  assert.match(get('owner-filter').textContent, /Pat/);
  click('T1');
  get('reset').click();
  assert.ok(get('reset-dialog').hasAttribute('open'));
  get('confirm-reset').click();
  assert.ok(ids('comms').includes('T1'));
  assert.match(get('owner-filter').textContent, /Alex/);
  assert.equal(get('panel').hidden, true);
});

test('the dashboard still works when browser storage is blocked or corrupt', t => {
  const blocked = open({ brokenStorage: true });
  const corrupt = open({ storage: 'not an object' });
  closeAll(t, blocked.dom, corrupt.dom);
  assert.equal(blocked.ids('urgent').length, 4);
  blocked.click('T1'); blocked.get('btn-approve').click();
  assert.match(blocked.w.document.querySelector('.request-row[data-id="T1"]').textContent, /Approved · not sent/);
  assert.equal(blocked.get('storage-note').hidden, false);
  assert.equal(corrupt.ids('urgent').length, 4);
});

test('without saved answers, only written examples show and the page says so', t => {
  const { dom, get, ids } = open({ recorded: false }); closeAll(t, dom);
  assert.deepEqual(ids('urgent'), ['P1']);
  assert.equal(get('saved-note').hidden, false);
});

test('saved model text is inserted as text', t => {
  const fixture = savedResults();
  fixture.cases.find(c => c.id === 'C01').inquiry = '<script>alert(1)</script> office build-out';
  const { dom, get } = open({ results: fixture, query: '?case=C01' }); closeAll(t, dom);
  assert.equal(get('panel-message').children.length, 0);
  assert.match(get('panel-message').textContent, /<script>/);
});

test('Escape closes the panel and returns focus to the card', t => {
  const { dom, w, get, click } = open(); closeAll(t, dom);
  click('E1');
  w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(get('panel').hidden, true);
  assert.equal(w.document.activeElement.dataset.id, 'E1');
});

test('draft edits survive assignment, navigation, and reload without changing recorded output', t => {
  const a = open({ query: '?case=C01' }); closeAll(t, a.dom);
  const original = a.get('original-draft').textContent;
  a.get('f-draft').value = 'Please send the floor plan for review.';
  a.get('f-draft').dispatchEvent(new a.w.Event('input'));
  a.change('f-assignee', 'office');
  a.click('E1'); a.click('C01');
  assert.equal(a.get('f-draft').value, 'Please send the floor plan for review.');
  const b = open({ query: '?case=C01', storage: a.stored() }); closeAll(t, b.dom);
  assert.equal(b.get('f-draft').value, 'Please send the floor plan for review.');
  assert.equal(b.get('original-draft').textContent, original);
  assert.equal(b.w.Dashboard.item('C01').receivedAt, a.w.Dashboard.item('C01').receivedAt);
});

test('editing approval returns a draft to review without implying a sent message', t => {
  const a = open({ query: '?case=C01' }); closeAll(t, a.dom);
  a.get('btn-approve').click(); assert.equal(a.w.Dashboard.item('C01').status, 'approved');
  a.get('f-draft').value = 'A revised message.'; a.get('f-draft').dispatchEvent(new a.w.Event('input'));
  assert.equal(a.w.Dashboard.item('C01').status, 'waiting_us');
  assert.match(a.get('panel-log').textContent, /previous approval cleared/);
  assert.equal(a.get('btn-approve').disabled, false);
});

test('urgent priority survives department changes and closure requires an outcome', t => {
  const a = open({ query: '?case=P1' }); closeAll(t, a.dom);
  a.change('f-lane', 'comms'); assert.equal(a.w.Dashboard.item('P1').urgent, true);
  a.change('f-status', 'waiting_customer'); assert.equal(a.w.Dashboard.item('P1').status, 'new');
  a.submit('close-form'); assert.equal(a.get('close-error').hidden, false);
  a.get('f-resolution').value = 'Qualified lead handled the concern and recorded the disposition.'; a.submit('close-form');
  assert.equal(a.w.Dashboard.item('P1').status, 'done');
  a.get('btn-reopen').click();
  assert.equal(a.w.Dashboard.item('P1').status, 'new');
  assert.equal(a.w.Dashboard.item('P1').urgent, true);
});

test('follow-ups validate owner and date, persist, and do not rewrite the original next action', t => {
  const a = open({ query: '?case=C01' }); closeAll(t, a.dom);
  const original = a.get('original-next').textContent;
  a.change('f-assignee', 'unassigned');
  a.get('f-next').value = 'Ask for the floor plan.'; a.get('f-due').value = '2027-01-18T10:30';
  a.submit('followup-form'); assert.match(a.get('followup-error').textContent, /Choose an owner/);
  a.change('f-assignee', 'office');
  a.get('f-next').value = 'Ask for the floor plan.'; a.get('f-due').value = '';
  a.submit('followup-form'); assert.equal(a.get('f-due').getAttribute('aria-invalid'), 'true');
  a.get('f-due').value = '2027-01-18T10:30'; a.submit('followup-form');
  assert.equal(a.get('followup-error').hidden, true);
  assert.equal(a.w.Dashboard.item('C01').nextAction, 'Ask for the floor plan.');
  assert.equal(a.get('original-next').textContent, original);
  a.w.document.querySelector('[data-view="followups"]').click(); assert.ok(a.ids().includes('C01'));
  const b = open({ query: '?case=C01', storage: a.stored() }); closeAll(t, b.dom);
  assert.equal(b.get('f-due').value, '2027-01-18T10:30');
  b.get('clear-followup').click(); assert.equal(b.w.Dashboard.item('C01').dueAt, null);
});

test('summary filters clear incompatible filters and no-match recovery works', t => {
  const a = open(); closeAll(t, a.dom);
  a.change('channel', 'phone'); a.change('department', 'web');
  assert.equal(a.get('empty-state').hidden, false);
  a.get('clear-filters').click(); assert.equal(a.ids().length, 15);
  a.change('owner-filter', 'adam');
  a.w.document.querySelector('[data-summary="attention"]').click();
  assert.equal(a.get('owner-filter').value, 'all');
  assert.equal(a.ids().length, 5);
});

test('legacy approval and callback states migrate to review and retain original storage', t => {
  const legacy = { overrides: { C01: { status: 'waiting_customer', draft: 'An earlier edited reply.' }, P1: { status: 'done', log: [{ at: 1000, text: 'Called back' }] } }, added: [], team: { office: 'Pat' } };
  const a = open({ legacy }); closeAll(t, a.dom);
  assert.equal(a.w.Dashboard.item('C01').status, 'waiting_us');
  assert.equal(a.w.Dashboard.item('C01').deliveryUnknown, true);
  assert.equal(a.w.Dashboard.item('C01').draft, 'An earlier edited reply.');
  assert.equal(a.w.Dashboard.item('P1').status, 'waiting_us');
  assert.equal(a.get('migration-note').hidden, false);
  assert.deepEqual(JSON.parse(a.w.localStorage.getItem('sspros-dashboard-v1')), legacy);
});

test('malformed nested state cannot corrupt the inbox or replace fixture provenance', t => {
  const a = open({ storage: { version: 2, anchorAt: Date.now(), overrides: { C01: { department: 'bad', status: 'invented', assignee: 'bad', originalDraft: 'forged', log: 'bad', teamNotes: [null, { text: 'invalid timestamp' }] } }, added: [null, { id: 'C01', message: 'replacement' }, { id: '__proto__' }], team: { office: {} } } }); closeAll(t, a.dom);
  assert.equal(a.ids().length, 15);
  assert.equal(a.w.Dashboard.item('C01').department, 'electrical');
  assert.notEqual(a.w.Dashboard.item('C01').originalDraft, 'forged');
  a.click('C01'); assert.equal(a.get('panel-note-list').children.length, 0);
});

test('corrupt or future storage is retained and changes are explicitly per-visit', t => {
  const future = { version: 99, overrides: {}, added: [], team: {} };
  const a = open({ storage: future }); closeAll(t, a.dom);
  a.click('T1'); a.get('btn-approve').click();
  assert.deepEqual(a.stored(), future);
  assert.match(a.get('save-mode').textContent, /this visit/);
});

test('partial saved results and invalid deep links have a usable recovery state', t => {
  const fixture = savedResults(); fixture.cases.find(c => c.id === 'C01').handoff.next_action = null;
  const a = open({ results: fixture, query: '?case=C01' }); closeAll(t, a.dom);
  assert.match(a.get('saved-note').textContent, /7 of 8/);
  assert.equal(a.get('link-note').hidden, false);
  assert.equal(a.ids().length, 14);
});

test('mobile details move into a modal and cancellation restores the request focus', t => {
  const a = open({ mobile: true }); closeAll(t, a.dom);
  a.click('E1');
  assert.equal(a.get('panel').parentElement.id, 'modal-detail-home');
  assert.equal(a.get('detail-dialog').hasAttribute('open'), true);
  a.get('detail-dialog').dispatchEvent(new a.w.Event('cancel', { cancelable: true }));
  assert.equal(a.get('panel').parentElement.id, 'detail-home');
  assert.equal(a.w.document.activeElement.dataset.id, 'E1');
});

test('connections remain a transparent roadmap and a completed deep link opens its view', t => {
  const a = open({ query: '?case=T2' }); closeAll(t, a.dom);
  assert.equal(a.get('panel-title').textContent, '“Lights look great, thank you!”');
  assert.equal(a.get('list-title').textContent, 'Completed requests');
  a.w.document.querySelector('[data-view="connections"]').click();
  assert.equal(a.get('connections-view').hidden, false);
  assert.ok([...a.get('connections-view').querySelectorAll('.status-pill')].every(el => el.textContent === 'Planned'));
});
