const findStaff = (id) => STAFF.find((s) => s.id === id) || STAFF[0];

const staffLabel = (s) => (s.no ? s.n + ' · ' + s.no : s.n);

const currentStaffId = () => (state.role === 'owner' ? (state.who === 'Manager' ? 'manager' : 'owner') : 'w07');

const timeNow = () =>
  new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

function createTeamChatState() {
  let n = 0;
  const m = (sid, t, at) => ({
    id: ++n,
    sid,
    t,
    at,
    img: '',
  });
  const tm = (t) => STAFF.filter((s) => s.team === t).map((s) => s.id),
    base = ['owner', 'manager'];
  const prj = (id) => {
    const p = getProject(id);
    return base.concat(tm(p && p.team ? p.team : 'Team A'));
  };
  const G = [
    {
      id: 'all',
      name: 'Workshop team',
      kind: 'all',
      mem: STAFF.map((s) => s.id),
      by: 'owner',
    },
    {
      id: 'ta',
      name: 'Team A',
      kind: 'team',
      mem: base.concat(tm('Team A')),
      by: 'manager',
    },
    {
      id: 'tb',
      name: 'Team B',
      kind: 'team',
      mem: base.concat(tm('Team B')),
      by: 'manager',
    },
    {
      id: 'tc',
      name: 'Team C',
      kind: 'team',
      mem: base.concat(tm('Team C')),
      by: 'manager',
    },
    {
      id: 'w07',
      name: 'M. Santos · W-07',
      kind: 'dm',
      mem: ['owner', 'manager', 'w07'],
      by: 'owner',
    },
  ].concat(
    ['PRJ-001', 'PRJ-003', 'PRJ-004', 'PRJ-005'].map((id) => {
      const p = getProject(id);
      return {
        id,
        name: id + (p ? ' · ' + p.item : ''),
        kind: 'project',
        mem: prj(id),
        by: 'manager',
      };
    }),
  );
  return {
    n: 200,
    g: G,
    gn: 0,
    pend: '',
    tab: 'chat',
    c: 'all',
    m: {
      all: [
        m('manager', 'Reminder: tick the resin usage checklist at the end of every shift.', 'Mon 8:10 AM'),
        m('w03', 'Noted. Team B restocked the masking tape this morning.', 'Mon 8:24 AM'),
      ],
      w07: [
        m('w07', 'PRJ-001 3D printing is paused. Resin is below the threshold.', 'Wed 3:12 PM'),
        m('owner', 'Restock is ordered. Move Team A to PRJ-005 painting until it arrives.', 'Wed 3:20 PM'),
      ],
      ta: [
        m('w01', 'Printer 2 is free this afternoon.', 'Tue 1:02 PM'),
        m('manager', 'Thanks. Team A, please queue PRJ-003 on it.', 'Tue 1:10 PM'),
      ],
      tb: [m('w05', 'Painting booth is free after lunch.', 'Tue 11:40 AM')],
      tc: [],
      'PRJ-001': [m('manager', 'Printing stays paused until the resin delivery arrives.', 'Wed 3:30 PM')],
      'PRJ-003': [],
      'PRJ-004': [
        m(
          'manager',
          'QA failed on the left shoulder joint. Please reprint it and upload a photo when done.',
          'Tue 4:05 PM',
        ),
        m('w06', 'Understood. Reprint starts tomorrow morning.', 'Tue 4:30 PM'),
      ],
      'PRJ-005': [],
    },
  };
}

const teamNames = () => ['Team A', 'Team B', 'Team C'];

const GROUP_KINDS = {
  all: 'Everyone',
  team: 'Team group',
  group: 'Group',
  project: 'Project group',
  dm: 'Direct message',
};

const visibleChats = () => {
  const T = state.tm;
  return state.role === 'owner' ? T.g : T.g.filter((g) => g.mem.includes('w07'));
};

const chatName = (g) => (g.kind === 'dm' && state.role === 'worker' ? 'Owner / Manager' : g.name);

const isChatAdmin = (g, id) => id === 'owner' || id === 'manager' || id === g.by;

