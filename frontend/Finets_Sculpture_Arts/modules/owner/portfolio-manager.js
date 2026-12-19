const statueName = (id) =>
  (
    STATUES.find((p) => p.id === id) ||
    (state.removed.find((r) => r.c.id === id) || {}).c || {
      n: id,
    }
  ).n;

const allComments = () =>
  Object.entries(state.cm).flatMap(([cid, l]) =>
    l.map((x) => ({
      cid,
      x,
    })),
  );

const statuePhotos = (c) => (c.gal ? c.gal.map((g) => g[1]) : c.img ? [c.img] : []);

const photoThumbs = () =>
  state.pfd.photos
    .map(
      (k, i) =>
        `<div class="pft ${i === 0 ? 'cv' : ''}"><img src="${IMG[k]}" alt="Photo ${i + 1}"><button type="button" class="pfx" data-act="pfdel" data-v="${i}" aria-label="Remove photo ${i + 1}">${icon('x', 12)}</button>${i === 0 ? '<span>Cover</span>' : `<button type="button" class="pfc" data-act="pfcover" data-v="${i}">Make cover</button>`}
        </div>`,
    )
    .join('');

function statueFormModal() {
  const d = state.pfd;
  return `<h3>${d.id ? 'Edit statue' : 'Add a statue'}</h3>
  <div class="subtitle">
    Changes appear on the live site straight away.
  </div>
  <form class="form" data-form="pfsave" novalidate>
    ${field(
    'pn',
    'Statue name',
    inputHtml('pn', 'text', 'e.g. Iron Man Mark 85', d.n),
    {
      req: 1,
      w: 1,
    },
  )}${field('pco', 'Company', inputHtml('pco', 'text', 'e.g. HoYoverse, Marvel, Toei Animation', d.co), {
    req: 1,
    hint: 'The studio or publisher the character comes from.',
  })}${field('pse', 'Series, game or movie', inputHtml('pse', 'text', 'e.g. Genshin Impact', d.se), {
    req: 1,
    hint: 'The statue is listed as company > series > name, for example HoYoverse > Genshin Impact > Hu Tao.',
  })}${field('pg', 'Genre', selectHtml('pg', ['Anime', 'Gaming', 'Movies', 'Other'], d.g), {
    req: 1,
  })}${field('pt2', 'Type', selectHtml('pt2', ['Full-body', 'Bust'], d.t), {
    req: 1,
  })}${field('ph', 'Height (cm)', inputHtml('ph', 'number', 'e.g. 180', d.h), {
    req: 1,
  })}${field('pp', 'Starting price (₱)', inputHtml('pp', 'number', 'e.g. 45000', d.p), {
    req: 1,
  })}
    <div class="f w">
      <label class="cbx"><input type="checkbox" id="pw" ${d.nw ? 'checked' : ''}> <span>Show in "What's new?"</span></label>
    </div>
    ${field(
    'pph',
    'Photos',
    `<label class="drop" for="pph">${icon('upload', 20)}<br>Choose photos (jpg or png, several at once). The first is the cover.<input id="pph" type="file" accept="image/*" multiple style="display:none" data-act="pfphotos"></label>
    <div class="pfth" id="pfth">
      ${photoThumbs()}
    </div>`,
    {
      req: 1,
      w: 1,
    },
  )}
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">${d.id ? 'Save changes' : 'Add to portfolio'}</button>
    </div>
  </form>`;
}

function readImageFile(f) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(f),
      im = new Image();
    im.onload = () => {
      const s = Math.min(1, 860 / Math.max(im.width, im.height)),
        c = document.createElement('canvas');
      c.width = Math.round(im.width * s);
      c.height = Math.round(im.height * s);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const k = 'u' + ++state.cmid + '_' + Date.now();
      IMG[k] = c.toDataURL('image/jpeg', 0.8);
      URL.revokeObjectURL(u);
      res(k);
    };
    im.onerror = rej;
    im.src = u;
  });
}

