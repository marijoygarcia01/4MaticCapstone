const activePaintPieces = () => PAINT_QUEUE.filter((x) => x.step !== 'Done');

const piecesInRotation = () => PAINT_QUEUE.filter((x) => ['Priming', 'Painting', 'Drying'].includes(x.step));

const paintPieceName = (x) => `${x.pid} · ${x.part}`;

const nextWaitingPiece = () => PAINT_QUEUE.find((x) => x.step === 'Waiting');

const PAINT_STEP_COLOR = { Waiting: '', Priming: 'b', Painting: 'a', Drying: 'p', Done: 'g' };

function paintCard(x, i) {
  const item = getProject(x.pid).item;
  return `<article class="card paint">
    <div class="tr">
      <span class="pq-no">${i + 1}</span><b>${x.pid}</b>
      <span class="muted">${item} · ${x.part}</span>
      <span style="margin-left:auto">${pill(x.step, PAINT_STEP_COLOR[x.step])}</span>
    </div>
    <div class="tr">
      ${pill(x.method === 'Hand' ? 'Hand-painted' : 'Spray-painted', 'b')}${pill(x.primer + ' primer', '')}<small class="muted">Arrived ${x.arrived}</small>
    </div>
    <p class="muted" style="font-size:12.5px">${icon('pen', 12)} ${x.note}</p>
    ${PAINT_NEXT_LABEL[x.step] ? `<button class="btn small ${x.step === 'Painting' ? '' : 'primary'}" data-act="paintnext" data-v="${PAINT_QUEUE.indexOf(x)}">${PAINT_NEXT_LABEL[x.step]}</button>` : ''}
  </article>`;
}

function renderPaintingQueue() {
  const live = activePaintPieces();
  const done = PAINT_QUEUE.filter((x) => x.step === 'Done');
  const drying = PAINT_QUEUE.filter((x) => x.step === 'Drying');
  const painting = PAINT_QUEUE.find((x) => x.step === 'Painting');
  const next = nextWaitingPiece();
  const paintMaterials = MATERIALS.filter((m) => m.cat === 'Painting' || m.n === 'Bubble wrap');
  return `<div class="wk">
    <div>
      <h2 style="font-size:23px">Painting queue</h2>
      <p class="muted">Pieces are painted in the order they arrive. Prime first, then paint, and start the next piece while one is drying.</p>
    </div>
    ${
      drying.length && next
        ? `<div class="banner info">
      <div class="banner-icon">${icon('clock', 17)}</div>
      <div><b>${paintPieceName(drying[0])} is drying</b><span class="t">Work on ${paintPieceName(next)} in the meantime so no time is wasted.</span></div>
    </div>`
        : ''
    }
    <div class="grid kpi-cols-3" style="gap:10px">
      ${[
        ['In rotation', `${piecesInRotation().length} / ${PAINT_ROTATION_LIMIT}`],
        ['Being painted', painting ? paintPieceName(painting) : 'None'],
        ['Waiting', live.filter((x) => x.step === 'Waiting').length],
      ]
        .map(
          (k) => `<div class="card kpi" style="padding:12px"><small>${k[0]}</small><b style="font-size:${String(k[1]).length > 8 ? 15 : 24}px">${k[1]}</b></div>`,
        )
        .join('')}
    </div>
    <div class="row" style="justify-content:space-between">
      <h3>Queue, first to arrive first</h3>
      <span class="muted" style="font-size:12px">Painted one at a time</span>
    </div>
    ${live.length ? live.map(paintCard).join('') : '<div class="card"><p class="muted">Nothing is waiting to be painted.</p></div>'}
    ${done.length ? `<div class="card"><h3 style="margin-bottom:6px">Painted</h3><div class="list">${done.map((x) => `<div><div class="item-text"><b>${paintPieceName(x)}</b><small>Ready for assembly and packing</small></div>${pill('Done', 'g')}</div>`).join('')}</div></div>` : ''}
    <div class="card">
      <h3 style="margin-bottom:6px">Painting materials</h3>
      <p class="muted" style="font-size:12.5px;margin-bottom:8px">Gray and white primer, acrylic paint that looks like car paint, spray paint, masking tape and bubble wrap.</p>
      ${paintMaterials
        .map(
          (m) => `<div class="row" style="justify-content:space-between;font-size:13px;margin-bottom:6px"><span>${m.n}</span><b class="${isLowStock(m) ? 'red' : ''}">${freeStock(m)} ${m.u} free ${isLowStock(m) ? pill('Low', 'r') : ''}</b></div>`,
        )
        .join('')}
    </div>
    ${rolesCard('Painting worker')}
  </div>`;
}

Object.assign(actions, {
  paintnext: (a) => {
    const x = PAINT_QUEUE[+a.dataset.v];
    const step = PAINT_STEPS.indexOf(x.step);
    const upNext = PAINT_STEPS[step + 1];
    if (x.step === 'Waiting') {
      const first = nextWaitingPiece();
      if (first !== x) return showToast(`Pieces are painted in the order they arrive. Start ${paintPieceName(first)} first.`);
      if (piecesInRotation().length >= PAINT_ROTATION_LIMIT)
        return showToast(`The painter already has ${PAINT_ROTATION_LIMIT} designs in rotation. Finish one first.`);
    }
    if (upNext === 'Painting') {
      const current = PAINT_QUEUE.find((y) => y.step === 'Painting');
      if (current) return showToast(`Sculptures are painted one at a time. Set ${paintPieceName(current)} to drying first.`);
    }
    x.step = upNext;
    if (upNext === 'Done') showToast(`${paintPieceName(x)} painted · ready for assembly`);
    else showToast(`${paintPieceName(x)} · ${upNext.toLowerCase()}`);
    keepScrollPosition(render);
  },
});
