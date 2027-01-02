{
const N = window.Android || null;                       // jembatan ke aplikasi Android
const W = window.VERSI_WEB || null;                     // hanya ada di versi yang dipasang dari GitHub Pages
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pad = n => String(n).padStart(2, '0');
const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const day = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const tgl = d => `${HARI[d.getDay()]} ${d.getDate()} ${BLN[d.getMonth()]}`+ ' ' + d.getFullYear();
const jam = d => pad(d.getHours()) + '.' + pad(d.getMinutes());
const SIBUK = 'Sibuk (aktivitas lain)', ALASAN = ['Ketiduran', 'Perjalanan', 'Sakit', 'Pekerjaan', SIBUK, 'Malas', 'Lupa'];
const NIAT = {
  subuh: ['الصُّبْحِ رَكْعَتَيْنِ', "subhi rak'ataini", 'Subuh dua rakaat'],
  dzuhur: ['الظُّهْرِ أَرْبَعَ رَكَعَاتٍ', "dzuhri arba'a raka'atin", 'Dzuhur empat rakaat'],
  ashar: ['الْعَصْرِ أَرْبَعَ رَكَعَاتٍ', "'ashri arba'a raka'atin", 'Ashar empat rakaat'],
  maghrib: ['الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ', "maghribi tsalatsa raka'atin", 'Maghrib tiga rakaat'],
  isya: ['الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ', "'isya'i arba'a raka'atin", 'Isya empat rakaat']
};
const ART_FARDHU = { subuh: 'fardhas ', dzuhur: 'fardhadz ', ashar: 'fardhal ', maghrib: 'fardhal ', isya: 'fardhal ' };
// Doa, niat, dan azan memakai huruf dan ejaan yang sama dengan Al-Qur'an IndoPak: alif berharakat ditulis tanpa hamzah kecil.
const arDoa = t => ejaan(t).replace('﷽', '<span class="bsm">﷽</span>').replace(/\{(.+?)\}/g, '<u>$1</u>').replace(/(\S+) \*/g, '<span class="nw">$1 <svg class="bt" viewBox="-10 -10 20 20" aria-hidden="true"><path fill-rule="evenodd" d="M0-9 2.500-6H6V-2.500L9 0 6 2.500V6H2.500L0 9-2.500 6H-6V2.500L-9 0-6-2.500V-6H-2.500ZM2.600 0a2.600 2.600 0 1 0-5.200 0 2.600 2.600 0 1 0 5.200 0Z"/></svg></span>');
const ejaan = t => t.replace(/أ(?=[\u064B-\u0652])/g, 'ا').replace(/إ/g, 'ا');
const niat = p => { const [a, l, i] = NIAT[p]; return `<p class="ar" lang="ar">${ejaan(`أُصَلِّي فَرْضَ ${a} مُسْتَقْبِلَ الْقِبْلَةِ قَضَاءً لِلَّهِ تَعَالَى`)}</p><p class="lt">Ushalli ${ART_FARDHU[p]}${l} mustaqbilal qiblati qadha'an lillahi ta'ala.</p><p class="mut">Aku niat sholat fardhu ${i} menghadap kiblat, qodho karena Allah Ta'ala.</p>`; };

// Detik mulai tiap kalimat pada rekaman azan bawaan
const LAFAZ = [
  [0, 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ', 'Allah Mahabesar, Allah Mahabesar'],
  [16.3, 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ', 'Allah Mahabesar, Allah Mahabesar'],
  [32.9, 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ', 'Aku bersaksi tiada Tuhan selain Allah'],
  [49.4, 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ', 'Aku bersaksi tiada Tuhan selain Allah'],
  [69.9, 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', 'Aku bersaksi Muhammad utusan Allah'],
  [88.6, 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', 'Aku bersaksi Muhammad utusan Allah'],
  [105.7, 'حَيَّ عَلَى الصَّلَاةِ', 'Marilah mendirikan sholat'],
  [119.8, 'حَيَّ عَلَى الصَّلَاةِ', 'Marilah mendirikan sholat'],
  [144.2, 'حَيَّ عَلَى الْفَلَاحِ', 'Marilah meraih kemenangan'],
  [161.9, 'حَيَّ عَلَى الْفَلَاحِ', 'Marilah meraih kemenangan'],
  [185.0, 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ', 'Allah Mahabesar, Allah Mahabesar'],
  [208.6, 'لَا إِلَهَ إِلَّا اللَّهُ', 'Tiada Tuhan selain Allah']
];

// ---------- hijriah dan agenda ----------
const BH = ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban", 'Ramadan', 'Syawal', "Dzulqa'dah", 'Dzulhijjah'];
const noHari = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const awalH = [Math.round(Date.UTC(HIJRI.mulai[0], HIJRI.mulai[1] - 1, HIJRI.mulai[2]) / 864e5)];
for (const c of HIJRI.panjang) awalH.push(awalH.at(-1) + 29 + Number(c));
function hijri(d) {
  const n = noHari(d) + S.hadj; let a = 0, b = awalH.length - 1;
  if (n < awalH[0] || n >= awalH[b]) return null;
  while (b - a > 1) { const m = (a + b) >> 1; awalH[m] <= n ? a = m : b = m; }
  const i = HIJRI.indeks + a; return { d: n - awalH[a] + 1, m: i % 12, y: Math.floor(i / 12) };
}
const tglH = d => { const h = hijri(d); return h ? `${h.d} ${BH[h.m]} ${h.y} H` : ''; };
const HARI_BESAR = { '0-1': 'Tahun Baru Hijriah', '0-9': "Puasa Tasu'a", '0-10': 'Puasa Asyura', '2-12': 'Maulid Nabi Muhammad SAW', '6-27': 'Isra Mikraj', '7-15': "Nisfu Sya'ban", '8-1': 'Awal puasa Ramadan', '8-17': 'Nuzulul Quran', '9-1': 'Idul Fitri', '11-8': 'Puasa Tarwiyah', '11-9': 'Puasa Arafah', '11-10': 'Idul Adha', '11-11': 'Hari Tasyrik', '11-12': 'Hari Tasyrik', '11-13': 'Hari Tasyrik' };
function agendaPada(d) {
  const h = hijri(d), out = [], k = key(d); if (h) {
    const b = HARI_BESAR[h.m + '-' + h.d]; if (b) out.push({ t: b, besar: 1 });
    const bolehPuasa = h.m !== 8 && !(h.m === 9 && h.d === 1) && !(h.m === 11 && h.d >= 10 && h.d <= 13);
    if (bolehPuasa && h.d >= 13 && h.d <= 15) out.push({ t: 'Puasa Ayyamul Bidh', bidh: 1 });
    if (bolehPuasa && (d.getDay() === 1 || d.getDay() === 4)) out.push({ t: 'Puasa sunnah ' + HARI[d.getDay()], rutin: 1 });
  }
  S.agenda.filter(a => a.d === k).forEach(a => out.push({ t: a.t, id: a.id }));
  return out;
}

// ---------- data ----------
const kosong = () => ({ v: 1, since: Date.now(), loc: null, auto: false, adj: {}, on: { subuh: true, dzuhur: true, ashar: true, maghrib: true, isya: true }, snd: { subuh: true, dzuhur: true, ashar: true, maghrib: true, isya: true }, vol: 100, volk: 30, nama: '', ask: true, bar: true, htg: true, siap: true, wkt: true, hbs: true, penuh: true, penuhv: 2, oto: true, jeda: false, otoSejak: 0, otoK: '', otoTahu: false, hadj: 0, baca: null, qf: 30, qt: true, ql: false, pen: [], riw: [], qs: 'indopak', qw: 'terang', qj: true, qm: '', qn: true, qo: 'Alafasy_128kbps', lf: 16, af: 16, agenda: [], done: {}, missed: [], old: { total: {}, log: [] } });
const rapikan = o => {
  const s = kosong(); if (!o || typeof o !== 'object') return s;
  const p = k => k in NAMA, isDay = k => /^\d{4}-\d{2}-\d{2}$/.test(k), num = x => Math.max(0, Math.min(99999, Math.floor(Number(x) || 0)));
  if (Number(o.since)) s.since = Number(o.since);
  if (o.loc && isFinite(o.loc.lat) && isFinite(o.loc.lng)) s.loc = { name: String(o.loc.name || 'Lokasi saya'), lat: Number(o.loc.lat), lng: Number(o.loc.lng) };
  s.nama = String(o.nama || '').trim().slice(0, 30); s.auto = !!o.auto; s.vol = o.vol == null ? 100 : Math.max(0, Math.min(100, Number(o.vol) || 0)); s.volk = Math.max(5, Math.min(80, Number(o.volk) || 30)); s.ask = o.ask !== false; s.bar = o.bar !== false; s.htg = o.htg !== false; s.siap = o.siap !== false; s.wkt = o.wkt !== false; s.hbs = o.hbs !== false; s.penuh = o.penuhv !== 2 || o.penuh !== false; /* 1.59 sampai 1.61 bisa mematikannya tanpa sengaja */ s.oto = o.oto !== false; s.jeda = !!o.jeda; s.otoSejak = Number(o.otoSejak) || 0; s.otoK = isDay(o.otoK) ? o.otoK : ''; s.otoTahu = !!o.otoTahu; if (o.bs === false) s.bs = false; s.hadj = Math.max(-2, Math.min(2, Math.round(Number(o.hadj) || 0)));
  if (o.baca && o.baca.s >= 1 && o.baca.s <= 114 && o.baca.a >= 1) s.baca = { s: Number(o.baca.s), a: Math.min(SURAH[o.baca.s - 1][3], Number(o.baca.a)) };
  s.qf = Math.max(21, Math.min(51, Number(o.qf) || 30)); s.qt = o.qt !== false; s.ql = !!o.ql; s.qs = o.qs === 'utsmani' ? 'utsmani' : 'indopak'; s.qw = ['gelap', 'ikut'].includes(o.qw) ? o.qw : 'terang'; s.qj = o.qj !== false; s.qn = o.qn !== false; s.qm = ['ayat', 'hal'].includes(o.qm) ? o.qm : ''; if (QORI.some(k => k[0] === o.qo)) s.qo = o.qo;
  for (const k of ['lf', 'af']) s[k] = Math.max(13, Math.min(26, Number(o[k]) || 16));
  const ay = t => t && t.s >= 1 && t.s <= 114 && t.a >= 1 && t.a <= SURAH[t.s - 1][3];
  if (ay(o.buka)) s.buka = { s: Number(o.buka.s), a: Number(o.buka.a) };
  if (Array.isArray(o.pen)) s.pen = o.pen.filter(ay).map(t => ({ s: Number(t.s), a: Number(t.a) })); if (Array.isArray(o.riw)) s.riw = o.riw.filter(ay).slice(0, 20).map(t => ({ s: Number(t.s), a: Number(t.a), t: Number(t.t) || Date.now() }));
  if (Array.isArray(o.agenda)) s.agenda = o.agenda.filter(a => a && isDay(a.d) && a.t).map(a => ({ id: String(a.id || a.d + a.t), d: a.d, t: String(a.t).slice(0, 80) }));
  for (const [k] of P) { s.adj[k] = Math.max(-30, Math.min(30, Math.round(Number(o.adj?.[k]) || 0))); s.on[k] = o.on?.[k] !== false; s.snd[k] = o.snd?.[k] !== false; s.old.total[k] = num(o.old?.total?.[k]); }
  for (const k in o.done || {}) if (isDay(k)) { s.done[k] = {}; for (const [q] of P) if (o.done[k][q]) s.done[k][q] = 1; }
  if (Array.isArray(o.missed)) s.missed = o.missed.filter(m => m && isDay(m.d) && p(m.p)).map(m => ({ id: String(m.id || m.d + m.p), d: m.d, p: m.p, r: m.r === 'Sibuk' ? SIBUK : String(m.r || ''), q: Number(m.q) || null }));
  if (Array.isArray(o.old?.log)) s.old.log = o.old.log.filter(m => m && p(m.p)).map(m => ({ p: m.p, at: Number(m.at) || Date.now() }));
  return s;
};
let S = kosong(), ready = false, doc = null, lokal = false, saving = Promise.resolve();
function save() {
  const batas = key(new Date(Date.now() - 12 * 864e5));
  for (const k in S.done) if (k < batas) delete S.done[k];
  const j = JSON.stringify(S);
  sinkronPush();
  if (N) N.save(j);
  else if (doc) saving = saving.then(() => doc.set(JSON.parse(j))).catch(() => toast('Belum tersimpan. Periksa internet, lalu coba lagi.'));
  else try { localStorage.setItem('qodho', j); } catch { toast('Browser ini tidak bisa menyimpan catatan.'); }
  draw();
}
async function boot() {
  if (N) { muatNative(); return; }
  draw();
  const cap = window.claude?.use;
  const batas = new Promise(r => setTimeout(() => r(null), 12000));
  try {
    const [db, user] = cap ? await Promise.race([Promise.all([claude.use('db'), claude.use('user')]), batas.then(() => [])]) : [];
    const id = db && user && await user.id();
    if (id) {
      doc = db.doc('data/users/' + id + '/qodho');
      doc.onSnapshot(s => {
        if (s.metadata?.fromCache && !s.exists) return;
        if (s.exists) S = rapikan(JSON.parse(JSON.stringify(s.data())));
        if (!s.metadata?.fromCache) ready = true;
        draw();
      }, () => { gagal = true; draw(); });
      return;
    }
  } catch { }
  lokal = true;
  try { S = rapikan(JSON.parse(localStorage.getItem('qodho'))); } catch { }
  ready = true; draw();
}
let gagal = false;
function muatNative() { let o; try { o = JSON.parse(N.load() || 'null'); S = rapikan(o); } catch { S = kosong(); } ready = true; if (o && o.penuhv !== 2) save(); else draw(); } // Layar.java membaca S.penuh dari simpanan

// ---------- waktu ----------
const cache = {};
function waktu(d) {
  if (!S.loc) return null;
  const tz = -new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTimezoneOffset() / 60;
  const id = [key(d), S.loc.lat, S.loc.lng, tz, JSON.stringify(S.adj)].join();
  if (cache[id]) return cache[id];
  const m = prayerMinutes(d.getFullYear(), d.getMonth() + 1, d.getDate(), S.loc.lat, S.loc.lng, tz, S.adj), o = {};
  for (const k in m) o[k] = m[k] == null ? null : new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, m[k]);
  return cache[id] = o;
}
const geser = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/* Hari Jumat, Dzuhur disebut Jumat (di data tetap 'dzuhur'). Qodhonya Dzuhur 4 rakaat, jadi niatnya tetap Dzuhur. */
const nama = (p, d) => p === 'dzuhur' && d.getDay() === 5 ? 'Jumat' : NAMA[p];
/* Waktu Isya berlaku sampai Subuh: lewat tengah malam, Isya masih milik hari kemarin. */
const namaM = m => nama(m.p, day(m.d)), judulM = m => (namaM(m) === 'Jumat' ? 'Sholat ' : NAMA[m.p] + ', ') + tgl(day(m.d));
const hariUntuk = p => { const n = new Date(); return p === 'isya' && n < waktu(n)?.subuh ? geser(n, -1) : n; };
const masa = p => p === 'subuh' ? 'pagi' : p === 'dzuhur' ? 'siang' : p === 'ashar' ? 'sore' : 'malam';
function sekarang() {
  const n = new Date(), t = waktu(n), j = (p, h, m) => t?.[p] ?? new Date(n.getFullYear(), n.getMonth(), n.getDate(), h, m);
  return n < j('subuh', 4, 30) || n >= j('maghrib', 18, 0) ? 'malam' : n < j('dzuhur', 12, 0) ? 'pagi' : n < j('ashar', 15, 30) ? 'siang' : 'sore';
}
const sapaan = () => `Selamat ${temaNow === 'pagi' && new Date().getHours() >= 11 ? 'siang' : temaNow}${S.nama ? ', ' + esc(S.nama) : ''}`;
function berikut() {
  const n = new Date();
  for (const d of [n, geser(n, 1)]) { const t = waktu(d); if (t) for (const [k] of P) if (t[k] > n) return { p: k, at: t[k] }; }
  return null;
}
const lagi = ms => { const m = Math.ceil(ms / 6e4), h = Math.floor(m / 60); return (h ? h + ' jam ' : '') + (m % 60 || !h ? m % 60 + ' menit ' : '') + 'lagi'; };
function belumDitandai() {
  if (!S.loc || !S.ask) return [];
  const n = new Date(), out = [];
  for (let i = 0; i < 7; i++) {
    const d = geser(n, -i), k = key(d), t = waktu(d), besok = waktu(geser(d, 1));
    const akhir = { subuh: t.terbit, dzuhur: t.ashar, ashar: t.maghrib, maghrib: t.isya, isya: besok.subuh };
    for (const [p] of [...P].reverse()) if (t[p] && akhir[p] && akhir[p] <= n && t[p] >= S.since && !S.done[k]?.[p] && !S.missed.some(m => m.d === k && m.p === p)) out.push({ d: k, p });
  }
  return out;
}
// Catat otomatis: tiap jam 09.00 sholat kemarin yang belum ditandai masuk daftar tertinggal. Di Android dikerjakan Otomatis.java;
// di sana yang ini hanya cadangan kalau alarmnya tidak jalan. Yang dihitung hanya sholat sesudah S.otoSejak.
const OTO = 'Dicatat otomatis';
function catatOtomatis() {
  if (!ready || !S.loc || !S.oto || S.jeda || !S.otoTahu) return;
  const n = new Date(), baru = []; let batas = '';
  for (let i = 7; i > 0; i--) {
    const d = geser(n, -i), k = key(d), jam9 = geser(d, 1); jam9.setHours(9, N ? 10 : 0, 0, 0);
    if (k <= S.otoK || n < jam9) continue;
    const t = waktu(d); batas = k;
    for (const [p] of P) if (t[p] && t[p] >= Math.max(S.since, S.otoSejak) && !S.done[k]?.[p] && !S.missed.some(m => m.d === k && m.p === p)) { const m = { id: k + '-' + p, d: k, p, r: OTO, q: null }; S.missed.push(m); baru.push(m); }
  }
  if (!batas) return;
  S.otoK = batas; save(); if (baru.length) toast(`${baru.length} sholat dicatat tertinggal otomatis`);
}
/** Yang dicatat otomatis lalu dihapus lewat edit berarti sebenarnya sudah sholat, jadi tidak ditanyakan lagi. */
const batalOto = x => x.forEach(m => { if (m.r === OTO && !m.q) tandai(m.d, m.p); });
/** Pemberitahuan sekali saja; catat otomatis baru berlaku sejak ini tampil. */
function kabarOtomatis() {
  if (!ready || !S.loc || S.otoTahu || !S.oto || dlg.open || azanNow || document.hidden || tab !== 'beranda' || sub) return;
  S.otoTahu = true; S.otoSejak = Date.now(); save();
  buka('<form><div><h2>Catat otomatis sudah aktif</h2><p class="mut" style="margin-top:6px">Mulai hari ini, sholat yang sampai besok jam 09.00 belum ditandai masuk daftar tertinggal. Kalau ternyata sudah sholat, ubah lewat ikon pensil.</p></div><button type="button" class="main" data-a="tutup">Mengerti</button><button type="button" class="plain" data-a="otomati">Matikan</button></form>');
}
const sisaLama = p => Math.max(0, (S.old.total[p] || 0) - S.old.log.filter(l => l.p === p).length);

// ---------- tampilan ----------
const ikon = { beranda: 'M4 21V12c0-4 5-5 8-9 3 4 8 5 8 9v9zM9.500 21v-5c0-1.500 1.500-2 2.500-3 1 1 2.500 1.500 2.500 3v5', agenda: 'M6 5h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2zM4 10h16M8 3v4M16 3v4', riwayat: 'M4 12a8 8 0 108-8 8 8 0 00-6.500 3.300M4 4v4h4M12 8v4l3 2', statistik: 'M4 20h16M7 16v-4M12 16V6M17 16v-7', lainnya: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z' };
const svg = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const PENSIL = svg('M4 20l1-4.200L16.300 4.500a1.900 1.900 0 012.700 0l.5.5a1.900 1.900 0 010 2.700L8.200 19zM14.300 6.500l3.200 3.200');
let semuaBlm = false, tab = 'beranda', filter = 'semua', temaNow = '', barNow = '', htmlLama = '';
/* Gerak: ease-out, 250 ms, jeda 50 ms per item, tombol memegas, halaman tumbuh dari tombol yang diketuk. */
const HALUS = 'cubic-bezier(.22,1,.36,1)', tenang = matchMedia('(prefers-reduced-motion:reduce)');
let gerak = 'isi', ketuk = { t: 0 };
const anim = (e, k, o) => { if (!tenang.matches) return e.animate?.(k, { duration: 250, easing: HALUS, fill: 'backwards', ...o }); };
function berurutan() {
  const luar = [...document.querySelectorAll('#view>main:last-of-type>*')].flatMap(e => e.matches('section:not(.card),.menu,.rak') ? [...e.children] : e.matches('.tbr') ? [...e.children] : [e]);
  luar.filter(e => { const b = e.getBoundingClientRect(); return b.height && b.top < innerHeight; }).slice(0, 12).forEach((e, i) => anim(e, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { delay: i * 50 }));
}
function gerakkan() {
  const g = gerak; gerak = ''; if (!g || sub === 'buku' && tab === 'lainnya') return;
  if (g === 'isi') return berurutan();
  const maju = Date.now() - ketuk.t < 600 && !ketuk.balik;
  document.querySelectorAll('#view>:not(.bilah,#mur,style)').forEach(e => {
    const b = e.getBoundingClientRect(); if (maju) e.style.transformOrigin = `${ketuk.x - b.left}px ${ketuk.y - b.top}px`;
    anim(e, [maju ? { opacity: 0, transform: 'scale(.88)' } : { opacity: 0, transform: 'translateX(-18px)' }, { opacity: 1, transform: 'none' }]);
  });
}
function pegas(b) {
  if (b.closest('#buku')) return; const { a, v } = b.dataset;
  if (!b.isConnected) b = [...document.querySelectorAll('button[data-a]')].find(e => e.dataset.a === a && e.dataset.v === v);
  if (b?.tagName === 'BUTTON') anim(b, [{ scale: .96 }, { scale: 1.015, offset: .6 }, { scale: 1 }], { fill: 'none' });
}
// iPhone: isi yang digulir lewat di belakang jam dan baterai, jadi diberi atap sewarna halaman.
let warnaAtap = '', kepalaAtap = '';
function atap() {
  const e = $('#atap'); if (!e) return; const h = $('#hero,.sampul');
  e.hidden = scrollY < 3; e.style.background = warnaAtap || (h && h.getBoundingClientRect().bottom > 0 ? kepalaAtap : 'var(--bg)');
}
function draw() {
  const w = sekarang(); document.documentElement.dataset.w = w;
  const hal = tab === 'lainnya' && sub.startsWith('hal:'), kertas = tab === 'lainnya' && /^(hal|surah|doa):/.test(sub) && S.qw !== 'ikut' ? S.qw : '', atas = sub.startsWith('doa:'), c = kertas ? kertas === 'terang' ? [atas ? '#FFFFFF' : '#F4F4F2', hal ? '#FFFFFF' : '#F4F4F2', true] : [atas ? '#121413' : '#1B1E1C', hal ? '#121413' : '#1B1E1C', false] : { pagi: [hal ? '#2F6148' : '#DCE8DA', '#FFFDF7', true], siang: ['#0A2E24', '#0A2E24', false], sore: ['#35141B', '#35141B', false], malam: ['#0B1230', '#0B1230', false] }[w];
  document.body.classList.toggle('bacahal', hal); document.body.classList.toggle('bacaan', !!kertas); document.body.dataset.k = kertas;
  if (W) { $('meta[name=theme-color]').content = c[0]; warnaAtap = kertas || hal ? c[0] : ''; kepalaAtap = c[0]; }
  temaNow = w; if (barNow !== c[0] + c[1]) { barNow = c[0] + c[1]; N?.bars(...c); }
  if (!$('#nav').firstChild) $('#nav').innerHTML = Object.keys(ikon).map(k => `<button data-a="tab" data-v="${k}">${svg(ikon[k])}${k[0].toUpperCase() + k.slice(1)}</button>`).join('');
  for (const b of $('#nav').children) b.toggleAttribute('aria-current', b.dataset.v === tab), b.dataset.v === tab && b.setAttribute('aria-current', 'page');
  const html = !ready ? `<main><h1>Qodho Sholat</h1><p>${gagal ? 'Catatan tidak bisa dimuat. Periksa internet, lalu buka lagi halaman ini.' : 'Memuat catatanmu…'}</p></main>` : ({ beranda, agenda: vAgenda, riwayat, statistik, lainnya })[tab]();
  if (html !== htmlLama) { $('#view').innerHTML = htmlLama = html; sorot(); pasangBuku(); }
  atap();
  if (ready) gerakkan();
  jagaLayar(); catatRiwayat(); if (antre) setTimeout(tampilAntre, 400);
}
const gear = '<button id="gear" data-a="set" aria-label="Pengaturan">' + svg('M4 7h9M19 7h1M4 17h1M11 17h9M16 4.500v5M8 14.500v5') + '</button>';
const kepala = t => `<main style="padding-bottom:0;flex:none"><div class="row"><h1>${t}</h1></div></main>`;
// Icon waktu sholat: fajar, matahari tinggi, condong di balik awan, terbenam, bulan dan bintang
const IW = {
  subuh: '<path d="M6.500 16a5.500 5.500 0 0 1 11 0z"/><path d="M2.500 16h1.700M19.800 16h1.700M5.300 9.300l1.200 1.200M18.700 9.300l-1.200 1.200M12 6v1.700M4 19.500h16"/>',
  dzuhur: '<circle cx="12" cy="12" r="4.600"/><path d="M12 2.500v1.800M12 19.700v1.800M2.500 12h1.800M19.700 12h1.800M5.300 5.300l1.300 1.300M17.400 17.400l1.300 1.300M18.700 5.300l-1.300 1.300M6.600 17.400l-1.300 1.300"/>',
  ashar: '<circle cx="15.800" cy="8.300" r="3.400"/><path d="M15.800 1.300v1.200M22.800 8.300h-1.200M20.700 3.400l-.9.900M10.900 3.400l.9.900"/><path d="M6.900 20.500h9.300a3.900 3.900 0 0 0 .5-7.770 5.600 5.600 0 0 0-10.750-.75 4.300 4.300 0 0 0 .95 8.520z" style="stroke:var(--card)"/>',
  maghrib: '<path d="M6 13.500a6 6 0 0 1 12 0z"/><path d="M2.500 13.500h1.700M19.800 13.500h1.700M4.500 17h15M8 20.500h8"/>',
  isya: '<path d="M19.500 15.200A8.200 8.200 0 1 1 10.300 4a6.600 6.600 0 0 0 9.200 11.200z"/><path d="M16.800 3.800l.9 2.200 2.200.9-2.200.9-.9 2.200-.9-2.200-2.200-.9 2.200-.9z" stroke-width=".6"/>'
};
/** Lewat tengah malam, Isya kemarin masih bisa ditandai sampai Subuh: kartunya sendiri, supaya tidak disangka Isya nanti malam. */
function isyaSemalam(n, t) {
  const h = geser(n, -1), d = key(h); if (!(n < t.subuh) || !waktu(h)?.isya || S.done[d]?.isya || S.missed.some(m => m.d === d && m.p === 'isya')) return '';
  return `<div class="card row"><div><b>Isya tadi malam</b><p class="mut">${tgl(h).replace(/ \d{4}$/, '')}, sampai ${jam(t.subuh)}</p></div><div class="chips" style="flex-wrap:nowrap;flex:none"><button data-a="sudah" data-d="${d}" data-v="isya">Sudah</button></div></div>`;
}
function beranda() {
  const buka = S.missed.filter(m => !m.q), hari = [...new Set(buka.map(m => m.d))].sort().reverse();
  const semuaQ = [...S.missed.filter(m => m.q).map(m => m.q), ...S.old.log.map(l => l.at)], akhir = semuaQ.length ? new Date(Math.max(...semuaQ)) : null;
  const n = new Date(), t = waktu(n), nx = berikut(), k = key(n), blm = belumDitandai();
  const lama = P.reduce((a, [p]) => a + (S.old.total[p] || 0), 0), sLama = P.reduce((a, [p]) => a + sisaLama(p), 0), beres = S.missed.filter(m => m.q).sort((a, b) => b.q - a.q).slice(0, 3);
  return `<header id="hero">${ART[temaNow][0]}${gear}<div class="salam"><small>Assalamu'alaikum</small><b ${S.nama.length > 11 ? 'class="pjg"' : ''}>${sapaan()}</b></div><div class="t"><p class="mut" style="font-weight:600">Belum diqodho</p><div class="num ${hari.length > 99 ? 'n3' : hari.length > 9 ? 'n2' : ''}">${hari.length || sLama ? hari.length + ' hari' : 'Lunas'}</div>${akhir ? `<p class="mut">Terakhir mengqodho</p><p style="font-weight:600">${tgl(akhir).replace(/^\S+ /, '')}, ${jam(akhir)}</p>` : `<p class="mut">${hari.length ? 'Belum ada qodho<br>tercatat' : sLama ? 'Masih ada<br>utang lama' : 'Alhamdulillah<br>&nbsp;'}</p>`}</div><div class="nasihat"><p>“Allah sudah menjamin rezekimu, tapi tidak menjamin ibadahmu. Maka, jangan sampai kamu mencari rezeki hingga tak sempat beribadah.”</p><small>Al-Habib Umar bin Hafidz</small></div></header><div class="ambang"></div><main>
${W && !TERPASANG ? '<button data-a="pasang">Pasang di HP ini</button>' : ''}${t ? `<section><div class="row"><div><h2>${tgl(n)}</h2><p class="mut">${tglH(n)}</p></div><button class="plain lokasi" data-a="set" aria-label="Lokasi ${esc(S.loc.name)}, ketuk untuk mengubah">${svg('M12 21.500c4.300-4.300 7-8 7-11.500a7 7 0 10-14 0c0 3.500 2.700 7.200 7 11.500zM12 12.500a2.700 2.700 0 100-5.400 2.700 2.700 0 000 5.400z')}<span>${esc(S.loc.name)}</span></button></div>${agendaPada(n).length ? `<p>${esc(agendaPada(n).map(a => a.t).join(', '))}</p>` : ''}${nx ? `<p><b>${nama(nx.p, nx.at)} ${jam(nx.at)}</b>, <span id="lagi">${lagi(nx.at - n)}</span></p>` : ''}${isyaSemalam(n, t)}<div class="five">${P.map(([p]) => {
    const miss = S.missed.find(m => m.d === k && m.p === p), ok = S.done[k]?.[p];
    return `<button class="tile ${nx?.p === p && key(nx.at) === k ? 'next' : ''}" data-a="done" data-v="${p}" aria-pressed="${!!ok}" ${!t[p] || t[p] > n || miss ? 'disabled' : ''}><svg class="iw" viewBox="0 0 24 24" aria-hidden="true">${IW[p]}</svg>${nama(p, n)}<b>${t[p] ? jam(t[p]) : '-'}</b><small>${miss ? (miss.q ? 'Diqodho' : 'Qodho') : ok ? '✓ Sudah' : t[p] && t[p] <= n ? 'Tandai' : '&nbsp;'}</small></button>`; }).join('')}</div></section>`
    : `<section class="card"><h2>Pilih lokasi</h2><p>Lokasi dipakai untuk menghitung jadwal sholat, azan, dan pergantian tema.</p><button class="main" data-a="set">Atur lokasi</button></section>`}
${blm.length ? `<section><div><h2>Sudah sholat belum?</h2><p class="mut">Waktunya sudah lewat dan belum kamu tandai</p></div>${blm.slice(0, semuaBlm ? undefined : 3).map(b => `<div class="card row tny"><div><b>${nama(b.p, day(b.d))}</b><p class="mut">${b.d === k ? 'Hari ini' : b.d === key(geser(n, -1)) ? 'Kemarin' : tgl(day(b.d)).replace(/^\S+ /, '')}</p></div><div class="chips" style="flex-wrap:nowrap;flex:none"><button data-a="sudah" data-d="${b.d}" data-v="${b.p}">Sudah</button><button data-a="lewat" data-d="${b.d}" data-v="${b.p}">Tertinggal</button></div></div>`).join('')}${blm.length > 3 ? `<div class="row"><button class="plain lht" data-a="lihatblm" aria-expanded="${semuaBlm}">${semuaBlm ? 'Ringkas' : `Lihat ${blm.length - 3} lainnya`}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button><button class="plain" data-a="semuasudah">Tandai semua sudah</button></div>` : ''}</section>` : ''}
<button class="main" data-a="catat">Catat sholat tertinggal</button>
<section><div class="row"><h2>Sisa per sholat</h2>${buka.length ? `<b class="jml">${buka.length} sholat</b>` : ''}</div><div class="five">${P.map(([p, nm]) => `<div class="tile">${nm}<span class="num">${buka.filter(m => m.p === p).length}</span><small>hari</small></div>`).join('')}</div></section>
${hari.length ? `<section><div><h2>Hari yang harus diqodho</h2><p class="mut">Ketuk nama sholat kalau sudah diqodho</p></div>${hari.map(h => { const x = buka.filter(m => m.d === h).sort((a, b) => P.findIndex(q => q[0] === a.p) - P.findIndex(q => q[0] === b.p)); const tb = x.map(m => `<button data-a="qodho" data-v="${esc(m.id)}" aria-label="${namaM(m)}, ${esc(m.r || 'tanpa alasan')}">${namaM(m)}<small>${m.r === SIBUK ? 'Aktv. lain' : m.r === OTO ? 'Otomatis' : esc(m.r) || '–'}</small></button>`).join('');
    return `<div class="kh"><div class="atas"><div><b>${tgl(day(h))}</b><p class="mut">${tglH(day(h))}</p></div><div class="kn"><button class="pn" data-a="ubahhari" data-v="${h}" aria-label="Ubah ${tgl(day(h))}">${PENSIL}</button>${x.length > 1 ? `<button class="sem" data-a="qodhohari" data-v="${h}">Qodho semua</button>` : ''}</div></div><div class="tb">${tb}</div></div>`; }).join('')}</section>` : ''}
${beres.length ? `<section><h2>Sudah diqodho</h2>${beres.map(m => `<div><b>${judulM(m)}</b><p class="mut">Diqodho ${tgl(new Date(m.q))}, ${jam(new Date(m.q))}</p></div>`).join('')}</section>` : ''}
<section><div class="row"><h2 style="margin-right:auto">Utang lama</h2>${lama ? `${sLama ? `<b class="jml">${sLama} sholat</b>` : ''}<button class="plain pensil" data-a="lama" aria-label="Ubah utang lama">${PENSIL}</button>` : '<button class="plain" data-a="lama">Isi</button>'}</div>${lama ? `<div class="bar"><i style="width:${100 * (lama - sLama) / lama}%"></i></div><p class="mut">${sLama ? 'Ketuk sholatnya setiap selesai mengqodho satu hari' : 'Alhamdulillah, utang lama sudah lunas'}</p><div class="five">${P.map(([p, nm]) => `<button class="tile" data-a="bayar" data-v="${p}" ${sisaLama(p) ? '' : 'disabled'}>${nm}<span class="num">${sisaLama(p)}</span><small>hari</small></button>`).join('')}</div>${S.old.log.length ? `<button class="plain" style="align-self:flex-start" data-a="batal">Batalkan ${NAMA[S.old.log.at(-1).p]} yang terakhir dicatat</button>` : ''}` : '<p class="mut">Untuk sholat lama yang tanggalnya sudah lupa. Isi perkiraan jumlah harinya per waktu sholat.</p>'}</section>
${lokal ? '<p class="mut">Catatan ini hanya tersimpan di perangkat ini. Buat cadangan lewat Pengaturan.</p>' : ''}</main>`;
}
function riwayat() {
  const cocok = m => filter === 'semua' || (filter === 'belum' ? !m.q : !!m.q), hari = {}, lama = {}, cek = svg('M5 12.500l4.500 4.500L19 7.500'), kosong = '<i class="no"></i>';
  S.missed.forEach(m => (hari[m.d] ||= []).push(m));
  if (filter !== 'belum') S.old.log.forEach(l => { const k = key(new Date(l.at)), o = lama[k] ||= {}; o[l.p] = (o[l.p] || 0) + 1; });
  const judul = (d, ket) => `${tgl(day(d)).replace(/ \d+$/, '')}<small>${d.slice(0, 4)}${ket ? ', ' + esc(ket) : ''}</small>`;
  const tabel = isi => `<div class="tbr"><div class="kp" aria-hidden="true"><span></span>${P.map(([, n]) => `<span>${n}</span>`).join('')}</div>${isi}</div>`;
  const a = Object.keys(hari).filter(d => hari[d].some(cocok)).sort().reverse().slice(0, 366).map(d => {
    const x = hari[d], t = judul(d);
    return `<div>${x.some(m => !m.q) ? `<button class="hr" data-a="ubahhari" data-v="${d}" aria-label="Ubah ${tgl(day(d))}">${t}</button>` : `<b class="hr">${t}</b>`}${P.map(([p, n]) => {
      const m = x.find(y => y.p === p && cocok(y));
      return m ? `<button data-a="ubah" data-v="${esc(m.id)}" aria-label="${judulM(m)}, ${m.q ? 'sudah' : 'belum'} diqodho"><i class="${m.q ? 'ok' : ''}">${m.q ? cek : ''}</i></button>` : kosong; }).join('')}</div>`;
  }).join('');
  const b = Object.keys(lama).sort().reverse().slice(0, 366).map(d => `<div><b class="hr">${judul(d, 'diqodho')}</b>${P.map(([p, n]) => lama[d][p] ? `<i class="ok" role="img" aria-label="${n} ${lama[d][p]} kali">${lama[d][p] > 1 ? lama[d][p] : cek}</i>` : kosong).join('')}</div>`).join('');
  return kepala('Riwayat') + `<main class="riw">${segmen('filter', filter, [['semua', 'Semua'], ['belum', 'Belum'], ['sudah', 'Sudah']])}${a ? tabel(a) + '<div class="lgr"><span><i></i>Belum diqodho</span><span><i class="ok"></i>Sudah diqodho</span></div>' : b ? '' : '<p class="mut">Belum ada catatan di sini.</p>'}${b ? `<h2>Utang lama yang sudah diqodho</h2>${tabel(b)}` : ''}</main>`;
}
// ---------- insight harian ----------
const SARAN = { Sakit: 'Saat sakit, sholat boleh sambil duduk atau berbaring semampunya.', Ketiduran: 'Nyalakan azan dengan suara, atau tidur lebih awal malam ini.', Pekerjaan: 'Coba sisihkan 10 menit begitu azan berbunyi.', 'Sibuk (aktivitas lain)': 'Coba sisihkan 10 menit begitu azan berbunyi.', Malas: 'Mulai dari wudhu dulu. Biasanya sisanya jadi ringan.' };
/** Semua insight yang datanya cukup: { id: [judul, isi] }. */
function insight() {
  const n = new Date(), M = S.missed, B = M.filter(m => !m.q), o = {}, sL = P.reduce((a, [p]) => a + sisaLama(p), 0), sisa = B.length + sL;
  const dan = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' dan ' + a.at(-1), hit = f => { const c = {}; M.forEach(m => { const k = f(m); if (k) c[k] = (c[k] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
  if (!M.length && !P.some(([p]) => S.old.total[p])) return o;
  if (!sisa) o.lunas = ['Semua sudah diqodho', 'Alhamdulillah, tidak ada sisa. Tinggal dijaga.'];
  if (sisa) o.target = ['Satu qodho sehari', `Sisa ${sisa} sholat. Kalau diqodho satu setiap hari, lunas ${tgl(geser(n, sisa - 1))}.`];
  const pr = hit(m => NAMA[m.p]), pt = pr.filter(x => x[1] === pr[0][1]);
  if (M.length > 4 && pt.length < 4) o.sholat = [`${dan(pt.map(x => x[0]))} paling sering tertinggal`, `${pt.length > 1 ? 'Masing-masing ' : ''}${pr[0][1]} hari. Beri perhatian lebih di ${pt.length > 1 ? 'waktu-waktu ini' : 'waktu ini'}.`];
  if (sisa > 5) o.lima = ['Qodho sehabis sholat wajib', `Tambah satu qodho tiap selesai sholat wajib. ${sisa} sholat selesai dalam ${Math.ceil(sisa / 5)} hari.`];
  const al = hit(m => m.r === OTO ? '' : m.r);
  if (al[0]?.[1] > 2) o.alasan = [`${al[0][0]} jadi alasan terbanyak`, `${al[0][1]} dari ${M.length} sholat. ${SARAN[al[0][0]] || 'Kenali polanya, lalu siapkan jalan keluarnya.'}`];
  const tua = [...B].sort((a, b) => a.d < b.d ? -1 : 1)[0];
  if (tua) o.tua = ['Mulai dari yang paling lama', `Catatan tertua yang belum diqodho: ${judulM(tua)}.`];
  const h7 = [...Array(7)].map((_, i) => S.done[key(geser(n, -1 - i))] || {}), jm = h7.reduce((a, d) => a + P.filter(([p]) => d[p]).length, 0);
  if (jm > 17) o.pekan = [`${jm} dari 35 sholat`, `Itu yang kamu tandai sudah sholat dalam 7 hari terakhir.${jm === 35 ? ' Lengkap, alhamdulillah.' : ''}`];
  const hr = hit(m => HARI[day(m.d).getDay()]);
  if (M.length > 9 && hr[0][1] > (hr[1]?.[1] || 0)) o.hari = [`${hr[0][0]} paling rawan`, `${hr[0][1]} sholat tertinggal di hari ${hr[0][0]}. Siapkan waktunya dari pagi.`];
  const q = M.filter(m => m.q).map(m => m.q).concat(S.old.log.map(l => l.at)).filter(Number), akh = q.length && Math.round((day(key(n)) - day(key(new Date(Math.max(...q))))) / 864e5);
  if (q.length && sisa) o.akhir = [akh ? `Terakhir qodho ${akh === 1 ? 'kemarin' : akh + ' hari lalu'}` : 'Hari ini sudah qodho', akh ? 'Satu sholat saja hari ini sudah mengurangi sisanya.' : `Alhamdulillah. Sisa ${sisa} sholat lagi.`];
  if (al[1]?.[1] > 2) o.alasan2 = [`${al[1][0]} juga sering terjadi`, `${al[1][1]} sholat. ${SARAN[al[1][0]] || 'Kenali polanya, lalu siapkan jalan keluarnya.'}`];
  return o;
}
/** Satu insight per hari. Yang sudah tampil baru muncul lagi setelah yang lain kebagian. */
function insightHariIni() {
  const o = insight(), id = Object.keys(o), k = key(new Date()); if (!id.length) return '';
  let c = {}; try { c = JSON.parse(localStorage.getItem('insight')) || {}; } catch { }
  if (c.k !== k || !o[c.id]) {
    const lalu = [].concat(c.lalu || []), pil = id.find(x => !lalu.includes(x)) || id.reduce((a, b) => lalu.indexOf(a) < lalu.indexOf(b) ? a : b);
    c = { k, id: pil, lalu: [...lalu.filter(x => x !== pil), pil] }; try { localStorage.setItem('insight', JSON.stringify(c)); } catch { }
  }
  return o[c.id];
}
function statistik() {
  const M = S.missed, q = M.filter(m => m.q).length, bl = key(new Date()).slice(0, 7), al = {};
  M.forEach(m => { const r = m.r || 'Tanpa alasan'; al[r] = (al[r] || 0) + 1; });
  const bars = (rows, u) => { const mx = Math.max(1, ...rows.map(r => r[1])); return rows.map(([l, v]) => `<div><div class="row"><span>${esc(l)}</span><b>${v} ${u}</b></div><div class="bar"><i style="width:${100 * v / mx}%"></i></div></div>`).join(''); };
  const lama = P.reduce((a, [p]) => a + (S.old.total[p] || 0), 0), sL = P.reduce((a, [p]) => a + sisaLama(p), 0);
  const ins = insightHariIni();
  return kepala('Statistik') + `<main class="stt">${ins ? `<section class="wawas"><p>Insight hari ini</p><h2>${esc(ins[0])}</h2><p>${esc(ins[1])}</p></section>` : ''}${M.length ? `<section class="card"><p class="mut">Progres qodho</p><div class="num" style="font-size:40px;font-weight:700;color:var(--acc);line-height:1.1">${q} dari ${M.length}</div><p>sholat tercatat sudah diqodho</p><div class="bar"><i style="width:${100 * q / M.length}%"></i></div><p class="mut">Tertinggal bulan ini: ${M.filter(m => m.d.startsWith(bl)).length} sholat</p></section><section class="card"><h2>Paling sering tertinggal</h2>${bars(P.map(([p, n]) => [n, M.filter(m => m.p === p).length]).sort((a, b) => b[1] - a[1]), 'hari')}</section><section class="card"><h2>Alasan tertinggal</h2>${bars(Object.entries(al).sort((a, b) => b[1] - a[1]).slice(0, 8), 'sholat')}</section>` : '<p>Statistik muncul setelah ada sholat tertinggal yang kamu catat.</p>'}${lama ? `<section class="card"><h2>Utang lama per sholat</h2>${P.filter(([p]) => S.old.total[p]).map(([p, n]) => { const T = S.old.total[p], s = sisaLama(p); return `<div><div class="row"><span>${n}</span><b>sisa ${s} dari ${T} hari</b></div><div class="bar"><i style="width:${100 * (T - s) / T}%"></i></div></div>`; }).join('')}</section>` : ''}</main>`;
}
let bln = null, pilih = null;
function vAgenda() {
  const n = new Date(); bln ||= new Date(n.getFullYear(), n.getMonth(), 1); pilih ||= key(n);
  const kosongDepan = bln.getDay(), jml = new Date(bln.getFullYear(), bln.getMonth() + 1, 0).getDate(), pd = day(pilih), ag = agendaPada(pd), ls = S.missed.filter(m => m.d === pilih && !m.q);
  const h1 = hijri(bln), h2 = hijri(new Date(bln.getFullYear(), bln.getMonth(), jml)), hs = h1 && h2 ? (h1.m === h2.m ? BH[h1.m] : BH[h1.m] + ' dan ' + BH[h2.m]) + ' ' + h2.y + ' H' : '';
  const sel = [...Array(jml)].map((_, i) => { const d = new Date(bln.getFullYear(), bln.getMonth(), i + 1), k = key(d), a = agendaPada(d).filter(x => !x.rutin), h = hijri(d), q = S.missed.some(m => m.d === k && !m.q);
    return `<button data-a="hari" data-v="${k}" class="${a.length ? 'ada' : ''}${q ? ' utang' : ''}" ${k === key(n) ? 'aria-current="date"' : ''} aria-pressed="${k === pilih}" aria-label="${tgl(d)}${a.length ? ', ' + esc(a.map(x => x.t).join(', ')) : ''}${q ? ', ada qodho' : ''}">${i + 1}<small>${h?.d ?? ''}</small></button>`; }).join('');
  const dekat = []; for (let i = 1; i < 400 && dekat.length < 6; i++) { const d = geser(n, i), k = key(d), a = agendaPada(d).filter(x => x.besar && x.t !== 'Hari Tasyrik' || x.id || x.bidh && hijri(d).d === 13); a.forEach(x => dekat.push({ ...x, d, k, i })); }
  return kepala('Agenda') + `<main><section><div class="row"><div><h2>${BULAN[bln.getMonth()]} ${bln.getFullYear()}</h2><p class="mut">${hs}</p></div><div class="chips" style="flex-wrap:nowrap"><button data-a="bulan" data-v="-1" aria-label="Bulan sebelumnya">${svg('M15 5l-7 7 7 7')}</button><button data-a="bulan" data-v="1" aria-label="Bulan berikutnya">${svg('M9 5l7 7-7 7')}</button></div></div>
<div class="kal">${['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(x => `<span>${x}</span>`).join('')}${'<i></i>'.repeat(kosongDepan)}${sel}</div><p class="mut kunci"><span class="k1"></span>Agenda<span class="k2"></span>Ada yang harus diqodho</p></section>
<section class="card" style="padding:16px"><div><h2>${tgl(pd)}</h2><p class="mut">${tglH(pd)}</p></div>${ag.map(a => a.id ? `<div class="row"><b>${esc(a.t)}</b><button data-a="hapusagenda" data-v="${esc(a.id)}">Hapus</button></div>` : `<p>${a.t}</p>`).join('')}${ls.length ? `<p>Harus diqodho: <b>${ls.map(namaM).join(', ')}</b></p>` : ''}${!ag.length && !ls.length ? '<p class="mut">Tidak ada agenda</p>' : ''}<div class="chips" style="justify-content:flex-start"><button data-a="tambahagenda">Tambah agenda</button>${pd <= n ? '<button data-a="catathari">Catat sholat tertinggal</button>' : ''}</div></section>
<section><h2>Berikutnya</h2>${dekat.slice(0, 6).map(x => `<button class="baris" data-a="lihat" data-v="${x.k}"><span><b>${esc(x.t)}</b><small>${tgl(x.d)}, ${tglH(x.d)}</small></span><span>${x.i === 1 ? 'Besok' : x.i + ' hari lagi'}</span></button>`).join('')}<p class="mut">Awal Ramadan, Syawal, dan Dzulhijjah menunggu sidang isbat. Kalau berbeda, geser tanggal Hijriah di Pengaturan.</p></section></main>`;
}
// ---------- lainnya: Al-Qur'an, wirid, niat ----------
let sub = '', cariQ = '', hasilQ = null;
const naik = (t, k = '') => `<main style="padding-bottom:0;flex:none"><div class="row"><button class="kembali" data-a="ke" data-v="${k}" aria-label="Kembali">${svg('M15 5l-7 7 7 7')}</button><h1 style="flex:1;font-size:26px">${t}</h1></div></main>`;
const WIRID = [['Fatihah', 6, 9], ['Qosidah Burdah', 10, 89], ['Surah Yasin', 90, 102], ["Surah Al-Waqi'ah", 103, 110], ['Surah Al-Mulk', 111, 116], ['Surah Al-Kahfi', 117, 138], ['Wirdul Lathif', 139, 153], ['Ratib Al-Haddad', 154, 167], ['Ratib Al-Atthas', 168, 180], ['Wirdus Sakran', 181, 186], ['Hizbun Nashr', 187, 193], ['Hizbul Bahr', 194, 204], ['Doa Selamat dan Doa Adzhim', 205, 208]];
const DIBETULKAN = 'Kata bergaris titik sudah dibetulkan dari cetakan aslinya. Latin dan arti disusun untuk aplikasi ini.';
const DOA = {
  ilmu: { t: 'Doa mohon ditambah ilmu', k: 'Dibaca setiap selesai sholat',
    pengantar: "<p>Diriwayatkan oleh Imam Abu 'Ali At-Turmudzi, sebuah doa yang didapat dari Nabi Muhammad SAW. Beliau bersabda:</p><p class=\"qr\" lang=\"ar\" style=\"font-size:24px;line-height:2;text-align:center\">مَنْ قَرَأَهُ عَقِبَ كُلِّ صَلَاةٍ صَارَ عَالِمًا الْبَتَّةَ</p><p>\"Barangsiapa yang membacanya tiap-tiap selesai sembahyang, niscaya dia menjadi orang 'alim yang tidak diragukan.\"</p>",
    ar: 'رَبِّ زِدْنِي عِلْمًا وَوَسِّعْ لِي فِي رِزْقِي وَبَارِكْ لِي فِيمَا رَزَقْتَنِي وَاجْعَلْنِي مَحْبُوبًا فِي قُلُوبِ عِبَادِكَ وَعَزِيزًا فِي عُيُونِهِمْ وَاجْعَلْنِي وَجِيهًا فِي الدُّنْيَا وَالْآخِرَةِ وَمِنَ الْمُقَرَّبِينَ يَا كَثِيرَ النَّوَالِ يَا حَسَنَ الْفِعَالِ يَا قَائِمًا بِلَا زَوَالٍ يَا مُبْدِئًا بِلَا مِثَالٍ فَلَكَ الْحَمْدُ وَالْمِنَّةُ وَالشَّرَفُ عَلَى كُلِّ حَالٍ',
    l: "Rabbi zidnii 'ilmaa, wa wassi' lii fii rizqii, wa baarik lii fiimaa razaqtanii, waj'alnii mahbuuban fii quluubi 'ibaadik, wa 'aziizan fii 'uyuunihim, waj'alnii wajiihan fid dun-yaa wal aakhirati wa minal muqarrabiin. Yaa katsiiran nawaal, yaa hasanal fi'aal, yaa qaa-iman bilaa zawaal, yaa mubdi-an bilaa mitsaal, falakal hamdu wal minnatu wasy syarafu 'alaa kulli haal.",
    i: 'Ya Tuhanku, tambahkanlah ilmu kepadaku, lapangkanlah rezekiku, dan berkahilah apa yang Engkau rezekikan kepadaku. Jadikanlah aku dicintai di hati hamba-hamba-Mu dan mulia di mata mereka. Jadikanlah aku terpandang di dunia dan akhirat serta termasuk orang yang didekatkan kepada-Mu. Wahai Yang banyak pemberian-Nya, wahai Yang baik perbuatan-Nya, wahai Yang berdiri tanpa akhir, wahai Yang mencipta tanpa contoh, bagi-Mu segala puji, karunia, dan kemuliaan dalam setiap keadaan.',
    s: "Riwayat Abu 'Ali At-Turmudzi, sebagaimana tertulis di lembar doa aslinya" },
  quran: { t: "Doa akan membaca Al-Qur'an", k: "Dibaca sebelum mulai membaca Al-Qur'an", pengantar: '',
    ar: 'اللَّهُمَّ عَظِّمْ رَغْبَتِي فِي الْقُرْآنِ وَاجْعَلْهُ نُورًا لِبَصَرِي وَشِفَاءً لِصَدْرِي وَذَهَابًا لِهَمِّي وَحَزَنِي. اللَّهُمَّ زَيِّنْ بِهِ لِسَانِي وَجَمِّلْ بِهِ وَجْهِي وَقَوِّ بِهِ جَسَدِي وَثَقِّلْ بِهِ مِيزَانِي وَارْزُقْنِي حَقَّ تِلَاوَتِهِ وَقَوِّنِي عَلَى طَاعَتِكَ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ وَاحْشُرْنِي مَعَ النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ وَآلِهِ الْأَخْيَارِ',
    l: "Allaahumma 'azhzhim raghbatii fil qur-aan, waj'alhu nuuran li basharii, wa syifaa-an li shadrii, wa dzahaaban li hammii wa hazanii. Allaahumma zayyin bihii lisaanii, wa jammil bihii wajhii, wa qawwi bihii jasadii, wa tsaqqil bihii miizaanii, warzuqnii haqqa tilaawatih, wa qawwinii 'alaa thaa'atika aanaa-al laili wa athraafan nahaar, wahsyurnii ma'an nabiyyi shallallaahu 'alaihi wa sallama wa aalihil akhyaar.",
    i: "Ya Allah, besarkanlah kecintaanku kepada Al-Qur'an. Jadikanlah ia cahaya bagi penglihatanku, penyembuh bagi dadaku, serta penghilang kesusahan dan kesedihanku. Ya Allah, hiasilah lisanku dengannya, indahkanlah wajahku dengannya, kuatkanlah tubuhku dengannya, dan beratkanlah timbangan amalku dengannya. Karuniakanlah kepadaku bacaan yang sebenar-benarnya, kuatkanlah aku untuk taat kepada-Mu di waktu malam dan di penghujung siang, dan kumpulkanlah aku bersama Nabi SAW dan keluarganya yang terpilih.", s: '' },
  // Dari Wirid Harian, diketik ulang. {kata} = dibetulkan dari cetakan aslinya, tampil bergaris titik halus; * = tanda henti.
  salamah: { t: 'Doa Salamah', k: 'Doa selamat, dari Wirid Harian', s: DIBETULKAN,
    ar: 'اَللّٰهُمَّ اغْفِرْ لَنَا ذُنُوْبَنَا وَلِوَالِدِيْنَا رَبِّ ارْحَمْهُمَا كَمَا {رَبَّيَانَا} {صَغِيْرًا} * اَللّٰهُمَّ اِنَّا {نَعُوْذُ} بِكَ مِنْ جَهْدِ الْبَلَاءِ وَدَرْكِ الشَّقَاءِ وَسُوْءِ الْقَضَاءِ وَشَمَاتَةِ الْأَعْدَاءِ * اَللّٰهُمَّ إِنَّا {نَعُوْذُ} بِكَ مِنَ الْهَمِّ وَالْحَزَنِ وَ{نَعُوْذُ} بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ وَنَعُوْذُ بِكَ مِنَ الْجُبْنِ وَالْبُخْلِ وَالْفَشَلِ وَ{نَعُوْذُ} بِكَ مِنْ غَلَبَةِ الدَّيْنِ وَقَهْرِ الرِّجَالِ * اَللّٰهُمَّ إِنَّا نَسْئَلُكَ فِعْلَ الْخَيْرَاتِ * وَتَرْكَ الْمُنْكَرَاتِ * وَحُبَّ الْمَسَاكِيْنِ * وَأَنْ تَغْفِرَ لَنَا وَتَرْحَمَنَا * وَإِذَا أَرَدْتَ فِتْنَةً فِى قَوْمٍ فَتَوَفَّنَا غَيْرَ مَفْتُوْنٍ * وَنَسْئَلُكَ حُبَّكَ وَحُبَّ مَنْ يُحِبُّكَ * وَحُبَّ عَمَلٍ يُقَرِّبُ إِلٰى حُبِّكَ * اَللّٰهُمَّ يَا جَامِعَ النَّاسِ لِيَوْمٍ لَا رَيْبَ فِيْهِ * إِنَّ اللّٰهَ لَا يُخْلِفُ الْمِيْعَادَ * إِجْمَعْ بَيْنَنَا وَبَيْنَ حَبِيْبِنَا سَيِّدِنَا مُحَمَّدٍ ﷺ يَقَظَةً وَمَنَامًا فِى الدُّنْيَا وَالْأُخْرٰى * وَارْزُقْنَا كَمَالَ الْمُتَابَعَةِ لَهُ {ظَاهِرًا} وَبَاطِنًا يَا أَرْحَمَ الرَّاحِمِيْنَ * اَللّٰهُمَّ بَارِكْ لَنَا فِى اَوْلَادِنَا وَذُرِّيَّاتِنَا وَلَا تَضُرَّهُمْ وَوَفِّقْهُمْ لِطَاعَتِكَ وَارْزُقْنَا بِرَّهُمْ * رَبَّنَا هَبْ لَنَا مِنْ اَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِيْنَ إِمَامًا * اَللّٰهُمَّ إِنَّا نَسْئَلُكَ حُسْنَ الْخَاتِمَةِ * لَا {تَجْعَلْنَا} بِسُوْءِ الْخَاتِمَةِ * اَللّٰهُمَّ يَسِّرْ لَنَا زِيَارَةَ مَكَّةَ وَالْمَدِيْنَةِ بِبَرَكَةِ سَيِّدِنَا مُحَمَّدٍ {ﷺ} * اَللّٰهُمَّ صَلِّ وَسَلِّمْ عَلٰى سَيِّدِنَا مُحَمَّدٍ صَلَاةً تَرْزُقُنَا مِنْ أَهْلِ التَّوْفِيْقِ * وَتُبَلِّغُنَا حُضُوْرَ بَيْتِ الْعَتِيْقِ وَزِيَارَةَ قَبْرِهٖ وَأَبِى بَكْرِنِ الصِّدِّيْقِ * وَعَلٰى اٰلِهٖ وَصَحْبِهٖ وَبَارِكْ وَسَلِّمْ * اَللّٰهُمَّ رَبَّ الْحِلِّ وَالْحَرَامِ وَرَبَّ الْمَشْعَرِ الْحَرَامِ * وَرَبَّ الْبَيْتِ الْحَرَامِ وَرَبَّ الرُّكْنِ وَالْمَقَامِ * أَبْلِغْ لِرُوْحِ سَيِّدِنَا وَمَوْلَانَا مُحَمَّدٍ ﷺ مِنَّا السَّلَامَ * اَللّٰهُمَّ انْفَعْنَا بِمَا عَلَّمْتَنَا وَعَلِّمْنَا مَا يَنْفَعُنَا وَزِدْنَا عِلْمًا * اَلْحَمْدُ لِلّٰهِ عَلٰى كُلِّ حَالٍ وَنَعُوْذُ بِاللّٰهِ مِنْ حَالِ أَهْلِ النَّارِ',
    l: "Allaahummaghfir lanaa dzunuubanaa wa liwaalidiinaa, rabbirhamhumaa kamaa rabbayaanaa shaghiiraa. Allaahumma innaa na'uudzu bika min jahdil balaa-i, wa darkisy syaqaa-i, wa suu-il qadhaa-i, wa syamaatatil a'daa'. Allaahumma innaa na'uudzu bika minal hammi wal hazan, wa na'uudzu bika minal 'ajzi wal kasal, wa na'uudzu bika minal jubni wal bukhli wal fasyal, wa na'uudzu bika min ghalabatid daini wa qahrir rijaal. Allaahumma innaa nas-aluka fi'lal khairaat, wa tarkal munkaraat, wa hubbal masaakiin, wa an taghfira lanaa wa tarhamanaa, wa idzaa aradta fitnatan fii qaumin fa tawaffanaa ghaira maftuun, wa nas-aluka hubbaka wa hubba man yuhibbuk, wa hubba 'amalin yuqarribu ilaa hubbik. Allaahumma yaa jaami'an naasi li yaumil laa raiba fiih, innallaaha laa yukhliful mii'aad, ijma' bainanaa wa baina habiibinaa sayyidinaa Muhammadin shallallaahu 'alaihi wa sallama yaqazhatan wa manaaman fid dun-yaa wal ukhraa, warzuqnaa kamaalal mutaaba'ati lahuu zhaahiran wa baathinan yaa arhamar raahimiin. Allaahumma baarik lanaa fii aulaadinaa wa dzurriyyaatinaa wa laa tadhurrahum, wa waffiqhum li thaa'atik, warzuqnaa birrahum. Rabbanaa hab lanaa min azwaajinaa wa dzurriyyaatinaa qurrata a'yun, waj'alnaa lil muttaqiina imaamaa. Allaahumma innaa nas-aluka husnal khaatimah, laa taj'alnaa bi suu-il khaatimah. Allaahumma yassir lanaa ziyaarata makkata wal madiinati bi barakati sayyidinaa Muhammadin shallallaahu 'alaihi wa sallama. Allaahumma shalli wa sallim 'alaa sayyidinaa Muhammadin shalaatan tarzuqunaa min ahlit taufiiq, wa tuballighunaa hudhuura baitil 'atiiqi wa ziyaarata qabrihii wa abii bakrinish shiddiiq, wa 'alaa aalihii wa shahbihii wa baarik wa sallim. Allaahumma rabbal hilli wal haraam, wa rabbal masy'aril haraam, wa rabbal baitil haraam, wa rabbar rukni wal maqaam, abligh li ruuhi sayyidinaa wa maulaanaa Muhammadin shallallaahu 'alaihi wa sallama minnas salaam. Allaahummanfa'naa bimaa 'allamtanaa, wa 'allimnaa maa yanfa'unaa, wa zidnaa 'ilmaa. Alhamdu lillaahi 'alaa kulli haal, wa na'uudzu billaahi min haali ahlin naar.",
    i: "Ya Allah, ampunilah dosa-dosa kami dan orang tua kami. Ya Tuhanku, sayangilah keduanya sebagaimana mereka mendidik kami di waktu kecil. Ya Allah, kami berlindung kepada-Mu dari beratnya cobaan, dari ditimpa kesengsaraan, dari buruknya ketetapan, dan dari kegembiraan musuh atas musibah kami. Ya Allah, kami berlindung kepada-Mu dari kegelisahan dan kesedihan, dari kelemahan dan kemalasan, dari sifat pengecut, kikir, dan gentar, serta dari lilitan utang dan penindasan orang. Ya Allah, kami memohon kepada-Mu agar dapat berbuat kebaikan, meninggalkan kemungkaran, dan mencintai orang-orang miskin, serta agar Engkau mengampuni dan merahmati kami. Apabila Engkau menghendaki fitnah pada suatu kaum, wafatkanlah kami dalam keadaan tidak terkena fitnah. Kami memohon cinta-Mu, cinta orang yang mencintai-Mu, dan cinta kepada amal yang mendekatkan kepada cinta-Mu. Ya Allah, wahai Yang mengumpulkan manusia pada hari yang tidak ada keraguan padanya, sungguh Allah tidak mengingkari janji. Kumpulkanlah kami dengan kekasih kami, junjungan kami Nabi Muhammad SAW, dalam keadaan terjaga maupun mimpi, di dunia dan akhirat. Karuniakanlah kepada kami kesempurnaan dalam mengikuti beliau, lahir dan batin, wahai Yang Maha Penyayang di antara para penyayang. Ya Allah, berkahilah anak-anak dan keturunan kami, janganlah Engkau timpakan mudarat kepada mereka, berilah mereka taufik untuk taat kepada-Mu, dan karuniakanlah kepada kami bakti mereka. Ya Tuhan kami, anugerahkanlah kepada kami pasangan dan keturunan sebagai penyejuk mata, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa. Ya Allah, kami memohon husnul khatimah; janganlah Engkau jadikan kami berakhir dengan suul khatimah. Ya Allah, mudahkanlah kami berziarah ke Makkah dan Madinah dengan berkah junjungan kami Nabi Muhammad SAW. Ya Allah, limpahkanlah shalawat dan salam kepada junjungan kami Nabi Muhammad, shalawat yang menjadikan kami termasuk orang yang mendapat taufik serta menyampaikan kami ke Baitul 'Atiq dan ke ziarah makam beliau dan Abu Bakar Ash-Shiddiq, juga kepada keluarga dan sahabat beliau, dan limpahkanlah keberkahan dan salam. Ya Allah, Tuhan tanah halal dan tanah haram, Tuhan Masy'aril Haram, Tuhan Baitul Haram, Tuhan Rukun dan Maqam, sampaikanlah salam dari kami kepada ruh junjungan kami Nabi Muhammad SAW. Ya Allah, jadikanlah ilmu yang Engkau ajarkan bermanfaat bagi kami, ajarkanlah kepada kami yang bermanfaat, dan tambahkanlah ilmu kepada kami. Segala puji bagi Allah dalam setiap keadaan, dan kami berlindung kepada Allah dari keadaan penghuni neraka." },
  sehat: { t: 'Doa mohon kesehatan dan istiqomah', k: 'Dari Wirid Harian', s: DIBETULKAN,
    ar: '﷽اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ * اَللّٰهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلٰى سَيِّدِ الثَّقَلَيْنِ * وَعَلٰى اٰلِهٖ وَصَحْبِهٖ إِلٰى يَوْمِ الدِّيْنِ * سَأَلْنٰكَ يَا رَبِّ صِحَّةَ الْقَلْبِ وَالْجَسَدِ * وَعَافِيَةَ الْأَبْدَانِ فِى الْأَهْلِ وَالْوَلَدِ * وَطُوْلَ حَيَاةٍ مَعَ كَمَالِ اسْتِقَامَةٍ وَحِفْظًا مِنَ الْهَمِّ وَالْكِبْرِ وَالرِّيَاءِ وَالْعُجْبِ وَالسُّمْعَةِ وَحُبِّ الشُّهْرَةِ وَحُبِّ التَّصَدُّرِ فِى الْمَجَالِسِ وَالْمَحَافِلِ وَالْحَسَدِ وَرِزْقًا وَاسِعًا حَلَالًا غَيْرَ قَاصِرٍ يَكُوْنُ لَنَا عَوْنًا عَلٰى مَنْهَجِ الرَّشَادِ * وَحُسْنَ {اٰدَابٍ} فِى الْأَخْلَاقِ جَمِيْعِهَا * بِفَضْلِكَ اللّٰهُمَّ يَا بَرُّ وَيَا {صَمَدُ} ({بِجَاهِ} النَّبِيِّ الْمُصْطَفٰى ٣×) خَيْرِ الْوَرٰى وَبِفَضْلِ مَنْ صَامَ وَمَنْ حَجَّ وَمَنْ سَجَدَ * اَللّٰهُمَّ أَعِزَّ الْإِسْلَامَ وَالْمُسْلِمِيْنَ وَأَلِّفْ بَيْنَ قُلُوْبِهِمْ * اَللّٰهُمَّ أَهْلِكِ الْكَفَرَةَ وَالْمُبْتَدِعَةَ وَالْمُشْرِكِيْنَ وَالظَّالِمِيْنَ وَدَمِّرْ اَعْدَاءَ الدِّيْنِ * اَللّٰهُمَّ شَتِّتْ شَمْلَهُمْ اَللّٰهُمَّ فَرِّقْ جَمْعَهُمْ اَللّٰهُمَّ أَقْلِلْ عَدَدَهُمْ اَللّٰهُمَّ {فُلَّ} حَدَّهُمْ اَللّٰهُمَّ مَزِّقْهُمْ كُلَّ مُمَزَّقٍ اَللّٰهُمَّ خُذْهُمْ اَخْذَ عَزِيْزٍ مُقْتَدِرٍ * رَبِّ لَا تَذَرْ عَلَى الْأَرْضِ مِنَ الْكٰفِرِيْنَ دَيَّارًا إِنَّكَ إِنْ تَذَرْهُمْ يُضِلُّوْا عِبَادَكَ وَلَا يَلِدُوْا إِلَّا فَاجِرًا {كَفَّارًا} * رَبِّ اغْفِرْ لِيْ {وَلِوَالِدَيَّ} وَلِمَنْ دَخَلَ بَيْتِيَ مُؤْمِنًا وَلِلْمُؤْمِنِيْنَ وَالْمُؤْمِنٰتِ وَلَا تَزِدِ الظَّالِمِيْنَ إِلَّا {تَبَارًا}',
    l: "Bismillaahir rahmaanir rahiim. Alhamdu lillaahi rabbil 'aalamiin. Allaahumma shalli wa sallim wa baarik 'alaa sayyidits tsaqalain, wa 'alaa aalihii wa shahbihii ilaa yaumid diin. Sa-alnaaka yaa rabbi shihhatal qalbi wal jasad, wa 'aafiyatal abdaani fil ahli wal walad, wa thuula hayaatin ma'a kamaalistiqaamah, wa hifzhan minal hammi wal kibri war riyaa-i wal 'ujbi was sum'ati wa hubbisy syuhrati wa hubbit tashadduri fil majaalisi wal mahaafili wal hasad, wa rizqan waasi'an halaalan ghaira qaashirin yakuunu lanaa 'aunan 'alaa manhajir rasyaad, wa husna aadaabin fil akhlaaqi jamii'ihaa, bi fadhlikallaahumma yaa barru wa yaa shamad. (Bi jaahin nabiyyil mushthafaa, 3x) khairil waraa, wa bi fadhli man shaama wa man hajja wa man sajad. Allaahumma a'izzal islaama wal muslimiin, wa allif baina quluubihim. Allaahumma ahlikil kafarata wal mubtadi'ata wal musyrikiina wazh zhaalimiin, wa dammir a'daa-ad diin. Allaahumma syattit syamlahum, Allaahumma farriq jam'ahum, Allaahumma aqlil 'adadahum, Allaahumma fulla haddahum, Allaahumma mazziqhum kulla mumazzaq, Allaahumma khudzhum akhdza 'aziizin muqtadir. Rabbi laa tadzar 'alal ardhi minal kaafiriina dayyaaraa, innaka in tadzarhum yudhilluu 'ibaadaka wa laa yaliduu illaa faajiran kaffaaraa. Rabbighfir lii wa liwaalidayya wa liman dakhala baitiya mu'minan wa lil mu'miniina wal mu'minaat, wa laa tazidizh zhaalimiina illaa tabaaraa.",
    i: "Dengan nama Allah Yang Maha Pengasih, Maha Penyayang. Segala puji bagi Allah, Tuhan seluruh alam. Ya Allah, limpahkanlah shalawat, salam, dan keberkahan kepada junjungan jin dan manusia, serta kepada keluarga dan sahabatnya sampai hari pembalasan. Kami memohon kepada-Mu, ya Tuhanku, kesehatan hati dan jasad, keselamatan badan bagi keluarga dan anak, serta umur panjang dengan istiqomah yang sempurna. Jagalah kami dari kegelisahan, sombong, riya, ujub, sum'ah, cinta ketenaran, cinta kedudukan di majelis dan perkumpulan, serta dengki. Karuniakanlah rezeki yang luas, halal, dan tidak kurang, yang menjadi penolong kami di jalan yang lurus, serta adab yang baik dalam seluruh akhlak, dengan karunia-Mu ya Allah, wahai Yang Maha Melimpahkan Kebaikan, wahai Tempat Bergantung. Dengan kemuliaan Nabi pilihan (3x), sebaik-baik makhluk, dan dengan keutamaan orang yang berpuasa, berhaji, dan bersujud. Ya Allah, muliakanlah Islam dan kaum muslimin, dan satukanlah hati mereka. Ya Allah, binasakanlah orang-orang kafir, ahli bid'ah, musyrik, dan zalim, dan hancurkanlah musuh-musuh agama. Ya Allah, cerai-beraikanlah persatuan mereka, pecahkanlah kumpulan mereka, sedikitkanlah jumlah mereka, tumpulkanlah kekuatan mereka, hancurkanlah mereka sehancur-hancurnya, dan timpakanlah kepada mereka azab dari Yang Mahaperkasa lagi Mahakuasa. Ya Tuhanku, janganlah Engkau biarkan seorang pun di antara orang-orang kafir itu tinggal di bumi. Sungguh, jika Engkau biarkan, mereka akan menyesatkan hamba-hamba-Mu dan hanya akan melahirkan anak-anak yang jahat dan sangat kafir. Ya Tuhanku, ampunilah aku, kedua orang tuaku, siapa pun yang masuk ke rumahku dengan beriman, serta semua orang beriman laki-laki dan perempuan. Dan janganlah Engkau tambahkan bagi orang-orang zalim itu selain kehancuran." }
};
const baris = (a, v, j, k, kanan = '') => `<button class="baris" data-a="${a}" data-v="${v}"><span><b>${j}</b><small>${k}</small></span>${kanan ? `<span>${kanan}</span>` : ''}</button>`;
// Halaman 209 dan 210 (doa) dipindah ke Doa pilihan, jadi nomor sesudahnya digeser dua.
const hw = n => (n > 208 && (n += 2), N) ? `https://wirid.local/${n}.jpg` : `${W ? '' : 'https://naufaldrumeo-sketch.github.io/qodho-sholat/'}wirid/${n}.webp`;
// Sesudah dibuka sekali, semua halaman disimpan supaya bisa dibaca tanpa internet.
const hwBerkas = f => (N || W ? '' : 'https://naufaldrumeo-sketch.github.io/qodho-sholat/') + 'buku/' + f;
window.BK = { hw, ke: v => bukaSub(v), berkas: hwBerkas, WIRID, save, get S() { return S; } };
async function simpanWirid() {
  if (N) return N.ambilWirid();
  if (!W || !TERPASANG || !navigator.serviceWorker?.controller) return;
  try { for (let i = 1; i <= 210; i++) await fetch(hw(i)); } catch { lainnya.w = 0; }
}
const GI = {"quran": "<path d=\"M31 17.500C24 12.500 15 11.500 6 13.500v26.500c9-2 18-1 25 4zM33 17.500c7-5 16-6 25-4v26.500c-9-2-18-1-25 4z\" fill=\"var(--acc)\" stroke=\"var(--acc)\" stroke-width=\"1.500\" stroke-linejoin=\"round\"/><path d=\"M12 21.500c4.500-.6 9-.1 13 1.700M12 28c4.500-.6 9-.1 13 1.700M52 21.500c-4.500-.6-9-.1-13 1.700M52 28c-4.500-.6-9-.1-13 1.700\" fill=\"none\" stroke=\"var(--card)\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M13 57.500L32 47.500l19 10\" fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"4.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "wirid": "<circle cx=\"25.50\" cy=\"40.88\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"19.79\" cy=\"37.67\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"15.55\" cy=\"32.75\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"13.29\" cy=\"26.71\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"13.29\" cy=\"20.29\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"15.55\" cy=\"14.25\" r=\"3.5\" fill=\"var(--acc)\"/><circle cx=\"19.79\" cy=\"9.33\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"25.50\" cy=\"6.12\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"32.00\" cy=\"5.00\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"38.50\" cy=\"6.12\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"44.21\" cy=\"9.33\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"48.45\" cy=\"14.25\" r=\"3.5\" fill=\"var(--acc)\"/><circle cx=\"50.71\" cy=\"20.29\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"50.71\" cy=\"26.71\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"48.45\" cy=\"32.75\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"44.21\" cy=\"37.67\" r=\"2.75\" fill=\"var(--acc)\"/><circle cx=\"38.50\" cy=\"40.88\" r=\"2.75\" fill=\"var(--acc)\"/><rect x=\"29.300\" y=\"39\" width=\"5.400\" height=\"8\" rx=\"2.700\" fill=\"var(--acc)\"/><path d=\"M29 49h6l2.600 11.500c-3.600 1.300-7.600 1.300-11.200 0z\" fill=\"var(--acc)\"/>", "doa": "<g transform=\"rotate(-9 32 60)\"><path d=\"M28.6 40V22\" fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"4.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M23.5 40V14.5\" fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"4.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M18.4 40V11.5\" fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"4.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M13.3 40V15.5\" fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"4.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M10.950 36h20v9c0 7-4.500 12-10 12s-10-5-10-12z\" fill=\"var(--acc)\"/><path d=\"M13.200 47L5.800 34.500\" fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><\/g><g transform=\"matrix(-1 0 0 1 64 0) rotate(-9 32 60)\"><path d=\"M28.6 40V22\" fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"4.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M23.5 40V14.5\" fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"4.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M18.4 40V11.5\" fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"4.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M13.3 40V15.5\" fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"4.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M10.950 36h20v9c0 7-4.500 12-10 12s-10-5-10-12z\" fill=\"var(--acc)\"/><path d=\"M13.200 47L5.800 34.500\" fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><\/g>", "niat": "<path d=\"M14 9h36v46H14z\" fill=\"var(--acc)\"/><path d=\"M17 4.500V8M24.500 4.500V8M32 4.500V8M39.500 4.500V8M47 4.500V8M17 56v3.500M24.500 56v3.500M32 56v3.500M39.500 56v3.500M47 56v3.500\" fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20.500 49V30.500c0-7 7.500-8.500 11.500-15.500 4 7 11.500 8.500 11.500 15.500V49z\" fill=\"var(--card)\"/><path d=\"M32 24v5\" stroke=\"var(--acc)\" stroke-width=\"1.800\"/><path d=\"M32 28c2.600 2.600 4 4.700 4 7a4 4 0 01-8 0c0-2.300 1.400-4.400 4-7z\" fill=\"var(--acc)\"/>", "atur": "<path fill-rule=\"evenodd\" fill=\"var(--acc)\" stroke=\"var(--acc)\" stroke-width=\"3\" stroke-linejoin=\"round\" d=\"M50.35 27.08L57.19 28.01L57.19 35.99L50.35 36.92L48.45 41.50L52.63 46.99L46.99 52.63L41.50 48.45L36.92 50.35L35.99 57.19L28.01 57.19L27.08 50.35L22.50 48.45L17.01 52.63L11.37 46.99L15.55 41.50L13.65 36.92L6.81 35.99L6.81 28.01L13.65 27.08L15.55 22.50L11.37 17.01L17.01 11.37L22.50 15.55L27.08 13.65L28.01 6.81L35.99 6.81L36.92 13.65L41.50 15.55L46.99 11.37L52.63 17.01L48.45 22.50ZM41 32a9 9 0 10-18 0 9 9 0 0018 0z\"/>", "baru": "<circle cx=\"32\" cy=\"32\" r=\"25\" fill=\"var(--acc)\"/><path d=\"M32 18.500v25M21.500 33.500L32 44l10.500-10.500\" fill=\"none\" stroke=\"var(--card)\" stroke-width=\"4.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "ingat": "<path d=\"M32 9c10 0 16 7.500 16 17 0 10 1.500 14.500 5.500 19h-43c4-4.500 5.500-9 5.500-19 0-9.500 6-17 16-17z\" fill=\"var(--acc)\" stroke=\"var(--acc)\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"32\" cy=\"8\" r=\"3.600\" fill=\"var(--acc)\"/><path d=\"M24.500 50h15a7.500 7.500 0 01-15 0z\" fill=\"var(--acc)\"/>", "pasang": "<rect x=\"15\" y=\"5\" width=\"34\" height=\"54\" rx=\"6.500\" fill=\"var(--acc)\"/><path d=\"M32 19v20M23 31l9 9 9-9M28 50.500h8\" fill=\"none\" stroke=\"var(--card)\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"};
function lainnya() {
  const [h, x] = sub.split(':');
  if (h === 'niat') return naik('Niat qodho') + `<main>${P.map(([p, n]) => `<section class="card" style="padding:16px"><h2>${n}</h2>${niat(p)}</section>`).join('')}</main>`;
  if (h === 'doa') {
    if (!x) return naik('Doa pilihan', asalDoa) + `<main><section style="gap:0">${Object.keys(DOA).map(k => baris('ke', 'doa:' + k, DOA[k].t, DOA[k].k)).join('')}</section></main>`;
    const d = DOA[x]; return naik(d.t, 'doa') + `<main class="doa">${d.pengantar ? `<section>${ejaan(d.pengantar)}</section>` : ''}<div class="bingkai"><p class="qr" lang="ar" style="font-size:${(S.qf * 1.224).toFixed(1)}px">${arDoa(d.ar)}</p></div>${d.l ? `<section><h2>Latin</h2><p class="lt">${d.l}</p></section><section><h2>Artinya</h2><p>${d.i}</p></section>` : ''}${d.s ? `<p class="mut">${d.s}</p>` : ''}<div class="chips"><button data-a="huruf" data-v="-3">Kecilkan Arab</button><button data-a="huruf" data-v="3">Besarkan Arab</button></div></main>`;
  }
  if (h === 'quran') return vSampul();
  if (h === 'daftar') {
    const isi = tabQ === 'juz' ? JUZ.map(([a, b], i) => baris('baca', `${a}:${b}`, 'Juz ' + (i + 1), `Mulai ${SURAH[a - 1][0]} ayat ${b}, halaman ${halDari(a, b)}`)).join('') : tabQ === 'penanda' ? vPenanda() : `<input type="search" id="cariq" placeholder="Cari surah atau arti ayat" aria-label="Cari surah atau arti ayat" autocomplete="off" value="${esc(cariQ)}"><div id="daftarq" style="margin-top:6px">${daftarQ()}</div>`;
    return naik("Al-Qur'an", 'quran') + `<main style="gap:18px"><div class="tabq" role="group">${[['surah', 'Surah'], ['juz', 'Juz'], ['penanda', 'Penanda']].map(([v, t]) => `<button data-a="tabq" data-v="${v}" aria-pressed="${tabQ === v}">${t}</button>`).join('')}</div><section style="gap:0">${isi}</section></main>`;
  }
  if (h === 'surah') {
    const n = Number(x), [nm, , , jml] = SURAH[n - 1], q = QS[n];
    return bilah(nm, `<small id="posisi">Juz ${juzDari(n, 1)}, ayat 1</small>`, 'lompat', 'Ayat') + `<main style="padding-top:18px">${!q ? '<p>Memuat surah…</p>' : kepSurah(n) + `<section class="mushaf" style="gap:0;${ukuran()}">${q.map((v, i) => { const a = i + 1, z = JUZ.findIndex(j => j[0] === n && j[1] === a), ini = S.baca?.s === n && S.baca.a === a, tn = S.pen.some(t => t.s === n && t.a === a); return `${z > 0 ? `<p class="batasjuz">Juz ${z + 1}</p>` : ''}<button class="ayat ${ini ? 'ini' : ''}" id="ayat-${a}" data-a="ayat" data-v="${n}:${a}"><span class="noayat">${a}${tn ? svg('M7 4h10v16l-5-4-5 4z') : ''}${ini ? '<small>Terakhir dibaca</small>' : ''}</span><span class="qr ${S.qs}" lang="ar">${arab(v)}</span>${S.ql ? `<i>${esc(v[2])}</i>` : ''}${S.qt ? `<span class="arti">${esc(v[1])}</span>` : ''}</button>`; }).join('')}</section><div class="row">${n > 1 ? `<button data-a="ke" data-v="surah:${n - 1}">${SURAH[n - 2][0]}</button>` : '<span></span>'}${n < 114 ? `<button data-a="ke" data-v="surah:${n + 1}">${SURAH[n][0]}</button>` : ''}</div>`}</main>`;
  }
  if (h === 'hal') return vHalaman(Number(x));
  if (h === 'atur') return vAtur();
  if (h === 'wirid') {
    if (!lainnya.w) { lainnya.w = 1; setTimeout(simpanWirid, 1500); }
    const foto = !lainnya.f; if (foto) setTimeout(() => { lainnya.f = 1; const e = $('.pembuka'); e?.classList.add('tutup'); setTimeout(() => { if (sub === 'wirid') draw(); }, 350); }, 1800);
    return naik('Wirid Harian') + `<main><div class="rak">${[['Sampul', 1, 5], ...WIRID].map(([n, a, b]) => `<button data-a="ke" data-v="buku:${a}"><img src="${a === 10 ? hwBerkas('foto.webp') : hw(a)}" alt="" loading="lazy" decoding="async"><b>${n}</b><small>${b - a + 1} halaman</small></button>`).join('')}</div></main>${foto ? `<div class="pembuka"><img src="${hwBerkas('foto.webp')}" alt="Guru Sekumpul"></div>` : ''}`;
  }
  if (h === 'buku') return `<div id="buku"><div class="kop"><button data-a="ke" data-v="wirid" aria-label="Kembali ke rak">${svg('M15 5l-7 7 7 7')}</button><div><b class="nama"></b><small class="ke"></small></div><button data-b="suara" aria-pressed="${S.bs !== false}" aria-label="Suara balik halaman">${svg('M5 10v4h3l5 4V6l-5 4zM16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11')}</button></div><div class="meja"><div class="lembar"><div class="kanan"><img alt="" draggable="false"></div><div class="bawah"><img alt="" draggable="false"><i></i></div><div class="atas"><img alt="" draggable="false"></div><div class="lipat" style="display:none"><img alt="" draggable="false"><i></i></div></div></div><div class="kaki"><button data-b="lanjut">${svg('M15 5l-7 7 7 7')}Lanjut</button><button data-b="balik">Sebelumnya${svg('M9 5l7 7-7 7')}</button></div></div>`;
  const kecil = [['ke', 'niat', 'niat', 'Niat qodho'], ['set', '', 'atur', 'Pengaturan']];
  if (W) kecil.push(['ingatkan', '', 'ingat', 'Pengingat']);
  if (W && !TERPASANG) kecil.push(['pasang', '', 'pasang', 'Pasang aplikasi']);
  if (N || W) kecil.push(['cekbaru', '', 'baru', 'Pembaruan']);
  const u = (a, v, g, t, k, c) => `<button class="${c}" data-a="${a}" data-v="${v}"><svg viewBox="0 0 64 64" aria-hidden="true">${GI[g]}</svg><span><b>${t}</b>${k ? `<small>${k}</small>` : ''}</span></button>`;
  const sp = i => kecil.length % 3 === 0 || kecil.length === 5 && i < 3 ? '' : 'separuh';
  return kepala('Lainnya') + `<main><div class="menu">${u('ke', 'quran', 'quran', "Al-Qur'an", terakhir() ? `Terakhir ${SURAH[terakhir().s - 1][0]} ayat ${terakhir().a}` : 'Per ayat atau per halaman', 'lebar')}${u('ke', 'wirid', 'wirid', 'Wirid Harian', 'Ratib, hizb, Burdah', 'dua')}${u('ke', 'doa', 'doa', 'Doa pilihan', Object.keys(DOA).length + ' doa', 'dua')}${kecil.map(([a, v, g, t], i) => u(a, v, g, t, '', sp(i))).join('')}</div>${N || W ? `<div class="kr"><p class="sb"><span>Created by <b>NaufalDrumeo</b> with AI</span><svg class="rb" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M13 5.700V6.500h3.500A3.500 3.500 0 0 1 20 10v6.500a3.500 3.500 0 0 1-3.500 3.500h-9A3.500 3.500 0 0 1 4 16.500V10a3.500 3.500 0 0 1 3.500-3.500H11V5.700a2 2 0 1 1 2 0zM9 10.300a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zm6 0a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM9.200 15.700a.7.7 0 0 0 0 1.400h5.600a.7.7 0 0 0 0-1.400zM2 11.200a.9.900 0 0 1 1.200.8v3a.9.900 0 0 1-1.200.8 1 1 0 0 1-.8-1v-2.600a1 1 0 0 1 .8-1zm20 0a.9.900 0 0 0-1.200.8v3a.9.900 0 0 0 1.200.8 1 1 0 0 0 .8-1v-2.600a1 1 0 0 0-.8-1z"/></svg></p><p>Versi ${N ? N.versi() : W.nama}</p></div>` : ''}</main>`;
}
const QORI = [['Alafasy_128kbps', 'Mishary Rashid Alafasy'], ['Abdurrahmaan_As-Sudais_192kbps', 'Abdurrahman As-Sudais'], ['Husary_128kbps', 'Mahmoud Khalil Al-Husary'], ['Minshawy_Murattal_128kbps', 'Mohamed Siddiq Al-Minshawi'], ['Abdul_Basit_Murattal_192kbps', 'Abdul Basit Abdus Samad'], ['Ghamadi_40kbps', 'Saad Al-Ghamdi']];
const halDari = (s, a) => HAL.findLastIndex(j => j[0] < s || j[0] === s && j[1] <= a) + 1;
// Huruf noorehuda: tanda waqaf di akhir kata memakai Scheherazade New karena sebagian tidak ada di noorehuda.
// Mim kecil iqlab dan waqaf di tengah kata digambar terpisah, sebab di noorehuda keduanya menumpuk huruf.
const HR = '([\\u0621-\\u063A\\u0641-\\u064A\\u0671-\\u06D3][\\u064B-\\u065F\\u0670\\u06E1]*)', MIM = new RegExp(HR + '\\u06ED([\\u064B-\\u065F\\u0670\\u06E1]*)', 'g'), LAA = new RegExp(HR + '\\u06D9(?=(?:<[^>]*>)*[\\u0621-\\u064A])', 'g');
const noor = t => t.replace(/\u0658/g, '\u0653').replace(MIM, '<span class="mim">$1$2</span>').replace(LAA, '<span class="laa">$1</span>').replace(/[\u0614\u0615\u0617\u06D6-\u06DB\u08D4-\u08E2]+(?=(?:<[^>]*>)*(?:\s|$))/g, m => `<i class="wq">${m.includes('\u08E2') ? '٥' + m.replace('\u08E2', '') : '\u00A0' + m}</i>`);
const arab = v => S.qs === 'utsmani' ? v[0] : noor(S.qj ? tajwidHtml(v[3]) : v[3]);
// Nomor ayat selalu menempel di kata terakhir.
const ayatNo = (v, y) => { const h = arab(v), c = h.replace(/<\w+ [^>]*>/g, t => '_'.repeat(t.length)).lastIndexOf(' ') + 1; return `${h.slice(0, c)}<span class="utuh">${h.slice(c)} ${noAyat(y)}</span>`; };
const ukuran = () => `--h:${S.qs === 'indopak' ? (S.qf * 1.224).toFixed(1) : S.qf}px;--rl:${Math.round(S.qf * (S.qs === 'indopak' ? 1.952 : 2.25))}px;--lf:${S.lf}px;--af:${S.af}px`;
const noAyat = a => `<b class="bulat${a > 99 ? ' tiga' : ''}">${a.toLocaleString('ar-EG', { useGrouping: false })}</b>`;
// Kepala surah: bingkai gambar sendiri, nama surah memakai font kaligrafi surah-name-v4 (ligatur surah001 sampai surah114)
const BINGKAI = '<defs><pattern id="pls" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M18.0 4.0 22.1 8.1 27.9 8.1 27.9 13.9 32.0 18.0 27.9 22.1 27.9 27.9 22.1 27.9 18.0 32.0 13.9 27.9 8.1 27.9 8.1 22.1 4.0 18.0 8.1 13.9 8.1 8.1 13.9 8.1Z M18 0V4M18 32V36M0 18H4M32 18H36" fill="none" stroke="var(--g)" stroke-width=".8"/></pattern></defs><path d="M12 0H375A12 12 0 0 0 387 12V68A12 12 0 0 0 375 80H12A12 12 0 0 0 0 68V12A12 12 0 0 0 12 0Z" fill="var(--f)"/><path d="M12 0H375A12 12 0 0 0 387 12V68A12 12 0 0 0 375 80H12A12 12 0 0 0 0 68V12A12 12 0 0 0 12 0Z" fill="url(#pls)" opacity=".28"/><g fill="none" stroke="var(--g)" stroke-width="1.4"><path d="M15 4H372A13 13 0 0 0 383 15V65A13 13 0 0 0 372 76H15A13 13 0 0 0 4 65V15A13 13 0 0 0 15 4Z" stroke-width="1.2"/><path d="M72 40C90 37 92 10 112 9H275C295 10 297 37 315 40C297 43 295 70 275 71H112C92 70 90 43 72 40Z" fill="var(--f)"/><path d="M39.0 19.0 45.1 25.2 53.8 25.2 53.8 33.9 60.0 40.0 53.8 46.1 53.8 54.8 45.1 54.8 39.0 61.0 32.9 54.8 24.2 54.8 24.2 46.1 18.0 40.0 24.2 33.9 24.2 25.2 32.9 25.2ZM348.0 19.0 354.1 25.2 362.8 25.2 362.8 33.9 369.0 40.0 362.8 46.1 362.8 54.8 354.1 54.8 348.0 61.0 341.9 54.8 333.2 54.8 333.2 46.1 327.0 40.0 333.2 33.9 333.2 25.2 341.9 25.2Z" fill="var(--f)"/></g>';
const kepSurah = n => `<div class="kepsurah"><svg viewBox="0 0 387 80" role="img" aria-label="Surah ${SURAH[n - 1][0]}, surah ke-${n}, ${SURAH[n - 1][3]} ayat">${BINGKAI}<text class="kal" x="193.500" y="57">surah${String(n).padStart(3, '0')}<tspan dx="7">surah-icon</tspan></text><text x="39" y="44.500">${n}</text><text x="348" y="44.500">${SURAH[n - 1][3]}</text></svg><p class="mut"><b>${SURAH[n - 1][0]}</b>, ${SURAH[n - 1][2]}</p>${n !== 1 && n !== 9 ? `<p class="bis" role="img" aria-label="Bismillahirrahmanirrahim">\uFDFD</p>` : ''}</div>`;
const bilah = (j, k, a, t) => `<div class="bilah"><button class="kembali" style="margin:0" data-a="mundur" aria-label="Kembali">${svg('M15 5l-7 7 7 7')}</button><span><b>${j}</b>${k}</span><button class="plain" data-a="${a}">${t}</button><button class="plain" data-a="gantimode" aria-label="Tampilkan per halaman">${svg('M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14')}</button><button class="plain" data-a="ke" data-v="atur" aria-label="Pengaturan bacaan">${svg('M4 7h9M19 7h1M4 17h1M11 17h9M16 4.500v5M8 14.500v5')}</button></div>`;
// Halaman yang terakhir dibuka tersimpan sendiri (S.buka). S.baca tetap tanda yang dibuat pengguna.
const terakhir = () => S.buka || S.baca;
let bukaT = 0;
const catatBuka = (s, a) => { clearTimeout(bukaT); bukaT = setTimeout(() => { if (S.buka?.s === s && S.buka.a === a) return; S.buka = { s, a }; save(); }, 1200); };
function vSampul() {
  const k = terakhir(), h = k && halDari(k.s, k.a);
  const m = (a, v, t, c = '') => `<button class="${c}" data-a="${a}" data-v="${v}">${t}</button>`;
  return `<div class="sampul">${ART[temaNow][1]}<button class="kembali" data-a="mundur" aria-label="Kembali">${svg('M15 5l-7 7 7 7')}</button><div class="atasq"><h3>Bisa membaca Al-Qur'an adalah rezeki</h3><p>Saat kamu membacanya, Allah sedang berbicara kepadamu</p></div><div class="judul"><p class="qr" lang="ar"><span>اَلْقُرْآنُ الْكَرِيْمُ</span></p><svg class="rehal" viewBox="0 0 120 74" aria-hidden="true"><path d="M60 22C50 12 32 9 12 12V44C32 41 50 44 60 54C70 44 88 41 108 44V12C88 9 70 12 60 22Z" fill="currentColor"/><path d="M60 22V54M22 20C34 19 44 21 52 27M22 28C34 27 44 29 52 35M98 20C86 19 76 21 68 27M98 28C86 27 76 29 68 35" fill="none" stroke="var(--deep)" stroke-width="2" stroke-linecap="round"/><path d="M30 50L82 71M90 50L38 71" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg><p>114 surah, 30 juz</p></div><div class="menuq">${m('ke', 'daftar', "Baca Qur'an", 'main')}${m('ke', 'doa', 'Doa pilihan', 'doa')}${m('lanjut', '', `<span><small>Terakhir dibaca</small><b>${k ? `${SURAH[k.s - 1][0]} ayat ${k.a}` : 'Belum ada'}</b><small>${k ? `Halaman ${h} dari 604` : 'Mulai dari Al-Fatihah'}</small>${k ? `<i style="--p:${(100 * h / 604).toFixed(1)}%"></i>` : ''}</span><em>${k ? 'Lanjut' : 'Mulai'}</em>`, 'terbaca')}${m('cariquran', '', 'Pencarian')}${m('tab', 'beranda', 'Jadwal sholat')}${m('ke', 'atur', 'Pengaturan')}</div></div>`;
}
const isiHal = p => { const [s, a] = HAL[p - 1], [s2, a2] = HAL[p] || [115, 1], o = []; for (let n = s; n <= Math.min(114, s2); n++) { const b = n === s ? a : 1, z = n === s2 ? a2 - 1 : SURAH[n - 1][3]; if (b <= z) o.push([n, b, z]); } return o; };
function vHalaman(p) {
  const isi = isiHal(p), siap = isi.every(([n]) => QS[n]), [s, a] = HAL[p - 1];
  return `<div class="bilah bilhal"><button class="kembali" style="margin:0" data-a="mundur" aria-label="Kembali">${svg('M15 5l-7 7 7 7')}</button><span><b>Halaman ${p}</b></span><button class="plain" data-a="lompathal" aria-label="Buka halaman lain">${svg('M11 17a5.500 5.500 0 1 1-1-10.500M8.500 14.500l2.800 2.600-2.700 2.500M14.500 6.500H21M14.500 12H21M14.500 17.500H21')}</button><button class="plain" data-a="gantimode" aria-label="Tampilkan per ayat">${svg('M8.500 6H21M8.500 12H21M8.500 18H21M3.800 6h.01M3.800 12h.01M3.800 18h.01')}</button><button class="plain" data-a="ke" data-v="atur" aria-label="Pengaturan bacaan">${svg('M4 7h9M19 7h1M4 17h1M11 17h9M16 4.500v5M8 14.500v5')}</button></div><main class="hal" style="${ukuran()}"><div class="pita"><span>Surah ${isi[0][0]}: ${isi.map(([n]) => SURAH[n - 1][0]).join(', ')}</span><span>Juz ${juzDari(s, a)}</span></div>${!siap ? '<p class="muat">Memuat halaman…</p>' : isi.map(([n, b, z]) => `${b === 1 ? kepSurah(n) : ''}<p class="qr rata ${S.qs}" lang="ar">${QS[n].slice(b - 1, z).map((v, i) => { const y = b + i; return `<span class="ay ${S.baca?.s === n && S.baca.a === y ? 'ini' : ''}" id="a-${n}-${y}" role="button" tabindex="0" data-a="ayat" data-v="${n}:${y}">${ayatNo(v, y)}</span>`; }).join(' ')}</p>`).join('')}</main>`;
}
function vAtur() {
  const atur = (k, t, n, mn, mx) => `<div class="row"><span>${t}</span><div class="atur-n"><button data-a="ukur" data-v="${k}:-${n}" aria-label="Kecilkan ${t}" ${S[k] <= mn ? 'disabled' : ''}>−</button><b>${S[k]}</b><button data-a="ukur" data-v="${k}:${n}" aria-label="Besarkan ${t}" ${S[k] >= mx ? 'disabled' : ''}>+</button></div></div>`;
  const cek = (k, t, d = '') => `<label class="check" for="${k}"><span>${t}${d ? `<small class="mut" style="display:block;font-weight:400">${d}</small>` : ''}</span><input type="checkbox" id="${k}" ${S[k] ? 'checked' : ''}></label>`;
  return naik('Pengaturan bacaan', 'x') .replace('data-a="ke" data-v="x"', 'data-a="mundur"') + `<main class="aturq" style="${ukuran()}">
<section><h2>Cara membaca</h2>${segmen('qmode', S.qm, [['', 'Selalu tanya'], ['ayat', 'Per ayat'], ['hal', 'Per halaman']])}${cek('qn', 'Biarkan layar menyala', "Selama membaca Al-Qur'an")}</section>
<section><h2>Warna halaman</h2>${segmen('qwarna', S.qw, [['terang', 'Terang'], ['gelap', 'Gelap'], ['ikut', 'Ikut tema']])}<p class="mut">Untuk halaman bacaan Al-Qur'an dan doa.</p></section>
<section><h2>Tulisan Arab</h2><p class="qr contoh ${S.qs}" lang="ar" style="font-size:var(--h)">${S.qs === 'indopak' ? (S.qj ? tajwidHtml('فَمَنۡ خَافَ مِنۡ مُّوۡصٍ جَنَفًا اَوۡ اِثۡمًا فَاَصۡلَحَ بَيۡنَهُمۡ') : 'فَمَنۡ خَافَ مِنۡ مُّوۡصٍ جَنَفًا اَوۡ اِثۡمًا فَاَصۡلَحَ بَيۡنَهُمۡ') : 'فَمَنۡ خَافَ مِن مُّوصٖ جَنَفًا أَوۡ إِثۡمٗا فَأَصۡلَحَ بَيۡنَهُمۡ'}</p>${segmen('qtulis', S.qs, [['indopak', 'IndoPak'], ['utsmani', 'Utsmani']])}${atur('qf', 'Ukuran huruf Arab', 3, 21, 51)}${S.qs === 'indopak' ? cek('qj', 'Tajwid berwarna') + (S.qj ? `<ul class="tj">${Object.entries(TJ).map(([k, t]) => `<li><u class="t-${k}">●</u> ${t}</li>`).join('')}</ul>` : '') : '<p class="mut">Tajwid berwarna tersedia untuk tulisan IndoPak.</p>'}</section>
<section><h2>Latin</h2>${cek('ql', 'Tampilkan latin', 'Ejaan Inggris: sh dibaca sy, th dibaca ts atau dz')}${S.ql ? atur('lf', 'Ukuran latin', 1, 13, 26) : ''}</section>
<section><h2>Terjemahan</h2>${cek('qt', 'Tampilkan arti', 'Kementerian Agama RI')}${S.qt ? atur('af', 'Ukuran arti', 1, 13, 26) : ''}<p class="mut">Latin dan arti tampil di mode per ayat.</p></section>
<section><h2>Murattal</h2><div class="pilihan">${QORI.map(([k, t]) => `<button data-a="qori" data-v="${k}" aria-pressed="${S.qo === k}">${t}</button>`).join('')}</div><p class="mut">Diputar langsung dari EveryAyah.com, jadi butuh internet.</p></section>
<section>${baris('ke', 'doa:quran', DOA.quran.t, 'Arab, latin, dan artinya')}<p class="mut">Teks IndoPak dari Kompleks Raja Fahd, teks Utsmani dari The Noble Qur'an Encyclopedia, latin dari Tanzil.net, disusun lewat quran-api dan quran-json (CC BY-SA 4.0). Nama surah memakai Surah Name Font v4 dari Quranic Universal Library, Tarteel (CC BY 4.0). Huruf noorehuda (noorehidayat.org), Scheherazade New, dan Amiri Quran. Warna tajwid adalah alat bantu; untuk bacaan yang benar, tetap belajar kepada guru.</p></section></main>`;
}
let tujuan = null;
function bacaDi(s, a) {
  if (!S.qm) { tujuan = [s, a]; return lembarMode(modeKini); }
  modeKini = S.qm; mulaiBaca(s, a);
}
let modeKini = 'hal';
const mulaiBaca = (s, a) => bukaSub(modeKini === 'hal' ? `hal:${halDari(s, a)}:${s}:${a}` : `surah:${s}:${a}`);
function lembarMode(m) {
  buka(`<div class="in" id="mode"><div><h2>Pilih cara membaca</h2><p class="mut">Bisa diganti kapan saja di halaman baca atau Pengaturan</p></div><div class="pilihan">${[['ayat', 'Per ayat', 'Dengan latin dan arti'], ['hal', 'Per halaman', 'Seperti mushaf, 604 halaman']].map(([k, t, d]) => `<button data-a="modepilih" data-v="${k}" aria-pressed="${k === m}"><span>${t}<small>${d}</small></span></button>`).join('')}</div><label class="check" for="ingatmode">Jangan tanya lagi<input type="checkbox" id="ingatmode"></label><button class="main" data-a="modeok">Baca</button></div>`);
}
function lembarLompatHal() { buka(`<form id="fhal"><h2>Buka halaman</h2><label for="nohal">Nomor halaman, 1 sampai 604<input id="nohal" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" required></label><button class="main">Buka</button></form>`); }
// murattal
let mur = null, main = null;
const audioMur = () => { if (mur) return mur; mur = new Audio(); mur.addEventListener('ended', () => majuMur(1)); mur.addEventListener('error', () => { if (main) { stopMur(); toast('Murattal tidak bisa diputar. Periksa internet, lalu coba lagi.'); } }); ['play', 'pause'].forEach(k => mur.addEventListener(k, barMur)); return mur; };
function putar(s, a) { main = { s, a }; const p = n => String(n).padStart(3, '0'), m = audioMur(); m.src = `https://everyayah.com/data/${S.qo}/${p(s)}${p(a)}.mp3`; m.play().catch(() => { }); barMur(); sorot(true); }
function majuMur(n) {
  let { s, a } = main; a += n; if (a < 1) a = 1; if (a > SURAH[s - 1][3]) { if (s === 114) return stopMur(); s++; a = 1; }
  putar(s, a);
  if (sub.startsWith('hal:')) { const p = halDari(s, a); if (sub !== 'hal:' + p) bukaSub('hal:' + p); } else if (sub.startsWith('surah:') && sub !== 'surah:' + s) bukaSub('surah:' + s);
}
function stopMur() { main = null; if (mur) { mur.pause(); mur.removeAttribute('src'); } barMur(); sorot(); }
window.jedaMurattal = () => mur?.pause();
function barMur() {
  const b = $('#mur'); b.hidden = !main; document.body.classList.toggle('adamur', !!main); if (!main) return;
  b.innerHTML = `<span><b>${SURAH[main.s - 1][0]} ${main.a}</b><small>${QORI.find(k => k[0] === S.qo)[1]}</small></span><button data-a="mur" data-v="-1" aria-label="Ayat sebelumnya">${svg('M18 6v12l-9-6zM6 6v12')}</button><button data-a="mur" data-v="0" aria-label="${mur.paused ? 'Putar' : 'Jeda'}">${svg(mur.paused ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14')}</button><button data-a="mur" data-v="1" aria-label="Ayat berikutnya">${svg('M6 6v12l9-6zM18 6v12')}</button><button data-a="mur" data-v="x" aria-label="Tutup murattal">${svg('M6 6l12 12M18 6L6 18')}</button>`;
}
function sorot(gulir) { document.querySelectorAll('.bunyi').forEach(e => e.classList.remove('bunyi')); if (!main) return; const e = document.getElementById(sub.startsWith('hal') ? `a-${main.s}-${main.a}` : sub === 'surah:' + main.s ? 'ayat-' + main.a : '-'); if (e) { e.classList.add('bunyi'); if (gulir) { const k = e.getBoundingClientRect(); if (k.top < 70 || k.bottom > innerHeight - 150) e.scrollIntoView({ block: k.height > innerHeight * .6 ? 'start' : 'center' }); } } }
// geser halaman seperti mushaf: ke kanan = halaman berikutnya
let geserX = null;
addEventListener('keydown', e => { if (sub.startsWith('hal:') && tab === 'lainnya' && !dlg.open && /^Arrow(Left|Right)$/.test(e.key)) aksi.hal(Number(sub.split(':')[1]) + (e.key === 'ArrowLeft' ? 1 : -1)); });
addEventListener('touchstart', e => { geserX = sub.startsWith('hal:') && !dlg.open && e.touches.length === 1 && e.touches[0].clientX > 28 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
addEventListener('touchend', e => { if (!geserX) return; const x = e.changedTouches[0].clientX - geserX[0], y = e.changedTouches[0].clientY - geserX[1]; geserX = null; if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) aksi.hal(Number(sub.split(':')[1]) + (x > 0 ? 1 : -1)); }, { passive: true });
let nyala = false, kunciLayar = null;
function jagaLayar() { const mau = (sub === 'buku' || S.qn && /^(surah|hal):/.test(sub)) && tab === 'lainnya'; if (mau === nyala) return; nyala = mau; if (N) N.layar?.(mau); else if (mau) navigator.wakeLock?.request('screen').then(k => { kunciLayar = k; }).catch(() => { }); else { kunciLayar?.release(); kunciLayar = null; } }
let tabQ = 'surah';
const JUZ = '1:1 2:142 2:253 3:93 4:24 4:148 5:82 6:111 7:88 8:41 9:93 11:6 12:53 15:1 17:1 18:75 21:1 23:1 25:21 27:56 29:46 33:31 36:28 39:32 41:47 46:1 51:31 58:1 67:1 78:1'.split(' ').map(x => x.split(':').map(Number));
const juzDari = (s, a) => JUZ.findLastIndex(j => j[0] < s || j[0] === s && j[1] <= a) + 1;
const vPenanda = () => (S.pen.length ? `<h2>Penanda</h2>${[...S.pen].reverse().map(t => baris('baca', `${t.s}:${t.a}`, `${SURAH[t.s - 1][0]} ayat ${t.a}`, 'Juz ' + juzDari(t.s, t.a))).join('')}` : '<p class="mut">Belum ada penanda. Ketuk salah satu ayat, lalu pilih Tambah penanda.</p>') + (S.riw.length ? `<h2 style="margin-top:24px">Riwayat terakhir dibaca</h2>${S.riw.map(t => baris('baca', `${t.s}:${t.a}`, `${SURAH[t.s - 1][0]} ayat ${t.a}`, `${tgl(new Date(t.t))}, ${jam(new Date(t.t))}`)).join('')}` : '');
function lembarAyat(v) {
  const [n, a] = v.split(':').map(Number), tn = S.pen.some(t => t.s === n && t.a === a);
  buka(`<div class="in"><div><h2>${SURAH[n - 1][0]} ayat ${a}</h2><p class="mut">Juz ${juzDari(n, a)}</p></div><button class="main" data-a="tanda" data-v="${v}">Tandai terakhir dibaca</button><button data-a="dengar" data-v="${v}">Dengarkan mulai ayat ini</button><button data-a="penanda" data-v="${v}">${tn ? 'Hapus penanda' : 'Tambah penanda'}</button><button data-a="salin" data-v="${v}">Salin ayat dan artinya</button><button class="plain" data-a="tutup">Batal</button></div>`);
}
function lembarLompat() { const n = Number(sub.split(':')[1]), j = SURAH[n - 1][3]; buka(`<div class="in"><h2>Lompat ke ayat</h2><p class="mut">${SURAH[n - 1][0]}, ${j} ayat</p><div class="angka">${[...Array(j)].map((_, i) => `<button data-a="keayat" data-v="${i + 1}">${i + 1}</button>`).join('')}</div></div>`); }
let gulirT = 0;
addEventListener('scroll', () => { if (!sub.startsWith('surah:') || gulirT) return; gulirT = setTimeout(() => { gulirT = 0; const e = $('#posisi'), n = Number(sub.split(':')[1]); if (!e) return; let a = 1; for (const x of document.querySelectorAll('.ayat')) { if (x.getBoundingClientRect().top > 120) break; a = Number(x.id.slice(5)); } e.textContent = `Juz ${juzDari(n, a)}, ayat ${a}`; catatBuka(n, a); }, 120); }, { passive: true });
async function salin(t) {
  try { await navigator.clipboard.writeText(t); } catch { const e = document.createElement('textarea'); e.value = t; e.readOnly = true; (dlg.open ? dlg : document.body).append(e); e.select(); const ok = document.execCommand('copy'); e.remove(); if (!ok) return toast('Ayat tidak bisa disalin di sini.'); }
  tutup(); toast('Ayat disalin');
}
function daftarQ() {
  const c = cariQ.trim().toLowerCase(), polos = t => t.toLowerCase().replace(/[^a-z0-9]/g, '');
  const s = SURAH.map((x, i) => [x, i + 1]).filter(([x, n]) => !c || String(n) === c || polos(c) && polos(x[0]).includes(polos(c)) || x[2].toLowerCase().includes(c));
  return s.map(([x, n]) => baris('baca', n + ':1', `${n}. ${x[0]}`, `${x[2]}, ${x[3]} ayat`, `<span class="qr" style="font-size:22px;line-height:1.5" lang="ar">${x[1]}</span>`)).join('') + (c.length > 2 ? hasilQ ? `<h2 style="margin:20px 0 4px">${hasilQ.length ? `Arti ayat yang memuat kata ini` : s.length ? '' : 'Tidak ditemukan'}</h2>${hasilQ.slice(0, 50).map(([n, a, t]) => baris('baca', `${n}:${a}`, `${SURAH[n - 1][0]} ayat ${a}`, esc(t))).join('')}${hasilQ.length > 50 ? `<p class="mut">50 dari ${hasilQ.length} ayat. Tambahkan kata supaya lebih sempit.</p>` : ''}` : '<p class="mut">Mencari…</p>' : '');
}
window.QS = {}; window.QT = null;
const muatJs = u => new Promise((ok, no) => { const e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = () => { e.remove(); no(); }; document.head.append(e); });
async function bukaSub(v) {
  if (v.startsWith('buku:')) { hb = Number(v.slice(5)); v = 'buku'; }
  const [h, n, a, b] = v.split(':'); if (h === 'atur' && sub !== 'atur') asal = sub; if (v === 'doa' && !sub.startsWith('doa')) asalDoa = sub === 'quran' ? sub : ''; sub = h === 'surah' || h === 'hal' ? h + ':' + n : v; tab = 'lainnya'; scrollTo(0, 0); gerak = 'sub'; draw(); scrollTo(0, 0);
  if (h !== 'surah' && h !== 'hal') return; modeKini = h === 'hal' ? 'hal' : 'ayat';
  const perlu = (h === 'hal' ? isiHal(Number(n)).map(x => x[0]) : [Number(n)]).filter(x => !QS[x]);
  if (perlu.length) try { if (N) await Promise.all(perlu.map(x => muatJs('quran/' + x + '.js'))); else await muatJs('quran/semua.js'); } catch { return toast('Surah tidak bisa dimuat. Coba lagi.'); }
  if (sub !== h + ':' + n) return;
  h === 'surah' ? catatBuka(Number(n), Number(a) || 1) : catatBuka(...(b ? [Number(a), Number(b)] : HAL[n - 1]));
  draw(); if (h === 'surah' && a > 1) document.getElementById('ayat-' + a)?.scrollIntoView(); if (h === 'hal' && b > 1) document.getElementById(`a-${a}-${b}`)?.scrollIntoView({ block: 'center' });
}
let asal = 'quran', asalDoa = '';
async function cariArti() {
  const c = cariQ.trim().toLowerCase(); hasilQ = null;
  if (c.length > 2) { if (!window.QT) try { await muatJs('quran/terjemah.js'); } catch { return; } if (c !== cariQ.trim().toLowerCase()) return; hasilQ = []; QT.forEach((s, i) => s.forEach((t, k) => { if (t.toLowerCase().includes(c)) hasilQ.push([i + 1, k + 1, t]); })); }
  const e = $('#daftarq'); if (e) e.innerHTML = daftarQ();
}
document.addEventListener('input', e => { if (e.target.id === 'carik') { cariK = e.target.value; $('#daftark').innerHTML = daftarK(); } if (e.target.id === 'cariq') { cariQ = e.target.value; hasilQ = null; $('#daftarq').innerHTML = daftarQ(); clearTimeout(cariArti.t); cariArti.t = setTimeout(cariArti, 300); } });

// ---------- pemasangan dan pengingat di versi web ----------
const TERPASANG = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
if (navigator.standalone === true) { document.body.insertAdjacentHTML('beforeend', '<div id="atap" hidden></div>'); addEventListener('scroll', atap, { passive: true }); }
const DALAM = /FBAN|FBAV|Instagram|WhatsApp|Line\/|TikTok|musical_ly/i.test(navigator.userAgent);   // browser di dalam aplikasi lain
let undangan = null;
if (W) addEventListener('beforeinstallprompt', e => { e.preventDefault(); undangan = e; });
const ingat = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { } return null; };
const GB = {
  bagi: '<svg class="gb" viewBox="0 0 48 48" aria-hidden="true"><path d="M17 19h-4v20h22V19h-4M24 29V7M17 14l7-7 7 7"/></svg>',
  tambah: '<svg class="gb" viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="8" width="32" height="32" rx="8"/><path d="M24 16v16M16 24h16"/></svg>',
  ikon: '<img class="gb" src="ikon-180.png" alt="">'
};
function lembarPasang() {
  const l = (g, j, k) => `<li>${g}<span><b>${j}</b><small>${k}</small></span></li>`;
  buka(`<div class="in" id="poppasang"><div class="row" style="justify-content:flex-start;gap:14px"><img src="ikon-180.png" alt="" width="60" height="60" style="border-radius:14px"><div><h2>Pasang Qodho Sholat</h2><p class="mut">Gratis, tanpa App Store</p></div></div>
${IOS ? (DALAM ? '<p>Kamu membuka ini dari dalam aplikasi lain. Buka dulu di <b>Safari</b>, baru bisa dipasang.</p><button class="main" data-a="salinlink">Salin link</button>' : `<ol class="langkah">${l(GB.bagi, 'Tekan tombol Bagikan', 'Kalau tidak terlihat, tekan titik tiga dulu')}${l(GB.tambah, 'Pilih Tambah ke Layar Utama', 'Geser daftarnya ke bawah kalau belum tampak')}${l(GB.ikon, 'Buka dari ikonnya', 'Mulai mencatat dari sana, karena catatan di Safari tidak ikut pindah')}</ol>`)
      : /Android/.test(navigator.userAgent) ? '<p>Untuk Android ada aplikasi lengkapnya: azan layar penuh tetap berbunyi walau HP terkunci.</p><button class="main" data-a="unduhapk">Unduh aplikasi Android</button>'
        : undangan ? '<p>Pasang supaya bisa dibuka langsung dari komputermu, juga tanpa internet.</p><button class="main" data-a="pasangweb">Pasang</button>' : '<p>Buka menu browser, lalu pilih Pasang aplikasi atau Tambahkan ke layar utama.</p>'}
<button class="plain" data-a="nantipasang">Nanti saja</button></div>`);
}
const izinNotif = () => 'Notification' in window ? Notification.permission : 'tidak';
/* Notifikasi yang tetap muncul saat aplikasi ditutup (versi web/iPhone). Pengirimnya server/Kode.gs, ketiga nilai ini memang publik. */
const PUSH = { url: 'https://script.google.com/macros/s/AKfycbwnYbsJYM_khGiQQTX960qGwcnwD4HnFzL48A5d1wQ69l0qsDFANZMhLfj6n_X3D0YrjA/exec', vapid: 'BJYsilmI_QCKC1H6ZPXKU0Rs404z5YjyVhu_KuDd2sBvlxSnYH6qQQ3WNDCfYY7McVRjAGWAQmQrleKU_TLOV8M',
  fb: { apiKey: 'AIzaSyABmAvY_pvehOGxxyNLprI--vl7NAsw63U', projectId: 'qodho-sholat', messagingSenderId: '567088624360', appId: '1:567088624360:web:71473d3ef4b9a330da8f5d' } };
const pushBisa = () => !!W && 'PushManager' in window && 'serviceWorker' in navigator && 'Notification' in window;
const pushAktif = () => { if (!pushBisa() || izinNotif() !== 'granted') return null; try { return JSON.parse(ingat('push')); } catch { return null; } };
const bulat = x => Math.round(x * 100) / 100; // sekitar 1 km, cukup untuk jadwal
function isiPush() {
  const sudah = {}; for (const d of [key(geser(new Date(), -1)), key(new Date())]) sudah[d] = P.map(([p]) => p).filter(p => S.done[d]?.[p] || S.missed.some(m => m.d === d && m.p === p));
  return { lat: bulat(S.loc.lat), lng: bulat(S.loc.lng), tz: -new Date().getTimezoneOffset(), adj: S.adj, sudah, siap: S.siap, wkt: S.wkt, hbs: S.hbs, jeda: 20, sisa: 15 };
}
const kirimPush = async (aksi, token, isi) => { const j = await (await fetch(PUSH.url, { method: 'POST', body: JSON.stringify({ aksi, token, ...isi }), keepalive: true })).json(); if (!j.ok) throw new Error(j.salah || 'server'); };
async function tokenPush() {
  if (!window.firebase) { await muatJs('firebase/firebase-app-compat.js'); await muatJs('firebase/firebase-messaging-compat.js'); }
  if (!firebase.apps.length) firebase.initializeApp(PUSH.fb);
  return firebase.messaging().getToken({ vapidKey: PUSH.vapid, serviceWorkerRegistration: await navigator.serviceWorker.ready });
}
async function daftarPush(aksi) { const token = await tokenPush(), isi = isiPush(); await kirimPush(aksi, token, isi); ingat('push', JSON.stringify({ token, isi: JSON.stringify(isi), at: Date.now() })); }
let pushT = 0;
/** Memberi tahu server kalau lokasi, setelan, atau tanda sholat berubah; paling lama sehari sekali tokennya diperbarui. */
function sinkronPush() {
  const p = pushAktif(); if (!p || !S.loc) return; clearTimeout(pushT);
  if (p.isi !== JSON.stringify(isiPush()) || Date.now() - p.at > 864e5) pushT = setTimeout(() => daftarPush('daftar').catch(e => console.warn('push', e)), 800);
}
function lembarIngat() {
  const z = izinNotif(), p = pushAktif(), bisa = pushBisa() && !(IOS && !TERPASANG);
  buka(`<div class="in" id="popingat"><h2>Aktifkan pengingat sholat</h2>${S.loc ? '' : '<p>Atur lokasi dulu supaya jamnya tepat.</p><button class="main" data-a="set">Atur lokasi</button>'}
<section><b>Lewat notifikasi</b><p class="mut">${z === 'denied' ? 'Izin notifikasi ditolak. Nyalakan lewat Pengaturan HP, Notifikasi, Qodho Sholat.' : !bisa ? IOS && !TERPASANG ? 'Pasang dulu ke layar utama, lalu buka dari ikonnya.' : 'Browser ini belum mendukung. Pakai Kalender di bawah.' : 'Muncul 20 menit sebelum waktu sholat, saat waktunya masuk, dan saat hampir habis, walau aplikasi tertutup.'}</p>${!bisa || z === 'denied' ? '' : p ? '<b>✓ Aktif</b><div class="chips"><button data-a="ujipush">Kirim percobaan</button><button data-a="matipush">Matikan</button></div>' : `<button ${S.loc ? 'class="main"' : 'disabled'} data-a="mintanotif">Aktifkan notifikasi</button><p class="mut">Perkiraan lokasi dan tanda sudah sholat dikirim ke server pengingat supaya jamnya tepat. Catatan qodho dan alasannya tidak ikut dikirim.</p>`}</section>
<section><b>Lewat Kalender</b><p class="mut">Cadangan kalau notifikasi tidak bisa dipakai. Berlaku 60 hari, lalu bisa ditambah lagi.</p><button ${S.loc ? bisa && z !== 'denied' ? '' : 'class="main"' : 'disabled'} data-a="kalender">Tambahkan jadwal ke Kalender</button></section><button class="plain" data-a="nantiingat">Tutup</button></div>`);
}
function kalenderSholat(hari = 60) {
  const u = d => d.toISOString().replace(/[-:]|\.\d{3}/g, ''), k = u(new Date()), o = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Qodho Sholat//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Jadwal Sholat'];
  for (let i = 0; i < hari; i++) { const d = geser(new Date(), i), t = waktu(d); for (const [p] of P) if (S.on[p] && t[p] > new Date()) o.push('BEGIN:VEVENT', `UID:${key(d)}-${p}@qodho-sholat`, 'DTSTAMP:' + k, 'DTSTART:' + u(t[p]), 'DTEND:' + u(new Date(+t[p] + 6e5)), `SUMMARY:Waktu ${nama(p, d)}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:Telah masuk waktu ${nama(p, d)}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT'); }
  return o.concat('END:VCALENDAR', '').join('\r\n');
}
function ajak() {
  if (!W || dlg.open || azanNow) return;
  if (!TERPASANG) { if (Date.now() - (ingat('pasang-nanti') || 0) > 864e5) lembarPasang(); }
  else if (!ingat('ingat-beres') && Date.now() - (ingat('ingat-nanti') || 0) > 6048e5) lembarIngat();
}

// ---------- pembaruan ----------
let baru = null;
// Popup pembaruan muncul sendiri: diperiksa saat dibuka, saat kembali ke aplikasi, dan tiap 30 menit.
let antre = null, pernah = {}, cekAkhir = 0;
const cekOtomatis = jeda => { if (!(N || W) || azanNow || Date.now() - cekAkhir < jeda) return; cekAkhir = Date.now(); N ? N.cekBaru(false) : cekWeb(false); };
function tampilAntre() {
  if (!antre || dlg.open || azanNow || !ready || document.hidden || tab === 'lainnya' && /^(buku|surah|hal|doa)/.test(sub || '')) return;
  const j = antre; let tunda = 0; try { tunda = Number(localStorage.getItem('nanti-' + j.kode)) || 0; } catch { }
  if (Date.now() - Math.max(tunda, pernah[j.kode] || 0) < 216e5) return;
  antre = null; lembarBaru(j);
}
window.onUpdate = (j, manual) => {
  if (!j) { if (manual) toast(manual); return; }
  if (dlg.querySelector('#popbaru') && dlg.open) return;
  baru = j; if (manual) return lembarBaru(j);
  antre = j; tampilAntre();
};
function lembarBaru(j) {
  baru = j; pernah[j.kode] = Date.now();
  buka(`<div class="in" id="popbaru"><div><h2>Versi ${esc(j.nama)} sudah ada</h2><p class="mut">Versi terpasang ${esc(N ? N.versi() : W.nama)}</p></div><div><b>Yang baru</b><ul>${(j.baru || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><p class="mut">Catatan qodhomu tetap tersimpan.</p><p id="pesanbaru" role="status" hidden></p><button class="main" data-a="perbarui">Perbarui sekarang</button><button id="lewatbrowser" data-a="lewatbrowser" hidden>Unduh lewat browser</button><button class="plain" data-a="nanti">Nanti saja</button></div>`);
}
async function cekWeb(manual) {
  try {
    const j = await (await fetch('versi.json?t=' + Date.now(), { cache: 'no-store' })).json();
    window.onUpdate(j.kode > W.kode ? j : null, manual ? 'Aplikasimu sudah versi terbaru' : null);
  } catch { if (manual) toast('Belum bisa memeriksa pembaruan. Periksa internet, lalu coba lagi.'); }
}
async function pasangWeb() {
  try {
    const g = await navigator.serviceWorker.getRegistration(); if (!g) return location.reload();
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    await g.update(); const w = g.installing || g.waiting; if (!w) return location.reload();
    const jalan = () => w.state === 'installed' && w.postMessage('pakai');
    w.addEventListener('statechange', () => w.state === 'redundant' ? onProgress(0, 'Pembaruan belum berhasil. Periksa internet, lalu coba lagi.') : jalan()); jalan();
  } catch { onProgress(0, 'Pembaruan belum berhasil. Periksa internet, lalu coba lagi.'); }
}
window.onProgress = (p, gagal, kode) => {
  const b = $('#popbaru .main'), n = $('#pesanbaru'); if (!b) { if (gagal) toast(gagal); return; }
  const lanjut = p === 101; b.disabled = !gagal && !lanjut; b.dataset.a = lanjut ? 'pasangulang' : 'perbarui';
  b.textContent = lanjut ? 'Buka pemasang lagi' : gagal ? 'Coba lagi' : p < 100 ? `Mengunduh ${p}%` : 'Memasang…';
  n.hidden = !gagal && !lanjut; $('#lewatbrowser').hidden = !N?.browser || (!gagal && !lanjut);
  n.textContent = (lanjut ? 'Pemasang Android sudah dibuka. Kalau diminta, izinkan Qodho Sholat memasang aplikasi, lalu tekan Update.' : gagal || '') + (kode ? ` (kode ${kode})` : '');
};

// ---------- lembar isian ----------
const dlg = $('#dlg');
const buka = h => { dlg.innerHTML = '<button type="button" class="silang" data-a="tutuplembar" aria-label="Tutup">' + svg('M6 6l12 12M18 6L6 18') + '</button>' + h; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; catatRiwayat(); };
const tutup = () => dlg.close();
/* Lembar yang ditutup turun halus lewat salinannya, jadi alur penutupan tetap seketika. */
dlg.close = () => {
  if (dlg.open && !tenang.matches && dlg.animate) {
    const k = document.createElement('div'), s = dlg.cloneNode(true), y = dlg.scrollTop; k.className = 'bayang'; k.inert = true; k.append(s);
    s.removeAttribute('id'); s.querySelectorAll('[id]').forEach(e => e.id === 'toast' ? e.remove() : e.id !== 'popbaru' && e.removeAttribute('id')); document.body.append(k); s.scrollTop = y;
    anim(k, [{ background: '#000a' }, { background: '#0000' }], { duration: 200, fill: 'both' }); anim(s, [{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)', fill: 'both' }); setTimeout(() => k.remove(), 200);
  }
  HTMLDialogElement.prototype.close.call(dlg);
};
const toast = t => { const e = toast.e ||= $('#toast'); (dlg.open ? dlg : document.body).append(e); e.textContent = t; e.hidden = false; clearTimeout(toast.x); toast.x = setTimeout(() => e.hidden = true, 3500); };
const inputWaktu = d => key(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
// Pemilih tanggal dan jam buatan sendiri. Nilai disimpan di input tersembunyi: YYYY-MM-DD atau YYYY-MM-DDTHH:MM.
const isiTgl = v => { const [d, j] = v.split('T'); return `<span>${tgl(day(d))}${j ? ', ' + j.replace(':', '.') : ''}<small>${tglH(day(d))}</small></span>${svg('M6 5h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2zM4 10h16M8 3v4M16 3v4')}`; };
const pilihTgl = (id, label, v, max = '') => `<div class="lab">${label}<div class="tg"><input type="hidden" id="${id}" value="${v}" data-awal="${v}" data-max="${max}"><button type="button" class="kotak" data-a="bukatgl" aria-expanded="false" aria-label="${label}, ubah tanggal">${isiTgl(v)}</button><div class="pop" hidden></div></div></div>`;
function gambarTgl(t) {
  const i = t.querySelector('input'), [d, j] = i.value.split('T'), max = i.dataset.max, b = new Date((t.dataset.b ||= d.slice(0, 7)) + '-01T00:00'), jml = new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate(), maju = !max || t.dataset.b < max.slice(0, 7), h = hijri(new Date(b.getFullYear(), b.getMonth(), 15));
  t.querySelector('.kotak').innerHTML = isiTgl(i.value);
  const setel = (k, n, v) => `<div><button type="button" data-a="gjam" data-v="${k}:-${n}" aria-label="Kurangi ${k}">−</button><b>${v}</b><button type="button" data-a="gjam" data-v="${k}:${n}" aria-label="Tambah ${k}">+</button><small>${k}</small></div>`;
  t.querySelector('.pop').innerHTML = `<div class="row"><button type="button" class="plain" data-a="gbln" data-v="-1" aria-label="Bulan sebelumnya">${svg('M15 5l-7 7 7 7')}</button><b style="text-align:center">${BULAN[b.getMonth()]} ${b.getFullYear()}<small>${h ? BH[h.m] + ' ' + h.y + ' H' : ''}</small></b><button type="button" class="plain" data-a="gbln" data-v="1" aria-label="Bulan berikutnya" ${maju ? '' : 'disabled'}>${svg('M9 5l7 7-7 7')}</button></div><div class="kal">${['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(x => `<span>${x}</span>`).join('')}${'<i></i>'.repeat(b.getDay())}${[...Array(jml)].map((_, n) => { const x = new Date(b.getFullYear(), b.getMonth(), n + 1), k = key(x); return `<button type="button" data-a="gtgl" data-v="${k}" aria-pressed="${k === d}" ${max && k > max ? 'disabled' : ''} aria-label="${tgl(x)}">${n + 1}<small>${hijri(x)?.d ?? ''}</small></button>`; }).join('')}</div>${j ? `<div class="jam">${setel('jam', 1, j.slice(0, 2))}<b class="ttk">.</b>${setel('menit', 5, j.slice(3))}</div><button type="button" data-a="bukatgl">Selesai</button>` : ''}`;
}
const segmen = (nama, nilai, o) => `<div class="seg" role="group">${o.map(([v, t]) => `<button type="button" data-a="${nama}" data-v="${v}" aria-pressed="${v === nilai}">${t}</button>`).join('')}</div>`;
/** Pilihan alasan; "Lainnya" membuka kolom ketik. */
const alasanLain = r => !!r && !ALASAN.includes(r);
const tombolAlasan = r => `<div class="als" role="group" aria-label="Alasan">${[...ALASAN.map(x => [x, x, x === r]), ['*', 'Lainnya', alasanLain(r)]].map(([v, t, y]) => `<button type="button" data-a="alasan" data-v="${v}" aria-pressed="${y}"><i></i>${t}</button>`).join('')}</div>`;
const kolomAlasan = r => `<input id="cr" maxlength="60" autocomplete="off" placeholder="Tulis alasannya" aria-label="Alasan lainnya" value="${alasanLain(r) && r !== 'Lainnya' ? esc(r) : ''}" ${alasanLain(r) ? '' : 'hidden'}>`;
const pilihAlasan = r => `<div class="lab">Alasan${tombolAlasan(r)}${kolomAlasan(r)}</div>`;
const ambilAlasan = f => { const v = f.querySelector('[data-a=alasan][aria-pressed=true]')?.dataset.v || ''; return v === '*' ? $('#cr').value.trim() || 'Lainnya' : v; };
/* Daftar sholat di lembar Catat dan Ubah: centang di kiri, alasan tiap sholat di kanan.
   isi = { sholat: alasan } yang dicentang, lama = alasan sholat yang centangnya dilepas, buka = pilihan alasan yang terbuka. */
let DS = { pil: [], isi: {}, lama: {}, buka: '' };
const gbr = (d, w, s) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const daftarSholat = (pil, isi, d) => { DS = { pil, isi, lama: {}, buka: '', d, pisah: false }; return `<div class="gab" id="gab">${isiGab()}</div>`; };
const belumMasuk = k => (waktu(day(DS.d))?.[k] || 0) > new Date(); // sholat yang belum masuk waktunya tidak bisa dicatat
const bisaDicatat = () => DS.pil.filter(([k]) => !belumMasuk(k));
const teksPenuh = () => { const n = bisaDicatat().length; return n === 5 ? 'Satu hari penuh, 5 waktu' : n ? `Semua yang sudah masuk, ${n} waktu` : 'Belum ada yang masuk waktunya'; };
const sakelarPenuh = () => `<label class="check penuh" for="penuh"><span id="tpenuh"></span><input type="checkbox" id="penuh"></label>`;
// Kalau semua alasannya sama dan tidak sedang dibedakan (DS.pisah), alasan satuan disembunyikan.
// Baris "Alasan untuk semua" (DS.buka = '@') muncul kalau yang dicentang lebih dari satu.
function isiGab() {
  const al = Object.values(DS.isi), ms = al.length > 1, sama = al.every(x => x === al[0]) ? al[0] : '', o = DS.buka === '@' && ms, rgk = ms && sama && !DS.pisah, t = sama || (al.every(Boolean) ? 'Berbeda-beda' : 'Pilih alasan');
  if (!ms && DS.buka === '@') DS.buka = '';
  return (ms ? `<div><div class="br"><b class="smw">Alasan untuk semua</b><button type="button" class="sb${t === 'Pilih alasan' ? ' ks' : ''}" data-a="bukaalasan" data-v="@" aria-expanded="${o}" aria-label="Alasan untuk semua: ${esc(t)}"><span>${esc(t)}</span>${gbr(o ? 'M6 14.500l6-6 6 6' : 'M6 9.500l6 6 6-6', 18, 2)}</button></div>${o ? tombolAlasan(sama) + kolomAlasan(sama) : rgk ? '<button type="button" class="bd" data-a="bedakan">Bedakan tiap sholat</button>' : ''}</div>` : '') + DS.pil.map(([k]) => {
    const n = nama(k, day(DS.d)), y = k in DS.isi, r = DS.isi[k], b = DS.buka === k;
    if (!y && belumMasuk(k)) return `<div><div class="br"><button type="button" class="ct blm" disabled><i></i>${n}</button><span class="nt">Belum waktunya</span></div></div>`;
    return `<div><div class="br"><button type="button" class="ct" data-a="pilih" data-v="${k}" aria-pressed="${y}"><i>${gbr('M5 12.500l4.500 4.500L19 7.500', 16, 3)}</i>${n}</button>${y && !rgk ? `<button type="button" class="sb${r ? '' : ' ks'}" data-a="bukaalasan" data-v="${k}" aria-expanded="${b}" aria-label="Alasan ${n}: ${esc(r || 'belum dipilih')}"><span>${esc(r || 'Pilih alasan')}</span>${gbr(b ? 'M6 14.500l6-6 6 6' : 'M6 9.500l6 6 6-6', 18, 2)}</button>` : ''}</div>${b ? tombolAlasan(r) + kolomAlasan(r) : ''}</div>`;
  }).join('');
}
function segarGab() { $('#gab').innerHTML = isiGab(); const f = $('#penuh'); if (f) { const a = bisaDicatat(); f.checked = a.length > 0 && a.every(([k]) => k in DS.isi); f.disabled = !a.length; $('#tpenuh').textContent = teksPenuh(); } }
const pilihanDS = () => P.filter(([k]) => k in DS.isi).map(([k]) => k);
function lembarCatat(d, p) {
  d ||= key(hariUntuk('isya')); // lewat tengah malam masih menghitung hari kemarin sampai Subuh
  buka(`<form id="fcatat"><h2>Catat sholat tertinggal</h2>${pilihTgl('cd', 'Hari', d, key(new Date()))}<div class="lab">Sholat${sakelarPenuh()}${daftarSholat(P, p ? { [p]: '' } : {}, d)}</div><button class="main">Simpan</button><button type="button" class="plain" data-a="tutup">Batal</button></form>`); segarGab();
}
function lembarQodho(id) {
  const m = S.missed.find(x => x.id === id); if (!m) return;
  buka(`<form id="fqodho" data-id="${esc(id)}"><div><h2>Qodho ${namaM(m)}</h2><p class="mut">Tertinggal ${tgl(day(m.d))}${namaM(m) === 'Jumat' ? '. Diganti dengan Dzuhur 4 rakaat.' : ''}</p></div><div class="card">${niat(m.p)}</div>${pilihTgl('qw', 'Kapan diqodho', inputWaktu(new Date()), key(new Date()))}<button class="main">Sudah aku qodho</button><button type="button" class="plain" data-a="tutup">Batal</button></form>`);
}
function lembarQodhoHari(h) {
  const x = S.missed.filter(m => m.d === h && !m.q);
  buka(`<form id="fqhari" data-d="${h}"><div><h2>Qodho ${x.length} sholat</h2><p class="mut">Tertinggal ${tgl(day(h))}, ${tglH(day(h))}</p></div><p>${x.map(namaM).join(', ')}</p>${pilihTgl('qh', 'Kapan diqodho', inputWaktu(new Date()), key(new Date()))}<button class="main">Semua sudah aku qodho</button><button type="button" class="plain" data-a="tutup">Batal</button></form>`);
}
function lembarUbahHari(h) {
  const x = S.missed.filter(m => m.d === h), blm = x.filter(m => !m.q), sdh = x.filter(m => m.q), pil = P.filter(([k]) => !sdh.some(m => m.p === k));
  buka(`<form id="fuhari" data-d="${h}"><h2>Ubah ${tgl(day(h))}</h2>${pilihTgl('cd', 'Hari', h, key(new Date()))}<div class="lab">Sholat yang tertinggal${sdh.length ? '' : sakelarPenuh()}${daftarSholat(pil, Object.fromEntries(blm.map(m => [m.p, m.r])), h)}${sdh.length ? `<span class="mut">${sdh.map(namaM).join(', ')} sudah diqodho. Untuk mengubahnya, ketuk bulatannya di Riwayat.</span>` : ''}</div><button class="main">Simpan perubahan</button><button type="button" data-a="hapushari" data-v="${h}">Hapus catatan hari ini</button><button type="button" class="plain" data-a="tutup">Batal</button></form>`);
  $('[data-a=hapushari]').textContent = 'Hapus catatan ' + tgl(day(h)); segarGab();
}
function lembarUbah(id) {
  const m = S.missed.find(x => x.id === id); if (!m) return;
  buka(`<form id="fubah" data-id="${esc(id)}"><h2>${judulM(m)}</h2>${pilihAlasan(m.r)}${m.q ? pilihTgl('uq', 'Kapan diqodho', inputWaktu(new Date(m.q)), key(new Date())) : ''}<button class="main">Simpan</button>${m.q ? `<button type="button" data-a="belum" data-v="${esc(id)}">Tandai belum diqodho</button>` : `<button type="button" data-a="qodho" data-v="${esc(id)}">Sudah diqodho</button>`}<button type="button" data-a="hapus" data-v="${esc(id)}">Hapus catatan</button><button type="button" class="plain" data-a="tutup">Batal</button></form>`);
}
function lembarLama() {
  const T = P.map(([p]) => S.old.total[p] || 0), sama = T.every(n => n === T[0]), ket = S.old.log.length ? '<p class="mut">Termasuk yang sudah kamu qodho di sini.</p>' : '';
  buka(`<form id="flama" data-mode="${sama ? 'hari' : 'sholat'}"><h2>Utang lama</h2><div class="seg" role="group">${[['hari', 'Per hari'], ['sholat', 'Per sholat']].map(([k, t]) => `<button type="button" data-a="modelama" data-v="${k}" aria-pressed="${(k === 'hari') === sama}">${t}</button>`).join('')}</div>
<div class="sb2" data-isi="hari" ${sama ? '' : 'hidden'}><p>Berapa hari penuh yang tertinggal?</p><div class="bsr"><button type="button" data-a="geserlama" data-v="-1" aria-label="Kurangi satu hari">−</button><input type="number" inputmode="numeric" min="0" max="99999" id="l-semua" placeholder="0" value="${sama && T[0] ? T[0] : ''}" aria-label="Jumlah hari"><button type="button" data-a="geserlama" data-v="1" aria-label="Tambah satu hari">+</button></div><p class="mut" id="l-ket"></p>${ket}</div>
<div class="sb2" data-isi="sholat" ${sama ? 'hidden' : ''}><p>Berapa hari yang tertinggal di tiap sholat?</p><div class="gr5">${P.map(([p, n], k) => `<label for="l-${p}">${n}<input type="number" inputmode="numeric" min="0" max="99999" id="l-${p}" value="${T[k]}"></label>`).join('')}</div>${ket}</div>
<button class="main">Simpan</button><button type="button" class="plain" data-a="tutup">Batal</button></form>`);
  ketLama();
}
const angkaLama = id => Math.min(99999, Math.max(0, Math.floor(Number($('#l-' + id).value) || 0)));
/** Keterangan di tab Per hari, dan huruf yang mengecil kalau angkanya panjang. */
function ketLama() {
  const v = $('#l-semua').value, ada = P.filter(([p]) => S.old.total[p]), beda = v !== '' && ada.length && P.some(([p]) => (S.old.total[p] || 0) !== angkaLama('semua'));
  $('#l-ket').textContent = (v === '' ? 'Subuh, Dzuhur, Ashar, Maghrib, dan Isya langsung terisi jumlah yang sama.' : `Subuh, Dzuhur, Ashar, Maghrib, dan Isya langsung terisi ${angkaLama('semua')} hari.`) + (beda ? ` Isian sebelumnya (${ada.map(([p, n]) => n + ' ' + S.old.total[p]).join(', ')}) akan diganti.` : '');
  for (const [p] of P) { const e = $('#l-' + p); e.dataset.n = Math.min(5, e.value.length); }
}
let suaraOn = false; const au = N ? null : new Audio('azan.mp3'); if (au) au.preload = 'none';
function lembarSet() {
  const iz = N ? JSON.parse(N.perms()) : null;
  buka(`<div class="in"><h2>Pengaturan</h2>
<section><label for="nama"><b>Profil</b><span class="mut" style="display:block;margin:4px 0 8px">Nama untuk salam di Beranda, boleh dikosongkan</span><input id="nama" maxlength="30" autocomplete="off" placeholder="Nama panggilan" value="${esc(S.nama)}"></label></section>
<section><b>Lokasi: ${S.loc ? esc(S.loc.name) : 'belum diatur'}</b><button class="main" data-a="gps">Deteksi lokasi otomatis</button>${S.auto ? '<p class="mut">Lokasi diperbarui otomatis setiap aplikasi dibuka</p>' : ''}<button data-a="kota">Pilih kota atau kecamatan</button><p class="mut">Jam mengikuti zona waktu ${N ? 'HP' : 'perangkat'} ini</p></section>
<section><b>Azan</b>${P.map(([p, n]) => `<div class="row"><span>${n}</span>${segmen('mode-' + p, !S.on[p] ? 'x' : S.snd[p] ? 'a' : 'l', [['a', 'Suara'], ['l', 'Layar'], ['x', 'Mati']])}</div>`).join('')}${[['a', 'Suara: layar azan tampil penuh dan azannya berbunyi.'], ['l', 'Layar: layar azan tampil penuh tanpa suara.'], ['x', 'Mati: layar azan tidak muncul.']].filter(([k]) => P.some(([p]) => (!S.on[p] ? 'x' : S.snd[p] ? 'a' : 'l') === k)).map(([, t]) => `<p class="mut">${t}</p>`).join('')}
<label for="vol"><span class="row"><span>Volume azan</span><span id="volt">${S.vol}%</span></span><input type="range" id="vol" min="0" max="100" step="5" style="--p:${S.vol}%" value="${S.vol}"></label>${bisaPelan() ? `<label for="volk"><span class="row"><span class="dua">Saat azan dikecilkan<small class="mut">Dihitung dari volume azan</small></span><span id="volkt">${S.volk}%</span></span><input type="range" id="volk" min="5" max="80" step="5" style="--p:${(S.volk - 5) / .75}%" value="${S.volk}"></label>` : ''}
${N ? `<p class="mut">Volume 100% mengikuti volume alarm HP. Saat azan tampil, tombol volume HP juga bisa dipakai.</p><p>Suara: <b>${esc(N.soundName() || 'Azan Irama Takbir')}</b></p><button data-a="uji">Coba azan 10 detik lagi</button><button data-a="suara">Pakai suara lain dari HP</button>${N.soundName() ? '<button data-a="bawaan">Pakai Azan Irama Takbir lagi</button>' : ''}` : `<button data-a="suaraweb">${suaraOn ? 'Suara aktif, ketuk untuk mematikan' : 'Aktifkan suara azan'}</button><button data-a="ujiweb">Coba azan sekarang</button>${IOS ? '<p class="mut">Di iPhone, volume mengikuti tombol volume di samping HP</p>' : ''}<p class="mut">Di versi web, azan hanya muncul selama halaman ini terbuka, dan suara perlu diaktifkan setiap kali halaman dibuka</p>`}</section>
${N ? `<section><b>Izin supaya azan tampil penuh</b>${[['notif', 'Notifikasi'], ['full', 'Notifikasi layar penuh'], ['overlay', 'Tampil di atas aplikasi lain'], ['alarm', 'Alarm tepat waktu'], ['battery', 'Tanpa batasan baterai'], ['dnd', 'Azan saat Jangan ganggu']].map(([k, n]) => `<div class="row"><span>${n}</span>${iz[k] ? '<b>✓ Aktif</b>' : `<button data-a="izin" data-v="${k}">${k === 'dnd' ? 'Atur' : 'Izinkan'}</button>`}</div>`).join('')}${iz.dnd !== false ? '' : '<p class="mut">Jangan ganggu di HP-mu membisukan alarm, jadi azan tidak terdengar. Ketuk Atur, buka pengecualian suara, lalu nyalakan Alarm.</p>'}${iz.battery ? '' : '<p class="mut">Kalau yang terbuka halaman info aplikasi, pilih Baterai, lalu pilih Tidak dibatasi.</p>'}</section>` : ''}
<section><b>Koreksi jadwal (menit)</b><p class="mut">Kalau berbeda dengan masjid di dekatmu</p><div class="five">${P.map(([p, n]) => `<label for="adj-${p}" style="font-size:13px">${n}<input style="padding:0 4px;text-align:center" type="number" min="-30" max="30" id="adj-${p}" data-adj="${p}" value="${S.adj[p] || 0}"></label>`).join('')}</div></section>
<section><label class="check" for="ask">${N ? 'Tanya sholat yang belum ditandai, juga lewat notifikasi' : 'Tanya sholat yang belum ditandai'}<input type="checkbox" id="ask" ${S.ask ? 'checked' : ''}></label><label class="check" for="oto"><span class="dua">Catat otomatis yang belum ditandai<small class="mut">Setiap jam 09.00, sholat kemarin yang belum ditandai masuk daftar tertinggal</small></span><input type="checkbox" id="oto" ${S.oto ? 'checked' : ''}></label><label class="check" for="jeda"><span class="dua">Jeda sementara<small class="mut">Misalnya saat haid. Tidak ada yang dicatat sampai jeda dimatikan</small></span><input type="checkbox" id="jeda" ${S.jeda ? 'checked' : ''}></label>${N ? `<label class="check" for="htg">Tampilkan hitung mundur di bar notifikasi<input type="checkbox" id="htg" ${S.htg ? 'checked' : ''}></label><label class="check" for="bar">Tampilkan sisa qodho di bar notifikasi<input type="checkbox" id="bar" ${S.bar ? 'checked' : ''}></label>` : ''}${N || pushAktif() ? `<label class="check" for="siap">Ingatkan 20 menit sebelum waktu sholat<input type="checkbox" id="siap" ${S.siap ? 'checked' : ''}></label><label class="check" for="wkt">Beri tahu saat waktu sholat masuk<input type="checkbox" id="wkt" ${S.wkt ? 'checked' : ''}></label><label class="check" for="hbs">Ingatkan 15 menit sebelum waktu sholat habis<input type="checkbox" id="hbs" ${S.hbs ? 'checked' : ''}></label>${N ? `<label class="check" for="lyr">Tampilkan pengingat sholat layar penuh<input type="checkbox" id="lyr" ${S.penuh ? 'checked' : ''}></label>` : ''}` : ''}</section>
<section><b>Geser tanggal Hijriah (hari)</b>${segmen('hadj', String(S.hadj), [['-2', '−2'], ['-1', '−1'], ['0', '0'], ['1', '+1'], ['2', '+2']])}<p class="mut">Hari ini ${tglH(new Date())}</p></section>
<section><b>Cadangan data</b><button data-a="ekspor">Simpan cadangan ke file</button><button data-a="imporklik">Pulihkan dari file</button><input type="file" id="impor" accept=".json,application/json,text/plain" hidden></section>
<button class="plain" data-a="tutup">Tutup</button></div>`);
}
const segar = () => { const y = dlg.scrollTop; lembarSet(); dlg.scrollTop = y; };
function terima(teks) {
  let o; try { o = JSON.parse(teks); } catch { }
  if (!o || !Array.isArray(o.missed) || !o.old) return toast('File ini bukan cadangan Qodho Sholat.');
  calon = rapikan(o);
  buka(`<div class="in"><h2>Pulihkan cadangan?</h2><p>Cadangan berisi ${calon.missed.length} catatan sholat dan ${calon.old.log.length} qodho utang lama. Catatan yang ada sekarang (${S.missed.length}) akan diganti.</p><button class="main" data-a="pulihkan">Ganti dengan cadangan</button><button class="plain" data-a="tutup">Batal</button></div>`);
}
let cariK = '';
const daftarK = () => { const jr = k => S.loc ? Math.hypot(k.lat - S.loc.lat, k.lng - S.loc.lng) : 0, p = t => t.toLowerCase().replace(/[^a-z0-9]/g, ''), c = p(cariK), a = KOTA.filter(k => c ? p(k.name + k.prov).includes(c) : k.besar), n = a.sort((x, y) => c ? (p(y.name).startsWith(c) - p(x.name).startsWith(c)) || y.besar - x.besar || jr(x) - jr(y) : 0);
  return n.slice(0, 60).map(k => baris('pilihkota', KOTA.indexOf(k), k.name, k.prov, S.loc && !S.auto && S.loc.lat === k.lat && S.loc.lng === k.lng ? '✓' : '')).join('') + (n.length > 60 ? '<p class="mut" style="padding-top:12px">Ketik nama kota atau kecamatan untuk mencari yang lain.</p>' : n.length ? '' : '<p class="mut">Tidak ditemukan. Coba deteksi otomatis atau nama kecamatan terdekat.</p>'); };
function lembarKota() { cariK = ''; buka(`<div class="in kota"><div class="row"><h2>Pilih lokasi</h2><button class="plain" data-a="set">Kembali</button></div><input type="search" id="carik" placeholder="Cari kota atau kecamatan" aria-label="Cari kota atau kecamatan" autocomplete="off"><button class="main" data-a="gps">Deteksi lokasi otomatis</button><div id="daftark">${daftarK()}</div><p class="mut">Data tempat: GeoNames (CC BY 4.0)</p></div>`); }
let calon = null;
window.onImport = terima; window.pesan = toast;
window.reload = () => { if (N) { muatNative(); if (dlg.open && dlg.querySelector('[data-a=izin],[data-a=uji]')) { const y = dlg.scrollTop; lembarSet(); dlg.scrollTop = y; } if (S.auto) N.requestLocation(); cekOtomatis(6e4); } };
document.addEventListener('visibilitychange', () => { if (W && !document.hidden) cekOtomatis(6e4); });
window.onSound = () => { if (dlg.open && dlg.querySelector('[data-a=uji]')) lembarSet(); };
window.onLocation = (lat, lng) => {
  if (lat == null) return toast('Lokasi tidak didapat. Nyalakan GPS dan izinkan lokasi, atau pilih kota.');
  const jauh = KOTA.map(k => ({ k, j: Math.hypot(k.lat - lat, (k.lng - lng) * Math.cos(lat * Math.PI / 180)) * 111 })).sort((a, b) => a.j - b.j), dekat = jauh.find(x => x.k.besar && x.j < 12) || jauh[0];
  const nama = dekat.j < 12 ? dekat.k.name : dekat.j < 60 ? 'Sekitar ' + dekat.k.name : 'Lokasi saya', diam = S.auto && S.loc, form = dlg.open && dlg.querySelector('[data-a=gps]');
  if (diam && S.loc.name === nama && Math.abs(S.loc.lat - lat) < .01 && Math.abs(S.loc.lng - lng) < .01) { if (form) { lembarSet(); toast('Lokasi sudah sesuai: ' + nama); } return; }
  S.loc = { name: nama, lat, lng }; S.auto = true; save(); if (form) lembarSet(); if (!diam || form) toast('Lokasi diatur: ' + nama);
};
const mintaLokasi = () => { if (N) return N.requestLocation(); if (!navigator.geolocation) return window.onLocation(null); navigator.geolocation.getCurrentPosition(g => window.onLocation(g.coords.latitude, g.coords.longitude), () => toast('Browser tidak memberi lokasi. Pilih kota dari daftar.'), { timeout: 15000 }); };

// ---------- azan ----------
let azanNow = null, ikut = 0, tunda = null, cek = Date.now();
const posisi = () => N ? N.pos() : au.paused ? -1 : au.currentTime * 1000;   // -1: tidak berbunyi, -2: suara lain
// Latar layar azan dan layar notifikasi: masjid yang sama di semua tema, warnanya mengikuti waktu. Sampul Al-Qur'an tetap memakai ART.
const MASJID = (a, b) => `<path d="M0 1000V664H58V566H54V558H58V538L68 514L78 538V558H82V566H78V664H104V640C104 610 158 592 195 540C232 592 286 610 286 640V664H312V566H308V558H312V538L322 514L332 538V558H336V566H332V664H390V1000Z" fill="${a}"/><g class="lentera" fill="${b}"><path d="M194 540V526H196V540ZM199 510A8 8 0 1 0 203 522A6.500 6.500 0 1 1 199 510Z"/><path d="M186 664V640Q186 630 195 622Q204 630 204 640V664ZM150 664V648Q150 641 156 636Q162 641 162 648V664ZM228 664V648Q228 641 234 636Q240 641 240 648V664Z" opacity=".85"/><path d="M65 584V576Q65 573 68 570Q71 573 71 576V584ZM319 584V576Q319 573 322 570Q325 573 325 576V584Z" opacity=".85"/></g>`;
const latarPenuh = m => { const g = ART[m][1].replace(/<path d="M0 1000V610[^>]*>(<\/path>)?/, ''), isi = { pagi: `<g transform="translate(0 22)">${MASJID('#BCD2BB', '#2F6148')}</g>`, siang: `<clipPath id="sM"><path d="M36 1002V302C36 200 126 170 195 80C264 170 354 200 354 302V1002Z"/></clipPath><g clip-path="url(#sM)">${MASJID('#1A5041', '#E3BD62')}</g><g class="lentera" stroke="#E3BD62" stroke-width="1.600" fill="none" stroke-linejoin="round"><path d="M195 80V150"/><circle cx="195" cy="154" r="4"/><path d="M195 158L179 178H211Z" fill="#E3BD62"/><path d="M181 178L176 190V216L184 230H206L214 216V190L209 178Z" fill="#E3BD62" fill-opacity=".22"/><path d="M188 178V230M202 178V230M176 203H214"/><path d="M186 230H204L200 238H190Z" fill="#E3BD62"/><path d="M195 238V248"/></g><circle class="lentera" cx="195" cy="203" r="7" fill="#FFE9A8"/>`, sore: MASJID('#4A1F24', '#F2A65A'), malam: MASJID('#131D42', '#EBC56A') }; return g.replace(/<\/svg>$/, isi[m] + '</svg>'); };
const BATAS = '<svg class="batas" viewBox="0 0 150 12" aria-hidden="true"><path d="M4 6H62M88 6H146" stroke="currentColor" stroke-linecap="round"/><path d="M75 1L80 6L75 11L70 6Z" fill="currentColor"/></svg>';
const SERAMBI = '<svg class="serambi" viewBox="0 0 306 52" aria-hidden="true"><g fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-opacity=".55" stroke-width="1.2"><path d="M13 46V22Q13 12 27 4Q41 12 41 22V46Z"/><path d="M55 46V22Q55 12 69 4Q83 12 83 22V46Z"/><path d="M97 46V22Q97 12 111 4Q125 12 125 22V46Z"/><path d="M139 46V22Q139 12 153 4Q167 12 167 22V46Z"/><path d="M181 46V22Q181 12 195 4Q209 12 209 22V46Z"/><path d="M223 46V22Q223 12 237 4Q251 12 251 22V46Z"/><path d="M265 46V22Q265 12 279 4Q293 12 293 22V46Z"/></g><path d="M4 50H302" stroke="currentColor" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/></svg>';
/** Notifikasi yang tampil layar penuh (Android). jenis: siap, masuk, habis, lewat. Jawabannya dicatat oleh Layar.java. */
function layarNotif(jenis, p, at, habis, d) {
  document.documentElement.dataset.w = masa(p); const e = $('#azan'), n = nama(p, d ? day(d) : at), b = (v, t, c = '') => `<button class="${c}" data-a="layar" data-v="${v}">${t}</button>`, sdh = b('done', 'Sudah sholat', 'main');
  const ke = { siap: [at, 'Menuju ' + n], masuk: [habis, 'Sisa waktu ' + n], habis: [habis, 'Sisa waktu ' + n] }[jenis], sisa = () => ke ? Math.max(0, Math.ceil((ke[0] - Date.now()) / 1e3)) : 0;
  const [sub, pukul, besar, ket, tombol] = {
    siap: ['Persiapan sholat', jam(at), () => sisa() ? '' : 'Sudah masuk waktu', 'Yuk bersiap-siap dan ambil wudhu.', b('close', 'Siap', 'main') + b('snooze', 'Ingatkan 10 menit lagi', 'lebar')],
    masuk: ['Telah masuk waktu', jam(at), () => 'Mari tunaikan sholat', 'Sholat di awal waktu lebih utama.', sdh + b('snooze', 'Ingatkan lagi') + b('close', 'Tutup')],
    habis: ['Waktu hampir habis', 'sampai ' + jam(habis), () => sisa() ? '' : 'Waktunya sudah lewat', 'Sudah sholat belum? Kalau belum, yuk segera.', sdh + b('snooze', 'Ingatkan lagi') + b('close', 'Tutup')],
    lewat: ['Sudah sholat belum?', d ? tgl(day(d)) : '', () => 'Waktunya sudah lewat', 'Tandai supaya catatanmu tetap lengkap.', sdh + b('lewat', 'Tertinggal') + b('close', 'Nanti saja')] }[jenis];
  e.hidden = false; e.innerHTML = latarPenuh(masa(p)) + `<div class="t"><p class="sub">${sub}</p><h1>${n}</h1><p class="pukul">${pukul}</p>${BATAS}<p class="wkt"></p><p class="ket">${ket}</p></div><div class="hm"></div><div class="b">${tombol}</div>`;
  // Hitung mundur mengisi tanah lapang di bawah masjid; di layar pendek pindah ke dalam lingkaran.
  const hm = $('#azan .hm'); hm.style.bottom = $('#azan .b').offsetHeight - 22 + 'px'; const muat = hm.offsetHeight >= 54;
  const isi = () => { const x = sisa(), z = v => String(v).padStart(2, '0'), t = x ? (x >= 3600 ? Math.floor(x / 3600) + ':' : '') + z(Math.floor(x / 60) % 60) + ':' + z(x % 60) : '';
    $('#azan .wkt').textContent = besar() || (muat ? '' : t); hm.innerHTML = !muat ? '' : t ? `<small>${ke[1]}</small><b role="timer">${t}</b>` : SERAMBI; };
  isi(); setInterval(isi, 1000);
}
/** "Tertinggal" di layar pengingat: alasannya dipilih dulu, baru dicatat. */
function lembarAlasan() {
  const n = $('#azan h1').textContent, t = $('#azan .pukul').textContent;
  buka(`<form id="flay"><div><h2>Kenapa ${n} tertinggal?</h2><p class="mut" style="margin-top:4px">${t}</p></div><div>${tombolAlasan('')}${kolomAlasan('')}</div><button class="main">Simpan</button></form>`);
}
/** iPhone tidak mengizinkan halaman web mengubah volume. */
function bisaPelan() { if (N) return true; const v = au.volume; au.volume = .5; const ya = au.volume === .5; au.volume = v; return ya; }
/** Kecilkan atau kembalikan suara azan yang sedang berkumandang; setelan volumenya tidak berubah. */
function pelankan(ya) { azanNow.pelan = ya; const v = Math.round(S.vol * (ya ? S.volk / 100 : 1)); if (N) N.azan('vol:' + v); else au.volume = (v / 100) ** 2; ikuti(); }
function layarAzan(p, at) {
  window.jedaMurattal(); document.body.classList.remove('bacaan');
  azanNow = { p, at }; document.documentElement.dataset.w = masa(p);
  const e = $('#azan'); e.hidden = false;
  e.innerHTML = latarPenuh(masa(p)) + `<div class="t"><p class="sub">Telah masuk waktu</p><h1>${nama(p, at)}</h1><p class="pukul">${jam(at)}</p>${BATAS}<div id="lafaz"><p class="ar" lang="ar"></p><p class="mut"></p></div></div><div class="b"><button class="main" data-a="azan" data-v="done">Sudah sholat</button>${bisaPelan() ? '<button id="pelan" data-a="azan" data-v="pelan">Kecilkan suara</button>' : ''}<button id="senyap"${bisaPelan() ? '' : ' class="lebar"'} data-a="azan" data-v="stop">Matikan suara</button><button data-a="azan" data-v="snooze">Ingatkan lagi</button><button data-a="azan" data-v="close">Tutup</button></div>`;
  clearInterval(ikut); ikuti(); ikut = setInterval(ikuti, 200);
}
function ikuti() {
  let ms = posisi(); const diam = ms === -1 || ms === -3, gagal = ms === -3;
  // Tanpa suara, kalimat azan tetap berjalan mengikuti jam.
  if (ms >= 0) azanNow.ms = ms, azanNow.t0 = 0; else if (diam) ms = Date.now() - (azanNow.t0 ||= Date.now() - (azanNow.ms || 0));
  const i = ms >= 0 ? LAFAZ.findLastIndex(l => l[0] * 1000 <= ms) : 6, [, ar, arti] = LAFAZ[i], tulis = ejaan(ar), [a, m] = $('#lafaz').children;
  if (a.textContent !== tulis) { a.textContent = tulis; m.textContent = arti; }
  const b = $('#senyap'), tx = gagal ? 'Suara gagal, coba lagi' : diam ? 'Nyalakan suara' : 'Matikan suara'; if (b.textContent !== tx) { b.textContent = tx; b.dataset.v = diam ? 'nyala' : 'stop'; }
  const k = $('#pelan'); if (k) { k.disabled = diam; k.textContent = azanNow.pelan ? 'Suara normal' : 'Kecilkan suara'; k.dataset.v = azanNow.pelan ? 'normal' : 'pelan'; }
}
function tutupAzan(v) {
  const a = azanNow;
  if (v === 'pelan' || v === 'normal') return pelankan(v === 'pelan');
  if (v === 'done' && !a.uji) { (S.done[key(a.at)] ||= {})[a.p] = 1; save(); }
  if (v !== 'close' && !N) { au.pause(); au.currentTime = 0; }
  if (N) N.azan(v);
  if (v === 'stop') return ikuti();
  clearInterval(ikut);
  if (N) return;
  if (v === 'snooze') { tunda = { p: a.p, at: a.at, t: Date.now() + 6e5 }; toast('Diingatkan lagi 10 menit lagi'); }
  $('#azan').hidden = true; azanNow = null; draw();
}
function bunyikan(p, paksa) { if (!paksa && (!suaraOn || !S.snd[p])) return; au.muted = false; au.volume = (S.vol / 100) ** 2; au.currentTime = 0; au.play().catch(() => toast('Suara azan tidak bisa diputar di sini.')); }
function detik() {
  const n = Date.now();
  if (!N && ready && S.loc && !azanNow) {
    if (tunda && n >= tunda.t) { const x = tunda; tunda = null; bunyikan(x.p); layarAzan(x.p, x.at); }
    else { const t = waktu(new Date()); for (const [p] of P) if (S.on[p] && t[p] && t[p] > cek && t[p] <= n && n - t[p] < 12e4) { if (dlg.open) dlg.close(); bunyikan(p); layarAzan(p, t[p]); if (W && izinNotif() === 'granted' && !pushAktif()) navigator.serviceWorker.ready.then(g => g.showNotification('Telah masuk waktu ' + nama(p, t[p]), { body: jam(t[p]) + ', marilah mendirikan sholat', icon: 'ikon-192.png', tag: 'azan' })).catch(() => { }); } }
  }
  cek = n;
  if (!azanNow && ready && tab === 'beranda' && !dlg.open) draw();
}

// ---------- ketukan ----------
const tandai = (d, p) => { (S.done[d] ||= {})[p] = 1; };
const aksi = {
  ke: v => bukaSub(v), mundur: () => window.kembali(), lanjut: () => { const k = terakhir() || { s: 1, a: 1 }; bacaDi(k.s, k.a); },
  baca: v => bacaDi(...v.split(':').map(Number)), cariquran: () => { tabQ = 'surah'; bukaSub('daftar'); $('#cariq').focus(); }, hal: v => bukaSub('hal:' + Math.max(1, Math.min(604, Number(v)))), lompathal: lembarLompatHal,
  modepilih: v => { const c = $('#ingatmode').checked; modeKini = v; lembarMode(v); $('#ingatmode').checked = c; }, modeok: () => { if ($('#ingatmode').checked) { S.qm = modeKini; save(); } tutup(); mulaiBaca(...tujuan); },
  gantimode: () => { const [h, n] = sub.split(':').map((x, i) => i ? Number(x) : x); let s, a; if (h === 'hal') { [s, a] = main && halDari(main.s, main.a) === n ? [main.s, main.a] : HAL[n - 1]; modeKini = 'ayat'; } else { s = n; a = Number($('#posisi').textContent.split('ayat ')[1]) || 1; modeKini = 'hal'; } if (S.qm) { S.qm = modeKini; save(); } mulaiBaca(s, a); },
  qmode: v => { S.qm = v; save(); }, qwarna: v => { S.qw = v; save(); }, qtulis: v => { S.qs = v; save(); }, qori: v => { S.qo = v; save(); if (main) putar(main.s, main.a); }, ukur: v => { const [k, n] = v.split(':'), [a, b] = k === 'qf' ? [21, 51] : [13, 26]; S[k] = Math.max(a, Math.min(b, S[k] + Number(n))); save(); },
  dengar: v => { tutup(); putar(...v.split(':').map(Number)); }, mur: v => { if (v === 'x') stopMur(); else if (v === '0') mur.paused ? mur.play().catch(() => { }) : mur.pause(); else majuMur(Number(v)); },
  huruf: v => { S.qf = Math.max(21, Math.min(51, S.qf + Number(v))); save(); },
  tabq: v => { if (tabQ !== v) gerak = 'isi'; tabQ = v; draw(); }, ayat: lembarAyat, lompat: lembarLompat, keayat: v => { tutup(); document.getElementById('ayat-' + v)?.scrollIntoView(); },
  penanda: v => { const [s, a] = v.split(':').map(Number), i = S.pen.findIndex(t => t.s === s && t.a === a); i < 0 ? S.pen.push({ s, a }) : S.pen.splice(i, 1); tutup(); save(); toast(i < 0 ? 'Penanda ditambahkan' : 'Penanda dihapus'); },
  salin: v => { const [s, a] = v.split(':').map(Number), q = QS[s][a - 1]; salin(`${q[0]}\n\n${q[1]}\n(QS. ${SURAH[s - 1][0]}: ${a})`); },
  tanda: v => { const [s, a] = v.split(':').map(Number); clearTimeout(bukaT); S.baca = { s, a }; S.buka = { s, a }; S.riw = [{ s, a, t: Date.now() }, ...S.riw.filter(t => t.s !== s || t.a !== a)].slice(0, 20); if (dlg.open) tutup(); save(); toast(`${SURAH[s - 1][0]} ayat ${a} ditandai`); },
  cekbaru: () => N ? N.cekBaru(true) : cekWeb(true), perbarui: () => { onProgress(0); N ? N.perbarui() : pasangWeb(); },
  pasangulang: () => N.pasangUlang(), lewatbrowser: () => N.browser(),
  tutuplembar: () => { const p = dlg.querySelector('[data-a=nantipasang],[data-a=nantiingat],[data-a=nanti]'); p ? aksi[p.dataset.a]() : tutup(); },
  pasang: lembarPasang, nantipasang: () => { ingat('pasang-nanti', Date.now()); tutup(); }, unduhapk: () => { location.href = 'https://raw.githubusercontent.com/naufaldrumeo-sketch/qodho-sholat/main/QodhoSholat.apk'; },
  pasangweb: async () => { const e = undangan; undangan = null; tutup(); await e.prompt(); }, salinlink: async () => { try { await navigator.clipboard.writeText(location.href.split('#')[0]); toast('Link disalin. Tempel di Safari.'); } catch { toast(location.href); } },
  modelama: v => { const f = $('#flama'); f.dataset.mode = v; f.querySelectorAll('[data-a=modelama]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); f.querySelectorAll('[data-isi]').forEach(e => { e.hidden = e.dataset.isi !== v; }); ketLama(); },
  geserlama: v => { $('#l-semua').value = Math.min(99999, Math.max(0, angkaLama('semua') + Number(v))); isiSama(); },
  ingatkan: lembarIngat, nantiingat: () => { ingat('ingat-nanti', Date.now()); tutup(); },
  mintanotif: async (v, b) => {
    if (await Notification.requestPermission() !== 'granted') return lembarIngat();
    b.disabled = true; b.textContent = 'Menyambungkan…';
    try { await daftarPush('uji'); ingat('ingat-beres', 1); toast('Notifikasi aktif. Percobaan sudah dikirim.'); } catch (e) { console.warn('push', e); toast('Belum tersambung. Periksa internet, lalu coba lagi. (' + String(e.code || e.message).slice(0, 60) + ')'); }
    if ($('#popingat')) lembarIngat();
  },
  ujipush: async (v, b) => { b.disabled = true; try { await daftarPush('uji'); toast('Percobaan dikirim. Tutup aplikasi untuk melihatnya.'); } catch (e) { toast('Belum terkirim. (' + String(e.code || e.message).slice(0, 60) + ')'); } b.disabled = false; },
  matipush: async (v, b) => { b.disabled = true; const p = pushAktif(); try { if (p) await kirimPush('hapus', p.token); ingat('push', ''); toast('Notifikasi dimatikan'); } catch { toast('Belum bisa dimatikan. Periksa internet, lalu coba lagi.'); } lembarIngat(); },
  kalender: async () => {
    const f = new File([kalenderSholat()], 'jadwal-sholat.ics', { type: 'text/calendar' });
    try { if (IOS && navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); } ingat('ingat-beres', 1); toast('Pilih Kalender, lalu Tambah Semua'); } catch (e) { if (e.name !== 'AbortError') toast('Jadwal belum bisa dibuka di Kalender.'); }
  },
  nanti: () => { try { localStorage.setItem('nanti-' + baru.kode, Date.now()); } catch { } tutup(); },
  tab: v => { if (tab !== v || sub) gerak = 'isi'; tab = v; sub = ''; scrollTo(0, 0); draw(); scrollTo(0, 0); }, filter: v => { if (filter !== v) gerak = 'isi'; filter = v; draw(); }, set: lembarSet, tutup, catat: () => lembarCatat(), lama: lembarLama,
  done: p => { const k = key(hariUntuk(p)), o = S.done[k] ||= {}; o[p] ? delete o[p] : o[p] = 1; save(); },
  sudah: (p, e) => { tandai(e.dataset.d, p); save(); }, lewat: (p, e) => lembarCatat(e.dataset.d, p),
  lihatblm: () => { semuaBlm = !semuaBlm; draw(); }, semuasudah: () => { belumDitandai().forEach(b => tandai(b.d, b.p)); save(); },
  pilih: v => { if (v in DS.isi) { DS.lama[v] = DS.isi[v]; delete DS.isi[v]; if (DS.buka === v) DS.buka = ''; } else { const al = Object.values(DS.isi); DS.isi[v] = !DS.pisah && al[0] && al.every(x => x === al[0]) ? al[0] : DS.lama[v] || ''; } segarGab(); },
  otomati: () => { S.oto = false; tutup(); save(); toast('Catat otomatis dimatikan. Bisa dinyalakan lagi di Pengaturan.'); },
  bedakan: () => { DS.pisah = true; segarGab(); },
  bukaalasan: v => { DS.buka = DS.buka === v ? '' : v; if (v !== '@') DS.pisah = true; segarGab(); },
  hari: v => { pilih = v; draw(); }, lihat: v => { pilih = v; bln = new Date(day(v).getFullYear(), day(v).getMonth(), 1); draw(); scrollTo(0, 0); },
  bulan: v => { bln = new Date(bln.getFullYear(), bln.getMonth() + Number(v), 1); draw(); }, catathari: () => lembarCatat(pilih),
  tambahagenda: () => buka(`<form id="fagenda"><h2>Tambah agenda</h2><label for="at">Nama agenda<input id="at" maxlength="80" required autocomplete="off" placeholder="Misalnya kajian Ahad pagi"></label>${pilihTgl('ad', 'Tanggal', pilih)}<button class="main">Simpan</button><button type="button" class="plain" data-a="tutup">Batal</button></form>`),
  hapusagenda: (id, e) => { if (!e.dataset.y) { e.dataset.y = 1; e.textContent = 'Yakin?'; return; } S.agenda = S.agenda.filter(a => a.id !== id); save(); },
  qodhohari: h => lembarQodhoHari(h), ubahhari: lembarUbahHari,
  hapushari: (h, e) => { if (!e.dataset.y) { e.dataset.y = 1; e.textContent = 'Ketuk sekali lagi untuk menghapus'; return; } batalOto(S.missed.filter(m => m.d === h)); S.missed = S.missed.filter(m => m.d !== h || m.q); tutup(); save(); toast('Catatan ' + tgl(day(h)) + ' dihapus'); },
  alasan: (v, e) => {
    if ($('#gab') && DS.buka === '@') { const al = Object.values(DS.isi), lain = v === '*'; if (!(lain && al.every(x => x === al[0] && alasanLain(x)))) for (const k in DS.isi) DS.isi[k] = lain ? 'Lainnya' : v; DS.pisah = false; if (!lain) DS.buka = ''; segarGab(); if (lain) $('#cr').focus(); return; }
    if ($('#gab')) { const r = DS.isi[DS.buka], x = v === '*' ? 'Lainnya' : v; DS.isi[DS.buka] = r === v || v === '*' && alasanLain(r) ? '' : x; segarGab(); const c = $('#cr'); if (!c.hidden) c.focus(); return; }
    const a = e.getAttribute('aria-pressed') !== 'true'; dlg.querySelectorAll('[data-a=alasan]').forEach(b => b.setAttribute('aria-pressed', false)); e.setAttribute('aria-pressed', a); const c = $('#cr'); c.hidden = !(a && v === '*'); if (!c.hidden) c.focus(); },
  qodho: lembarQodho, ubah: lembarUbah,
  belum: id => { S.missed.find(m => m.id === id).q = null; tutup(); save(); },
  hapus: (id, e) => { if (!e.dataset.y) { e.dataset.y = 1; e.textContent = 'Ketuk sekali lagi untuk menghapus'; return; } batalOto(S.missed.filter(m => m.id === id)); S.missed = S.missed.filter(m => m.id !== id); tutup(); save(); toast('Catatan dihapus'); },
  bayar: p => { S.old.log.push({ p, at: Date.now() }); save(); toast(`Qodho ${NAMA[p]} dicatat, sisa ${sisaLama(p)} hari`); },
  batal: () => { S.old.log.pop(); save(); toast('Dibatalkan'); },
  kota: lembarKota, pilihkota: v => { const k = KOTA[v]; S.loc = { name: k.name, lat: k.lat, lng: k.lng }; S.auto = false; save(); lembarSet(); toast('Lokasi diatur: ' + k.name + (k.prov ? ', ' + k.prov : '')); },
  hadj: v => { S.hadj = Number(v); save(); segar(); }, ...Object.fromEntries(P.map(([p]) => ['mode-' + p, v => { S.on[p] = v !== 'x'; S.snd[p] = v === 'a'; save(); segar(); }])),
  bukatgl: (v, e) => { const t = e.closest('.tg'), p = t.querySelector('.pop'), k = t.querySelector('.kotak'); p.hidden = !p.hidden; k.setAttribute('aria-expanded', !p.hidden); if (!p.hidden) { delete t.dataset.b; gambarTgl(t); p.scrollIntoView({ block: 'nearest' }); } },
  gbln: (v, e) => { const t = e.closest('.tg'), [y, m] = t.dataset.b.split('-').map(Number); t.dataset.b = key(new Date(y, m - 1 + Number(v), 1)).slice(0, 7); gambarTgl(t); },
  gtgl: (v, e) => { const t = e.closest('.tg'), i = t.querySelector('input'), j = i.value.split('T')[1]; i.value = v + (j ? 'T' + j : ''); gambarTgl(t); if (i.id === 'cd') { DS.d = v; for (const k in DS.isi) if (belumMasuk(k)) delete DS.isi[k]; segarGab(); } if (!j) { t.querySelector('.pop').hidden = true; t.querySelector('.kotak').setAttribute('aria-expanded', false); t.querySelector('.kotak').focus(); } },
  gjam: (v, e) => { const t = e.closest('.tg'), i = t.querySelector('input'), [d, j] = i.value.split('T'), [k, n] = v.split(':'); let [h, m] = j.split(':').map(Number); if (k === 'jam') h = (h + Number(n) + 24) % 24; else m = Number(n) > 0 ? (Math.floor(m / 5) * 5 + 5) % 60 : (Math.ceil(m / 5) * 5 + 55) % 60; i.value = d + 'T' + pad(h) + ':' + pad(m); gambarTgl(t); t.querySelector(`[data-v="${v}"]`)?.focus(); },
  gps: mintaLokasi, suara: () => N.pickSound(), bawaan: () => { N.resetSound(); lembarSet(); }, uji: () => { N.testAzan(); toast('Azan percobaan 10 detik lagi. Kunci HP-mu untuk mencobanya dari layar mati.'); const ak = Date.now() + 10000, t = setInterval(() => { const d = Math.ceil((ak - Date.now()) / 1000), b = $('[data-a=uji]'); if (d <= 0) clearInterval(t); if (b) { b.disabled = d > 0; b.textContent = d > 0 ? `Azan berbunyi dalam ${d} detik` : 'Coba azan 10 detik lagi'; } }, 250); }, izin: v => N.openPerm(v),
  suaraweb: () => { suaraOn = !suaraOn; if (suaraOn) { au.muted = true; au.play().then(() => { if (!azanNow) { au.pause(); au.currentTime = 0; } }).catch(() => { suaraOn = false; toast('Suara azan tidak bisa diputar di sini.'); }); } else au.pause(); lembarSet(); },
  ujiweb: () => { const p = berikut()?.p || 'ashar'; tutup(); bunyikan(p, true); layarAzan(p, new Date()); azanNow.uji = true; },
  imporklik: () => N ? N.importFile() : $('#impor').click(),
  pulihkan: () => { S = calon; tutup(); save(); toast('Cadangan dipulihkan'); if (S.auto) mintaLokasi(); },
  ekspor: async () => {
    const f = 'cadangan-qodho-' + key(new Date()) + '.json', t = JSON.stringify(S, null, 1);
    if (N) return N.exportFile(f, t);
    try { const d = await window.claude?.use?.('downloads'); if (d) { await d.save({ filename: f, data: t }); return; } if (window.claude) return toast('Unduhan tidak tersedia di sini.'); const fl = new File([t], f, { type: 'application/json' }); if (IOS && navigator.canShare?.({ files: [fl] })) { await navigator.share({ files: [fl] }).catch(e => { if (e.name !== 'AbortError') throw e; }); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t])); a.download = f; a.click(); } catch { toast('Cadangan belum tersimpan.'); }
  },
  layar: v => v === 'lewat' ? lembarAlasan() : N.azan(v), azan: v => v === 'nyala' ? (azanNow.pelan = false, N ? N.azan(v) : bunyikan(azanNow.p, true)) : tutupAzan(v)
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const k = b.getBoundingClientRect(); ketuk = { x: k.left + k.width / 2, y: k.top + k.height / 2, t: Date.now(), balik: b.matches('.kembali') }; aksi[b.dataset.a](b.dataset.v, b); pegas(b); });
// Dikosongkan saat ditutup, supaya reload dan onLocation tidak mengira lembarnya masih terbuka.
dlg.addEventListener('close', () => { if (!dlg.open) { if (dlg.contains(toast.e)) document.body.append(toast.e); dlg.innerHTML = ''; } if (!azanNow) draw(); });
dlg.addEventListener('submit', e => {
  if (e.target.id === 'fhal') { e.preventDefault(); const n = Number($('#nohal').value); if (!(n >= 1 && n <= 604)) return toast('Isi angka 1 sampai 604.'); tutup(); return bukaSub('hal:' + n); }
  e.preventDefault(); const f = e.target;
  if (f.id === 'flay') { const r = ambilAlasan(f); tutup(); N.azan('lewat:' + r); }
  if (f.id === 'fcatat') {
    const d = $('#cd').value, ps = pilihanDS();
    if (!ps.length) return toast('Pilih dulu sholatnya.');
    const baru = ps.filter(p => !S.missed.some(m => m.d === d && m.p === p));
    baru.forEach(p => { S.missed.push({ id: d + '-' + p, d, p, r: DS.isi[p], q: null }); if (S.done[d]) delete S.done[d][p]; });
    tutup(); save(); toast(baru.length ? (baru.length === 5 ? '5 waktu' : baru.map(p => nama(p, day(d))).join(', ')) + ' dicatat' : 'Sholat itu sudah pernah dicatat');
  }
  if (f.id === 'fqodho') { const m = S.missed.find(x => x.id === f.dataset.id), v = $('#qw'); m.q = v.value === v.dataset.awal ? Date.now() : new Date(v.value).getTime(); tutup(); save(); toast(`Alhamdulillah, qodho ${namaM(m)} dicatat`); }
  if (f.id === 'fuhari') {
    const h = f.dataset.d, d = $('#cd').value, ps = pilihanDS();
    if (!ps.length) return toast('Pilih minimal satu sholat, atau hapus catatannya.');
    const sisa = S.missed.filter(m => m.d !== h || m.q), bentrok = ps.filter(p => sisa.some(m => m.d === d && m.p === p));
    if (bentrok.length) return toast(`${bentrok.map(p => nama(p, day(d))).join(', ')} di ${tgl(day(d))} sudah tercatat.`);
    batalOto(S.missed.filter(m => m.d === h && !(d === h && ps.includes(m.p)))); S.missed = [...sisa, ...ps.map(p => ({ id: d + '-' + p, d, p, r: DS.isi[p], q: null }))];
    ps.forEach(p => { if (S.done[d]) delete S.done[d][p]; }); tutup(); save(); toast('Perubahan disimpan');
  }
  if (f.id === 'fqhari') { const v = $('#qh'), q = v.value === v.dataset.awal ? Date.now() : new Date(v.value).getTime(), x = S.missed.filter(m => m.d === f.dataset.d && !m.q); x.forEach(m => m.q = q); tutup(); save(); toast(`Alhamdulillah, ${x.length} qodho dicatat`); }
  if (f.id === 'fagenda') { const t = $('#at').value.trim(); if (!t) return; pilih = $('#ad').value; bln = new Date(day(pilih).getFullYear(), day(pilih).getMonth(), 1); S.agenda.push({ id: String(Date.now()), d: pilih, t }); tutup(); save(); }
  if (f.id === 'fubah') { const m = S.missed.find(x => x.id === f.dataset.id), q = $('#uq'); m.r = ambilAlasan(f); if (q && q.value !== q.dataset.awal) m.q = new Date(q.value).getTime(); tutup(); save(); }
  if (f.id === 'flama') {
    const hari = f.dataset.mode === 'hari'; if (hari && $('#l-semua').value === '') return toast('Isi jumlah harinya dulu');
    for (const [p] of P) S.old.total[p] = angkaLama(hari ? 'semua' : p); tutup(); save();
  }
});
dlg.addEventListener('input', e => { if (e.target.id === 'cr' && $('#gab') && DS.buka === '@') { const r = e.target.value.trim() || 'Lainnya'; for (const k in DS.isi) DS.isi[k] = r; dlg.querySelectorAll('#gab .sb span').forEach(x => x.textContent = r); } else if (e.target.id === 'cr' && $('#gab')) { const r = DS.isi[DS.buka] = e.target.value.trim() || 'Lainnya'; dlg.querySelector('.sb[aria-expanded=true] span').textContent = r; } if (e.target.id === 'volk') { $('#volkt').textContent = e.target.value + '%'; e.target.style.setProperty('--p', (e.target.value - 5) / .75 + '%'); } if (e.target.id === 'vol') { $('#volt').textContent = e.target.value + '%'; e.target.style.setProperty('--p', e.target.value + '%'); } if (e.target.id === 'l-semua') isiSama(); else if (e.target.closest('#flama')) ketLama(); });
const isiSama = () => { for (const [p] of P) $('#l-' + p).value = angkaLama('semua'); ketLama(); };
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'nama') { S.nama = t.value.trim().slice(0, 30); save(); }
  if (t.id === 'volk') { S.volk = Number(t.value); save(); }
  if (t.id === 'vol') { S.vol = Number(t.value); save(); if (au) au.volume = (S.vol / 100) ** 2; }
  if (t.dataset.adj) { S.adj[t.dataset.adj] = Math.max(-30, Math.min(30, Math.round(Number(t.value) || 0))); save(); }
  if (t.id === 'penuh') { const y = t.checked; for (const [k] of y ? bisaDicatat() : DS.pil) if (y !== (k in DS.isi)) aksi.pilih(k); }
  if (t.id === 'oto' || t.id === 'jeda') { S[t.id] = t.checked; S.otoTahu = true; if (S.oto && !S.jeda) S.otoSejak = Date.now(); save(); }
  if (t.id === 'lyr') { S.penuh = t.checked; save(); } // bukan #penuh: itu "Satu hari penuh" di lembar Catat
  if (['bar', 'htg', 'siap', 'wkt', 'hbs'].includes(t.id)) { S[t.id] = t.checked; save(); }
  if (['qt', 'ql', 'qj', 'qn'].includes(t.id)) { S[t.id] = t.checked; save(); }
  if (t.id === 'ask') { S.ask = t.checked; save(); }
  if (t.id === 'impor' && t.files[0]) terima(await t.files[0].text());
});
// Geser kembali di iPhone: satu catatan riwayat browser dipasang selama ada yang bisa ditutup.
let adaRiwayat = false;
const dalam = () => dlg.open || !!sub || tab !== 'beranda';
function catatRiwayat() { if (N || adaRiwayat || !dalam()) return; try { history.pushState({ q: 1 }, ''); adaRiwayat = true; } catch { } }
if (!N) addEventListener('popstate', () => { adaRiwayat = false; if (azanNow) return; if (dalam()) window.kembali(); catatRiwayat(); });
dlg.addEventListener('click', e => { if (e.target === dlg) aksi.tutuplembar(); });
for (const k of ['gesturestart', 'gesturechange']) document.addEventListener(k, e => e.preventDefault());
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.ay')) { e.preventDefault(); e.target.click(); } });
window.kembali = () => { if (dlg.open) { tutup(); return true; } if (tab === 'lainnya' && sub) { const h = sub.split(':')[0]; bukaSub(h === 'atur' ? asal : h === 'surah' || h === 'hal' ? 'daftar' : h === 'daftar' ? 'quran' : h === 'buku' ? 'wirid' : h === 'doa' ? sub === 'doa' ? asalDoa : 'doa' : ''); return true; } if (tab !== 'beranda') { aksi.tab('beranda'); return true; } return false; };

boot().then?.(() => { });
const h = location.hash.split(',');
window.ikuti = ikuti;
if (N && h[0] === '#azan') { layarAzan(h[1], new Date(Number(h[2]))); azanNow.uji = h[3] === 'uji'; }
else if (N && h[0] === '#layar') { layarNotif(h[1], h[2], new Date(Number(h[3])), new Date(Number(h[4])), h[5]); if (h[6] === 'alasan') lembarAlasan(); }
else { if (W) { navigator.serviceWorker?.register('sw.js').catch(() => { }); navigator.storage?.persist?.(); cekOtomatis(0); if (S.auto) mintaLokasi(); setTimeout(ajak, 1200); setTimeout(sinkronPush, 4000); } if (N) { if (S.auto) N.requestLocation(); cekOtomatis(0); } setTimeout(() => { catatOtomatis(); kabarOtomatis(); }, 2500); setInterval(() => { detik(); catatOtomatis(); if (!document.hidden) { cekOtomatis(18e5); tampilAntre(); kabarOtomatis(); } }, 15000); }
}
