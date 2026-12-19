function renderMaterials(options = {}) {
  const {
    title = 'Material monitoring',
    subtitle = 'Resin for 3D printing, mold materials, paint and packing stock, with reservations per project and estimated vs. actual resin use.',
    restockButton = `<button class="btn" data-act="restock">${icon('plus', 15)}Log restock</button>`,
    logUsageClass = 'btn primary',
    restockNowButton = '<button class="btn small" data-act="restock">Restock now</button>',
    requestsHtml = '',
  } = options;
  const fl = flaggedProjects();
  const lm = MATERIALS.filter(isLowStock);
  return `<div class="page-title">
    <div>
      <h2>${title}</h2>
      <p>${subtitle}</p>
    </div>
    <div class="row">
      ${restockButton}<button class="${logUsageClass}" data-act="logmat">${icon('layers', 15)}Resin usage checklist</button>
    </div>
  </div>
  ${lm.length ? `<div class="banner">
    <div class="banner-icon">
      ${icon('alert', 18)}
    </div>
    <div>
      <b>Low Stock Warning · ${lm.map((m) => m.n).join(', ')}</b><span class="t">Available stock (on hand minus reserved) is below the minimum threshold. PRJ-001 3D printing is paused by the shortage.</span>
    </div>
    <span class="spacer"></span>${restockNowButton}
  </div>` : ''}
  ${requestsHtml}<div class="grid cols-4">
    ${kpiCard('Resin available', freeStock(MATERIALS[0]) + ' ' + MATERIALS[0].u, `${MATERIALS[0].res} ${MATERIALS[0].u} reserved to projects`, isLowStock(MATERIALS[0]) ? 'warn' : '', 'layers')}
    ${kpiCard('Materials tracked', MATERIALS.length, MATERIAL_GROUPS.length + ' groups, all bought direct from suppliers', '', 'box')}
    ${kpiCard('Low stock items', lm.length, lm.length ? lm.map((m) => m.n).join(', ') : 'everything above threshold', lm.length ? 'warn' : '', 'alert')}
    ${kpiCard('Open material requests', pendingRequestCount(), 'waiting for the Owner to order', '', 'clock')}
  </div>
  <div class="card flush">
    <div class="card-header" style="padding:18px 18px 0">
      <div>
        <h3>Suppliers</h3>
        <div class="subtitle">
          The studio buys directly from suppliers, not from online shops. Delivery delays here can pause production.
        </div>
      </div>
    </div>
    ${tableHtml(
      ['Supplier', 'Supplies', 'Lead time', 'Last delivery', 'Status'],
      SUPPLIERS.map((s) => ({
        c: [
          `<b>${s.n}</b>`,
          s.gives.join(', '),
          s.lead,
          s.last,
          s.st.startsWith('Delivery') ? pill(s.st, 'a') : pill(s.st, 'g'),
        ],
      })),
      {
        n: [],
      },
    )}
  </div>
  <div class="grid cols-2">
    <div class="card flush">
      <div class="card-header" style="padding:18px 18px 0">
        <div>
          <h3>Stock levels</h3>
          <div class="subtitle">
            Available = on hand − reserved
          </div>
        </div>
      </div>
      ${tableHtml(
   ['Material', 'On hand', 'Reserved', 'Available', 'Threshold', 'Status'],
   MATERIALS.map((m) => ({
     c: [
       `<b>${m.n}</b><br><small class="muted">${m.cat}</small>`,
       m.on + ' ' + m.u,
       `<span class="gold">${m.res} ${m.u}</span>`,
       `<b class="${isLowStock(m) ? 'red' : ''}">${freeStock(m)} ${m.u}</b>`,
       m.th + ' ' + m.u,
       isLowStock(m) ? pill('Low stock', 'r') : pill('Healthy', 'g'),
     ],
   })),
   {
     n: [1, 2, 3, 4],
   },
 )}
    </div>
    <div class="card">
      <div class="card-header">
        <div>
          <h3>Reserved vs. free</h3>
          <div class="subtitle">
            White tick marks the minimum threshold
          </div>
        </div>
      </div>
      ${MATERIALS.map((m) => `<div style="margin-bottom:16px">
        <div class="row" style="justify-content:space-between;font-size:12.5px">
          <b>${m.n}</b><span class="muted">${freeStock(m)} free + ${m.res} reserved / ${m.cap} ${m.u}</span>
        </div>
        <div style="position:relative;height:8px;border-radius:4px;background:var(--inset);margin-top:6px">
          <i style="position:absolute;left:0;top:0;bottom:0;width:${(m.res / m.cap) * 100}%;background:var(--gold);border-radius:4px 0 0 4px"></i><i style="position:absolute;left:${(m.res / m.cap) * 100}%;top:0;bottom:0;width:${(freeStock(m) / m.cap) * 100}%;background:${isLowStock(m) ? 'var(--red)' : 'var(--green)'};border-radius:0 4px 4px 0"></i><i style="position:absolute;top:-3px;bottom:-3px;width:2px;left:${((m.res + m.th) / m.cap) * 100}%;background:var(--text)"></i>
        </div>
      </div>`).join('')}
      <div class="leg">
        <span><i style="background:var(--gold)"></i>Reserved</span><span><i style="background:var(--green)"></i>Free</span><span><i style="background:var(--red)"></i>Free, below threshold</span>
      </div>
    </div>
  </div>
  <div class="grid cols-2-1">
    <div class="card flush">
      <div class="card-header" style="padding:18px 18px 0">
        <div>
          <h3>Consumption variance</h3>
          <div class="subtitle">
            Estimate to date vs. actual logged · warning above 15%
          </div>
        </div>
      </div>
      ${tableHtml(
   ['Project', 'Team', 'Resin est → actual', 'Mold materials est → actual', 'Flag'],
   productionProjects().map((p) => {
     const a = variancePercent(p.rAct, p.rEst),
       b = variancePercent(p.fAct, p.fEst);
     const hi = a > 15 || b > 15;
     return {
       c: [
         `<b>${p.id}</b>`,
         p.team,
         `${p.rEst} → ${p.rAct} kg <span class="${a > 15 ? 'red' : 'muted'}">(${a > 0 ? '+' : ''}${a}%)</span>`,
         `${p.fEst} → ${p.fAct} kg <span class="${b > 15 ? 'red' : 'muted'}">(${b > 0 ? '+' : ''}${b}%)</span>`,
         hi ? pill('High variance', 'r') : pill('Within range', 'g'),
       ],
     };
   }),
 )}
    </div>
    <div class="card">
      <div class="card-header">
        <div>
          <h3>Team comparison</h3>
          <div class="subtitle">
            Total variance vs. estimate
          </div>
        </div>
      </div>
      ${[
   'Team A',
   'Team B',
   'Team C',
 ]
   .map((t) => {
     const ps = productionProjects().filter((p) => p.team === t);
     const e = ps.reduce((a, p) => a + p.rEst + p.fEst, 0),
       a = ps.reduce((x, p) => x + p.rAct + p.fAct, 0);
     const v = variancePercent(a, e);
     return `<div style="margin-bottom:14px">
        <div class="row" style="justify-content:space-between;font-size:12.5px">
          <b>${t}</b><span class="${v > 15 ? 'red' : 'muted'}">${v > 0 ? '+' : ''}${v}%</span>
        </div>
        <div class="bar ${v > 15 ? 'r' : 'g'}" style="margin-top:5px"><i style="width:${Math.min(100, Math.abs(v) * 3 + 8)}%"></i>
      </div>
    </div>`;
   })
   .join('')}
    </div>
  </div>`;
}

