function storefrontFooter() {
  const L = (v, t) => `<a data-act="go" data-r="client" data-v="${v}" role="link" tabindex="0">${t}</a>`;
  return `
  <footer class="sf-foot2">
    <div class="ff">
      <div class="ff-a">
        <img class="blogo big" src="${IMG.logo}" alt="Finet Sculpture Arts">
        <p>Handcrafted in the Philippines. 3D printed resin statues, made to order and shipped worldwide.</p>
        <div class="ff-soc">
          ${SOCIAL_LINKS.map((s) => `<a href="${s[2]}" target="_blank" rel="noopener" aria-label="${s[0]}">${s[1]}</a>`).join('')}
        </div>
      </div>
      <div class="ff-col">
        <h4>The studio</h4>
        ${L('about', 'About')}${L('made', "How it's made")}<a data-act="scrollwall" role="link" tabindex="0">Collector wall</a>${L('portal', 'Track my inquiry')}
      </div>
      <div class="ff-col">
        <h4>Help</h4>
        ${L('faq', 'FAQ')}<a data-act="go" data-r="client" data-v="faq" data-tab="Shipping" role="link" tabindex="0">Shipping &amp; delivery</a><a data-act="contact" role="link" tabindex="0">Contact us</a>
      </div>
      <div class="ff-col">
        <h4>Legal</h4>
        ${L('terms', 'Terms of use')}${L('privacy', 'Privacy policy')}
      </div>
    </div>
    <div class="ff-bot">
      <span>© 2026 Finet Sculpture Arts · <a data-act="theme" tabindex="0" role="link">${isDark() ? 'Light mode' : 'Dark mode'}</a></span><span>Payments handled through <a href="https://www.ebay.com/" target="_blank" rel="noopener">eBay</a> or <a href="https://www.paypal.com/" target="_blank" rel="noopener">PayPal</a></span>
    </div>
    <img class="ff-mark" src="${IMG.logo}" alt="" aria-hidden="true">
  </footer>`;
}

function contactModal() {
  return `<h3>Contact us</h3>
  <div class="subtitle">
    One place for questions, so nothing gets lost across Facebook, Instagram and Gmail.
  </div>
  <div class="list">
    <div>
      <span class="icon-badge a">${icon('pen', 15)}</span>
      <div class="item-text">
        <b>Start a custom inquiry</b><small>The inquiry form creates a project ID and a chat thread you can follow.</small>
      </div>
      <button class="btn small primary" data-act="go" data-r="client" data-v="inquiry">Open</button>
    </div>
    <div>
      <span class="icon-badge b">${icon('msg', 15)}</span>
      <div class="item-text">
        <b>Already a client?</b><small>Message us inside your project in My inquiries.</small>
      </div>
      <button class="btn small" data-act="go" data-r="client" data-v="portal">Open</button>
    </div>
    <div>
      <span class="icon-badge">${icon('clock', 15)}</span>
      <div class="item-text">
        <b>Workshop hours</b><small>Mon–Sat, 9:00 AM–6:00 PM (Manila time). We reply within one business day.</small>
      </div>
    </div>
  </div>
  <div class="row" style="margin-top:14px;justify-content:flex-end">
    <button class="btn" data-act="closeov">Close</button>
  </div>`;
}

function renderFaq() {
  const q = state.faqq.trim().toLowerCase(),
    tabs = Object.keys(FAQ_ENTRIES);
  const items = q
    ? tabs.flatMap((t) => FAQ_ENTRIES[t].map((x) => [t, ...x])).filter((x) => (x[1] + x[2]).toLowerCase().includes(q))
    : FAQ_ENTRIES[state.faqTab].map((x) => [state.faqTab, ...x]);
  return `<div class="doc">
    <h1>FAQ</h1>
    <p class="muted">The questions collectors ask most. Can't find yours? <a data-act="contact" role="link" tabindex="0">Contact us</a></p>
    <div class="faqbar" role="tablist">
      <div class="chips" style="flex-wrap:nowrap">
        ${tabs.map((t) => `<button role="tab" aria-selected="${!q && state.faqTab === t}" aria-pressed="${!q && state.faqTab === t}" data-act="faqtab" data-v="${t}">${t}</button>`).join('')}
      </div>
      <span class="vsep"></span><label class="fsrch">${icon('search', 16)}<input id="faqq" data-bind="faqq" placeholder="Search" value="${escapeHtml(state.faqq)}" aria-label="Search FAQ"></label>
    </div>
    <div class="acc">
      ${items.length ? items.map((x) => `<details>
        <summary>${x[1]}${q ? ` <span class="pill">${x[0]}</span>` : ''}</summary>
        <p>${x[2]}</p>
      </details>`).join('') : '<p class="muted" style="padding:18px 0">No answers match that search. Try another word or contact us.</p>'}
    </div>
  </div>`;
}

const DRAFT_BANNER =
  '<div class="banner info" style="margin:0 0 18px"><div class="banner-icon">' +
  icon('alert', 17) +
  '</div><div><b>Draft for review</b><span class="t">This wording is a working draft and should be reviewed by the studio before publishing.</span></div></div>';

