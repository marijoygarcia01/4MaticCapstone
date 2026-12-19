const signInGate = (title, txt) =>
  `<div class="card gatec">
    <div class="icon-badge g" style="margin:0 auto 12px;width:46px;height:46px">
      ${icon('shield', 22)}
    </div>
    <h2>${title}</h2>
    <p class="muted">${txt}</p>
    <div class="row" style="justify-content:center">
      <button class="btn primary" data-act="authgo" data-v="login">Sign in</button><button class="btn" data-act="authgo" data-v="signup">Create account</button>
    </div>
  </div>`;

const requireSignIn = (msg) => {
  state.arole = 'client';
  state.aud = 'login';
  state.next = state.view === 'auth' ? 'home' : state.view;
  state.authMsg = msg || '';
  state.bell = false;
  state.um = false;
  closeModal();
  navigateTo('client', 'auth');
};

const accountButton = () =>
  state.user
    ? `<button class="acbtn" data-act="um" aria-label="Account menu" aria-haspopup="true" aria-expanded="${!!state.um}"><span class="avatar">${initials(state.user.n)}</span></button>`
    : `<button class="btn small sibtn" data-act="authgo" data-v="login">Sign in</button><button class="btn small primary sibtn nw" data-act="authgo" data-v="signup">Create account</button>`;

const accountMenu = (r, mm) => {
  const u = state.user;
  const nm = u ? u.n : ROLE_IDENTITY[r][1];
  const em = u ? u.e : '';
  const items =
    r === 'client'
      ? `<a class="mi" data-act="go" data-r="client" data-v="mydash" tabindex="0" role="link">${icon('dash', 15)}My dashboard</a><a class="mi" data-act="go" data-r="client" data-v="portal" tabindex="0" role="link">${icon('file', 15)}My inquiries</a><a class="mi" data-act="go" data-r="client" data-v="account" tabindex="0" role="link">${icon('users', 15)}Account</a>`
      : '';
  return `<div class="bell umenu${mm ? ' mm' : ''}" role="menu">
  <div class="who">
    <b>${escapeHtml(nm)}</b><small>${escapeHtml(em || (r === 'owner' ? 'Owner / Manager' : 'Warehouse worker'))}</small>
  </div>
  ${items}<button class="mi" data-act="theme">${icon(isDark() ? 'sun' : 'moon', 15)}${isDark() ? 'Light mode' : 'Dark mode'}</button><button class="mi so" data-act="signout">${icon('left', 15)}Sign out</button>
  </div>`;
};

