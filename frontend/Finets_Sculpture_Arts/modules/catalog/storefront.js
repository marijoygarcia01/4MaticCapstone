const countByGenre = (g) => STATUES.filter((c) => c.g === g).length;

const matchesCollection = (c, k) =>
  k === 'All' ||
  c.g === k ||
  (k === 'Mold ready' && c.mold) ||
  (k === "What's new?" && c.isNew) ||
  (k === 'Busts' && c.sc === '1:1 bust') ||
  (k === 'Large-scale' && c.sc === 'Large-scale');

const matchesSearch = (c, text) => {
  const haystack = [c.n, c.co, c.se, c.grp, c.g].join(' ').toLowerCase();
  return text
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
};

const orderByPicks = (list) => (state.picks.length ? state.picks.flatMap((g) => list.filter((c) => c.grp === g)) : list);

const isCollectionActive = (id) => state.gen === id || state.col === id;

function statueCard(c) {
  const sv = state.saved.has(c.id),
    cm = parseInt(c.h),
    st = c.mold ? 'Mold ready' : c.isNew ? 'New' : '';
  return `<article class="pc">
    <div class="pimg" data-act="quick" data-v="${c.id}" role="button" tabindex="0" aria-label="Quick view ${c.n}"><span class="bign" aria-hidden="true">${cm}</span>${st ? `<span class="stamp">${st}</span>` : ''}<button class="heart ${sv ? 'on' : ''}" data-act="save" data-v="${c.id}" aria-label="${sv ? 'Remove from saved' : 'Save'} ${c.n}" aria-pressed="${sv}">${icon('heart', 17)}</button>${c.img ? `<img class="pim" src="${IMG[c.img]}" alt="${escapeHtml(c.n)} life-size statue by Finets" loading="lazy">` : `<div class="a1">
      ${SILHOUETTES[c.k]}
    </div>
    <div class="a2">
      ${SILHOUETTES[c.k]}
    </div>`}
  </div>
  <div class="pinfo">
    <h4 data-act="quick" data-v="${c.id}" role="link" tabindex="0">${c.n}</h4>
    <div class="pcat">
      <span>${c.sc}</span><span>${c.h}</span>
    </div>
    <div class="pbot">
      <span class="price">From ${formatPeso(c.p)}</span>
    </div>
    <div class="pfrom">
      ${escapeHtml(c.co || 'Original design')}${c.se ? ' › ' + escapeHtml(c.se) : ''}
    </div>
    <div class="plead">
      ${icon('clock', 12)} ${c.lead}
    </div>
    <button class="btn small pbtn" data-act="request" data-v="${c.id}">Inquire</button>
  </div>
  </article>`;
}

function pickRow() {
  const groups = FILTER_GROUPS.filter((g) => STATUES.some((c) => c.grp === g));
  return `<div class="pickrow" role="group" aria-label="Browse by">
    <span class="hint">Browse by</span>
    ${groups
      .map((g) => {
        const at = state.picks.indexOf(g);
        const count = STATUES.filter((c) => c.grp === g).length;
        return `<button aria-pressed="${at >= 0}" data-act="pick" data-v="${g}">${at >= 0 ? `<span class="pickno">${at + 1}</span>` : ''}${g} · ${count}</button>`;
      })
      .join('')}
    ${state.picks.length > 1 ? `<span class="hint">Shown in the order you picked: ${state.picks.join(', then ')}.</span>` : ''}
  </div>`;
}

function statueGrid(pageItems, allItems) {
  let lastGroup = null;
  return pageItems
    .map((c) => {
      const startsGroup = state.picks.length && c.grp !== lastGroup;
      lastGroup = c.grp;
      const heading = startsGroup
        ? `<h3 class="group-title">${c.grp}<small>${allItems.filter((x) => x.grp === c.grp).length} statues</small></h3>`
        : '';
      return heading + statueCard(c);
    })
    .join('');
}

