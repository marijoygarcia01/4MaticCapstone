const myProjects = () => ['PRJ-001', 'PRJ-004', 'PRJ-003', 'PRJ-005'].map(getProject);

const referenceImagesCard = (pid) => {
  const images = state.sharedRefs[pid] || [];
  return `<div class="card">
    <div class="card-header"><div><h3>Reference images · ${pid}</h3><div class="subtitle">Sent by the owner from the client's messages</div></div></div>
    ${images.length ? `<div class="chat-shots">${images.map((f) => `<figure class="chat-shot"><a href="${f.url}" target="_blank" rel="noopener"><img src="${f.url}" alt="${escapeHtml(f.name)}"></a><figcaption>${escapeHtml(f.name)}</figcaption></figure>`).join('')}</div>` : '<p class="muted">No reference images have been sent for this order yet.</p>'}
  </div>`;
};

function renderTasks() {
  const L = myProjects();
  const sel = state.wsel && getProject(state.wsel);
  const card = (p) =>
    `<article class="card task" data-act="wsel" data-v="${p.id}" style="${state.wsel === p.id ? 'border-color:var(--gold)' : ''}">
    <div class="tr">
      <b>${p.id}</b>${pill(p.pri, priorityColor(p.pri))}<span style="margin-left:auto">${pill(p.phase === 4 ? 'QA rework' : STAGES[p.stage], p.phase === 4 ? 'r' : 'b')}</span>
    </div>
    <p class="muted">${p.item} · ${p.client}</p>
    <div class="bar ${p.delay ? 'r' : ''}"><i style="width:${((p.phase === 4 ? 4.6 : p.stage + 0.6) / 5) * 100}%"></i>
    </div>
    <div class="tr" style="justify-content:space-between">
    <span class="muted" style="font-size:12px">Mold ${p.mold}${p.mold !== '—' ? ' · Rack ' + MOLDS.find((m) => m.id === p.mold).rack + ' / Shelf ' + MOLDS.find((m) => m.id === p.mold).sh : ''}</span><b style="font-size:12.5px">Due ${p.due.replace(', 2026', '')}</b>
    </div>
    ${p.delay ? `<p class="red" style="font-size:12px">${icon('alert', 12)} ${p.delay}</p>` : ''}
    </article>`;
  return `<div class="wk">
    <div>
      <h2 style="font-size:23px">Good evening, M. Santos</h2>
      <p class="muted">Thu, Oct 8 · Team A · your assigned work orders</p>
    </div>
    <div class="banner info">
      <div class="banner-icon">
        ${icon('bell', 17)}
      </div>
      <div>
        <b>Priority changed · PRJ-004</b><span class="t">Now High · due Oct 24</span>
      </div>
    </div>
    <div class="banner info">
      <div class="banner-icon">
        ${icon('bell', 17)}
      </div>
      <div>
        <b>Hand-off · PRJ-005 sanding finished</b><span class="t">Ready for Painting. Paint in sub-steps: primer, colour mix, top-coats, fine detail. Drying is waiting time, so start the next piece while one dries.</span>
      </div>
    </div>
    <div class="grid kpi-cols-3" style="gap:10px">
      ${[
   ['Assigned', L.length],
   ['In progress', 3],
   ['Delayed', 1],
 ]
   .map(
     (x, i) =>
       `<div class="card kpi" style="padding:12px">
        <small>${x[0]}</small><b style="font-size:24px;${i === 2 ? 'color:var(--red)' : ''}">${x[1]}</b>
      </div>`,
   )
   .join('')}
    </div>
    <div class="row" style="justify-content:space-between">
      <h3>Daily task queue</h3>
      <span class="muted" style="font-size:12px">Tap a card to update</span>
    </div>
    ${L.map(card).join('')}
 ${
   sel
     ? `${referenceImagesCard(sel.id)}<div class="card" id="wd">
      <div class="card-header">
        <div>
          <h3>Update ${sel.id}</h3>
          <div class="subtitle">
            ${sel.item} · current stage ${sel.phase === 4 ? 'QA rework' : STAGES[sel.stage]}
          </div>
        </div>
      </div>
      <div class="stg" style="margin-bottom:14px">
        ${STAGES.map((s, i) => `<div class="${i < sel.stage ? 'done' : i === sel.stage ? 'cur' : ''}"><b>${s}</b>${i < sel.stage ? 'Complete' : i === sel.stage ? 'Current' : 'Waiting'}
      </div>`).join('')}
      </div>
      <form class="form" data-form="stage" data-pid="${sel.id}" novalidate style="grid-template-columns:1fr">${field(
   'sg',
   'Stage to mark complete',
   selectHtml('sg', STAGES, STAGES[Math.max(0, sel.stage)]),
   {
     req: 1,
   },
 )}${field('sn', 'Worker notes', `<textarea id="sn" name="sn" placeholder="What was finished? Anything the manager should know?"></textarea>`)}${field(
   'sp',
   'Stage photo',
   `<label class="drop" for="sp">${icon('camera', 22)}<br>Take or choose a photo<input id="sp" name="sp" type="file" accept="image/*" capture="environment" style="display:none"></label>
      <div class="files" id="spf">
      </div>`,
   {
     req: 1,
   },
 )}
      <div class="row">
        <button class="btn primary" style="flex:1">Mark stage complete</button><button type="button" class="btn" data-act="logmat">Log material</button><button type="button" class="btn" data-act="logdelay">Log delay</button>
      </div>
    </form>
  </div>`
     : ''
 }
  </div>`;
}