function moldCard(m, role) {
  const a = m.av === 'Available',
    rs = m.av.startsWith('Reserved');
  return `<article class="card sc">
    <div class="ph" style="color:var(--text-muted)">
      ${SILHOUETTES[m.k]}
    </div>
    <div class="row" style="justify-content:space-between">
      <b>${m.id}</b>${pill(m.cond, m.cond === 'Good' ? 'g' : 'r')}
    </div>
    <div>
      <h4 style="font-size:14.5px">${m.n}</h4>
      <div class="meta">
        <span>Rack ${m.rack} / Shelf ${m.sh}</span>
      </div>
    </div>
    ${m.note ? `<p class="red" style="font-size:12px">${icon('alert', 12)} ${m.note}</p>` : ''}
    <div class="row" style="justify-content:space-between">
      ${pill(m.av, a ? 'g' : rs ? 'b' : 'r')}${a ? `<button class="btn small primary" data-act="reserve" data-v="${m.id}">Reserve</button>` : m.cond !== 'Good' ? `<button class="btn small" data-act="repaired" data-v="${m.id}">Mark repaired</button>` : ''}
    </div>
  </article>`;
}

function renderMolds(role) {
  const f = state.mf;
  const L = MOLDS.filter(
    (m) =>
      (f === 'All' ||
        (f === 'Available' && m.av === 'Available') ||
        (f === 'Reserved' && m.av.startsWith('Reserved')) ||
        (f === 'Repair needed' && m.cond !== 'Good')) &&
      (!state.mq || (m.id + m.n).toLowerCase().includes(state.mq.toLowerCase())),
  );
  const cnt = (x) =>
    MOLDS.filter((m) =>
      x === 'Available' ? m.av === 'Available' : x === 'Reserved' ? m.av.startsWith('Reserved') : m.cond !== 'Good',
    ).length;
  const racks = ['A', 'B', 'C', 'D'];
  return `<div class="page-title">
    <div>
      <h2>${role === 'worker' ? 'Molds' : 'Mold repository'}</h2>
      <p>Older molds, kept by rack and shelf. New sculptures are 3D printed, so this library only holds molds made before.</p>
    </div>
    <button class="btn primary" data-act="regmold">${icon('plus', 15)}Register new mold</button>
  </div>
  <div class="banner info">
    <div class="banner-icon">
      ${icon('bell', 17)}
    </div>
    <div>
      <b>Molds are no longer made for new orders</b><span class="t">Making molds became too costly, so the studio switched to 3D printing in resin. Mold materials (gel coat, silicone rubber, resin and emulsion mat) are only used to repair these older molds.</span>
    </div>
  </div>
  <div class="row">
    <label class="search">${icon('search', 16)}<input id="mq" data-bind="mq" placeholder="Search by mold ID or character" value="${escapeHtml(state.mq || '')}" aria-label="Search molds"></label>
    <div class="chips" role="group" aria-label="Filter">
      ${['All', 'Available', 'Reserved', 'Repair needed'].map((x) => `<button aria-pressed="${f === x}" data-act="mf" data-v="${x}">${x}${x !== 'All' ? ' · ' + cnt(x) : ' · ' + MOLDS.length}</button>`).join('')}
    </div>
  </div>
  <div class="sgrid">
    ${
   paginate('mold', L, 12)
     .map((m) => moldCard(m, role))
     .join('') || '<p class="muted">No molds match.</p>'
 }
  </div>
  ${pagerHtml('mold', L.length, 12)}
  <div class="card">
    <div class="card-header">
      <div>
        <h3>Warehouse rack map</h3>
        <div class="subtitle">
          Each shelf holds one mold
        </div>
      </div>
      <div class="leg">
        <span><i style="background:var(--green)"></i>Available</span><span><i style="background:var(--blue)"></i>Reserved</span><span><i style="background:var(--red)"></i>Repair</span>
      </div>
    </div>
    <div class="rack">
      ${racks
   .map(
     (r) =>
       `<div>
        <h4>Rack ${r}</h4>
        ${[1, 2, 3, 4, 5]
         .map((s) => {
           const m = MOLDS.find((x) => x.rack === r && x.sh === s);
           const c = !m ? '' : m.cond !== 'Good' ? 'x' : m.av === 'Available' ? 'a' : 'r';
           return `<div class="sl ${c}"><span>S${s}</span>${m ? m.id : 'empty'}
      </div>`;
         })
         .join('')}
      </div>`,
   )
   .join('')}
    </div>
  </div>`;
}