const ownerBar = () =>
  `<div class="obar" role="region" aria-label="Owner preview">
    <span>${icon('shield', 15)} Owner preview: this is the live site your clients see</span><span class="row" style="gap:6px">${state.view === 'statue' ? `<button class="btn small" data-act="pfedit" data-v="${state.sid}">Edit this statue</button>` : ''}<button class="btn small primary" data-act="pfback">Back to Portfolio manager</button></span>
  </div>`;

function renderPortfolioManager() {
  const tab = state.pt,
    q = (state.pq || '').trim().toLowerCase(),
    mt = (t) => !q || t.toLowerCase().includes(q);
  const PS = STATUES.filter((c) => mt([c.n, c.g, c.id, c.sc === '1:1 bust' ? 'bust' : 'full-body'].join(' '))),
    cms = allComments().filter(({ cid, x }) => mt(statueName(cid) + ' ' + x.u + ' ' + x.t)),
    n = cms.length,
    RM = state.removed.filter((r) => mt(r.c.n + ' ' + r.c.g));
  const none = `<div class="card">
    <p class="muted">No results for "${escapeHtml(state.pq || '')}". Check the spelling or <a data-act="pfsclr" tabindex="0" role="link" style="color:var(--gold);cursor:pointer">clear the search</a>.</p>
  </div>`;
  const rows = PS.length
    ? paginate('pf-s', PS, 8)
        .map((c) => {
          const k = (state.cm[c.id] || []).length;
          return `<div class="pfr">
            <img class="pfi" src="${c.img ? IMG[c.img] : ''}" alt="" loading="lazy">
            <div class="pfm">
              <b>${escapeHtml(c.n)}</b><small>${c.g} · ${c.sc === '1:1 bust' ? 'Bust' : 'Full-body'} · ${c.h} · ${formatPeso(c.p)}</small><span class="row" style="gap:6px;margin-top:6px">${pill('Live', 'g')}${c.isNew ? pill('New', 'b') : ''}${k ? pill(k + ' comment' + (k > 1 ? 's' : ''), 'a') : ''}</span>
            </div>
            <div class="pfa">
              <button class="btn small" data-act="pfopen" data-v="${c.id}">View</button><button class="btn small" data-act="pfedit" data-v="${c.id}">Edit</button><button class="btn small danger" data-act="pfrm" data-v="${c.id}">Remove</button>
            </div>
          </div>`;
        })
        .join('')
    : none;
  const cm = n
    ? paginate('pf-c', cms, 5)
        .map(
          ({ cid, x }) =>
            `<div class="card">
              <div class="row" style="justify-content:space-between;gap:8px;margin-bottom:8px">
                <b>${escapeHtml(statueName(cid))}</b><button class="btn small" data-act="pfopen" data-v="${cid}">View statue</button>
              </div>
              ${commentHtml(cid, x, true)}
            </div>`,
        )
        .join('')
    : allComments().length && q
      ? none
      : '<div class="card"><p class="muted">No comments yet. When signed-in clients comment on a statue, they appear here and you can reply.</p></div>';
  const rm = RM.length
    ? paginate('pf-r', RM, 8)
        .map(
          (r) =>
            `<div class="pfr">
              <img class="pfi" src="${r.c.img ? IMG[r.c.img] : ''}" alt="">
              <div class="pfm">
                <b>${escapeHtml(r.c.n)}</b><small>Removed from the live site</small>
              </div>
              <div class="pfa">
                <button class="btn small primary" data-act="pfrestore" data-v="${r.c.id}">Restore</button>
              </div>
            </div>`,
        )
        .join('')
    : state.removed.length && q
      ? none
      : '<div class="card"><p class="muted">Nothing removed. Statues you remove wait here so you can restore them.</p></div>';
  return `<div class="page-title">
    <div>
      <h2>Portfolio</h2>
      <p>Add, edit or remove statues, reply to client comments, and check the live site.</p>
    </div>
    <div class="row">
      <button class="btn" data-act="pfview">${icon('img', 15)}View live site</button><button class="btn primary" data-act="pfadd">${icon('plus', 15)}Add statue</button>
    </div>
  </div>
  <div class="tabs" role="tablist" style="margin:14px 0">
    <button role="tab" data-act="pft" data-v="statues" aria-selected="${tab === 'statues'}">Statues (${STATUES.length})</button><button role="tab" data-act="pft" data-v="comments" aria-selected="${tab === 'comments'}">Comments (${n})</button><button role="tab" data-act="pft" data-v="removed" aria-selected="${tab === 'removed'}">Removed (${state.removed.length})</button>
  </div>
  <div class="sbar pfsearch" role="search">
    <span class="si">${icon('search', 18)}</span><input id="pq" data-bind="pq" placeholder="Search ${tab === 'comments' ? 'comments by statue, client or text' : 'statues by name, genre or type'}" value="${escapeHtml(state.pq || '')}" aria-label="Search portfolio" autocomplete="off">${state.pq ? `<button class="x" data-act="pfsclr" aria-label="Clear search">${icon('x', 14)}</button>` : ''}
  </div>
  ${q ? `<p class="muted" style="margin:0 0 10px;font-size:13px">${tab === 'statues' ? PS.length : tab === 'comments' ? n : RM.length} result${(tab === 'statues' ? PS.length : tab === 'comments' ? n : RM.length) === 1 ? '' : 's'} for "${escapeHtml(state.pq)}"</p>` : ''}
  <div class="pfl">
    ${tab === 'statues' ? rows : tab === 'comments' ? cm : rm}
  </div>
  ${tab === 'statues' ? pagerHtml('pf-s', PS.length, 8) : tab === 'comments' ? pagerHtml('pf-c', n, 5) : pagerHtml('pf-r', RM.length, 8)}`;
}

