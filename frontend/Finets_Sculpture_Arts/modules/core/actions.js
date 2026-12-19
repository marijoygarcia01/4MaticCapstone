const CHAT_IMAGE_LIMIT_MB = 25;
const CHAT_IMAGES_PER_MESSAGE = 6;

const EXTRA_ACTIONS = {
  chatattach: () => query('#chatfile').click(),
  chatedit: (a) => {
    state.chatEdit = a.dataset.pid + ':' + a.dataset.i;
    keepScrollPosition(render);
    const box = query('#chatedit');
    box && box.focus();
  },
  chatorig: (a) => {
    state.chatOrig = state.chatOrig === a.dataset.k ? null : a.dataset.k;
    keepScrollPosition(render);
  },
  chatcanceledit: () => {
    state.chatEdit = null;
    keepScrollPosition(render);
  },
  chatrmfile: (a) => {
    const files = state.msgs[a.dataset.pid][+a.dataset.i][3];
    const [gone] = files.splice(+a.dataset.k, 1);
    const shared = state.sharedRefs[a.dataset.pid];
    if (shared) state.sharedRefs[a.dataset.pid] = shared.filter((f) => f.url !== gone.url);
    keepScrollPosition(render);
  },
  chatdelete: (a) =>
    openModal(
      noteModal(
        'Delete this message?',
        'The message is removed, but the chat will still show that you unsent a message.',
        `<div class="formfoot">
          <button type="button" class="btn" data-act="closeov">Keep it</button><button class="btn primary" data-act="chatdeleteok" data-pid="${a.dataset.pid}" data-i="${a.dataset.i}">Delete message</button>
        </div>`,
      ),
    ),
  chatdeleteok: (a) => {
    const m = state.msgs[a.dataset.pid][+a.dataset.i];
    const shared = state.sharedRefs[a.dataset.pid];
    if (shared && m[3]) state.sharedRefs[a.dataset.pid] = shared.filter((f) => !m[3].some((g) => g.url === f.url));
    m[1] = '';
    m[3] = [];
    m[6] = true;
    state.chatEdit = null;
    closeModal();
    keepScrollPosition(render);
    showToast('Message unsent');
  },
  chatunattach: (a) => {
    state.chatDraft.splice(+a.dataset.i, 1);
    keepScrollPosition(render);
  },
  shareref: (a) => {
    const pid = a.dataset.pid;
    const image = state.msgs[pid][+a.dataset.i][3][+a.dataset.k];
    image.shared = true;
    (state.sharedRefs[pid] = state.sharedRefs[pid] || []).push({ name: image.name, url: image.url });
    keepScrollPosition(render);
    showToast('Sent to the workers on ' + pid);
  },
  confirmpay: (a) => {
    const p = getProject(a.dataset.pid);
    if (p) {
      p.paid = true;
      keepScrollPosition(render);
      showToast('Payment confirmed · production can be scheduled');
    }
  },
  viewsaved: (a) => {
    closeModal();
    navigateTo('client', 'statue', {
      sid: a.dataset.v,
      gal: 0,
      fin: 'Fully painted',
      bse: 'Standard',
    });
  },
  hstage: (a) =>
    keepScrollPosition(() => {
      state.hs = +a.dataset.v;
      render();
    }),
  openorder: (a) => {
    state.pid = a.dataset.v;
    navigateTo('client', 'portal');
  },
  theme: () => {
    setTheme(isDark() ? 'light' : 'dark');
    render();
  },
  cwpause: (a) => {
    state.cwp = !state.cwp;
    a.textContent = (state.cwp ? 'Play' : 'Pause') + ' scrolling';
    a.setAttribute('aria-pressed', state.cwp);
    const w = query('#wall');
    w && w.classList.toggle('paused', state.cwp);
    showToast(state.cwp ? 'Scrolling paused' : 'Scrolling resumed');
  },
  wnpause: (a) => {
    state.wnp = !state.wnp;
    a.textContent = state.wnp ? 'Play' : 'Pause';
    a.setAttribute('aria-pressed', state.wnp);
  },
  wnall: () => {
    state.gen = 'All';
    state.col = "What's new?";
    render();
    setTimeout(() => {
      const c = query('#catalog');
      c &&
        c.scrollIntoView({
          behavior: 'smooth',
        });
    }, 40);
  },
  wnscroll: (a) => {
    const r = query('#wnrow');
    r &&
      r.scrollBy({
        left: +a.dataset.v * Math.max(280, r.clientWidth * 0.8),
        behavior: 'smooth',
      });
  },
  viewstatue: (a) =>
    navigateTo('client', 'statue', {
      sid: a.dataset.v,
      gal: 0,
      fin: 'Fully painted',
      bse: 'Standard',
    }),
  relgo: (a) => {
    const r = query('#relrow');
    r &&
      r.scrollBy({
        left: +a.dataset.v * Math.max(280, r.clientWidth * 0.8),
        behavior: 'smooth',
      });
  },
  contact: () => openModal(contactModal()),
  faqtab: (a) =>
    keepScrollPosition(() => {
      state.faqTab = a.dataset.v;
      state.faqq = '';
      render();
    }),
  scrollwall: () => {
    if (state.view !== 'home' || state.role !== 'client') navigateTo('client', 'home');
    setTimeout(() => {
      const w = query('#wall');
      w &&
        w.scrollIntoView({
          behavior: 'smooth',
        });
    }, 40);
  },
};

