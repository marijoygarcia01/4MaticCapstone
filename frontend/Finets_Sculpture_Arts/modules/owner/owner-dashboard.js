const productionProjects = () => PROJECTS.filter((p) => p.phase >= 3 && p.phase <= 4);

const variancePercent = (a, e) => (e ? Math.round(((a - e) / e) * 100) : 0);

const flaggedProjects = () =>
  productionProjects().filter((p) => variancePercent(p.rAct, p.rEst) > 15 || variancePercent(p.fAct, p.fEst) > 15);

function renderDashboard() {
  const pp = PROJECTS.filter((p) => p.phase >= 3);
  const hot = PROJECTS.find((p) => p.id === 'PRJ-001'),
    fl = flaggedProjects();
  const pend = PROJECTS.filter((p) => p.quote && p.quote.st === 'pending');
  const pq = pend.reduce((a, p) => a + quoteTotal(p.quote), 0);
  const L = pp.filter((p) => !state.oq || (p.id + p.client + p.item).toLowerCase().includes(state.oq.toLowerCase()));
  return `<div class="page-title">
    <div>
      <h2>Good evening, Owner</h2>
      <p>Thursday, Oct 8, 2026 · workshop overview</p>
    </div>
    <div class="row">
      <button class="btn primary" data-act="go" data-r="owner" data-v="orders">${icon('plus', 15)}Review new inquiry</button><button class="btn" data-act="upload" data-pid="PRJ-006">${icon('upload', 15)}Upload 3D concept</button><button class="btn" data-act="restock">${icon('layers', 15)}Log material restock</button>
    </div>
  </div>
  <div class="grid cols-5">
    ${kpiCard('Active commissions', pp.length, `<span class="ok">2 on schedule</span> · 2 need attention`, '', 'doc')}${kpiCard('Delayed orders', '1', 'PRJ-001 past target', 'warn', 'alert')}${kpiCard('Low-stock materials', MATERIALS.filter(isLowStock).length, 'Resin below threshold', 'warn', 'layers')}${kpiCard('New inquiries', '1', 'PRJ-006 awaiting review', '', 'msg')}${kpiCard('Pending quotations', formatPeso(pq), `${pend.length} awaiting client approval`, '', 'file')}
  </div>
  <div class="banner">
    <div class="banner-icon">
      ${icon('alert', 18)}
    </div>
    <div>
      <b>Delay alert · ${hot.id} ${hot.item} (${hot.client})</b><span class="t">High priority · target ${hot.due} · ${hot.delay}</span>
    </div>
    <span class="spacer"></span><button class="btn small" data-act="open" data-pid="PRJ-001">View order</button><button class="btn small" data-act="restock">Log restock</button>
  </div>
  <div class="banner info">
    <div class="banner-icon">
      ${icon('alert', 18)}
    </div>
    <div>
      <b>High Material Variance Warning · PRJ-001</b><span class="t">Resin used is ${variancePercent(hot.rAct, hot.rEst)}% above the estimate to date (${hot.rAct} kg vs ${hot.rEst} kg). Flagged for manager review.</span>
    </div>
    <span class="spacer"></span><button class="btn small" data-act="go" data-r="owner" data-v="materials">Open materials</button>
  </div>
  <div class="grid cols-2-1">
    <div class="card flush">
      <div style="padding:18px 18px 4px" class="card-header">
        <div>
          <h3>Ongoing projects</h3>
          <div class="subtitle">
            Live production pipeline
          </div>
        </div>
        <div class="search" style="max-width:280px;flex:0 1 280px">
          ${icon('search', 15)}<input id="oq" data-bind="oq" placeholder="Search ID, client or character" value="${escapeHtml(state.oq || '')}" aria-label="Search projects">
        </div>
      </div>
      ${tableHtml(
    ['Project', 'Client', 'Character', 'Stage', 'Deadline', 'Priority'],
    L.map((p) => ({
      attr: `data-act="open" data-pid="${p.id}"`,
      cls: p.delay ? 'hot' : '',
      c: [
        `<b>${p.id}</b>`,
        p.client,
        p.item,
        pill(phaseLabel(p).replace('Production · ', ''), p.phase === 4 ? 'r' : 'b'),
        p.due,
        pill(p.pri, priorityColor(p.pri)) + (p.id === 'PRJ-001' ? ' ' + pill('Delayed', 'r') : ''),
      ],
    })),
  )}
    </div>
    <div style="display:flex;flex-direction:column;gap:16px;min-width:0">
      ${workshopCapacity()}
      <div class="card">
        <div class="card-header" style="margin-bottom:8px">
          <h3>Material summary</h3>
          <button class="btn small" data-act="go" data-r="owner" data-v="materials">Open</button>
        </div>
        ${MATERIALS.filter((m) => ['Resin', 'Acrylic paint', 'Gray primer', 'Bubble wrap'].includes(m.n)).map((m) => `<div style="margin-bottom:12px">
          <div class="row" style="justify-content:space-between;font-size:12.5px">
            <b>${m.n}</b><span class="${isLowStock(m) ? 'red' : 'muted'}">${freeStock(m)} ${m.u} free of ${m.on}</span>
          </div>
          <div class="bar ${isLowStock(m) ? 'r' : 'g'}" style="margin-top:5px"><i style="width:${(freeStock(m) / m.on) * 100}%"></i>
        </div>
      </div>`).join('')}
      </div>
    </div>
  </div>
  <div class="grid cols-2">
    <div class="card">
      <div class="card-header">
        <div>
          <h3>Pipeline by phase</h3>
          <div class="subtitle">
            All open commissions
          </div>
        </div>
      </div>
      <div class="grid pipe" style="gap:10px">
        ${PHASES.slice(
   0,
   5,
 )
   .map(
     (n, i) =>
       `<div class="card" style="background:var(--inset);padding:12px">
          <div class="muted" style="font-size:12px">
            ${n}
          </div>
          <b style="font-family:var(--font-display);font-size:24px">${PROJECTS.filter((p) => p.phase === i).length}</b>
        </div>`,
   )
   .join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-header">
        <div>
          <h3>Recent QA inspections</h3>
          <div class="subtitle">
            Latest log entries
          </div>
        </div>
        <button class="btn small" data-act="go" data-r="owner" data-v="qa">Open</button>
      </div>
      <div class="list">
        ${QA_LOG.slice(
   0,
   3,
 )
   .map(
     (q) =>
       `<div>
          <div class="icon-badge ${q.res === 'Failed' ? 'r' : 'g'}">${icon(q.res === 'Failed' ? 'alert' : 'check', 14)}
        </div>
        <div class="item-text">
          <b>${q.pid} · ${q.stage}</b><small>${q.def === '—' ? q.note : q.def + ' — ' + q.note}</small>
        </div>
        ${pill(q.res, q.res === 'Failed' ? 'r' : 'g')}
      </div>`,
   )
   .join('')}
      </div>
    </div>
  </div>`;
}

