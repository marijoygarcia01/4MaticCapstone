const formHandlers = {
  cpost: (f) => {
    let ok = true;
    if (!state.rstar) {
      setFieldError(f, 'cr', 'Choose a star rating.');
      ok = false;
    }
    const t = fieldValue(f, 'ct');
    if (!t) {
      setFieldError(f, 'ct', 'Write a short comment.');
      ok = false;
    }
    if (ok) {
      const id = f.dataset.cid;
      (state.cm[id] = state.cm[id] || []).push({
        id: ++state.cmid,
        u: state.user.u,
        r: state.rstar,
        t,
        replies: [],
      });
      state.rstar = 0;
      keepScrollPosition(render);
      showToast('Posted · thank you for your feedback');
    }
  },
  chatedit: (f) => {
    const m = state.msgs[f.dataset.pid][+f.dataset.i];
    const text = fieldValue(f, 'chatedit');
    if (!text && !(m[3] || []).length) return showToast('A message cannot be empty. Delete it instead.');
    if (text !== m[1]) {
      if (!m[4]) m[5] = m[1];
      m[1] = text;
      m[4] = true;
    }
    state.chatEdit = null;
    keepScrollPosition(render);
    showToast('Message updated');
  },
  chat: (f) => {
    const t = fieldValue(f, 'chatin');
    if (!t && !state.chatDraft.length) return;
    const p = getProject(state.pid);
    (state.msgs[p.id] = state.msgs[p.id] || []).push([state.role === 'owner' ? 'o' : 'c', t, 'Just now', state.chatDraft]);
    state.chatDraft = [];
    keepScrollPosition(render);
    const c = query('#chat');
    c && (c.scrollTop = c.scrollHeight);
    const i = query('#chatin');
    i && i.focus();
  },
  quote: (f) => {
    const p = getProject(f.dataset.pid),
      m = +fieldValue(f, 'qm'),
      l = +fieldValue(f, 'ql'),
      pc = +fieldValue(f, 'qp');
    let ok = true;
    if (!(m > 0)) {
      setFieldError(
        f,
        'qm',
        'Enter a positive number. A quotation cannot be generated when material cost is zero or blank.',
      );
      ok = false;
    }
    if (!(l > 0)) {
      setFieldError(
        f,
        'ql',
        'Enter a positive number. A quotation cannot be generated when labor cost is zero or blank.',
      );
      ok = false;
    }
    if (!(pc >= 0)) {
      setFieldError(f, 'qp', 'Enter a markup of 0 or more.');
      ok = false;
    }
    if (!ok) return;
    p.quote = {
      mat: m,
      lab: l,
      pct: pc,
      st: 'pending',
    };
    p.phase = Math.max(p.phase, 2);
    keepScrollPosition(render);
    showToast('Quotation issued · client alerted');
  },
  inquiry: (f) => {
    let ok = true;
    const R = [
      ['nm', 'Enter your full name.'],
      ['ph', 'Enter a contact number.'],
      ['ad', 'Enter your full delivery address.'],
      ['ch', 'Enter the character name.'],
      ['cp', 'Enter the company the character comes from.'],
      ['fr', 'Enter the series, game or movie.'],
      ['sz', 'Enter the statue height in cm.'],
      ['dl', 'Choose a preferred completion date.'],
      ['po', 'Describe the pose and details.'],
    ];
    R.forEach(([id, m]) => {
      if (!fieldValue(f, id)) {
        setFieldError(f, id, m);
        ok = false;
      }
    });
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fieldValue(f, 'em'))) {
      setFieldError(f, 'em', 'Enter a valid email address.');
      ok = false;
    }
    [
      ['co', 'Select a shipping country.'],
      ['ge', 'Select a source or genre.'],
      ['bd', 'Select a budget range.'],
    ].forEach(([id, m]) => {
      if (isUnselected(fieldValue(f, id))) {
        setFieldError(f, id, m);
        ok = false;
      }
    });
    {
      const h = +fieldValue(f, 'sz');
      if (h && h < MIN_HEIGHT_CM) {
        setFieldError(f, 'sz', `The studio does not accept sculptures under 3 feet (${MIN_HEIGHT_CM} cm).`);
        ok = false;
      }
      [
        ['nd', 'Enter how many designs you want (at least 1).'],
        ['qt', 'Enter how many pieces of each design you want (at least 1).'],
      ].forEach(([id, m]) => {
        if (!(+fieldValue(f, id) >= 1)) {
          setFieldError(f, id, m);
          ok = false;
        }
      });
    }
    const fi = query('#fi');
    if (
      fi &&
      [...fi.files].some(
        (x) => !['jpg', 'jpeg', 'png'].includes(x.name.split('.').pop().toLowerCase()) || x.size > 10485760,
      )
    ) {
      setFieldError(f, 'fi', 'Only .jpg or .png files up to 10 MB are allowed.');
      ok = false;
    }
    if (!(fi && fi.files.length) && !state.refs.size) {
      setFieldError(f, 'fi', 'Add an image of the character or sculpture, or pick a pose from the gallery below.');
      ok = false;
    }
    if (!ok) {
      const b = f.querySelector('.f.bad');
      b &&
        b.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      return;
    }
    const nid = 'PRJ-' + String(Math.max(...PROJECTS.map((p) => +p.id.slice(4) || 0)) + 1).padStart(3, '0');
    PROJECTS.push({
      id: nid,
      client: state.user.n,
      cu: state.user.u,
      country: fieldValue(f, 'co'),
      item: fieldValue(f, 'ch'),
      genre: fieldValue(f, 'ge'),
      size: fieldValue(f, 'sz') + ' cm · 1:1',
      company: fieldValue(f, 'cp'),
      series: fieldValue(f, 'fr'),
      designs: +fieldValue(f, 'nd'),
      pieces: +fieldValue(f, 'nd') * +fieldValue(f, 'qt'),
      paint: fieldValue(f, 'pf'),
      negotiable: f.querySelector('#ng').checked,
      k: 'sword',
      phase: 0,
      stage: -1,
      pri: 'Medium',
      due: fieldValue(f, 'dl'),
      delay: '',
      mold: '—',
      ver: '—',
      concept: 'none',
      quote: null,
      photos: 0,
      model: 'ronin',
    });
    {
      const cr = CUSTOMERS.find((x) => x.em === state.user.e);
      if (cr) {
        cr.cm++;
        cr.last = 'Today';
        if (cr.st === 'New') cr.st = 'Active';
      }
    }
    state.doneInq = nid;
    state.pid = nid;
    state.refs.clear();
    render();
    window.scrollTo(0, 0);
  },
  account: (f) => {
    let ok = true;
    if (!fieldValue(f, 'an')) {
      setFieldError(f, 'an', 'Enter your name.');
      ok = false;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fieldValue(f, 'ae'))) {
      setFieldError(f, 'ae', 'Enter a valid email address.');
      ok = false;
    }
    if (!fieldValue(f, 'ap')) {
      setFieldError(f, 'ap', 'Enter a contact number.');
      ok = false;
    }
    if (!ok) return;
    const u = state.user,
      old = u.n;
    const cr = CUSTOMERS.find((x) => x.em === u.e);
    u.n = fieldValue(f, 'an');
    u.e = fieldValue(f, 'ae');
    u.ph = fieldValue(f, 'ap');
    u.co = fieldValue(f, 'ac');
    if (cr) {
      cr.n = u.n;
      cr.em = u.e;
      cr.co = u.co;
      cr.ph = u.ph;
    }
    PROJECTS.forEach((p) => {
      if (p.cu === u.u) p.client = u.n;
    });
    if (state.sel === old) state.sel = u.n;
    keepScrollPosition(render);
    showToast('Account details saved');
  },
  auth: (f) => {
    let ok = true;
    const su = state.aud === 'signup',
      em = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    const ue = fieldValue(f, 'ue').trim(),
      up = fieldValue(f, 'up');
    if (!su) {
      if (!ue) {
        setFieldError(f, 'ue', 'Enter your email.');
        ok = false;
      }
      if (!up) {
        setFieldError(f, 'up', 'Enter your password.');
        ok = false;
      }
      if (!ok) return;
      const a = state.accts.find(
        (x) => x.u.toLowerCase() === ue.toLowerCase() || x.e.toLowerCase() === ue.toLowerCase(),
      );
      if (!a || a.pw !== up) {
        setFieldError(f, 'up', 'Incorrect email or password.');
        return;
      }
      const RN2 = {
        client: 'Client',
        worker: 'Warehouse worker',
        owner: 'Owner',
      };
      if (a.role !== (state.arole || 'client')) {
        setFieldError(
          f,
          'ue',
          'This is a ' + RN2[a.role].toLowerCase() + ' account. Choose “' + RN2[a.role] + '” above to sign in.',
        );
        return;
      }
      state.user = a;
      state.authMsg = '';
      const nx = state.next;
      state.next = null;
      if (a.role !== 'client') {
        navigateTo(a.role, DEFAULT_VIEW[a.role]);
      } else navigateTo('client', nx && nx !== 'auth' ? nx : 'mydash');
      showToast('Welcome back, ' + a.n.split(' ')[0]);
      return;
    }
    const nm = fieldValue(f, 'un').trim(),
      uu = fieldValue(f, 'uu').trim();
    if (!nm) {
      setFieldError(f, 'un', 'Please enter your name.');
      ok = false;
    }
    if (!/^[A-Za-z0-9_.]{3,20}$/.test(uu)) {
      setFieldError(f, 'uu', 'Use 3 to 20 letters, numbers, dots or underscores.');
      ok = false;
    } else if (state.accts.some((x) => x.u.toLowerCase() === uu.toLowerCase())) {
      setFieldError(f, 'uu', 'That username is taken. Choose another.');
      ok = false;
    }
    if (!em.test(ue)) {
      setFieldError(f, 'ue', 'Please enter a valid email.');
      ok = false;
    } else if (state.accts.some((x) => x.e.toLowerCase() === ue.toLowerCase())) {
      setFieldError(f, 'ue', 'Email is already registered.');
      ok = false;
    }
    if (!fieldValue(f, 'uph')) {
      setFieldError(f, 'uph', 'Enter a contact number.');
      ok = false;
    }
    const wk = state.arole === 'worker';
    if (!wk && isUnselected(fieldValue(f, 'uco'))) {
      setFieldError(f, 'uco', 'Select your country.');
      ok = false;
    }
    if (wk && fieldValue(f, 'ucode').toUpperCase() !== 'FINETS-STAFF') {
      setFieldError(f, 'ucode', 'Invalid staff access code. Ask the Owner for the code.');
      ok = false;
    }
    if (up.length < 8) {
      setFieldError(f, 'up', 'Password must be at least 8 characters.');
      ok = false;
    }
    if (fieldValue(f, 'up2') !== up) {
      setFieldError(f, 'up2', 'Passwords do not match.');
      ok = false;
    }
    if (!query('#uc').checked) {
      setFieldError(f, 'uc', 'Please accept the data privacy consent to continue.');
      ok = false;
    }
    if (!(fi && fi.files.length) && !state.refs.size) {
      setFieldError(f, 'fi', 'Add an image of the character or sculpture, or pick a pose from the gallery below.');
      ok = false;
    }
    if (!ok) {
      const b = f.querySelector('.f.bad');
      b &&
        b.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      return;
    }
    if (wk) {
      const a = {
        u: uu,
        e: ue,
        pw: up,
        n: nm,
        ph: fieldValue(f, 'uph'),
        co: 'Philippines',
        role: 'worker',
      };
      state.accts.push(a);
      state.aud = 'login';
      state.authMsg = 'Registration successful. Please log in.';
      render();
      return;
    }
    const nl = query('#un2') && query('#un2').checked ? 1 : 0,
      co = fieldValue(f, 'uco');
    const a = {
      u: uu,
      e: ue,
      pw: up,
      n: nm,
      ph: fieldValue(f, 'uph'),
      co,
      role: 'client',
      nl,
    };
    state.accts.push(a);
    CUSTOMERS.unshift({
      n: nm,
      co,
      em: ue,
      ph: a.ph,
      u: uu,
      cm: 0,
      sp: 0,
      last: '—',
      st: 'New',
      nl,
      since: 'Oct 2026',
    });
    state.aud = 'login';
    state.authMsg = 'Registration successful. Please log in.';
    render();
  },
  upload: async (f) => {
    const fi = query('#upf');
    if (!fi || !fi.files.length) {
      setFieldError(f, 'upf', 'Choose a .obj or .stl file to upload.');
      return;
    }
    const x = fi.files[0],
      ext = x.name.split('.').pop().toLowerCase();
    if (!['obj', 'stl'].includes(ext) || x.size > 104857600) {
      setFieldError(f, 'upf', 'Invalid file format. Please upload a valid .OBJ or .STL 3D model file (max 100 MB).');
      return;
    }
    let m;
    try {
      m = await readModelFile(x);
    } catch (_) {
      setFieldError(
        f,
        'upf',
        'This file could not be read as a 3D model. Export it from Blender as Wavefront (.obj) and try again.',
      );
      return;
    }
    const p = getProject(f.dataset.pid);
    if (!p) return;
    p.mesh = m;
    p.ver = p.ver === '—' ? 'v1.0' : 'v1.' + (+p.ver.slice(3) + 1);
    (p.meshes = p.meshes || {})[p.ver] = m;
    (p.vd = p.vd || {})[p.ver] = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    state.vv = null;
    if (!p.bp) {
      p.concept = 'pending';
      p.phase = Math.max(p.phase, 1);
    }
    closeModal();
    state.pid = p.id;
    state.tab = 'concept';
    render();
    showToast(p.bp ? `${p.ver} uploaded` : `${p.ver} uploaded · client alerted`);
  },
  addbp: async (f) => {
    let ok = true;
    const n = fieldValue(f, 'bn').trim();
    if (!n) {
      setFieldError(f, 'bn', 'Enter a name for this concept.');
      ok = false;
    }
    const fi = query('#upf');
    if (!fi || !fi.files.length) {
      setFieldError(f, 'upf', 'Choose a .obj or .stl file to upload.');
      ok = false;
    }
    if (!ok) return;
    const x = fi.files[0],
      ext = x.name.split('.').pop().toLowerCase();
    if (!['obj', 'stl'].includes(ext) || x.size > 104857600) {
      setFieldError(f, 'upf', 'Invalid file format. Please upload a valid .OBJ or .STL 3D model file (max 100 MB).');
      return;
    }
    let m;
    try {
      m = await readModelFile(x);
    } catch (_) {
      setFieldError(
        f,
        'upf',
        'This file could not be read as a 3D model. Export it from Blender as Wavefront (.obj) and try again.',
      );
      return;
    }
    const id = 'BP-' + String(state.bps.length + 1).padStart(3, '0');
    state.bps.push({
      id,
      bp: true,
      client: 'Studio concept',
      country: '—',
      item: n,
      genre: '—',
      size: '—',
      k: 'knight',
      phase: 1,
      stage: -1,
      pri: 'Low',
      due: '—',
      delay: '',
      mold: '—',
      ver: 'v1.0',
      concept: 'draft',
      quote: null,
      photos: 0,
      model: 'knight',
      mesh: m,
      meshes: {
        'v1.0': m,
      },
      vd: {
        'v1.0': new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      },
    });
    closeModal();
    state.pid = id;
    state.tab = 'concept';
    render();
    showToast(n + ' added to 3D blueprints');
  },
  revise: (f) => {
    const t = fieldValue(f, 'rn');
    if (!t) {
      setFieldError(f, 'rn', 'Add a note so the owner knows what to change.');
      return;
    }
    const p = getProject(f.dataset.pid);
    (state.msgs[p.id] = state.msgs[p.id] || []).push(['c', 'Revision notes: ' + t, 'Just now']);
    closeModal();
    state.tab = 'messages';
    render();
    showToast('Revision notes sent to the owner');
  },
  reject: (f) => {
    const t = fieldValue(f, 'rj');
    if (!t) {
      setFieldError(f, 'rj', 'Add a reason so the owner can revise the quotation.');
      return;
    }
    const p = getProject(f.dataset.pid);
    p.quote.st = 'rejected';
    closeModal();
    render();
    showToast('Quotation under revision · owner alerted');
  },
  mat: (f) => {
    const e = +fieldValue(f, 'me'),
      a = +fieldValue(f, 'ma');
    let ok = true;
    if (!(e > 0)) {
      setFieldError(f, 'me', 'Enter a positive number.');
      ok = false;
    }
    if (!(a > 0)) {
      setFieldError(f, 'ma', 'Enter a positive number.');
      ok = false;
    }
    if (!RESIN_CHECKLIST.every((_, i) => f.querySelector('#mk' + i).checked)) {
      setFieldError(f, 'mk', 'Tick every checklist item before submitting.');
      ok = false;
    }
    if (!ok) return;
    const p = getProject(fieldValue(f, 'mp')),
      t = fieldValue(f, 'mt'),
      m = MATERIALS.find((x) => x.n === t);
    const hi = a > e * 1.15;
    if (t === 'Resin') {
      p.rEst += e;
      p.rAct += a;
    } else {
      p.fEst += e;
      p.fAct += a;
    }
    m.on = Math.max(0, m.on - a);
    m.res = Math.max(0, m.res - a);
    (state.matlog = state.matlog || [
      ['PRJ-001', 'Resin 9 kg', 'Oct 7', 'Flagged'],
      ['PRJ-005', 'Emulsion mat 6 kg', 'Oct 6', ''],
      ['PRJ-003', 'Resin 4 kg', 'Oct 6', ''],
    ]).unshift([p.id, `${t} ${a} kg`, 'Today', hi ? 'Flagged' : '']);
    closeModal();
    render();
    showToast(
      hi
        ? 'High material consumption variance detected. Event flagged for Manager review.'
        : 'Usage logged · stock updated',
    );
  },
  qa: (f) => {
    const p = getProject(fieldValue(f, 'qp')),
      res = fieldValue(f, 'qr'),
      df = fieldValue(f, 'qdf'),
      n = fieldValue(f, 'qn');
    let ok = true;
    if (res === 'Failed' && df === 'None') {
      setFieldError(f, 'qdf', 'Choose the defect type for a failed inspection.');
      ok = false;
    }
    if (res === 'Failed' && !n) {
      setFieldError(f, 'qn', 'Describe the defect and the corrective action.');
      ok = false;
    }
    if (!ok) return;
    QA_LOG.unshift({
      id: 'QA-0' + (32 + QA_LOG.length - 4),
      pid: p.id,
      stage: fieldValue(f, 'qs'),
      res,
      def: df === 'None' ? '—' : df,
      note: n || 'No issues found',
      act: res === 'Failed' ? n : '—',
      by: 'W-07',
      date: 'Oct 8, 2026',
    });
    if (res === 'Failed') {
      state.rework.push({
        pid: p.id,
        t: `QA Rework Task · ${df.toLowerCase()} on ${p.id}`,
        pri: 'High',
      });
      p.phase = 4;
      p.delay = 'QA failed — rework required';
    }
    closeModal();
    render();
    showToast(res === 'Failed' ? 'Delivery locked · high-priority QA Rework Task created' : 'Inspection logged');
  },
  restock: (f) => {
    const q = +fieldValue(f, 'rq2');
    if (!(q > 0)) {
      setFieldError(f, 'rq2', 'Enter a positive quantity.');
      return;
    }
    const m = MATERIALS.find((x) => x.n === fieldValue(f, 'rm'));
    m.on += q;
    closeModal();
    render();
    showToast(`${m.n} stock updated · +${q} kg`);
  },
  mold: (f) => {
    const id = fieldValue(f, 'mi').toUpperCase(),
      nm = fieldValue(f, 'mc'),
      r = fieldValue(f, 'mr'),
      s = +fieldValue(f, 'ms');
    let ok = true;
    if (!id) {
      setFieldError(f, 'mi', 'Enter a Mold ID.');
      ok = false;
    } else if (MOLDS.find((m) => m.id === id)) {
      setFieldError(f, 'mi', `Duplicate Mold ID — ${id} is already registered to ${MOLDS.find((m) => m.id === id).n}.`);
      ok = false;
    }
    if (!nm) {
      setFieldError(f, 'mc', 'Enter the character name.');
      ok = false;
    }
    const o = MOLDS.find((m) => m.rack === r && m.sh === s);
    if (o) {
      setFieldError(f, 'ms', `Rack ${r} / Shelf ${s} already holds ${o.id}. Choose another shelf.`);
      ok = false;
    }
    if (!ok) return;
    const c = fieldValue(f, 'mo');
    MOLDS.push({
      id,
      n: nm,
      rack: r,
      sh: s,
      cond: c,
      av: c === 'Good' ? 'Available' : 'Unavailable',
      k: 'knight',
    });
    closeModal();
    render();
    showToast(id + ' registered in the mold library');
  },
  reserve: (f) => {
    const m = MOLDS.find((x) => x.id === f.dataset.v);
    m.av = 'Reserved · ' + fieldValue(f, 'rp');
    closeModal();
    render();
    showToast(m.id + ' reserved for ' + fieldValue(f, 'rp'));
  },
  delay: (f) => {
    const p = getProject(fieldValue(f, 'dp'));
    p.delay = fieldValue(f, 'dc') + (fieldValue(f, 'dn') ? ' — ' + fieldValue(f, 'dn') : '');
    closeModal();
    render();
    showToast('Delay logged · manager alerted');
  },
  news: (f) => {
    if (!fieldValue(f, 'ns')) {
      setFieldError(f, 'ns', 'Enter a subject.');
      return;
    }
    closeModal();
    showToast('Newsletter queued for opted-in clients only');
  },
  restock2: () => {},
  stage: (f) => {
    const p = getProject(f.dataset.pid),
      idx = STAGES.indexOf(fieldValue(f, 'sg'));
    let ok = true;
    if (p.phase === 4) {
      setFieldError(f, 'sg', 'This order is locked for QA rework. Re-inspection must pass first.');
      ok = false;
    } else if (idx > p.stage) {
      setFieldError(
        f,
        'sg',
        `Invalid stage sequence. Stage '${STAGES[p.stage]}' must be completed and QA cleared first.`,
      );
      ok = false;
    } else if (idx < p.stage) {
      setFieldError(f, 'sg', `Stage '${STAGES[idx]}' is already complete.`);
      ok = false;
    }
    const ph = query('#sp');
    if (ok && (!ph || !ph.files.length)) {
      setFieldError(f, 'sp', 'Mandatory field missing. Please upload at least one progress photo.');
      ok = false;
    }
    if (!ok) return;
    if (p.stage < 4) p.stage++;
    else p.phase = 4;
    p.photos++;
    state.wsel = null;
    render();
    showToast('Stage updated · client timeline refreshed');
  },
};