const actions = {
  go: (a) =>
    navigateTo(
      a.dataset.r,
      a.dataset.v,
      a.dataset.tab
        ? {
            faqTab: a.dataset.tab,
            faqq: '',
          }
        : undefined,
    ),
  setrole: (a) => navigateTo(a.dataset.v, DEFAULT_VIEW[a.dataset.v]),
  bell: () => {
    state.bell = !state.bell;
    state.um = false;
    keepScrollPosition(render);
  },
  more: () => {
    openModal(
      `<h3>More</h3>
      <div class="nav" style="margin-top:10px">
        ${NAV_ITEMS[state.role]
        .filter((n) => !MOBILE_TABS[state.role].includes(n[0]))
        .map(
          (n) => `<a data-act="go" data-r="${state.role}" data-v="${n[0]}">${icon(n[2], 17)}<span>${n[1]}</span></a>`,
        )
        .join(
          '',
        )}
      </div>
      <div class="row" style="margin-top:14px">
        <button class="btn" data-act="closeov">Close</button>
      </div>`,
    );
  },
  closeov: (a, e) => {
    if (a.classList.contains('ov') && e.target !== a) return;
    closeModal();
  },
  tab: (a) =>
    keepScrollPosition(() => {
      state.tab = a.dataset.v;
      render();
    }),
  pick: (a) =>
    keepScrollPosition(() => {
      state.pid = a.dataset.v;
      state.tab = state.view === 'blueprints' ? 'concept' : 'progress';
      render();
    }),
  pickrow: (a) => {
    state.pid = a.dataset.pid;
    state.tab = 'progress';
    render();
    query('#det') &&
      query('#det').scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
  },
  open: (a) => {
    state.pid = a.dataset.pid;
    state.tab = 'progress';
    navigateTo('owner', 'orders');
  },
  gen: (a) => {
    state.gen = a.dataset.v;
    state.col = 'All';
    if (a.dataset.scroll) {
      if (state.view !== 'home' || state.role !== 'client') {
        navigateTo('client', 'home');
      } else render();
      setTimeout(() => {
        const c = query('#catalog');
        c &&
          c.scrollIntoView({
            behavior: 'smooth',
          });
      }, 40);
    } else keepScrollPosition(render);
  },
  pf: (a) =>
    keepScrollPosition(() => {
      state.pf = a.dataset.v;
      render();
    }),
  mf: (a) =>
    keepScrollPosition(() => {
      state.mf = a.dataset.v;
      render();
    }),
  ref: (a) => {
    const v = a.dataset.v;
    state.refs.has(v) ? state.refs.delete(v) : state.refs.add(v);
    if (state.view === 'inquiry') {
      refSync();
    } else keepScrollPosition(render);
    showToast(state.refs.has(v) ? 'Added to your inquiry references' : 'Removed from references');
  },
  scroll: (a, e) => {
    e.preventDefault();
    query('#' + a.dataset.v).scrollIntoView({
      behavior: 'smooth',
    });
  },
  pickcompany: (a) => {
    query('#cp').value = a.dataset.v;
  },
  newinq: () => {
    state.doneInq = null;
    render();
  },
  auth: (a) =>
    keepScrollPosition(() => {
      state.aud = a.dataset.v;
      if (state.aud === 'signup' && state.arole === 'owner') state.arole = 'client';
      state.authMsg = '';
      render();
    }),
  arole: (a) =>
    keepScrollPosition(() => {
      state.arole = a.dataset.v;
      if (state.arole === 'owner') state.aud = 'login';
      state.authMsg = '';
      render();
    }),
  vmode: (a) => {
    state.vmode = a.dataset.v;
    document
      .querySelectorAll('[data-act="vmode"]')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === state.vmode));
    viewerState.apply && viewerState.apply();
  },
  zoom: (a) => {
    if (viewerState.st) {
      viewerState.st.d = Math.max(2, Math.min(40, viewerState.st.d * (+a.dataset.v < 0 ? 0.8 : 1.25)));
      viewerState.st.auto = false;
    }
  },
  vreset: (a) => {
    viewerState.st && viewerState.st.reset && viewerState.st.reset();
  },
  vver: (a) => {
    state.vv = {
      pid: a.dataset.pid,
      ver: a.dataset.v,
    };
    keepScrollPosition(render);
  },
  approve: (a) =>
    openModal(
      noteModal(
        'Approve this concept?',
        'Once you approve, the design is final. Changing the pose afterwards means the sculpture is produced all over again.',
        `<div class="formfoot">
          <button type="button" class="btn" data-act="closeov">Keep reviewing</button><button class="btn primary" data-act="approveok" data-pid="${a.dataset.pid}">Approve concept</button>
        </div>`,
      ),
    ),
  approveok: (a) => {
    const p = getProject(a.dataset.pid);
    closeModal();
    p.concept = 'approved';
    keepScrollPosition(render);
    showToast('Concept approved · manager notified to prepare the quotation');
  },
  revise: (a) =>
    openModal(
      noteModal(
        'Send revision notes',
        'The owner will upload a new version and alert you.',
        `<form class="form" data-form="revise" data-pid="${a.dataset.pid}" novalidate style="grid-template-columns:1fr">${field(
          'rn',
          'Revision notes',
          `<textarea id="rn" name="rn" placeholder="What should change?"></textarea>`,
          {
            req: 1,
          },
        )}
        <div class="formfoot">
          <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Send notes</button>
        </div>
        </form>`,
      ),
    ),
  accept: (a) => {
    const p = getProject(a.dataset.pid);
    p.quote.st = 'accepted';
    p.phase = 3;
    p.stage = 0;
    keepScrollPosition(render);
    showToast('Quotation accepted · approved for production, workers notified');
  },
  reject: (a) =>
    openModal(
      noteModal(
        'Reject quotation',
        'Add notes so the owner can revise the quote.',
        `<form class="form" data-form="reject" data-pid="${a.dataset.pid}" novalidate style="grid-template-columns:1fr">${field(
          'rj',
          'Reason or requested change',
          `<textarea id="rj" name="rj" placeholder="e.g. Please review the labor cost"></textarea>`,
          {
            req: 1,
          },
        )}
        <div class="formfoot">
          <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn danger">Reject quotation</button>
        </div>
        </form>`,
      ),
    ),
  upload: (a) => openModal(uploadModal(a.dataset.pid)),
  addbp: () => openModal(addBlueprintModal()),
  restock: () => openModal(restockModal()),
  logmat: () => openModal(logMaterialModal(state.wsel || 'PRJ-001')),
  logqa: () => openModal(logInspectionModal()),
  logdelay: () => openModal(logDelayModal()),
  regmold: () => openModal(newMoldModal()),
  news: () => openModal(newsletterModal()),
  seg: (a) => {
    state.seg = a.dataset.v;
    openModal(newsletterModal());
  },
  reserve: (a) =>
    openModal(
      noteModal(
        'Reserve mold ' + a.dataset.v,
        'Assign it to a project so nobody else picks it.',
        `<form class="form" data-form="reserve" data-v="${a.dataset.v}" style="grid-template-columns:1fr">${field(
          'rp',
          'Project ID',
          selectHtml(
            'rp',
            PROJECTS.filter((p) => p.phase >= 2 && p.phase <= 3).map((p) => p.id),
          ),
          {
            req: 1,
          },
        )}
        <div class="formfoot">
          <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Reserve</button>
        </div>
        </form>`,
      ),
    ),
  repaired: (a) => {
    const m = MOLDS.find((x) => x.id === a.dataset.v);
    m.cond = 'Good';
    m.av = 'Available';
    delete m.note;
    keepScrollPosition(render);
    showToast(m.id + ' marked repaired and available');
  },
  selc: (a) =>
    keepScrollPosition(() => {
      state.sel = a.dataset.v;
      render();
    }),
  export: () => showToast('Report prepared. In the live system a PDF downloads within 3 seconds.'),
  coa: (a) =>
    keepScrollPosition(() => {
      state.coa = a.dataset.v;
      render();
    }),
  coaview: () => showToast('Certificate preview only in this mock-up'),
  aud: (a) =>
    keepScrollPosition(() => {
      state.audit = a.dataset.v;
      render();
    }),
  wsel: (a) => {
    state.wsel = a.dataset.v;
    keepScrollPosition(render);
    query('#wd') &&
      query('#wd').scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
  },
  reinspect: () => {
    const o = state.rework.shift();
    if (o) {
      const p = getProject(o.pid);
      p.delay = '';
      showToast(o.pid + ' re-inspection passed · delivery unlocked');
    }
    keepScrollPosition(render);
  },
};

