const startApp = () => {
  applySavedTheme();
  restoreSession();
  if (document.body.dataset.role) state.role = document.body.dataset.role;
  state.view = document.body.dataset.view;
  render();
};

startApp();
