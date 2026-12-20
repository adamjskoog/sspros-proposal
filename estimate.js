/* Estimate helper example. Static, single-browser demonstration with made-up jobs.
   Nothing is sent and no AI is called: drafts come from estimate-data.js. */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'sspros-estimates-v1';
  const MAX_PRICE = 10000000;
  const CHECK_IDS = ['read', 'flags', 'prices'];
  const FLAG_LABELS = { safety: 'Safety first', ask: 'Needs an answer', check: 'Check before pricing' };
  const BLOCKED_SAVE = 'This browser blocked saving. Your changes work for now but will be lost when you leave.';

  /* ---------- Pure helpers (exported for tests) ---------- */

  /** @param {unknown} raw @returns {{ ok: boolean, value: number|null }} */
  function parsePrice(raw) {
    const text = String(raw ?? '').trim().replace(/^\$\s*/, '');
    const plain = /^\d+(\.\d{1,2})?$/;
    const grouped = /^\d{1,3}(,\d{3})+(\.\d{1,2})?$/;
    if (!plain.test(text) && !grouped.test(text)) return { ok: false, value: null };
    const value = Number(text.replace(/,/g, ''));
    return value <= MAX_PRICE ? { ok: true, value } : { ok: false, value: null };
  }

  /** @returns {{ total: number, complete: boolean, invalid: string[] }} */
  function priceSummary(lines, prices) {
    const invalid = [];
    let total = 0;
    let complete = true;
    for (const line of lines) {
      const raw = prices[line.id];
      if (raw === undefined || String(raw).trim() === '') { complete = false; continue; }
      const parsed = parsePrice(raw);
      if (!parsed.ok) { invalid.push(line.id); complete = false; continue; }
      total += parsed.value;
    }
    return { total: Math.round(total * 100) / 100, complete, invalid };
  }

  const hasBrackets = text => /\[[^\]]*\]/.test(text);

  /** Reasons approval is blocked; empty when it can be approved. */
  function approvalBlockers(job, entry) {
    const reasons = [];
    if (!priceSummary(job.lines, entry.prices).complete) reasons.push('fill in every price (type 0 for anything not included)');
    if (hasBrackets(entry.text)) reasons.push('decide the words still in [brackets]');
    if (!CHECK_IDS.every(id => entry.checks[id])) reasons.push('tick all three checks');
    return reasons;
  }

  const draftText = job => job.draft.join('\n');
  const freshEntry = job => ({ text: draftText(job), prices: {}, checks: {}, approved: false });

  function statusOf(job, entry) {
    if (entry.approved) return { key: 'approved', label: 'Approved · not sent' };
    if (priceSummary(job.lines, entry.prices).complete) return { key: 'priced', label: 'Priced · needs checks' };
    return { key: 'draft', label: 'Draft ready · needs prices' };
  }

  /** Drop estimator-only hints such as "(type 0 if not included)" from customer copies. */
  const printLabel = label => label.replace(/\s*\(type 0[^)]*\)/i, '');

  const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

  /** Accept saved entries only when their shape is sane; otherwise use the original. */
  function sanitizeEntry(job, saved) {
    const base = freshEntry(job);
    if (!saved || typeof saved !== 'object') return base;
    const text = typeof saved.text === 'string' ? saved.text.slice(0, 20000) : base.text;
    const prices = {};
    for (const line of job.lines) {
      const value = saved.prices && saved.prices[line.id];
      if (typeof value === 'string') prices[line.id] = value.slice(0, 20);
    }
    const checks = {};
    for (const id of CHECK_IDS) checks[id] = Boolean(saved.checks && saved.checks[id]);
    const entry = { text, prices, checks, approved: false };
    return { ...entry, approved: Boolean(saved.approved) && approvalBlockers(job, entry).length === 0 };
  }

  /* ---------- Storage ---------- */

  function readStore(win) {
    try {
      const raw = win.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ok: true, saved: {} };
      const parsed = JSON.parse(raw);
      const valid = parsed && parsed.version === 1 && parsed.jobs && typeof parsed.jobs === 'object';
      return { ok: true, saved: valid ? parsed.jobs : {} };
    } catch (error) {
      return { ok: false, saved: {} };
    }
  }

  function writeStore(win, entries) {
    try {
      win.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, jobs: entries }));
      return true;
    } catch (error) {
      return false;
    }
  }

  /* ---------- App ---------- */

  function start(win) {
    const doc = win.document;
    const jobs = win.ESTIMATE_JOBS || [];
    const $ = id => doc.getElementById(id);
    const stored = readStore(win);
    let canSave = stored.ok;
    let state = {
      selected: null,
      entries: Object.fromEntries(jobs.map(job => [job.id, sanitizeEntry(job, stored.saved[job.id])]))
    };

    const jobById = id => jobs.find(job => job.id === id);
    const current = () => jobById(state.selected);
    const entryOf = id => state.entries[id];

    function showStorageNote(message) {
      $('storage-note').textContent = message;
      $('storage-note').hidden = false;
      $('save-mode').textContent = 'Changes are not being saved.';
    }

    function persist() {
      if (!canSave) return;
      if (!writeStore(win, state.entries)) {
        canSave = false;
        showStorageNote(BLOCKED_SAVE);
      }
    }

    let toastTimer = null;
    function toast(message) {
      const box = $('toast');
      box.textContent = message;
      box.hidden = false;
      win.clearTimeout(toastTimer);
      toastTimer = win.setTimeout(() => { box.hidden = true; }, 3500);
    }

    /** Immutable update of one job's entry. Any change after approval clears it. */
    function updateEntry(id, patch, { keepApproval = false } = {}) {
      const before = entryOf(id);
      const cleared = before.approved && !keepApproval;
      const entry = { ...before, ...patch, ...(cleared ? { approved: false } : {}) };
      state = { ...state, entries: { ...state.entries, [id]: entry } };
      persist();
      if (cleared) toast('Something changed, so the approval was cleared. Check it again before approving.');
    }

    function el(tag, props = {}, text) {
      const node = doc.createElement(tag);
      Object.entries(props).forEach(([key, value]) => {
        if (key === 'className') node.className = value;
        else if (key === 'dataset') Object.assign(node.dataset, value);
        else node.setAttribute(key, value);
      });
      if (text !== undefined) node.textContent = text;
      return node;
    }

    function renderList() {
      $('jobs').replaceChildren(...jobs.map(job => {
        const status = statusOf(job, entryOf(job.id));
        const button = el('button', { type: 'button', className: 'job-row', dataset: { id: job.id } });
        if (job.id === state.selected) button.setAttribute('aria-current', 'true');
        button.append(
          el('span', { className: 'job-row-title' }, job.title),
          el('span', { className: 'job-row-meta' }, `${job.id} · ${job.kind} · ${job.place}`),
          el('span', { className: `status-pill ${status.key}` }, status.label)
        );
        const item = el('li');
        item.append(button);
        return item;
      }));
    }

    function renderLink(container, link) {
      container.replaceChildren();
      if (!link) return;
      if (!link.href) { container.textContent = link.label; return; }
      container.append(el('a', { href: link.href }, `${link.label} ↗`));
    }

    function renderFlags(job) {
      $('job-flags').replaceChildren(...job.flags.map(flag => {
        const item = el('li', { className: `flag ${flag.level}` });
        item.append(el('span', { className: 'flag-label' }, FLAG_LABELS[flag.level] || 'Check'), el('span', {}, flag.text));
        return item;
      }));
    }

    function renderPriceInputs(job) {
      const entry = entryOf(job.id);
      $('price-lines').replaceChildren(...job.lines.map(line => {
        const label = el('label', { className: 'price-line' });
        const input = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', maxlength: '20', dataset: { line: line.id }, 'aria-describedby': 'price-help' });
        input.value = entry.prices[line.id] || '';
        const box = el('span', { className: 'price-input' });
        box.append(el('span', { 'aria-hidden': 'true' }, '$'), input);
        label.append(el('span', {}, line.label), box);
        return label;
      }));
    }

    function renderPriceSummary(job) {
      const summary = priceSummary(job.lines, entryOf(job.id).prices);
      $('price-total').textContent = summary.complete ? money(summary.total) : 'Fill in every line';
      $('price-error').hidden = summary.invalid.length === 0;
      $('price-error').textContent = summary.invalid.length ? 'Use numbers only, like 1250 or 1250.50.' : '';
      doc.querySelectorAll('#price-lines input').forEach(input => {
        input.setAttribute('aria-invalid', String(summary.invalid.includes(input.dataset.line)));
      });
    }

    function renderApproval(job) {
      const entry = entryOf(job.id);
      const blockers = approvalBlockers(job, entry);
      const status = statusOf(job, entry);
      $('job-status').textContent = status.label;
      $('job-status').className = `status-pill ${status.key}`;
      $('approve').disabled = entry.approved || blockers.length > 0;
      $('approve').textContent = entry.approved ? 'Approved' : 'Approve the proposal';
      $('approve-why').textContent = entry.approved ? '' : blockers.length ? `Before approving: ${blockers.join('; ')}.` : 'Ready to approve.';
      $('approved-box').hidden = !entry.approved;
      $('draft-state').textContent = entry.text === draftText(job) ? 'This is the AI’s draft, unchanged.' : 'Edited by a person. The AI’s original is kept below.';
      renderList();
    }

    function renderDetail() {
      const job = current();
      $('job').hidden = !job;
      if (!job) return;
      const entry = entryOf(job.id);
      $('job-title').textContent = `${job.id} · ${job.title}`;
      $('job-kind').textContent = job.kind;
      $('job-place').textContent = job.place;
      $('job-visit').textContent = job.visit;
      $('job-customer').textContent = job.customer;
      renderLink($('job-source'), job.source);
      renderLink($('job-after'), job.after);
      $('job-notes').replaceChildren(...job.notes.map(note => el('li', {}, note)));
      renderFlags(job);
      $('f-draft').value = entry.text;
      $('original-draft').textContent = draftText(job);
      renderPriceInputs(job);
      doc.querySelectorAll('[data-check]').forEach(box => { box.checked = Boolean(entry.checks[box.dataset.check]); });
      renderPriceSummary(job);
      renderApproval(job);
    }

    function select(id, { focus = true } = {}) {
      if (!jobById(id)) return;
      state = { ...state, selected: id };
      renderDetail();
      if (focus) $('job-title').focus();
    }

    function buildPrintSheet(job) {
      const entry = entryOf(job.id);
      const rows = job.lines.map(line => {
        const parsed = parsePrice(entry.prices[line.id]);
        const row = el('tr');
        row.append(el('td', {}, printLabel(line.label)), el('td', {}, parsed.ok ? money(parsed.value) : '—'));
        return row;
      });
      const summary = priceSummary(job.lines, entry.prices);
      const totalRow = el('tr', { className: 'total' });
      totalRow.append(el('td', {}, 'Total'), el('td', {}, summary.complete ? money(summary.total) : '—'));
      const table = el('table');
      table.append(...rows, totalRow);
      $('print-sheet').replaceChildren(
        el('p', { className: 'print-note' }, entry.approved ? 'EXAMPLE · made-up job' : 'DRAFT · not approved · made-up job'),
        el('pre', {}, entry.text),
        el('h2', {}, 'Price'),
        table,
        el('p', { className: 'print-sign' }, 'Accepted by: ______________________   Date: __________')
      );
    }

    function resetAll() {
      state = { ...state, entries: Object.fromEntries(jobs.map(job => [job.id, freshEntry(job)])) };
      persist();
      renderDetail();
      toast('The example is back to the original drafts.');
    }

    /* ---------- Events ---------- */

    $('jobs').addEventListener('click', event => {
      const row = event.target.closest('.job-row');
      if (row) select(row.dataset.id);
    });

    $('f-draft').addEventListener('input', event => {
      const job = current();
      if (!job) return;
      updateEntry(job.id, { text: event.target.value });
      renderApproval(job);
    });

    $('restore').addEventListener('click', () => {
      const job = current();
      if (!job) return;
      if (entryOf(job.id).text === draftText(job)) { toast('This is already the AI’s draft.'); return; }
      updateEntry(job.id, { text: draftText(job) });
      $('f-draft').value = draftText(job);
      renderApproval(job);
      toast('The AI’s original draft is back.');
    });

    $('price-lines').addEventListener('input', event => {
      const job = current();
      const line = event.target.dataset.line;
      if (!job || !line) return;
      updateEntry(job.id, { prices: { ...entryOf(job.id).prices, [line]: event.target.value } });
      renderPriceSummary(job);
      renderApproval(job);
    });

    doc.querySelector('.checks').addEventListener('change', event => {
      const job = current();
      const id = event.target.dataset.check;
      if (!job || !id) return;
      updateEntry(job.id, { checks: { ...entryOf(job.id).checks, [id]: event.target.checked } });
      renderApproval(job);
    });

    $('approve').addEventListener('click', () => {
      const job = current();
      if (!job || approvalBlockers(job, entryOf(job.id)).length) return;
      updateEntry(job.id, { approved: true }, { keepApproval: true });
      renderApproval(job);
      toast('Approved. Nothing was sent.');
    });

    $('print').addEventListener('click', () => {
      const job = current();
      if (!job) return;
      buildPrintSheet(job);
      if (typeof win.print === 'function') win.print();
    });

    $('reset').addEventListener('click', () => {
      const dialog = $('reset-dialog');
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else resetAll();
    });
    const closeReset = () => { const dialog = $('reset-dialog'); if (typeof dialog.close === 'function') dialog.close(); };
    $('reset-cancel').addEventListener('click', closeReset);
    $('reset-confirm').addEventListener('click', () => { closeReset(); resetAll(); });

    /* ---------- Start ---------- */

    if (!stored.ok) showStorageNote(BLOCKED_SAVE);
    if (!jobs.length) {
      showStorageNote('The example jobs did not load. Please refresh the page.');
      return null;
    }
    const requested = new URLSearchParams(win.location.search).get('job');
    select(jobById(requested) ? requested : jobs[0].id, { focus: false });

    const api = { select, state: () => state, entry: entryOf };
    win.Estimates = api;
    return api;
  }

  const helpers = { printLabel, parsePrice, priceSummary, approvalBlockers, statusOf, sanitizeEntry, hasBrackets, STORAGE_KEY };
  if (typeof module === 'object' && module.exports) module.exports = helpers;
  if (root && root.document) {
    root.EstimateHelpers = helpers;
    start(root); // loaded with defer, so the page is already parsed
  }
})(typeof window !== 'undefined' ? window : null);
