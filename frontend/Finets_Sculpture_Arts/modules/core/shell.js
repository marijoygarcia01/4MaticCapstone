const isDark = () => document.documentElement.dataset.theme === 'dark';

function applySavedTheme() {
  try {
    if (localStorage.getItem('finets-theme') === 'dark') document.documentElement.dataset.theme = 'dark';
  } catch (e) {
  }
}

function setTheme(mode) {
  if (mode === 'dark') document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
  try {
    localStorage.setItem('finets-theme', mode);
  } catch (e) {
  }
}

const themeButton = () =>
  `<button class="themebtn" data-act="theme" aria-pressed="${isDark()}">${icon(isDark() ? 'sun' : 'moon', 16)}<span>${isDark() ? 'Light mode' : 'Dark mode'}</span></button>`;

const VIEWS = {
  team: renderTeamChat,
  home: () => renderHome() + collectorWall(),
  faq: renderFaq,
  terms: renderTerms,
  privacy: renderPrivacy,
  about: renderAbout,
  made: renderHowItsMade,
  statue: () => renderStatuePage(),
  inquiry: () => renderInquiry() + collectorWall(true),
  mydash: renderClientDashboard,
  portal: renderPortal,
  account: renderAccount,
  auth: renderAuth,
  dashboard: renderDashboard,
  portfolio: renderPortfolioManager,
  orders: renderOrders,
  blueprints: renderBlueprints,
  materials: () => renderStockAndRequests('owner'),
  molds: () => renderMolds('owner'),
  qa: () => renderQualityCheck('owner'),
  crm: renderCustomers,
  reports: renderReports,
  delays: () => renderProduction('owner'),
  archive: renderArchive,
  tasks: renderTasks,
  wmaterial: renderWorkerStock,
  wmolds: () => renderMolds('worker'),
  wqa: renderWorkerQA,
  profile: renderProfile,
  wstock: () => renderStockAndRequests('worker'),
  board: () => renderProduction('worker'),
  paint: renderPaintingQueue,
};

function sidebarNavHtml() {
  return NAV_ITEMS[state.role]
    .map(
      (n) =>
        `<a data-act="go" data-r="${state.role}" data-v="${n[0]}" ${state.view === n[0] ? 'aria-current="page"' : ''} tabindex="0" role="link">${icon(n[2], 17)}<span>${n[1]}</span>${n[0] === 'orders' ? '<span class="cnt">1</span>' : ''}${n[0] === 'materials' && canRestock() && pendingRequestCount() ? `<span class="cnt">${pendingRequestCount()}</span>` : ''}</a>`,
    )
    .join('');
}