function renderInquiry() {
  if (!state.user)
    return signInGate(
      'Sign in to send a custom inquiry',
      'Your inquiry, quotation and progress updates are tied to your account, so we need you signed in before you send a request.',
    );
  if (state.doneInq)
    return `<div class="card" style="max-width:640px;margin:0 auto;text-align:center;padding:36px 24px">
      <div class="icon-badge g" style="margin:0 auto 12px;width:46px;height:46px">
        ${icon('check', 22)}
      </div>
      <h2 style="font-size:24px">Inquiry received</h2>
      <p class="muted" style="margin:8px 0 16px">Your Project ID is <b class="gold">${state.doneInq}</b>. A confirmation email was sent and a private chat thread is open.</p>
      <div class="row" style="justify-content:center">
        <button class="btn primary" data-act="go" data-r="client" data-v="portal">View my inquiries</button><button class="btn" data-act="newinq">Send another</button>
      </div>
    </div>`;
  const rl = [...state.refs].map((id) => {
    const c = STATUES.find((x) => x.id === id);
    return c ? c.n : POSE_REFERENCES[+id.slice(1)].n;
  });
  return `<div class="page-title">
    <div>
      <h2>Send a custom inquiry</h2>
      <p>One form replaces the back-and-forth in messages. Send a picture of the character or sculpture you want, its size and how many you need. Every sculpture is 3D printed in resin and painted by hand or spray.</p>
    </div>
  </div>
  <form class="card form" data-form="inquiry" novalidate>
    ${field(
   'nm',
   'Full name',
   inputHtml('nm', 'text', 'Your name', state.user.n),
   {
     req: 1,
   },
 )}${field('em', 'Email address', inputHtml('em', 'email', 'you@example.com', state.user.e), {
   req: 1,
 })}${field('ph', 'Contact number', inputHtml('ph', 'tel', '+63 …', state.user.ph), {
   req: 1,
 })}${field(
   'co',
   'Shipping country',
   selectHtml(
     'co',
     [
       'Select country',
       'Philippines',
       'United States',
       'Japan',
       'Australia',
       'Germany',
       'Singapore',
       'Canada',
       'United Arab Emirates',
       'Other',
     ],
     ['Philippines', 'United States', 'Japan', 'Australia', 'Germany', 'Singapore', 'Canada'].includes(state.user.co)
       ? state.user.co
       : state.user.co
         ? 'Other'
         : '',
   ),
   {
     req: 1,
   },
 )}${field('ad', 'Full delivery address', inputHtml('ad', 'text', 'Street, city, postal code'), {
   req: 1,
   w: 1,
 })}
 ${field('ch', 'Character name', inputHtml('ch', 'text', 'e.g. Iron Man', (state.prefill || {}).ch || ''), {
   req: 1,
 })}${field(
   'ge',
   'Source / genre',
   selectHtml('ge', ['Select genre', 'Anime', 'Gaming', 'Movies', 'Other'], (state.prefill || {}).ge || 'Select genre'),
   {
     req: 1,
   },
 )}${field(
   'cp',
   'Company',
   inputHtml('cp', 'text', 'e.g. Marvel, HoYoverse, Toei Animation', (state.prefill || {}).cp || '') +
     `<div class="chips" style="margin-top:6px"><span class="hint">Most requested:</span>${COMPANY_SUGGESTIONS.map((n) => `<button type="button" data-act="pickcompany" data-v="${n}">${n}</button>`).join('')}</div>`,
   {
     req: 1,
     hint: 'The studio, publisher or game maker the character comes from.',
   },
 )}${field(
   'fr',
   'Series, game or movie',
   inputHtml('fr', 'text', 'e.g. Genshin Impact, Dragon Ball Z', (state.prefill || {}).fr || ''),
   {
     req: 1,
     hint: 'For example HoYoverse > Genshin Impact > Hu Tao.',
   },
 )}${field('sz', 'Height (cm)', inputHtml('sz', 'number', `${MIN_HEIGHT_CM} or more`, parseInt((state.prefill || {}).sz) || ''), {
   req: 1,
   hint: 'Minimum 3 feet (91 cm). Taller is welcome, and sculptures over 7 feet (213 cm) can be ordered too.',
 })}${field('wd', 'Width (cm)', inputHtml('wd', 'number', 'e.g. 70'), {})}${field(
   'nd',
   'Number of designs',
   inputHtml('nd', 'number', '1', '1'),
   {
     req: 1,
     hint: 'There is no limit to how many different designs you can order.',
   },
 )}${field('qt', 'Pieces of each design', inputHtml('qt', 'number', '1', '1'), {
   req: 1,
 })}${field(
   'ng',
   'Size and quantity',
   `<label class="row" style="gap:8px;font-size:13px;min-height:42px"><input type="checkbox" id="ng" name="ng" checked> I am open to negotiating the size and the number of pieces</label>`,
   {
     w: 1,
     hint: 'The Owner can suggest a different size or quantity in the quotation, and you can negotiate it in the project chat.',
   },
 )}${field(
   'dl',
   'Preferred completion date',
   inputHtml('dl', 'date'),
   {
     req: 1,
     hint: 'Lead time depends on how complex the design is and on whether materials arrive on time. One crew member can make about 5 sculptures a month.',
   },
 )}${field(
   'bd',
   'Budget range',
   selectHtml('bd', [
     'Select budget',
     'Under ₱10,000',
     '₱10,000 – ₱25,000',
     '₱25,000 – ₱40,000',
     '₱40,000 – ₱50,000',
     '₱50,000 – ₱100,000',
     'Over ₱100,000',
   ]),
   {
     req: 1,
   },
 )}${field('ma', 'Production method', `<div class="in" style="display:flex;align-items:center">
      3D printed in resin (studio standard)
    </div>`, {})}${field(
   'pf',
   'Painting',
   selectHtml('pf', ['Studio decides', 'Hand-painted', 'Spray-painted']),
   {
     hint: 'The painter picks hand or spray painting based on how detailed the sculpture is. Colors are mixed to match your picture.',
   },
 )}
 ${field(
   'po',
   'Pose description',
   `<textarea id="po" name="po" placeholder="Describe pose, accessories, expression and details"></textarea>`,
   {
     req: 1,
     w: 1,
     hint: 'Please settle the pose before you approve the 3D concept. Changing it afterwards means the sculpture is produced all over again.',
   },
 )}
 ${field(
   'fi',
   'Image of the character or sculpture',
   `<label class="drop" for="fi">${icon('upload', 20)}<br>Tap to add .jpg or .png images · max 10 MB each. No picture yet? Pick poses from the reference gallery below.<input id="fi" name="fi" type="file" accept=".jpg,.jpeg,.png" multiple style="display:none"></label>
    <div class="files" id="files">
      ${rl.map((n) => pill(n + ' (gallery)', 'a')).join('')}
    </div>`,
   {
     req: 1,
     w: 1,
     hint: 'The painter matches the colors to this picture, so a clear, well-lit image works best.',
   },
 )}
    <div class="formfoot">
      <button type="button" class="btn" data-act="go" data-r="client" data-v="home">Browse gallery</button><button class="btn primary">Submit inquiry</button>
    </div>
  </form>
  ${referenceGallery()}`;
}