const ensureGallery = (c) => {
  if (!c.gal) c.gal = c.img ? [['Front', c.img]] : [];
  return c.gal;
};

const PORTFOLIO_ACTIONS = {
  pfsclr: () => {
    state.pq = '';
    keepScrollPosition(render);
    const e = query('#pq');
    e && e.focus();
  },
  spdel: (a) => {
    const c = STATUES.find((x) => x.id === a.dataset.cid);
    if (!c) return;
    const g = ensureGallery(c);
    if (g.length <= 1) return showToast('A statue needs at least one photo. Add another before removing this one.');
    const i = g.findIndex((x) => x[1] === a.dataset.v);
    if (i < 0) return;
    g.splice(i, 1);
    c.img = g[0][1];
    state.gal = Math.min(state.gal, g.length);
    keepScrollPosition(render);
    showToast('Photo removed');
  },
  spcover: (a) => {
    const c = STATUES.find((x) => x.id === a.dataset.cid);
    if (!c) return;
    const g = ensureGallery(c),
      i = g.findIndex((x) => x[1] === a.dataset.v);
    if (i < 1) return;
    g.unshift(g.splice(i, 1)[0]);
    c.img = g[0][1];
    state.gal = 1;
    keepScrollPosition(render);
    showToast('Cover photo updated');
  },
  pfmodelrm: (a) => {
    const c = STATUES.find((x) => x.id === a.dataset.v);
    if (!c) return;
    delete c.mesh;
    keepScrollPosition(render);
    showToast('Back to the default 3D model');
  },
  pft: (a) =>
    keepScrollPosition(() => {
      state.pt = a.dataset.v;
      render();
    }),
  pfadd: () => {
    state.pfd = {
      id: null,
      n: '',
      co: '',
      se: '',
      g: 'Anime',
      t: 'Full-body',
      h: '',
      p: '',
      nw: true,
      photos: [],
    };
    openModal(statueFormModal());
  },
  pfedit: (a) => {
    const c = STATUES.find((x) => x.id === a.dataset.v);
    if (!c) return;
    state.pfd = {
      id: c.id,
      n: c.n,
      co: c.co || '',
      se: c.se || '',
      g: c.g,
      t: c.sc === '1:1 bust' ? 'Bust' : 'Full-body',
      h: parseInt(c.h),
      p: c.p,
      nw: !!c.isNew,
      photos: statuePhotos(c),
    };
    openModal(statueFormModal());
  },
  pfdel: (a) => {
    state.pfd.photos.splice(+a.dataset.v, 1);
    query('#pfth').innerHTML = photoThumbs();
  },
  pfcover: (a) => {
    const i = +a.dataset.v,
      k = state.pfd.photos.splice(i, 1)[0];
    state.pfd.photos.unshift(k);
    query('#pfth').innerHTML = photoThumbs();
  },
  pfrm: (a) => {
    const c = STATUES.find((x) => x.id === a.dataset.v);
    if (!c) return;
    openModal(
      `<h3>Remove ${escapeHtml(c.n)}?</h3>
      <div class="subtitle">
        It disappears from the Portfolio Gallery, What's new? and clients' saved lists. You can restore it from the Removed tab.
      </div>
      <div class="formfoot">
        <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn danger" data-act="pfrmgo" data-v="${c.id}">Remove from portfolio</button>
      </div>`,
    );
  },
  pfrmgo: (a) => {
    const i = STATUES.findIndex((x) => x.id === a.dataset.v);
    if (i < 0) return;
    const c = STATUES.splice(i, 1)[0];
    state.removed.push({
      c,
      idx: i,
    });
    state.saved.delete(c.id);
    closeModal();
    render();
    showToast(c.n + ' removed. Restore it from the Removed tab.');
  },
  pfrestore: (a) => {
    const i = state.removed.findIndex((r) => r.c.id === a.dataset.v);
    if (i < 0) return;
    const r = state.removed.splice(i, 1)[0];
    STATUES.splice(Math.min(r.idx, STATUES.length), 0, r.c);
    keepScrollPosition(render);
    showToast(r.c.n + ' is back on the live site');
  },
  pfview: () => {
    navigateTo('client', 'home');
    state.po = true;
    render();
  },
  pfopen: (a) => {
    navigateTo('client', 'statue', {
      sid: a.dataset.v,
      gal: 0,
      fin: 'Fully painted',
      bse: 'Standard',
    });
    state.po = true;
    render();
  },
  pfback: () => {
    state.po = false;
    navigateTo('owner', 'portfolio');
  },
  cdel: (a) => {
    const l = state.cm[a.dataset.cid] || [];
    const i = l.findIndex((x) => String(x.id) === a.dataset.i);
    if (i >= 0) l.splice(i, 1);
    keepScrollPosition(render);
    showToast('Comment deleted');
  },
};