function renderHome() {
  const L0 = STATUES.filter(
    (c) =>
      (state.gen === 'All' || c.g === state.gen) &&
      matchesCollection(c, state.col) &&
      (state.type === 'All' || (state.type === 'Bust') === (c.sc === '1:1 bust')) &&
      (!state.moldOnly || c.mold) &&
      (!state.picks.length || state.picks.includes(c.grp)) &&
      (!state.q || matchesSearch(c, state.q)),
  );
  let L = L0;
  if (state.sort === 'Price: low to high') L = [...L].sort((a, b) => a.p - b.p);
  if (state.sort === 'Price: high to low') L = [...L].sort((a, b) => b.p - a.p);
  if (state.sort === 'Height: tallest') L = [...L].sort((a, b) => parseInt(b.h) - parseInt(a.h));
  L = orderByPicks(L);
  const nf = (state.moldOnly ? 1 : 0) + (state.sort !== 'Featured' ? 1 : 0);
  const act = state.picks.length ? state.picks.join(' + ') : state.gen !== 'All' ? state.gen : state.col !== 'All' ? state.col : '';
  return `<section class="h2o">
    <div class="h2o-t">
      <h1>Pick a character. We build it life-size.</h1>
      <p>Marvel, movie, game and anime characters, 3D printed in resin and painted by hand or spray in the Philippines. You approve a 3D model before anything is built.</p>
      <div class="row">
        <button class="btn primary large" data-act="go" data-r="client" data-v="inquiry">${icon('pen', 16)}Send a custom inquiry</button><button class="btn large" data-act="scroll" data-v="catalog">Browse the catalog</button>
      </div>
      <div class="facts">
        <div>
          <b>1–6</b><span>months, start to delivery</span>
        </div>
        <div>
          <b>1:1</b><span>life-size scale</span>
        </div>
        <div>
          <b>Worldwide</b><span>courier shipping</span>
        </div>
      </div>
    </div>
    <div class="h2o-f">
      <figure class="h2o-photo">
        <img src="${IMG.group}" alt="Superman, Evangelion Unit-01 and other Finets life-size statues side by side">
        <figcaption>Life-size builds from the Finets workshop</figcaption>
      </figure>
      <div style="display:none">
        <div class="h2o-fig stage${state.hs}"><span class="bign" aria-hidden="true">188</span>
        <div class="hf-base">
          ${SILHOUETTES.cape}
        </div>
        ${state.hs === 3 ? `<div class="hf-paint">
          ${SILHOUETTES.cape}
        </div>` : ''}
      </div>
      <div class="stagebar" role="group" aria-label="Build stage">
        ${HERO_STAGES.map((s, i) => `<button aria-pressed="${state.hs === i}" data-act="hstage" data-v="${i}">${s[0]}</button>`).join('')}
      </div>
      <p class="stagetxt" role="status">${HERO_STAGES[state.hs][1]}</p>
    </div>
  </div>
  </section>
  ${whatsNewSection()}
  <section id="catalog">
  <div class="page-title">
    <div>
      <h2>Portfolio Gallery</h2>
      <p>Statues we have cast, with photos from the workshop. Pick one to request, or ask for something new.</p>
    </div>
  </div>
  <div class="sbar" role="search">
    <span class="si">${icon('search', 20)}</span><input id="q" data-bind="q" placeholder="Search a character, series or company, e.g. Goku, Dragon Ball, Marvel" value="${escapeHtml(state.q)}" aria-label="Search catalog">${state.q ? `<button class="sclr" data-act="qclear" aria-label="Clear search">${icon('x', 13)}</button>` : ''}<span class="sdiv"></span>
    <div class="stype" role="group" aria-label="Statue type">
      ${[
   ['All', 'cube'],
   ['Full-body', 'fig'],
   ['Bust', 'bustic'],
 ]
   .map(
     (t) =>
       `<button aria-pressed="${state.type === t[0]}" data-act="type" data-v="${t[0]}">${icon(t[1], 17)}${t[0]}</button>`,
   )
   .join('')}
    </div>
  </div>
  ${pickRow()}
  <div class="carw">
    <button class="car-b l" data-act="cscroll" data-v="-1" aria-label="Scroll collections left">${icon('left', 18)}</button>
    <div class="car" id="car" role="list" aria-label="Collections">
      ${COLLECTIONS.map(
   (c, i) => {
     const on = isCollectionActive(c[0]),
       n = STATUES.filter((x) => matchesCollection(x, c[0])).length;
     return `<button class="col k${i % 2}" role="listitem" style="--color-start:${c[2]};--color-end:${c[3]}" aria-pressed="${on}" data-act="col" data-v="${c[0]}" aria-label="${on ? 'Clear collection ' : 'Collection '}${c[0]}">${on ? `<span class="cx">${icon('x', 16)}</span>` : ''}
      <div class="cart">
        ${SILHOUETTES[c[1]]}
      </div>
      <div class="cl">
        <b>${c[0]}</b><small>${n} statue${n === 1 ? '' : 's'}</small>
      </div>
      </button>`;
   },
 ).join(
   '',
 )}
    </div>
    <button class="car-b r" data-act="cscroll" data-v="1" aria-label="Scroll collections right">${icon('chev', 18)}</button>
  </div>
  <div class="crow">
    <p class="count" role="status">${act ? `<b>${act}</b> · ` : 'All statues · '}${L.length} result${L.length === 1 ? '' : 's'}${state.moldOnly ? ' · mold ready' : ''}</p>
    <div class="row" style="gap:8px">
      ${act ? `<button class="btn small" data-act="cclear">Clear ${state.picks.length ? 'filters' : 'collection'}</button>` : ''}<button class="btn small" data-act="filters">${icon('filter', 14)}Filter &amp; sort${nf ? `<span class="nb">${nf}</span>` : ''}</button>
    </div>
  </div>
  <div class="pgrid">
    ${statueGrid(paginate('gal', L, 12), L) || '<p class="muted">No statues match. Clear a filter or search again.</p>'}
  </div>
  ${pagerHtml('gal', L.length, 12, 'catalog')}
  <p class="muted" style="font-size:12px;margin-top:14px">Base prices are indicators. Every statue is quoted after you approve the 3D concept.</p>
  </section>
  <section class="hero cta2">
  <div>
    <h2>Not in the catalog? We will build it.</h2>
    <p class="lead">Tell us the character, pose and size. We reply with a 3D concept to approve before anything is printed.</p>
    <div class="row">
      <button class="btn primary" data-act="go" data-r="client" data-v="inquiry">${icon('pen', 15)}Start a custom inquiry</button>
    </div>
  </div>
  <div class="art artph">
    <img src="${IMG.gunhero}" alt="Life-size Gundam RX-78-2 statue cast by Finets" loading="lazy">
  </div>
  </section>
  <section class="trustband">
  <div>
    ${icon('shield', 22)}<b>Buyer protection</b><span>Pay through eBay or PayPal, never on this site.</span>
  </div>
  <div>
    ${icon('award', 22)}<b>Certificate of Authenticity</b><span>Issued with every finished statue.</span>
  </div>
  <div>
    ${icon('globe', 22)}<b>Ships worldwide</b><span>Courier delivery with a tracking waybill.</span>
  </div>
  <div>
    ${icon('cube', 22)}<b>Approve before we build</b><span>Rotate a 3D concept and sign off first.</span>
  </div>
  </section>`;
}

