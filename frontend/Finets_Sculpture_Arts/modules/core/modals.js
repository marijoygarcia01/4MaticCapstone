function uploadModal(pid) {
  const p = getProject(pid) || {
    id: pid,
    item: '',
  };
  return `<h3>Upload new version</h3>
  <div class="subtitle">
    For ${escapeHtml(p.bp ? p.item : p.id + ' · ' + p.item)}. Accepts .obj or .stl up to 100 MB. A new version number and timestamp are assigned automatically.
  </div>
  <form class="form" data-form="upload" data-pid="${pid}" novalidate style="grid-template-columns:1fr">${field(
    'upf',
    '3D file',
    `<label class="drop" for="upf">${icon('upload', 22)}<br>Choose an .obj or .stl file<input id="upf" name="upf" type="file" accept=".obj,.stl" style="display:none"></label>
  <div class="files" id="upn">
  </div>`,
    {
      req: 1,
      hint: 'From Blender: File, Export, Wavefront (.obj).',
    },
  )}
  <div class="formfoot">
    <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">${p.bp ? 'Upload version' : 'Upload and notify client'}</button>
  </div>
  </form>`;
}

const addBlueprintModal = () =>
  `<h3>Add 3D concept</h3>
  <div class="subtitle">
    Adds a new blueprint to review. Accepts .obj or .stl up to 100 MB.
  </div>
  <form class="form" data-form="addbp" novalidate style="grid-template-columns:1fr">
    ${field(
    'bn',
    'Concept name',
    inputHtml('bn', 'text', 'e.g. Don Lance'),
    {
      req: 1,
    },
  )}${field(
    'upf',
    '3D file',
    `<label class="drop" for="upf">${icon('upload', 22)}<br>Choose an .obj or .stl file<input id="upf" name="upf" type="file" accept=".obj,.stl" style="display:none"></label>
    <div class="files" id="upn">
    </div>`,
    {
      req: 1,
      hint: 'From Blender: File, Export, Wavefront (.obj).',
    },
  )}
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Add concept</button>
    </div>
  </form>`;

const logMaterialModal = (pid) =>
  `<h3>Resin usage checklist</h3>
  <div class="subtitle">
    Variance against the estimate is calculated automatically.
  </div>
  <form class="form" data-form="mat" novalidate>
    ${matFields(pid)}
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Submit usage</button>
    </div>
  </form>`;

const logInspectionModal = () =>
  `<h3>Log inspection</h3>
  <div class="subtitle">
    A failed result locks delivery and creates a rework task.
  </div>
  <form class="form" data-form="qa" novalidate>
    ${qaFields()}
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Submit inspection</button>
    </div>
  </form>`;

const restockModal = () =>
  `<h3>Log material restock</h3>
  <div class="subtitle">
    Adds delivered stock to the on-hand balance.
  </div>
  <form class="form" data-form="restock" novalidate>
    ${field(
    'rm',
    'Material',
    selectHtml(
      'rm',
      MATERIALS.map((m) => m.n),
    ),
    {
      req: 1,
    },
  )}${field('rq2', 'Quantity received (kg)', inputHtml('rq2', 'number', 'e.g. 60'), {
    req: 1,
  })}
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Add to stock</button>
    </div>
  </form>`;

const newMoldModal = () =>
  `<h3>Register new mold</h3>
  <div class="subtitle">
    Mold ID and shelf must be unique.
  </div>
  <form class="form" data-form="mold" novalidate>
    ${field(
    'mi',
    'Mold ID',
    inputHtml('mi', 'text', 'MLD-0xx', 'MLD-014'),
    {
      req: 1,
    },
  )}${field('mc', 'Character name', inputHtml('mc', 'text', 'e.g. Iron Man — Torso'), {
    req: 1,
  })}${field('mr', 'Rack', selectHtml('mr', ['A', 'B', 'C', 'D']), {
    req: 1,
  })}${field('ms', 'Shelf', selectHtml('ms', ['1', '2', '3', '4', '5']), {
    req: 1,
  })}${field('mo', 'Structural condition', selectHtml('mo', ['Good', 'Repair Needed']))}${field('mf2', 'Mold photo (.jpg)', `<label class="drop" for="mf2">${icon('upload', 18)}<br>Choose a .jpg<input id="mf2" type="file" accept=".jpg,.jpeg" style="display:none"></label>`)}
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Register mold</button>
    </div>
  </form>`;

const logDelayModal = () =>
  `<h3>Log delay cause</h3>
  <div class="subtitle">
    The manager is alerted immediately.
  </div>
  <form class="form" data-form="delay" novalidate>
    ${field(
    'dp',
    'Project ID',
    selectHtml(
      'dp',
      productionProjects().map((p) => p.id),
    ),
    {
      req: 1,
    },
  )}${field(
    'dc',
    'Cause',
    selectHtml('dc', ['Material shortage', 'Supplier delivery late', 'Sculpture parts not delivered on time', 'Revision delay', 'QA rework', 'Equipment', 'Other']),
    {
      req: 1,
    },
  )}${field(
    'dn',
    'Details',
    `<textarea id="dn" name="dn" placeholder="What happened and what is needed?"></textarea>`,
    {
      w: 1,
    },
  )}
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Send to manager</button>
    </div>
  </form>`;

const newsletterModal = () => {
  const n = {
    'Returning collectors': 14,
    'Dormant (6+ months)': 9,
    'New in 90 days': 6,
    'All opted-in': 29,
  }[state.seg];
  return `<h3>New newsletter blast</h3>
  <div class="subtitle">
    Announce a catalog release to clients who opted in.
  </div>
  <div class="chips" style="margin-bottom:14px">
    ${Object.keys(
    {
      'Returning collectors': 1,
      'Dormant (6+ months)': 1,
      'New in 90 days': 1,
      'All opted-in': 1,
    },
  )
    .map((x) => `<button type="button" aria-pressed="${state.seg === x}" data-act="seg" data-v="${x}">${x}</button>`)
    .join('')}
  </div>
  <form class="form" data-form="news" novalidate style="grid-template-columns:1fr">
    ${field(
    'ns',
    'Subject',
    inputHtml('ns', 'text', '', 'New life-size releases — Fall 2026 catalog'),
    {
      req: 1,
    },
  )}${field('nb', 'Message', `<textarea id="nb" name="nb">We are opening commissions for our Fall 2026 collection of handcrafted life-size statues. View the catalog and reserve your slot for the next production cycle.</textarea>`)}
    <p class="hint">${icon('check', 12)} ${n} recipients, all with newsletter consent on record.</p>
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Send to ${n} clients</button>
    </div>
  </form>`;
};

const noteModal = (t, s, body) => `<h3>${t}</h3>
<div class="subtitle">
  ${s}
</div>
${body}`;
