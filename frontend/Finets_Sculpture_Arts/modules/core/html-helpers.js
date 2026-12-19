const getProject = (id) => PROJECTS.find((p) => p.id === id) || (state.bps || []).find((p) => p.id === id);

const pill = (t, c = '') => `<span class="pill ${c}">${t}</span>`;

const priorityColor = (p) => (p === 'High' ? 'r' : p === 'Medium' ? 'a' : 'g');

const phaseLabel = (p) => (p.phase === 3 ? `Production · ${STAGES[p.stage]}` : PHASES[p.phase]);

const freeStock = (m) => m.on - m.res,
  isLowStock = (m) => freeStock(m) < m.th;

const kpiCard = (l, v, s, cls = '', icn = 'doc') =>
  `<div class="card kpi ${cls}"><small>${l}${icon(icn, 15)}</small><b>${v}</b><em>${s}</em>
  </div>`;

const paginate = (k, arr, per) => {
  const o =
    state.pg[k] ||
    (state.pg[k] = {
      p: 1,
      n: arr.length,
    });
  if (o.n !== arr.length) {
    o.n = arr.length;
    o.p = 1;
  }
  const n = Math.max(1, Math.ceil(arr.length / per));
  o.p = Math.min(Math.max(1, o.p), n);
  return arr.slice((o.p - 1) * per, o.p * per);
};

const pagerHtml = (k, total, per, sc) => {
  const n = Math.ceil(total / per);
  if (n <= 1) return '';
  const o = state.pg[k] || {
      p: 1,
    },
    p = o.p,
    items = [];
  for (let i = 1; i <= n; i++) if (i === 1 || i === n || Math.abs(i - p) <= 1) items.push(i);
  const out = [];
  items.forEach((i, j) => {
    if (j && i - items[j - 1] > 1) out.push('<span class="pgd">…</span>');
    out.push(
      i === p
        ? `<button class="pgn cur" aria-current="page" aria-label="Page ${i}, current">${i}</button>`
        : `<button class="pgn" data-act="pg" data-k="${k}" data-p="${i}" ${sc ? `data-sc="${sc}"` : ''} aria-label="Go to page ${i}">${i}</button>`,
    );
  });
  const a = (d, l, t) =>
    `<button class="pgn arr" ${d ? 'disabled' : `data-act="pg" data-k="${k}" data-p="${t}" ${sc ? `data-sc="${sc}"` : ''}`} aria-label="${l}">${l === 'Previous page' ? '‹' : '›'}</button>`;
  return `<nav class="pager" aria-label="Pagination">
    ${a(p <= 1, 'Previous page', p - 1)}${out.join('')}${a(p >= n, 'Next page', p + 1)}<span class="pgi">${(p - 1) * per + 1}–${Math.min(total, p * per)} of ${total}</span>
  </nav>`;
};

const tableHtml = (heads, rows, opt = {}) => {
  const k = 't:' + heads.join('|'),
    per = opt.per || 8;
  rows = paginate(k, rows, per);
  return `<div class="tw">
    <table class="t">
      <thead>
        <tr>
          ${heads.map((h, i) => `<th class="${opt.n && opt.n.includes(i) ? 'n' : ''}">${h}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${rows.map((r) => `<tr ${r.attr || ''} class="${r.cls || ''}">${r.c.map((c, i) => `<td data-l="${escapeHtml(heads[i])}" class="${i === 0 ? 'first' : ''} ${opt.n && opt.n.includes(i) ? 'n' : ''}">${c}</td>`).join('')}
      </tr>`).join('')}
      </tbody>
    </table>
  </div>
  ${pagerHtml(k, state.pg[k].n, per)}`;
};

const field = (id, label, inner, o = {}) =>
  `<div class="f ${o.w ? 'w' : ''}" data-f="${id}"><label for="${id}">${label}${o.req ? ' <b>*</b>' : ''}</label>${inner}
  <div class="err">
    ${icon('alert', 13)}<span></span>
  </div>
  ${o.hint ? `<span class="hint">${o.hint}</span>` : ''}
  </div>`;

const FIELD_NAMES = {
  ue: 'email',
  up: 'password',
  un: 'full_name',
  up2: 'confirm_password',
  uu: 'username',
  uph: 'phone',
  uco: 'country',
};

const inputHtml = (id, type = 'text', ph = '', v = '') =>
  `<input id="${id}" name="${FIELD_NAMES[id] || id}" type="${type}" placeholder="${ph}" value="${escapeHtml(v)}" autocomplete="off">`;

const selectHtml = (id, opts, v = '') =>
  `<select id="${id}" name="${FIELD_NAMES[id] || id}">${opts.map((o) => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select>`;

const phaseBarHtml = (p) =>
  `<div class="phases">
    ${PHASES.map((n, i) => `<div class="ph1 ${i < p.phase ? 'done' : i === p.phase ? 'cur' : ''}"><i>${i < p.phase ? icon('check', 13) : i + 1}</i><em>${n}</em>
  </div>`).join('')}
  </div>`;

function barChart(vals, labels, o = {}) {
  const W = 560,
    H = 210,
    L = 44,
    B = 28,
    T = 12,
    max = o.max || Math.ceil(Math.max(...vals) * 1.15 * 2) / 2,
    n = vals.length,
    bw = (W - L - 10) / n;
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(o.label || 'Bar chart')}" style="width:100%;height:auto">`;
  for (let i = 0; i <= 4; i++) {
    const y = T + (H - T - B) * (1 - i / 4);
    s += `<line class="gl" x1="${L}" x2="${W - 6}" y1="${y}" y2="${y}"/><text x="${L - 8}" y="${y + 4}" text-anchor="end">${((max * i) / 4).toFixed(o.dec ?? 1)}${o.unit || ''}</text>`;
  }
  vals.forEach((v, i) => {
    const h = ((H - T - B) * v) / max,
      x = L + i * bw + bw * 0.2,
      y = H - B - h;
    s += `<rect x="${x}" y="${y}" width="${bw * 0.6}" height="${h}" rx="4" fill="${o.hot && o.hot(v, i) ? 'var(--red)' : 'var(--gold)'}"/><text x="${x + bw * 0.3}" y="${y - 5}" text-anchor="middle" style="fill:var(--text)">${v.toFixed(o.dec ?? 1)}</text><text x="${x + bw * 0.3}" y="${H - 9}" text-anchor="middle">${labels[i]}</text>`;
  });
  return s + '</svg>';
}

const initials = (n) =>
  (n || '?')
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