const canManageChat = (g) =>
  g.kind !== 'all' && g.kind !== 'dm' && (state.role === 'owner' || g.by === currentStaffId());

const postSystemMessage = (gid, t) => {
  state.tm = state.tm || createTeamChatState();
  const T = state.tm;
  (T.m[gid] = T.m[gid] || []).push({
    id: ++T.n,
    sys: 1,
    t,
    at: timeNow(),
  });
};

const quickReplies = (r) =>
  r === 'worker'
    ? ['Done', 'Need materials', 'Running late', 'Need help']
    : ['Received', 'Please send a photo', 'Reprioritized', 'Call me when free'];

function renderTeamChat() {
  const r = state.role;
  state.tm = state.tm || createTeamChatState();
  const T = state.tm,
    vis = visibleChats();
  if (!vis.some((g) => g.id === T.c)) T.c = vis[0].id;
  const g = vis.find((x) => x.id === T.c),
    th = T.m[g.id] || [],
    ph = th.filter((x) => x.img);
  const me = currentStaffId(),
    mine = (m) => m.sid === me;
  const p = /^PRJ/.test(g.id) ? getProject(g.id) : null;
  const info = p
    ? `<div class="tmin">
      <span>${p.stage >= 0 ? STAGES[p.stage] : PHASES[Math.max(0, (p.phase || 1) - 1)]}</span><span>Due ${p.due}</span><span>Mold ${p.mold}</span>${pill(p.pri, p.pri === 'High' ? 'r' : p.pri === 'Medium' ? 'a' : 'g')}
    </div>`
    : '';
  setTimeout(() => {
    const c = query('#chat');
    if (c) c.scrollTop = c.scrollHeight;
  }, 0);
  const bubble = (m) => {
    if (m.sys) return `<div class="msys">
      ${escapeHtml(m.t)} · ${m.at}
    </div>`;
    const s = findStaff(m.sid);
    return `<div class="msg ${mine(m) ? 'me' : ''}">${m.img ? `<img class="tmimg" src="${IMG[m.img]}" alt="Photo sent by ${escapeHtml(staffLabel(s))}" data-act="tmview" data-v="${m.id}">` : ''}${m.t ? escapeHtml(m.t) : ''}<small>${escapeHtml(staffLabel(s))} · ${m.at}${mine(m) || r === 'owner' ? `<button class="tmdel" data-act="tmdel" data-v="${m.id}" aria-label="Delete message">${icon('trash', 14)}Delete</button>` : ''}</small>
    </div>`;
  };
  const secs = [
    ['Channels', 'all'],
    ['Teams', 'team'],
    ['Groups', 'group'],
    ['Work orders', 'project'],
    ['Direct', 'dm'],
  ];
  const list = secs
    .map((sc) => {
      const L = vis.filter((x) => x.kind === sc[1]);
      if (!L.length) return '';
      return `<div class="tmg">
        ${sc[0]}
      </div>
      ${L.map((c) => {
        const l = (T.m[c.id] || []).filter((x) => !x.sys).slice(-1)[0];
        return `<button class="tmi" data-act="tconv" data-v="${c.id}" aria-current="${c.id === g.id}"><b>${escapeHtml(chatName(c))}</b><small>${c.mem.length} people${l ? ' · ' + escapeHtml(l.t || 'Photo') : ''}</small></button>`;
      }).join('')}`;
    })
    .join('');
  const rm = canManageChat(g);
  const mem = `<div class="mlist">
    ${g.mem
    .map((id) => {
      const s = findStaff(id),
        you = id === me;
      return `<div class="mrow">
      <span class="mav" aria-hidden="true">${initials(s.n)}</span>
      <div class="item-text">
        <b>${escapeHtml(staffLabel(s))}${you ? ' <span class="subtag">You</span>' : ''}${isChatAdmin(g, id) ? ' <span class="pill a">Admin</span>' : ''}</b><small>${s.role || 'Worker'}${s.team ? ' · ' + s.team : ''}</small>
      </div>
      ${rm && id !== 'owner' && !you ? `<button class="btn small danger" data-act="tmrm" data-v="${id}" aria-label="Remove ${escapeHtml(s.n)} from the group">Remove</button>` : ''}
    </div>`;
    })
    .join('')}
  </div>
  <div class="row" style="margin-top:14px">
    ${rm ? `<button class="btn primary" data-act="tgadd">${icon('plus', 15)}Add people</button>` : ''}${(g.kind === 'group' || g.kind === 'team' || g.kind === 'project') && r === 'worker' && g.by !== 'manager' && g.by !== 'owner' ? `<button class="btn danger" data-act="tgleave">Leave group</button>` : ''}
  </div>
  <p class="hint" style="margin-top:10px">${g.kind === 'all' ? 'Everyone in the workshop is in this channel.' : g.kind === 'dm' ? 'A private message between the owner, the manager and one worker.' : 'The owner and the manager can always see work groups. ' + (rm ? 'You can add or remove people.' : 'Ask the group admin to add someone.')}</p>`;
  return `<div class="page-title">
    <div>
      <h2>Team chat</h2>
      <p>Work messages between the owner, the manager and the workers, so job talk stays out of Facebook, Instagram and Gmail.</p>
    </div>
    <button class="btn primary" data-act="tgnew">${icon('plus', 15)}New group</button>
  </div>
  <div class="tm">
    <div class="card tml">
      ${list}
    </div>
    <div class="card tmc">
      <div class="card-header">
        <div>
          <h3>${escapeHtml(chatName(g))}</h3>
          <div class="subtitle">
            ${GROUP_KINDS[g.kind]} · ${g.mem.length} people · work messages only
          </div>
        </div>
        <div class="seg" role="group" aria-label="Chat view">
          <button data-act="tmtab" data-v="chat" aria-pressed="${T.tab === 'chat'}">Chat</button><button data-act="tmtab" data-v="photos" aria-pressed="${T.tab === 'photos'}">Photos (${ph.length})</button><button data-act="tmtab" data-v="people" aria-pressed="${T.tab === 'people'}">Members (${g.mem.length})</button>
        </div>
      </div>
      ${info}
 ${
   T.tab === 'people'
     ? mem
     : T.tab === 'photos'
       ? `<div class="tmgal">
        ${ph.map((m) => `<button class="tmph" data-act="tmview" data-v="${m.id}" aria-label="Open photo from ${escapeHtml(findStaff(m.sid).n)}"><img src="${IMG[m.img]}" alt=""><small>${escapeHtml(findStaff(m.sid).n)} · ${m.at}</small></button>`).join('') || '<p class="muted">No photos in this conversation yet. Use the camera button in Chat to add one.</p>'}
      </div>`
       : `<div class="chat" id="chat">
        ${th.map(bubble).join('') || '<p class="muted">No messages yet. Start the conversation.</p>'}
      </div>
      <div class="tmq">
        ${quickReplies(r)
   .map((q) => `<button class="btn small" data-act="tmquick" data-v="${q}">${q}</button>`)
   .join('')}
      </div>
      ${T.pend ? `<div class="tmpend">
        <img src="${IMG[T.pend]}" alt="Photo to send"><button class="btn small" data-act="tmpclr">${icon('x', 14)}Remove photo</button>
      </div>` : ''}
      <form class="composer tmcomp" data-form="team">
        <label class="btn tmcam" aria-label="Add a photo">${icon('camera', 20)}<input type="file" accept="image/*" capture="environment" data-act="tmph" hidden></label><input id="tmin" placeholder="Write a work message" aria-label="Message" autocomplete="off"><button class="btn primary" aria-label="Send">${icon('send', 18)}</button>
      </form>`
 }
    </div>
  </div>`;
}

