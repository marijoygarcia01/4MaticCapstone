const escapeHtml = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
      })[c],
  );

const formatPeso = (n) => '₱' + Number(n).toLocaleString('en-PH');

const toIsoDate = (s) => {
  const d = new Date(s);
  return isNaN(d)
    ? ''
    : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

const formatDate = (i) => {
  const [y, m, d] = i.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
};
