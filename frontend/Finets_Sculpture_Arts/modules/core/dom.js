const query = (s, r = document) => r.querySelector(s);

const fieldValue = (f, id) => {
  const e = f.querySelector('#' + id);
  return e ? e.value.trim() : '';
};

const keepScrollPosition = (fn) => {
  const y = window.scrollY;
  fn();
  window.scrollTo(0, y);
};

function showToast(m) {
  state.toast = m;
  const t = query('#toast');
  t.textContent = m;
  t.hidden = false;
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => {
    t.hidden = true;
  }, 3200);
}

function openModal(h) {
  state.modal = h;
  query('#modal').innerHTML =
    `<div class="ov" data-act="closeov">
      <div class="md" role="dialog" aria-modal="true">
        ${h}
      </div>
    </div>`;
}

function closeModal() {
  state.modal = null;
  query('#modal').innerHTML = '';
}

function setFieldError(form, id, msg) {
  const f = form.querySelector(`[data-f="${id}"]`);
  if (!f) return;
  f.classList.add('bad');
  f.querySelector('.err span').textContent = msg;
}

function clearFieldErrors(form) {
  form.querySelectorAll('.f.bad').forEach((f) => f.classList.remove('bad'));
}

const isUnselected = (v) => !v || /^Select/.test(v);