function renderQualityCheck(role) {
  const open = state.rework;
  return `<div class="page-title">
    <div>
      <h2>Quality check</h2>
      <p>Inspection log, defects, repairs and final clearance before dispatch.</p>
    </div>
    <button class="btn primary" data-act="logqa">${icon('plus', 15)}Log inspection</button>
  </div>
  <div class="grid cols-4">
    ${kpiCard('Inspections this month', QA_LOG.length + 8, '12 passed first time', '', 'shield')}${kpiCard('Failed', QA_LOG.filter((q) => q.res === 'Failed').length, 'cracks, surface flaws', 'warn', 'alert')}${kpiCard('Open rework tasks', open.length, 'priority repair', 'warn', 'hammer')}${kpiCard('Delivery locks', PROJECTS.filter((p) => p.phase === 4).length, 'until re-inspection passes', '', 'lock')}
  </div>
  ${open.length ? `<div class="banner">
    <div class="banner-icon">
      ${icon('lock', 18)}
    </div>
    <div>
      <b>Delivery locked · ${open.map((o) => o.pid).join(', ')}</b><span class="t">${open[0].t}. The order cannot move to delivery until it passes re-inspection.</span>
    </div>
    <span class="spacer"></span><button class="btn small" data-act="reinspect">Mark re-inspection passed</button>
  </div>` : ''}
  <div class="card flush">
    <div class="card-header" style="padding:18px 18px 0">
      <div>
        <h3>Inspection log</h3>
        <div class="subtitle">
          Defects, stage affected and corrective action
        </div>
      </div>
    </div>
    ${tableHtml(
   ['ID', 'Project', 'Stage', 'Result', 'Defect', 'Corrective action', 'By', 'Date'],
   QA_LOG.map((q) => ({
     c: [
       `<b>${q.id}</b>`,
       q.pid,
       q.stage,
       pill(q.res, q.res === 'Failed' ? 'r' : 'g'),
       q.def === '—' ? '—' : `${q.def} · ${q.note}`,
       q.act,
       q.by,
       q.date,
     ],
   })),
 )}
  </div>
  ${partsAndPackingCard()}`;
}