Object.assign(actions, {
  quick: (a) =>
    navigateTo('client', 'statue', {
      sid: a.dataset.v,
      gal: 0,
      fin: 'Fully painted',
      bse: 'Standard',
    }),
  gal: (a) =>
    keepScrollPosition(() => {
      state.gal = +a.dataset.v;
      render();
    }),
  opt: (a) =>
    keepScrollPosition(() => {
      state[a.dataset.k] = a.dataset.v;
      render();
    }),
  share: (a) => {
    const c = STATUES.find((x) => x.id === state.sid),
      u = location.href.split('#')[0] + '#client-statue',
      t = 'Check out ' + c.n + ' by Finets Sculpture Arts',
      v = a.dataset.v,
      E = encodeURIComponent;
    const W = {
      facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + E(u),
      pinterest: 'https://pinterest.com/pin/create/button/?url=' + E(u) + '&description=' + E(t),
      x: 'https://twitter.com/intent/tweet?text=' + E(t) + '&url=' + E(u),
      messenger: 'https://www.facebook.com/dialog/send?link=' + E(u),
    };
    if (W[v]) {
      try {
        window.open(W[v], '_blank', 'noopener');
      } catch (_) {}
      showToast('Opening ' + a.title + ' to share');
    } else {
      let ok = false;
      try {
        navigator.clipboard
          .writeText(u)
          .then(() => {})
          .catch(() => {});
        ok = true;
      } catch (_) {}
      showToast(
        v === 'instagram'
          ? 'Link copied. Paste it into your Instagram story or message.'
          : ok
            ? 'Link copied'
            : 'Copy the page address to share',
      );
    }
  },
  request: (a) => {
    const c = STATUES.find((x) => x.id === a.dataset.v);
    state.prefill = {
      ch: c.n,
      ge: c.g,
      cp: c.co,
      fr: c.se,
      sz: c.sc.startsWith('1:1') ? '1:1, ' + c.h : c.h,
    };
    state.refs.add(c.id);
    state.doneInq = null;
    closeModal();
    navigateTo('client', 'inquiry');
  },
  save: (a, e) => {
    e.stopPropagation();
    if (!state.user && !state.po && state.role === 'client')
      return requireSignIn('Sign in to save statues to your list.');
    const v = a.dataset.v;
    state.saved.has(v) ? state.saved.delete(v) : state.saved.add(v);
    const keep = a.dataset.keep;
    keepScrollPosition(render);
    if (keep) openModal(quickViewModal(STATUES.find((c) => c.id === v)));
    showToast(state.saved.has(v) ? 'Saved to your list' : 'Removed from saved');
  },
  col: (a) => {
    const car = query('#car'),
      sl = car ? car.scrollLeft : 0,
      v = a.dataset.v;
    keepScrollPosition(() => {
      if (isCollectionActive(v)) {
        state.gen = 'All';
        state.col = 'All';
      } else if (['Anime', 'Comics', 'Movies'].includes(v)) {
        state.gen = v;
        state.col = 'All';
      } else {
        state.gen = 'All';
        state.col = v;
      }
      render();
      const c = query('#car');
      if (c) c.scrollLeft = sl;
    });
  },
  pick: (a) => {
    const at = state.picks.indexOf(a.dataset.v);
    if (at >= 0) state.picks.splice(at, 1);
    else state.picks.push(a.dataset.v);
    delete state.pg.gal;
    keepScrollPosition(render);
  },
  cclear: () => {
    const car = query('#car'),
      sl = car ? car.scrollLeft : 0;
    keepScrollPosition(() => {
      state.picks = [];
      delete state.pg.gal;
      state.gen = 'All';
      state.col = 'All';
      render();
      const c = query('#car');
      if (c) c.scrollLeft = sl;
    });
  },
  type: (a) => {
    const car = query('#car'),
      sl = car ? car.scrollLeft : 0;
    keepScrollPosition(() => {
      state.type = a.dataset.v;
      render();
      const c = query('#car');
      if (c) c.scrollLeft = sl;
    });
  },
  qclear: () => {
    state.q = '';
    keepScrollPosition(render);
    const i = query('#q');
    i && i.focus();
  },
  cscroll: (a) => {
    const c = query('#car');
    c &&
      c.scrollBy({
        left: +a.dataset.v * c.clientWidth * 0.8,
        behavior: 'smooth',
      });
  },
  saved: () => openModal(savedModal()),
  filters: () => openModal(filterModal()),
  fgen: (a) => {
    state.gen = a.dataset.v;
    state.col = 'All';
    openModal(filterModal());
    render();
  },
  fmold: (a) => {
    state.moldOnly = a.dataset.v === '1';
    openModal(filterModal());
    render();
  },
  fsort: (a) => {
    state.sort = a.dataset.v;
    openModal(filterModal());
    render();
  },
  fclear: () => {
    state.picks = [];
    state.gen = 'All';
    state.col = 'All';
    state.type = 'All';
    state.moldOnly = false;
    state.sort = 'Featured';
    closeModal();
    render();
  },
});

Object.assign(actions, EXTRA_ACTIONS, {
  rstar: (b) => {
    state.rstar = +b.dataset.v;
    b.parentNode.querySelectorAll('button').forEach((x, i) => {
      x.classList.toggle('on', i < state.rstar);
      x.setAttribute('aria-checked', i + 1 === state.rstar);
    });
    const f = b.closest('.f');
    f && f.classList.remove('bad');
  },
  csubout: () => {
    state.sub = null;
    keepScrollPosition(render);
    showToast('Unsubscribed');
  },
});
