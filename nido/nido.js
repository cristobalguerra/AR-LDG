/* nido. — prototipo web del PRD v1.0
   Todo ocurre en el dispositivo: sin red, sin cuentas, sin analítica.
   El OCR y Face ID están simulados; el cifrado en reposo y el respaldo son reales (WebCrypto). */
(() => {
'use strict';

/* ───────── utilidades ───────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));
const rnd = n => Math.floor(Math.random() * n);
const L = n => Array.from({ length: n }, () => 'ABCDEFGHJKLMNPRSTUVWXYZ'[rnd(23)]).join('');
const D = n => Array.from({ length: n }, () => rnd(10)).join('');
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const addDays = n => { const d = today(); d.setDate(d.getDate() + n); return iso(d); };
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysUntil = s => Math.round((parse(s) - today()) / 864e5);
const inTime = n => n <= 90 ? `En ${plural(n, 'día', 'días')}` : n <= 700 ? `En ${Math.round(n / 30.4)} meses` : `En ${Math.round(n / 365)} años`;
const fmtDate = s => s ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).format(parse(s)) : '—';
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const setPath = (obj, path, val) => { const ks = path.split('.'); const last = ks.pop(); ks.reduce((o, k) => o[k], obj)[last] = val; };
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const ICONS = {
  home: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1z"/>',
  doc: '<path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  gear: '<path d="M5 7h8M17 7h2M5 17h2M11 17h8"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15.5 15.5 20 20"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeoff: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><path d="M4 4l16 16"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  share: '<path d="M12 15V4M8 7.5 12 4l4 3.5"/><path d="M6 11v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-8"/>',
  trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 12a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-12"/>',
  archive: '<rect x="4" y="5" width="16" height="4" rx="1"/><path d="M6 9v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9M10 13h4"/>',
  edit: '<path d="M5 19l1-4L16.5 4.5a1.8 1.8 0 0 1 2.6 0l.4.4a1.8 1.8 0 0 1 0 2.6L9 18z"/>',
  camera: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.5-2h5L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.2"/>',
  folder: '<path d="M4 7a1.5 1.5 0 0 1 1.5-1.5H10l2 2h6.5A1.5 1.5 0 0 1 20 9v8.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  faceid: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9.5V11M15 9.5V11M12 9.5v3.2h-.8M9 15.2c.9.8 1.9 1.2 3 1.2s2.1-.4 3-1.2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 4.5 21 19.5H3z"/><path d="M12 10v4.5M12 17.2v.1"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  shield: '<path d="M12 3.5 19 6v5.5c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6z"/>',
  list: '<path d="M10 7h10M10 12h10M10 17h10M4.5 7l1 1 1.8-2M4.5 12l1 1 1.8-2M4.5 17l1 1 1.8-2"/>',
  down: '<path d="M12 4v11M8 11.5l4 3.5 4-3.5M5 20h14"/>',
  up: '<path d="M12 15V4M8 7.5 12 4l4 3.5M5 20h14"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 1.8"/>',
  hand: '<path d="M12 21c-4 0-6.5-2.6-6.5-6V9.5a1.5 1.5 0 0 1 3 0V12M8.5 12V5.5a1.5 1.5 0 0 1 3 0V11M11.5 11V4.5a1.5 1.5 0 0 1 3 0V11M14.5 11V6.5a1.5 1.5 0 0 1 3 0V15c0 3.4-2 6-5.5 6"/>',
  offline: '<path d="M3 16.5 21 10l-7.5 9-2-5.5z"/><path d="M11.5 13.5 21 10"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ───────── catálogo de documentos (PRD §02) ───────── */
const g = {
  curp: () => L(4) + D(6) + 'HM'[rnd(2)] + L(5) + D(2),
  rfc: () => L(4) + D(6) + L(2) + D(1),
  clave: () => L(6) + D(8) + 'HM'[rnd(2)] + D(3),
  nombre: () => 'NOMBRE APELLIDO APELLIDO',
};
// campo: [clave, etiqueta, sensible, generador de ejemplo, lectura dudosa]
const TYPES = {
  curp: { cat: 'Identidad', title: 'CURP', exp: 0, fields: [['curp', 'CURP', 1, g.curp, 1], ['nombre', 'Nombre completo', 0, g.nombre]] },
  ine: { cat: 'Identidad', title: 'INE', exp: 1, fields: [['clave', 'Clave de elector', 1, g.clave, 1], ['curp', 'CURP', 1, g.curp], ['seccion', 'Sección', 0, () => D(4)]] },
  acta: { cat: 'Identidad', title: 'Acta de nacimiento', exp: 0, fields: [['folio', 'Identificador electrónico', 1, () => D(20), 1], ['entidad', 'Entidad de registro', 0, () => 'Nuevo León']] },
  rfc: { cat: 'Identidad', title: 'RFC', exp: 0, fields: [['rfc', 'RFC', 1, g.rfc, 1]] },
  csf: { cat: 'Identidad', title: 'Constancia fiscal', exp: 0, fields: [['rfc', 'RFC', 1, g.rfc], ['idcif', 'idCIF', 1, () => D(11), 1], ['cp', 'Código postal fiscal', 0, () => '64000']] },
  pasaporte: { cat: 'Viajes', title: 'Pasaporte', exp: 1, fields: [['numero', 'Número de pasaporte', 1, () => 'G' + D(8), 1], ['nombre', 'Nombre como aparece', 0, g.nombre]] },
  visa: { cat: 'Viajes', title: 'Visa', exp: 1, fields: [['numero', 'Número de visa', 1, () => L(1) + D(7), 1], ['tipo', 'Tipo', 0, () => 'B1/B2']] },
  cedula: { cat: 'Profesión', title: 'Cédula profesional', exp: 0, fields: [['numero', 'Número de cédula', 1, () => D(8), 1], ['carrera', 'Carrera', 0, () => 'Licenciatura']] },
  titulo: { cat: 'Profesión', title: 'Título o certificado', exp: 0, fields: [['institucion', 'Institución', 0, () => 'Universidad de Ejemplo'], ['folio', 'Folio', 1, () => D(9), 1]] },
  nss: { cat: 'Salud', title: 'Seguridad social (NSS)', exp: 0, fields: [['nss', 'NSS', 1, () => D(11), 1]] },
  poliza: { cat: 'Salud', title: 'Póliza de gastos médicos', exp: 1, fields: [['aseguradora', 'Aseguradora', 0, () => 'Seguros Ejemplo'], ['poliza', 'Número de póliza', 1, () => D(10), 1], ['tel', 'Teléfono de emergencia', 0, () => '800 000 0000']] },
  licencia: { cat: 'Vehículos', title: 'Licencia de conducir', exp: 1, fields: [['numero', 'Número de licencia', 1, () => D(9), 1], ['tipo', 'Tipo', 0, () => 'Automovilista']] },
  circulacion: { cat: 'Vehículos', title: 'Tarjeta de circulación', exp: 1, fields: [['placas', 'Placas', 0, () => L(3) + '-' + D(3) + '-' + L(1)], ['niv', 'NIV', 1, () => L(3) + D(5) + L(2) + D(7), 1]] },
  seguroauto: { cat: 'Vehículos', title: 'Seguro de auto', exp: 1, fields: [['aseguradora', 'Aseguradora', 0, () => 'Seguros Ejemplo'], ['poliza', 'Número de póliza', 1, () => D(10), 1], ['tel', 'Teléfono de siniestros', 0, () => '800 000 0000']] },
  matrimonio: { cat: 'Familia', title: 'Acta de matrimonio', exp: 0, fields: [['folio', 'Folio', 1, () => D(12), 1]] },
  escritura: { cat: 'Patrimonio', title: 'Escritura o contrato', exp: 0, fields: [['numero', 'Número de escritura', 0, () => D(5), 1], ['notaria', 'Notaría', 0, () => 'Notaría 00']] },
};
const CATS = ['Identidad', 'Viajes', 'Profesión', 'Salud', 'Vehículos', 'Familia', 'Patrimonio'];
const RELS = ['Pareja', 'Hija o hijo', 'Madre o padre', 'Hermana o hermano', 'Otro'];
const TINTS = ['#C9D3B8', '#E6C9A8', '#DDBBAF', '#BCD0D1', '#E4D59E', '#CCC3D8'];
const TRAMITES = [
  { id: 'viaje', title: 'Viaje internacional', items: ['pasaporte', 'visa', 'poliza'] },
  { id: 'pasaporte', title: 'Sacar o renovar pasaporte', items: ['acta', 'curp', 'ine'] },
  { id: 'escuela', title: 'Inscripción escolar', items: ['acta', 'curp', 'nss'] },
  { id: 'auto', title: 'Trámite vehicular', items: ['licencia', 'circulacion', 'seguroauto', 'ine'] },
];
const QUIPS = [
  'Tu CURP merece algo mejor que vivir en WhatsApp.',
  'Aquí nadie te pide copia por ambos lados.',
  'El acta de nacimiento, sin revolver el cajón.',
  'Lo importante, siempre contigo.',
];
const TABS = { inicio: 'Inicio', documentos: 'Documentos', calendario: 'Calendario', ajustes: 'Ajustes' };

const genFields = (type, { doubt = false, origin = 'ocr' } = {}) =>
  (TYPES[type]?.fields || []).map(([key, label, sensitive, gen, d]) =>
    ({ key, label, sensitive: !!sensitive, value: gen(), origin, doubt: doubt && !!d }));
const blankFields = type =>
  (TYPES[type]?.fields || []).map(([key, label, sensitive]) => ({ key, label, sensitive: !!sensitive, value: '', origin: 'manual', doubt: false }));

/* ───────── estado y bóveda cifrada ───────── */
const fresh = () => ({ v: 1, onboarded: false, settings: { lock: 'immediate', hide: true, alerts: [90, 30, 7], ocr: 'ok' }, profiles: [], docs: [], uses: {}, tramites: [] });
let state = fresh();

const vault = {
  ok: false, db: null, key: null,
  open: () => new Promise((res, rej) => {
    const r = indexedDB.open('nido-prototipo', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }),
  tx(mode, fn) {
    return new Promise((res, rej) => {
      const t = this.db.transaction('kv', mode); const rq = fn(t.objectStore('kv'));
      t.oncomplete = () => res(rq && rq.result); t.onerror = () => rej(t.error);
    });
  },
  async init() {
    try {
      if (!(window.crypto && crypto.subtle && window.indexedDB)) throw new Error('sin WebCrypto');
      this.db = await this.open();
      this.key = await this.tx('readonly', s => s.get('key'));
      if (!this.key) {
        // Clave AES-GCM no extraíble: el navegador la custodia, el código no puede leerla.
        this.key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
        await this.tx('readwrite', s => s.put(this.key, 'key'));
      }
      this.ok = true;
    } catch (e) { this.ok = false; }
  },
  async load() {
    if (!this.ok) return null;
    try {
      const rec = await this.tx('readonly', s => s.get('vault'));
      if (!rec) return null;
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: rec.iv }, this.key, rec.data);
      return JSON.parse(new TextDecoder().decode(pt));
    } catch (e) { return null; }
  },
  async save() {
    if (!this.ok) return;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, new TextEncoder().encode(JSON.stringify(state)));
    await this.tx('readwrite', s => s.put({ iv, data }, 'vault'));
  },
  async wipe() { if (this.ok) await this.tx('readwrite', s => s.delete('vault')); },
};
let saveTimer;
const persist = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => vault.save().catch(() => {}), 150); };

