const logProjectNote = (p, t) => {
  postSystemMessage(p.id, t);
  NOTIFICATIONS.worker.unshift([t, p.id + ' · just now']);
};

function workshopCapacity() {
  const on = WORKER_TEAMS.reduce((a, w) => a + w[1], 0),
    fr = WORKER_COUNT - on,
    ed = state.role === 'owner';
  return `<div class="card">
    <div class="card-header" style="margin-bottom:6px">
      <div>
        <h3>Workshop capacity</h3>
        <div class="subtitle">
          Shop-floor workers on duty today
        </div>
      </div>
      ${ed ? `<button class="iconbtn" data-act="editcap" aria-label="Edit workers on duty" style="width:32px;height:32px">${icon('pen', 15)}</button>` : icon('hammer', 18)}
    </div>
    <div class="row" style="align-items:baseline;gap:8px">
      <b style="font-family:var(--font-display);font-size:32px">${on}</b><span class="muted">of ${WORKER_COUNT} workers on duty</span>
    </div>
    <div class="bar" style="margin:8px 0 14px">
      <i style="width:${(on / WORKER_COUNT) * 100}%"></i>
    </div>
    ${WORKER_TEAMS.map((w) => `<div class="row" style="flex-wrap:nowrap;margin-bottom:6px">
      <span class="muted" style="width:74px;font-size:12px">${w[0]}</span>
      <div class="bar b" style="flex:1">
        <i style="width:${Math.min(100, (w[1] / 6) * 100)}%"></i>
      </div>
      <b style="width:14px;text-align:right;font-size:12px">${w[1]}</b>
    </div>`).join('')}
    <p class="hint" style="margin-top:8px">One person makes about ${SCULPTURES_PER_PERSON_PER_MONTH} sculptures a month, so ${on} workers on duty can finish about ${on * SCULPTURES_PER_PERSON_PER_MONTH} a month. Delivery also depends on material availability and how complex each design is.</p>
    <p class="hint" style="margin-top:8px">${fr > 0 ? `${fr} worker${fr > 1 ? 's' : ''} free · accepting urgent orders is possible.` : 'Everyone is assigned. New urgent orders would delay current work.'}</p>
  </div>`;
}

