export function money(value) {
  return `KSh ${Number(value || 0).toLocaleString('en-KE')}`;
}

export function numberOrNull(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function truncate(value, max) {
  return value.length > max ? `${value.slice(0, max - 1)}...` : value;
}

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function escapeAttr(value = '') {
  return escapeHtml(value);
}
