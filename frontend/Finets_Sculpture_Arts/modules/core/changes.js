const changeHandlers = {
  chatfiles: (input) => {
    const picked = [...input.files];
    const room = CHAT_IMAGES_PER_MESSAGE - state.chatDraft.length;
    const usable = picked.filter((f) => f.type.startsWith('image/') && f.size <= CHAT_IMAGE_LIMIT_MB * 1024 * 1024);
    if (usable.length < picked.length) showToast(`Only images up to ${CHAT_IMAGE_LIMIT_MB} MB can be attached`);
    if (usable.length > room) showToast(`You can attach up to ${CHAT_IMAGES_PER_MESSAGE} images per message`);
    const reads = usable.slice(0, Math.max(room, 0)).map(
      (file) =>
        new Promise((done) => {
          const reader = new FileReader();
          reader.onload = () => done({ name: file.name, url: reader.result });
          reader.readAsDataURL(file);
        }),
    );
    Promise.all(reads).then((images) => {
      state.chatDraft.push(...images);
      keepScrollPosition(render);
    });
  },

  role: (a) => navigateTo(a.value, DEFAULT_VIEW[a.value]),
  setpri: (a) => {
    const p = getProject(a.dataset.pid);
    p.pri = a.value;
    showToast(`${p.id} is now ${a.value} priority · workers alerted`);
  },
};
