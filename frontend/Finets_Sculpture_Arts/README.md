# Finets Sculpture Arts (frontend prototype)

HTML, CSS and JavaScript with React and three.js. No build step and no backend. Open `index.html` in a browser.

## Tech stack

- **React 18** draws the client dashboard (`modules/account/client-dashboard.js`) and the collector notes on the
  statue page (`modules/statue-page/collector-notes.js`). `htm` gives JSX-style templates without a compiler.
  `modules/core/react-mount.js` mounts each component into its `data-react` placeholder after every render.
- **three.js** powers the 3D concept viewer (`modules/statue-page/viewer3d.js`).
- **Plain JavaScript** draws the other pages as HTML strings (`render()` in `modules/core/shell.js`).
- The libraries are kept in `vendor/`. Fonts load from Google Fonts.

## Pages

Every page has its own HTML file in the project root, like a normal multi-page site:

- Client: `index.html` (gallery), `dashboard.html`, `custom-inquiry.html`, `my-inquiries.html`, `account.html`, `statue.html`, `sign-in.html`, `faq.html`, `terms.html`, `privacy.html`, `about.html`, `how-its-made.html`
- Owner: `owner-dashboard.html`, `owner-orders.html`, `owner-portfolio.html`, `owner-customers.html` and the other `owner-*.html` pages
- Worker: `worker-tasks.html`, `worker-painting-queue.html` and the other `worker-*.html` pages

Each file sets `data-role` and `data-view` on `<body>`, and the scripts in `modules/` draw that page into `#root`.
Moving between pages is a normal page load. `modules/core/pages.js` lists which file belongs to which page,
and `modules/core/session.js` keeps the signed-in user and the demo data in `sessionStorage` so they carry over.
A backend would replace `session.js` with real sessions and database queries.

## Modules

Each folder in `modules/` holds the styles and scripts for one part of the site.

| Module | What it covers |
| --- | --- |
| `core` | shared state, helpers, click and form handlers, page shell, React mounting, base styles |
| `theme` | dark mode colours (beige is the default light theme in `core/base.css`) |
| `storefront` | client home page, header and storefront text |
| `catalog` | statue list, search, multi-pick filter, pagination |
| `statue-page` | single statue page, comments, collector notes, 3D viewer |
| `collector-wall` | customer photo wall |
| `account` | sign in, account page, client dashboard, My inquiries |
| `commissions` | order details, project chat with image attachments, edit and unsend that leave a notice in the thread (owner can send images on to workers), progress, quotation, 3D concept review |
| `owner` | owner dashboard, inventory, customers, portfolio manager |
| `production` | worker pages, painting queue, materials, delays, roles |
| `team-chat` | owner and worker chat |
| `footer-help` | footer, FAQ, about, terms, privacy |

`index.html` links every file. The order matters: libraries, data, helpers, pages, then `core/main.js`.
`images/` holds the photos and `core/images.js` maps a short key to each one.

## Matching the backend (php/ and database/)

The backend in `php/` and `finets_sculpture_db.sql` was written first, so the frontend follows it.
Nothing in `php/`, `database/` or the root `finets_sculpture_db.sql` is changed by this folder.

| Frontend | Database |
| --- | --- |
| role `client` | `users.role = 'Customer'` |
| role `owner` | `users.role = 'Admin'` |
| role `worker` | `users.role = 'Staff'` |
| form field `email` | `users.email` |
| form field `password` | `users.password` (hashed with `password_hash`) |
| form field `full_name` | `users.full_name` |
| form field `confirm_password` | checked in PHP, not stored |
| form field `phone` | `customers.phone` |
| statue `n` / `p` / `k` | `sculptures.sculpture_name` / `price` / `category` |
| statue `img` | `sculptures.image` |
| statue `co` / `se` / `grp` / `h` / `sc` | not in the database yet (see `database/frontend_additions.sql`) |

The sign-in and register forms use the same field names, the same rules (valid email, at least 8 characters,
passwords match) and the same messages as `login.php` and `register.php`. After registering, the form goes back to
sign in with "Registration successful. Please log in.", the same as `register.php`.

After `login.php` succeeds, send each role to its own page: Customer to `dashboard.html`, Admin to `owner-dashboard.html`,
Staff to `worker-tasks.html`.

`database/frontend_additions.sql` is a proposal for the backend team to review, not something to run blindly.
It adds the demo accounts (passwords hashed), the extra columns the frontend collects, and tables for custom orders,
chat messages with image attachments, saved statues, reviews, materials and the painting queue.
The current database has no users in it, so the demo accounts are needed to try the pages.

## Demo logins

| Role | Email | Password |
| --- | --- | --- |
| Client | r.castillo@mail.com | demo1234 |
| Owner | owner@finets.example | owner1234 |
| Owner (admin) | admin@finets.example | admin123 |
| Worker | worker@finets.example | worker1234 |

The prototype also accepts the short usernames `rcastillo`, `owner`, `admin` and `worker`.

Pick the matching role above the form on the sign-in page first.

## Theme

Beige and soft yellow is the default. The Dark mode button is in the sidebar and the storefront top bar,
and the choice is saved in `localStorage`.
