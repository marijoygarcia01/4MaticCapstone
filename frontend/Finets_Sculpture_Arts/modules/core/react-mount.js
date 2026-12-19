const html = htm.bind(React.createElement);

const REACT_COMPONENTS = {};
let reactRoots = [];

function mountReact() {
  document.querySelectorAll('[data-react]').forEach((el) => {
    const Component = REACT_COMPONENTS[el.dataset.react];
    if (!Component) return;
    const root = ReactDOM.createRoot(el);
    ReactDOM.flushSync(() => root.render(React.createElement(Component, { ...el.dataset })));
    reactRoots.push(root);
  });
}

function unmountReact() {
  reactRoots.forEach((root) => root.unmount());
  reactRoots = [];
}
