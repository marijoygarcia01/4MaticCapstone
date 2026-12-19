function renderCustomers() {
  const c = CUSTOMERS.find((x) => x.n === state.sel) || CUSTOMERS[0];
  const hist = PROJECTS.filter((p) => p.client === c.n);
  const cs = {
    Active: 'g',
    Returning: 'b',
    Dormant: '',
    New: 'a',
  };
  const countries = [
    ['Philippines', 12],
    ['United States', 8],
    ['Japan', 5],
    ['Australia', 4],
    ['Other (5 countries)', 9],
  ];
  return `<div class="page-title">
    <div>
      <h2>Customer records &amp; re-engagement</h2>
      <p>Client profiles, commission history, shipping countries and newsletter outreach.</p>
    </div>
    <button class="btn primary" data-act="news">${icon('send', 15)}New newsletter blast</button>
  </div>
  <div class="grid cols-4">
    ${kpiCard('Total clients', '38', 'across 9 countries', '', 'users')}${kpiCard('Returning collectors', '14', '37% of all clients', '', 'award')}${kpiCard('Total client spend', formatPeso(CUSTOMERS.reduce((a, c) => a + c.sp, 0)), 'accepted quotations to date', '', 'file')}${kpiCard('Newsletter opt-ins', '29', 'consent on record', '', 'bell')}
  </div>
  <div class="grid cols-2-1">
    <div class="card flush">
      <div class="card-header" style="padding:18px 18px 0">
        <div>
          <h3>Clients</h3>
          <div class="subtitle">
            Select a row to see commission history
          </div>
        </div>
      </div>
      ${tableHtml(
   ['Client', 'Country', 'Commissions', 'Total spent', 'Last order', 'Status', 'Newsletter'],
   CUSTOMERS.map((x) => ({
     attr: `data-act="selc" data-v="${x.n}"`,
     cls: x.n === c.n ? 'sel' : '',
     c: [
       `<b>${x.n}</b>`,
       x.co,
       x.cm,
       `<span class="gold">${formatPeso(x.sp)}</span>`,
       x.last,
       pill(x.st, cs[x.st]),
       x.nl ? pill('Opted in', 'g') : pill('Not subscribed'),
     ],
   })),
   {
     n: [2, 3],
   },
 )}
    </div>
    <div class="card">
      <div class="row" style="flex-wrap:nowrap;margin-bottom:12px">
        <div class="avatar" style="width:44px;height:44px">
          ${c.n
   .split(' ')
   .map((w) => w[0])
   .join('')
   .slice(
     0,
     2,
   )}
        </div>
        <div style="flex:1;min-width:0">
          <h3>${c.n}</h3>
          <div class="subtitle">
            Client since ${c.since} · ${c.co}
          </div>
        </div>
        ${pill(c.st, cs[c.st])}
      </div>
      <div class="grid kpi-cols-3" style="gap:8px;margin-bottom:12px">
        ${[
    ['Commissions', c.cm],
    ['Total spent', formatPeso(c.sp)],
    ['Avg. order', formatPeso(c.cm ? Math.round(c.sp / c.cm) : 0)],
  ]
    .map(
      (x) =>
        `<div class="card" style="background:var(--inset);padding:10px">
          <small class="muted" style="font-size:11px">${x[0]}</small>
          <div style="font-family:var(--font-display);font-size:16px">
            ${x[1]}
          </div>
        </div>`,
    )
    .join('')}
      </div>
      <p class="muted" style="margin-bottom:12px;word-break:break-all">${c.em}${c.ph ? ' · ' + escapeHtml(c.ph) : ''}${c.u ? ' · @' + escapeHtml(c.u) : ''}</p>
      <h4 style="font-size:14px;margin-bottom:4px">Commission history</h4>
      <div class="list">
        ${hist.length ? hist.map((p) => `<div>
          <div class="item-text">
            <b>${p.id} · ${p.item}</b><small>${p.quote ? formatPeso(quoteTotal(p.quote)) : 'No quotation yet'}</small>
          </div>
          ${pill(phaseLabel(p), 'b')}
        </div>`).join('') : '<p class="muted" style="padding:10px 0">Older orders are archived in the audit trail.</p>'}
      </div>
    </div>
  </div>
  <div class="grid cols-1-2">
    <div class="card">
      <h3>Clients by country</h3>
      <div class="subtitle" style="margin-bottom:12px">
        Shipping destinations for courier planning
      </div>
      ${countries.map((x) => `<div style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between;font-size:12.5px">
          <b>${x[0]}</b><span class="muted">${x[1]}</span>
        </div>
        <div class="bar" style="margin-top:5px">
          <i style="width:${(x[1] / 12) * 100}%"></i>
        </div>
      </div>`).join('')}
    </div>
    <div class="card">
      <div class="card-header">
        <div>
          <h3>Re-engagement audiences</h3>
          <div class="subtitle">
            Only clients with newsletter consent are included (RA 10173)
          </div>
        </div>
      </div>
      <div class="grid cols-4" style="gap:10px">
        ${[
   ['Returning collectors', 14],
   ['Dormant (6+ months)', 9],
   ['New in 90 days', 6],
   ['All opted-in', 29],
 ]
   .map(
     (x) =>
       `<div class="card" style="background:var(--inset);padding:12px">
          <b style="font-family:var(--font-display);font-size:24px">${x[1]}</b>
          <div class="muted" style="font-size:12px">
            ${x[0]}
          </div>
        </div>`,
   )
   .join('')}
      </div>
    </div>
  </div>`;
}

