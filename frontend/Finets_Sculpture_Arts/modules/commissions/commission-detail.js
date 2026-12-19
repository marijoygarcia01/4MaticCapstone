function conceptVersions(p) {
  const all = [
    ['v1.0', 'Aug 14, 2026', 'Uploaded by owner', 'Client requested a wider shoulder armor'],
    ['v1.1', 'Aug 21, 2026', 'Uploaded by owner', 'Approved by client · Aug 24, 2026'],
    ['v1.2', 'Sep 8, 2026', 'Rework detail', 'Logged for QA reference'],
  ];
  const N = p.ver === '—' ? 0 : +p.ver.slice(3) + 1;
  while (all.length < N) all.push(['v1.' + all.length, '—', 'Uploaded by owner', '']);
  const r = all.slice(0, N).map((x) => x.slice());
  if (p.vd)
    r.forEach((x) => {
      if (p.vd[x[0]]) x[1] = p.vd[x[0]];
    });
  if (r.length && p.concept !== 'approved') {
    r[r.length - 1][3] = 'Awaiting client sign-off';
    if (r.length > 1) r[r.length - 2][3] = 'Superseded by ' + r[r.length - 1][0];
  }
  return r;
}

const chatBubble = (m, i, p, role) => {
  const mine = role === 'owner' ? m[0] === 'o' : m[0] === 'c';
  const files = m[3] || [];
  if (m[6]) {
    const who = mine ? 'You' : m[0] === 'o' ? 'Finets Sculpture Arts' : p.client;
    return `<div class="msg-removed">${who} unsent a message · ${m[2]}</div>`;
  }
  const editing = mine && state.chatEdit === p.id + ':' + i;
  const shot = (f, k) => `<figure class="chat-shot">
      <a href="${f.url}" target="_blank" rel="noopener"><img src="${f.url}" alt="${escapeHtml(f.name)}"></a>
      <figcaption>${escapeHtml(f.name)}</figcaption>
      ${editing ? `<button type="button" class="btn small danger" data-act="chatrmfile" data-pid="${p.id}" data-i="${i}" data-k="${k}">Remove</button>` : ''}
      ${role === 'owner' && !editing ? (f.shared ? `<span class="pill g">${icon('check', 11)} Shared with workers</span>` : `<button type="button" class="btn small" data-act="shareref" data-pid="${p.id}" data-i="${i}" data-k="${k}">Send to workers</button>`) : ''}
    </figure>`;
  const shots = files.length ? `<div class="chat-shots">${files.map(shot).join('')}</div>` : '';
  const stamp = `<small>${m[0] === 'o' ? 'Finets Sculpture Arts' : p.client} · ${m[2]}${m[4] ? ` · <button type="button" class="edited-tag" data-act="chatorig" data-k="${p.id}:${i}">edited</button>` : ''}</small>${m[4] && state.chatOrig === p.id + ':' + i ? `<div class="msg-orig">Before edit: ${m[5] ? escapeHtml(m[5]) : '(no text)'}</div>` : ''}`;
  if (editing)
    return `<div class="msg me">
      <form class="chat-edit" data-form="chatedit" data-pid="${p.id}" data-i="${i}">
        <input id="chatedit" value="${escapeHtml(m[1])}" aria-label="Edit message" autocomplete="off">
        <button class="btn small primary">Save</button>
        <button type="button" class="btn small" data-act="chatcanceledit">Cancel</button>
      </form>
      ${shots}
    </div>`;
  const tools = mine
    ? `<span class="msg-tools"><button type="button" data-act="chatedit" data-pid="${p.id}" data-i="${i}">Edit</button><button type="button" data-act="chatdelete" data-pid="${p.id}" data-i="${i}">Delete</button></span>`
    : '';
  return `<div class="msg ${mine ? 'me' : ''}">
    ${m[1] ? escapeHtml(m[1]) : ''}
    ${shots}
    ${stamp}${tools}
  </div>`;
};

const chatDraftHtml = () =>
  state.chatDraft.length
    ? `<div class="chat-draft">${state.chatDraft.map((f, i) => `<span class="draft-chip"><img src="${f.url}" alt=""><em>${escapeHtml(f.name)}</em><button type="button" data-act="chatunattach" data-i="${i}" aria-label="Remove ${escapeHtml(f.name)}">×</button></span>`).join('')}</div>`
    : '';