/* respaldo cifrado con contraseña (PBKDF2 → AES-GCM) */
const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));
const PBKDF2_ITER = 310000;
async function deriveKey(pass, salt, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function makeBackup(pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pass, salt, PBKDF2_ITER);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(state)));
  return JSON.stringify({ nido: 'respaldo', v: 1, kdf: 'PBKDF2-SHA256', iter: PBKDF2_ITER, salt: b64(salt), iv: b64(iv), data: b64(data) });
}
async function readBackup(text, pass) {
  const f = JSON.parse(text);
  if (f.nido !== 'respaldo') throw new Error('formato');
  const key = await deriveKey(pass, unb64(f.salt), f.iter);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(f.iv) }, key, unb64(f.data));
  const s = JSON.parse(new TextDecoder().decode(pt));
  if (!Array.isArray(s.profiles) || !Array.isArray(s.docs)) throw new Error('contenido');
  return s;
}

/* ───────── interfaz efímera ───────── */
const ui = { booting: true, locked: false, tab: 'inicio', stack: [], sheet: null, capture: null, onb: { step: 0, alias: '' }, q: '', cat: 'Todos', revealed: {}, fx: { screen: 'fade' }, hiddenAt: 0, noLockUntil: 0 };

const profile = id => state.profiles.find(p => p.id === id);
const docOf = id => state.docs.find(d => d.id === id);
const docsOf = pid => state.docs.filter(d => d.profileId === pid && !d.archived);
const liveDocs = () => state.docs.filter(d => !d.archived);
const cur = () => ui.stack[ui.stack.length - 1] || { s: ui.tab };
const allCats = () => [...new Set([...CATS, ...state.docs.map(d => d.category)])].filter(Boolean);

function status(d) {
  if (!d.expires) return { kind: 'none', label: 'Sin fecha de vencimiento' };
  const n = daysUntil(d.expires);
  if (n < 0) return { kind: 'bad', icon: 'alert', label: `Venció hace ${plural(-n, 'día', 'días')}`, short: 'Vencido', n };
  if (n === 0) return { kind: 'bad', icon: 'alert', label: 'Vence hoy', short: 'Vence hoy', n };
  if (n <= 7) return { kind: 'bad', icon: 'clock', label: `Vence en ${plural(n, 'día', 'días')}`, short: `${n} d`, n };
  if (n <= 30) return { kind: 'warn', icon: 'clock', label: `Vence en ${n} días`, short: `${n} d`, n };
  if (n <= 90) return { kind: 'soon', icon: 'clock', label: `Vence en ${n} días`, short: `${n} d`, n };
  return { kind: 'ok', icon: 'check', label: `Vigente hasta ${fmtDate(d.expires)}`, short: '', n };
}
const chip = st => (st.kind === 'none' || st.kind === 'ok') ? '' : `<span class="chip ${st.kind}">${ic(st.icon)}${esc(st.short)}</span>`;
const mask = v => { v = String(v); return v.length <= 4 ? '••••' : '•'.repeat(Math.min(v.length - 4, 12)) + v.slice(-4); };
const egg = (p, extra = '') => `<span class="egg" style="--tint:${p.color}${extra}" aria-hidden="true">${esc((p.alias || '').trim().charAt(0).toUpperCase())}</span>`;

function sampleDoc(title) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#EEF0E6"/><g fill="none" stroke="#3D4A39" stroke-opacity=".13">${Array.from({ length: 14 }, (_, i) => `<path d="M-20 ${20 + i * 22} C 80 ${-10 + i * 22}, 160 ${50 + i * 22}, 240 ${20 + i * 22} S 380 ${-8 + i * 22}, 440 ${22 + i * 22}"/>`).join('')}</g><rect x="24" y="24" width="352" height="252" rx="14" fill="none" stroke="#3D4A39" stroke-opacity=".5" stroke-width="2"/><rect x="44" y="84" width="92" height="116" rx="8" fill="#3D4A39" fill-opacity=".18"/><text x="44" y="62" font-family="sans-serif" font-weight="700" font-size="17" fill="#3D4A39">${esc(title).toUpperCase()}</text><g fill="#3D4A39" fill-opacity=".45"><rect x="156" y="92" width="180" height="10" rx="5"/><rect x="156" y="116" width="140" height="10" rx="5"/><rect x="156" y="140" width="196" height="10" rx="5"/><rect x="156" y="164" width="110" height="10" rx="5"/><rect x="44" y="226" width="308" height="12" rx="6"/></g><text x="356" y="262" text-anchor="end" font-family="sans-serif" font-weight="700" font-size="11" fill="#94291D">DOCUMENTO DE EJEMPLO</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
const imgSrc = d => d.image === 'sample' ? sampleDoc(d.title) : d.image;

/* ───────── el nido ───────── */
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function nestSvg() {
  const r = mulberry(7); const R = (a, b) => (a + r() * (b - a)).toFixed(1);
  const cols = ['var(--twig)', 'var(--straw)', 'var(--twig)'];
  let twigs = '';
  for (let i = 0; i < 30; i++) twigs += `<path d="M${R(2, 70)} ${R(8, 30)} Q${R(110, 230)} ${R(34, 74)} ${R(270, 338)} ${R(8, 30)}" stroke="${cols[i % 3]}" stroke-opacity="${R(.35, .85)}" stroke-width="${R(1.4, 3.2)}"/>`;
  for (let i = 0; i < 9; i++) { const left = i % 2; const x = left ? R(10, 60) : R(280, 330); twigs += `<path d="M${x} ${R(14, 30)} l${left ? R(-16, -4) : R(4, 16)} ${R(-14, -4)}" stroke="var(--twig)" stroke-opacity=".7" stroke-width="${R(1.4, 2.6)}"/>`; }
  return `<svg class="nestsvg" viewBox="0 0 340 62" preserveAspectRatio="none" aria-hidden="true"><path d="M6 10 Q170 30 334 10 Q340 24 318 40 Q262 62 170 62 Q78 62 22 40 Q0 24 6 10Z" fill="var(--nest)"/><g fill="none" stroke-linecap="round" vector-effect="non-scaling-stroke">${twigs}</g></svg>`;
}
function nest({ drop = false, interactive = true, people = state.profiles } = {}) {
  const n = people.length + (interactive ? 1 : 0);
  const w = n <= 4 ? 68 : n === 5 ? 58 : 50;
  const rots = [-7, 5, -3, 8, -5, 4, -8, 6];
  return `<div class="nest" style="--w:${w}px"><div class="eggs${drop ? ' drop' : ''}" data-scroll="eggs">${people.map((p, i) => {
    const c = docsOf(p.id).length;
    const inner = `${egg(p, `;--r:${rots[i % 8]}deg`)}<span class="egglabel">${esc(p.alias)}</span><span class="eggcount">${interactive ? plural(c, 'doc', 'docs') : ''}</span>`;
    return interactive
      ? `<button class="eggbtn" style="--i:${i}" data-act="openProfile" data-id="${p.id}" aria-label="${esc(p.alias)}, ${plural(c, 'documento', 'documentos')}">${inner}</button>`
      : `<span class="eggbtn" style="--i:${i}">${inner}</span>`;
  }).join('')}${interactive ? `<button class="eggbtn" style="--i:${people.length}" data-act="newProfile" aria-label="Agregar persona"><span class="egg ghost" aria-hidden="true">+</span><span class="egglabel">Agregar</span><span class="eggcount"></span></button>` : ''}</div>${nestSvg()}</div>`;
}

/* ───────── pantallas ───────── */
const topbar = () => {
  const prev = ui.stack[ui.stack.length - 2];
  const label = !prev ? TABS[ui.tab] : prev.s === 'profile' ? (profile(prev.id)?.alias || 'Atrás') : 'Atrás';
  return `<div class="topbar"><button class="back" data-act="back">${ic('back')}<span>${esc(label)}</span></button></div>`;
};
const docRow = (d, person) => {
  const st = status(d), p = profile(d.profileId);
  return `<button class="row" data-act="openDoc" data-id="${d.id}"><span class="row-main"><span class="row-title">${esc(d.title)}</span><span class="row-sub">${person && p ? esc(p.alias) + ' · ' : ''}${esc(d.category)}${d.archived ? ' · Archivado' : ''}</span></span>${chip(st)}${ic('chev')}</button>`;
};