function postMessage(t, img) {
  const T = (state.tm = state.tm || createTeamChatState());
  (T.m[T.c] = T.m[T.c] || []).push({
    id: ++T.n,
    sid: currentStaffId(),
    t,
    at: timeNow(),
    img: img || '',
  });
}

const peoplePicker = (ex) => {
  const L = STAFF.filter((s) => !ex.includes(s.id));
  return `<div class="chips tgq" role="group" aria-label="Pick a whole team">
    ${teamNames()
    .map((t) => `<button type="button" data-act="tgteam" data-v="${t}">${t}</button>`)
    .join(
      '',
    )}<button type="button" data-act="tgteam" data-v="all">All workers</button>
  </div>
  <div class="mpick">
    ${L.map((s) => `<label class="mck"><input type="checkbox" name="mem" value="${s.id}" data-team="${s.team || ''}"><span>${escapeHtml(staffLabel(s))}</span><small>${s.team || s.role}</small></label>`).join('')}
  </div>`;
};

const newGroupModal = () =>
  `<h3>New group chat</h3>
  <div class="subtitle">
    Make a team group or a group for one project, then choose who is in it. You are added automatically.
  </div>
  <form class="form" data-form="tgroup" novalidate>
    ${field(
    'gn',
    'Group name',
    inputHtml('gn', 'text', 'e.g. Painting crew, PRJ-003 printing'),
    {
      req: 1,
      w: 1,
    },
  )}${field('gk', 'Type', selectHtml('gk', ['Team group', 'Project group', 'Other group']))}${field('gp', 'Linked project (optional)', selectHtml('gp', ['None'].concat(productionProjects().map((p) => p.id))))}
    <div class="f w" data-f="gm">
      <label>Members <b>*</b></label>${peoplePicker([currentStaffId()])}
      <div class="err">
        ${icon('alert', 13)}<span></span>
      </div>
    </div>
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Create group</button>
    </div>
  </form>`;