function quickViewModal(c) {
  return `<div class="qv">
    <div class="ph" style="color:var(--text-muted);height:260px">
      <span class="tag">Portfolio</span>${c.img ? `<img class="pim" src="${IMG[c.img]}" alt="${escapeHtml(c.n)}">` : SILHOUETTES[c.k]}
    </div>
    <div>
      <h3>${c.n}</h3>
      <p class="muted" style="margin:4px 0 12px">${c.mold ? 'A mold is ready in our library, so this build starts faster.' : 'This statue would be 3D printed new for you.'}</p>
      <div class="sum">
        <div>
          <span>Scale</span><span>${c.sc}</span>
        </div>
        <div>
          <span>Height</span><span>${c.h}</span>
        </div>
        <div>
          <span>Production</span><span>3D printed in resin</span>
        </div>
        <div>
          <span>Typical lead time</span><span>${c.lead.split(' · ')[0]}</span>
        </div>
        <div class="tot">
          <span>Base price</span><span>From ${formatPeso(c.p)}</span>
        </div>
      </div>
      <div class="row" style="margin-top:16px">
        <button class="btn primary" data-act="request" data-v="${c.id}">Request this statue</button><button class="btn" data-act="save" data-v="${c.id}" data-keep="1">${icon('heart', 15)}${state.saved.has(c.id) ? 'Saved' : 'Save'}</button><button class="btn" data-act="closeov">Close</button>
      </div>
    </div>
  </div>`;
}

