const viewColors = () =>
  isDark()
    ? { clay: 0x8e98aa, sanded: 0xcfd3da, wire: 0xd3a35a, rim: 0x88aaff, grid1: 0x445066, grid2: 0x2a3447 }
    : { clay: 0x9c8a6a, sanded: 0xd9cdb4, wire: 0x8a5d08, rim: 0xffd9a0, grid1: 0xb9a57c, grid2: 0xd3c4a0 };

const viewerState = {
  raf: 0,
  ro: null,
};

function destroyViewer() {
  cancelAnimationFrame(viewerState.raf);
  if (viewerState.ro) {
    viewerState.ro.disconnect();
    viewerState.ro = null;
  }
  if (viewerState.r) {
    viewerState.r.dispose();
    viewerState.r = null;
  }
}

function parseOBJ(t) {
  const P = [],
    N = [],
    pos = [],
    nor = [];
  let hasN = true;
  const L = t.split(/\r?\n/);
  for (let li = 0; li < L.length; li++) {
    const l = L[li],
      c = l.charCodeAt(0);
    if (c === 118) {
      if (l[1] === ' ') {
        const a = l.trim().split(/\s+/);
        P.push(+a[1], +a[2], +a[3]);
      } else if (l[1] === 'n') {
        const a = l.trim().split(/\s+/);
        N.push(+a[1], +a[2], +a[3]);
      }
    } else if (c === 102 && (l[1] === ' ' || l[1] === '\t')) {
      const a = l.trim().split(/\s+/).slice(1);
      if (a.length < 3) continue;
      const nv = P.length / 3,
        nn = N.length / 3;
      const idx = a.map((s) => {
        const p = s.split('/');
        let vi = +p[0],
          ni = p.length > 2 && p[2] !== '' ? +p[2] : 0;
        vi = vi < 0 ? nv + vi : vi - 1;
        ni = ni ? (ni < 0 ? nn + ni : ni - 1) : -1;
        return [vi, ni];
      });
      for (let i = 1; i < idx.length - 1; i++)
        for (const k of [idx[0], idx[i], idx[i + 1]]) {
          const v = k[0] * 3;
          if (!(v >= 0 && v + 2 < P.length)) throw new Error('bad index');
          pos.push(P[v], P[v + 1], P[v + 2]);
          if (k[1] >= 0 && k[1] * 3 + 2 < N.length) nor.push(N[k[1] * 3], N[k[1] * 3 + 1], N[k[1] * 3 + 2]);
          else hasN = false;
        }
    }
  }
  if (!pos.length) throw new Error('no faces');
  for (let i = 0; i < pos.length; i++) if (!isFinite(pos[i])) throw new Error('bad number');
  return {
    pos: new Float32Array(pos),
    nor: hasN && nor.length === pos.length ? new Float32Array(nor) : null,
    faces: pos.length / 9,
  };
}

function parseSTL(buf) {
  const dv = new DataView(buf);
  let pos = [],
    nor = [];
  if (buf.byteLength >= 84 && 84 + dv.getUint32(80, true) * 50 === buf.byteLength) {
    const n = dv.getUint32(80, true);
    for (let i = 0; i < n; i++) {
      const o = 84 + i * 50,
        nx = dv.getFloat32(o, true),
        ny = dv.getFloat32(o + 4, true),
        nz = dv.getFloat32(o + 8, true);
      for (let k = 0; k < 3; k++) {
        const q = o + 12 + k * 12;
        pos.push(dv.getFloat32(q, true), dv.getFloat32(q + 4, true), dv.getFloat32(q + 8, true));
        nor.push(nx, ny, nz);
      }
    }
  } else {
    const t = new TextDecoder().decode(buf),
      re = /vertex\s+(\S+)\s+(\S+)\s+(\S+)/g;
    let m;
    while ((m = re.exec(t))) pos.push(+m[1], +m[2], +m[3]);
  }
  if (!pos.length || pos.length % 9) throw new Error('no faces');
  for (let i = 0; i < pos.length; i++) if (!isFinite(pos[i])) throw new Error('bad number');
  return {
    pos: new Float32Array(pos),
    nor: nor.length === pos.length ? new Float32Array(nor) : null,
    faces: pos.length / 9,
  };
}