function render() {
  destroyViewer();
  unmountReact();
  const r = state.role;
  if (
    !NAV_ITEMS[r].find((n) => n[0] === state.view) &&
    state.view !== 'auth' &&
    !['statue', 'faq', 'terms', 'privacy', 'about', 'made'].includes(state.view)
  )
    state.view = DEFAULT_VIEW[r];
  const target = pageFor(r, state.view);
  if (target !== currentPage() && !window.keepSinglePage) {
    saveSession();
    location.assign(target);
    return;
  }
  const page =
    (state.po && r === 'client' ? ownerBar() : '') +
    (r === 'client' && state.view !== 'home' && state.view !== 'mydash'
      ? `<div class="backrow">
        <button class="btn small" data-act="back" aria-label="Go back">${icon('left', 14)}Back</button>
      </div>`
      : '') +
    VIEWS[state.view]();
  const who = ROLE_IDENTITY[r];
  const TL = {
    home: 'Gallery',
    inquiry: 'Inquiry',
    mydash: 'Dashboard',
    portal: 'Orders',
    account: 'Account',
  };
  const tabs = MOBILE_TABS[r]
    .map((id) => {
      if (id === 'saved')
        return `<button data-act="saved" aria-label="Saved statues">${icon('heart', 20)}<span>Saved</span>${state.saved.size ? `<i class="tbd">${state.saved.size}</i>` : ''}</button>`;
      if (id === 'more')
        return `<button data-act="more" aria-label="More">${icon('more', 20)}<span>More</span></button>`;
      const n = NAV_ITEMS[r].find((x) => x[0] === id);
      return `<button data-act="go" data-r="${r}" data-v="${id}" ${state.view === id || (id === 'home' && state.view === 'statue') ? 'aria-current="page"' : ''}>${icon(n[2], 20)}<span>${r === 'client' ? TL[id] || n[1] : n[1].split(' ')[0]}</span></button>`;
    })
    .join('');
  const notes = NOTIFICATIONS[r]
    .map(
      (n) =>
        `<div class="n">
          <div class="icon-badge a">
            ${icon('bell', 14)}
          </div>
          <div>
            <b>${n[0]}</b><span>${n[1]}</span>
          </div>
        </div>`,
    )
    .join('');
  if (r === 'client') {
    const sv = state.saved.size;
    const nav = [
      ['Dashboard', 'mydash'],
      ['Portfolio Gallery', 'gen'],
      ['Custom inquiry', 'inquiry'],
      ['My inquiries', 'portal'],
    ];
    query('#root').innerHTML =
      `<div class="sf">
        <div class="sf-util">
          <div class="sf-in">
            <span>Handcrafted in the Philippines, shipped worldwide</span><span class="spacer"></span><a data-act="theme" class="themelink" tabindex="0" role="link">${icon(isDark() ? 'sun' : 'moon', 13)} ${isDark() ? 'Light mode' : 'Dark mode'}</a><a data-act="go" data-r="client" data-v="portal" tabindex="0" role="link">Track my inquiry</a><a href="https://www.paypal.com/" target="_blank" rel="noopener">Buyer protection</a><select aria-label="View as" data-act="role">${['client', 'owner', 'worker'].map((x) => `<option value="${x}" ${x === r ? 'selected' : ''}>View as: ${x === 'client' ? 'Client' : x === 'owner' ? 'Owner' : 'Worker'}</option>`).join('')}</select>
          </div>
        </div>
        <header class="sf-head">
          <div class="sf-in">
            <a class="brand" data-act="go" data-r="client" data-v="home" tabindex="0" role="link"><img class="blogo" src="${IMG.logo}" alt="Finet Sculpture Arts"></a>
            <nav class="sf-nav" aria-label="Main">
              ${nav.map((n) => (n[1] === 'gen' ? `<a data-act="gen" data-v="All" data-scroll="1" tabindex="0" role="link">${n[0]}</a>` : `<a data-act="go" data-r="client" data-v="${n[1]}" ${state.view === n[1] ? 'aria-current="page"' : ''} tabindex="0" role="link">${n[0]}</a>`)).join('')}
            </nav>
            <span class="spacer"></span><select class="only-m" aria-label="View as" data-act="role">${['client', 'owner', 'worker'].map((x) => `<option value="${x}" ${x === r ? 'selected' : ''}>${x === 'client' ? 'Client' : x === 'owner' ? 'Owner' : 'Worker'}</option>`).join('')}</select><button class="iconbtn" data-act="theme" aria-label="${isDark() ? 'Switch to light mode' : 'Switch to dark mode'}" title="${isDark() ? 'Light mode' : 'Dark mode'}">${icon(isDark() ? 'sun' : 'moon', 16)}</button><button class="iconbtn" data-act="saved" aria-label="Saved statues">${icon('heart', 16)}${sv ? `<span class="cntb">${sv}</span>` : ''}</button><button class="iconbtn" data-act="bell" aria-label="Notifications">${icon('bell', 16)}<span class="dot"></span></button>${accountButton()}
          </div>
          ${state.um ? accountMenu(r) : ''}${state.bell ? `<div class="bell">
            <h4>Notifications</h4>
            ${notes}
          </div>` : ''}
        </header>
        ${state.offline ? '<div class="offline" role="status">Connection lost. Entries saved locally and will auto-submit once reconnected.</div>' : ''}
        <main class="page sfpage" id="page">
          ${page}
        </main>
        ${storefrontFooter()}
      </div>
      <nav class="tabbar" aria-label="Primary">
        ${tabs}
      </nav>`;
  } else
    query('#root').innerHTML =
      `<div class="mtop">
        <div class="brand">
          <img class="blogo" src="${IMG.logo}" alt="Finet Sculpture Arts">
        </div>
        <span class="spacer"></span>${r === 'owner' ? `<select aria-label="Signed in as" data-act="whosel">${['Owner', 'Manager'].map((x) => `<option ${x === state.who ? 'selected' : ''}>${x}</option>`).join('')}</select>` : ''}<select aria-label="View as" data-act="role">${['client', 'owner', 'worker'].map((x) => `<option value="${x}" ${x === r ? 'selected' : ''}>${x === 'client' ? 'Client' : x === 'owner' ? 'Owner' : 'Worker'}</option>`).join('')}</select><button class="iconbtn" data-act="bell" aria-label="Notifications">${icon('bell', 16)}<span class="dot"></span></button><button class="acbtn" data-act="um" aria-label="Account menu" aria-haspopup="true" aria-expanded="${!!state.um}"><span class="avatar">${state.user && state.user.role === r ? initials(state.user.n) : who[0]}</span></button>
      </div>
      ${state.um ? accountMenu(r, 1) : ''}
      <div class="app">
        <aside class="side">
          <div class="brand">
            <img class="blogo" src="${IMG.logo}" alt="Finet Sculpture Arts">
          </div>
          <div class="roles" role="group" aria-label="View as">
            ${['client', 'owner', 'worker'].map((x) => `<button data-act="setrole" data-v="${x}" aria-pressed="${x === r}">${x === 'client' ? 'Client' : x === 'owner' ? 'Owner' : 'Worker'}</button>`).join('')}
          </div>
          ${r === 'owner' ? `<div class="roles who" role="group" aria-label="Signed in as" style="grid-template-columns:repeat(2,1fr)">
            ${['Owner', 'Manager'].map((x) => `<button data-act="who" data-v="${x}" aria-pressed="${state.who === x}">${x}</button>`).join('')}
          </div>` : ''}
          <nav class="nav" aria-label="Main">
            ${sidebarNavHtml()}
          </nav>
          <div class="foot">${themeButton()}</div>
        </aside>
        <div class="main">
          ${state.offline ? '<div class="offline" role="status">Connection lost. Entries saved locally and will auto-submit once reconnected.</div>' : ''}
          <header class="top">
            <div>
              <div class="crumb">
                ${r === 'owner' ? 'Signed in as ' + state.who : 'Warehouse worker'}
              </div>
              <h1>${PAGE_TITLES[state.view]}</h1>
            </div>
            <span class="spacer"></span><button class="iconbtn" data-act="bell" aria-label="Notifications">${icon('bell', 16)}<span class="dot"></span></button><button class="acbtn" data-act="um" aria-label="Account menu" aria-haspopup="true" aria-expanded="${!!state.um}"><span class="avatar">${state.user && state.user.role === r ? initials(state.user.n) : who[0]}</span></button>
          </header>
          ${state.um ? accountMenu(r) : ''}${state.bell ? `<div class="bell">
            <h4>Notifications</h4>
            ${notes}
          </div>` : ''}
          <main class="page" id="page">
            ${page}
          </main>
        </div>
      </div>
      <nav class="tabbar" aria-label="Primary">
        ${tabs}
      </nav>`;
  mountReact();
  initViewer();
}