const legalSections = (a) =>
  a
    .map(
      (s, i) =>
        `<h3>${i + 1}. ${s[0]}</h3>
        ${[]
          .concat(s[1])
          .map((p) => `<p>${p}</p>`)
          .join('')}`,
    )
    .join('');

function renderTerms() {
  return `<div class="doc">
    <h1>Terms of Use</h1>
    <p class="muted">Last updated: October 9, 2026</p>
    ${DRAFT_BANNER}
    <p>Welcome to Finets Sculpture Arts ("Finets", "we"). By using this website or placing a commission you agree to these terms.</p>
    ${legalSections(
    [
      [
        'Commissions',
        'Every statue is made to order. A commission begins when you send an inquiry and is confirmed when you accept our written quotation.',
      ],
      [
        'Concept approval',
        'We share a 3D concept for your review. Your recorded approval is the design we build. Changes after approval may change the price and schedule.',
      ],
      [
        'Quotations and payment',
        'Quotations show material, labor and overhead. Payment is made through eBay or PayPal, not on this website. We start production after payment is confirmed.',
      ],
      [
        'Timelines',
        'Lead times are estimates, typically 1–6 months. Delays, such as material shortages or rework after a failed quality check, are shown on your timeline.',
      ],
      [
        'Characters and reference images',
        'You confirm that you may share the reference images you upload. Statues of licensed characters are made for personal collection and are not for resale.',
      ],
      [
        'Shipping and risk',
        'We ship worldwide by courier with a tracking waybill. Import duties and taxes are paid by the receiver. Report any damage promptly with photos.',
      ],
      [
        'Collector wall',
        'Photos and comments appear only with your consent. You may ask us to remove yours at any time.',
      ],
      ['Changes', 'We may update these terms. The date at the top shows the latest version.'],
    ],
  )}
  </div>`;
}

function renderPrivacy() {
  return `<div class="doc">
    <h1>Privacy Policy</h1>
    <p class="muted">Last updated: October 9, 2026</p>
    ${DRAFT_BANNER}
    <p>We handle your personal data under the Philippine Data Privacy Act of 2012 (RA 10173).</p>
    ${legalSections(
    [
      [
        'What we collect',
        'Name, email, country, shipping address, reference images, messages about your commission, and quotation and delivery records.',
      ],
      [
        'Why we collect it',
        'To prepare concepts and quotations, build and deliver your statue, keep your project history, and, only if you opt in, send catalog emails.',
      ],
      [
        'Who sees it',
        'Only the Owner/Manager and the workers assigned to your project, each with limited access. We share a shipping address with the courier and payment details stay with eBay or PayPal; we never see your card.',
      ],
      [
        'How long we keep it',
        'Project records are kept while needed for warranty and repeat orders. You may ask us to delete your record sooner.',
      ],
      [
        'Your rights',
        'You may ask to see, correct or delete your data, object to its use, and withdraw newsletter consent at any time.',
      ],
      ['Contact', 'Send privacy requests through the Contact us button. We reply within one business day.'],
    ],
  )}
  </div>`;
}

function renderAbout() {
  return `<div class="doc">
    <h1>About Finets</h1>
    <p class="lead">We are a small workshop in the Philippines that turns your favorite movie, anime and game characters into life-size statues, one commission at a time.</p>
    <div class="grid cols-3" style="margin:22px 0">
      ${[
    ['15', 'workshop workers across 3D printing, sanding, priming and painting'],
    ['1', 'printing material only: resin, done well'],
    ['Worldwide', 'collectors in more than ten countries'],
  ]
    .map((x) => `<div class="card kpi">
        <b>${x[0]}</b><em>${x[1]}</em>
      </div>`)
    .join(
      '',
    )}
    </div>
    ${rolesCard()}
    <p>Every piece starts with a 3D concept that you approve, then moves through our workshop in stages you can follow from your phone. A quality check stands between the workshop and the courier, so what reaches you is what you signed off.</p>
    <p class="row" style="margin-top:18px"><button class="btn primary" data-act="go" data-r="client" data-v="inquiry">Send a custom inquiry</button><button class="btn" data-act="go" data-r="client" data-v="made">See how it is made</button></p>
  </div>`;
}

function renderHowItsMade() {
  return `<div class="doc wide">
    <h1>How it's made</h1>
    <p class="lead">From your reference images to a bubble-wrapped statue at your door. You get a photo after every stage.</p>
    <ol class="mk2">
      ${MAKING_STEPS.map((m, i) => `<li><span class="mn">${i + 1}</span>
      <div class="mi">
        ${icon(m[1], 22)}
      </div>
      <div>
        <h3>${m[0]}</h3>
        <p>${m[2]}</p>
      </div></li>`).join('')}
    </ol>
    <p class="row" style="margin-top:22px"><button class="btn primary" data-act="go" data-r="client" data-v="inquiry">Start your commission</button></p>
  </div>`;
}