async function readModelFile(f) {
  const ext = f.name.split('.').pop().toLowerCase();
  const m = ext === 'stl' ? parseSTL(await f.arrayBuffer()) : parseOBJ(await f.text());
  m.name = f.name;
  return m;
}

function figureFromMesh(m) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(m.pos, 3));
  if (m.nor) geo.setAttribute('normal', new THREE.BufferAttribute(m.nor, 3));
  else geo.computeVertexNormals();
  geo.computeBoundingBox();
  const bb = geo.boundingBox,
    sx = bb.max.x - bb.min.x,
    sy = bb.max.y - bb.min.y,
    sz = bb.max.z - bb.min.z,
    s = 4.6 / Math.max(sx, sy, sz, 1e-6);
  geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
  const mat = new THREE.MeshStandardMaterial({
      color: viewColors().clay,
      roughness: 0.55,
      metalness: 0.12,
      side: THREE.DoubleSide,
    }),
    me = new THREE.Mesh(geo, mat);
  me.scale.setScalar(s);
  const g = new THREE.Group();
  g.add(me);
  g.position.y = -1.84;
  return {
    g,
    mats: [mat],
    h: sy * s,
  };
}

function buildPlaceholderFigure(model) {
  const g = new THREE.Group(),
    mats = [];
  const add = (geo, x, y, z, rx = 0, ry = 0, rz = 0, sc) => {
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: viewColors().clay,
        roughness: 0.55,
        metalness: 0.12,
      }),
    );
    mats.push(m.material);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    if (sc) m.scale.set(...sc);
    g.add(m);
    return m;
  };
  const C = THREE.CylinderGeometry,
    Sp = THREE.SphereGeometry,
    B = THREE.BoxGeometry;
  add(new C(1.05, 1.15, 0.16, 48), 0, 0.08, 0);
  add(new C(0.18, 0.15, 1.5, 18), -0.27, 0.93, 0);
  add(new C(0.18, 0.15, 1.5, 18), 0.27, 0.93, 0);
  add(new B(0.5, 0.2, 0.7), -0.27, 0.2, 0.1);
  add(new B(0.5, 0.2, 0.7), 0.27, 0.2, 0.1);
  add(new C(0.46, 0.36, 1.15, 28), 0, 2.25, 0);
  add(new Sp(0.5, 24, 16), 0, 2.55, 0, 0, 0, 0, [1, 0.7, 0.7]);
  const sh = model === 'pilot' ? 0.34 : 0.2;
  add(new Sp(sh + 0.14, 20, 14), -0.56, 2.75, 0);
  add(new Sp(sh + 0.14, 20, 14), 0.56, 2.75, 0);
  add(new C(0.1, 0.09, 1.05, 14), -0.74, 2.2, 0.1, 0.2, 0, 0.18);
  add(new C(0.1, 0.09, 1.05, 14), 0.74, 2.2, 0.1, 0.2, 0, -0.18);
  add(new Sp(0.34, 24, 18), 0, 3.3, 0);
  if (model === 'hero') {
    add(new THREE.ConeGeometry(0.85, 2.3, 32, 1, true), 0, 1.9, -0.38, -0.14, 0, 0).material.side = THREE.DoubleSide;
    add(new C(0.12, 0.16, 0.2, 16), 0, 3.0, 0);
  }
  if (model === 'marshal') {
    add(new Sp(0.4, 24, 18), 0, 3.42, 0, 0, 0, 0, [1, 1.05, 1]);
    add(new B(0.1, 0.6, 0.1), 0, 3.95, 0);
  }
  if (model === 'ronin') {
    add(new THREE.ConeGeometry(0.75, 0.45, 32), 0, 3.65, 0);
    add(new C(0.03, 0.03, 2.2, 8), 0.95, 2.0, 0.3, 0, 0, 0.08);
    add(new B(0.06, 0.5, 0.16), 0.95, 0.95, 0.3);
  }
  if (model === 'knight') {
    add(new Sp(0.38, 20, 14), 0, 3.45, 0, 0, 0, 0, [1, 1.1, 1]);
    add(new THREE.ConeGeometry(0.08, 0.5, 8), -0.3, 3.8, 0, 0, 0, 0.5);
    add(new THREE.ConeGeometry(0.08, 0.5, 8), 0.3, 3.8, 0, 0, 0, -0.5);
    add(new C(0.55, 0.55, 0.08, 28), -1.0, 2.1, 0.25, Math.PI / 2, 0, 0);
  }
  if (model === 'pilot') {
    add(new B(0.5, 0.32, 0.5), 0, 3.55, 0);
    add(new B(0.28, 0.9, 0.28), -1.05, 2.2, 0);
    add(new B(0.28, 0.9, 0.28), 1.05, 2.2, 0);
  }
  g.position.y = -1.9;
  return {
    g,
    mats,
  };
}

