const SESSION_KEY = 'finets-session';

const SESSION_DATA = {
  STATUES,
  PROJECTS,
  MATERIALS,
  SUPPLIERS,
  MOLDS,
  QA_LOG,
  CUSTOMERS,
  AUDIT_TRAIL,
  NOTIFICATIONS,
  PAINT_QUEUE,
  STAFF,
  WORKER_TEAMS,
  COLLECTIONS,
  SOLD_COUNT,
};

const encodeValue = (key, value) => (value instanceof Set ? { __set: [...value] } : value);
const decodeValue = (key, value) => (value && value.__set ? new Set(value.__set) : value);

function replaceContents(target, source) {
  if (Array.isArray(target)) {
    target.length = 0;
    target.push(...source);
    return;
  }
  Object.keys(target).forEach((k) => delete target[k]);
  Object.assign(target, source);
}

function saveSession() {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ state, data: SESSION_DATA }, encodeValue));
  } catch (e) {
    try {
      const lean = { ...state, chatDraft: [], msgs: stripChatImages(state.msgs) };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ state: lean, data: SESSION_DATA }, encodeValue));
    } catch (e2) {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }
}

const stripChatImages = (msgs) =>
  Object.fromEntries(
    Object.entries(msgs).map(([pid, thread]) => [
      pid,
      thread.map((m) => (m[3] && m[3].length ? [m[0], m[1], m[2], [], m[4], m[5], m[6]] : m)),
    ]),
  );

function restoreSession() {
  let saved;
  try {
    saved = JSON.parse(sessionStorage.getItem(SESSION_KEY), decodeValue);
  } catch (e) {
    return;
  }
  if (!saved) return;
  Object.assign(state, saved.state);
  Object.keys(SESSION_DATA).forEach((name) => saved.data[name] && replaceContents(SESSION_DATA[name], saved.data[name]));
}

addEventListener('pagehide', saveSession);
