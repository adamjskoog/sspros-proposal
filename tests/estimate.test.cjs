const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const { JOBS } = require('../estimate-data.js');
const { parsePrice, priceSummary, approvalBlockers, sanitizeEntry, STORAGE_KEY } = require('../estimate.js');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

let counter = 0;
function open({ query = '', storage, brokenStorage = false } = {}) {
  const dom = new JSDOM(read('estimate.html'), { runScripts: 'outside-only', url: `https://e${++counter}.example.test/estimate.html${query}` });
  const w = dom.window;
  if (brokenStorage) Object.defineProperty(w, 'localStorage', { get() { throw new Error('blocked'); } });
  else if (storage !== undefined) w.localStorage.setItem(STORAGE_KEY, typeof storage === 'string' ? storage : JSON.stringify(storage));
  w.print = () => { w.printed = true; };
  w.eval(read('estimate-data.js'));
  w.eval(read('estimate.js'));
  const get = id => w.document.getElementById(id);
  const type = (node, value) => { node.value = value; node.dispatchEvent(new w.Event('input', { bubbles: true })); };
  const tick = name => { const box = w.document.querySelector(`[data-check="${name}"]`); box.checked = true; box.dispatchEvent(new w.Event('change', { bubbles: true })); };
  const priceInputs = () => [...w.document.querySelectorAll('#price-lines input')];
  const stored = () => JSON.parse(w.localStorage.getItem(STORAGE_KEY));
  return { dom, w, get, type, tick, priceInputs, stored };
}
const closeAll = (t, ...doms) => t.after(() => doms.forEach(d => d.window.close()));
const unbracketed = job => job.draft.join('\n').replace(/\[[^\]]*\]/g, 'decided');

/** Fill every price, resolve brackets and tick every check. */
function makeReady(page, job) {
  page.priceInputs().forEach((input, i) => page.type(input, String((i + 1) * 100)));
  page.type(page.get('f-draft'), unbracketed(job));
  ['read', 'flags', 'prices'].forEach(page.tick);
}

/* ---------- Content rules ---------- */
test('AI drafts and flags never contain prices', () => {
  for (const job of JOBS) {
    const text = [...job.draft, ...job.flags.map(f => f.text)].join('\n');
    assert.doesNotMatch(text, /\$\s?\d/, `${job.id} draft must not contain a price`);
  }
});

test('every job has notes, flags, a draft and price lines with unique ids', () => {
  const ids = new Set();
  for (const job of JOBS) {
    assert.ok(!ids.has(job.id)); ids.add(job.id);
    assert.ok(job.notes.length && job.flags.length && job.draft.length && job.lines.length, job.id);
    assert.equal(new Set(job.lines.map(l => l.id)).size, job.lines.length, job.id);
    job.flags.forEach(f => assert.ok(['safety', 'ask', 'check'].includes(f.level), f.level));
  }
});

test('links back to the inbox point at requests that exist there', () => {
  const inbox = read('dashboard-data.js') + read('eval-results.js');
  const links = JOBS.flatMap(job => [job.source, job.after]).filter(link => link && link.href);
  assert.ok(links.length >= 3);
  for (const link of links) {
    const id = new URL(link.href, 'https://x.test/').searchParams.get('case');
    assert.match(inbox, new RegExp(`id: ?["']${id}["']|"id": "${id}"`), id);
  }
});

test('the hot-panel job puts safety first', () => {
  const job = JOBS.find(j => j.id === 'EST-01');
  assert.equal(job.flags[0].level, 'safety');
});

/* ---------- Pure helpers ---------- */
test('prices accept plain amounts and reject everything else', () => {
  assert.deepEqual(parsePrice('1,250.50'), { ok: true, value: 1250.5 });
  assert.deepEqual(parsePrice('$300'), { ok: true, value: 300 });
  assert.deepEqual(parsePrice('0'), { ok: true, value: 0 });
  assert.deepEqual(parsePrice(' $ 12,500 '), { ok: true, value: 12500 });
  for (const bad of ['', '-5', 'abc', '1.234', '12e3', '99999999', '1,2,3', '1 2 5 0', '12,50']) assert.equal(parsePrice(bad).ok, false, bad);
});

test('the total only counts when every line is filled with a valid number', () => {
  const lines = [{ id: 'a' }, { id: 'b' }];
  assert.deepEqual(priceSummary(lines, { a: '100', b: '50.25' }), { total: 150.25, complete: true, invalid: [] });
  assert.equal(priceSummary(lines, { a: '100' }).complete, false);
  assert.deepEqual(priceSummary(lines, { a: '100', b: 'x' }).invalid, ['b']);
});

test('approval needs prices, no brackets, and all three checks', () => {
  const job = JOBS[0];
  const prices = Object.fromEntries(job.lines.map(l => [l.id, '10']));
  const checks = { read: true, flags: true, prices: true };
  assert.equal(approvalBlockers(job, { text: job.draft.join('\n'), prices, checks }).length, 1, 'brackets block');
  assert.equal(approvalBlockers(job, { text: unbracketed(job), prices: {}, checks }).length, 1, 'missing prices block');
  assert.equal(approvalBlockers(job, { text: unbracketed(job), prices, checks: {} }).length, 1, 'checks block');
  assert.deepEqual(approvalBlockers(job, { text: unbracketed(job), prices, checks }), []);
});

test('a saved approval is not trusted unless it still meets the rules', () => {
  const job = JOBS[0];
  const entry = sanitizeEntry(job, { text: job.draft.join('\n'), prices: {}, checks: {}, approved: true });
  assert.equal(entry.approved, false);
  assert.equal(sanitizeEntry(job, 'garbage').text, job.draft.join('\n'));
});

