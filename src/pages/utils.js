export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const hideBroken = (e) => { e.currentTarget.style.visibility = 'hidden'; };
export const keyakinan = (value) => {
  if (value == null || value === '') return null;
  const n = parseFloat(String(value).replace('%', '').replace(',', '.'));
  if (Number.isNaN(n)) return null;
  return Math.max(0, Math.min(100, n <= 1 ? n * 100 : n));
};

export const namaHasil = (s) => {
  if (s == null || s === '') return '–';
  const t = String(s).replace(/_/g, ' ').trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export const daunSehat = (prediction) => /sehat|healthy|normal/i.test(prediction || '');

export const fotoKey = (value) => {
  if (!value) return '';
  let path = String(value).trim().split(/[?#]/, 1)[0].replace(/\\/g, '/');
  const storagePath = path.match(/\/storage\/v1\/object\/(?:public|sign)\/[^/]+\/(.+)$/);
  path = (storagePath?.[1] || path).replace(/^\/+/, '');
  try { return decodeURIComponent(path); }
  catch { return path; }
};