function renderPortal() {
  if (!state.user)
    return signInGate(
      'Sign in to see your inquiries',
      'Track progress, chat with the studio, review 3D concepts and sign off quotations once you are signed in.',
    );
  const mine = PROJECTS.filter((p) => p.cu === state.user.u);
  if (!mine.length)
    return `<div class="page-title">
      <div>
        <h2>My inquiries</h2>
        <p>Track progress, chat with the studio, review 3D concepts and sign off quotations.</p>
      </div>
    </div>
    <div class="card gatec">
      <div class="icon-badge g" style="margin:0 auto 12px;width:46px;height:46px">
        ${icon('cube', 22)}
      </div>
      <h2>No inquiries yet</h2>
      <p class="muted">When you send a request it appears here with its Project ID and live progress.</p>
      <div class="row" style="justify-content:center">
        <button class="btn primary" data-act="go" data-r="client" data-v="inquiry">Send a custom inquiry</button><button class="btn" data-act="go" data-r="client" data-v="home">Browse gallery</button>
      </div>
    </div>`;
  const p = mine.find((x) => x.id === state.pid) || mine[0];
  state.pid = p.id;
  return `<div class="page-title">
    <div>
      <h2>My inquiries</h2>
      <p>Track progress, chat with the studio, review 3D concepts and sign off quotations.</p>
    </div>
  </div>
  <div class="chips" role="group" aria-label="Commission">
    ${mine.map((m) => `<button aria-pressed="${m.id === p.id}" data-act="pick" data-v="${m.id}">${m.id} · ${m.item.split(' (')[0]}</button>`).join('')}
  </div>
  <div class="card">
    <div class="card-header" style="margin:0">
      <div>
        <h3>${p.item}</h3>
        <div class="subtitle">
          ${p.id} · ${p.size} · target ${p.due}
        </div>
      </div>
      <div class="row">
        ${pill(phaseLabel(p), 'a')}
      </div>
    </div>
  </div>
  ${commissionDetail(p, 'client')}`;
}

