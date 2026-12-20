'use strict';
/* Fictional inbox. No network requests or message delivery. */
(() => {
  const D = window.DashboardData, S = window.DashboardState, $ = id => document.getElementById(id);
  if (!$('dash')) return;
  if (!D || !S) { $('saved-note').hidden = false; $('saved-note').textContent = 'The inbox could not load. Reload this page or return to the proposal.'; return; }
  const storage = { getItem: key => window.localStorage.getItem(key), setItem: (key, value) => window.localStorage.setItem(key, value) };
  const state = S.create({ data: D, results: window.EVAL_RESULTS, storage });
  const view = { name: 'inbox', selected: null, lastCard: null };
  const media = typeof matchMedia === 'function' ? matchMedia('(max-width: 1179px)') : { matches: false };
  const labels = {
    inbox: ['Your office, in order.', 'See what needs attention and keep the next step moving.', 'All open requests'],
    attention: ['A few things need you.', 'Urgent concerns, overdue follow-ups, and requests without an owner.', 'Needs attention'],
    review: ['Ready for your review.', 'Read the original, refine the draft, and decide what happens next.', 'Drafts to review'],
    followups: ['Keep the conversation moving.', 'Every scheduled next step, with someone to carry it forward.', 'Scheduled follow-ups'],
    waiting: ['Waiting on a customer.', 'Keep the next check-in visible while you wait for a reply.', 'Waiting on customer'],
    completed: ['Work brought to a close.', 'Review the outcome or reopen a request when more work is needed.', 'Completed requests']
  };
  const isOpen = i => i.status !== 'done';
  const overdue = i => isOpen(i) && i.dueAt !== null && i.dueAt < Date.now();
  const needsAttention = i => isOpen(i) && (i.urgent || overdue(i) || i.assignee === 'unassigned');
  const needsReview = i => isOpen(i) && !i.urgent && i.draft !== null && ['new', 'waiting_us'].includes(i.status);
  const inView = (i, name) => ({ inbox: isOpen(i), attention: needsAttention(i), review: needsReview(i), followups: isOpen(i) && Boolean(i.dueAt), waiting: i.status === 'waiting_customer', completed: !isOpen(i) })[name];
  const current = () => state.item(view.selected);
  const el = (tag, className, value) => { const node = document.createElement(tag); if (className) node.className = className; if (value !== undefined) node.textContent = value; return node; };
  const provenance = i => ({ saved: 'Saved AI answer', written: 'Written example', sorted: 'Sorted in your browser' })[i.kind];
  function ago(at) {
    const mins = Math.max(0, Math.floor((Date.now() - at) / 60000));
    return mins < 1 ? 'Just now' : mins < 60 ? mins + ' min ago' : mins < 1440 ? Math.floor(mins / 60) + ' h ago' : new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  function dueLabel(i) {
    if (!isOpen(i)) return 'Completed example';
    return !i.dueAt ? 'Due date not set' : (overdue(i) ? 'Overdue · ' : 'Due · ') + new Date(i.dueAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  function localTime(at) {
    if (!at) return '';
    const d = new Date(at), pad = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function badge(i) {
    if (!isOpen(i)) return ['Completed', 'green-tone'];
    if (i.urgent) return [i.contactOutcome ? 'Urgent follow-up' : i.acknowledged ? 'Urgent · acknowledged' : 'Urgent review', 'urgent-tone'];
    if (i.assignee === 'unassigned') return ['Needs owner', 'amber-tone'];
    if (i.status === 'approved') return ['Approved · not sent', 'blue-tone'];
    if (overdue(i)) return ['Follow-up overdue', 'amber-tone'];
    return [S.STATUS[i.status], i.status === 'new' ? 'blue-tone' : 'neutral-tone'];
  }
  function health() {
    const h = state.health();
    $('storage-note').hidden = !h.warning; $('storage-note').textContent = h.warning;
    $('save-mode').textContent = h.volatile ? 'Changes last for this visit.' : 'Changes stay in this browser.';
    $('saved-note').hidden = h.savedCount === h.expectedSaved;
    $('saved-note').textContent = h.savedCount ? h.savedCount + ' of ' + h.expectedSaved + ' saved AI examples loaded. Available messages are shown; reload to retry the missing examples.' : 'The saved AI answers could not load. Written examples are available; reload to retry.';
    $('migration-note').hidden = !h.migrated;
  }
  function selectOptions(node, options, selected) { node.replaceChildren(...options.map(([value, label]) => new Option(label, value))); node.value = selected; }
  function teamOptions() { return [...D.TEAM.map(t => [t.id, state.personName(t.id) + ' · ' + t.role]), ['unassigned', 'Unassigned']]; }
  function refreshOwners() { const filter = $('owner-filter').value || 'all'; selectOptions($('owner-filter'), [['all', 'All owners'], ...teamOptions()], filter); }
  function matches(i) {
    const q = $('search').value.trim().toLowerCase();
    return inView(i, view.name) && ($('channel').value === 'all' || i.source === $('channel').value) && ($('department').value === 'all' || i.department === $('department').value) && ($('owner-filter').value === 'all' || i.assignee === $('owner-filter').value) && [i.title, i.from, i.message, i.location, i.nextAction, state.personName(i.assignee)].join(' ').toLowerCase().includes(q);
  }
  const priority = i => i.urgent ? 0 : overdue(i) ? 1 : i.assignee === 'unassigned' ? 2 : 3;
  function sortItems(a, b) {
    const mode = $('sort').value;
    return (mode === 'priority' ? priority(a) - priority(b) : mode === 'due' ? (a.dueAt ?? Infinity) - (b.dueAt ?? Infinity) : mode === 'newest' ? b.receivedAt - a.receivedAt : 0) || a.receivedAt - b.receivedAt || a.id.localeCompare(b.id);
  }
  function renderRows() {
    const all = state.items(), counts = Object.fromEntries(Object.keys(labels).map(name => [name, all.filter(i => inView(i, name)).length]));
    document.querySelectorAll('[data-count]').forEach(n => { n.textContent = String(counts[n.dataset.count]); });
    for (const name of ['attention', 'review', 'followups']) $('summary-' + name).textContent = String(counts[name]);
    document.querySelectorAll('[data-view]').forEach(n => { if (n.dataset.view === view.name) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current'); });
    if (view.name === 'connections') return;
    const shown = all.filter(matches).sort(sortItems), focused = document.activeElement?.dataset.id;
    $('requests').replaceChildren(...shown.map(i => {
      const li = el('li'), b = el('button', 'request-row' + (i.urgent && isOpen(i) ? ' urgent-row' : ''));
      b.type = 'button'; b.dataset.id = i.id; b.id = 'request-' + i.id; b.setAttribute('aria-pressed', String(i.id === view.selected)); b.setAttribute('aria-controls', 'panel');
      const body = el('span', 'row-main');
      body.append(el('strong', 'row-title', i.title), el('span', 'row-meta', i.from + ' · ' + D.SOURCES[i.source] + ' · ' + ago(i.receivedAt)), el('span', 'row-next', i.nextAction), el('span', 'row-provenance', provenance(i)));
      const aside = el('span', 'row-aside'), who = el('span', 'row-owner'), name = state.personName(i.assignee), [label, tone] = badge(i);
      who.append(el('span', 'avatar', i.assignee === 'unassigned' ? '?' : name.trim().slice(0, 1).toUpperCase()), el('span', '', name));
      aside.append(who, el('span', 'status-pill ' + tone, label), el('span', 'row-due' + (overdue(i) ? ' overdue' : ''), dueLabel(i)));
      b.append(body, aside); b.addEventListener('click', () => openPanel(i.id)); li.append(b); return li;
    }));
    $('result-count').textContent = 'Showing ' + shown.length + ' of ' + counts[view.name] + ' requests in this view'; $('empty-state').hidden = shown.length > 0;
    const filtered = $('search').value.trim() || ['channel', 'department', 'owner-filter'].some(id => $(id).value !== 'all');
    $('empty-title').textContent = filtered ? 'No matching requests' : 'Nothing here right now';
    $('empty-description').textContent = filtered ? 'Try another phrase or clear the filters.' : 'Choose another view or add a made-up message.'; $('clear-filters').hidden = !filtered;
    if (focused) ($('request-' + focused) || $('list-title')).focus({ preventScroll: true });
  }
  function renderActivity(i) {
    $('activity-count').textContent = '(' + i.log.length + ')';
    $('panel-log').replaceChildren(...[...i.log].reverse().map(e => { const li = el('li'); li.append(el('span', 'log-time', ago(e.at)), el('span', '', e.text)); return li; }));
    $('panel-note-list').replaceChildren(...i.teamNotes.map(n => el('li', '', n.text)));
  }
  function renderPanel() {
    const i = current(); $('panel').hidden = !i; $('detail-placeholder').hidden = Boolean(i); if (!i) return;
    const done = !isOpen(i), [label, tone] = badge(i);
    $('panel-title').textContent = i.title; $('panel-from').textContent = i.from + ' · ' + ago(i.receivedAt); $('panel-source').textContent = D.SOURCES[i.source];
    $('panel-status').textContent = label; $('panel-status').className = 'status-pill ' + tone; $('panel-kind').textContent = provenance(i);
    $('delivery-note').textContent = i.deliveryUnknown ? ' · Imported status; delivery unknown' : ' · Fictional example';
    for (const [id, value] of [['panel-message', i.message], ['panel-service', i.service], ['panel-location', i.location], ['panel-timing', i.timing], ['panel-next', i.nextAction], ['panel-notes', i.notes], ['original-next', i.originalNext], ['original-draft', i.originalDraft ?? 'No reply in the original answer.']]) $(id).textContent = value;
    $('panel-missing').textContent = i.missing.length ? i.missing.join(', ') : 'Nothing noted; verify the original message';
    $('prepared-title').textContent = i.kind === 'sorted' ? 'Local sorting result' : i.kind === 'saved' ? 'Recorded AI details' : 'Prepared example details';
    selectOptions($('f-assignee'), teamOptions(), i.assignee); $('f-lane').value = i.department; $('f-status').value = i.status;
    const hasDraft = !i.urgent && i.draft !== null; $('draft-block').hidden = !hasDraft; $('no-draft').hidden = hasDraft;
    $('no-draft').textContent = i.urgent ? 'No automatic reply. A qualified person handles contact directly.' : 'No customer reply prepared for this internal request.';
    $('f-draft').value = i.draft ?? ''; $('f-draft').readOnly = done; $('btn-approve').disabled = done || i.status === 'approved'; $('btn-approve').textContent = i.status === 'approved' ? 'Approved · not sent' : 'Approve draft';
    $('draft-save-state').textContent = state.health().volatile ? 'Working draft kept for this visit only.' : 'Working draft saved in this browser.';
    $('urgent-instruction').hidden = !i.urgent || done; $('btn-acknowledge').disabled = Boolean(i.acknowledged); $('btn-acknowledge').textContent = i.acknowledged ? 'Acknowledged' : 'Acknowledge';
    $('callback-section').hidden = !i.urgent || done; $('callback-outcome').value = i.contactOutcome || ''; $('btn-escalate').hidden = i.urgent || done;
    $('followup-form').hidden = done; $('f-next').value = i.pendingAction ?? i.nextAction; $('f-due').value = i.pendingDue ?? localTime(i.dueAt); $('followup-feedback').textContent = dueLabel(i); $('clear-followup').disabled = !i.dueAt;
    for (const id of ['f-assignee', 'f-lane', 'f-status', 'f-note']) $(id).disabled = done;
    $('note-form').hidden = done; $('close-section').hidden = done; $('resolved-section').hidden = !done; $('resolution-text').textContent = i.resolution || 'Completed in the original fictional example; no additional outcome was recorded.';
    renderActivity(i);
  }
  function toast(message) { $('toast').textContent = message; $('toast').hidden = false; clearTimeout(toast.timer); toast.timer = setTimeout(() => { $('toast').hidden = true; }, 6000); }
  function openDialog(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  function closeDialog(d) { if (d.close) d.close(); else d.removeAttribute('open'); }
  function positionPanel() {
    const dialog = $('detail-dialog');
    if (media.matches && view.selected) { $('modal-detail-home').append($('panel')); if (!dialog.open) openDialog(dialog); }
    else { $('detail-home').prepend($('panel')); if (dialog.open) closeDialog(dialog); }
  }
  function render() { health(); renderRows(); renderPanel(); }
  function clearPanelTransient() { $('f-note').value = ''; $('f-resolution').value = ''; $('close-error').hidden = true; $('followup-error').hidden = true; $('close-section').open = false; for (const id of ['f-next', 'f-due']) $(id).removeAttribute('aria-invalid'); }
  function openPanel(id) {
    if (!state.item(id)) return; view.selected = id; view.lastCard = id; clearPanelTransient(); render(); positionPanel(); $('panel-title').focus({ preventScroll: true });
    if (media.matches) $('detail-dialog').scrollTop = 0; else $('panel').scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
  }
  function closePanel(restore = true) { view.selected = null; positionPanel(); render(); if (restore) ($('request-' + view.lastCard) || $('list-title')).focus({ preventScroll: true }); }
  function navigate(name) {
    closePanel(false); view.name = name; $('inbox-view').hidden = name === 'connections'; $('connections-view').hidden = name !== 'connections';
    if (labels[name]) { $('view-title').textContent = labels[name][0]; $('view-description').textContent = labels[name][1]; $('list-title').textContent = labels[name][2]; } render();
  }
  function clearFilters() { $('search').value = ''; for (const id of ['channel', 'department', 'owner-filter']) $(id).value = 'all'; }
  function applyFilters() { if (view.selected && !matches(current())) closePanel(false); else renderRows(); }
  function changeSelected(patch, message) { if (!current()) return; state.update(view.selected, patch, message); render(); }
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => navigate(b.dataset.view)));
  document.querySelectorAll('[data-summary]').forEach(b => b.addEventListener('click', () => { clearFilters(); navigate(b.dataset.summary); }));
  $('search').addEventListener('input', () => { if (view.name === 'connections') navigate('inbox'); applyFilters(); });
  for (const id of ['channel', 'department', 'owner-filter', 'sort']) $(id).addEventListener('change', applyFilters);
  $('clear-filters').addEventListener('click', () => { clearFilters(); renderRows(); $('search').focus(); });
  $('panel-close').addEventListener('click', () => closePanel()); $('detail-dialog').addEventListener('cancel', e => { e.preventDefault(); closePanel(); });
  if (media.addEventListener) media.addEventListener('change', positionPanel);
  $('start-example').addEventListener('click', () => openPanel(state.item('C01') ? 'C01' : 'E1'));
  $('f-assignee').addEventListener('change', e => changeSelected({ assignee: e.target.value }, 'Assigned to ' + state.personName(e.target.value)));
  $('f-lane').addEventListener('change', e => changeSelected({ department: e.target.value }, 'Department changed to ' + S.DEPARTMENTS[e.target.value] + '. Urgency and owner kept.'));
  $('f-status').addEventListener('change', e => {
    if (!['new', 'waiting_us', 'waiting_customer'].includes(e.target.value) || !isOpen(current())) return;
    if (current().urgent && e.target.value === 'waiting_customer') { renderPanel(); toast('Urgent concerns remain with your team until an outcome is recorded.'); return; }
    changeSelected({ status: e.target.value }, 'Status recorded as ' + S.STATUS[e.target.value] + '. No message sent.');
  });
  $('f-draft').addEventListener('input', e => {
    const approved = current()?.status === 'approved'; state.editDraft(view.selected, e.target.value); health(); renderRows(); const i = current(); if (!i) return;
    const [label, tone] = badge(i); $('panel-status').textContent = label; $('panel-status').className = 'status-pill ' + tone; $('f-status').value = i.status; $('btn-approve').disabled = !isOpen(i); $('btn-approve').textContent = 'Approve draft';
    $('draft-save-state').textContent = approved ? 'Edited since approval. Review this revision again.' : state.health().volatile ? 'Working draft kept for this visit only.' : 'Working draft saved in this browser.'; renderActivity(i);
  });
  $('btn-approve').addEventListener('click', () => { if (!current()) return; state.editDraft(view.selected, $('f-draft').value); const error = state.approve(view.selected); render(); toast(error || 'Approved. Nothing has been sent.'); });
    $('btn-acknowledge').addEventListener('click', () => {
      if (current().assignee === 'unassigned') { toast('Choose the person acknowledging this concern.'); $('f-assignee').focus(); return; }
      changeSelected({ acknowledged: true }, 'Urgent concern acknowledged by ' + state.personName(current().assignee) + '.');
    });
  $('btn-called').addEventListener('click', () => {
    if (current().assignee === 'unassigned') { toast('Choose the person responsible for this contact.'); $('f-assignee').focus(); return; }
    const outcome = $('callback-outcome').value; if (!['attempted', 'reached'].includes(outcome)) { toast('Choose a contact outcome first.'); $('callback-outcome').focus(); return; }
    changeSelected({ contactOutcome: outcome, acknowledged: true, status: 'waiting_us' }, (outcome === 'attempted' ? 'Contact attempted; no answer.' : 'Customer reached; next action required.') + ' Request remains open.'); toast('Contact outcome recorded. The request remains open.');
  });
  $('btn-escalate').addEventListener('click', () => { changeSelected({ urgent: true, acknowledged: false, contactOutcome: '', assignee: 'oncall', status: 'new' }, 'Flagged for urgent human review.'); toast('Flagged for the on-call lead.'); });
  $('f-next').addEventListener('input', e => { state.update(view.selected, { pendingAction: e.target.value }); health(); });
  $('f-due').addEventListener('input', e => { state.update(view.selected, { pendingDue: e.target.value }); health(); });
  $('followup-form').addEventListener('submit', e => {
    e.preventDefault(); const i = current(); if (!i) return;
    const action = $('f-next').value.trim(), value = $('f-due').value, dueAt = new Date(value).getTime();
    const validDate = Boolean(value) && Number.isFinite(dueAt) && localTime(dueAt) === value;
    const error = i.assignee === 'unassigned' ? 'Choose an owner for this follow-up.' : !action ? 'Add the next action.' : !validDate ? 'Choose a valid local date and time.' : '';
    $('followup-error').textContent = error; $('followup-error').hidden = !error; $('f-next').setAttribute('aria-invalid', String(!action)); $('f-due').setAttribute('aria-invalid', String(!validDate));
    if (error) { $(i.assignee === 'unassigned' ? 'f-assignee' : !action ? 'f-next' : 'f-due').focus(); return; }
    changeSelected({ nextAction: action, dueAt, pendingAction: action, pendingDue: value }, 'Follow-up set for ' + new Date(dueAt).toLocaleString() + ': ' + action); toast('Follow-up saved with ' + state.personName(i.assignee) + ' as owner.');
  });
  $('clear-followup').addEventListener('click', () => changeSelected({ dueAt: null, pendingDue: '' }, 'Follow-up date cleared. Next action kept.'));
  $('note-form').addEventListener('submit', e => { e.preventDefault(); const i = current(), note = $('f-note').value.trim(); if (!i || !note) return; state.update(i.id, { teamNotes: [...i.teamNotes, { at: Date.now(), text: note }] }, 'Team note added.'); $('f-note').value = ''; render(); });
  $('close-form').addEventListener('submit', e => { e.preventDefault(); const error = state.resolve(view.selected, $('f-resolution').value); $('close-error').textContent = error || ''; $('close-error').hidden = !error; if (!error) { render(); $('btn-reopen').focus(); toast('Outcome recorded. Request completed.'); } });
  $('btn-reopen').addEventListener('click', () => { changeSelected({ status: 'new', resolution: '' }, 'Request reopened for further work.'); $('f-resolution').value = ''; $('panel-title').focus({ preventScroll: true }); toast('Request reopened.'); });
  $('open-new').addEventListener('click', () => { $('new-form').reset(); $('n-error').hidden = true; for (const id of ['n-from', 'n-message']) $(id).removeAttribute('aria-invalid'); openDialog($('new-dialog')); $('n-from').focus(); });
  document.querySelectorAll('[data-example]').forEach(b => b.addEventListener('click', () => { const [source, from, message] = b.dataset.example.split('|'); $('n-source').value = source; $('n-from').value = from; $('n-message').value = message; $('n-message').focus(); }));
  $('new-form').addEventListener('submit', e => {
    e.preventDefault(); const from = $('n-from').value.trim(), message = $('n-message').value.trim(), problems = [];
    if (!from) problems.push('Add who it is from.'); if (message.length < 10) problems.push('Add a message of at least 10 characters.');
    $('n-error').textContent = problems.join(' '); $('n-error').hidden = !problems.length; $('n-from').setAttribute('aria-invalid', String(!from)); $('n-message').setAttribute('aria-invalid', String(message.length < 10));
    if (problems.length) { $(!from ? 'n-from' : 'n-message').focus(); return; }
    if (!window.TriageSorter) { $('n-error').hidden = false; $('n-error').textContent = 'The local sorter could not load. Your message is kept here; reload to retry.'; return; }
    const result = window.TriageSorter.sortMessage(message), id = state.add($('n-source').value, from, message, result);
    closeDialog($('new-dialog')); clearFilters(); navigate('inbox'); openPanel(id); toast(result.urgent ? 'Example flagged for urgent human review.' : 'Example sorted for review.');
  });
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => closeDialog(b.closest('dialog'))));
  $('open-team').addEventListener('click', () => { $('team-fields').replaceChildren(...D.TEAM.map(t => { const label = el('label', '', t.role), input = el('input'); input.name = t.id; input.value = state.personName(t.id); input.maxLength = 40; input.required = true; label.append(input); return label; })); openDialog($('team-dialog')); });
  $('team-form').addEventListener('submit', e => { e.preventDefault(); const team = {}; for (const t of D.TEAM) { const name = e.target.elements[t.id].value.trim(); if (!name) { e.target.elements[t.id].focus(); return; } team[t.id] = name; } state.saveTeam(team); closeDialog($('team-dialog')); refreshOwners(); render(); toast('Example names updated.'); });
  $('open-how').addEventListener('click', () => openDialog($('how-dialog'))); $('reset').addEventListener('click', () => openDialog($('reset-dialog')));
  $('confirm-reset').addEventListener('click', () => { state.reset(); closeDialog($('reset-dialog')); clearFilters(); refreshOwners(); $('sort').value = 'priority'; $('link-note').hidden = true; navigate('inbox'); toast('Original examples restored.'); });
  document.addEventListener('keydown', e => {
    const dialog = document.querySelector('dialog[open]'), typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if (e.key === 'Escape' && view.selected && (!dialog || dialog.id === 'detail-dialog')) { e.preventDefault(); closePanel(); }
    else if (e.key === '/' && !typing && !dialog && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); $('search').focus(); }
    else if (e.key.toLowerCase() === 'n' && !typing && !dialog && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); $('open-new').click(); }
  });
  $('timezone-note').textContent = 'Times use your browser’s timezone: ' + Intl.DateTimeFormat().resolvedOptions().timeZone + '. These are internal example follow-ups, not appointments.';
  refreshOwners(); render();
  const requested = new URLSearchParams(location.search).get('case');
  if (requested && state.item(requested)) { if (!isOpen(state.item(requested))) navigate('completed'); openPanel(requested); }
  else if (requested) { $('link-note').hidden = false; $('link-note').textContent = 'That example is unavailable. Choose an available request, or reload if saved answers did not load.'; }
  setInterval(() => { if (!document.hidden) renderRows(); }, 60000);
  window.Dashboard = { items: () => state.items().map(i => i.id), item: id => state.item(id) };
})();