function filterModal() {
  return `<h3>Filter &amp; sort</h3>
  <div class="subtitle">
    Narrow the catalog.
  </div>
  <div class="f" style="margin-bottom:14px">
    <label>Availability</label>
    <div class="chips">
      <button type="button" aria-pressed="${!state.moldOnly}" data-act="fmold" data-v="0">All statues</button><button type="button" aria-pressed="${state.moldOnly}" data-act="fmold" data-v="1">Mold ready (faster build)</button>
    </div>
  </div>
  <div class="f">
    <label>Sort by</label>
    <div class="chips">
      ${['Featured', 'Price: low to high', 'Price: high to low', 'Height: tallest'].map((x) => `<button type="button" aria-pressed="${state.sort === x}" data-act="fsort" data-v="${x}">${x}</button>`).join('')}
    </div>
  </div>
  <div class="acts" style="display:flex;gap:8px;justify-content:flex-end;margin-top:18px">
    <button class="btn" data-act="fclear">Clear all</button><button class="btn primary" data-act="closeov">Show results</button>
  </div>`;
}

function savedModal() {
  const L = STATUES.filter((c) => state.saved.has(c.id));
  return `<h3>Saved statues</h3>
  <div class="subtitle">
    Kept on this device only.
  </div>
  ${L.length ? `<div class="list">
    ${L.map((c) => `<div>
      <img class="svth" src="${IMG[c.img]}" alt="">
      <div class="item-text">
        <b>${c.n}</b><small>${c.h} · from ${formatPeso(c.p)}</small>
      </div>
      <button class="btn small primary" data-act="viewsaved" data-v="${c.id}">View</button><button class="btn small" data-act="request" data-v="${c.id}">Inquire</button>
    </div>`).join('')}
  </div>` : '<p class="muted">Tap the heart on any statue to save it here.</p>'}
  <div class="acts" style="display:flex;justify-content:flex-end;margin-top:16px">
    <button class="btn" data-act="closeov">Close</button>
  </div>`;
}