const addPeopleModal = (g) =>
  `<h3>Add people</h3>
  <div class="subtitle">
    Choose who to add to ${escapeHtml(chatName(g))}.
  </div>
  <form class="form" data-form="tgadd" novalidate>
    <div class="f w" data-f="gm">
      <label>People</label>${peoplePicker(g.mem)}
      <div class="err">
        ${icon('alert', 13)}<span></span>
      </div>
    </div>
    <div class="formfoot">
      <button type="button" class="btn" data-act="closeov">Cancel</button><button class="btn primary">Add to group</button>
    </div>
  </form>`;

Object.assign(actions, {
  tconv: (a) => {
    state.tm = state.tm || createTeamChatState();
    state.tm.c = a.dataset.v;
    state.tm.tab = 'chat';
    keepScrollPosition(render);
  },
  tmtab: (a) => {
    state.tm.tab = a.dataset.v;
    keepScrollPosition(render);
  },
  tmquick: (a) => {
    postMessage(a.dataset.v);
    keepScrollPosition(render);
  },
  tmpclr: () => {
    state.tm.pend = '';
    keepScrollPosition(render);
  },
  tmview: (a) => {
    const m = Object.values(state.tm.m)
      .flat()
      .find((x) => String(x.id) === a.dataset.v);
    if (!m || !m.img) return;
    openModal(
      `<img src="${IMG[m.img]}" alt="Photo from ${escapeHtml(findStaff(m.sid).n)}" style="width:100%;max-height:70vh;object-fit:contain;border-radius:10px">
      <p class="muted" style="margin:10px 0 0">${escapeHtml(staffLabel(findStaff(m.sid)))} · ${m.at}</p>
      <div class="row" style="margin-top:12px;justify-content:flex-end">
        <button class="btn" data-act="closeov">Close</button>
      </div>`,
    );
  },
  tmdel: (a) =>
    openModal(
      `<h3>Delete this message?</h3>
      <div class="subtitle">
        It will be removed for everyone in this conversation.
      </div>
      <div class="row" style="margin-top:16px;justify-content:flex-end">
        <button class="btn" data-act="closeov">Keep it</button><button class="btn danger" data-act="tmdelok" data-v="${a.dataset.v}">Delete</button>
      </div>`,
    ),
  tmdelok: (a) => {
    const T = state.tm;
    for (const k in T.m) T.m[k] = T.m[k].filter((x) => String(x.id) !== a.dataset.v);
    closeModal();
    keepScrollPosition(render);
    showToast('Message deleted');
  },
  tgnew: () => {
    state.tm = state.tm || createTeamChatState();
    openModal(newGroupModal());
  },
  tgadd: () => {
    const T = state.tm,
      g = T.g.find((x) => x.id === T.c);
    openModal(addPeopleModal(g));
  },
  tgteam: (a) => {
    const v = a.dataset.v,
      bx = [...document.querySelectorAll('#modal input[name="mem"]')].filter((i) =>
        v === 'all' ? i.dataset.team : i.dataset.team === v,
      );
    const on = bx.length && bx.every((i) => i.checked);
    bx.forEach((i) => (i.checked = !on));
  },
  tmrm: (a) => {
    const T = state.tm,
      g = T.g.find((x) => x.id === T.c),
      s = findStaff(a.dataset.v);
    g.mem = g.mem.filter((x) => x !== a.dataset.v);
    postSystemMessage(g.id, `${s.n} was removed by ${findStaff(currentStaffId()).n}`);
    keepScrollPosition(render);
    showToast(`${s.n} removed from the group`);
  },
  tgleave: () => {
    const T = state.tm,
      g = T.g.find((x) => x.id === T.c);
    g.mem = g.mem.filter((x) => x !== 'w07');
    postSystemMessage(g.id, 'M. Santos left the group');
    T.c = 'all';
    T.tab = 'chat';
    keepScrollPosition(render);
    showToast('You left the group');
  },
});