function renderOrders() {
  const f = state.pf;
  const L = PROJECTS.filter((p) => f === 'All' || PHASES[p.phase] === f);
  const p = getProject(state.pid) || PROJECTS[0];
  return `<div class="page-title">
    <div>
      <h2>Custom orders</h2>
      <p>Inquiries, concepts, quotations and active commissions under one Project ID.</p>
    </div>
  </div>
  <div class="chips" role="group" aria-label="Phase">
    ${['All', ...PHASES].map((x) => `<button aria-pressed="${f === x}" data-act="pf" data-v="${x}">${x}</button>`).join('')}
  </div>
  <div class="card flush">
    ${tableHtml(
   ['Project', 'Client', 'Item', 'Phase', 'Priority', 'Deadline', 'Quote'],
   L.map((x) => ({
     attr: `data-act="pickrow" data-pid="${x.id}"`,
     cls: x.id === p.id ? 'sel' : '',
     c: [
       `<b>${x.id}</b>`,
       x.client,
       x.item,
       pill(phaseLabel(x), 'b'),
       pill(x.pri, priorityColor(x.pri)),
       x.due,
       x.quote ? formatPeso(quoteTotal(x.quote)) : '—',
     ],
   })),
 )}
  </div>
  <div id="det" class="card">
    <div class="card-header" style="margin:0">
      <div>
        <h3>${p.id} · ${p.item}</h3>
        <div class="subtitle">
          ${p.client} · ${p.country} · ${p.size}
        </div>
      </div>
      <div class="row">
        ${p.quote ? (p.paid || p.phase >= 3 ? pill('Payment confirmed', 'g') : `${pill('Payment pending', 'a')}<button class="btn small" data-act="confirmpay" data-pid="${p.id}">Mark paid (eBay / PayPal)</button>`) : ''}${pill(phaseLabel(p), 'a')}
      </div>
    </div>
  </div>
  ${commissionDetail(p, 'owner')}`;
}

function renderBlueprints() {
  const L = PROJECTS.filter((p) => p.ver !== '—').concat(state.bps);
  let p = getProject(state.pid);
  if (!p || p.ver === '—') p = L[0];
  state.pid = p.id;
  if (state.tab !== 'concept') state.tab = 'concept';
  return `<div class="page-title">
    <div>
      <h2>3D blueprints</h2>
      <p>Add .obj or .stl concepts, track versions and see client sign-off before any mold is made.</p>
    </div>
    <button class="btn primary" data-act="addbp">${icon('plus', 15)}Add 3D concept</button>
  </div>
  <div class="banner info">
    <div class="banner-icon">
      ${icon('bell', 17)}
    </div>
    <div>
      <b>Who makes the 3D design</b><span class="t">Most 3D designs are made in-house. Sometimes an external freelance artist is used; upload their file here, because external artists have no system access.</span>
    </div>
  </div>
  <div class="chips">
    ${L.map((x) => `<button aria-pressed="${x.id === p.id}" data-act="pick" data-v="${x.id}">${x.bp ? escapeHtml(x.item) : x.id} · ${x.ver}</button>`).join('')}
  </div>
  ${commissionDetail(p, 'owner', { hideTabs: true })}`;
}