function whatsNewSection() {
  const N = STATUES.filter((c) => c.isNew);
  if (!N.length) return '';
  return `<section id="whatsnew" class="wn" aria-label="What's new">
    <div class="page-title">
      <div>
        <span class="pill b">Just added</span>
        <h2 style="margin-top:8px">What's new?</h2>
        <p>The latest statues added to the portfolio. Fresh from the workshop, with photos from every angle.</p>
      </div>
      <div class="row">
        <button class="btn small" data-act="wnscroll" data-v="-1" aria-label="Scroll left">${icon('left', 14)}</button><button class="btn small" data-act="wnscroll" data-v="1" aria-label="Scroll right">${icon('chev', 14)}</button><button class="btn small" data-act="wnpause" aria-pressed="false">Pause</button><button class="btn small" data-act="wnall">View all ${N.length} in the gallery</button>
      </div>
    </div>
    <div class="wnrow" id="wnrow" tabindex="0" aria-label="New statues, scroll sideways">
      ${[0, 1]
   .map((k) =>
     N.map((c) => {
       const sv = state.saved.has(c.id);
       return `<article class="wnc" ${k ? 'data-dup="1" aria-hidden="true"' : ''}><div class="wni" data-act="quick" data-v="${c.id}" role="button" tabindex="0" aria-label="Quick view ${c.n}"><img src="${IMG[c.img]}" alt="${escapeHtml(c.n)} life-size statue by Finets" loading="lazy"><span class="stamp">New</span><button class="heart ${sv ? 'on' : ''}" data-act="save" data-v="${c.id}" aria-label="${sv ? 'Remove from saved' : 'Save'} ${c.n}" aria-pressed="${sv}">${icon('heart', 17)}</button>
    </div>
    <div class="wnt">
      <h3>${c.n}</h3>
      <div class="pcat">
        <span>${c.co}</span><span>${c.se}</span><span>${c.h}</span>
      </div>
      <div class="row" style="justify-content:space-between;margin-top:10px">
        <span class="price">From ${formatPeso(c.p)}</span><span class="row" style="gap:6px"><button class="btn small" data-act="viewstatue" data-v="${c.id}">View</button><button class="btn small primary" data-act="request" data-v="${c.id}">Inquire</button></span>
      </div>
    </div>
  </article>`;
     }).join(''),
   )
   .join('')}
    </div>
  </section>`;
}

const referenceGallery =
  () => `<section class="card refbox" id="refs">
    <div class="page-title" style="margin-bottom:12px">
      <div>
        <span class="eyebrow">Not sure what to reference?</span>
        <h3 style="font-size:19px">Reference gallery</h3>
        <p>Browse poses, pick the ones you like and they are attached to your inquiry. You can also upload your own images above.</p>
      </div>
      <div class="search" style="max-width:260px;flex:0 1 260px">
        ${icon('search', 16)}<input id="rq2" placeholder="Search poses" aria-label="Search poses" autocomplete="off">
      </div>
    </div>
    <div class="refg">
      ${POSE_REFERENCES.map((r, i) => {
   const id = 'r' + i;
   return `<div class="ref" data-n="${escapeHtml(r.n.toLowerCase())}">
      <div class="ph" style="color:var(--text-muted)">
        ${SILHOUETTES[r.k]}
      </div>
      <b>${r.n}</b><button type="button" class="btn small ${state.refs.has(id) ? 'primary' : ''}" data-act="ref" data-v="${id}">${state.refs.has(id) ? 'Attached ✓' : 'Attach to inquiry'}</button>
    </div>`;
 }).join(
   '',
 )}
    </div>
    <p class="muted" id="refnone" hidden style="margin-top:10px">No poses match your search.</p>
  </section>`;

function refSync() {
  document.querySelectorAll('.ref [data-act="ref"]').forEach((b) => {
    const on = state.refs.has(b.dataset.v);
    b.classList.toggle('primary', on);
    b.textContent = on ? 'Attached ✓' : 'Attach to inquiry';
  });
  const box = query('#files');
  if (box) {
    const fi = query('#fi');
    const up = fi ? [...fi.files].map((x) => pill(escapeHtml(x.name), 'g')) : [];
    box.innerHTML =
      [...state.refs]
        .map((id) => {
          const c = STATUES.find((x) => x.id === id);
          return pill((c ? c.n : POSE_REFERENCES[+id.slice(1)].n) + ' (gallery)', 'a');
        })
        .join('') + up.join('');
  }
}

document.addEventListener('input', (e) => {
  if (e.target.id !== 'rq2') return;
  const q = e.target.value.trim().toLowerCase();
  let n = 0;
  document.querySelectorAll('.refbox .ref').forEach((r) => {
    const m = !q || r.dataset.n.includes(q);
    r.hidden = !m;
    if (m) n++;
  });
  const z = query('#refnone');
  if (z) z.hidden = n > 0;
});