function commissionDetail(p, role, options = {}) {
  const T =
    role === 'owner'
      ? [
          ['progress', 'Progress'],
          ['messages', 'Messages'],
          ['concept', '3D concept'],
          ['quotation', 'Quotation'],
          ['audit', 'Audit trail'],
        ]
      : [
          ['progress', 'Progress'],
          ['messages', 'Messages'],
          ['concept', '3D concept'],
          ['quotation', 'Quotation'],
          ['docs', 'Documents'],
        ];
  if (!T.find((t) => t[0] === state.tab)) state.tab = 'progress';
  let b = '';
  if (state.tab === 'progress') {
    b = `<div class="card">
      ${phaseBarHtml(p)}
    </div>`;
    if (p.phase >= 3)
      b += `<div class="card">
        <div class="card-header">
          <div>
            <h3>Production stages</h3>
            <div class="subtitle">
              Each stage needs a worker photo before it can be marked complete
            </div>
          </div>
          ${p.delay && role === 'owner' ? pill(p.delay, 'r') : ''}
        </div>
        <div class="stg">
          ${STAGES.map((s, i) => `<div class="${i < p.stage ? 'done' : i === p.stage ? 'cur' : ''}"><b>${s}</b>${i < p.stage ? 'Complete' : i === p.stage ? (p.phase === 4 ? 'QA rework' : 'In progress') : 'Waiting'}
        </div>`).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card-header">
          <div>
            <h3>Milestone photos</h3>
            <div class="subtitle">
              Uploaded by the workshop team
            </div>
          </div>
          ${pill(p.photos + ' photos', 'a')}
        </div>
        ${
    p.photos
      ? `<div class="photos">
          ${Array.from(
          {
            length: Math.min(p.photos, 6),
          },
          (_, i) =>
            `<figure>
            <div class="ph">
              ${silhouette(p.k)}
            </div>
            <figcaption>${STAGES[Math.min(i, 4)]} · ${['Sep 20', 'Sep 24', 'Sep 29', 'Oct 2', 'Oct 4', 'Oct 6'][i]}</figcaption>
          </figure>`,
        ).join('')}
        </div>`
      : '<p class="muted">Photos appear here after the first stage update.</p>'
  }
      </div>`;
    else
      b += `<div class="card">
        <h3>What happens next</h3>
        <p class="muted" style="margin-top:6px;max-width:60ch">${p.phase === 0 ? 'The owner reviews your inquiry, then uploads a 3D concept for you to approve.' : p.phase === 1 ? 'Review the 3D concept, send revision notes, or approve it. A quotation follows your approval.' : p.phase >= 3 && p.stage >= 1 ? 'Design locked: 3D printing has started, so the pose can no longer be changed. Replacing the pose now means the sculpture is produced all over again, as a new project.' : 'Production is scheduled after you accept the quotation. Warehouse workers are notified automatically.'}</p>
      </div>`;
    b += `<div class="card">
      <div class="row" style="justify-content:space-between">
        <div>
          <h3>Delivery</h3>
          <div class="subtitle">
            Target date ${p.due} · shipped by courier with a manually entered waybill number
          </div>
        </div>
        ${pill(p.phase >= 5 ? 'Waybill added' : 'Waybill not yet added', '')}
      </div>
    </div>`;
  }
  if (state.tab === 'messages') {
    const th = state.msgs[p.id] || [];
    b = `<div class="card">
      <div class="card-header">
        <div>
          <h3>Project chat · ${p.id}</h3>
          <div class="subtitle">
            Private thread between you and the studio
          </div>
        </div>
      </div>
      <div class="chat" id="chat">
        ${th.map((m, i) => chatBubble(m, i, p, role)).join('') || '<p class="muted">No messages yet. Say hello, or attach a reference image.</p>'}
      </div>
      ${chatDraftHtml()}
      <form class="composer" data-form="chat">
        <input type="file" id="chatfile" data-act="chatfiles" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden>
        <button type="button" class="btn attach" data-act="chatattach" aria-label="Attach images" title="Attach images (up to 25 MB each)">${icon('img', 16)}</button>
        <input id="chatin" placeholder="Write a message or attach a reference" aria-label="Message" autocomplete="off"><button class="btn primary" aria-label="Send">${icon('send', 16)}</button>
      </form>
    </div>`;
  }
  if (state.tab === 'concept') {
    if (p.ver === '—')
      b = `<div class="card">
        <h3>No 3D concept yet</h3>
        <p class="muted" style="margin:6px 0 14px">${role === 'owner' ? 'Upload an .obj or .stl file to start concept review.' : 'The owner will upload a concept after reviewing your inquiry. You will get an alert.'}</p>
        ${role === 'owner' ? `<button class="btn primary" data-act="upload" data-pid="${p.id}">${icon('upload', 15)}Upload 3D concept</button>` : ''}
      </div>`;
    else
      b = `<div class="grid cols-2-1">
        <div class="card">
          ${viewerHtml(p)}
        </div>
        <div style="display:flex;flex-direction:column;gap:16px;min-width:0">
          <div class="card">
            <div class="card-header" style="margin-bottom:8px">
              <h3>Version history</h3>
              ${pill(p.concept === 'approved' ? 'Approved' : 'Awaiting sign-off', p.concept === 'approved' ? 'g' : 'a')}
            </div>
            <div class="list">
              ${conceptVersions(
        p,
      )
        .map((v) => {
          const cur = viewedVersion(p) === v[0],
            ok = !p.meshes || p.meshes[v[0]];
          return `<div>
                <div class="icon-badge a">
                  ${icon('cube', 14)}
                </div>
                <div class="item-text">
                  <b>${v[0]} · ${v[1]}${v[0] === p.ver ? ' · latest' : ''}</b><small>${v[3]}</small>
                </div>
                ${cur ? pill('Viewing', 'g') : ok ? `<button class="btn small" data-act="vver" data-pid="${p.id}" data-v="${v[0]}">View</button>` : `<small class="muted">No file</small>`}
              </div>`;
        })
        .join('')}
            </div>
          </div>
          <div class="card">
            <h3 style="margin-bottom:10px">Sign-off</h3>
            ${p.concept === 'pending' ? (role === 'client' ? `<div class="row">
              <button class="btn primary" data-act="approve" data-pid="${p.id}">${icon('check', 15)}Approve concept</button><button class="btn" data-act="revise" data-pid="${p.id}">Send revision notes</button>
            </div>` : `<p class="muted">Waiting for the client to approve ${p.ver}.</p>`) : p.concept === 'draft' ? `<p class="muted">Draft concept for the studio. It is not shared with a client yet.</p>` : `<p class="muted">Signed off with timestamp. The manager has been notified to prepare the quotation.</p>`}${role === 'owner' ? `<div style="margin-top:12px">
              <button class="btn" data-act="upload" data-pid="${p.id}">${icon('upload', 15)}Upload new version</button>
            </div>` : ''}
          </div>
        </div>
      </div>`;
  }
  if (state.tab === 'quotation') {
    const q = p.quote;
    if (q) {
      const mk = Math.round(((q.mat + q.lab) * q.pct) / 100),
        tot = quoteTotal(q);
      b = `<div class="grid cols-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h3>Quotation · ${p.id}</h3>
              <div class="subtitle">
                Linked to approved concept ${p.ver}
              </div>
            </div>
            ${pill(q.st === 'accepted' ? 'Accepted' : q.st === 'rejected' ? 'Under revision' : 'Awaiting client approval', q.st === 'accepted' ? 'g' : q.st === 'rejected' ? 'r' : 'a')}
          </div>
          <div class="sum">
            <div>
              <span>Estimated material cost</span><span class="mono">${formatPeso(q.mat)}</span>
            </div>
            <div>
              <span>Estimated labor cost</span><span class="mono">${formatPeso(q.lab)}</span>
            </div>
            <div>
              <span>Overhead markup (${q.pct}%)</span><span class="mono">${formatPeso(mk)}</span>
            </div>
            <div class="tot">
              <span>Total price</span><span class="mono">${formatPeso(tot)}</span>
            </div>
          </div>
          <p class="hint" style="margin-top:10px">Payment is handled outside this site through eBay or PayPal buyer protection.</p>
        </div>
        <div class="card">
          <h3 style="margin-bottom:8px">${q.st === 'accepted' ? 'Signed off' : 'Decision'}</h3>
          ${q.st === 'accepted' ? `<p class="muted">Accepted and approved for production. Warehouse workers were notified.</p>` : role === 'client' ? `<p class="muted" style="margin-bottom:12px">Production cannot start until you accept. If you reject, add notes so the owner can revise.</p>
          <div class="row">
            <button class="btn primary" data-act="accept" data-pid="${p.id}">${icon('check', 15)}Accept quotation</button><button class="btn danger" data-act="reject" data-pid="${p.id}">Reject with notes</button><button class="btn" data-act="negotiate" data-pid="${p.id}">Negotiate size or quantity</button>
          </div>` : `<p class="muted">Status locked as pending customer approval. The order stays out of production until the client signs off.</p>`}
        </div>
      </div>`;
    } else if (role === 'owner')
      b = `<div class="card">
        <div class="card-header">
          <div>
            <h3>Create quotation · ${p.id}</h3>
            <div class="subtitle">
              Total = material + labor + overhead markup
            </div>
          </div>
        </div>
        <form class="form" data-form="quote" data-pid="${p.id}">${field(
        'qm',
        'Estimated material cost (₱)',
        inputHtml('qm', 'number', 'e.g. 14000'),
        {
          req: 1,
        },
      )}${field('ql', 'Estimated labor cost (₱)', inputHtml('ql', 'number', 'e.g. 168000'), {
        req: 1,
      })}${field('qp', 'Overhead markup (%)', inputHtml('qp', 'number', '20', '20'), {
        req: 1,
      })}${field('qd', 'Target completion date', inputHtml('qd', 'date', '', ''), {})}
        <div class="formfoot">
          <span class="hint" id="qtot" style="margin-right:auto"></span><button class="btn primary">Issue quotation</button>
        </div>
      </form>
      </div>`;
    else
      b = `<div class="card">
        <h3>No quotation yet</h3>
        <p class="muted" style="margin-top:6px">Quotations are issued after you approve the 3D concept. You will get an alert when it is ready.</p>
      </div>`;
  }
  if (state.tab === 'docs')
    b = `<div class="card">
      <div class="card-header">
        <h3>Documents</h3>
      </div>
      <div class="list">
        ${[
      ['Quotation', p.quote ? 'Available' : 'Not issued yet'],
      ['Concept approval record', p.concept === 'approved' ? 'Available' : 'Pending sign-off'],
      ['Certificate of Authenticity', 'Available after final QA and delivery'],
    ]
      .map(
        (d) =>
          `<div>
          <div class="icon-badge ${d[1] === 'Available' ? 'g' : ''}">${icon(d[1] === 'Available' ? 'file' : 'lock', 14)}
        </div>
        <div class="item-text">
          <b>${d[0]}</b><small>${d[1]}</small>
        </div>
      </div>`,
      )
      .join('')}
      </div>
    </div>`;
  if (state.tab === 'audit')
    b = `<div class="card">
      <div class="card-header">
        <div>
          <h3>Audit trail · ${p.id}</h3>
          <div class="subtitle">
            Every action under one Project ID
          </div>
        </div>
      </div>
      <div class="tl">
        ${(p.id === 'PRJ-001' ? AUDIT_TRAIL : AUDIT_TRAIL.slice(0, Math.max(1, p.phase * 2))).map((a) => `<div>
          <span class="d">${a[0].replace(', 2026', '')}</span><span class="pt"><i></i></span><span><b>${a[1]}</b><small>${a[2]}</small></span>
        </div>`).join('')}
      </div>
    </div>`;
  const hideTabs = options.hideTabs && b.trimStart().startsWith('<div class="grid');
  const tabBar = hideTabs
    ? ''
    : `<div class="tabs" role="tablist">
    ${T.map((t) => `<button role="tab" data-act="tab" data-v="${t[0]}" aria-selected="${state.tab === t[0]}">${t[1]}</button>`).join('')}
  </div>`;
  return tabBar + b;
}