const screens = {
  inicio() {
    const docs = liveDocs();
    const quip = QUIPS[Math.floor(Date.now() / 864e5) % QUIPS.length];
    let h = `<header class="home-head"><div class="wordmark">nido<i>.</i></div><p class="quip">${esc(quip)}</p></header>${nest({ drop: !!ui.fx.eggs })}`;
    if (!state.profiles.length) {
      return h + `<section class="card empty"><h2>Aquí no vive nadie todavía</h2><p>Agrega a la primera persona para empezar a guardar sus documentos.</p><button class="btn" data-act="newProfile">Agregar persona</button></section>`;
    }
    if (!docs.length) {
      return h + `<section class="card empty"><h2>Tu nido está vacío</h2><p>Empieza por el documento que más te piden. Toma un minuto y no vuelves a buscarlo.</p><div class="stack"><button class="btn" data-act="capture">${ic('camera')}Capturar un documento</button><button class="btn ghost" data-act="seed">Ver una familia de ejemplo</button></div></section>`;
    }
    const top = Object.entries(state.uses).map(([k, n]) => { const [docId, key] = k.split('|'); const d = docOf(docId); const f = d && !d.archived && d.fields.find(x => x.key === key); return f ? { d, f, n } : null; }).filter(Boolean).sort((a, b) => b.n - a.n).slice(0, 4);
    h += `<section><div class="sechead"><h2>Accesos frecuentes</h2></div>`;
    h += top.length
      ? `<div class="card">${top.map(({ d, f }) => `<div class="quick"><button class="quick-open" data-act="openDoc" data-id="${d.id}"><span class="row-title">${esc(f.label)} · ${esc(profile(d.profileId)?.alias || '')}</span><span class="row-sub mono">${esc(f.sensitive ? mask(f.value) : f.value)}</span></button><button class="iconbtn solid" data-act="copyField" data-id="${d.id}" data-key="${esc(f.key)}" aria-label="Copiar ${esc(f.label)} de ${esc(profile(d.profileId)?.alias || '')}">${ic('copy')}</button></div>`).join('')}</div>`
      : `<div class="card pad"><p class="sub">Los datos que copies seguido aparecerán aquí, a un toque.</p></div>`;
    const soon = docs.filter(d => d.expires).map(d => ({ d, n: daysUntil(d.expires) })).filter(x => x.n <= 90).sort((a, b) => a.n - b.n).slice(0, 3);
    if (soon.length) h += `<section><div class="sechead"><h2>Vencen pronto</h2><button data-act="tab" data-tab="calendario">Ver calendario</button></div><div class="card">${soon.map(x => docRow(x.d, true)).join('')}</div></section>`;
    h += `<section><div class="sechead"><h2>Trámites</h2><button data-act="newTramite">Nueva lista</button></div>`;
    h += state.tramites.length
      ? `<div class="card">${state.tramites.map(t => { const p = profile(t.profileId); const have = t.items.filter(it => hasType(t.profileId, it)).length; return `<button class="row" data-act="openTramite" data-id="${t.id}"><span class="row-main"><span class="row-title">${esc(t.title)}</span><span class="row-sub">${esc(p?.alias || '')} · ${have} de ${t.items.length} listos</span></span>${ic('chev')}</button>`; }).join('')}</div>`
      : `<div class="card pad"><p class="sub">Arma una lista de lo que necesitas reunir para un trámite y mira qué te falta.</p></div>`;
    return h + `</section>`;
  },

  profile({ id }) {
    const p = profile(id); if (!p) return topbar() + `<p>Este perfil ya no existe.</p>`;
    const docs = docsOf(id);
    const groups = {}; docs.forEach(d => (groups[d.category] = groups[d.category] || []).push(d));
    const rel = p.kind === 'self' ? 'Tu perfil' : `${p.relation}${p.kind === 'minor' ? ' · Menor de edad' : ''}`;
    let h = topbar() + `<div class="pagehead"><div class="who">${egg(p)}<div><h1>${esc(p.alias)}</h1><p class="sub">${esc(rel)} · ${plural(docs.length, 'documento', 'documentos')}</p></div></div></div>`;
    if (!docs.length) h += `<div class="card empty"><h2>Sin documentos todavía</h2><p>Captura el primero de ${esc(p.alias)}.</p><button class="btn" data-act="capture" data-pid="${p.id}">${ic('camera')}Agregar documento</button></div>`;
    Object.keys(groups).sort((a, b) => allCats().indexOf(a) - allCats().indexOf(b)).forEach(c => { h += `<section><div class="sechead"><h2>${esc(c)}</h2></div><div class="card">${groups[c].map(d => docRow(d)).join('')}</div></section>`; });
    h += `<div class="actions"><button class="btn quiet small" data-act="editProfile" data-id="${p.id}">${ic('edit')}Editar perfil</button><button class="btn danger small" data-act="askDeleteProfile" data-id="${p.id}">${ic('trash')}Eliminar perfil</button></div>`;
    return h;
  },

  doc({ id }) {
    const d = docOf(id); if (!d) return topbar() + `<p>Este documento ya no existe.</p>`;
    const p = profile(d.profileId) || { alias: '—', color: TINTS[0] }, st = status(d), shown = !!ui.revealed[id];
    let h = topbar() + `<div class="pagehead"><div class="who mini">${egg(p)}<span>${esc(p.alias)} · ${esc(d.category)}</span></div><h1>${esc(d.title)}</h1><div class="statusline">${st.kind === 'none' ? `<span class="sub">${st.label}</span>` : `<span class="chip ${st.kind}">${ic(st.icon)}${esc(st.label)}</span>`}${d.archived ? `<span class="chip">${ic('archive')}Archivado</span>` : ''}</div></div>`;
    if (d.fields.length) h += `<div class="card">${d.fields.map(f => {
      const hide = f.sensitive && !shown;
      return `<div class="field"><div class="field-main"><span class="field-label">${esc(f.label)}<em class="origin">${f.origin === 'ocr' ? 'Leído · revisado' : 'A mano'}</em></span><span class="field-value mono"${hide ? ` aria-label="Oculto, termina en ${esc(String(f.value).slice(-4))}"` : ''}>${esc(hide ? mask(f.value) : f.value)}</span></div>${f.sensitive ? `<button class="iconbtn" data-act="reveal" data-id="${id}" aria-label="${shown ? 'Ocultar' : 'Mostrar'} ${esc(f.label)}" aria-pressed="${shown}">${ic(shown ? 'eyeoff' : 'eye')}</button>` : ''}<button class="iconbtn solid" data-act="copyField" data-id="${id}" data-key="${esc(f.key)}" aria-label="Copiar ${esc(f.label)}">${ic('copy')}</button></div>`;
    }).join('')}</div>`;
    else h += `<div class="card pad"><p class="sub">Este documento no tiene datos capturados. Edítalo para agregarlos.</p></div>`;
    if (d.image) h += `<button class="thumb${shown ? '' : ' veil'}" data-act="${shown ? 'viewImage' : 'reveal'}" data-id="${id}" aria-label="${shown ? 'Ver archivo' : 'Mostrar archivo'}"><img src="${imgSrc(d)}" alt="">${shown ? '' : `<span class="veiltag"><span>${ic('faceid')}Mostrar archivo</span></span>`}</button>`;
    else if (d.fileName) h += `<div class="pdf">${ic('doc')}<span>${esc(d.fileName)}</span></div>`;
    h += `<section><div class="card"><div class="kv"><span>Emisión</span><span>${d.issued ? fmtDate(d.issued) : 'Sin dato'}</span></div><div class="kv"><span>Vencimiento</span><span>${d.expires ? fmtDate(d.expires) : 'No vence o no lo indicaste'}</span></div>`;
    if (d.expires) h += `<div class="alerts"><p>Avísame antes de que venza</p><div class="pills">${[90, 30, 7].map(n => `<button class="pill" aria-pressed="${d.alerts.includes(n)}" data-act="toggleAlert" data-id="${id}" data-n="${n}">${n} días</button>`).join('')}</div></div>`;
    h += `</div></section><div class="actions"><button class="btn wide" data-act="share" data-id="${id}">${ic('share')}Compartir datos…</button><button class="btn quiet small" data-act="editDoc" data-id="${id}">${ic('edit')}Editar</button><button class="btn quiet small" data-act="archiveDoc" data-id="${id}">${ic('archive')}${d.archived ? 'Desarchivar' : 'Archivar'}</button><button class="btn danger small wide" data-act="askDeleteDoc" data-id="${id}">${ic('trash')}Eliminar documento</button></div><p class="meta">Modificado el ${fmtDate(d.modified)}</p>`;
    return h;
  },

  documentos() {
    const cats = ['Todos', ...allCats().filter(c => state.docs.some(d => d.category === c)), 'Archivados'];
    return `<div class="pagehead"><h1>Documentos</h1></div><label class="search">${ic('search')}<input type="search" placeholder="Persona, categoría o documento" aria-label="Buscar documentos" value="${esc(ui.q)}" data-bind="q" data-on="results" autocomplete="off" enterkeyhint="search"></label><div class="filters" data-scroll="filters" role="group" aria-label="Filtrar por categoría">${cats.map(c => `<button class="pill" aria-pressed="${ui.cat === c}" data-act="setCat" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div><div id="results">${results()}</div>`;
  },

  calendario() {
    const docs = liveDocs().filter(d => d.expires).map(d => ({ d, n: daysUntil(d.expires) })).sort((a, b) => a.n - b.n);
    const none = liveDocs().filter(d => !d.expires).length;
    let h = `<div class="pagehead"><h1>Calendario</h1><p>Lo que vence, antes de que venza.</p></div>`;
    if (!docs.length) return h + `<div class="card empty"><h2>Nada por vencer</h2><p>Cuando guardes un documento con fecha de vencimiento, aparecerá aquí con sus avisos.</p></div>` + (none ? `<p class="note">${plural(none, 'documento no tiene', 'documentos no tienen')} fecha de vencimiento.</p>` : '');
    const groups = [['Vencidos', x => x.n < 0], ['Esta semana', x => x.n >= 0 && x.n <= 7], ['Este mes', x => x.n > 7 && x.n <= 30], ['Próximos 90 días', x => x.n > 30 && x.n <= 90], ['Más adelante', x => x.n > 90]];
    groups.forEach(([title, test]) => {
      const items = docs.filter(test); if (!items.length) return;
      h += `<section><div class="sechead"><h2>${title}</h2></div><div class="card">${items.map(({ d, n }) => { const p = profile(d.profileId); const k = n <= 7 ? 'bad' : n <= 30 ? 'warn' : ''; return `<button class="row" data-act="openDoc" data-id="${d.id}"><span class="row-main"><span class="row-title">${esc(d.title)}</span><span class="row-sub">${esc(p?.alias || '')}</span></span><span class="when ${k}"><b>${n < 0 ? `Hace ${plural(-n, 'día', 'días')}` : n === 0 ? 'Hoy' : inTime(n)}</b>${fmtDate(d.expires)}</span>${ic('chev')}</button>`; }).join('')}</div></section>`;
    });
    const next = docs.find(x => x.n >= 0);
    if (next) h += `<section><div class="sechead"><h2>Así se ve el aviso</h2></div><div class="lockprev"><small>Pantalla bloqueada</small><div class="notif"><span class="app-ic">n.</span><p><b>nido.</b><br>Un documento de tu nido vence en ${plural(next.n, 'día', 'días')}. Ábrelo para ver cuál.</p></div></div><p class="note">El aviso nunca dice de quién es ni muestra números.</p></section>`;
    if (none) h += `<p class="note">${plural(none, 'documento no tiene', 'documentos no tienen')} fecha de vencimiento y no aparecen aquí.</p>`;
    return h;
  },

  ajustes() {
    const s = state.settings;
    const seg = (act, val, opts) => `<div class="pills" role="radiogroup">${opts.map(([v, l]) => `<button class="pill" role="radio" aria-checked="${val === v}" data-act="${act}" data-v="${v}">${l}</button>`).join('')}</div>`;
    return `<div class="pagehead"><h1>Ajustes</h1></div>
    <div class="banner">${ic('shield')}<span><b>Tus datos no salen de este dispositivo.</b> Nido no tiene cuentas ni servidores, y no usa analítica.</span></div>
    <section><div class="sechead"><h2>Privacidad</h2></div><div class="card">
      <div class="setblock"><p>Bloquear al salir de Nido</p>${seg('setLock', s.lock, [['immediate', 'De inmediato'], ['1min', 'Tras 1 minuto'], ['5min', 'Tras 5 minutos']])}</div>
      <label class="setrow"><span class="row-main"><span class="row-title">Ocultar al cambiar de app</span><span class="row-sub">Cubre el contenido en el selector de apps.</span></span><span class="switch"><input type="checkbox" role="switch" ${s.hide ? 'checked' : ''} data-toggle="hide"><span></span></span></label>
    </div></section>
    <section><div class="sechead"><h2>Avisos de vencimiento</h2></div><div class="card"><div class="setblock"><p>Para documentos nuevos, avisar</p><div class="pills">${[90, 30, 7].map(n => `<button class="pill" aria-pressed="${s.alerts.includes(n)}" data-act="toggleDefaultAlert" data-n="${n}">${n} días antes</button>`).join('')}</div></div></div></section>
    <section><div class="sechead"><h2>Respaldo</h2></div><div class="card">
      <button class="setrow tap" data-act="backupExport">${ic('down')}<span class="row-main"><span class="row-title">Exportar respaldo cifrado</span><span class="row-sub">Un archivo protegido con tu contraseña.</span></span>${ic('chev')}</button>
      <button class="setrow tap" data-act="backupRestore">${ic('up')}<span class="row-main"><span class="row-title">Restaurar un respaldo</span><span class="row-sub">Reemplaza lo que hay en este dispositivo.</span></span>${ic('chev')}</button>
    </div><p class="note">Si pierdes la contraseña del respaldo, nadie puede recuperarlo. Tampoco nosotros.</p></section>
    <section><div class="sechead"><h2>Prototipo</h2></div><div class="card proto">
      <div class="setblock"><p>Simular la lectura del documento</p>${seg('setOcr', s.ocr, [['ok', 'Normal'], ['empty', 'Sin texto'], ['unreadable', 'Ilegible'], ['denied', 'Sin cámara']])}</div>
      <button class="setrow tap" data-act="seed"><span class="row-main"><span class="row-title">Cargar familia de ejemplo</span><span class="row-sub">Agrega personas y documentos ficticios.</span></span></button>
      <button class="setrow tap" data-act="lockNow"><span class="row-main"><span class="row-title">Bloquear ahora</span></span></button>
      <button class="setrow tap" data-act="askWipe"><span class="row-main"><span class="row-title" style="color:var(--bad)">Borrar todo y empezar de nuevo</span></span></button>
    </div><p class="note">Prototipo 0.1, basado en el PRD v1.0. Face ID y la lectura de documentos están simulados. ${vault.ok ? 'Lo que guardes queda cifrado en este navegador.' : 'Este navegador no ofrece almacenamiento cifrado: nada se guarda al cerrar.'} No captures documentos reales.</p></section>`;
  },

  tramite({ id }) {
    const t = state.tramites.find(x => x.id === id); if (!t) return topbar() + `<p>Esta lista ya no existe.</p>`;
    const p = profile(t.profileId);
    return topbar() + `<div class="pagehead"><div class="who mini">${p ? egg(p) : ''}<span>${esc(p?.alias || '')}</span></div><h1>${esc(t.title)}</h1></div><div class="card">${t.items.map(it => {
      const d = state.docs.find(x => x.profileId === t.profileId && x.type === it && !x.archived), st = d && status(d), bad = st && st.kind === 'bad' && st.n < 0;
      return d
        ? `<button class="row" data-act="openDoc" data-id="${d.id}"><span class="row-main"><span class="row-title">${esc(TYPES[it].title)}</span><span class="row-sub">${bad ? 'Lo tienes, pero está vencido' : 'Listo en tu nido'}</span></span><span class="chip ${bad ? 'bad' : ''}">${ic(bad ? 'alert' : 'check')}${bad ? 'Vencido' : 'Listo'}</span>${ic('chev')}</button>`
        : `<button class="row" data-act="capture" data-pid="${t.profileId}" data-type="${it}"><span class="row-main"><span class="row-title">${esc(TYPES[it].title)}</span><span class="row-sub">Falta capturarlo</span></span><span class="chip warn">${ic('plus')}Agregar</span></button>`;
    }).join('')}</div><p class="note">Es tu lista personal de preparación. Los requisitos cambian: confírmalos con la dependencia antes de ir.</p><div class="actions"><button class="btn danger small wide" data-act="askDeleteTramite" data-id="${t.id}">${ic('trash')}Eliminar lista</button></div>`;
  },
};
const hasType = (pid, type) => state.docs.some(d => d.profileId === pid && d.type === type && !d.archived);

function results() {
  const q = ui.q.trim().toLowerCase(), norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const nq = norm(q);
  let docs = state.docs.filter(d => ui.cat === 'Archivados' ? d.archived : !d.archived && (ui.cat === 'Todos' || d.category === ui.cat));
  if (nq) docs = docs.filter(d => [profile(d.profileId)?.alias, d.category, d.title].some(v => norm(v || '').includes(nq)));
  if (!state.docs.length) return `<div class="card empty" style="margin-top:22px"><h2>Aún no hay documentos</h2><p>Captura el primero y aquí lo encuentras en segundos.</p><button class="btn" data-act="capture">${ic('camera')}Agregar documento</button></div>`;
  if (!docs.length) return `<div class="card empty" style="margin-top:22px"><h2>${q ? `Nada con “${esc(ui.q.trim())}”` : 'Nada en este filtro'}</h2><p>${q ? 'Busca por el nombre de la persona, la categoría o el tipo de documento.' : 'Prueba con otra categoría.'}</p></div>`;
  return state.profiles.map(p => { const mine = docs.filter(d => d.profileId === p.id); return mine.length ? `<h2 class="group-title">${egg(p)}${esc(p.alias)}</h2><div class="card">${mine.map(d => docRow(d)).join('')}</div>` : ''; }).join('');
}

/* ───────── onboarding y bloqueo ───────── */
function onboarding() {
  const o = ui.onb, ghost = [{ id: 'a', alias: '', color: TINTS[0] }, { id: 'b', alias: '', color: TINTS[1] }, { id: 'c', alias: '', color: TINTS[3] }];
  if (o.step === 0) return `<div class="onb fade"><div class="wordmark">nido<i>.</i></div><div class="onb-art">${nest({ drop: true, interactive: false, people: ghost })}</div><h1>Los papeles de tu familia, en un solo lugar.</h1><p class="lead">CURP, pasaportes, pólizas. A la mano cuando te los piden.</p><ul class="points"><li><span class="icwrap">${ic('shield')}</span><div><b>Todo vive en tu teléfono</b><span>Sin cuenta, sin registro y sin servidores.</span></div></li><li><span class="icwrap">${ic('offline')}</span><div><b>Funciona sin internet</b><span>También en la fila del trámite, sin señal.</span></div></li><li><span class="icwrap">${ic('hand')}</span><div><b>Tú decides qué compartes</b><span>Un dato a la vez, no el archivo completo.</span></div></li></ul><button class="btn" data-act="onbNext">Continuar</button></div>`;
  if (o.step === 1) return `<div class="onb fade"><div class="wordmark">nido<i>.</i></div><div class="onb-art"><svg class="ic" viewBox="0 0 24 24" style="width:112px;height:112px;stroke-width:1.1" aria-hidden="true">${ICONS.faceid}</svg></div><h1>Solo tú abres tu nido.</h1><p class="lead">Nido se abre con Face ID o con el código de tu teléfono, y se bloquea cuando sales. No hay una contraseña más que recordar.</p><button class="btn" data-act="onbAuth">${ic('faceid')}Activar Face ID</button><p class="note" style="text-align:center">En este prototipo Face ID está simulado.</p></div>`;
  return `<div class="onb fade"><div class="wordmark">nido<i>.</i></div><div class="onb-art">${nest({ drop: true, interactive: false, people: [{ id: 'me', alias: o.alias || 'Tú', color: TINTS[0] }] })}</div><h1>¿Cómo te decimos?</h1><p class="lead">Un nombre corto o apodo basta. No te pedimos correo, teléfono ni CURP.</p><form class="form" data-submit="onbFinish"><label class="lbl">Tu nombre o apodo<input class="input" data-bind="onb.alias" value="${esc(o.alias)}" maxlength="24" autocomplete="given-name" enterkeyhint="done" placeholder="Por ejemplo, Mariana"></label><button class="btn" type="submit" data-valid="onbAlias">Crear mi nido</button></form></div>`;
}
const lockView = () => `<div class="lock"><div class="wordmark">nido<i>.</i></div><p>Tu nido está cerrado.</p><button class="btn" data-act="unlock">${ic('faceid')}Abrir con Face ID</button></div>`;

/* ───────── hojas ───────── */
const sheetShell = (title, body, key) => `<div class="scrim${ui.fx.sheet ? ' in' : ''}" data-act="closeSheet" data-self="1"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="grabber"></div><div class="sheet-head"><h2>${esc(title)}</h2><button class="iconbtn" data-act="closeSheet" aria-label="Cerrar">${ic('x')}</button></div><div class="sheet-body" data-scroll="sheet:${key}">${body}</div></div></div>`;
const sheets = {
  profile(s) {
    const self = s.kind === 'self';
    let body = `<form class="form" data-submit="saveProfile"><label class="lbl">Nombre o apodo<input class="input" data-bind="sheet.alias" value="${esc(s.alias)}" maxlength="24" autocomplete="off" placeholder="Como le dicen en casa"></label>`;
    if (!self) {
      body += `<div class="lbl">Parentesco<div class="pills" role="radiogroup">${RELS.map(r => `<button type="button" class="pill" role="radio" aria-checked="${s.relation === r}" data-act="sheetSet" data-k="relation" data-v="${r}">${r}</button>`).join('')}</div></div>
      <div class="lbl">Es<div class="pills" role="radiogroup"><button type="button" class="pill" role="radio" aria-checked="${s.kind === 'adult'}" data-act="sheetSet" data-k="kind" data-v="adult">Mayor de edad</button><button type="button" class="pill" role="radio" aria-checked="${s.kind === 'minor'}" data-act="sheetSet" data-k="kind" data-v="minor">Menor de edad</button></div></div>
      <label class="check"><input type="checkbox" data-bind="sheet.consent" ${s.consent ? 'checked' : ''}><span>${s.kind === 'minor' ? '<b>Soy su madre, padre o tutor.</b> Entiendo que soy responsable de sus documentos y de con quién los comparto.' : '<b>Tengo su autorización</b> para guardar sus documentos en mi teléfono. Si me pide borrarlos, puedo eliminar su perfil completo.'}</span></label>`;
    }
    body += `<button class="btn" type="submit" data-valid="profile">${s.id ? 'Guardar cambios' : 'Agregar al nido'}</button><p class="note" style="margin:0;text-align:center">No hace falta su CURP para crear el perfil.</p></form>`;
    return sheetShell(s.id ? 'Editar perfil' : 'Nueva persona', body, 'profile');
  },
  confirm(s) {
    return sheetShell(s.title, `<p>${esc(s.body)}</p><div class="stack"><button class="btn danger" data-act="${s.act}" data-id="${s.id || ''}">${esc(s.cta)}</button><button class="btn ghost" data-act="closeSheet">Cancelar</button></div>`, 'confirm');
  },
  share(s) {
    const d = docOf(s.docId), n = d.fields.filter(f => s.sel[f.key]).length;
    return sheetShell('Compartir datos', `<p>Elige solo lo que te pidieron. El archivo no se comparte.</p><div class="form">${d.fields.map(f => `<label class="check"><input type="checkbox" data-bind="sheet.sel.${esc(f.key)}" data-on="shareCount" ${s.sel[f.key] ? 'checked' : ''}><span><b>${esc(f.label)}</b><br><span class="mono">${esc(f.sensitive ? mask(f.value) : f.value)}</span></span></label>`).join('')}<div class="banner warn">${ic('alert')}<span>Quien reciba estos datos puede guardarlos o reenviarlos.</span></div><button class="btn" data-act="doShare" id="sharebtn" ${n ? '' : 'disabled'}>${ic('share')}<span>${shareLabel(n)}</span></button></div>`, 'share');
  },
  image(s) {
    const d = docOf(s.docId);
    return sheetShell(d.title, `<img src="${imgSrc(d)}" alt="Archivo de ${esc(d.title)}" style="width:100%;border-radius:16px;display:block">`, 'image');
  },
  tramite(s) {
    return sheetShell('Nueva lista de trámite', `<div class="form"><div class="lbl">¿Para quién?<div class="pills" role="radiogroup">${state.profiles.map(p => `<button class="pill" role="radio" aria-checked="${s.profileId === p.id}" data-act="sheetSet" data-k="profileId" data-v="${p.id}">${egg(p)}${esc(p.alias)}</button>`).join('')}</div></div><div class="lbl">¿Qué vas a preparar?<div class="stack">${TRAMITES.map(t => `<button class="srcbtn" data-act="addTramite" data-tpl="${t.id}"><span class="icwrap">${ic('list')}</span><span><b>${t.title}</b><small>${t.items.map(i => TYPES[i].title).join(', ')}</small></span></button>`).join('')}</div></div><p class="note" style="margin:0">Son listas personales para organizarte, no requisitos oficiales.</p></div>`, 'tramite');
  },
  backupExport(s) {
    if (!vault.ok) return sheetShell('Exportar respaldo', `<div class="banner warn">${ic('alert')}<span>Este navegador no permite cifrar. Abre el prototipo desde su dirección https para probar el respaldo.</span></div>`, 'bx');
    return sheetShell('Exportar respaldo', `<p>Crea una contraseña solo para este archivo. Sin ella, el respaldo no se puede abrir.</p><form class="form" data-submit="doBackup"><label class="lbl">Contraseña del respaldo <small>Mínimo 8 caracteres.</small><input class="input" type="password" data-bind="sheet.p1" value="${esc(s.p1)}" autocomplete="new-password"></label><label class="lbl">Repítela<input class="input" type="password" data-bind="sheet.p2" value="${esc(s.p2)}" autocomplete="new-password"></label>${s.error ? `<p class="err" role="alert">${esc(s.error)}</p>` : ''}<button class="btn" type="submit" data-valid="backup">${s.busy ? 'Cifrando…' : 'Cifrar y guardar archivo'}</button></form>`, 'bx');
  },
  backupRestore(s) {
    if (!vault.ok) return sheetShell('Restaurar respaldo', `<div class="banner warn">${ic('alert')}<span>Este navegador no permite descifrar. Abre el prototipo desde su dirección https.</span></div>`, 'br');
    return sheetShell('Restaurar respaldo', `<p>Lo que hay ahora en este dispositivo se reemplaza por el contenido del respaldo.</p><form class="form" data-submit="doRestore"><div class="srcbtn"><span class="icwrap">${ic('folder')}</span><span><b>${s.fileName ? esc(s.fileName) : 'Elegir archivo'}</b><small>${s.fileName ? 'Toca para cambiarlo' : 'Un archivo .nido'}</small></span><input type="file" accept=".nido,application/json,application/octet-stream" data-file="restore" aria-label="Elegir archivo de respaldo"></div><label class="lbl">Contraseña del respaldo<input class="input" type="password" data-bind="sheet.pass" value="${esc(s.pass)}" autocomplete="current-password"></label>${s.error ? `<p class="err" role="alert">${esc(s.error)}</p>` : ''}<button class="btn" type="submit" data-valid="restore">${s.busy ? 'Abriendo…' : 'Restaurar'}</button></form>`, 'br');
  },
};
const shareLabel = n => n ? `Compartir ${plural(n, 'dato', 'datos')}` : 'Elige al menos un dato';

/* ───────── captura (RF-03, RF-04) ───────── */
function captureView() {
  const c = ui.capture, order = ['type', 'source', 'preview', 'review'];
  const idx = c.step === 'reading' ? 2 : order.indexOf(c.step);
  const titles = { type: 'Nuevo documento', source: TYPES[c.type]?.title || c.title || 'Documento', preview: 'Revisa la imagen', reading: 'Leyendo', review: c.editing ? 'Editar documento' : 'Revisa los datos' };
  const head = `<div class="cap-head"><button class="textbtn" data-act="capBack">${c.step === 'type' || c.editing ? 'Cancelar' : 'Atrás'}</button><h2>${esc(titles[c.step])}</h2>${c.step !== 'type' && !c.editing ? `<button class="textbtn" data-act="capCancel">Cancelar</button>` : '<span></span>'}</div>${c.editing ? '' : `<div class="steps" aria-hidden="true">${order.map((_, i) => `<i class="${i <= idx ? 'on' : ''}"></i>`).join('')}</div>`}`;
  return `<div class="cap${ui.fx.cap ? ' in' : ''}" role="dialog" aria-modal="true" aria-label="${esc(titles[c.step])}">${head}${capSteps[c.step](c)}</div>`;
}
const capSteps = {
  type(c) {
    let h = `<div class="cap-scroll" data-scroll="cap:type"><div class="lbl">¿De quién es?<div class="pills" role="radiogroup">${state.profiles.map(p => `<button class="pill" role="radio" aria-checked="${c.profileId === p.id}" data-act="capSet" data-k="profileId" data-v="${p.id}">${egg(p)}${esc(p.alias)}</button>`).join('')}</div></div>`;
    CATS.forEach(cat => { const ts = Object.entries(TYPES).filter(([, t]) => t.cat === cat); h += `<p class="catname">${cat}</p><div class="typegrid">${ts.map(([k, t]) => `<button class="typebtn" data-act="capType" data-type="${k}">${esc(t.title)}</button>`).join('')}</div>`; });
    return h + `<p class="catname">¿No está en la lista?</p><button class="typebtn" style="width:100%" data-act="capType" data-type="otro">Otro documento</button></div>`;
  },
  source(c) {
    const denied = c.error === 'denied';
    return `<div class="cap-scroll" data-scroll="cap:source"><div class="stack">${denied ? `<div class="banner warn" role="alert">${ic('alert')}<span><b>Nido no tiene permiso para usar la cámara.</b> Puedes importar el documento desde Archivos, o activar la cámara en Ajustes del teléfono.</span></div>` : ''}
      <div class="srcbtn"><span class="icwrap">${ic('camera')}</span><span><b>Tomar foto</b><small>Sobre una superficie lisa y con buena luz.</small></span>${state.settings.ocr === 'denied' ? `<button data-act="capDenied" aria-label="Tomar foto" style="position:absolute;inset:0"></button>` : `<input type="file" accept="image/*" capture="environment" data-file="capture" aria-label="Tomar foto">`}</div>
      <div class="srcbtn"><span class="icwrap">${ic('folder')}</span><span><b>Elegir de Archivos</b><small>Una imagen o un PDF.</small></span><input type="file" accept="image/*,application/pdf" data-file="capture" aria-label="Elegir de Archivos"></div>
      <button class="srcbtn" data-act="capSample"><span class="icwrap">${ic('doc')}</span><span><b>Usar un documento de ejemplo</b><small>Para probar sin un papel a la mano.</small></span></button>
      <button class="btn ghost" data-act="capManual">Escribir los datos sin archivo</button></div>
      <p class="note">La imagen no sale de tu teléfono. Nada se guarda hasta que confirmes los datos.</p></div>`;
  },
  preview(c) {
    const bad = state.settings.ocr === 'unreadable' && !c.isPdf;
    return `<div class="cap-scroll" data-scroll="cap:preview">${c.isPdf ? `<div class="pdf">${ic('doc')}<span>${esc(c.fileName)}</span></div>` : `<div class="preview"><img src="${c.image === 'sample' ? sampleDoc(c.title) : c.image}" alt="Vista previa del documento"><div class="crop"><i></i><i></i><i></i><i></i></div></div>`}
      <div style="margin-top:14px">${bad ? `<div class="banner bad" role="alert">${ic('alert')}<span><b>No alcanzamos a leerla.</b> Salió borrosa o con reflejos. Repítela con más luz, o escribe los datos a mano.</span></div>` : `<div class="banner">${ic('check')}<span><b>Se ve nítida.</b> El recorte toma el documento completo.</span></div>`}</div></div>
      <div class="cap-foot">${bad ? `<button class="btn" data-act="capRetake">Repetir</button><button class="btn ghost" data-act="capManual">Escribir los datos a mano</button>` : `<button class="btn" data-act="capRead">Usar esta imagen</button><button class="btn ghost" data-act="capRetake">Repetir</button>`}</div>`;
  },
  reading(c) {
    return `<div class="cap-scroll">${c.isPdf ? '' : `<div class="preview"><img src="${c.image === 'sample' ? sampleDoc(c.title) : c.image}" alt=""><div class="scanline"></div></div>`}<div class="reading" role="status"><h2>Leyendo el documento…</h2><p class="sub">En tu teléfono, sin enviarlo a ningún lado.</p></div></div>`;
  },
  review(c) {
    const pending = c.fields.filter(f => f.doubt).length, p = profile(c.profileId);
    let h = `<div class="cap-scroll" data-scroll="cap:review"><div class="form">`;
    if (c.notice === 'ocr') h += `<div class="banner">${ic('check')}<span><b>Leímos ${plural(c.fields.length, 'dato', 'datos')}.</b> Compáralos con tu documento antes de guardar. <span class="sub">(Prototipo: la lectura usa valores de ejemplo.)</span></span></div>`;
    if (c.notice === 'empty') h += `<div class="banner warn" role="alert">${ic('alert')}<span><b>No encontramos texto en la imagen.</b> Escribe los datos a mano; el archivo se guarda igual.</span></div>`;
    h += `<div class="who mini" style="margin:0">${p ? egg(p) : ''}<span>Para ${esc(p?.alias || '')}</span></div>
      <label class="lbl">Nombre del documento<input class="input" data-bind="capture.title" data-on="capValid" value="${esc(c.title)}" maxlength="40" placeholder="Por ejemplo, Credencial del club"></label>
      <label class="lbl">Categoría<input class="input" list="catlist" data-bind="capture.category" data-on="capValid" value="${esc(c.category)}" maxlength="24" placeholder="Elige una o escribe la tuya"><datalist id="catlist">${allCats().map(x => `<option value="${esc(x)}">`).join('')}</datalist></label>`;
    h += c.fields.map((f, i) => `<div class="rfield${f.doubt ? ' doubt' : ''}"><div class="rfield-top"><input class="flabel" data-bind="capture.fields.${i}.label" value="${esc(f.label)}" aria-label="Nombre del dato ${i + 1}" placeholder="Nombre del dato" maxlength="32"><button class="xbtn" data-act="capDelField" data-i="${i}" aria-label="Quitar ${esc(f.label || 'dato')}">${ic('x')}</button></div><input class="input mono" data-bind="capture.fields.${i}.value" data-on="capEdited" data-i="${i}" value="${esc(f.value)}" aria-label="${esc(f.label || 'Valor')}" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Escribe el dato">${f.doubt ? `<div class="doubtmsg"><span class="dm">${ic('alert')}<span>No estamos seguros de este dato.</span></span><button class="btn small" data-act="capConfirm" data-i="${i}">Está bien</button></div>` : ''}</div>`).join('');
    h += `<button class="btn ghost small" style="width:100%" data-act="capAddField">${ic('plus')}Agregar un dato</button>
      <label class="lbl">Fecha de emisión <small>Opcional.</small><input class="input" type="date" data-bind="capture.issued" value="${esc(c.issued)}"></label>
      <label class="check"><input type="checkbox" data-bind="capture.noExpiry" data-on="rerender" ${c.noExpiry ? 'checked' : ''}><span><b>No vence, o no sé cuándo</b><br>Nido no asume vigencias: sin fecha, no hay avisos.</span></label>
      ${c.noExpiry ? '' : `<label class="lbl">Fecha de vencimiento<input class="input" type="date" data-bind="capture.expires" data-on="capValid" value="${esc(c.expires)}"></label>`}
    </div></div><div class="cap-foot"><p class="hint" id="caphint">${capHint(c)}</p><button class="btn" data-act="capSave" data-valid="capture">${c.editing ? 'Guardar cambios' : 'Confirmar y guardar'}</button></div>`;
    return h;
  },
};
function capHint(c) {
  const pending = c.fields.filter(f => f.doubt).length;
  if (pending) return `${pending === 1 ? 'Falta 1 dato' : `Faltan ${pending} datos`} por revisar`;
  if (!c.title.trim()) return 'Ponle un nombre al documento';
  if (!c.noExpiry && !c.expires) return 'Indica cuándo vence, o marca que no vence';
  return c.editing ? '' : 'Al guardar confirmas que revisaste los datos';
}
const capOK = c => !c.fields.some(f => f.doubt) && c.title.trim() && (c.noExpiry || c.expires);