const PORTFOLIO_CHANGES = {
  pfaddph: async (a) => {
    const c = STATUES.find((x) => x.id === a.dataset.v);
    if (!c) return;
    const g = ensureGallery(c);
    let n = 0;
    for (const f of [...a.files]) {
      if (!/^image\//.test(f.type)) {
        showToast(f.name + ' is not an image');
        continue;
      }
      try {
        g.push(['Photo ' + (g.length + 1), await readImageFile(f)]);
        n++;
      } catch (_) {
        showToast('Could not read ' + f.name);
      }
    }
    a.value = '';
    if (!n) return;
    c.img = g[0][1];
    state.gal = g.length;
    keepScrollPosition(render);
    showToast(n + ' photo' + (n > 1 ? 's' : '') + ' added');
  },
  pfmodel: async (a) => {
    const c = STATUES.find((x) => x.id === a.dataset.v),
      f = a.files[0];
    a.value = '';
    if (!c || !f) return;
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['obj', 'stl'].includes(ext) || f.size > 104857600)
      return showToast('Please choose a .obj or .stl file up to 100 MB');
    try {
      c.mesh = await readModelFile(f);
    } catch (_) {
      return showToast('That file could not be read. Export it from Blender as Wavefront (.obj).');
    }
    state.gal = 0;
    keepScrollPosition(render);
    showToast('3D model updated for ' + c.n);
  },
  pfphotos: async (a) => {
    for (const f of [...a.files]) {
      try {
        state.pfd.photos.push(await readImageFile(f));
      } catch (_) {
        showToast('Could not read ' + f.name);
      }
    }
    a.value = '';
    const ff = a.closest('.f');
    ff && ff.classList.remove('bad');
    const t = query('#pfth');
    t && (t.innerHTML = photoThumbs());
  },
};