function renderLogMaterial(extraCard = '') {
  return `<div class="wk">
    <div>
      <h2 style="font-size:23px">Resin usage checklist</h2>
      <p class="muted">Resin used for 3D printing is accounted for with this checklist, per project. Stock updates immediately.</p>
    </div>
    ${extraCard}<div class="card">
      <form class="form" data-form="mat" style="grid-template-columns:1fr" novalidate>
        ${matFields()}<button class="btn primary">Submit usage</button>
      </form>
    </div>
    <div class="card">
      <h3 style="margin-bottom:6px">Recent logs</h3>
      <div class="list">
        ${(
    state.matlog || [
      ['PRJ-001', 'Resin 9 kg', 'Oct 7', 'Flagged'],
      ['PRJ-005', 'Emulsion mat 6 kg', 'Oct 6', ''],
      ['PRJ-003', 'Resin 4 kg', 'Oct 6', ''],
    ]
  )
    .map(
      (l) =>
        `<div>
          <div class="item-text">
            <b>${l[0]} · ${l[1]}</b><small>${l[2]} · W-07</small>
          </div>
          ${l[3] ? pill(l[3], 'r') : pill('Logged', 'g')}
        </div>`,
    )
    .join('')}
      </div>
    </div>
  </div>`;
}

const RESIN_CHECKLIST = [
  'Weighed the material before it was used',
  'Mixed at the correct ratio for this part',
  'Weighed what was left over and wrote it down',
];

const resinChecklistHtml = () =>
  `<div class="list">${RESIN_CHECKLIST.map(
    (t, i) => `<label class="row" style="gap:8px;font-size:13px"><input type="checkbox" class="ck" id="mk${i}" name="mk${i}"> ${t}</label>`,
  ).join('')}</div>`;

