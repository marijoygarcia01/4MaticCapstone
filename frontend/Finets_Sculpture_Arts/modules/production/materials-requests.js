const canRestock = () => state.role === 'owner' && state.who === 'Owner';

const pendingRequestCount = () => state.mreq.filter((r) => r.st === 'Pending').length;

const REQUEST_STATUS_COLOR = {
  Pending: 'a',
  Ordered: 'b',
  Received: 'g',
  Declined: 'r',
  Cancelled: '',
};

function requestsCard() {
  const own = canRestock(),
    me = currentStaffId();
  const act = (r) =>
    own
      ? r.st === 'Pending'
        ? `<div class="row" style="flex-wrap:nowrap">
          <button class="btn small primary" data-act="reqok" data-v="${r.id}">Approve &amp; order</button><button class="btn small danger" data-act="reqno" data-v="${r.id}">Decline</button>
        </div>`
        : r.st === 'Ordered'
          ? `<button class="btn small" data-act="reqrecv" data-v="${r.id}">${icon('check', 14)}Mark received</button>`
          : ''
      : r.st === 'Pending' && r.mine === me
        ? `<button class="btn small danger" data-act="reqcancel" data-v="${r.id}">Cancel</button>`
        : '';
  return `<div class="card flush">
    <div class="card-header" style="padding:18px 18px 0">
      <div>
        <h3>Material requests ${pendingRequestCount() ? pill(pendingRequestCount() + ' waiting', 'a') : ''}</h3>
        <div class="subtitle">
          ${own ? 'The manager and workers ask, you decide. Approving marks the request as ordered, and stock is added when you mark it received.' : 'Only the Owner adds stock. Send a request and the Owner approves and orders it.'}
        </div>
      </div>
    </div>
    ${tableHtml(
    ['Request', 'Material', 'Needed', 'For', 'From', 'Status', ''],
    state.mreq.map((r) => ({
      c: [
        `<b>${r.id}</b><br><small class="muted">${r.at}</small>`,
        r.m,
        `<b>${r.q} ${r.u}</b>${r.urg ? ' ' + pill('Urgent', 'r') : ''}`,
        r.pid,
        escapeHtml(r.by) + (r.note ? `<br><small class="muted">${escapeHtml(r.note)}</small>` : ''),
        pill(r.st, REQUEST_STATUS_COLOR[r.st]),
        act(r),
      ],
    })),
    {
      per: 5,
    },
  )}
  </div>`;
}

function renderStockAndRequests(role) {
  const owner = canRestock();
  const isWorker = role === 'worker';
  const restockButton = isWorker
    ? `<button class="btn primary" data-act="reqmat">${icon('box', 15)}Request materials</button>`
    : `<button class="btn${owner ? '' : ' primary'}" data-act="${owner ? 'restock' : 'reqmat'}">${icon(owner ? 'plus' : 'box', 15)}${owner ? 'Log restock' : 'Request materials'}</button>`;
  const restockNowButton = owner
    ? '<button class="btn small" data-act="restock">Restock now</button>'
    : '<button class="btn small" data-act="reqmat">Request now</button>';

  return renderMaterials({
    title: isWorker ? 'Stock &amp; requests' : undefined,
    subtitle: isWorker ? 'See what is in stock and ask the Owner for more when something runs low.' : undefined,
    restockButton,
    restockNowButton,
    logUsageClass: isWorker ? 'btn' : 'btn primary',
    requestsHtml: requestsCard(),
  });
}

const requestMaterialModal = () =>
  `<h3>Request materials</h3>
  <div class="subtitle">
    This goes to the Owner, who approves and orders it. Stock is added once it arrives.
  </div>
  <form class="form" data-form="mreq" novalidate>
    ${field(
    'rqm',
    'Material',
    selectHtml('rqm', MATERIALS.map((m) => m.n).concat(['Other (describe below)'])),
    {
      req: 1,
    },
  )}${field('rqq', 'Amount needed', inputHtml('rqq', 'number', 'e.g. 60'), {
    req: 1,
  })}${field('rqp', 'For', selectHtml('rqp', ['General stock'].concat(productionProjects().map((p) => p.id))))}${field('rqu', 'How soon', selectHtml('rqu', ['Normal', 'Urgent: work is blocked']))}${field(
    'rqn',
    'Note (optional)',
    `<textarea id="rqn" name="rqn" placeholder="Why it is needed, brand or size"></textarea>`,
    {
      w: 1,
    },
  )}
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Send to Owner</button>
    </div>
  </form>`;