const validators = {
  onbAlias: () => ui.onb.alias.trim().length > 0,
  profile: () => ui.sheet && ui.sheet.alias.trim() && (ui.sheet.kind === 'self' || ui.sheet.consent),
  backup: () => ui.sheet && !ui.sheet.busy && ui.sheet.p1.length >= 8 && ui.sheet.p1 === ui.sheet.p2,
  restore: () => ui.sheet && !ui.sheet.busy && ui.sheet.text && ui.sheet.pass,
  capture: () => ui.capture && capOK(ui.capture),
};
const refreshValid = () => $$('[data-valid]').forEach(el => { el.disabled = !validators[el.dataset.valid](); });

/* ───────── render ───────── */
function render() {
  const keep = {}; $$('[data-scroll]').forEach(el => { keep[el.dataset.scroll] = [el.scrollTop, el.scrollLeft]; });
  let h;
  if (ui.booting) h = `<div class="lock"><div class="wordmark">nido<i>.</i></div></div>`;
  else if (!state.onboarded) h = onboarding();
  else if (ui.locked) h = lockView();
  else {
    const c = cur(), key = c.s + (c.id ? ':' + c.id : '');
    h = `<main class="screen ${ui.fx.screen || ''}"><div class="scroll" data-scroll="main:${key}">${screens[c.s](c)}</div></main>`;
    if (['inicio', 'documentos', 'profile'].includes(c.s) && state.profiles.length && liveDocs().length) h += `<button class="fab" data-act="capture"${c.s === 'profile' ? ` data-pid="${c.id}"` : ''}>${ic('plus')}Agregar</button>`;
    h += `<nav class="tabbar" aria-label="Secciones">${Object.entries(TABS).map(([k, l]) => `<button class="tab" data-act="tab" data-tab="${k}" ${ui.tab === k ? 'aria-current="page"' : ''}>${ic({ inicio: 'home', documentos: 'doc', calendario: 'cal', ajustes: 'gear' }[k])}<span>${l}</span></button>`).join('')}</nav>`;
    if (ui.capture) h += captureView();
    if (ui.sheet) h += sheets[ui.sheet.name](ui.sheet);
  }
  $('#app').innerHTML = h;
  $$('[data-scroll]').forEach(el => { const k = keep[el.dataset.scroll]; if (k) { el.scrollTop = k[0]; el.scrollLeft = k[1]; } });
  ui.fx = {};
  refreshValid();
}