const negotiateModal = (p) =>
  noteModal(
    'Negotiate size or quantity',
    `${p.id} · currently ${p.size}${p.pieces ? ' · ' + p.pieces + ' piece' + (p.pieces > 1 ? 's' : '') : ''}. The Owner replies in the project chat and can issue a new quotation.`,
    `<form class="form" data-form="negotiate" data-pid="${p.id}" novalidate style="grid-template-columns:1fr">${field(
      'ns',
      'Height you would like (cm)',
      inputHtml('ns', 'number', `${MIN_HEIGHT_CM} or more`),
      {
        hint: 'Minimum 3 feet (91 cm). There is no upper limit.',
      },
    )}${field('nq', 'Number of pieces you would like', inputHtml('nq', 'number', 'e.g. 3'), {
      hint: 'There is no limit to the number of designs or pieces.',
    })}${field('nn', 'Message to the Owner', `<textarea id="nn" name="nn" placeholder="Anything that helps the Owner adjust the quotation"></textarea>`)}
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Send to Owner</button>
    </div>
    </form>`,
  );

Object.assign(actions, {
  negotiate: (a) => openModal(negotiateModal(getProject(a.dataset.pid))),
});

Object.assign(formHandlers, {
  negotiate: (f) => {
    const p = getProject(f.dataset.pid);
    const height = fieldValue(f, 'ns');
    const pieces = fieldValue(f, 'nq');
    let ok = true;
    if (height && +height < MIN_HEIGHT_CM) {
      setFieldError(f, 'ns', `The studio does not accept sculptures under 3 feet (${MIN_HEIGHT_CM} cm).`);
      ok = false;
    }
    if (pieces && !(+pieces >= 1)) {
      setFieldError(f, 'nq', 'Enter at least 1 piece.');
      ok = false;
    }
    if (!height && !pieces) {
      setFieldError(f, 'ns', 'Enter a new height, a new number of pieces, or both.');
      ok = false;
    }
    if (!ok) return;
    const asks = [height ? `height ${height} cm` : '', pieces ? `${pieces} piece${+pieces > 1 ? 's' : ''}` : ''].filter(Boolean);
    const note = fieldValue(f, 'nn');
    (state.msgs[p.id] = state.msgs[p.id] || []).push(['c', `Can we negotiate? I would like ${asks.join(' and ')}.${note ? ' ' + note : ''}`, 'Just now']);
    closeModal();
    keepScrollPosition(render);
    showToast('Sent to the Owner · you will hear back in the project chat');
  },
});