function renderAccount() {
  if (!state.user)
    return signInGate(
      'Sign in to manage your account',
      'Update your contact details and choose which email alerts you receive.',
    );
  const u = state.user;
  return `<div class="page-title">
    <div>
      <h2>Account</h2>
      <p>Signed in as <b>@${escapeHtml(u.u)}</b>. Update your contact details and choose which email alerts you receive.</p>
    </div>
    <button class="btn" data-act="signout">${icon('left', 15)}Sign out</button>
  </div>
  <div class="grid cols-2">
    <form class="card form" data-form="account">
      ${field(
    'an',
    'Full name',
    inputHtml('an', 'text', '', u.n),
    {
      req: 1,
    },
  )}${field('ae', 'Email', inputHtml('ae', 'email', '', u.e), {
    req: 1,
  })}${field('ap', 'Contact number', inputHtml('ap', 'tel', '', u.ph), {
    req: 1,
  })}${field('ac', 'Country', selectHtml('ac', COUNTRIES, COUNTRIES.includes(u.co) ? u.co : 'Other'))}
      <div class="formfoot">
        <button class="btn primary">Save changes</button>
      </div>
    </form>
    <div class="card">
      <h3 style="margin-bottom:10px">Email alerts</h3>
      <div class="list">
        ${['Inquiry receipt with Project ID', '3D concept ready for review', 'Quotation issued', 'Stage progress update', 'Completion and delivery notice', 'Catalog announcements'].map((n, i) => `<div>
          <div class="item-text">
            <b>${n}</b>
          </div>
          <label><input type="checkbox" ${i < 5 || u.nl ? 'checked' : ''} aria-label="${n}"></label>
        </div>`).join('')}
      </div>
    </div>
  </div>`;
}