function renderReports() {
  const { from, to, cat } = state.rep;
  const a = MONTHS.indexOf(from),
    b = MONTHS.indexOf(to);
  const bad = a > b,
    nodata = !bad && a > 9;
  const idx = [];
  for (let i = a; i <= b; i++) idx.push(i);
  const cats = cat === 'All' ? ['Anime', 'Gaming', 'Movies'] : [cat];
  const rev = idx.map((i) => cats.reduce((s, c) => s + (i > 9 ? 0 : REVENUE_BY_GENRE[c][i]), 0));
  const tot = rev.reduce((x, y) => x + y, 0);
  const mix = ['Anime', 'Gaming', 'Movies'].map((c) => [
    c,
    idx.reduce((s, i) => s + (i > 9 ? 0 : REVENUE_BY_GENRE[c][i]), 0),
  ]);
  const mt = mix.reduce((x, y) => x + y[1], 0) || 1;
  return `<div class="page-title">
    <div>
      <h2>Reports &amp; analytics</h2>
      <p>Sales trends, genre demand, factory throughput, material variance and QA defects.</p>
    </div>
    <button class="btn primary" data-act="export">${icon('file', 15)}Export PDF</button>
  </div>
  <div class="card">
    <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
      ${field('rf', 'From', selectHtml('rf', MONTHS, from))}${field('rt', 'To', selectHtml('rt', MONTHS, to))}${field('rc', 'Category', selectHtml('rc', ['All', 'Anime', 'Gaming', 'Movies'], cat))}
    </div>
  </div>
  ${
   bad
     ? `<div class="banner">
    <div class="banner-icon">
      ${icon('alert', 18)}
    </div>
    <div>
      <b>Start date must precede end date</b><span class="t">Choose a start month that comes before the end month.</span>
    </div>
  </div>`
     : nodata
       ? `<div class="banner info">
    <div class="banner-icon">
      ${icon('alert', 18)}
    </div>
    <div>
      <b>No data available for selected period</b><span class="t">Those months have not happened yet. Choose a period up to October.</span>
    </div>
  </div>`
       : `
  <div class="grid cols-4">
    ${kpiCard('Revenue', '₱' + Math.round(tot) + 'K', `${idx.length} month${idx.length > 1 ? 's' : ''} · ${cat}`, '', 'chart')}${kpiCard('On-time delivery', '83%', 'delivered by target date', '', 'clock')}${kpiCard('Avg. production time', '9.4 wks', 'molding to assembly', '', 'hammer')}${kpiCard('QA first-pass rate', '78%', 'before any rework', '', 'shield')}
  </div>
  <div class="grid cols-2-1">
    <div class="card">
      <div class="card-header">
        <div>
          <h3>Monthly revenue</h3>
          <div class="subtitle">
            ₱ thousands, accepted quotations
          </div>
        </div>
      </div>
      ${barChart(
   rev,
   idx.map((i) => MONTHS[i]),
   {
     unit: '',
     dec: 0,
     label: 'Monthly revenue in thousands of pesos',
   },
 )}
    </div>
    <div class="card">
      <h3>Demand by genre</h3>
      <div class="subtitle" style="margin-bottom:12px">
        Share of revenue
      </div>
      ${mix.map((x) => `<div style="margin-bottom:14px">
        <div class="row" style="justify-content:space-between;font-size:12.5px">
          <b>${x[0]}</b><span class="muted">${Math.round((x[1] / mt) * 100)}%</span>
        </div>
        <div class="bar" style="margin-top:5px">
          <i style="width:${(x[1] / mt) * 100}%"></i>
        </div>
      </div>`).join('')}
    </div>
  </div>
  <div class="grid cols-3">
    <div class="card">
      <h3>Stage duration</h3>
      <div class="subtitle" style="margin-bottom:10px">
        Average days per stage
      </div>
      ${[
   ['3D printing', 12],
   ['Sanding', 8],
   ['Priming', 5],
   ['Painting', 11],
   ['Assembly', 6],
 ]
   .map(
     (x) =>
       `<div class="row" style="flex-wrap:nowrap;margin-bottom:8px">
        <span class="muted" style="width:70px;font-size:12px">${x[0]}</span>
        <div class="bar" style="flex:1">
          <i style="width:${(x[1] / 12) * 100}%"></i>
        </div>
        <b style="width:22px;text-align:right;font-size:12px">${x[1]}</b>
      </div>`,
   )
   .join('')}
    </div>
    <div class="card">
      <h3>Material variance by team</h3>
      <div class="subtitle" style="margin-bottom:10px">
        Actual vs. estimate
      </div>
      ${[
   ['Team A', 15],
   ['Team B', 2],
   ['Team C', 1],
 ]
   .map(
     (x) =>
       `<div class="row" style="flex-wrap:nowrap;margin-bottom:8px">
        <span class="muted" style="width:70px;font-size:12px">${x[0]}</span><div class="bar ${x[1] > 10 ? 'r' : 'g'}" style="flex:1"><i style="width:${x[1] * 5 + 6}%"></i>
      </div>
      <b style="width:34px;text-align:right;font-size:12px">+${x[1]}%</b>
    </div>`,
   )
   .join('')}
    </div>
    <div class="card">
      <h3>QA defect frequency</h3>
      <div class="subtitle" style="margin-bottom:10px">
        Logged this period
      </div>
      ${[
   ['Cracks', 5],
   ['Surface flaws', 4],
   ['Sanding errors', 2],
 ]
   .map(
     (x) =>
       `<div class="row" style="flex-wrap:nowrap;margin-bottom:8px">
        <span class="muted" style="width:92px;font-size:12px">${x[0]}</span>
        <div class="bar r" style="flex:1">
          <i style="width:${(x[1] / 5) * 100}%"></i>
        </div>
        <b style="width:14px;text-align:right;font-size:12px">${x[1]}</b>
      </div>`,
   )
   .join('')}
    </div>
  </div>`
 }`;
}