function renderProduction(role) {
  const own = role === 'owner';
  const L = PROJECTS.filter((p) => p.phase >= 3)
    .slice()
    .sort((a, b) => PRIORITY_ORDER[a.pri] - PRIORITY_ORDER[b.pri] || Date.parse(a.due) - Date.parse(b.due));
  const dl = L.filter((p) => p.delay),
    hi = L.filter((p) => p.pri === 'High'),
    on = WORKER_TEAMS.reduce((a, w) => a + w[1], 0);
  const banner = dl.length
    ? `<div class="banner">
      <div class="banner-icon">
        ${icon('alert', 18)}
      </div>
      <div>
        <b>${dl.length} order${dl.length > 1 ? 's' : ''} need attention</b><span class="t">${dl.map((p) => p.id + ' ' + p.delay.split(' — ')[0]).join(' · ')}</span>
      </div>
    </div>`
    : `<div class="banner ok">
      <div class="banner-icon">
        ${icon('check', 18)}
      </div>
      <div>
        <b>No delays logged</b><span class="t">Every active commission is on track.</span>
      </div>
    </div>`;
  const row = (p) => ({
    cls: p.delay ? 'hot' : '',
    c: [
      `<b>${p.id}</b>`,
      p.item,
      p.team || '—',
      phaseLabel(p).replace('Production · ', ''),
      own
        ? `<input type="date" data-act="setdue" data-pid="${p.id}" value="${toIsoDate(p.due)}" aria-label="Deadline for ${p.id}" style="background:var(--inset);border:1px solid var(--border);border-radius:8px;padding:5px 8px">`
        : p.due,
      own
        ? `<select data-act="setpri" data-pid="${p.id}" aria-label="Priority for ${p.id}" style="background:var(--inset);border:1px solid var(--border);border-radius:8px;padding:6px 8px">${['High', 'Medium', 'Low'].map((x) => `<option ${x === p.pri ? 'selected' : ''}>${x}</option>`).join('')}</select>`
        : pill(p.pri, priorityColor(p.pri)),
      p.delay
        ? `<span class="red">${escapeHtml(p.delay)}</span>${own ? ` <button class="btn small" data-act="cleardelay" data-pid="${p.id}">Mark resolved</button>` : ''}`
        : '<span class="muted">None logged</span>',
      `<button class="btn small" data-act="prjchat" data-pid="${p.id}">${icon('msg', 14)}Chat</button>`,
    ],
  });
  const plan = `<div class="card">
    <div class="card-header">
      <div>
        <h3>This week</h3>
        <div class="subtitle">
          Weekly production plan · week of Oct 5, 2026 · replaces the whiteboard and paper calendar
        </div>
      </div>
      ${own ? `<button class="btn small" data-act="addplan">${icon('plus', 14)}Add to week</button>` : ''}
    </div>
    <div class="wkp">
      ${DAYS.map(
    (d) => {
      const it = state.plan.filter((x) => x.d === d);
      return `<div class="wkd ${d === 'Thu' ? 'today' : ''}"><b>${d}${d === 'Thu' ? ' · today' : ''}</b>${it.map((x) => `<div class="wki">
        <b>${x.pid}</b><small>${escapeHtml(x.task)}</small><small class="gold">${x.team}</small>${own ? `<button class="wkx" data-act="rmplan" data-v="${x.id}" aria-label="Remove ${x.pid} from ${d}">${icon('x', 11)}</button>` : ''}
      </div>`).join('') || '<small class="muted">Nothing planned</small>'}
    </div>`;
    },
  ).join('')}
    </div>
  </div>`;
  return `<div class="page-title">
    <div>
      <h2>${own ? 'Production &amp; delay' : 'Production board'}</h2>
      <p>${own ? 'Set priority tags and deadlines, plan the week, and review delay causes logged by the shop floor.' : 'See priorities, deadlines and the weekly plan. Log a delay cause if something blocks your work.'}</p>
    </div>
    <button class="btn${own ? '' : ' primary'}" data-act="logdelay">${icon('clock', 15)}Log delay cause</button>
  </div>
  ${banner}
  <div class="grid cols-4">
    ${kpiCard('Active commissions', L.length, 'in production or QA', '', 'doc')}${kpiCard('Delayed', dl.length, dl.length ? 'need a decision' : 'none right now', dl.length ? 'warn' : '', 'alert')}${kpiCard('High priority', hi.length, 'sorted to the top', '', 'clock')}${kpiCard('Workers on duty', on + ' / ' + WORKER_COUNT, WORKER_COUNT - on + ' free today', '', 'hammer')}
  </div>
  <div class="card flush">
    <div class="card-header" style="padding:18px 18px 0">
      <div>
        <h3>Active commissions</h3>
        <div class="subtitle">
          ${own ? 'Changing a priority or deadline alerts the assigned workers and posts to the project chat' : 'Highest priority first'}
        </div>
      </div>
    </div>
    ${tableHtml(['Project', 'Item', 'Team', 'Stage', 'Deadline', 'Priority', 'Delay cause', ''], L.map(row))}
  </div>
  <div class="grid cols-2-1">
    ${plan}${workshopCapacity()}
  </div>
  ${own ? rolesCard() : ''}`;
}

const capacityModal = () =>
  `<h3>Workers on duty today</h3>
  <div class="subtitle">
    Out of ${WORKER_COUNT} workers in total. The rest count as free.
  </div>
  <form class="form" data-form="cap" novalidate>
    ${WORKER_TEAMS.map((w, i) => field('cw' + i, w[0], inputHtml('cw' + i, 'number', '', w[1]))).join('')}
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Save</button>
    </div>
  </form>`;

const planModal = () =>
  `<h3>Add to this week</h3>
  <div class="subtitle">
    Shows on the weekly plan for the owner, the manager and the workers.
  </div>
  <form class="form" data-form="plan" novalidate>
    ${field(
    'wp',
    'Project',
    selectHtml(
      'wp',
      productionProjects().map((p) => p.id),
    ),
    {
      req: 1,
    },
  )}${field('wd', 'Day', selectHtml('wd', DAYS, 'Fri'), {
    req: 1,
  })}${field('wt', 'Team', selectHtml('wt', teamNames()), {
    req: 1,
  })}${field('wk', 'Task', inputHtml('wk', 'text', 'e.g. Sanding, left arm'), {
    req: 1,
  })}
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Add to plan</button>
    </div>
  </form>`;

