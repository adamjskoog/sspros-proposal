/* Local fictional inbox state. No network, credentials, or message delivery. */
(function (scope) {
  'use strict';
  const KEY = 'sspros-dashboard-v2', LEGACY_KEY = 'sspros-dashboard-v1';
  const STATUS = { new: 'New', waiting_us: 'Waiting on us', approved: 'Approved · not sent', waiting_customer: 'Waiting on customer', done: 'Completed' };
  const DEPARTMENTS = { electrical: 'Electrical', comms: 'Office', web: 'Website' };
  const isObject = value => value && typeof value === 'object' && !Array.isArray(value);
  const safeKey = key => typeof key === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(key) && !['__proto__', 'constructor', 'prototype'].includes(key);
  const finiteDate = value => typeof value === 'number' && Number.isFinite(value) && Math.abs(value) < 8640000000000000;
  const strings = value => Array.isArray(value) ? value.filter(v => typeof v === 'string').slice(0, 100) : [];
  const entries = value => Array.isArray(value) ? value.filter(v => isObject(v) && finiteDate(v.at) && typeof v.text === 'string').map(v => ({ at: v.at, text: v.text.slice(0, 5000) })) : [];

  function create({ data: D, results, storage, now = Date.now }) {
    let warning = '', migrated = false, volatile = false;
    const people = new Set([...D.TEAM.map(p => p.id), 'unassigned']);
    const fresh = () => ({ version: 2, anchorAt: now(), overrides: {}, added: [], team: {} });
    function normalize(raw, legacy) {
      if (!isObject(raw) || !isObject(raw.overrides) || !Array.isArray(raw.added) || !isObject(raw.team) || (!legacy && raw.version !== 2)) throw new Error('invalid stored state');
      const clean = fresh();
      if (!legacy && finiteDate(raw.anchorAt)) clean.anchorAt = raw.anchorAt;
      for (const [id, value] of Object.entries(raw.team)) if (people.has(id) && typeof value === 'string' && value.trim()) clean.team[id] = value.trim().slice(0, 40);
      for (const [id, o] of Object.entries(raw.overrides)) {
        if (!safeKey(id) || !isObject(o)) continue;
        const next = {};
        for (const field of ['draft', 'nextAction', 'resolution', 'pendingAction', 'pendingDue']) if (typeof o[field] === 'string') next[field] = o[field].slice(0, 12000);
        if (people.has(o.assignee)) next.assignee = o.assignee;
        if (Object.hasOwn(DEPARTMENTS, o.department)) next.department = o.department;
        if (Object.hasOwn(STATUS, o.status)) next.status = o.status;
        if (o.dueAt === null || finiteDate(o.dueAt)) next.dueAt = o.dueAt;
        for (const field of ['urgent', 'acknowledged', 'deliveryUnknown']) if (typeof o[field] === 'boolean') next[field] = o[field];
        if (['attempted', 'reached'].includes(o.contactOutcome)) next.contactOutcome = o.contactOutcome;
        next.log = entries(o.log); next.teamNotes = entries(o.teamNotes);
        if (legacy) {
          if (o.lane === 'urgent') { next.urgent = true; next.department = 'electrical'; }
          else if (Object.hasOwn(DEPARTMENTS, o.lane)) next.department = o.lane;
          if (next.status === 'waiting_customer') {
            next.status = 'waiting_us'; next.deliveryUnknown = true;
            next.log.push({ at: now(), text: 'Imported an earlier waiting status. Delivery was not recorded; review the next action.' });
          }
          // The old callback action closed urgent work without recording a resolution.
          const wasUrgent = o.lane === 'urgent' || ['C21', 'C25', 'C26', 'P1'].includes(id);
          if (next.status === 'done' && wasUrgent && !next.resolution) {
            next.status = 'waiting_us'; next.urgent = true;
            next.log.push({ at: now(), text: 'Earlier callback closure needs an outcome. Request reopened for review.' });
          }
        }
        clean.overrides[id] = next;
      }
      const reserved = new Set([...D.SAVED, ...D.WRITTEN].map(item => item.id));
      for (const a of raw.added) {
        if (!isObject(a) || !safeKey(a.id) || reserved.has(a.id) || !Object.hasOwn(D.SOURCES, a.source) || !finiteDate(a.receivedAt) || typeof a.message !== 'string' || typeof a.title !== 'string') continue;
        reserved.add(a.id);
        const department = Object.hasOwn(DEPARTMENTS, a.department) ? a.department : Object.hasOwn(DEPARTMENTS, a.lane) ? a.lane : 'electrical';
        clean.added.push({ id: a.id, kind: 'sorted', source: a.source, from: String(a.from || 'Example customer').slice(0, 150), title: a.title.slice(0, 200), receivedAt: a.receivedAt, department, urgent: a.urgent === true || a.lane === 'urgent', status: 'new', message: a.message.slice(0, 12000), service: String(a.service || 'Review the original message.'), location: String(a.location || 'Not provided'), timing: String(a.timing || 'Not provided'), missing: strings(a.missing), next: String(a.next || 'A person reviews the original message.'), draft: typeof a.draft === 'string' ? a.draft.slice(0, 12000) : null, notes: String(a.notes || 'Sorted using local keyword rules.') });
      }
      return clean;
    }
    function load() {
      try {
        const raw = storage.getItem(KEY);
        if (raw !== null) return normalize(JSON.parse(raw), false);
        const old = storage.getItem(LEGACY_KEY);
        if (old !== null) { const value = normalize(JSON.parse(old), true); migrated = true; return value; }
      } catch (error) {
        warning = 'Saved changes could not be read. The original examples are available; the previous saved copy has been kept.';
        // Do not overwrite a corrupt/unsupported record automatically.
        volatile = true;
      }
      return fresh();
    }
    let store = load();
    function persist() {
      if (volatile) return false;
      try { storage.setItem(KEY, JSON.stringify(store)); return true; }
      catch { volatile = true; warning = 'Browser storage is unavailable. Changes last for this visit only.'; return false; }
    }
    const fieldLabels = { location: 'location', timing: 'timing', property_type: 'home or business', scope_details: 'scope details' };
    const cases = new Map((Array.isArray(results?.cases) ? results.cases : []).filter(c => isObject(c) && isObject(c.handoff)).map(c => [c.id, c]));
    function baseItems() {
      const saved = D.SAVED.flatMap(s => {
        const c = cases.get(s.id), h = c?.handoff;
        if (!h || !Array.isArray(h.missing_fields) || !['service_summary', 'next_action'].every(k => typeof h[k] === 'string') || typeof c.inquiry !== 'string' || !(h.draft_reply === null || typeof h.draft_reply === 'string')) return [];
        const urgent = h.route === 'human_escalation';
        return [{ id: s.id, kind: 'saved', source: 'website', from: s.from, title: s.title, receivedAt: store.anchorAt - s.minutesAgo * 60000, department: h.route === 'estimator' || urgent ? 'electrical' : 'comms', urgent, status: s.status || 'new', message: c.inquiry, service: h.service_summary, location: typeof h.location === 'string' && h.location ? h.location : 'Not provided', timing: typeof h.timing === 'string' && h.timing ? h.timing : 'Not provided', missing: strings(h.missing_fields).map(f => fieldLabels[f] || f), next: h.next_action, draft: h.draft_reply, notes: [h.reviewer_notes, c.passed ? 'Passed the selected automatic checks. A person still reviews the meaning.' : 'Some automatic checks failed. Review the original answer carefully.'].filter(v => typeof v === 'string').join('\n\n') }];
      });
      return [...saved, ...D.WRITTEN.map(w => ({ ...w, kind: 'written', department: w.lane === 'urgent' ? 'electrical' : w.lane, urgent: w.lane === 'urgent', receivedAt: store.anchorAt - w.minutesAgo * 60000 })), ...store.added];
    }
    const personName = id => id === 'unassigned' ? 'Unassigned' : store.team[id] || D.TEAM.find(p => p.id === id)?.name || 'Unassigned';
    function item(id) {
      const base = baseItems().find(b => b.id === id); if (!base) return null;
      const override = store.overrides[id] || {};
      const department = override.department || base.department;
      const urgent = override.urgent ?? base.urgent;
      const seededMinutes = { E2: -45, C18: 120, W2: 240 }[id];
      const seed = [{ at: base.receivedAt, text: 'Received · ' + base.from }, { at: base.receivedAt + 1000, text: { saved: 'Recorded AI answer loaded; a person reviews it.', written: 'Written example loaded.', sorted: 'Local keyword rules applied; a person reviews the result.' }[base.kind] }];
      return { ...base, dueAt: seededMinutes === undefined ? null : store.anchorAt + seededMinutes * 60000, ...override, department, urgent, originalDraft: base.draft, originalNext: base.next, assignee: override.assignee || (urgent ? 'oncall' : D.LANES[department].person), nextAction: override.nextAction ?? base.next, log: [...seed, ...(override.log || [])], teamNotes: override.teamNotes || [] };
    }
    const items = () => baseItems().map(b => item(b.id));
    function update(id, patch, message) {
      if (!item(id)) return;
      const o = { ...(store.overrides[id] || {}), ...patch };
      if (message) o.log = [...(o.log || []), { at: now(), text: message }];
      store.overrides[id] = o; persist();
    }
    function editDraft(id, draft) {
      const i = item(id); if (!i || i.urgent || i.status === 'done') return;
      update(id, { draft, ...(i.status === 'approved' ? { status: 'waiting_us' } : {}) }, i.status === 'approved' ? 'Draft edited; previous approval cleared.' : null);
    }
    function approve(id) {
      const i = item(id);
      if (!i || i.urgent || i.status === 'done') return 'This request is not available for draft approval.';
      if (!i.draft?.trim()) return 'Write a reply before approving it.';
      if (i.assignee === 'unassigned') return 'Choose an owner before approving the reply.';
      update(id, { status: 'approved', deliveryUnknown: false }, 'Reply approved by ' + personName(i.assignee) + (i.draft !== i.originalDraft ? ' (edited)' : '') + '. Example only; nothing was sent.');
      return null;
    }
    function resolve(id, resolution) {
      const i = item(id);
      if (!i || !resolution.trim()) return 'Record the outcome before closing this request.';
      if (i.assignee === 'unassigned') return 'Choose the person responsible for this outcome.';
      update(id, { status: 'done', resolution: resolution.trim() }, 'Closed by ' + personName(i.assignee) + ': ' + resolution.trim()); return null;
    }
    function add(source, from, message, result) {
      const id = 'N' + now().toString(36) + Math.random().toString(36).slice(2, 8);
      const urgent = result.lane === 'urgent';
      store.added.push({ id, kind: 'sorted', source, from: D.SOURCES[source] + ' · ' + from, title: result.title, receivedAt: now(), department: urgent ? 'electrical' : result.lane, urgent, status: 'new', message, service: 'Review the original message. No new AI summary was generated.', location: result.missing.includes('location') ? 'Not provided' : 'Mentioned in the message; verify it', timing: result.missing.includes('timing') ? 'Not provided' : 'Mentioned in the message; verify it', missing: result.missing, next: urgent ? 'A qualified person reviews the concern and handles contact.' : 'Review the original message and confirm the next action.', draft: result.draft, notes: result.reasons.join(' ') + ' Local keyword rules can miss or misread a concern. This is not a new AI answer.' }); persist(); return id;
    }
    persist();
    return { item, items, personName, update, editDraft, approve, resolve, add,
      health: () => ({ warning, volatile, migrated, savedCount: baseItems().filter(i => i.kind === 'saved').length, expectedSaved: D.SAVED.length }),
      saveTeam(team) { store.team = team; persist(); },
      reset() { store = fresh(); volatile = false; warning = ''; migrated = false; persist(); },
      export: () => JSON.parse(JSON.stringify(store))
    };
  }
  const api = { create, KEY, LEGACY_KEY, STATUS, DEPARTMENTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else scope.DashboardState = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
