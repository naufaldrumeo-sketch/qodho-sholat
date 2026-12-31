// Menyimpan aplikasi supaya bisa dibuka tanpa internet. NAMA berganti setiap rilis (diisi build-web.sh).
const NAMA = 'qodho-52', BERKAS = ["./", "app.js", "art.js", "buku.js", "buku/balik.mp3", "buku/foto.webp", "buku/latar.webp", "calc.js", "firebase/firebase-app-compat.js", "firebase/firebase-messaging-compat.js", "fonts/amiri-arabic-400-normal.woff2", "fonts/amiri-quran-arabic-400-normal.woff2", "fonts/el-messiri-latin-600-normal.woff2", "fonts/el-messiri-latin-700-normal.woff2", "fonts/noorehuda-arabic-400-normal.woff2", "fonts/plus-jakarta-sans-latin-400-italic.woff2", "fonts/plus-jakarta-sans-latin-400-normal.woff2", "fonts/plus-jakarta-sans-latin-500-normal.woff2", "fonts/plus-jakarta-sans-latin-600-normal.woff2", "fonts/plus-jakarta-sans-latin-700-normal.woff2", "fonts/scheherazade-new-arabic-500-normal.woff2", "fonts/scheherazade-new-arabic-700-normal.woff2", "fonts/surah-name-v4-400-normal.woff2", "hijri-data.js", "ikon-180.png", "ikon-192.png", "ikon-512.png", "kota.js", "manifest.json", "quran/daftar.js", "quran/semua.js", "quran/terjemah.js", "tajwid.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(NAMA).then(c => c.addAll(BERKAS.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('qodho-') && x !== NAMA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'pakai') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // Suara azan diminta sepotong-sepotong oleh Safari, dan versi.json harus selalu baru: biarkan lewat jaringan.
  if (e.request.method !== 'GET' || u.origin !== location.origin || /azan\.mp3$|versi\.json$/.test(u.pathname)) return;
  // Halaman wirid tidak berubah antar rilis, jadi disimpan terpisah begitu pernah dibuka.
  if (/\/wirid\/\d+\.webp$/.test(u.pathname)) return e.respondWith(caches.open('wirid-1').then(async c => { const r = await c.match(e.request); if (r) return r; const b = await fetch(e.request); if (b.ok) await c.put(e.request, b.clone()); return b; }));
  e.respondWith(caches.open(NAMA).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(c => c[0] ? c[0].focus() : self.clients.openWindow('./'))); });
// Pengingat dari server/Kode.gs. iPhone mencabut izin kalau ada kiriman yang tidak ditampilkan, jadi notifikasi SELALU dimunculkan.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { }
  const p = d.data || d, r = self.registration, tag = p.tag || 'sholat';
  e.waitUntil(r.showNotification(p.judul || 'Qodho Sholat', { body: p.isi || 'Pengingat sholat', icon: 'ikon-192.png', badge: 'ikon-192.png', tag, renotify: true })
    .then(() => tag === 'waktu' ? r.getNotifications().then(l => l.forEach(n => n.tag !== 'waktu' && n.close())) : 0).catch(() => { }));
});