function renderArchive() {
  const done = [
    ['COA-2026-0012', 'PRJ-012', 'Anime Bust — Life-size', 'R. Castillo', 'Mar 14, 2026'],
    ['COA-2026-0010', 'PRJ-010', 'Wolverine Bust', 'W. Corp', 'Feb 02, 2026'],
    ['COA-2026-0008', 'PRJ-008', 'Batman (Dark Knight)', 'L. Domingo', 'Jan 11, 2026'],
  ];
  const c = done.find((d) => d[0] === state.coa) || done[0];
  return `<div class="page-title">
    <div>
      <h2>Certificates &amp; audit trail</h2>
      <p>Certificates of Authenticity, project documents and the full history under each Project ID.</p>
    </div>
  </div>
  <div class="grid cols-2">
    <div class="card">
      <div class="card-header">
        <div>
          <h3>Certificate archive</h3>
          <div class="subtitle">
            Issued after final QA and delivery
          </div>
        </div>
      </div>
      <div class="list">
        ${done.map((d) => `<div style="cursor:pointer" data-act="coa" data-v="${d[0]}">
        <div class="icon-badge a">
          ${icon('award', 14)}
        </div>
        <div class="item-text">
          <b>${d[0]} · ${d[2]}</b><small>${d[3]} · delivered ${d[4]}</small>
        </div>
        ${d[0] === c[0] ? pill('Previewing', 'a') : ''}
      </div>`).join('')}
        <div>
          <div class="icon-badge">
            ${icon('lock', 14)}
          </div>
          <div class="item-text">
            <b>PRJ-004 · Blade Statue</b><small>Locked until the failed QA check is re-inspected</small>
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="cert">
        <small class="muted" style="letter-spacing:.14em;text-transform:uppercase">Finets Sculpture Arts</small>
        <h3>Certificate of Authenticity</h3>
        <div class="nm">
          ${c[2]}
        </div>
        <p class="muted">3D printed in resin and finished by hand for ${c[3]}.<br>Serial ${c[0]} · Project ${c[1]} · ${c[4]}</p>
        <div class="row" style="justify-content:center;margin-top:14px">
          <button class="btn small" data-act="coaview">${icon('file', 14)}Preview PDF</button>
        </div>
      </div>
    </div>
  </div>
  <div class="card">
    <div class="card-header">
      <div>
        <h3>End-to-end audit trail</h3>
        <div class="subtitle">
          Inquiry, concept approval, mold, materials, stages, QA and CRM history
        </div>
      </div>
      <div class="row">
        <div class="chips">
          ${['PRJ-001', 'PRJ-004'].map((x) => `<button aria-pressed="${state.audit === x}" data-act="aud" data-v="${x}">${x}</button>`).join('')}
        </div>
        <button class="btn small" data-act="export">Export PDF</button>
      </div>
    </div>
    <div class="tl">
      ${(state.audit ===
 'PRJ-001'
   ? AUDIT_TRAIL
   : [
       ['Jul 02, 2026', 'Inquiry received', 'PRJ-004 created'],
       ['Jul 10, 2026', 'Concept v1.0 approved', 'Client sign-off'],
       ['Jul 18, 2026', 'Quotation accepted', 'Approved for production'],
       ['Aug 30, 2026', '3D printing complete', 'Photo attached'],
       ['Oct 6, 2026', 'QA failed', 'Hairline crack, left shoulder joint · rework task created'],
     ]
 )
   .map(
     (a) =>
       `<div>
        <span class="d">${a[0].replace(', 2026', '')}</span><span class="pt"><i></i></span><span><b>${a[1]}</b><small>${a[2]}</small></span>
      </div>`,
   )
   .join('')}
    </div>
  </div>`;
}