const PORTFOLIO_FORMS = {
  pfsave: (f) => {
    let ok = true;
    const d = state.pfd,
      n = fieldValue(f, 'pn'),
      h = +fieldValue(f, 'ph'),
      p = +fieldValue(f, 'pp');
    if (!n) {
      setFieldError(f, 'pn', 'Enter the statue name.');
      ok = false;
    } else if (STATUES.some((c) => c.n.toLowerCase() === n.toLowerCase() && c.id !== d.id)) {
      setFieldError(f, 'pn', 'A statue with this name is already in the portfolio.');
      ok = false;
    }
    [
      ['pco', 'Enter the company the character comes from.'],
      ['pse', 'Enter the series, game or movie.'],
    ].forEach(([id, message]) => {
      if (!fieldValue(f, id)) {
        setFieldError(f, id, message);
        ok = false;
      }
    });
    if (!(h > 0)) {
      setFieldError(f, 'ph', 'Enter the height in cm.');
      ok = false;
    }
    if (!(p > 0)) {
      setFieldError(f, 'pp', 'Enter a starting price.');
      ok = false;
    }
    if (!d.photos.length) {
      setFieldError(f, 'pph', 'Add at least one photo.');
      ok = false;
    }
    if (!ok) return;
    const bust = fieldValue(f, 'pt2') === 'Bust',
      g = fieldValue(f, 'pg'),
      co = fieldValue(f, 'pco'),
      se = fieldValue(f, 'pse'),
      nw = query('#pw').checked,
      ph = d.photos,
      c0 = d.id ? STATUES.find((x) => x.id === d.id) : null;
    const gal = ph.map((k, i) => [
      (c0 && c0.gal && (c0.gal.find((x) => x[1] === k) || [])[0]) || (i === 0 ? 'Front' : 'Photo ' + (i + 1)),
      k,
    ]);
    if (c0) {
      Object.assign(c0, {
        n,
        co,
        se,
        grp: groupFor(co, g),
        g,
        sc: bust ? '1:1 bust' : '1:1 life-size',
        h: h + ' cm',
        p,
        isNew: nw,
        img: ph[0],
        gal,
      });
      if (bust) c0.k = 'bust';
      showToast(n + ' updated');
    } else {
      const id = 'c' + (Date.now() % 1000000);
      STATUES.push({
        id,
        n,
        co,
        se,
        grp: groupFor(co, g),
        g,
        sc: bust ? '1:1 bust' : '1:1 life-size',
        h: h + ' cm',
        p,
        k: bust ? 'bust' : g === 'Anime' ? 'saiyan' : g === 'Gaming' ? 'knight' : 'cape',
        img: ph[0],
        gal,
        mold: false,
        isNew: nw,
        lead: '2–3 months',
      });
      SOLD_COUNT[id] = 0;
      RATING[id] = 0;
      FAVORITES[id] = 0;
      showToast(n + ' added to the portfolio');
    }
    closeModal();
    render();
  },
  creply: (f) => {
    const t = (f.elements.rt.value || '').trim();
    if (!t) {
      f.elements.rt.focus();
      return;
    }
    const l = state.cm[f.dataset.cid] || [],
      x = l.find((y) => String(y.id) === f.dataset.i);
    if (!x) return;
    (x.replies = x.replies || []).push(t);
    keepScrollPosition(render);
    showToast('Reply posted as Finets Sculpture Arts');
  },
};

Object.assign(actions, PORTFOLIO_ACTIONS);

Object.assign(changeHandlers, PORTFOLIO_CHANGES);

Object.assign(formHandlers, PORTFOLIO_FORMS);
