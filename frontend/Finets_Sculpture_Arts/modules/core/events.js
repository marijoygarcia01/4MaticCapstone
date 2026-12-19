document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-act]');
  if (!a || a.tagName === 'SELECT') return;
  const f = actions[a.dataset.act];
  if (f) f(a, e);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.modal) closeModal();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('a[data-act],tr[data-act]')) {
    e.preventDefault();
    e.target.click();
  }
});

document.addEventListener('change', (e) => {
  const t = e.target;
  const a = t.closest('[data-act]');
  if (a && changeHandlers[a.dataset.act]) return changeHandlers[a.dataset.act](a);
  if (['rf', 'rt', 'rc'].includes(t.id)) {
    state.rep = {
      from: query('#rf').value,
      to: query('#rt').value,
      cat: query('#rc').value,
    };
    return keepScrollPosition(render);
  }
  if (t.type === 'file') {
    const f = t.closest('form'),
      n = [...t.files];
    const fx = t.id === 'fi' ? ['jpg', 'jpeg', 'png'] : t.id === 'upf' ? ['obj', 'stl'] : null;
    const max = t.id === 'fi' ? 10 : t.id === 'upf' ? 100 : 20;
    const box = t.id === 'fi' ? query('#files') : t.id === 'upf' ? query('#upn') : t.id === 'sp' ? query('#spf') : null;
    if (!box) return;
    const pre =
      t.id === 'fi'
        ? [...state.refs].map((id) => {
            const c = STATUES.find((x) => x.id === id);
            return pill((c ? c.n : POSE_REFERENCES[+id.slice(1)].n) + ' (gallery)', 'a');
          })
        : [];
    let bad = false;
    box.innerHTML =
      pre.join('') +
      n
        .map((x) => {
          const ext = x.name.split('.').pop().toLowerCase();
          const ok = (!fx || fx.includes(ext)) && x.size <= max * 1048576;
          if (!ok) bad = true;
          return pill(escapeHtml(x.name), ok ? 'g' : 'r');
        })
        .join('');
    clearFieldErrors(f);
    if (bad)
      setFieldError(
        f,
        t.id,
        t.id === 'fi'
          ? 'Only .jpg or .png files up to 10 MB are allowed.'
          : 'Invalid file format. Please upload a valid .OBJ or .STL 3D model file.',
      );
  }
});

document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.bind) {
    state[t.dataset.bind] = t.value;
    const id = t.id,
      pos = t.selectionStart;
    keepScrollPosition(render);
    const n = query('#' + id);
    if (n) {
      n.focus();
      try {
        n.setSelectionRange(pos, pos);
      } catch (_) {}
    }
  }
  if (['qm', 'ql', 'qp'].includes(t.id)) {
    const f = t.closest('form'),
      m = +fieldValue(f, 'qm'),
      l = +fieldValue(f, 'ql'),
      p = +fieldValue(f, 'qp');
    query('#qtot').textContent =
      m > 0 && l > 0 ? 'Total price: ' + formatPeso(Math.round((m + l) * (1 + p / 100))) : '';
  }
});

document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  clearFieldErrors(f);
  formHandlers[f.dataset.form] && formHandlers[f.dataset.form](f);
});

addEventListener('offline', () => {
  state.offline = true;
  render();
});

addEventListener('online', () => {
  state.offline = false;
  render();
  showToast('Back online · saved entries submitted');
});