function toast(msg, icon = 'check') {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = ic(icon) + `<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 2400);
}
const haptic = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };

function auth() {
  return new Promise(res => {
    const el = $('#auth'), fast = reduced();
    el.className = ''; el.hidden = false;
    el.innerHTML = `<div class="faceid" role="status">${ic('faceid')}<b>Face ID</b><small>Simulado</small></div>`;
    setTimeout(() => { el.classList.add('ok'); $('.faceid', el).innerHTML = `${ic('check')}<b>Face ID</b><small>Simulado</small>`; }, fast ? 150 : 600);
    setTimeout(() => { el.hidden = true; el.innerHTML = ''; res(true); }, fast ? 350 : 980);
  });
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove(); return ok;
  }
}

/* ───────── navegación ───────── */
const go = (entry) => { ui.revealed = {}; ui.stack.push(entry); ui.fx.screen = 'push'; render(); $('.scroll').scrollTop = 0; };
const back = () => { ui.revealed = {}; ui.stack.pop(); ui.fx.screen = 'pop'; render(); };
const closeSheet = () => { ui.sheet = null; render(); };
const openSheet = s => { ui.sheet = s; ui.fx.sheet = true; render(); };
const touch = () => { persist(); render(); };

function startCapture({ pid, type } = {}) {
  if (!state.profiles.length) return openSheet({ name: 'profile', alias: '', relation: RELS[0], kind: 'adult', consent: false });
  const c = cur();
  ui.capture = { step: 'type', profileId: pid || (c.s === 'profile' ? c.id : state.profiles[0].id), type: null, title: '', category: '', fields: [], image: null, fileName: '', isPdf: false, issued: '', expires: '', noExpiry: true, notice: '', error: '' };
  ui.fx.cap = true;
  if (type) return acts.capType({ type });
  render();
}
function finishRead() {
  const c = ui.capture; if (!c || c.step !== 'reading') return;
  const mode = state.settings.ocr;
  if (mode === 'empty' || c.type === 'otro') { c.fields = c.type === 'otro' ? [{ key: uid(), label: '', sensitive: true, value: '', origin: 'manual', doubt: false }] : blankFields(c.type); c.notice = 'empty'; }
  else { c.fields = genFields(c.type, { doubt: true }); c.notice = 'ocr'; }
  c.step = 'review'; render();
}
function downscale(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1400 / Math.max(img.width, img.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg', .82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('imagen')); };
    img.src = url;
  });
}

function seedDemo() {
  const me = state.profiles.find(p => p.kind === 'self') || state.profiles[0];
  const mk = (alias, relation, kind) => { const p = { id: uid(), alias, relation, kind, consent: true, color: TINTS[state.profiles.length % TINTS.length] }; state.profiles.push(p); return p; };
  const add = (p, type, exp, extra = {}) => { const t = TYPES[type]; const d = { id: uid(), profileId: p.id, type, category: t.cat, title: t.title, fields: genFields(type), image: 'sample', fileName: '', issued: addDays(-400 - rnd(900)), expires: exp == null ? null : addDays(exp), alerts: [...state.settings.alerts], archived: false, modified: addDays(-rnd(60)), ...extra }; state.docs.push(d); return d; };
  const diego = mk('Diego', 'Pareja', 'adult'), sofi = mk('Sofi', 'Hija o hijo', 'minor'), lupita = mk('Lupita', 'Madre o padre', 'adult');
  const myCurp = add(me, 'curp'); add(me, 'ine', 1600); add(me, 'pasaporte', 410); const myRfc = add(me, 'rfc'); add(me, 'licencia', 6); add(me, 'seguroauto', 75);
  add(diego, 'curp'); add(diego, 'pasaporte', 900); add(diego, 'cedula');
  const sCurp = add(sofi, 'curp'); add(sofi, 'acta'); add(sofi, 'pasaporte', 24); add(sofi, 'poliza', 200);
  add(lupita, 'curp'); add(lupita, 'nss'); add(lupita, 'visa', -12);
  state.uses[`${sCurp.id}|curp`] = 5; state.uses[`${myRfc.id}|rfc`] = 3; state.uses[`${myCurp.id}|curp`] = 2;
  state.tramites.push({ id: uid(), tpl: 'viaje', title: 'Viaje internacional', profileId: sofi.id, items: ['pasaporte', 'visa', 'poliza'] });
}

/* ───────── acciones ───────── */
const acts = {
  // onboarding y bloqueo
  onbNext() { ui.onb.step = 1; render(); },
  async onbAuth() { await auth(); ui.onb.step = 2; render(); const i = $('.onb .input'); i && i.focus(); },
  onbFinish() {
    const alias = ui.onb.alias.trim(); if (!alias) return;
    state.profiles.push({ id: uid(), alias, relation: 'Yo', kind: 'self', consent: true, color: TINTS[0] });
    state.onboarded = true; ui.onb = { step: 0, alias: '' }; ui.fx = { screen: 'fade', eggs: true }; touch();
  },
  async unlock() { await auth(); ui.locked = false; ui.fx = { screen: 'fade', eggs: cur().s === 'inicio' }; render(); },
  lockNow() { lock(); },

  // navegación
  tab({ tab }) { ui.revealed = {}; const same = ui.tab === tab; ui.tab = tab; ui.stack = []; ui.fx.screen = same ? '' : 'fade'; ui.fx.eggs = tab === 'inicio' && !same; render(); if (same) $('.scroll').scrollTop = 0; },
  back,
  openProfile({ id }) { go({ s: 'profile', id }); },
  openDoc({ id }) { go({ s: 'doc', id }); },
  openTramite({ id }) { go({ s: 'tramite', id }); },
  setCat({ cat }) { ui.cat = cat; render(); },
  closeSheet(_, el, e) { if (el.dataset.self && e.target !== el) return; closeSheet(); },
  sheetSet({ k, v }) { ui.sheet[k] = v; if (k === 'kind') ui.sheet.consent = false; render(); },

  // perfiles
  newProfile() { openSheet({ name: 'profile', alias: '', relation: RELS[0], kind: 'adult', consent: false }); },
  editProfile({ id }) { const p = profile(id); openSheet({ name: 'profile', id, alias: p.alias, relation: p.relation, kind: p.kind, consent: true }); },
  saveProfile() {
    const s = ui.sheet; if (!validators.profile()) return;
    if (s.id) Object.assign(profile(s.id), { alias: s.alias.trim(), relation: s.kind === 'self' ? 'Yo' : s.relation, kind: s.kind });
    else state.profiles.push({ id: uid(), alias: s.alias.trim(), relation: s.relation, kind: s.kind, consent: true, color: TINTS[state.profiles.length % TINTS.length] });
    ui.sheet = null; haptic(); toast(s.id ? 'Perfil actualizado' : `${s.alias.trim()} ya está en el nido`); touch();
  },
  askDeleteProfile({ id }) { const p = profile(id), n = state.docs.filter(d => d.profileId === id).length; openSheet({ name: 'confirm', id, act: 'deleteProfile', title: `¿Eliminar a ${p.alias}?`, body: `Se borran su perfil, ${plural(n, 'documento', 'documentos')}, los archivos y sus avisos. No se puede deshacer.`, cta: 'Eliminar perfil completo' }); },
  deleteProfile({ id }) {
    const gone = state.docs.filter(d => d.profileId === id).map(d => d.id);
    state.docs = state.docs.filter(d => d.profileId !== id); state.profiles = state.profiles.filter(p => p.id !== id); state.tramites = state.tramites.filter(t => t.profileId !== id);
    Object.keys(state.uses).forEach(k => { if (gone.includes(k.split('|')[0])) delete state.uses[k]; });
    ui.sheet = null; ui.stack = []; ui.fx.screen = 'pop'; toast('Perfil eliminado', 'trash'); touch();
  },

  // documentos
  async reveal({ id }) { if (ui.revealed[id]) { delete ui.revealed[id]; return render(); } await auth(); ui.revealed[id] = true; render(); },
  async copyField({ id, key }) {
    const d = docOf(id), f = d && d.fields.find(x => x.key === key); if (!f) return;
    const ok = await copyText(String(f.value));
    if (!ok) return toast('No se pudo copiar. Muestra el dato y cópialo a mano.', 'alert');
    const k = `${id}|${key}`; state.uses[k] = (state.uses[k] || 0) + 1; persist(); haptic();
    toast(`${f.label} de ${profile(d.profileId)?.alias || ''} copiado`);
  },
  toggleAlert({ id, n }) { const d = docOf(id); n = +n; d.alerts = d.alerts.includes(n) ? d.alerts.filter(x => x !== n) : [...d.alerts, n]; touch(); },
  viewImage({ id }) { openSheet({ name: 'image', docId: id }); },
  share({ id }) { openSheet({ name: 'share', docId: id, sel: {} }); },
  async doShare() {
    const s = ui.sheet, d = docOf(s.docId), fs = d.fields.filter(f => s.sel[f.key]); if (!fs.length) return;
    const text = fs.map(f => `${f.label}: ${f.value}`).join('\n');
    ui.noLockUntil = Date.now() + 12e4;
    if (navigator.share) { try { await navigator.share({ text }); closeSheet(); } catch (e) { /* cancelado */ } return; }
    const ok = await copyText(text); closeSheet(); toast(ok ? `${plural(fs.length, 'dato copiado', 'datos copiados')} para pegar donde lo necesites` : 'No se pudo compartir', ok ? 'check' : 'alert');
  },
  editDoc({ id }) {
    const d = docOf(id);
    ui.capture = { editing: id, step: 'review', profileId: d.profileId, type: d.type, title: d.title, category: d.category, fields: d.fields.map(f => ({ ...f, doubt: false })), image: d.image, fileName: d.fileName, isPdf: false, issued: d.issued || '', expires: d.expires || '', noExpiry: !d.expires, notice: '', error: '' };
    ui.fx.cap = true; render();
  },
  archiveDoc({ id }) { const d = docOf(id); d.archived = !d.archived; toast(d.archived ? 'Archivado. Lo encuentras en Documentos › Archivados.' : 'De vuelta en tu nido', 'archive'); touch(); },
  askDeleteDoc({ id }) { const d = docOf(id); openSheet({ name: 'confirm', id, act: 'deleteDoc', title: `¿Eliminar ${d.title}?`, body: 'Se borran sus datos, el archivo y sus avisos. No se puede deshacer.', cta: 'Eliminar documento' }); },
  deleteDoc({ id }) {
    state.docs = state.docs.filter(d => d.id !== id);
    Object.keys(state.uses).forEach(k => { if (k.split('|')[0] === id) delete state.uses[k]; });
    ui.sheet = null; ui.stack.pop(); ui.fx.screen = 'pop'; toast('Documento eliminado', 'trash'); touch();
  },

  // trámites
  newTramite() { openSheet({ name: 'tramite', profileId: state.profiles[0]?.id }); },
  addTramite({ tpl }) { const t = TRAMITES.find(x => x.id === tpl), id = uid(); state.tramites.push({ id, tpl, title: t.title, profileId: ui.sheet.profileId, items: [...t.items] }); ui.sheet = null; persist(); go({ s: 'tramite', id }); },
  askDeleteTramite({ id }) { openSheet({ name: 'confirm', id, act: 'deleteTramite', title: '¿Eliminar esta lista?', body: 'Tus documentos no se tocan; solo se borra la lista.', cta: 'Eliminar lista' }); },
  deleteTramite({ id }) { state.tramites = state.tramites.filter(t => t.id !== id); ui.sheet = null; ui.stack.pop(); ui.fx.screen = 'pop'; touch(); },

  // captura
  capture({ pid, type }) { startCapture({ pid, type }); },
  capSet({ k, v }) { ui.capture[k] = v; render(); },
  capType({ type }) {
    const c = ui.capture, t = TYPES[type];
    Object.assign(c, { type, title: t ? t.title : '', category: t ? t.cat : '', noExpiry: !(t ? t.exp : 0), step: 'source', error: '' });
    render();
  },
  capDenied() { ui.capture.error = 'denied'; render(); },
  capSample() { Object.assign(ui.capture, { image: 'sample', isPdf: false, fileName: '', step: 'preview' }); render(); },
  capManual() { const c = ui.capture; c.fields = c.type === 'otro' ? [{ key: uid(), label: '', sensitive: true, value: '', origin: 'manual', doubt: false }] : blankFields(c.type); c.notice = ''; c.step = 'review'; if (state.settings.ocr === 'unreadable') { c.image = null; c.fileName = ''; } render(); },
  capRetake() { Object.assign(ui.capture, { image: null, fileName: '', isPdf: false, step: 'source' }); render(); },
  capRead() { ui.capture.step = 'reading'; render(); setTimeout(finishRead, reduced() ? 500 : 1500); },
  capConfirm({ i }) { ui.capture.fields[+i].doubt = false; render(); },
  capDelField({ i }) { ui.capture.fields.splice(+i, 1); render(); },
  capAddField() { ui.capture.fields.push({ key: uid(), label: '', sensitive: true, value: '', origin: 'manual', doubt: false }); render(); const els = $$('.flabel'); els[els.length - 1]?.focus(); },
  capBack() {
    const c = ui.capture;
    if (c.editing || c.step === 'type') return acts.capCancel();
    c.step = { source: 'type', preview: 'source', reading: 'source', review: 'source' }[c.step]; c.error = ''; render();
  },
  capCancel() { ui.capture = null; render(); },
  capSave() {
    const c = ui.capture; if (!capOK(c)) return;
    const fields = c.fields.filter(f => String(f.label).trim() || String(f.value).trim()).map(f => ({ key: f.key, label: String(f.label).trim() || 'Dato', value: String(f.value).trim(), sensitive: f.sensitive, origin: f.origin }));
    const data = { profileId: c.profileId, type: c.type, title: c.title.trim(), category: c.category.trim() || 'Otros', fields, image: c.image, fileName: c.fileName, issued: c.issued || null, expires: c.noExpiry ? null : c.expires, modified: iso(today()) };
    let id = c.editing;
    if (id) Object.assign(docOf(id), data);
    else { id = uid(); state.docs.push({ id, ...data, alerts: [...state.settings.alerts], archived: false }); }
    ui.capture = null; haptic(); persist();
    toast(c.editing ? 'Cambios guardados' : `Guardado en el nido de ${profile(c.profileId)?.alias || ''}`);
    if (!c.editing) { ui.revealed = {}; ui.stack = cur().s === 'profile' || cur().s === 'tramite' ? ui.stack : []; ui.stack.push({ s: 'doc', id }); ui.fx.screen = 'push'; }
    render();
  },

  // ajustes
  setLock({ v }) { state.settings.lock = v; touch(); },
  setOcr({ v }) { state.settings.ocr = v; touch(); },
  toggleDefaultAlert({ n }) { const s = state.settings; n = +n; s.alerts = s.alerts.includes(n) ? s.alerts.filter(x => x !== n) : [...s.alerts, n]; touch(); },
  seed() { seedDemo(); ui.tab = 'inicio'; ui.stack = []; ui.fx = { screen: 'fade', eggs: true }; toast('Familia de ejemplo cargada'); touch(); },
  askWipe() { openSheet({ name: 'confirm', act: 'wipe', title: '¿Borrar todo?', body: 'Se eliminan todos los perfiles, documentos, archivos y avisos de este dispositivo. No se puede deshacer.', cta: 'Borrar todo' }); },
  async wipe() { state = fresh(); await vault.wipe().catch(() => {}); Object.assign(ui, { tab: 'inicio', stack: [], sheet: null, capture: null, revealed: {}, q: '', cat: 'Todos', onb: { step: 0, alias: '' } }); render(); },
  backupExport() { openSheet({ name: 'backupExport', p1: '', p2: '', error: '', busy: false }); },
  backupRestore() { openSheet({ name: 'backupRestore', pass: '', text: '', fileName: '', error: '', busy: false }); },
  async doBackup() {
    const s = ui.sheet; if (!validators.backup()) return;
    s.busy = true; s.error = ''; render();
    try {
      const blob = new Blob([await makeBackup(s.p1)], { type: 'application/octet-stream' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `nido-respaldo-${iso(today())}.nido`;
      ui.noLockUntil = Date.now() + 12e4; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      ui.sheet = null; render(); toast('Respaldo cifrado listo');
    } catch (e) { s.busy = false; s.error = 'No se pudo crear el respaldo. Inténtalo de nuevo.'; render(); }
  },
  async doRestore() {
    const s = ui.sheet; if (!validators.restore()) return;
    s.busy = true; s.error = ''; render();
    try {
      const data = await readBackup(s.text, s.pass);
      state = { ...fresh(), ...data, onboarded: true, settings: { ...fresh().settings, ...data.settings } };
      ui.sheet = null; ui.tab = 'inicio'; ui.stack = []; ui.fx = { screen: 'fade', eggs: true }; toast('Respaldo restaurado'); touch();
    } catch (e) { s.busy = false; s.error = 'La contraseña no coincide o el archivo está dañado. No se cambió nada.'; render(); }
  },
};

/* efectos de inputs con data-on */
const hooks = {
  results() { $('#results').innerHTML = results(); },
  shareCount() { const s = ui.sheet, n = docOf(s.docId).fields.filter(f => s.sel[f.key]).length, b = $('#sharebtn'); b.disabled = !n; $('span', b).textContent = shareLabel(n); },
  capValid() { const h = $('#caphint'); if (h) h.textContent = capHint(ui.capture); },
  capEdited(el) { const f = ui.capture.fields[+el.dataset.i]; f.origin = 'manual'; if (f.doubt) { f.doubt = false; render(); const again = $(`[data-bind="capture.fields.${el.dataset.i}.value"]`); if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); } } },
  rerender() { render(); },
};

/* ───────── eventos ───────── */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const fn = acts[el.dataset.act]; if (fn) fn(el.dataset, el, e);
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.bind) { setPath(ui, el.dataset.bind, el.type === 'checkbox' ? el.checked : el.value); if (el.dataset.on) hooks[el.dataset.on](el); refreshValid(); }
});
document.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.toggle) { state.settings[el.dataset.toggle] = el.checked; persist(); return; }
  if (el.dataset.file === 'capture') {
    const file = el.files[0], c = ui.capture; if (!file || !c) return;
    if (file.type === 'application/pdf') Object.assign(c, { isPdf: true, fileName: file.name, image: null, step: 'preview' });
    else { try { Object.assign(c, { image: await downscale(file), fileName: file.name, isPdf: false, step: 'preview' }); } catch (err) { toast('No pudimos abrir ese archivo. Prueba con otro.', 'alert'); return; } }
    render();
  }
  if (el.dataset.file === 'restore') { const file = el.files[0]; if (!file) return; ui.sheet.text = await file.text(); ui.sheet.fileName = file.name; ui.sheet.error = ''; render(); }
});
document.addEventListener('pointerdown', e => { if (e.target.matches('input[type=file]')) ui.noLockUntil = Date.now() + 18e4; });
document.addEventListener('submit', e => { e.preventDefault(); const fn = acts[e.target.dataset.submit]; if (fn) fn({}); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (ui.sheet) closeSheet(); else if (ui.capture) acts.capCancel(); } });

function lock() { ui.locked = true; ui.revealed = {}; ui.sheet = null; render(); }
document.addEventListener('visibilitychange', () => {
  if (!state.onboarded || ui.booting) return;
  const cover = $('#cover');
  if (document.hidden) { ui.hiddenAt = Date.now(); if (state.settings.hide) cover.hidden = false; return; }
  cover.hidden = true;
  if (ui.locked || Date.now() < ui.noLockUntil) { ui.noLockUntil = 0; return; }
  const wait = { immediate: 0, '1min': 6e4, '5min': 3e5 }[state.settings.lock] ?? 0;
  if (Date.now() - ui.hiddenAt >= wait) lock();
});

/* ───────── arranque ───────── */
(async () => {
  render();
  await vault.init();
  const saved = await vault.load();
  if (saved) state = { ...fresh(), ...saved, settings: { ...fresh().settings, ...saved.settings } };
  ui.booting = false; ui.locked = state.onboarded;
  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
})();