function matFields(pid) {
  return (
    field(
      'mp',
      'Project ID',
      selectHtml(
        'mp',
        productionProjects().map((p) => p.id),
        pid || 'PRJ-001',
      ),
      {
        req: 1,
      },
    ) +
    field('mt', 'Material (resin for 3D printing, others for molds)', selectHtml('mt', ['Resin', 'Gel coat', 'Silicone rubber', 'Emulsion mat']), {
      req: 1,
    }) +
    field('me', 'Estimated usage (kg)', inputHtml('me', 'number', 'e.g. 8'), {
      req: 1,
    }) +
    field('ma', 'Actual consumption (kg)', inputHtml('ma', 'number', 'e.g. 9'), {
      req: 1,
    }) +
    field('mx', 'Mix ratio / layers (optional)', inputHtml('mx', 'text', 'e.g. resin : hardener 100 : 50')) +
    field('mw', 'Worker / team', inputHtml('mw', 'text', '', 'W-07 · Team A')) +
    field('mk', 'Checklist', resinChecklistHtml(), {
      req: 1,
      w: 1,
    })
  );
}

function renderWorkerQA() {
  return `<div class="wk">
    <div>
      <h2 style="font-size:23px">Quality check</h2>
      <p class="muted">Record physical inspections and defects.</p>
    </div>
    <div class="card">
      <form class="form" data-form="qa" style="grid-template-columns:1fr" novalidate>
        ${qaFields()}<button class="btn primary">Submit inspection</button>
      </form>
    </div>
    ${partsAndPackingCard()}
  </div>`;
}

function qaFields() {
  return (
    field('qp', 'Project ID', selectHtml('qp', ['PRJ-001', 'PRJ-003', 'PRJ-004', 'PRJ-005'], 'PRJ-004'), {
      req: 1,
    }) +
    field('qs', 'Stage inspected', selectHtml('qs', STAGES), {
      req: 1,
    }) +
    field('qr', 'Result', selectHtml('qr', ['Passed', 'Failed']), {
      req: 1,
    }) +
    field('qdf', 'Defect type', selectHtml('qdf', ['None', 'Crack', 'Surface flaw', 'Sanding error'])) +
    field(
      'qn',
      'Notes and corrective action',
      `<textarea id="qn" name="qn" placeholder="Where is the defect and how will it be repaired?"></textarea>`,
    )
  );
}

function renderProfile() {
  return `<div class="wk">
    <div class="card">
      <div class="row" style="flex-wrap:nowrap">
        <div class="avatar" style="width:52px;height:52px;font-size:15px">
          MS
        </div>
        <div>
          <h3>M. Santos</h3>
          <div class="subtitle">
            Worker ID W-07 · Team A · Warehouse team
          </div>
        </div>
      </div>
    </div>
    ${rolesCard('Warehouse team')}
    <div class="card">
      <h3 style="margin-bottom:8px">Notifications</h3>
      <div class="list">
        ${['New task or project assignment', 'Priority or deadline changes'].map((n) => `<div>
          <div class="item-text">
            <b>${n}</b>
          </div>
          <input type="checkbox" checked aria-label="${n}">
        </div>`).join('')}
      </div>
    </div>
  </div>`;
}

function partsAndPackingCard() {
  return `<div class="card">
    <div class="card-header">
      <div>
        <h3>Parts and packing</h3>
        <div class="subtitle">
          Some parts are made separately and put together in the assembly section. A late part delays the whole sculpture.
        </div>
      </div>
    </div>
    <div class="list">
      ${SCULPTURE_PARTS.map(
        (s) => `<div>
        <div class="item-text">
          <b>${s.pid} · ${getProject(s.pid).item}</b>
          <small>${s.parts.map((p) => `${p[0]}: ${p[1]}`).join(' · ')}</small>
        </div>
        ${s.late ? pill('Part late', 'r') : pill('On time', 'g')}
      </div>`,
      ).join('')}
    </div>
    <h3 style="margin:14px 0 6px">Before a sculpture leaves</h3>
    <ol class="muted" style="margin:0;padding-left:18px;font-size:13px">
      ${PACKING_STEPS.map((t) => `<li>${t}</li>`).join('')}
    </ol>
    <p class="hint" style="margin-top:10px">Changing the pose after the design is final means the sculpture is produced again from the start.</p>
  </div>`;
}
