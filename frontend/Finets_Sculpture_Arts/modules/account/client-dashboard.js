const orderProgress = (p) =>
  Math.round(((p.phase + (p.phase === 3 ? (p.stage + 1) / STAGES.length : 0)) / PHASES.length) * 100);

const clientTodo = (p) => {
  if (p.quote && p.quote.st === 'pending') return 'Review and accept the quotation';
  if (p.concept === 'pending') return 'Review the 3D concept';
  return '';
};

function SummaryCard({ label, value, note, warn, iconName }) {
  return html`<div className=${'card kpi ' + (warn ? 'warn' : '')}>
    <small>${label}<span dangerouslySetInnerHTML=${{ __html: icon(iconName, 15) }} /></small>
    <b>${value}</b>
    <em>${note}</em>
  </div>`;
}

function OrderRow({ order }) {
  const todo = clientTodo(order);
  const progress = orderProgress(order);
  return html`<div className="dash-order">
    <div className="dash-order-head">
      <div>
        <b>${order.item}</b>
        <div className="muted small">${order.id} · ${order.size} · target ${order.due}</div>
      </div>
      <span className="pill a">${phaseLabel(order)}</span>
    </div>
    <div className="bar" role="progressbar" aria-valuenow=${progress} aria-valuemin="0" aria-valuemax="100">
      <i style=${{ width: progress + '%' }} />
    </div>
    <div className="dash-order-foot">
      <span className=${(todo ? 'gold' : 'muted') + ' small'}>${todo || 'Nothing needed from you right now'}</span>
      <button className=${'btn small ' + (todo ? 'primary' : '')} data-act="openorder" data-v=${order.id}>
        ${todo ? 'Take action' : 'View order'}
      </button>
    </div>
  </div>`;
}

function UpdateRow({ note }) {
  return html`<div className="n">
    <div className="icon-badge a" dangerouslySetInnerHTML=${{ __html: icon('bell', 14) }} />
    <div>
      <b>${note[0]}</b>
      <span>${note[1]}</span>
    </div>
  </div>`;
}

function ClientDashboard() {
  const orders = PROJECTS.filter((p) => p.cu === state.user.u);
  const waiting = orders.filter((p) => clientTodo(p));
  const saved = [...state.saved].map((id) => STATUES.find((c) => c.id === id)).filter(Boolean);
  const savedCards = saved.slice(0, 4).map(statueCard).join('');

  return html`<div>
    <div className="page-title">
      <div>
        <h2>Welcome back, ${state.user.n}</h2>
        <p>Here is where your orders and saved statues stand.</p>
      </div>
      <div className="row">
        <button className="btn primary" data-act="go" data-r="client" data-v="inquiry">+ New custom inquiry</button>
        <button className="btn" data-act="gen" data-v="All" data-scroll="1">Browse the gallery</button>
      </div>
    </div>

    <div className="grid cols-4">
      <${SummaryCard} label="Active orders" value=${orders.length} note="In your account" iconName="doc" />
      <${SummaryCard}
        label="Needs your action"
        value=${waiting.length}
        note=${waiting.length ? 'Quotation or concept to review' : 'All caught up'}
        warn=${waiting.length > 0}
        iconName="alert"
      />
      <${SummaryCard} label="Saved statues" value=${saved.length} note="On your wishlist" iconName="heart" />
      <${SummaryCard} label="Updates" value=${NOTIFICATIONS.client.length} note="From the studio" iconName="bell" />
    </div>

    <div className="grid cols-2-1">
      <section className="card">
        <div className="card-header">
          <div>
            <h3>My orders</h3>
            <div className="subtitle">Progress from inquiry to delivery</div>
          </div>
          <button className="btn small" data-act="go" data-r="client" data-v="portal">All inquiries</button>
        </div>
        ${orders.length
          ? orders.map((p) => html`<${OrderRow} key=${p.id} order=${p} />`)
          : html`<p className="muted">No orders yet. Send a custom inquiry and it will show up here.</p>`}
      </section>
      <section className="card">
        <div className="card-header"><div><h3>Latest updates</h3></div></div>
        <div className="dash-updates">
          ${NOTIFICATIONS.client.map((n) => html`<${UpdateRow} key=${n[0]} note=${n} />`)}
        </div>
      </section>
    </div>

    <section className="card">
      <div className="card-header">
        <div><h3>Saved statues</h3></div>
        ${saved.length > 4 && html`<button className="btn small" data-act="saved">See all ${saved.length}</button>`}
      </div>
      ${saved.length
        ? html`<div className="grid cols-4" dangerouslySetInnerHTML=${{ __html: savedCards }} />`
        : html`<p className="muted">Tap the heart on a statue to keep it here for later.</p>`}
    </section>
  </div>`;
}

REACT_COMPONENTS.ClientDashboard = ClientDashboard;

function renderClientDashboard() {
  if (!state.user)
    return signInGate(
      'Sign in to see your dashboard',
      'Your orders, quotations and saved statues are all in one place once you are signed in.',
    );
  return '<div data-react="ClientDashboard"></div>';
}
