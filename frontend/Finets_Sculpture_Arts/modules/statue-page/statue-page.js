const ratingSummary = (id, r, sold) => {
  const n = Math.round(sold * 0.8),
    l = state.cm[id] || [];
  if (!l.length) return [n ? r : 0, n];
  if (!n) return [l.reduce((a, x) => a + x.r, 0) / l.length, l.length];
  return [(r * n + l.reduce((a, x) => a + x.r, 0)) / (n + l.length), n + l.length];
};

const commentHtml = (cid, x, own) =>
  `<div class="rv">
    <div class="row" style="justify-content:space-between">
      <b>@${escapeHtml(x.u)} <span class="subtag">Client</span></b><i>${starsText(x.r)}</i>
    </div>
    <p>${escapeHtml(x.t)}</p>
    <small class="muted">Just now</small>${(x.replies || []).map((r) => `<div class="orep">
      <b>Finets Sculpture Arts <span class="subtag">Owner</span></b>
      <p>${escapeHtml(r)}</p>
    </div>`).join('')}${own ? `<form class="crep" data-form="creply" data-cid="${cid}" data-i="${x.id}" novalidate><input name="rt" placeholder="Reply as the studio" aria-label="Reply to @${escapeHtml(x.u)}" autocomplete="off"><button class="btn small primary">Reply</button><button type="button" class="btn small danger" data-act="cdel" data-cid="${cid}" data-i="${x.id}">Delete</button>
  </form>` : ''}
  </div>`;

const commentsSection = (c) => {
  const l = state.cm[c.id] || [],
    u = state.user;
  const list = l.length
    ? `<div class="revs ucm">
      ${l
        .slice()
        .reverse()
        .map((x) => commentHtml(c.id, x, state.po))
        .join('')}
    </div>`
    : '<p class="muted" style="margin-bottom:6px">No comments yet. Be the first to share what you think.</p>';
  const box = state.po
    ? '<p class="muted" style="margin-top:10px">Owner preview: reply to a comment or delete it above.</p>'
    : u
      ? `<form class="form cmform" data-form="cpost" data-cid="${c.id}" novalidate style="grid-template-columns:1fr">
      <div class="row" style="justify-content:space-between">
        <b>Commenting as @${escapeHtml(u.u)}</b>
      </div>
      <div class="f" data-f="cr">
        <label>Your rating <b>*</b></label>
        <div class="starpick" role="radiogroup" aria-label="Your rating">
          ${[1, 2, 3, 4, 5].map((i) => `<button type="button" role="radio" aria-checked="false" aria-label="${i} star${i > 1 ? 's' : ''}" data-act="rstar" data-v="${i}">★</button>`).join('')}
        </div>
        <div class="err">
          ${icon('alert', 13)}<span></span>
        </div>
      </div>
      ${field(
          'ct',
          'Your comment',
          `<textarea id="ct" name="ct" maxlength="400" placeholder="What do you think of this statue?"></textarea>`,
          {
            req: 1,
          },
        )}
      <div class="formfoot">
        <button class="btn primary">Post comment and rating</button>
      </div>
      </form>`
      : `<div class="card cmgate">
        <b>Sign in to comment and rate</b>
        <p class="muted" style="font-size:13px;margin:4px 0 12px">Comments and ratings come from clients with a Finets account.</p>
        <div class="row">
          <button class="btn primary" data-act="authgo" data-v="login">Sign in</button><button class="btn" data-act="authgo" data-v="signup">Create account</button>
        </div>
      </div>`;
  return `<h3 style="margin:22px 0 10px">Comments${l.length ? ' (' + l.length + ')' : ''}</h3>
  ${list}${box}`;
};

const starsText = (n) => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));

const estimatedPrice = (c) => Math.round((c.p * FINISH_FACTOR[state.fin]) / 1000) * 1000 + BASE_PRICE[state.bse];

const estimatedWeightKg = (c) =>
  c.sc === '1:1 bust' ? 9 : Math.round((parseInt(c.h) / 190) * (c.sc === 'Large-scale' ? 46 : 36));

const galleryItems = (c) =>
  [
    {
      t: '3D model',
      kind: '3d',
    },
  ].concat(
    c.gal
      ? c.gal.map((x) => ({
          t: x[0],
          kind: 'photo',
          key: x[1],
        }))
      : c.img
        ? [
            {
              t: 'Final product',
              kind: 'photo',
              key: c.img,
            },
          ]
        : [
            {
              t: 'Final product',
              kind: 'front',
            },
          ],
  );