function initViewer() {
  destroyViewer();
  const el = query('#vwr');
  if (!el) return;
  if (typeof THREE === 'undefined') {
    el.insertAdjacentHTML(
      'beforeend',
      '<p class="muted" style="padding:20px">3D viewer could not load. Check your connection and reload.</p>',
    );
    return;
  }
  try {
    let p = el.dataset.pid
      ? getProject(el.dataset.pid)
      : {
          model: el.dataset.model,
          mesh: (STATUES.find((x) => x.id === el.dataset.cid) || {}).mesh,
        };
    if (el.dataset.ver && p.meshes && p.meshes[el.dataset.ver])
      p = {
        ...p,
        mesh: p.meshes[el.dataset.ver],
      };
    const r = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.prepend(r.domElement);
    viewerState.r = r;
    const sc = new THREE.Scene(),
      cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    sc.add(new THREE.AmbientLight(0xffffff, 0.55));
    const dl = new THREE.DirectionalLight(0xfff1d8, 1.1);
    dl.position.set(4, 6, 5);
    sc.add(dl);
    const rl = new THREE.DirectionalLight(viewColors().rim, 0.5);
    rl.position.set(-5, 2, -4);
    sc.add(rl);
    const grid = new THREE.GridHelper(8, 16, viewColors().grid1, viewColors().grid2);
    grid.position.y = -1.84;
    sc.add(grid);
    const mf = p.mesh ? figureFromMesh(p.mesh) : null;
    const { g, mats } = mf || buildPlaceholderFigure(p.model);
    const bust = el.dataset.bust === '1';
    if (bust) {
      g.children.filter((m) => m.position.y < 1.6).forEach((m) => g.remove(m));
      const pm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.9, 0.5, 40),
        new THREE.MeshStandardMaterial({
          color: viewColors().clay,
          roughness: 0.55,
          metalness: 0.12,
        }),
      );
      pm.position.y = 1.45;
      g.add(pm);
      mats.push(pm.material);
      g.position.y = -2.7;
    }
    sc.add(g);
    const st = {
      az: 0.6,
      el: 0.18,
      d: bust ? 7.2 : 9.2,
      auto: !matchMedia('(prefers-reduced-motion:reduce)').matches,
    };
    const apply = () => {
      mats.forEach((m) => {
        m.wireframe = state.vmode === 'Wireframe';
        m.color.set(state.vmode === 'Wireframe' ? viewColors().wire : state.vmode === 'Sanded' ? viewColors().sanded : viewColors().clay);
        m.roughness = state.vmode === 'Sanded' ? 0.95 : 0.55;
      });
    };
    apply();
    viewerState.apply = apply;
    viewerState.st = st;
    const size = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      r.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };
    viewerState.ro = new ResizeObserver(size);
    viewerState.ro.observe(el);
    size();
    let dn = false,
      pn = false,
      lx = 0,
      ly = 0;
    const ptr = new Map();
    let pd = 0;
    const d0 = st.d,
      y0 = mf ? mf.h / 2 - 1.84 : bust ? 0.2 : 0.7;
    st.tx = 0;
    st.ty = 0;
    st.tz = 0;
    st.reset = () => {
      st.az = 0.6;
      st.el = 0.18;
      st.d = d0;
      st.tx = 0;
      st.ty = 0;
      st.tz = 0;
      st.auto = false;
    };
    el.style.touchAction = 'none';
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.vt')) return;
      ptr.set(e.pointerId, [e.clientX, e.clientY]);
      dn = true;
      pn = e.button === 2 || e.button === 1 || e.shiftKey;
      st.auto = false;
      lx = e.clientX;
      ly = e.clientY;
      if (ptr.size === 2) {
        const p = [...ptr.values()];
        pd = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
      }
      el.style.cursor = pn ? 'move' : 'grabbing';
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!dn) return;
      if (ptr.has(e.pointerId)) ptr.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptr.size === 2) {
        const p = [...ptr.values()],
          nd = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
        if (pd) st.d = Math.max(2, Math.min(40, (st.d * pd) / nd));
        pd = nd;
        return;
      }
      const dx = e.clientX - lx,
        dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      if (pn) {
        const k = st.d * 0.0022;
        st.tx -= dx * k * Math.cos(st.az);
        st.tz += dx * k * Math.sin(st.az);
        st.ty = Math.max(-6, Math.min(6, st.ty + dy * k));
      } else {
        st.az -= dx * 0.01;
        st.el = Math.max(-1.45, Math.min(1.45, st.el + dy * 0.006));
      }
    });
    const up = (e) => {
      ptr.delete(e.pointerId);
      pd = 0;
      if (!ptr.size) {
        dn = false;
        el.style.cursor = 'grab';
      }
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        st.d = Math.max(2, Math.min(40, st.d * (1 + e.deltaY * 0.0012)));
      },
      {
        passive: false,
      },
    );
    el.addEventListener('dblclick', (e) => {
      if (!e.target.closest('.vt')) st.reset();
    });
    (function loop() {
      viewerState.raf = requestAnimationFrame(loop);
      if (st.auto) st.az += 0.006;
      cam.position.set(
        st.tx + Math.sin(st.az) * Math.cos(st.el) * st.d,
        y0 + st.ty + Math.sin(st.el) * st.d,
        st.tz + Math.cos(st.az) * Math.cos(st.el) * st.d,
      );
      cam.lookAt(st.tx, y0 + st.ty, st.tz);
      r.render(sc, cam);
    })();
  } catch (e) {
    el.insertAdjacentHTML(
      'beforeend',
      '<p class="muted" style="padding:20px">3D preview is not supported on this device.</p>',
    );
  }
}