/* ---------- Page behaviour ---------- */
test('the page opens on the first job with the AI draft and empty prices', t => {
  const page = open(); closeAll(t, page.dom);
  assert.equal(page.w.document.querySelectorAll('.job-row').length, JOBS.length);
  assert.match(page.get('job-title').textContent, /EST-01/);
  assert.equal(page.get('f-draft').value, JOBS[0].draft.join('\n'));
  assert.ok(page.priceInputs().every(input => input.value === ''));
  assert.equal(page.get('approve').disabled, true);
  assert.match(page.get('approve-why').textContent, /every price/);
  assert.equal(page.get('job-flags').firstElementChild.className, 'flag safety');
});

test('a deep link opens the requested job', t => {
  const page = open({ query: '?job=EST-03' }); closeAll(t, page.dom);
  assert.match(page.get('job-title').textContent, /EST-03/);
  assert.equal(page.w.document.querySelector('.job-row[aria-current="true"]').dataset.id, 'EST-03');
});

test('approving needs every step, sends nothing, and survives a reload', t => {
  const page = open(); closeAll(t, page.dom);
  const job = JOBS[0];
  makeReady(page, job);
  assert.equal(page.get('approve').disabled, false);
  assert.equal(page.get('price-total').textContent, '$1,500.00');
  page.get('approve').click();
  assert.equal(page.get('approved-box').hidden, false);
  assert.match(page.get('approved-box').textContent, /Nothing was sent/);
  assert.equal(page.stored().jobs['EST-01'].approved, true);

  const again = open({ storage: page.stored() }); closeAll(t, again.dom);
  assert.equal(again.get('job-status').textContent, 'Approved · not sent');
  assert.equal(again.get('approved-box').hidden, false);
});

test('changing anything after approval clears it', t => {
  const page = open(); closeAll(t, page.dom);
  makeReady(page, JOBS[0]);
  page.get('approve').click();
  page.type(page.priceInputs()[0], '999');
  assert.equal(page.stored().jobs['EST-01'].approved, false);
  assert.equal(page.get('approved-box').hidden, true);
  assert.match(page.get('toast').textContent, /approval was cleared/);
});

test('restoring brings back the AI draft and keeps the original visible', t => {
  const page = open(); closeAll(t, page.dom);
  page.type(page.get('f-draft'), 'My own wording');
  assert.match(page.get('draft-state').textContent, /Edited by a person/);
  assert.equal(page.get('original-draft').textContent, JOBS[0].draft.join('\n'));
  page.get('restore').click();
  assert.equal(page.get('f-draft').value, JOBS[0].draft.join('\n'));
  assert.match(page.get('draft-state').textContent, /unchanged/);
});

test('a bad price is flagged and blocks the total', t => {
  const page = open(); closeAll(t, page.dom);
  page.type(page.priceInputs()[0], 'lots');
  assert.equal(page.get('price-error').hidden, false);
  assert.equal(page.priceInputs()[0].getAttribute('aria-invalid'), 'true');
  assert.equal(page.get('price-total').textContent, 'Fill in every line');
});

test('each job keeps its own edits', t => {
  const page = open(); closeAll(t, page.dom);
  page.type(page.priceInputs()[0], '500');
  page.w.document.querySelector('.job-row[data-id="EST-02"]').click();
  assert.ok(page.priceInputs().every(input => input.value === ''));
  page.w.document.querySelector('.job-row[data-id="EST-01"]').click();
  assert.equal(page.priceInputs()[0].value, '500');
});

test('corrupt saved data is ignored and blocked storage is explained', t => {
  const corrupt = open({ storage: '{not json' });
  const blocked = open({ brokenStorage: true });
  closeAll(t, corrupt.dom, blocked.dom);
  assert.equal(corrupt.get('f-draft').value, JOBS[0].draft.join('\n'));
  assert.equal(blocked.get('storage-note').hidden, false);
  assert.match(blocked.get('save-mode').textContent, /not being saved/);
});

test('printing builds a sheet with the prices and a draft label', t => {
  const page = open(); closeAll(t, page.dom);
  page.priceInputs().forEach(input => page.type(input, '100'));
  page.get('print').click();
  assert.equal(page.w.printed, true);
  const sheet = page.get('print-sheet').textContent;
  assert.match(sheet, /DRAFT · not approved/);
  assert.match(sheet, /\$500\.00/);
});

test('reset brings back the original drafts', t => {
  const page = open(); closeAll(t, page.dom);
  page.type(page.get('f-draft'), 'Changed');
  page.get('reset-confirm').click();
  assert.equal(page.get('f-draft').value, JOBS[0].draft.join('\n'));
  assert.equal(page.stored().jobs['EST-01'].text, JOBS[0].draft.join('\n'));
});

test('printed price lines drop the estimator-only hints', t => {
  const page = open({ query: '?job=EST-04' }); closeAll(t, page.dom);
  page.priceInputs().forEach(input => page.type(input, '1'));
  page.get('print').click();
  const sheet = page.get('print-sheet').textContent;
  assert.match(sheet, /Meter base/);
  assert.doesNotMatch(sheet, /type 0/);
});

test('restoring an unchanged draft keeps the approval', t => {
  const page = open({ query: '?job=EST-02' }); closeAll(t, page.dom);
  page.priceInputs().forEach(input => page.type(input, '1'));
  ['read', 'flags', 'prices'].forEach(page.tick);
  page.get('approve').click();
  page.get('restore').click();
  assert.equal(page.stored().jobs['EST-02'].approved, true);
  assert.equal(page.get('approved-box').hidden, false);
  assert.match(page.get('toast').textContent, /already the AI/);
});