Object.assign(changeHandlers, {
  tmph: async (a) => {
    const f = a.files[0];
    a.value = '';
    if (!f) return;
    if (!/^image\//.test(f.type)) return showToast('Please choose a photo');
    try {
      state.tm.pend = await readImageFile(f);
      keepScrollPosition(render);
      setTimeout(() => {
        const i = query('#tmin');
        i && i.focus();
      }, 50);
    } catch (_) {
      showToast('Could not read that photo');
    }
  },
});

Object.assign(formHandlers, {
  team: (f) => {
    const t = fieldValue(f, 'tmin'),
      T = state.tm;
    if (!t && !T.pend) return;
    postMessage(t, T.pend);
    T.pend = '';
    keepScrollPosition(render);
    const i = query('#tmin');
    i && i.focus();
  },
  tgroup: (f) => {
    const T = state.tm,
      nm = fieldValue(f, 'gn'),
      picked = [...f.querySelectorAll('input[name="mem"]:checked')].map((i) => i.value);
    let bad = false;
    if (!nm) {
      setFieldError(f, 'gn', 'Give the group a name.');
      bad = true;
    }
    if (!picked.length) {
      setFieldError(f, 'gm', 'Pick at least one person to add.');
      bad = true;
    }
    if (bad) return;
    const k = fieldValue(f, 'gk'),
      pj = fieldValue(f, 'gp'),
      me = currentStaffId(),
      kind = k === 'Team group' ? 'team' : k === 'Project group' ? 'project' : 'group';
    const mem = [...new Set([me, 'owner', 'manager'].concat(picked))];
    const id = 'g' + ++T.gn;
    T.g.push({
      id,
      name: nm + (pj && pj !== 'None' ? ' · ' + pj : ''),
      kind,
      mem,
      by: me,
    });
    T.m[id] = [];
    postSystemMessage(
      id,
      `${findStaff(me).n} created the group with ${picked.length} ${picked.length > 1 ? 'people' : 'person'}`,
    );
    T.c = id;
    T.tab = 'chat';
    closeModal();
    render();
    showToast('Group created');
  },
  tgadd: (f) => {
    const T = state.tm,
      g = T.g.find((x) => x.id === T.c),
      picked = [...f.querySelectorAll('input[name="mem"]:checked')].map((i) => i.value);
    if (!picked.length) {
      setFieldError(f, 'gm', 'Pick at least one person to add.');
      return;
    }
    g.mem = g.mem.concat(picked);
    postSystemMessage(g.id, `${findStaff(currentStaffId()).n} added ${picked.map((i) => findStaff(i).n).join(', ')}`);
    T.tab = 'people';
    closeModal();
    render();
    showToast(`${picked.length} added to ${chatName(g)}`);
  },
});