function viewedVersion(p) {
  return state.vv && state.vv.pid === p.id ? state.vv.ver : p.ver;
}

function viewerHtml(p) {
  const vv = viewedVersion(p),
    m = (p.meshes && p.meshes[vv]) || (p.meshes ? null : p.mesh);
  return `<div class="vwr" id="vwr" data-pid="${p.id}" data-ver="${vv}"><span class="vl">${escapeHtml(p.item)} · ${vv}${vv === p.ver ? ' (latest)' : ' (older)'}${m ? ' · ' + escapeHtml(m.name) + ' · ' + m.faces.toLocaleString() + ' faces' : ''} · drag to rotate · right-drag to pan · scroll to zoom</span>
  <div class="vt">
    <div class="seg" role="group" aria-label="View mode">
      ${['Solid', 'Wireframe', 'Sanded'].map((m) => `<button data-act="vmode" data-v="${m}" aria-pressed="${state.vmode === m}">${m}</button>`).join('')}
    </div>
    <div class="seg">
      <button data-act="vreset" aria-label="Reset view">Reset</button><button data-act="zoom" data-v="-1" aria-label="Zoom in">${icon('zoomin', 15)}</button><button data-act="zoom" data-v="1" aria-label="Zoom out">${icon('zoomout', 15)}</button>
    </div>
  </div>
  </div>`;
}
