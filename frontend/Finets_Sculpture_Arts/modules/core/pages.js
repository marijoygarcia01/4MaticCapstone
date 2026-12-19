const PAGE_FILES = {
  client: {
    home: 'index.html',
    mydash: 'dashboard.html',
    inquiry: 'custom-inquiry.html',
    portal: 'my-inquiries.html',
    account: 'account.html',
  },
  owner: {
    dashboard: 'owner-dashboard.html',
    portfolio: 'owner-portfolio.html',
    orders: 'owner-orders.html',
    blueprints: 'owner-blueprints.html',
    materials: 'owner-materials.html',
    molds: 'owner-molds.html',
    qa: 'owner-quality-check.html',
    crm: 'owner-customers.html',
    reports: 'owner-reports.html',
    delays: 'owner-delays.html',
    archive: 'owner-certificates.html',
    team: 'owner-team-chat.html',
  },
  worker: {
    tasks: 'worker-tasks.html',
    wmaterial: 'worker-resin-checklist.html',
    wstock: 'worker-stock.html',
    wmolds: 'worker-molds.html',
    wqa: 'worker-quality-check.html',
    paint: 'worker-painting-queue.html',
    board: 'worker-production-board.html',
    team: 'worker-team-chat.html',
    profile: 'worker-profile.html',
  },
  shared: {
    auth: 'sign-in.html',
    statue: 'statue.html',
    faq: 'faq.html',
    terms: 'terms.html',
    privacy: 'privacy.html',
    about: 'about.html',
    made: 'how-its-made.html',
  },
};

const pageFor = (role, view) => PAGE_FILES.shared[view] || PAGE_FILES[role][view];

const currentPage = () => location.pathname.split('/').pop() || 'index.html';
