/* مدار — إدارة عملاء السوشيال ميديا
   كل البيانات مشفّرة (AES-GCM) ومحفوظة على الجهاز فقط */
'use strict';

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n, l = 2) => String(n).padStart(l, '0');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const enc = new TextEncoder(), dec = new TextDecoder();
const APP = window.AndroidBridge || null; // داخل تطبيق Android
const blobToB64 = blob => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(blob); });

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/><path d="M16 4a4 4 0 0 1 0 8M22 21c0-3-1.8-5.6-4.5-6.6"/>',
  userPlus: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7M19 8v6M16 11h6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  active: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  pause: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
  stop: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/>',
  msg: '<path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-6.2A8 8 0 1 1 21 12z"/>',
  print: '<path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2"/><rect x="6" y="14" width="12" height="7"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  upload: '<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 10h18M8 2v4M16 2v4"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16" cy="14.5" r="1"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

const PLATFORMS = [
  { k: 'facebook', n: 'فيسبوك', bg: '#1877F2', t: 'f' },
  { k: 'instagram', n: 'إنستجرام', bg: 'linear-gradient(45deg,#f58529,#dd2a7b,#8134af)', t: 'IG' },
  { k: 'whatsapp', n: 'واتساب', bg: '#25D366', t: 'WA' },
  { k: 'linkedin', n: 'لينكدإن', bg: '#0A66C2', t: 'in' },
  { k: 'google', n: 'جوجل', bg: '#4285F4', t: 'G' },
  { k: 'gmaps', n: 'خرائط جوجل', bg: '#34A853', t: 'GM' },
  { k: 'snapchat', n: 'سناب شات', bg: '#FFFC00', t: 'SC', dark: 1 },
  { k: 'tiktok', n: 'تيك توك', bg: '#111111', t: 'TT' },
  { k: 'youtube', n: 'يوتيوب', bg: '#FF0000', t: 'YT' },
  { k: 'pinterest', n: 'بنترست', bg: '#E60023', t: 'P' },
  { k: 'x', n: 'X (تويتر)', bg: '#000000', t: 'X' }
];
const PMAP = Object.fromEntries(PLATFORMS.map(p => [p.k, p]));
const pbadge = (k, lg) => { const p = PMAP[k]; if (!p) return ''; return `<span class="pb${lg ? ' lg' : ''}" title="${esc(p.n)}" style="background:${p.bg};${p.dark ? 'color:#111' : ''}">${p.t}</span>`; };

const SERVICES = [
  { id: 1, n: 'إدارة السوشيال ميديا بدون إعلانات' },
  { id: 2, n: 'تسويق سوشيال ميديا' },
  { id: 3, n: 'تصاميم' },
  { id: 4, n: 'باقة متكاملة: إدارة + إعلانات + تصميم' },
  { id: 5, n: 'تسويق إلكتروني: إدارة إعلانية متكاملة لجميع المنصات والمواقع' }
];
const svcName = id => (SERVICES.find(s => s.id === +id) || {}).n || '';

const STATUSES = {
  active: { l: 'نشط', pl: 'العملاء النشطون', cls: 'ok', i: 'active' },
  paused: { l: 'متوقف مؤقتاً', pl: 'المتوقفون مؤقتاً', cls: 'warn', i: 'pause' },
  stopped: { l: 'متوقف نهائياً', pl: 'المتوقفون نهائياً', cls: 'bad', i: 'stop' },
  pending: { l: 'قيد الانتظار', pl: 'عملاء قيد الانتظار', cls: 'info', i: 'clock' },
  preparing: { l: 'تحت التجهيز', pl: 'عملاء تحت التجهيز', cls: 'violet', i: 'layers' },
  targeted: { l: 'مستهدف هذا الشهر', pl: 'المستهدفون هذا الشهر', cls: 'teal', i: 'target' }
};

const CUR = { JOD: { s: 'د.أ', n: 'دينار أردني' }, USD: { s: '$', n: 'دولار أمريكي' }, SAR: { s: 'ر.س', n: 'ريال سعودي' } };
const CUR_KEYS = ['JOD', 'USD', 'SAR'];

/* ================= dates ================= */
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ymOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const parseD = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const dim = (y, m) => new Date(y, m + 1, 0).getDate();
const DAY = 864e5;
const fmtDate = d => d ? d.toLocaleDateString('ar-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';
const fmtMonth = ym => { const d = parseD(ym + '-01'); return d.toLocaleDateString('ar-u-nu-latn', { month: 'long', year: 'numeric' }); };
function hijri(d) {
  try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); }
  catch { return new Intl.DateTimeFormat('ar-u-ca-islamic-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); }
}
const weekday = d => d.toLocaleDateString('ar', { weekday: 'long' });

/* ================= state & crypto vault ================= */
const VAULT = 'madar_vault_v1';
let S = null, KEY = null, SALT = null;

function freshState() {
  return {
    v: 1,
    settings: {
      bizName: '', bizLogo: '', bizPhone: '', bizEmail: '', bizAddress: '',
      invPrefix: 'INV', baseCur: 'JOD', jodUsd: 1.41, usdSar: 3.75,
      invoiceNote: 'شكراً لثقتكم. يرجى السداد قبل تاريخ الاستحقاق.'
    },
    counters: {}, clients: [], invoices: []
  };
}
function migrate(s) {
  const f = freshState();
  s.settings = Object.assign(f.settings, s.settings || {});
  s.counters ||= {}; s.clients ||= []; s.invoices ||= [];
  s.clients.forEach(c => { c.payments ||= {}; c.platforms ||= {}; c.services ||= []; });
  return s;
}
const b64e = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function bigB64e(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }

async function deriveKey(pass, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function persist() {
  if (!KEY || !S) return;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, KEY, enc.encode(JSON.stringify(S)));
  try {
    localStorage.setItem(VAULT, JSON.stringify({ v: 1, app: 'madar', salt: b64e(SALT), iv: b64e(iv), data: bigB64e(ct) }));
    pushReminders();
  } catch (e) {
    toast('⚠️ مساحة التخزين ممتلئة — قلّل حجم الشعارات أو احذف عملاء قدامى');
  }
}
/* يرسل للتطبيق مواعيد الفوترة فقط (بدون أسماء) ليذكّر يومياً حتى وهو مغلق */
function pushReminders() {
  if (!APP || !S) return;
  try {
    const items = S.clients.filter(c => c.status === 'active').map(c => ({ bd: +c.billingDay || 1, g: +c.graceDays || 0, start: c.startDate || '', paid: Object.keys(c.payments || {}) }));
    APP.setReminders(JSON.stringify(items));
  } catch { }
}
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(persist, 200); }
async function flush() { clearTimeout(saveT); await persist(); }
window.addEventListener('pagehide', () => { if (KEY) persist(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && KEY) persist(); });

async function setupVault(pass) {
  SALT = crypto.getRandomValues(new Uint8Array(16));
  KEY = await deriveKey(pass, SALT);
  S = freshState();
  await persist();
}
async function unlockVault(pass) {
  const v = JSON.parse(localStorage.getItem(VAULT));
  const salt = b64d(v.salt);
  const key = await deriveKey(pass, salt);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(v.iv) }, key, b64d(v.data));
  SALT = salt; KEY = key; S = migrate(JSON.parse(dec.decode(pt)));
}