const stockCard = () =>
  `<div class="card">
    <div class="card-header" style="margin-bottom:8px">
      <div>
        <h3>Stock at a glance</h3>
        <div class="subtitle">
          Available = on hand minus reserved
        </div>
      </div>
      <button class="btn small primary" data-act="reqmat">${icon('box', 14)}Request</button>
    </div>
    ${MATERIALS.map((m) => `<div class="row" style="justify-content:space-between;font-size:13px;margin-bottom:6px">
      <span>${m.n}</span><b class="${isLowStock(m) ? 'red' : ''}">${freeStock(m)} ${m.u} free ${isLowStock(m) ? pill('Low', 'r') : ''}</b>
    </div>`).join('')}
  </div>`;

function renderWorkerStock() {
  return renderLogMaterial(stockCard());
}

Object.assign(actions, {
  reqmat: () => openModal(requestMaterialModal()),
  reqok: (a) => {
    const r = state.mreq.find((x) => x.id === a.dataset.v);
    r.st = 'Ordered';
    NOTIFICATIONS.worker.unshift([`Request ordered · ${r.m} ${r.q} ${r.u}`, 'Approved by the Owner · just now']);
    keepScrollPosition(render);
    showToast(`${r.id} approved and marked as ordered`);
  },
  reqno: (a) => {
    const r = state.mreq.find((x) => x.id === a.dataset.v);
    r.st = 'Declined';
    NOTIFICATIONS.worker.unshift([
      `Request declined · ${r.m} ${r.q} ${r.u}`,
      'Ask the Owner in the team chat · just now',
    ]);
    keepScrollPosition(render);
    showToast(`${r.id} declined`);
  },
  reqrecv: (a) => {
    const r = state.mreq.find((x) => x.id === a.dataset.v),
      m = MATERIALS.find((x) => x.n === r.m);
    r.st = 'Received';
    if (m) m.on += r.q;
    keepScrollPosition(render);
    showToast(m ? `${r.q} ${r.u} of ${r.m} added to stock` : `${r.id} marked received`);
  },
  reqcancel: (a) => {
    const r = state.mreq.find((x) => x.id === a.dataset.v);
    r.st = 'Cancelled';
    keepScrollPosition(render);
    showToast(`${r.id} cancelled`);
  },
});

const _rs = actions.restock;

actions.restock = (a) => (canRestock() ? _rs(a) : openModal(requestMaterialModal()));

Object.assign(formHandlers, {
  mreq: (f) => {
    const q = +fieldValue(f, 'rqq');
    if (!(q > 0)) {
      setFieldError(f, 'rqq', 'Enter an amount above zero.');
      return;
    }
    const mt = fieldValue(f, 'rqm'),
      m = MATERIALS.find((x) => x.n === mt);
    const by = state.role === 'worker' ? 'M. Santos · W-07' : state.who;
    const r = {
      id: 'REQ-' + String(++state.rn).padStart(3, '0'),
      m: mt.startsWith('Other') ? 'Other' : mt,
      q,
      u: m ? m.u : 'units',
      pid: fieldValue(f, 'rqp'),
      by,
      mine: currentStaffId(),
      st: 'Pending',
      urg: /^Urgent/.test(fieldValue(f, 'rqu')),
      note: fieldValue(f, 'rqn'),
      at: 'Oct 8',
    };
    state.mreq.unshift(r);
    NOTIFICATIONS.owner.unshift([
      `Material request · ${r.m} ${r.q} ${r.u}`,
      `${by} · ${r.pid}${r.urg ? ' · urgent' : ''} · just now`,
    ]);
    closeModal();
    render();
    showToast('Request sent to the Owner');
  },
});
