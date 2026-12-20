'use strict';
// A separate design prototype. All records are illustrative and stay in memory.
(() => {
  const $ = id => document.getElementById(id);
  const anchor = Date.now();
  const hour = 3600000;
  const fixtures = [
    { id: 'p1', title: 'Outlet sparked at the dental office', from: 'Oak Street Dental', channel: 'Phone', owner: 'On-call lead', urgent: true, state: 'review', age: 12, location: 'City not provided', timing: 'As soon as possible', next: 'A qualified person reviews the concern and calls back.', message: 'One of the outlets in our back room sparked, and part of the office has no power. Could someone call us back?', draft: '' },
    { id: 'p2', title: 'Office build-out in Tampa', from: 'Jordan · Bayline Builders', channel: 'Website', owner: 'Sam', state: 'review', age: 75, location: 'Tampa', timing: 'Next month', next: 'Review the scope and request the floor plan.', message: 'We are planning a small office build-out in Tampa next month. We need lighting and some additional outlets. I can send the floor plan if that helps.', draft: 'Hi Jordan, thanks for reaching out. Could you send the floor plan and any details about the lighting and outlets you have in mind? Our estimator can review the information and discuss next steps.' },
    { id: 'p3', title: 'Panel upgrade — ready for the next step', from: 'Chris P.', channel: 'Email', owner: 'Sam', state: 'waiting', age: 300, due: anchor - hour, location: 'Riverview', timing: 'Next few weeks', next: 'Confirm the estimate is current before discussing dates.', message: 'We would like to go ahead with the panel upgrade estimate. What should we do next?', draft: 'Hi Chris, thank you. We will review the estimate details and follow up with the next steps.' },
    { id: 'p4', title: 'A question about generator installation', from: 'Joe M.', channel: 'Text', owner: 'Alex', state: 'review', age: 95, location: 'Not provided', timing: 'Not provided', next: 'Ask for the job location and preferred timeframe.', message: 'Do you install generators? We are interested in getting one for our house.', draft: 'Hi Joe, thanks for getting in touch. What city or ZIP code is the property in, and when are you hoping to have the work done?' },
    { id: 'p5', title: 'Can we move the ceiling fan appointment?', from: 'Maria G.', channel: 'Text', owner: 'Alex', state: 'waiting', age: 150, due: anchor + 3 * hour, location: 'On the existing job record', timing: 'Thursday requested', next: 'Check availability with the crew before confirming.', message: 'Could we move our ceiling fan appointment to Thursday? The same time would be great if it is available.', draft: 'Hi Maria, thanks for the heads-up. We will check Thursday with the crew and let you know what is available.' },
    { id: 'p6', title: 'The contact form gets stuck on my phone', from: 'A website visitor', channel: 'Website', owner: 'Adam', state: 'review', age: 120, location: 'Website task', timing: 'Not provided', next: 'Reproduce the problem and record the affected device.', message: 'I tried to send your contact form from my phone, but it kept spinning. I called the office instead.', draft: 'Thank you for letting us know. We appreciate the details and will look into the form.' },
    { id: 'p7', title: 'Lighting scope for the new reception area', from: 'Harbor Dental', channel: 'Email', owner: 'Unassigned', state: 'review', age: 180, location: 'Clearwater', timing: 'Next month', next: 'Assign a reviewer and request the project notes.', message: 'We are refreshing our reception area in Clearwater next month and would like to discuss the lighting. Who should we speak to?', draft: 'Thank you for reaching out. Could you share the project notes or any plans for the reception area? We can then discuss the next steps.' },
    { id: 'p8', title: 'Following up on the warehouse plans', from: 'Brandon Warehouse', channel: 'Email', owner: 'Sam', state: 'waiting', age: 240, due: anchor + 24 * hour, location: 'Brandon', timing: 'Not yet confirmed', next: 'Check whether the revised drawings have arrived.', message: 'We will send the revised warehouse drawings tomorrow. Please use the new set when reviewing the lighting.', draft: 'Thank you for the update. We will look for the revised drawings before reviewing the lighting scope.' },
    { id: 'p9', title: 'Thanks — the new lights look great', from: 'Ken L.', channel: 'Text', owner: 'Alex', state: 'closed', age: 400, location: 'Existing customer', timing: 'Completed job', next: 'No further action recorded for this example.', message: 'The lights look great. Thanks for making the whole process easy.', draft: 'Thank you, Ken. We are glad you are happy with the lights.' }
  ];
  const labels = { inbox: ['Your office, in order.', 'A little clarity for the work ahead.', 'All open requests'], attention: ['A few things need you.', 'Urgent concerns, overdue actions, and requests waiting for an owner.', 'Needs attention'], review: ['Ready for your review.', 'Read the original, refine the draft, and decide the next step.', 'Drafts to review'], followups: ['Keep the conversation moving.', 'Every scheduled next step, with someone to carry it forward.', 'Scheduled follow-ups'], completed: ['Work brought to a close.', 'A useful record of the requests already handled.', 'Completed requests'] };
  let records;
  let selected = null;
  let currentView = 'inbox';
  let returnId = null;
  let toastTimer;
  const media = typeof matchMedia === 'function' ? matchMedia('(max-width: 1179px)') : { matches: false };
  const current = () => records.find(item => item.id === selected);
  const text = (tag, className, value) => { const node = document.createElement(tag); node.className = className; node.textContent = value; return node; };
  const isOpen = item => item.state !== 'closed';
  const overdue = item => isOpen(item) && item.due && item.due < anchor;
  const attention = item => isOpen(item) && (item.urgent || overdue(item) || item.owner === 'Unassigned');
  const matchesView = (item, view) => ({ inbox: isOpen(item), attention: attention(item), review: isOpen(item) && !item.urgent && item.state === 'review', followups: isOpen(item) && Boolean(item.due), completed: !isOpen(item) })[view];
  const counts = () => Object.fromEntries(Object.keys(labels).map(key => [key, records.filter(item => matchesView(item, key)).length]));
  function stateInfo(item) {
    if (item.state === 'closed') return ['Completed', 'green-tone'];
    if (item.urgent) return [item.contacted ? 'Follow-up needed' : 'Urgent review', 'urgent-tone'];
    if (item.owner === 'Unassigned') return ['Needs owner', 'amber-tone'];
    if (item.state === 'approved') return ['Approved · not sent', 'blue-tone'];
    if (overdue(item)) return ['Follow-up overdue', 'amber-tone'];
    if (item.state === 'waiting') return ['Follow-up', 'neutral-tone'];
    return ['Review draft', 'blue-tone'];
  }
  function dateLabel(item) {
    if (!isOpen(item)) return 'Closed example';
    if (!item.due) return item.urgent ? 'Human review needed' : 'Due date not set';
    const d = new Date(item.due);
    return (overdue(item) ? 'Overdue · ' : 'Due · ') + d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  function priority(item) { return item.urgent ? 0 : overdue(item) ? 1 : item.owner === 'Unassigned' ? 2 : 3; }
  function shown() {
    const q = $('search').value.trim().toLowerCase();
    return records.filter(item => matchesView(item, currentView) && ($('channel').value === 'all' || $('channel').value === item.channel) && [item.title, item.from, item.message, item.owner, item.location].join(' ').toLowerCase().includes(q)).sort((a, b) => priority(a) - priority(b) || b.age - a.age || a.id.localeCompare(b.id));
  }
  function announce(message) {
    $('toast').textContent = message; $('toast').hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 5500);
  }
  function log(item, message) { item.activity.unshift(message); }
  function renderActivity() {
    const item = current(); if (!item) return;
    $('activity-count').textContent = '(' + item.activity.length + ')';
    $('activity-list').replaceChildren(...item.activity.map(entry => text('li', '', entry)));
  }
  function renderCounts() {
    const values = counts();
    document.querySelectorAll('[data-count]').forEach(node => { node.textContent = values[node.dataset.count]; });
    for (const key of ['attention', 'review', 'followups']) $('summary-' + key).textContent = values[key];
    document.querySelectorAll('[data-view]').forEach(button => { if (button.dataset.view === currentView) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current'); });
  }
  function renderList() {
    renderCounts();
    if (currentView === 'connections') return;
    const visible = shown();
    $('result-count').textContent = visible.length + ' of ' + counts()[currentView] + ' requests in this view';
    $('requests').replaceChildren(...visible.map(item => {
      const li = document.createElement('li');
      const button = document.createElement('button'); button.type = 'button'; button.id = 'request-' + item.id; button.className = 'request-row' + (item.urgent ? ' urgent-row' : ''); button.dataset.id = item.id;
      button.setAttribute('aria-pressed', String(item.id === selected));
      const main = text('span', 'row-main', '');
      main.append(text('span', 'row-title', item.title), text('span', 'row-meta', item.from + ' · ' + item.channel), text('span', 'row-next', item.next));
      const aside = text('span', 'row-aside', ''); const owner = text('span', 'row-owner', '');
      owner.append(text('span', 'avatar', item.owner === 'Unassigned' ? '?' : item.owner[0]), text('span', '', item.owner));
      const [label, tone] = stateInfo(item);
      aside.append(owner, text('span', 'status-pill ' + tone, label), text('span', 'row-due' + (overdue(item) ? ' overdue' : ''), dateLabel(item)));
      button.append(main, aside); button.addEventListener('click', () => openItem(item.id)); li.append(button); return li;
    }));
    $('empty-state').hidden = visible.length > 0;
    const filtering = Boolean($('search').value.trim() || $('channel').value !== 'all');
    $('empty-title').textContent = filtering ? 'No matching requests' : 'Nothing here right now';
    $('empty-description').textContent = filtering ? 'Try another phrase or clear the filters.' : 'Choose another view or add a fictional example.';
    $('clear-filters').hidden = !filtering;
  }
  function updateDetailStatus() {
    const item = current(); if (!item) return;
    const [label, tone] = stateInfo(item); $('detail-state').textContent = label; $('detail-state').className = 'status-pill ' + tone;
    $('approve-draft').disabled = item.state === 'approved' || item.state === 'closed';
    $('approve-draft').textContent = item.state === 'approved' ? 'Approved · not sent' : 'Approve draft';
    renderActivity();
  }
  function localDate(timestamp) {
    const date = new Date(timestamp);
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  }
  function renderDetail() {
    const item = current(); $('detail').hidden = !item; $('detail-placeholder').hidden = Boolean(item);
    if (!item) return;
    $('detail-title').textContent = item.title; $('detail-channel').textContent = item.channel; $('detail-person').textContent = item.from;
    $('detail-age').textContent = item.age + ' min ago · example'; $('owner').value = item.owner; $('next-action-text').textContent = item.next;
    $('original-message').textContent = item.message; $('location').textContent = item.location; $('timing').textContent = item.timing;
    $('draft').value = item.draft; $('draft-status').textContent = item.state === 'approved' ? 'Approved revision kept for this visit. Nothing sent.' : 'Edits are kept for this visit.';
    $('reply-section').hidden = item.urgent || item.state === 'closed'; $('urgent-instruction').hidden = !item.urgent; $('callback-section').hidden = !item.urgent;
    $('callback-outcome').value = ''; $('followup-form').hidden = item.state === 'closed'; $('owner').disabled = item.state === 'closed';
    $('followup-action').value = item.pendingAction ?? item.next; $('followup-date').value = item.pendingDate ?? (item.due ? localDate(item.due) : '');
    $('followup-feedback').textContent = item.due ? dateLabel(item) : 'No follow-up scheduled yet.';
    updateDetailStatus();
  }
  function placeDetail() {
    const dialog = $('detail-dialog');
    if (media.matches && selected) {
      $('modal-detail-home').append($('detail'));
      if (!dialog.open) { if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', ''); }
    } else {
      $('detail-home').prepend($('detail'));
      if (dialog.open) { if (dialog.close) dialog.close(); else dialog.removeAttribute('open'); }
    }
  }
  function openItem(id) {
    selected = id; returnId = id; renderList(); renderDetail(); placeDetail();
    $('detail-title').focus({ preventScroll: true }); $('detail').querySelector('.detail-scroll').scrollTop = 0;
  }
  function closeDetail(restore = true) {
    selected = null; placeDetail(); renderDetail(); renderList();
    if (restore) ($('request-' + returnId) || $('list-title')).focus({ preventScroll: true });
  }
  function navigate(view) {
    closeDetail(false); currentView = view;
    $('inbox-view').hidden = view === 'connections'; $('connections-view').hidden = view !== 'connections';
    if (view !== 'connections') { const [title, description, listTitle] = labels[view]; $('view-title').textContent = title; $('view-description').textContent = description; $('list-title').textContent = listTitle; }
    renderList(); renderCounts();
  }
  function reset() {
    records = fixtures.map(item => ({ ...item, activity: ['Illustrative request added to the concept.'] }));
    $('search').value = ''; $('channel').value = 'all'; navigate('inbox');
  }
  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.view)));
  document.querySelectorAll('[data-summary]').forEach(button => button.addEventListener('click', () => { $('search').value = ''; $('channel').value = 'all'; navigate(button.dataset.summary); }));
  $('search').addEventListener('input', () => { if (currentView === 'connections') navigate('inbox'); renderList(); });
  $('channel').addEventListener('change', renderList);
  $('clear-filters').addEventListener('click', () => { $('search').value = ''; $('channel').value = 'all'; renderList(); $('search').focus(); });
  $('close-detail').addEventListener('click', () => closeDetail());
  $('detail-dialog').addEventListener('cancel', event => { event.preventDefault(); closeDetail(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && selected && !$('new-dialog').open) { event.preventDefault(); closeDetail(); } });
  if (media.addEventListener) media.addEventListener('change', placeDetail);
  $('owner').addEventListener('change', event => { const item = current(); if (!item) return; item.owner = event.target.value; log(item, 'Assigned to ' + item.owner + '.'); renderList(); updateDetailStatus(); announce('Owner updated. Your draft is still here.'); });
  $('draft').addEventListener('input', event => {
    const item = current(); if (!item) return; const wasApproved = item.state === 'approved'; item.draft = event.target.value;
    if (wasApproved) { item.state = 'review'; log(item, 'Draft edited; previous approval cleared.'); }
    $('draft-status').textContent = wasApproved ? 'Changed since approval. Review this revision again.' : 'Working draft kept for this visit.';
    renderList(); updateDetailStatus();
  });
  $('approve-draft').addEventListener('click', () => {
    const item = current(); if (!item || item.urgent || item.state === 'closed') return;
    if (!item.draft.trim()) { announce('Add a reply before approving the draft.'); $('draft').focus(); return; }
    if (item.owner === 'Unassigned') { announce('Choose an owner before approving the draft.'); $('owner').focus(); return; }
    item.state = 'approved'; log(item, 'Draft approved in the example. Nothing sent.'); renderList(); updateDetailStatus(); $('draft-status').textContent = 'Approved revision kept for this visit. Nothing sent.'; announce('Draft approved. Nothing has been sent.');
  });
  $('followup-action').addEventListener('input', event => { if (current()) current().pendingAction = event.target.value; });
  $('followup-date').addEventListener('input', event => { if (current()) current().pendingDate = event.target.value; });
  $('followup-form').addEventListener('submit', event => {
    event.preventDefault(); const item = current(); if (!item) return;
    const action = $('followup-action').value.trim(); const dateValue = $('followup-date').value; const due = new Date(dateValue + 'T12:00:00').getTime();
    if (!action || !Number.isFinite(due)) { $('followup-feedback').textContent = 'Add a next action and a valid date.'; return; }
    if (item.owner === 'Unassigned') { $('followup-feedback').textContent = 'Choose an owner for this follow-up.'; $('owner').focus(); return; }
    item.next = action; item.due = due; delete item.pendingAction; delete item.pendingDate;
    log(item, 'Follow-up set for ' + dateValue + ': ' + action); $('next-action-text').textContent = action; $('followup-feedback').textContent = 'Follow-up saved for ' + dateValue + ' in this example.';
    renderList(); updateDetailStatus(); announce('Follow-up saved with ' + item.owner + ' as the owner.');
  });
  $('record-callback').addEventListener('click', () => {
    const item = current(); if (!item?.urgent) return;
    const outcome = $('callback-outcome').value;
    if (!outcome) { announce('Choose the contact outcome first.'); $('callback-outcome').focus(); return; }
    item.contacted = true;
    item.next = outcome === 'attempted' ? 'No answer. A qualified person decides the next contact attempt.' : 'Customer reached. A qualified person records the next action.';
    log(item, outcome === 'attempted' ? 'Contact attempted; no answer. Request remains open.' : 'Customer reached; follow-up required. Request remains open.');
    $('next-action-text').textContent = item.next; $('followup-action').value = item.next; delete item.pendingAction;
    renderList(); updateDetailStatus(); announce('Contact outcome recorded. The urgent request remains open.');
  });
  $('reset-example').addEventListener('click', () => { if (window.confirm('Reset this fictional example? Changes from this visit will be cleared.')) { reset(); announce('Example reset.'); } });
  $('add-example').addEventListener('click', () => { $('new-form').reset(); if ($('new-dialog').showModal) $('new-dialog').showModal(); else $('new-dialog').setAttribute('open', ''); $('new-name').focus(); });
  function closeNew() { if ($('new-dialog').close) $('new-dialog').close(); else $('new-dialog').removeAttribute('open'); }
  $('cancel-new').addEventListener('click', closeNew);
  $('new-form').addEventListener('submit', event => {
    event.preventDefault(); const name = $('new-name').value.trim(), message = $('new-message').value.trim();
    if (!name || message.length < 10) { announce('Add a name and a message of at least 10 characters.'); return; }
    const id = 'local-' + Date.now() + '-' + records.length;
    records.push({ id, title: 'New request from ' + name, from: name, channel: 'Website', owner: 'Unassigned', state: 'review', age: 0, location: 'Not reviewed', timing: 'Not reviewed', next: 'Assign a person to review the original message.', message, draft: '', activity: ['Manually added fictional example. No AI classification performed.'] });
    closeNew(); $('search').value = ''; $('channel').value = 'all'; navigate('inbox'); openItem(id); announce('Example added for manual review.');
  });
  $('list-title').tabIndex = -1;
  reset();
  const requested = new URLSearchParams(location.search).get('request');
  if (requested && records.some(item => item.id === requested)) openItem(requested);
  else if (!media.matches) { selected = 'p2'; renderList(); renderDetail(); }
})();