/* ================= money ================= */
function rate(cur) { const s = S.settings; return cur === 'USD' ? 1 : cur === 'JOD' ? (+s.jodUsd || 1.41) : 1 / (+s.usdSar || 3.75); }
const conv = (a, f, t) => (+a || 0) * rate(f) / rate(t);
const num = a => Number(a || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const money = (a, cur) => `<span class="num">${num(a)}</span> ${CUR[cur]?.s || ''}`;
const moneyTxt = (a, cur) => `${num(a)} ${CUR[cur]?.s || ''}`;

/* ================= client helpers ================= */
const cName = c => (c.kind === 'company' ? c.company : c.fullName) || 'بدون اسم';
const getClient = id => S.clients.find(c => c.id === id);
function avatar(c, lg) {
  if (c.logo) return `<div class="av${lg ? ' lg' : ''}"><img src="${c.logo}" alt=""></div>`;
  const n = cName(c).trim(); const parts = n.split(/\s+/);
  const ini = (parts[0]?.[0] || '؟') + (parts[1]?.[0] || '');
  const hues = [160, 200, 30, 280, 340, 120, 190];
  const h = hues[[...n].reduce((a, ch) => a + ch.charCodeAt(0), 0) % hues.length];
  return `<div class="av${lg ? ' lg' : ''}" style="background:linear-gradient(135deg,hsl(${h} 45% 48%),hsl(${h} 50% 30%))">${esc(ini)}</div>`;
}
const statusPill = s => { const st = STATUSES[s] || STATUSES.pending; return `<span class="pill ${st.cls}">${st.l}</span>`; };

function billing(c, ref) {
  const y = ref.getFullYear(), m = ref.getMonth();
  const bd = Math.min(Math.max(+c.billingDay || 1, 1), dim(y, m));
  const inv = new Date(y, m, bd);
  const due = new Date(inv); due.setDate(due.getDate() + (+c.graceDays || 0));
  return { inv, due, ym: ymOf(ref) };
}
/* حالة سداد الشهر الحالي للعميل النشط */
function payState(c) {
  if (c.status !== 'active') return null;
  const t = today0();
  const b = billing(c, t);
  const st = parseD(c.startDate);
  if (c.payments?.[b.ym]) return { ...b, state: 'paid' };
  if (st && st > b.inv) return { ...b, state: 'upcoming', note: 'تبدأ الفوترة الشهر القادم', future: true };
  if (t < b.inv) return { ...b, state: 'upcoming', left: Math.round((b.inv - t) / DAY) };
  if (t <= b.due) return { ...b, state: 'due', left: Math.round((b.due - t) / DAY) };
  return { ...b, state: 'overdue', late: Math.round((t - b.due) / DAY) };
}

/* ================= UI utils ================= */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
async function downloadBlob(blob, name) {
  if (APP) { APP.saveFile(await blobToB64(blob), name, blob.type || 'application/octet-stream'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function loadLib(local, cdn) { try { await loadScript(local); } catch { await loadScript(cdn); } }
function loadScript(src) { return new Promise((res, rej) => { if ($(`script[src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load')); document.head.appendChild(s); }); }
function readImage(file, max = 240) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas'); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        let u = cv.toDataURL('image/webp', 0.86); if (!u.startsWith('data:image/webp')) u = cv.toDataURL('image/png');
        res(u);
      };
      img.onerror = rej; img.src = fr.result;
    };
    fr.onerror = rej; fr.readAsDataURL(file);
  });
}
const waLink = (phone, text) => `https://wa.me/${String(phone || '').replace(/\D/g, '').replace(/^00/, '')}?text=${encodeURIComponent(text)}`;

/* ================= lock screen ================= */
function showLock(err = '') {
  KEY = null; S = null;
  $('#app').classList.add('hidden');
  const L = $('#lock'); L.classList.remove('hidden');
  const has = !!localStorage.getItem(VAULT);
  L.innerHTML = `
  <form class="lock-card" id="lockForm" autocomplete="off">
    <div class="brand-mark">م</div>
    <h1>${has ? 'مرحباً بعودتك' : 'إعداد «مدار»'}</h1>
    <p>${has ? 'أدخل كلمة المرور الرئيسية لفتح بيانات العملاء.' : 'أنشئ كلمة مرور رئيسية. كل بيانات العملاء وكلمات مرور حساباتهم تُشفَّر بها وتُحفظ على هذا الجهاز فقط.'}</p>
    <div class="field"><label>كلمة المرور الرئيسية</label><input class="inp" type="password" id="lp1" minlength="6" required autofocus></div>
    ${has ? '' : `<div class="field"><label>تأكيد كلمة المرور</label><input class="inp" type="password" id="lp2" minlength="6" required></div>
    <div class="note">⚠️ لا يمكن استرجاع كلمة المرور إذا نسيتها، ولن تتمكن من فتح البيانات. احفظها في مكان آمن.</div>`}
    <div class="err" id="lerr">${esc(err)}</div>
    <button class="btn btn-primary" type="submit">${has ? ic('lock') + ' فتح' : 'إنشاء وبدء الاستخدام'}</button>
    <div style="text-align:center">
      <button type="button" class="link-btn" id="lImport">استيراد نسخة احتياطية</button>
      ${has ? '<button type="button" class="link-btn" id="lWipe">مسح البيانات والبدء من جديد</button>' : ''}
    </div>
    <input type="file" id="lFile" accept=".json,application/json" hidden>
  </form>`;
  $('#lockForm').onsubmit = async e => {
    e.preventDefault();
    const p1 = $('#lp1').value; const btn = e.submitter || $('#lockForm button[type=submit]');
    btn.disabled = true;
    try {
      if (!has) {
        if (p1.length < 6) throw new Error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        if (p1 !== $('#lp2').value) throw new Error('كلمتا المرور غير متطابقتين');
        await setupVault(p1);
      } else {
        try { await unlockVault(p1); } catch { throw new Error('كلمة المرور غير صحيحة'); }
      }
      startApp();
    } catch (er) { $('#lerr').textContent = er.message; btn.disabled = false; }
  };
  $('#lImport').onclick = () => $('#lFile').click();
  $('#lFile').onchange = e => importVaultFile(e.target.files[0]);
  if (has) $('#lWipe').onclick = () => {
    if (confirm('سيتم حذف كل بيانات العملاء من هذا الجهاز نهائياً. هل أنت متأكد؟') && confirm('تأكيد أخير: حذف كل شيء؟')) {
      localStorage.removeItem(VAULT); showLock();
    }
  };
}
function importVaultFile(file) {
  if (!file) return;
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const v = JSON.parse(fr.result);
      if (!v.salt || !v.iv || !v.data) throw 0;
      if (localStorage.getItem(VAULT) && !confirm('سيتم استبدال البيانات الحالية على هذا الجهاز بالنسخة الاحتياطية. متابعة؟')) return;
      localStorage.setItem(VAULT, JSON.stringify(v));
      showLock('تم الاستيراد — أدخل كلمة مرور النسخة الاحتياطية');
    } catch { toast('ملف غير صالح'); }
  };
  fr.readAsText(file);
}

/* auto-lock after 15 min of inactivity */
let idleT;
function resetIdle() { clearTimeout(idleT); if (KEY) idleT = setTimeout(async () => { await flush(); showLock('تم القفل تلقائياً بعد عدم النشاط'); }, 15 * 60 * 1000); }
['click', 'keydown', 'touchstart', 'scroll'].forEach(ev => document.addEventListener(ev, resetIdle, { passive: true }));

/* ================= app shell ================= */
function startApp() {
  $('#lock').classList.add('hidden'); $('#lock').innerHTML = '';
  $('#app').classList.remove('hidden');
  $('#menuBtn').innerHTML = ic('menu');
  $('#lockBtn').innerHTML = ic('lock');
  $('#topNew').innerHTML = ic('plus') + '<span class="t">عميل جديد</span>';
  resetIdle();
  if (!location.hash) location.hash = '#/dashboard'; else route();
  notifyDue();
}
$('#menuBtn').onclick = () => { $('#sidebar').classList.add('open'); $('#backdrop').classList.add('open'); };
$('#backdrop').onclick = closeMenu;
function closeMenu() { $('#sidebar').classList.remove('open'); $('#backdrop').classList.remove('open'); }
$('#lockBtn').onclick = async () => { await flush(); showLock(); };

function counts() {
  const c = { all: S.clients.length };
  Object.keys(STATUSES).forEach(k => c[k] = S.clients.filter(x => x.status === k).length);
  return c;
}
function renderSidebar(cur) {
  const c = counts();
  const item = (h, i, l, cnt) => `<a class="nav-a${cur === h ? ' on' : ''}" href="${h}">${ic(i)}<span class="t">${l}</span>${cnt !== undefined ? `<span class="cnt">${cnt}</span>` : ''}</a>`;
  $('#sidebar').innerHTML = `
    <div class="brand"><div class="brand-mark">م</div><div><b>${esc(S.settings.bizName || 'مدار')}</b><span>إدارة عملاء السوشيال ميديا</span></div></div>
    <div class="nav-sec">عام</div>
    ${item('#/dashboard', 'grid', 'لوحة التحكم')}
    ${item('#/client/new', 'userPlus', 'عميل جديد')}
    ${item('#/clients/all', 'users', 'جميع العملاء', c.all)}
    <div class="nav-sec">تصنيف العملاء</div>
    ${Object.entries(STATUSES).map(([k, s]) => item('#/clients/' + k, s.i, s.pl, c[k])).join('')}
    <div class="nav-sec">المالية والإعدادات</div>
    ${item('#/invoices', 'file', 'سجل الفواتير', S.invoices.length)}
    ${item('#/settings', 'settings', 'الإعدادات')}
  `;
  $$('#sidebar a').forEach(a => a.addEventListener('click', closeMenu));
}

function route() {
  if (!S) return;
  const h = location.hash || '#/dashboard';
  const p = h.slice(2).split('/');
  let navKey = h;
  clearInterval(clockT);
  switch (p[0]) {
    case 'clients': renderClients(p[1] || 'all'); break;
    case 'client': renderForm(p[1] === 'new' ? null : p[1]); navKey = p[1] === 'new' ? '#/client/new' : ''; break;
    case 'invoice': renderInvoice(p[1], p[2]); navKey = '#/invoices'; break;
    case 'invoices': renderInvoices(); break;
    case 'settings': renderSettings(); break;
    default: renderDashboard(); navKey = '#/dashboard';
  }
  renderSidebar(navKey);
  closeMenu();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
const setCrumb = t => { $('#crumb').textContent = t; document.title = t + ' — مدار'; };

/* ================= dashboard ================= */
let clockT;
function revenue() {
  const t = today0(), ym = ymOf(t), y = String(t.getFullYear());
  const sum = pred => {
    const out = { JOD: 0, USD: 0, SAR: 0 };
    S.clients.forEach(c => Object.entries(c.payments || {}).forEach(([k, p]) => { if (pred(k)) CUR_KEYS.forEach(cu => out[cu] += conv(p.amount, p.currency, cu)); }));
    return out;
  };
  const expected = { JOD: 0, USD: 0, SAR: 0 };
  S.clients.filter(c => c.status === 'active').forEach(c => CUR_KEYS.forEach(cu => expected[cu] += conv(c.amount, c.currency, cu)));
  return { month: sum(k => k === ym), year: sum(k => k.startsWith(y + '-')), expected };
}
function curRow(o) {
  const base = S.settings.baseCur;
  return `<div class="curs">${CUR_KEYS.map(k => `<div class="cur${k === base ? ' base' : ''}"><small>${k}</small><b>${money(o[k], k)}</b></div>`).join('')}</div>`;
}
function remRow(c, p) {
  const amt = money(c.amount, c.currency);
  let meta = '', cls = p.state, acts = '';
  if (p.state === 'overdue') meta = `<span class="danger-tag">${ic('alert')} متأخر ${p.late} يوم</span> · كان آخر موعد ${fmtDate(p.due)}`;
  else if (p.state === 'due') meta = `<b style="color:var(--bad)">حان موعد السداد</b> · آخر موعد ${fmtDate(p.due)} (${p.left === 0 ? 'اليوم' : 'باقي ' + p.left + ' يوم'})`;
  else if (p.state === 'upcoming') meta = p.note || `الفاتورة في ${fmtDate(p.inv)} (بعد ${p.left} يوم)`;
  else if (p.state === 'paid') meta = `سُدّد في ${fmtDate(parseD(c.payments[p.ym].paidAt))}`;
  const waMsg = `مرحباً ${cName(c)}، نذكّركم بموعد سداد فاتورة شهر ${fmtMonth(p.ym)} بقيمة ${moneyTxt(c.amount, c.currency)}. آخر موعد للسداد ${fmtDate(p.due)}. شكراً لكم.`;
  if (p.state === 'paid') acts = `<button class="btn btn-sm btn-ghost" data-unpay="${c.id}">${ic('undo')} إلغاء</button>`;
  else if (!p.future) acts = `<button class="btn btn-sm btn-primary" data-pay="${c.id}">${ic('check')} تم السداد</button>`;
  acts += `<a class="btn btn-sm" href="#/invoice/${c.id}/${p.ym}">${ic('file')} فاتورة</a>`;
  if (p.state !== 'paid' && c.phone) acts += `<a class="btn btn-sm" target="_blank" rel="noopener" href="${waLink(c.phone, waMsg)}">${ic('msg')} تذكير</a>`;
  return `<div class="rem ${cls}">${avatar(c)}<div class="info"><div class="nm">${esc(cName(c))}</div><div class="meta">${meta}</div></div><div class="amt">${amt}</div><div class="acts">${acts}</div></div>`;
}
function bindPayButtons(root, after) {
  $$('[data-pay]', root).forEach(b => b.onclick = () => {
    const c = getClient(b.dataset.pay); const ym = ymOf(today0());
    c.payments[ym] = { paidAt: iso(today0()), amount: +c.amount || 0, currency: c.currency };
    save(); toast(`✓ تم تسجيل سداد ${cName(c)}`); after();
  });
  $$('[data-unpay]', root).forEach(b => b.onclick = () => {
    const c = getClient(b.dataset.unpay); const ym = ymOf(today0());
    if (!confirm('إلغاء تسجيل السداد لهذا الشهر؟')) return;
    delete c.payments[ym]; save(); after();
  });
}
function renderDashboard() {
  setCrumb('لوحة التحكم');
  const t = new Date();
  const r = revenue();
  const total = S.clients.length;
  const active = S.clients.filter(c => c.status === 'active');
  const inactive = total - active.length;
  const base = S.settings.baseCur;
  const rows = active.map(c => ({ c, p: payState(c) }));
  const by = s => rows.filter(x => x.p.state === s);
  const overdue = by('overdue').sort((a, b) => b.p.late - a.p.late);
  const due = by('due').sort((a, b) => a.p.left - b.p.left);
  const upcoming = by('upcoming').sort((a, b) => a.p.inv - b.p.inv);
  const paid = by('paid');
  const billable = rows.filter(x => !x.p.future).length;
  const pct = billable ? Math.round(paid.length / billable * 100) : 0;
  const resume = S.clients.filter(c => c.status === 'paused' && c.resumeDate && parseD(c.resumeDate) <= today0());
  const accounts = S.clients.reduce((a, c) => a + Object.values(c.platforms || {}).filter(p => p.on).length, 0);

  const group = (title, color, list, empty) => `
    <div class="rem-group"><div class="rem-title"><span class="dot" style="background:${color}"></span>${title}<span class="c">${list.length}</span></div>
    ${list.length ? list.map(x => remRow(x.c, x.p)).join('') : `<div class="empty">${empty}</div>`}</div>`;

  $('#main').innerHTML = `
  <section class="hero">
    <h1>أهلاً ${esc(S.settings.bizName || '')} 👋</h1>
    <div class="sub">إدارة عملائك وحساباتهم ودفعاتهم الشهرية من مكان واحد.</div>
    <div class="dates">
      <div class="date-box"><small>${weekday(t)} · ميلادي</small><b id="dG">${fmtDate(t)}</b></div>
      <div class="date-box"><small>هجري</small><b id="dH">${hijri(t)}</b></div>
      <div class="date-box clk" style="min-width:120px"><small>الساعة</small><b class="clock num" id="dC">${t.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</b></div>
    </div>
  </section>

  <div class="grid g3 mt">
    <div class="card stat"><div class="lbl">${ic('wallet')} المدفوعات الواردة هذا الشهر</div>
      <div class="val">${money(r.month[base], base)}</div><div class="foot">${fmtMonth(ymOf(t))}</div>${curRow(r.month)}</div>
    <div class="card stat"><div class="lbl">${ic('chart')} المدفوعات الواردة هذه السنة</div>
      <div class="val">${money(r.year[base], base)}</div><div class="foot">سنة ${t.getFullYear()}</div>${curRow(r.year)}</div>
    <div class="card stat"><div class="lbl">${ic('briefcase')} قيمة العقود الشهرية المتوقعة</div>
      <div class="val">${money(r.expected[base], base)}</div><div class="foot">مجموع اشتراكات العملاء النشطين</div>${curRow(r.expected)}</div>
  </div>

  <div class="grid g3 mt">
    <div class="card stat"><div class="lbl">${ic('users')} إجمالي العملاء</div><div class="val num">${total}</div>
      <div class="split"><div class="a">نشط: <b>${active.length}</b></div><div class="b">غير نشط: <b>${inactive}</b></div></div></div>
    <div class="card stat"><div class="lbl">${ic('active')} العملاء الفعّالون هذا الشهر</div><div class="val num">${active.length}</div>
      <div class="foot">${accounts} حساب منصة مُدار</div></div>
    <div class="card stat"><div class="lbl">${ic('check')} نسبة التحصيل هذا الشهر</div><div class="val"><span class="num">${paid.length}/${billable}</span></div>
      <div class="progress"><i style="width:${pct}%"></i></div><div class="foot">${pct}% سددوا · ${overdue.length} متأخر</div></div>
  </div>

  <section class="card mt">
    <div class="sec-h"><div><h2>تذكيرات الدفعات</h2><p>تتحدث تلقائياً كل يوم حسب تاريخ الفوترة وفترة السداد لكل عميل.</p></div>
      <button class="btn btn-sm" id="notifBtn">${ic('bell')} إشعارات الجهاز</button></div>
    ${resume.length ? `<div class="rem-group"><div class="rem-title"><span class="dot" style="background:var(--warn)"></span>حان موعد إعادة التنشيط<span class="c">${resume.length}</span></div>
      ${resume.map(c => `<div class="rem">${avatar(c)}<div class="info"><div class="nm">${esc(cName(c))}</div><div class="meta">موعد إعادة التنشيط: ${fmtDate(parseD(c.resumeDate))}</div></div><div class="acts"><button class="btn btn-sm btn-primary" data-reactivate="${c.id}">تنشيط الآن</button><a class="btn btn-sm" href="#/client/${c.id}">${ic('edit')} فتح</a></div></div>`).join('')}</div>` : ''}
    ${group('⚠️ متأخرون — تجاوزوا فترة السداد', 'var(--bad)', overdue, 'لا يوجد عملاء متأخرون 🎉')}
    ${group('حان وقت السداد — غير مسددين', '#f08a8f', due, 'لا توجد دفعات مستحقة الآن')}
    ${group('فواتير قادمة هذا الشهر', 'var(--info)', upcoming, 'لا توجد فواتير قادمة')}
    ${group('✓ سددوا هذا الشهر', 'var(--brand)', paid, 'لم يسدد أحد بعد هذا الشهر')}
  </section>`;

  bindPayButtons($('#main'), renderDashboard);
  $$('[data-reactivate]').forEach(b => b.onclick = () => { const c = getClient(b.dataset.reactivate); c.status = 'active'; save(); toast('تم تنشيط العميل'); route(); });
  $('#notifBtn').onclick = enableNotifications;
  let lastDay = iso(today0());
  clockT = setInterval(() => {
    const n = new Date();
    if (iso(n) !== lastDay) { lastDay = iso(n); renderDashboard(); renderSidebar('#/dashboard'); return; }
    const c = $('#dC'); if (c) c.textContent = n.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }, 20000);
}

/* ================= notifications ================= */
async function enableNotifications() {
  if (APP) { if (APP.requestNotifications()) toast('الإشعارات مفعّلة — ستصلك تذكيرات يومية بالدفعات'); pushReminders(); return; }
  if (!('Notification' in window)) return toast('المتصفح لا يدعم الإشعارات');
  const p = await Notification.requestPermission();
  if (p === 'granted') { localStorage.removeItem('madar_notified'); toast('تم تفعيل الإشعارات'); notifyDue(); }
  else toast('لم يتم السماح بالإشعارات');
}
async function notifyDue() {
  if (APP) return;
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const k = 'madar_notified', d = iso(today0());
    if (localStorage.getItem(k) === d) return;
    const st = S.clients.map(payState).filter(Boolean);
    const o = st.filter(x => x.state === 'overdue').length, du = st.filter(x => x.state === 'due').length;
    if (!o && !du) return;
    const body = `${du + o} عميل لم يسددوا بعد${o ? ` — منهم ${o} متأخر ⚠️` : ''}`;
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) reg.showNotification('تذكيرات الدفعات — مدار', { body, icon: 'icon.svg', dir: 'rtl', lang: 'ar', tag: 'madar-due' });
    else new Notification('تذكيرات الدفعات — مدار', { body, dir: 'rtl' });
    localStorage.setItem(k, d);
  } catch { }
}

/* ================= clients list ================= */
function renderClients(filter) {
  const st = STATUSES[filter];
  setCrumb(st ? st.pl : 'جميع العملاء');
  const draw = q => {
    let list = S.clients.filter(c => filter === 'all' || c.status === filter);
    if (q) { q = q.toLowerCase(); list = list.filter(c => [cName(c), c.contact, c.phone, c.email, c.fullName, c.company].join(' ').toLowerCase().includes(q)); }
    list.sort((a, b) => cName(a).localeCompare(cName(b), 'ar'));
    $('#clist').innerHTML = list.length ? list.map(c => {
      const p = payState(c);
      const pp = p ? (p.state === 'paid' ? '<span class="pill ok">مسدد</span>' : p.state === 'overdue' ? `<span class="pill bad">متأخر ${p.late} يوم</span>` : p.state === 'due' ? '<span class="pill bad">مستحق</span>' : '<span class="pill gray">قادم</span>') : '';
      const plats = Object.entries(c.platforms || {}).filter(([, v]) => v.on).map(([k]) => pbadge(k)).join('');
      let extra = '';
      if (c.status === 'paused') extra = `<div class="row muted small"><span>توقف: ${fmtDate(parseD(c.pauseDate))}</span><span>العودة: ${c.resumeUnknown || !c.resumeDate ? 'غير محدد' : fmtDate(parseD(c.resumeDate))}</span></div>`;
      if (c.status === 'stopped') extra = `<div class="row muted small"><span>تاريخ التوقف النهائي: ${fmtDate(parseD(c.stopDate))}</span></div>`;
      return `<div class="card ccard">
        <div class="top">${avatar(c)}<div style="flex:1;min-width:0"><div class="nm">${esc(cName(c))}</div><div class="muted small">${esc(c.kind === 'company' ? (c.contact || 'شركة') : 'فرد')} ${c.phone ? '· <span class="num">' + esc(c.phone) + '</span>' : ''}</div></div>${statusPill(c.status)}</div>
        <div class="row"><span class="muted">الاشتراك الشهري</span><b>${money(c.amount, c.currency)}</b></div>
        <div class="row"><span class="muted">الفوترة</span><span>يوم ${c.billingDay || 1} · مهلة ${c.graceDays || 0} يوم ${pp}</span></div>
        ${extra}
        ${plats ? `<div class="plats">${plats}</div>` : ''}
        <div class="acts">
          <a class="btn btn-sm" href="#/client/${c.id}">${ic('edit')} تعديل</a>
          <a class="btn btn-sm" href="#/invoice/${c.id}">${ic('file')} فاتورة</a>
          ${p && p.state !== 'paid' && !p.future ? `<button class="btn btn-sm btn-primary" data-pay="${c.id}">${ic('check')} سداد</button>` : ''}
          <button class="btn btn-sm btn-danger" data-del="${c.id}" style="margin-inline-start:auto">${ic('trash')}</button>
        </div></div>`;
    }).join('') : `<div class="empty" style="grid-column:1/-1">لا يوجد عملاء في هذه القائمة. <a href="#/client/new" style="color:var(--brand);font-weight:600">أضف عميلاً</a></div>`;
    bindPayButtons($('#clist'), () => draw($('#q').value));
    $$('[data-del]').forEach(b => b.onclick = () => {
      const c = getClient(b.dataset.del);
      if (!confirm(`حذف العميل «${cName(c)}» وكل بياناته نهائياً؟`)) return;
      S.clients = S.clients.filter(x => x.id !== c.id); save(); toast('تم الحذف'); route();
    });
  };
  $('#main').innerHTML = `
    <div class="sec-h"><div><h2>${st ? st.pl : 'جميع العملاء'}</h2><p>${st ? 'العملاء المصنّفون: ' + st.l : 'كل العملاء بمختلف حالاتهم'}</p></div><a class="btn btn-primary" href="#/client/new">${ic('plus')} عميل جديد</a></div>
    <div class="toolbar"><div class="search">${ic('search')}<input id="q" placeholder="بحث بالاسم، الهاتف، البريد…"></div></div>
    <div class="grid g3" id="clist"></div>`;
  $('#q').oninput = e => draw(e.target.value.trim());
  draw('');
}

/* ================= client form ================= */
function secretInput(name, val, ph = '', type = 'password') {
  return `<div class="inp-wrap"><input class="inp ltr" type="${type}" name="${name}" value="${esc(val)}" placeholder="${esc(ph)}" autocomplete="new-password">
    <div class="tools">${type === 'password' ? `<button type="button" class="tbtn" data-eye title="إظهار">${ic('eye')}</button>` : ''}<button type="button" class="tbtn" data-copy title="نسخ">${ic('copy')}</button></div></div>`;
}
function renderForm(id) {
  const isNew = !id;
  const c = isNew ? {
    id: uid(), kind: 'company', status: 'active', currency: S.settings.baseCur, billingDay: 1, graceDays: 7,
    startDate: iso(today0()), platforms: {}, services: [], payments: {}
  } : getClient(id);
  if (!c) { $('#main').innerHTML = '<div class="empty">العميل غير موجود</div>'; return; }
  setCrumb(isNew ? 'عميل جديد' : 'تعديل: ' + cName(c));
  let logo = c.logo || '';
  const v = k => esc(c[k] ?? '');
  const pl = k => c.platforms[k] || {};
  const paidMonths = Object.keys(c.payments || {}).sort().reverse();

  $('#main').innerHTML = `
  <form id="cf" autocomplete="off">
  <div class="sec-h"><div><h2>${isNew ? 'إضافة عميل جديد' : 'تعديل بيانات العميل'}</h2><p>أدخل المعلومات الأساسية، ثم اختر المنصات وأدخل بيانات حساباتها.</p></div></div>

  <section class="card fsec">
    <div class="fhead"><div class="fnum">01</div><div><h3>المعلومات الأساسية</h3><p>هوية العميل ووسائل التواصل</p></div></div>
    <div class="logo-drop">
      <div id="logoPrev">${logo ? `<div class="av lg"><img src="${logo}" alt=""></div>` : `<div class="av lg" style="background:#e8efec;color:#7c8f88">${ic('image')}</div>`}</div>
      <div style="flex:1"><div class="ttl">شعار العميل</div><div class="muted small">اختياري — PNG أو JPG</div></div>
      <label class="btn btn-sm">${ic('upload')} رفع شعار<input type="file" id="logoIn" accept="image/*" hidden></label>
      <button type="button" class="btn btn-sm btn-ghost ${logo ? '' : 'hidden'}" id="logoDel">${ic('trash')}</button>
    </div>

    <div class="field mt"><label>نوع العميل</label>
      <div class="seg">
        <label><input type="radio" name="kind" value="individual" ${c.kind === 'individual' ? 'checked' : ''}><span>👤 فردي</span></label>
        <label><input type="radio" name="kind" value="company" ${c.kind === 'company' ? 'checked' : ''}><span>🏢 شركة</span></label>
      </div></div>

    <div class="grid g2 mt" id="kindInd">
      <div class="field" style="grid-column:1/-1"><label>الاسم الكامل (الرباعي) *</label><input class="inp" name="fullName" value="${v('fullName')}" placeholder="الاسم الأول، الأب، الجد، العائلة"></div>
    </div>
    <div class="grid g2 mt" id="kindCo">
      <div class="field"><label>اسم الشركة *</label><input class="inp" name="company" value="${v('company')}"></div>
      <div class="field"><label>اسم الموظف المسؤول (الرباعي)</label><input class="inp" name="contact" value="${v('contact')}"></div>
    </div>

    <div class="grid g3 mt">
      <div class="field"><label>رقم الهاتف</label><input class="inp ltr" name="phone" type="tel" value="${v('phone')}" placeholder="9627XXXXXXXX"><span class="hint">بالصيغة الدولية لتعمل تذكيرات واتساب</span></div>
      <div class="field"><label>البريد الإلكتروني</label>${secretInput('email', c.email || '', 'name@example.com', 'email')}</div>
      <div class="field"><label>كلمة مرور البريد</label>${secretInput('emailPass', c.emailPass || '')}</div>
    </div>
  </section>

  <section class="card fsec">
    <div class="fhead"><div class="fnum">02</div><div><h3>المنصات المُدارة</h3><p>اختر المنصات التي تديرها للعميل لتظهر خانات بياناتها</p></div></div>
    <div class="chk-grid">
      ${PLATFORMS.map(p => `<label class="chk"><input type="checkbox" data-plat="${p.k}" ${pl(p.k).on ? 'checked' : ''}>${pbadge(p.k)}<span>${p.n}</span><span class="box">${ic('check')}</span></label>`).join('')}
    </div>
    <div class="mt" id="platPanels">
      ${PLATFORMS.map(p => { const d = pl(p.k); return `
      <div class="plat-panel ${d.on ? '' : 'hidden'}" data-panel="${p.k}">
        <div class="ph">${pbadge(p.k, 1)}<b>${p.n}</b><span class="pill ok">مُدار</span></div>
        <div class="pbody grid g3">
          <div class="field"><label>البريد المرتبط</label>${secretInput(`p_${p.k}_email`, d.email || '', 'email', 'text')}</div>
          <div class="field"><label>اسم المستخدم</label>${secretInput(`p_${p.k}_user`, d.user || '', '@username', 'text')}</div>
          <div class="field"><label>كلمة المرور</label>${secretInput(`p_${p.k}_pass`, d.pass || '')}</div>
          <div class="field" style="grid-column:1/-1"><label>رابط الحساب / ملاحظات</label><input class="inp" name="p_${p.k}_note" value="${esc(d.note || '')}" placeholder="اختياري"></div>
        </div></div>`; }).join('')}
    </div>
  </section>

  <section class="card fsec">
    <div class="fhead"><div class="fnum">03</div><div><h3>الخدمات المقدمة</h3><p>يمكن اختيار أكثر من خدمة — تظهر مرقّمة في الفاتورة</p></div></div>
    <div class="svc-list">
      ${SERVICES.map(s => `<label class="chk"><input type="checkbox" name="svc" value="${s.id}" ${c.services.includes(s.id) ? 'checked' : ''}><span class="n">${s.id}</span><span>${s.n}</span><span class="box">${ic('check')}</span></label>`).join('')}
    </div>
  </section>

  <section class="card fsec">
    <div class="fhead"><div class="fnum">04</div><div><h3>حالة العميل والدفع</h3><p>الحالة تحدد القائمة التي يظهر فيها العميل</p></div></div>
    <div class="grid g3">
      <div class="field"><label>حالة العميل</label>
        <select class="inp" name="status">${Object.entries(STATUSES).map(([k, s]) => `<option value="${k}" ${c.status === k ? 'selected' : ''}>${s.l}</option>`).join('')}</select></div>
      <div class="field"><label>قيمة الدفعة الشهرية *</label><input class="inp ltr" name="amount" type="number" min="0" step="0.01" inputmode="decimal" value="${v('amount')}"></div>
      <div class="field"><label>العملة</label>
        <div class="cur-pick">${CUR_KEYS.map(k => `<label><input type="radio" name="currency" value="${k}" ${c.currency === k ? 'checked' : ''}>${CUR[k].s}<br><small>${k}</small></label>`).join('')}</div></div>
    </div>

    <div class="cond hidden" id="condPaused">
      <b>تفاصيل التوقف المؤقت</b>
      <div class="grid g2 mt">
        <div class="field"><label>تاريخ التوقف</label><input class="inp" type="date" name="pauseDate" value="${v('pauseDate')}"></div>
        <div class="field"><label>تاريخ إعادة التنشيط</label><input class="inp" type="date" name="resumeDate" value="${v('resumeDate')}">
          <label class="inline-chk"><input type="checkbox" name="resumeUnknown" ${c.resumeUnknown ? 'checked' : ''}> غير محدد</label></div>
      </div></div>
    <div class="cond stop hidden" id="condStopped">
      <b>تفاصيل التوقف النهائي</b>
      <div class="grid g2 mt">
        <div class="field"><label>تاريخ التوقف النهائي</label><input class="inp" type="date" name="stopDate" value="${v('stopDate')}"></div>
        <div class="field"><label>سبب التوقف</label><input class="inp" name="stopReason" value="${v('stopReason')}" placeholder="اختياري"></div>
      </div></div>

    <div class="grid g3 mt">
      <div class="field"><label>تاريخ بدء العمل مع العميل</label><input class="inp" type="date" name="startDate" value="${v('startDate')}"></div>
      <div class="field"><label>يوم الفوترة الشهرية</label><input class="inp" type="number" min="1" max="31" name="billingDay" value="${v('billingDay')}"><span class="hint">يوم إصدار الفاتورة كل شهر (1–31)</span></div>
      <div class="field"><label>فترة السداد (أيام)</label><input class="inp" type="number" min="0" max="90" name="graceDays" value="${v('graceDays')}"><span class="hint" id="dueHint"></span></div>
    </div>
    <div class="field mt"><label>ملاحظات</label><textarea class="inp" name="notes">${v('notes')}</textarea></div>
    ${!isNew && paidMonths.length ? `<div class="field mt"><label>سجل الأشهر المسددة</label><div class="hist">${paidMonths.map(m => `<span class="pill ok">${fmtMonth(m)} · ${moneyTxt(c.payments[m].amount, c.payments[m].currency)}</span>`).join('')}</div></div>` : ''}
  </section>

  <div class="savebar">
    <button class="btn btn-primary" type="submit">${ic('check')} ${isNew ? 'حفظ العميل' : 'حفظ التعديلات'}</button>
    <button class="btn btn-gold" type="button" id="saveInv">${ic('file')} حفظ وإصدار الفاتورة</button>
    <a class="btn" href="#/clients/${isNew ? 'all' : c.status}">إلغاء</a>
  </div>
  </form>`;

  const f = $('#cf');
  const syncKind = () => { const k = f.kind.value; $('#kindInd').classList.toggle('hidden', k !== 'individual'); $('#kindCo').classList.toggle('hidden', k !== 'company'); };
  const syncStatus = () => { $('#condPaused').classList.toggle('hidden', f.status.value !== 'paused'); $('#condStopped').classList.toggle('hidden', f.status.value !== 'stopped'); };
  const syncResume = () => { f.resumeDate.disabled = f.resumeUnknown.checked; };
  const syncDue = () => { $('#dueHint').textContent = `آخر موعد سداد: يوم ${(+f.billingDay.value || 1)} + ${(+f.graceDays.value || 0)} يوم`; };
  $$('input[name=kind]', f).forEach(r => r.onchange = syncKind);
  f.status.onchange = () => {
    syncStatus();
    if (f.status.value === 'paused' && !f.pauseDate.value) f.pauseDate.value = iso(today0());
    if (f.status.value === 'stopped' && !f.stopDate.value) f.stopDate.value = iso(today0());
  };
  f.resumeUnknown.onchange = syncResume;
  f.billingDay.oninput = f.graceDays.oninput = syncDue;
  syncKind(); syncStatus(); syncResume(); syncDue();

  $$('[data-plat]', f).forEach(ch => ch.onchange = () => $(`[data-panel="${ch.dataset.plat}"]`).classList.toggle('hidden', !ch.checked));
  bindSecretTools(f);

  $('#logoIn').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    try { logo = await readImage(file); $('#logoPrev').innerHTML = `<div class="av lg"><img src="${logo}" alt=""></div>`; $('#logoDel').classList.remove('hidden'); }
    catch { toast('تعذّر قراءة الصورة'); }
  };
  $('#logoDel').onclick = () => { logo = ''; $('#logoPrev').innerHTML = `<div class="av lg" style="background:#e8efec;color:#7c8f88">${ic('image')}</div>`; $('#logoDel').classList.add('hidden'); };

  const doSave = () => {
    const kind = f.kind.value;
    const fullName = f.fullName.value.trim(), company = f.company.value.trim();
    if (kind === 'individual' && !fullName) { toast('أدخل اسم العميل'); f.fullName.focus(); return null; }
    if (kind === 'company' && !company) { toast('أدخل اسم الشركة'); f.company.focus(); return null; }
    if (f.amount.value === '' || +f.amount.value < 0) { toast('أدخل قيمة الدفعة الشهرية'); f.amount.focus(); return null; }
    const platforms = {};
    PLATFORMS.forEach(p => {
      const on = $(`[data-plat="${p.k}"]`).checked;
      const g = n => f[`p_${p.k}_${n}`].value.trim();
      const d = { on, email: g('email'), user: g('user'), pass: f[`p_${p.k}_pass`].value, note: g('note') };
      if (on || d.email || d.user || d.pass || d.note) platforms[p.k] = d;
    });
    Object.assign(c, {
      logo, kind, fullName, company, contact: f.contact.value.trim(),
      phone: f.phone.value.trim(), email: f.email.value.trim(), emailPass: f.emailPass.value,
      platforms, services: $$('input[name=svc]:checked', f).map(x => +x.value),
      status: f.status.value, amount: +f.amount.value || 0, currency: f.currency.value,
      pauseDate: f.pauseDate.value, resumeDate: f.resumeUnknown.checked ? '' : f.resumeDate.value, resumeUnknown: f.resumeUnknown.checked,
      stopDate: f.stopDate.value, stopReason: f.stopReason.value.trim(),
      startDate: f.startDate.value, billingDay: Math.min(31, Math.max(1, +f.billingDay.value || 1)), graceDays: Math.max(0, +f.graceDays.value || 0),
      notes: f.notes.value, updatedAt: new Date().toISOString()
    });
    if (isNew) { c.createdAt = new Date().toISOString(); S.clients.push(c); }
    save(); toast('✓ تم حفظ العميل');
    return c;
  };
  f.onsubmit = e => { e.preventDefault(); const r = doSave(); if (r) location.hash = '#/clients/' + r.status; };
  $('#saveInv').onclick = () => { const r = doSave(); if (r) location.hash = '#/invoice/' + r.id; };
}
function bindSecretTools(root) {
  $$('[data-eye]', root).forEach(b => b.onclick = () => { const i = b.closest('.inp-wrap').querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; });
  $$('[data-copy]', root).forEach(b => b.onclick = async () => {
    const i = b.closest('.inp-wrap').querySelector('input'); if (!i.value) return;
    try { await navigator.clipboard.writeText(i.value); toast('تم النسخ'); } catch { i.type = 'text'; i.select(); document.execCommand('copy'); toast('تم النسخ'); }
  });
}

/* ================= invoices ================= */
function nextInvoiceNo(ym) {
  const k = ym.replace('-', '');
  S.counters[k] = (S.counters[k] || 0) + 1;
  return `${(S.settings.invPrefix || 'INV').trim()}-${k}-${pad(S.counters[k], 4)}`;
}
function issueInvoice(c, ym) {
  let inv = S.invoices.find(i => i.clientId === c.id && i.month === ym);
  const b = billing(c, parseD(ym + '-01'));
  const snap = {
    name: cName(c), kind: c.kind, company: c.company, contact: c.contact, fullName: c.fullName, phone: c.phone, email: c.email, logo: c.logo || '',
    services: [...c.services], baseAmount: +c.amount || 0, baseCurrency: c.currency, graceDays: +c.graceDays || 0,
    issueDate: iso(b.inv), dueDate: iso(b.due)
  };
  if (!inv) {
    inv = { id: uid(), number: nextInvoiceNo(ym), clientId: c.id, month: ym, currency: c.currency, createdAt: new Date().toISOString(), ...snap };
    S.invoices.push(inv); save();
  } else Object.assign(inv, snap);
  return inv;
}
function renderInvoice(clientId, ym) {
  const c = getClient(clientId);
  if (!c) { setCrumb('فاتورة'); $('#main').innerHTML = '<div class="empty">العميل غير موجود</div>'; return; }
  ym = ym || ymOf(today0());
  const inv = issueInvoice(c, ym);
  save();
  setCrumb('فاتورة ' + inv.number);
  const draw = () => {
    const s = S.settings;
    const amount = conv(inv.baseAmount, inv.baseCurrency, inv.currency);
    const paid = !!c.payments?.[ym];
    const svcs = inv.services.length ? inv.services : [0];
    $('#invHolder').innerHTML = `
    <div class="invoice" id="invoiceDoc">
      <div class="inv-top">
        <div class="inv-biz">${s.bizLogo ? `<img src="${s.bizLogo}" alt="">` : ''}<div><div class="bn">${esc(s.bizName || 'اسم الجهة المصدرة')}</div>
          <div class="bc">${[s.bizPhone, s.bizEmail, s.bizAddress].filter(Boolean).map(esc).join(' · ')}</div></div></div>
        <div class="inv-title"><h2>فاتورة</h2><div class="no">${esc(inv.number)}</div><div class="muted small">${fmtMonth(ym)}</div></div>
      </div>
      <div class="inv-meta">
        <div class="inv-box"><small>فاتورة إلى</small>
          <div class="big">${esc(inv.kind === 'company' ? inv.company : inv.fullName)}</div>
          ${inv.kind === 'company' && inv.contact ? `<div>الموظف المسؤول: ${esc(inv.contact)}</div>` : ''}
          ${inv.phone ? `<div>الهاتف: <span class="num">${esc(inv.phone)}</span></div>` : ''}
          ${inv.email ? `<div>البريد: <span class="num">${esc(inv.email)}</span></div>` : ''}
        </div>
        <div class="inv-box">
          <div class="inv-kv"><span>رقم الفاتورة</span><b class="num">${esc(inv.number)}</b></div>
          <div class="inv-kv"><span>تاريخ الإصدار</span><b>${fmtDate(parseD(inv.issueDate))}</b></div>
          <div class="inv-kv"><span>فترة السداد</span><b>${inv.graceDays} يوم</b></div>
          <div class="inv-kv"><span>آخر موعد للسداد</span><b>${fmtDate(parseD(inv.dueDate))}</b></div>
          <div class="inv-kv"><span>العملة</span><b>${CUR[inv.currency].n}</b></div>
        </div>
      </div>
      <table class="inv-table">
        <thead><tr><th style="width:50px">#</th><th>الخدمة</th><th>الفترة</th><th>المبلغ</th></tr></thead>
        <tbody>${svcs.map((id, i) => `<tr><td>${i + 1}</td><td>${id ? esc(svcName(id)) : 'خدمات إدارة حسابات التواصل الاجتماعي'}</td><td>${fmtMonth(ym)}</td><td>${i === 0 ? money(amount, inv.currency) : '—'}</td></tr>`).join('')}</tbody>
      </table>
      <div class="inv-total"><div class="stamp ${paid ? 'paid' : 'unpaid'}">${paid ? 'مدفوعة' : 'غير مدفوعة'}</div><div class="tb">
        <div class="r"><span>المجموع</span><span>${money(amount, inv.currency)}</span></div>
        <div class="r t"><span>الإجمالي المستحق</span><span>${money(paid ? 0 : amount, inv.currency)}</span></div>
      </div></div>
      ${s.invoiceNote ? `<div class="inv-note">${esc(s.invoiceNote)}</div>` : ''}
      <div class="inv-foot">${esc(s.bizName || '')} — صدرت بتاريخ ${fmtDate(parseD(inv.issueDate))} · ${hijri(parseD(inv.issueDate))}</div>
    </div>`;
  };
  $('#main').innerHTML = `
    <div class="inv-tools">
      <div class="field"><label>الشهر</label><input class="inp" type="month" id="invMonth" value="${ym}"></div>
      <div class="field"><label>عملة الفاتورة</label><select class="inp" id="invCur">${CUR_KEYS.map(k => `<option value="${k}" ${inv.currency === k ? 'selected' : ''}>${CUR[k].n}</option>`).join('')}</select></div>
      <button class="btn btn-primary" id="bPdf">${ic('download')} PDF</button>
      <button class="btn" id="bImg">${ic('image')} صورة</button>
      <button class="btn" id="bPrint">${ic('print')} طباعة</button>
      <button class="btn" id="bShare">${ic('share')} مشاركة</button>
      ${!c.payments?.[ym] ? `<button class="btn btn-gold" id="bPaid">${ic('check')} تسجيل السداد</button>` : ''}
    </div>
    ${!S.settings.bizName ? `<div class="note no-print">أضف اسم وشعار جهتك من <a href="#/settings" style="font-weight:700">الإعدادات</a> ليظهرا في رأس الفاتورة.</div>` : ''}
    <div class="inv-wrap" id="invHolder"></div>`;
  draw();
  $('#invMonth').onchange = e => { if (e.target.value) location.hash = `#/invoice/${c.id}/${e.target.value}`; };
  $('#invCur').onchange = e => { inv.currency = e.target.value; save(); draw(); };
  $('#bPrint').onclick = () => APP ? APP.print(inv.number) : window.print();
  $('#bPdf').onclick = () => exportInvoice(inv, 'pdf');
  $('#bImg').onclick = () => exportInvoice(inv, 'png');
  $('#bShare').onclick = () => exportInvoice(inv, 'share');
  const bp = $('#bPaid'); if (bp) bp.onclick = () => {
    c.payments[ym] = { paidAt: iso(today0()), amount: +c.amount || 0, currency: c.currency };
    save(); toast('✓ تم تسجيل السداد'); route();
  };
}
async function invoiceCanvas() {
  await loadLib('vendor/html2canvas.min.js', 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js');
  const el = $('#invoiceDoc');
  return html2canvas(el, { scale: 2, backgroundColor: '#ffffff', useCORS: true, windowWidth: 900 });
}
async function exportInvoice(inv, mode) {
  toast('جارٍ تجهيز الملف…');
  try {
    const cv = await invoiceCanvas();
    const name = inv.number;
    if (mode === 'png') { cv.toBlob(b => downloadBlob(b, name + '.png'), 'image/png'); return; }
    if (mode === 'share' && APP) { APP.shareFile(cv.toDataURL('image/png').split(',')[1], name + '.png', 'image/png'); return; }
    if (mode === 'share') {
      const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
      const file = new File([blob], name + '.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'فاتورة ' + name });
      else { downloadBlob(blob, name + '.png'); toast('المشاركة غير مدعومة — تم تنزيل الصورة'); }
      return;
    }
    await loadLib('vendor/jspdf.umd.min.js', 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    const pw = 210, ph = 297;
    let w = pw, h = cv.height * pw / cv.width;
    if (h > ph) { h = ph; w = cv.width * ph / cv.height; }
    pdf.addImage(cv.toDataURL('image/jpeg', 0.95), 'JPEG', (pw - w) / 2, 0, w, h);
    await downloadBlob(pdf.output('blob'), name + '.pdf');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    toast('تعذّر التصدير — تحقق من الاتصال بالإنترنت أو استخدم الطباعة');
  }
}
function renderInvoices() {
  setCrumb('سجل الفواتير');
  const list = [...S.invoices].sort((a, b) => (b.month + b.number).localeCompare(a.month + a.number));
  $('#main').innerHTML = `
    <div class="sec-h"><div><h2>سجل الفواتير</h2><p>أرقام متسلسلة لجميع العملاء، يتجدد التسلسل كل شهر. البادئة: <b class="num">${esc(S.settings.invPrefix)}</b></p></div></div>
    <div class="card">${list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>رقم الفاتورة</th><th>العميل</th><th>الشهر</th><th>المبلغ</th><th>الحالة</th><th></th></tr></thead><tbody>
    ${list.map(i => {
      const c = getClient(i.clientId); const paid = c?.payments?.[i.month];
      return `<tr><td class="num"><b>${esc(i.number)}</b></td><td>${esc(c ? cName(c) : i.name + ' (محذوف)')}</td><td>${fmtMonth(i.month)}</td>
      <td>${money(conv(i.baseAmount, i.baseCurrency, i.currency), i.currency)}</td><td>${paid ? '<span class="pill ok">مدفوعة</span>' : '<span class="pill bad">غير مدفوعة</span>'}</td>
      <td>${c ? `<a class="btn btn-sm" href="#/invoice/${c.id}/${i.month}">${ic('file')} عرض</a>` : ''}</td></tr>`;
    }).join('')}</tbody></table></div>` : '<div class="empty">لم تصدر أي فاتورة بعد. افتح أي عميل واضغط «إصدار الفاتورة».</div>'}</div>`;
}

/* ================= settings ================= */
function renderSettings() {
  setCrumb('الإعدادات');
  const s = S.settings;
  let bizLogo = s.bizLogo;
  $('#main').innerHTML = `
  <form id="sf">
  <section class="card fsec">
    <div class="fhead"><div class="fnum">01</div><div><h3>الجهة المصدرة للفاتورة</h3><p>يظهر الاسم والشعار في رأس كل فاتورة</p></div></div>
    <div class="logo-drop"><div id="bLogoPrev">${bizLogo ? `<div class="av lg"><img src="${bizLogo}"></div>` : `<div class="av lg" style="background:#e8efec;color:#7c8f88">${ic('image')}</div>`}</div>
      <div style="flex:1"><div class="ttl">شعار الجهة</div><div class="muted small">يُفضّل بخلفية شفافة</div></div>
      <label class="btn btn-sm">${ic('upload')} رفع<input type="file" id="bLogoIn" accept="image/*" hidden></label></div>
    <div class="grid g2 mt">
      <div class="field"><label>اسم الجهة / الوكالة</label><input class="inp" name="bizName" value="${esc(s.bizName)}"></div>
      <div class="field"><label>الهاتف</label><input class="inp ltr" name="bizPhone" value="${esc(s.bizPhone)}"></div>
      <div class="field"><label>البريد الإلكتروني</label><input class="inp ltr" name="bizEmail" value="${esc(s.bizEmail)}"></div>
      <div class="field"><label>العنوان</label><input class="inp" name="bizAddress" value="${esc(s.bizAddress)}"></div>
      <div class="field"><label>بادئة أرقام الفواتير</label><input class="inp ltr" name="invPrefix" value="${esc(s.invPrefix)}" maxlength="10"><span class="hint">مثال الرقم: ${esc(s.invPrefix || 'INV')}-${ymOf(today0()).replace('-', '')}-0001</span></div>
      <div class="field"><label>ملاحظة أسفل الفاتورة</label><input class="inp" name="invoiceNote" value="${esc(s.invoiceNote)}"></div>
    </div>
  </section>
  <section class="card fsec">
    <div class="fhead"><div class="fnum">02</div><div><h3>العملات وأسعار التحويل</h3><p>تُستخدم لعرض المجاميع بالعملات الثلاث</p></div></div>
    <div class="grid g3">
      <div class="field"><label>العملة الرئيسية للوحة التحكم</label><select class="inp" name="baseCur">${CUR_KEYS.map(k => `<option value="${k}" ${s.baseCur === k ? 'selected' : ''}>${CUR[k].n}</option>`).join('')}</select></div>
      <div class="field"><label>1 دينار أردني = ؟ دولار</label><input class="inp ltr" type="number" step="0.0001" name="jodUsd" value="${s.jodUsd}"></div>
      <div class="field"><label>1 دولار = ؟ ريال سعودي</label><input class="inp ltr" type="number" step="0.0001" name="usdSar" value="${s.usdSar}"></div>
    </div>
  </section>
  <div class="savebar" style="position:static"><button class="btn btn-primary" type="submit">${ic('check')} حفظ الإعدادات</button></div>
  </form>

  <section class="card fsec">
    <div class="fhead"><div class="fnum">03</div><div><h3>النسخ الاحتياطي والأمان</h3><p>البيانات محفوظة على هذا الجهاز فقط ومشفّرة بكلمة المرور الرئيسية</p></div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn" id="bExport">${ic('download')} تنزيل نسخة احتياطية (مشفّرة)</button>
      <label class="btn">${ic('upload')} استيراد نسخة<input type="file" id="bImport" accept=".json,application/json" hidden></label>
      <button class="btn" id="bNotif">${ic('bell')} تفعيل إشعارات الجهاز</button>
    </div>
    <div class="note">احفظ نسخة احتياطية بشكل دوري (مثلاً على Google Drive). مسح بيانات المتصفح يحذف البيانات من الجهاز.</div>
    <form id="pf" class="grid g3 mt" autocomplete="off">
      <div class="field"><label>كلمة المرور الحالية</label><input class="inp" type="password" name="old" required></div>
      <div class="field"><label>كلمة مرور جديدة</label><input class="inp" type="password" name="n1" minlength="6" required></div>
      <div class="field"><label>تأكيد الجديدة</label><input class="inp" type="password" name="n2" minlength="6" required></div>
      <div><button class="btn" type="submit">${ic('lock')} تغيير كلمة المرور</button></div>
    </form>
  </section>`;

  const f = $('#sf');
  $('#bLogoIn').onchange = async e => { const fl = e.target.files[0]; if (!fl) return; bizLogo = await readImage(fl, 300); $('#bLogoPrev').innerHTML = `<div class="av lg"><img src="${bizLogo}"></div>`; };
  f.onsubmit = e => {
    e.preventDefault();
    Object.assign(s, {
      bizLogo, bizName: f.bizName.value.trim(), bizPhone: f.bizPhone.value.trim(), bizEmail: f.bizEmail.value.trim(), bizAddress: f.bizAddress.value.trim(),
      invPrefix: (f.invPrefix.value.trim() || 'INV').replace(/\s+/g, ''), invoiceNote: f.invoiceNote.value.trim(), baseCur: f.baseCur.value,
      jodUsd: +f.jodUsd.value || 1.41, usdSar: +f.usdSar.value || 3.75
    });
    save(); toast('✓ تم حفظ الإعدادات'); renderSidebar('#/settings');
  };
  $('#bExport').onclick = async () => { await flush(); downloadBlob(new Blob([localStorage.getItem(VAULT)], { type: 'application/json' }), `madar-backup-${iso(today0())}.json`); };
  $('#bImport').onchange = e => importVaultFile(e.target.files[0]);
  $('#bNotif').onclick = enableNotifications;
  $('#pf').onsubmit = async e => {
    e.preventDefault(); const p = e.target;
    if (p.n1.value !== p.n2.value) return toast('كلمتا المرور غير متطابقتين');
    try { const v = JSON.parse(localStorage.getItem(VAULT)); const k = await deriveKey(p.old.value, b64d(v.salt)); await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(v.iv) }, k, b64d(v.data)); }
    catch { return toast('كلمة المرور الحالية غير صحيحة'); }
    SALT = crypto.getRandomValues(new Uint8Array(16)); KEY = await deriveKey(p.n1.value, SALT); await persist();
    p.reset(); toast('✓ تم تغيير كلمة المرور');
  };
}

/* ================= boot ================= */
if (!APP && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
if (!window.crypto?.subtle) {
  document.getElementById('lock').innerHTML = '<div class="lock-card"><h1>يتطلب اتصالاً آمناً</h1><p>افتح التطبيق عبر رابط https (مثل GitHub Pages).</p></div>';
} else showLock();