function galleryStage(c, g) {
  const [bg, fg] = CARD_COLOR_PAIRS[STATUES.indexOf(c) % CARD_COLOR_PAIRS.length],
    A = SILHOUETTES[c.k];
  if (g.kind === '3d')
    return `<div class="vwr gst" id="vwr" data-model="${MODEL_FOR_SILHOUETTE[c.k]}" data-cid="${c.id}" data-bust="${c.sc === '1:1 bust' && !c.mesh ? 1 : 0}"><span class="vl">${c.mesh ? escapeHtml(c.mesh.name) + ' · ' + c.mesh.faces.toLocaleString() + ' faces' : 'Approved 3D model'} · drag to rotate, scroll to zoom</span>
    <div class="vt">
      <div class="seg" role="group" aria-label="View mode">
        ${['Solid', 'Wireframe', 'Sanded'].map((m) => `<button data-act="vmode" data-v="${m}" aria-pressed="${state.vmode === m}">${m}</button>`).join('')}
      </div>
      <div class="seg">
        <button data-act="zoom" data-v="-1" aria-label="Zoom in">${icon('zoomin', 15)}</button><button data-act="zoom" data-v="1" aria-label="Zoom out">${icon('zoomout', 15)}</button>
      </div>
    </div>
    </div>`;
  if (g.kind === 'photo')
    return `<div class="gst gimg front">
      <img class="pim" src="${IMG[g.key]}" alt="${escapeHtml(c.n)} statue, ${escapeHtml(g.t.toLowerCase())} view"><span class="tag">${g.t}</span>
    </div>`;
  const cap = {
    front: 'Final product · front',
    side: 'Final product · side',
    detail: 'Close-up · surface finish',
    cast: '3D printing · raw resin',
    paint: 'Painting in progress',
    concept: 'Approved 3D concept v1.0',
  }[g.kind];
  const inner =
    g.kind === 'side'
      ? `<div class="gi flip">
        ${A}
      </div>`
      : g.kind === 'detail'
        ? `<div class="gi zoom">
          ${A}
        </div>`
        : g.kind === 'cast'
          ? `<div class="gi raw">
            ${A}
          </div>`
          : g.kind === 'paint'
            ? `<div class="gi raw">
              ${A}
            </div>
            <div class="gi half">
              ${A}
            </div>`
            : g.kind === 'concept'
              ? `<div class="gi wire">
                ${A}
              </div>`
              : `<div class="gi">
                ${A}
              </div>`;
  return `<div class="gst gimg ${g.kind}" style="--tag-bg:${bg};--tag-fg:${fg}">${inner}<span class="tag">${cap}</span>
  </div>`;
}

const ownerEditBar = (c) =>
  state.po
    ? `<div class="ownedit">
      <span class="muted">Owner tools</span><label class="btn small">${icon('plus', 14)}Add photos<input type="file" accept="image/*" multiple data-act="pfaddph" data-v="${c.id}" hidden></label><label class="btn small">${icon('cube', 14)}${c.mesh ? 'Replace' : 'Add'} 3D model (.obj / .stl)<input type="file" accept=".obj,.stl" data-act="pfmodel" data-v="${c.id}" hidden></label>${c.mesh ? `<button class="btn small" data-act="pfmodelrm" data-v="${c.id}">Use default 3D model</button>` : ''}<small class="muted">Tap the x on a photo to remove it. Changes show on the live site straight away.</small>
    </div>`
    : '';

const buildTimeText = (c) => (c.mold ? 'About 1 month' : '1–2 months');