Object.assign(actions, {
  editcap: () => openModal(capacityModal()),
  addplan: () => openModal(planModal()),
  rmplan: (a) => {
    state.plan = state.plan.filter((x) => String(x.id) !== a.dataset.v);
    keepScrollPosition(render);
    showToast('Removed from the weekly plan');
  },
  cleardelay: (a) => {
    const p = getProject(a.dataset.pid);
    const was = p.delay;
    p.delay = '';
    logProjectNote(p, `Delay resolved on ${p.id}: ${was.split(' — ')[0]}`);
    keepScrollPosition(render);
    showToast(`${p.id} delay marked resolved`);
  },
  prjchat: (a) => {
    state.tm = state.tm || createTeamChatState();
    const p = getProject(a.dataset.pid);
    if (!state.tm.g.some((g) => g.id === p.id)) {
      const tm = STAFF.filter((s) => s.team === p.team).map((s) => s.id);
      state.tm.g.push({
        id: p.id,
        name: p.id + ' · ' + p.item,
        kind: 'project',
        mem: ['owner', 'manager'].concat(tm),
        by: 'manager',
      });
    }
    state.tm.c = p.id;
    state.tm.tab = 'chat';
    navigateTo(state.role, 'team');
  },
});

Object.assign(changeHandlers, {
  setpri: (a) => {
    const p = getProject(a.dataset.pid);
    p.pri = a.value;
    logProjectNote(p, `Priority changed: ${p.id} is now ${a.value} · set by ${state.who}`);
    keepScrollPosition(render);
    showToast(`${p.id} is now ${a.value} priority · workers alerted`);
  },
  setdue: (a) => {
    const p = getProject(a.dataset.pid);
    if (!a.value) return;
    p.due = formatDate(a.value);
    logProjectNote(p, `Deadline changed: ${p.id} is now due ${p.due} · set by ${state.who}`);
    keepScrollPosition(render);
    showToast(`${p.id} deadline updated · workers alerted`);
  },
});

Object.assign(formHandlers, {
  cap: (f) => {
    const v = WORKER_TEAMS.map((w, i) => +fieldValue(f, 'cw' + i));
    if (v.some((x) => !(x >= 0) || x % 1)) {
      setFieldError(f, 'cw0', 'Use whole numbers, 0 or more.');
      return;
    }
    const s = v.reduce((a, b) => a + b, 0);
    if (s > WORKER_COUNT) {
      setFieldError(f, 'cw0', `That adds up to ${s}. The workshop has ${WORKER_COUNT} workers.`);
      return;
    }
    v.forEach((x, i) => (WORKER_TEAMS[i][1] = x));
    closeModal();
    render();
    showToast(`${s} of ${WORKER_COUNT} workers on duty`);
  },
  plan: (f) => {
    const k = fieldValue(f, 'wk');
    if (!k) {
      setFieldError(f, 'wk', 'Describe the task.');
      return;
    }
    state.plan.push({
      id: ++state.pn,
      d: fieldValue(f, 'wd'),
      pid: fieldValue(f, 'wp'),
      task: k,
      team: fieldValue(f, 'wt'),
    });
    closeModal();
    render();
    showToast('Added to the weekly plan');
  },
  delay: (f) => {
    const p = getProject(fieldValue(f, 'dp'));
    p.delay = fieldValue(f, 'dc') + (fieldValue(f, 'dn') ? ' — ' + fieldValue(f, 'dn') : '');
    const who = state.role === 'worker' ? 'M. Santos' : state.who;
    logProjectNote(p, `Delay logged on ${p.id} by ${who}: ${p.delay}`);
    NOTIFICATIONS.owner.unshift([`Delay logged · ${p.id}`, `${fieldValue(f, 'dc')} · ${who} · just now`]);
    closeModal();
    render();
    showToast('Delay logged · Owner and Manager alerted');
  },
});