function renderAuth() {
  const su = state.aud === 'signup',
    msg = state.authMsg,
    ro = state.arole || 'client',
    wk = ro === 'worker',
    ow = ro === 'owner';
  const RN = {
    client: 'Client',
    worker: 'Warehouse worker',
    owner: 'Owner',
  };
  const sub = msg
    ? escapeHtml(msg)
    : su
      ? wk
        ? 'Create a staff account for the workshop. You need the staff access code from the Owner.'
        : 'Create an account to send custom inquiries, track orders, save statues and comment on the gallery.'
      : wk
        ? 'Warehouse workers sign in here to see assigned tasks, log materials and update production stages.'
        : ow
          ? 'Owner and manager sign in to open the management console.'
          : 'Welcome back. Sign in to track your inquiries, save statues and comment.';
  const roles = (su ? ['client', 'worker'] : ['client', 'worker', 'owner'])
    .map(
      (r) =>
        `<button type="button" role="tab" data-act="arole" data-v="${r}" aria-selected="${r === ro}">${RN[r]}</button>`,
    )
    .join('');
  const extra = su
    ? wk
      ? field('un', 'Full name', inputHtml('un', 'text', 'e.g. Maria Santos'), {
          req: 1,
        }) +
        field('uu', 'Username', inputHtml('uu', 'text', 'e.g. m.santos'), {
          req: 1,
          hint: '3 to 20 letters, numbers, dots or underscores.',
        }) +
        field('ue', 'Email address', inputHtml('ue', 'email', 'you@example.com'), {
          req: 1,
        }) +
        field('uph', 'Contact number', inputHtml('uph', 'tel', '+63 …'), {
          req: 1,
        })
      : field('un', 'Full name', inputHtml('un', 'text', 'e.g. Juan Dela Cruz'), {
          req: 1,
        }) +
        field('uu', 'Username', inputHtml('uu', 'text', 'e.g. resin_collector'), {
          req: 1,
          hint: '3 to 20 letters, numbers, dots or underscores.',
        }) +
        field('ue', 'Email address', inputHtml('ue', 'email', 'you@example.com'), {
          req: 1,
        }) +
        field('uph', 'Contact number', inputHtml('uph', 'tel', '+63 …'), {
          req: 1,
        }) +
        field('uco', 'Country', selectHtml('uco', ['Select country', ...COUNTRIES]), {
          req: 1,
        })
    : field('ue', 'Username or email', inputHtml('ue', 'text', 'Username or you@example.com'), {
        req: 1,
      });
  const pw = field('up', 'Password', inputHtml('up', 'password', su ? 'At least 8 characters' : ''), {
    req: 1,
  });
  const tail = su
    ? field('up2', 'Confirm password', inputHtml('up2', 'password'), {
        req: 1,
      }) +
      (wk
        ? field('ucode', 'Staff access code', inputHtml('ucode', 'text', 'Code from the Owner'), {
            req: 1,
            hint: 'Prototype code: FINETS-STAFF',
          })
        : '') +
      `<label class="cbx"><input type="checkbox" id="uc"> <span>I agree that Finets Sculpture Arts may store my details ${wk ? 'for workshop operations' : 'to handle my commissions'} (Data Privacy Act, RA 10173). <b>*</b></span></label>
      <div class="f" data-f="uc">
        <div class="err">
          ${icon('alert', 13)}<span></span>
        </div>
      </div>` +
      (wk
        ? ''
        : `<label class="cbx"><input type="checkbox" id="un2"> <span>Email me new catalog releases (optional).</span></label>`)
    : '';
  const demo =
    !su && (wk || ow)
      ? `<p class="muted" style="font-size:12.5px;margin:-4px 0 0">Prototype demo account: <b>${wk ? 'worker' : 'owner'}</b> / <b>${wk ? 'worker1234' : 'owner1234'}</b></p>`
      : '';
  return `<div class="card authc">
    <h2>${su ? (wk ? 'Create a worker account' : 'Create your account') : 'Sign in'}</h2>
    <p class="muted" style="margin:4px 0 14px">${sub}</p>
    <div class="tabs" role="tablist" aria-label="Account type" style="margin-bottom:10px">
      ${roles}
    </div>
    <div class="tabs" role="tablist" style="margin-bottom:16px">
      <button role="tab" data-act="auth" data-v="login" aria-selected="${!su}">Sign in</button>${ow ? '' : `<button role="tab" data-act="auth" data-v="signup" aria-selected="${su}">Create account</button>`}
    </div>
    <form data-form="auth" class="form" style="grid-template-columns:1fr" novalidate>
      ${extra}${pw}${tail}${demo}<button class="btn primary">${su ? 'Create account' : 'Sign in as ' + RN[ro].toLowerCase()}</button>
    </form>
    ${ow ? '' : `<p class="muted authsw">${su ? 'Already have an account?' : 'No account yet?'} <a data-act="auth" data-v="${su ? 'login' : 'signup'}" tabindex="0" role="link">${su ? 'Sign in' : 'Create one'}</a></p>`}
  </div>`;
}

Object.assign(actions, {
  authgo: (a) => {
    state.arole = 'client';
    state.aud = a.dataset.v;
    if (state.view !== 'auth') state.next = state.view;
    state.authMsg = '';
    state.bell = false;
    state.um = false;
    closeModal();
    navigateTo('client', 'auth');
  },
  um: () => {
    state.um = !state.um;
    state.bell = false;
    keepScrollPosition(render);
  },
  signout: () => {
    state.arole = 'client';
    state.user = null;
    state.um = false;
    state.bell = false;
    state.po = false;
    state.next = null;
    state.rstar = 0;
    navigateTo('client', 'home');
    showToast('You have been signed out');
  },
  pg: (a) => {
    const o = state.pg[a.dataset.k];
    if (!o) return;
    o.p = +a.dataset.p;
    const sc = a.dataset.sc;
    keepScrollPosition(render);
    if (sc) {
      const el = document.getElementById(sc);
      el &&
        el.scrollIntoView({
          block: 'start',
        });
    }
  },
});