function navigateTo(r, v, extra) {
  if (!state._bk && state.view && (r !== state.role || v !== state.view)) {
    (state.hist = state.hist || []).push({
      r: state.role,
      v: state.view,
      sid: state.sid,
      gal: state.gal,
      fin: state.fin,
      bse: state.bse,
      po: state.po,
      pid: state.pid,
      tab: state.tab,
    });
    if (state.hist.length > 40) state.hist.shift();
  }
  if (r !== state.role) {
    state.role = r;
    state.tab = 'progress';
    state.po = false;
  }
  state.view = v;
  state.bell = false;
  state.um = false;
  closeModal();
  if (extra) Object.assign(state, extra);
  render();
  window.scrollTo(0, 0);
}

Object.assign(actions, {
  back: () => {
    const h = state.hist || [];
    let x;
    while ((x = h.pop()) && (x.v === 'auth' || (x.r === state.role && x.v === state.view)));
    if (!x) {
      state._bk = 1;
      navigateTo('client', 'home');
      state._bk = 0;
      return;
    }
    state._bk = 1;
    navigateTo(x.r, x.v, {
      sid: x.sid,
      gal: x.gal,
      fin: x.fin,
      bse: x.bse,
      po: x.po,
      pid: x.pid,
      tab: x.tab,
    });
    state._bk = 0;
  },
});

Object.assign(actions, {
  who: (a) => {
    state.who = a.dataset.v;
    keepScrollPosition(render);
    showToast('Now working as the ' + state.who);
  },
});

Object.assign(changeHandlers, {
  whosel: (a) => {
    state.who = a.value;
    keepScrollPosition(render);
    showToast('Now working as the ' + state.who);
  },
});