function renderStatuePage() {
  const c = STATUES.find((x) => x.id === state.sid) || STATUES[0];
  if (c.img && state.galInit !== c.id) {
    state.galInit = c.id;
    state.gal = 1;
  }
  const pi = STATUES.indexOf(c),
    G = galleryItems(c),
    g = G[Math.min(state.gal, G.length - 1)],
    sv = state.saved.has(c.id),
    sold = SOLD_COUNT[c.id],
    rate = RATING[c.id],
    [bg, fg] = CARD_COLOR_PAIRS[pi % CARD_COLOR_PAIRS.length],
    bust = c.sc === '1:1 bust';
  const O = STATUE_ORIGINS[c.id] || ['Original design', 'Studio design', 'A character requested by a collector.'],
    note = CRAFT_NOTES[c.id] || 'the main shapes and the surface details';
  const rel = STATUES.filter((x) => x.id !== c.id).sort((a, b) => (b.g === c.g) - (a.g === c.g)),
    rs = ratingSummary(c.id, rate, sold);
  const days = bust ? [5, 7, 3, 6, 2] : c.sc === 'Large-scale' ? [12, 18, 9, 16, 7] : [8, 12, 6, 12, 4];
  const specs = [
    ['Company', c.co || 'Original design'],
    ['Series', c.se || 'None'],
    ['Height', c.h],
    ['Scale', c.sc],
    ['Material', '3D printed resin'],
    ['Approx. weight', estimatedWeightKg(c) + ' kg'],
    ['Finish', state.fin + ', clear-coated'],
    ['Base', state.bse === 'Standard' ? 'Standard display base included' : 'Custom diorama base'],
    ['Mold', c.mold ? 'Older mold kept in our library' : 'Not needed, 3D printed'],
    ['Armature', 'Internal steel support'],
    ['Packing', 'Bubble wrap, shipped by courier'],
    ['Includes', 'Certificate of Authenticity'],
  ];
  return `<nav class="crumbs" aria-label="Breadcrumb">
    <a data-act="go" data-r="client" data-v="home" role="link" tabindex="0">Portfolio Gallery</a>${icon('chev', 12)}<span>${c.co || 'Original design'}</span>${c.se ? icon('chev', 12) + '<span>' + c.se + '</span>' : ''}${icon('chev', 12)}<span>${c.n}</span>
  </nav>
  <section class="xh">
    <div class="xg">
      <div class="xwrap">
        <div class="thumbs xthumbs" role="tablist" aria-label="Media">
          ${G.map((x, i) => `<button role="tab" class="th ${i === state.gal ? 'on' : ''}" data-act="gal" data-v="${i}" aria-selected="${i === state.gal}" aria-label="${x.t}">${x.kind === '3d' ? `<span class="t3">${icon('cube', 22)}<b>3D</b></span>` : x.kind === 'photo' ? `<span class="tm"><img src="${IMG[x.key]}" alt="" style="width:100%;height:100%;object-fit:cover"></span>` : `<span class="tm" style="background:${bg};color:${fg}">${SILHOUETTES[c.k]}</span>`}<small>${x.t}</small>${state.po && x.kind === 'photo' ? `<span class="thx" role="button" tabindex="0" data-act="spdel" data-v="${x.key}" data-cid="${c.id}" aria-label="Remove this photo">${icon('x', 11)}</span>${i > 1 ? `<span class="thc" role="button" tabindex="0" data-act="spcover" data-v="${x.key}" data-cid="${c.id}" aria-label="Make cover photo">Cover</span>` : ''}` : ''}</button>`).join('')}
        </div>
        <div class="xstage">
          <span class="xno" aria-hidden="true">No. ${String(pi + 1).padStart(2, '0')}</span>
          <div id="gstage">
            ${galleryStage(c, g)}
          </div>
        </div>
      </div>
      ${ownerEditBar(c)}
    </div>
    <div class="xp">
      <span class="eyebrow">Portfolio Gallery · ${c.grp || c.g}</span>
      <h1 class="xt">${c.n}</h1>
      <div class="xfrom">
        <span>${c.co || 'Original design'}</span><b>${c.se || O[0]}</b><em>${O[1]}</em>
      </div>
      <p class="xlead">${O[2]}</p>
      <div class="xfacts">
        <div>
          <small>Height</small><b>${c.h}</b>
        </div>
        <div>
          <small>Scale</small><b>${c.sc.replace('1:1 ', '')}</b>
        </div>
        <div>
          <small>Build time</small><b>${buildTimeText(c)}</b>
        </div>
        <div>
          <small>Mold</small><b>${c.mold ? 'Ready' : 'New'}</b>
        </div>
      </div>
      <div class="xbuy">
        <div class="xpr">
          <small>Starting at</small><b>${formatPeso(estimatedPrice(c))}</b><span>Final price quoted after you approve the 3D concept</span>
        </div>
        <div class="xopt">
          <small>Finish</small>
          <div class="chips">
            ${Object.keys(FINISH_FACTOR)
   .map((k) => `<button aria-pressed="${state.fin === k}" data-act="opt" data-k="fin" data-v="${k}">${k}</button>`)
   .join('')}
          </div>
        </div>
        <div class="xopt">
          <small>Base</small>
          <div class="chips">
            ${Object.keys(BASE_PRICE)
   .map((k) => `<button aria-pressed="${state.bse === k}" data-act="opt" data-k="bse" data-v="${k}">${k}</button>`)
   .join('')}
          </div>
        </div>
        <div class="row" style="margin-top:6px">
          <button class="btn primary large" data-act="request" data-v="${c.id}">${icon('pen', 16)}Request this ${bust ? 'bust' : 'statue'}</button><button class="btn large" data-act="go" data-r="client" data-v="inquiry">Ask a custom variation</button><button class="btn large favb2 ${sv ? 'on' : ''}" data-act="save" data-v="${c.id}" aria-pressed="${sv}" aria-label="${sv ? 'Remove from saved' : 'Save this statue'}">${icon('heart', 18)}${sv ? 'Saved' : 'Save'}</button><button class="btn large" data-act="share" data-v="copy" aria-label="Copy link">${icon('link', 16) || ''}Share</button>
        </div>
      </div>
      <ul class="xgood">
        <li>${icon('globe', 15)}Ships worldwide with tracking</li>
        <li>${icon('shield', 15)}Paid through eBay or PayPal, never on this site</li>
        <li>${icon('award', 15)}Certificate of Authenticity and bubble-wrap packing</li>
      </ul>
    </div>
  </section>
  <section class="xstory">
    <article class="xcard">
      <span class="eyebrow">Where it is from</span>
      <h2>${c.se || O[0]}</h2>
      <p class="xsub">${O[1]}</p>
      <p>${O[2]}</p>
    </article>
    <article class="xcard xfin">
      <span class="eyebrow">From Finets</span>
      <h2>About this statue</h2>
      <p>Our ${c.n} stands ${c.h} tall as a ${bust ? 'chest-up bust' : c.sc === 'Large-scale' ? 'large-scale statue' : '1:1 life-size statue'}. We begin from collector references and a 3D concept that you can rotate and approve, then 3D print it in resin in separate parts, so it stays light to ship and is assembled and painted by hand.</p>
      <p>The signature details are ${note}. You can adjust the pose with us before you approve the concept. Changing it afterwards means the sculpture is produced all over again.</p>
      <ul class="feat">
        ${['Hand-sculpted master, with ' + note, 'Printed in resin in separate parts, then assembled on an internal steel armature', 'Primed, airbrushed and hand-painted, then clear-coated'].map((f) => `<li>${icon('check', 15)}${f}</li>`).join('')}
      </ul>
    </article>
  </section>
  <section class="xspecs">
    <div class="xh2">
      <span class="eyebrow">Specification</span>
      <h2>The details</h2>
    </div>
    <dl class="xsp">
      ${specs.map((r) => `<div>
        <dt>${r[0]}</dt>
        <dd>${r[1]}</dd>
      </div>`).join('')}
    </dl>
  </section>
  <section class="xmake">
    <div class="xh2">
      <span class="eyebrow">How it is made</span>
      <h2>From concept to courier</h2>
      <p class="muted">You receive a photo after every stage. Typical days are shown for this size.</p>
    </div>
    <ol class="xsteps">
      <li><i>0</i><b>3D concept</b>
      <p>You review the model, ask for changes and sign off before any mold is made.</p>
      <small>Before production</small></li>
      ${BUILD_STEPS.map((s, i) => `<li><i>${i + 1}</i><b>${s[0]}</b>
      <p>${s[1]}</p>
      <small>${i === 0 && c.mold ? 'Skipped · mold ready' : days[i] + ' days'}</small></li>`).join('')}
    </ol>
  </section>
  <section class="card pdp-sec">
    <div class="card-header">
      <div>
        <h2>Collector notes</h2>
        <div class="subtitle">
          ${rs[1] ? `${rs[0].toFixed(1)} out of 5 from ${rs[1]} collector${rs[1] > 1 ? 's' : ''}.` : 'Comments and ratings from collectors with a Finets account.'}
        </div>
      </div>
    </div>
    ${sold ? `<div data-react="CollectorNotes" data-id="${c.id}"></div>` : `<p class="muted" style="margin:4px 0 0">No collector notes yet. Sign in below to be the first to comment and rate.</p>`}${commentsSection(c)}
  </section>
  <section>
    <div class="page-title">
      <div>
        <h2>You may also like</h2>
      </div>
      <div class="row">
        <button class="btn small" data-act="relgo" data-v="-1" aria-label="Scroll left">←</button><button class="btn small" data-act="relgo" data-v="1" aria-label="Scroll right">→</button>
      </div>
    </div>
    <div class="relrow" id="relrow" tabindex="0" aria-label="More statues, scroll sideways">
      ${rel.map((x) => `<div class="relc">
        ${statueCard(x)}
      </div>`).join('')}
    </div>
  </section>
  <div class="stk">
    <div>
      <small>From</small><b>${formatPeso(estimatedPrice(c))}</b>
    </div>
    <button class="btn primary large" data-act="request" data-v="${c.id}">${icon('pen', 16)}Request this statue</button>
  </div>`;
}

(function () {
  let x0 = 0,
    y0 = 0,
    on = false;
  document.addEventListener(
    'touchend',
    (e) => {
      if (!on) return;
      on = false;
      const dx = e.changedTouches[0].clientX - x0,
        dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const c = STATUES.find((x) => x.id === state.sid) || STATUES[0],
        n = galleryItems(c).length,
        g = Math.max(0, Math.min(n - 1, state.gal + (dx < 0 ? 1 : -1)));
      if (g !== state.gal) {
        keepScrollPosition(() => {
          state.gal = g;
          render();
        });
      }
    },
    {
      passive: true,
    },
  );
})();
