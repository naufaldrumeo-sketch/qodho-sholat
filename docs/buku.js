// Buku wirid: dibuka dari kiri ke kanan seperti kitab, lembarannya melipat mengikuti jari.
let hb = 1, bk = null;
const RAK3 = [6, 10, 90, 103, 111, 117, 139, 154, 168, 194, 187, 181, 205, 'doa:salamah', 'doa:sehat']; // urutan gambar rak di halaman 3
function pasangBuku() {
  const e = document.getElementById('buku');
  if (!e) { bk = null; return; }
  if (!bk || bk.e !== e) bk = buatBuku(e);
}
function buatBuku(e) {
  const q = s => e.querySelector(s), st = q('.lembar'), bawah = q('.bawah'), atas = q('.atas'), lipat = q('.lipat'), gB = q('.bawah img'), gA = q('.atas img'), gL = q('.lipat img'), sB = q('.bawah i'), sL = q('.lipat i');
  const kn = q('.kanan'), gK = q('.kanan img');
  let W = 0, H = 0, u = 0, dua = false, geser = [0, 0], sibuk = false, tarik = null, suara;
  const ada = n => n > 0 && n < 211;
  const muat = (g, n) => { g.parentNode.style.visibility = ada(n) ? '' : 'hidden'; if (!ada(n)) { g.dataset.n = ''; g.removeAttribute('src'); return Promise.resolve(); } if (g.dataset.n !== String(n)) { g.dataset.n = n; g.src = BK.hw(n); } return Promise.race([g.decode().catch(() => { }), new Promise(r => setTimeout(r, 1500))]); };
  // Dua halaman: kanan 2s, kiri 2s+1 (sampul depan sendirian). Satu halaman: kiri saja.
  const kiri = n => dua ? (n >> 1) * 2 + 1 : n, tengah = n => !dua ? 0 : kiri(n) === 1 ? W / 2 : kiri(n) > 210 ? -W / 2 : 0;
  const tuju = arah => { if (!dua) return hb + arah; const s = (hb >> 1) + arah; if (s < 0 || s > 105) return 0; return s === 0 || BK.WIRID.some(w => w[1] === 2 * s + 1) ? 2 * s + 1 : 2 * s; };
  const info = () => {
    const w = BK.WIRID.find(([, a, b]) => hb >= a && hb <= b); q('.nama').textContent = w ? w[0] : 'Wirid Harian'; q('.ke').textContent = w ? `${hb - w[1] + 1} dari ${w[2] - w[1] + 1}` : '';
    q('[data-b=lanjut]').disabled = !ada(tuju(1)); q('[data-b=balik]').disabled = !ada(tuju(-1)); gA.alt = `Halaman ${kiri(hb)}`;
    for (const n of dua ? [2, 3, -1, -2] : [1, -1, 2]) if (ada(kiri(hb) + n)) new Image().src = BK.hw(kiri(hb) + n);
  };
  const diam = async () => { await Promise.all([muat(gA, kiri(hb)), dua ? muat(gK, kiri(hb) - 1) : 0]); geser = [tengah(hb), tengah(hb)]; gambar(0); };
  const ukur = () => {
    const r = q('.meja').getBoundingClientRect(), d = dua; dua = r.width > 560 && r.width > r.height; const x = dua ? 2 : 1;
    W = Math.min((r.width - 10) / x, (r.height - 10) * .714); H = W / .714; st.style.width = W * x + 'px'; st.style.height = H + 'px'; e.classList.toggle('dua', dua);
    const lb = e.clientWidth, puncak = r.bottom - H - 16, qubah = !dua && lb < 560 && puncak > 110; e.classList.toggle('qubah', qubah);
    // Layar tegak: qubah ditaruh di ruang atas buku supaya tidak tertutup.
    const t = Math.max(lb * .564, puncak / .82), g = `url(${BK.berkas('latar.webp')})`;
    e.style.background = qubah ? `${g} 50% ${(puncak - .82 * t).toFixed(0)}px/auto ${t.toFixed(0)}px no-repeat,${g} 50% 100%/cover no-repeat` : `${g} 50% 50%/cover no-repeat`;
    if (d !== dua && !sibuk) { info(); diam(); } else { geser = [tengah(hb), tengah(hb)]; gambar(u); }
  };
  // Sisi lembar yang lebih dekat ke sudut asal terlipat, sisanya tetap rata.
  const potong = (M, n) => {
    const p = [[0, 0], [W, 0], [W, H], [0, H]], d = p.map(([x, y]) => (x - M[0]) * n[0] + (y - M[1]) * n[1]), o = [];
    p.forEach((a, i) => { const j = (i + 1) % 4, b = p[j]; if (d[i] >= 0) o.push(a); if (d[i] * d[j] < 0) { const t = d[i] / (d[i] - d[j]); o.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } });
    return o.length ? `polygon(${o.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)';
  };
  function gambar(v) {
    st.style.transform = `translateX(${(geser[0] + (geser[1] - geser[0]) * v).toFixed(1)}px)`;
    u = v; const rata = u < .003, habis = u > .997;
    lipat.style.display = rata || habis && !dua ? 'none' : ''; sB.style.display = rata || habis ? 'none' : ''; if (habis && dua) { lipat.style.clipPath = ''; lipat.style.transform = `matrix(-1,0,0,1,${2 * W},0)`; sL.style.background = ''; } atas.style.clipPath = rata ? '' : habis ? 'polygon(0 0,0 0,0 0)' : ''; if (rata || habis) return;
    let x = 2 * W * u, y = H - Math.sin(Math.PI * u) * W * .34; const ke = Math.hypot(x - W, y - H); if (ke > W) { x = W + (x - W) * W / ke; y = H + (y - H) * W / ke; }
    const L = Math.hypot(x, y - H), n = [x / L, (y - H) / L], M = [x / 2, (y + H) / 2], k = 2 * (M[0] * n[0] + M[1] * n[1]);
    atas.style.clipPath = potong(M, n); lipat.style.clipPath = potong(M, [-n[0], -n[1]]);
    lipat.style.transform = `matrix(${1 - 2 * n[0] * n[0]},${-2 * n[0] * n[1]},${-2 * n[0] * n[1]},${1 - 2 * n[1] * n[1]},${k * n[0]},${k * n[1]})`;
    const s = Math.atan2(n[0], -n[1]), g = Math.abs(W * Math.sin(s)) + Math.abs(H * Math.cos(s)), t = (M[0] - W / 2) * n[0] + (M[1] - H / 2) * n[1] + g / 2, px = z => `${(t - z).toFixed(1)}px`;
    sL.style.background = `linear-gradient(${s}rad,#0000 ${px(W * .5)},#0002 ${px(W * .2)},#0000 ${px(W * .08)},#0006 ${px(0)})`;
    sB.style.background = `linear-gradient(${s}rad,#0000 ${px(W * .16)},#0006 ${px(0)})`;
  }
  const jalan = (ke, ms) => new Promise(r => { const a = u, t0 = performance.now(); (function f(t) { const p = Math.min(1, Math.max(0, (t - t0) / ms)); gambar(a + (ke - a) * (1 - (1 - p) ** 3)); p < 1 ? requestAnimationFrame(f) : r(); })(t0); });
  // Lembar selalu dilihat dari halaman lebih awal (u=0) ke halaman lebih akhir (u=1); mundur berarti diputar terbalik.
  const siapkan = async (arah, n) => {
    const [a, b] = arah > 0 ? [hb, n] : [n, hb]; geser = [tengah(a), tengah(b)];
    if (arah > 0) { await Promise.all([muat(gB, kiri(b)), muat(gL, dua ? kiri(b) - 1 : a)]); return; }
    await Promise.all([muat(gB, kiri(b)), muat(gL, dua ? kiri(b) - 1 : a)]); gambar(1); await Promise.all([muat(gA, kiri(a)), dua ? muat(gK, kiri(a) - 1) : 0]);
  };
  const bunyi = () => { if (BK.S.bs === false) return; suara ||= new Audio(BK.berkas('balik.mp3')); suara.currentTime = 0; suara.play().catch(() => { }); };
  async function usai(n) { hb = n; info(); await diam(); sibuk = false; }
  async function ke(n) {
    if (sibuk || !ada(n) || n === hb) return; if (kiri(n) === kiri(hb)) { hb = n; info(); return; } sibuk = true; const arah = n > hb ? 1 : -1;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return usai(n);
    await siapkan(arah, n); bunyi(); await jalan(arah > 0 ? 1 : 0, dua ? 760 : 620); await usai(n);
  }
  const DAFTAR = { 4: [.25, .0591, [1, 12, 51, 53, 56, 57, 58, 60, 62, 64, 65]], 5: [.232, .0594, [68, 70, 74, 75, 76, 78]] };
  function ketuk(v) {
    const k = st.getBoundingClientRect(), X = v.clientX - k.left - st.clientLeft, x = (X % W) / W, y = (v.clientY - k.top - st.clientTop) / H, n = dua && X > W ? kiri(hb) - 1 : kiri(hb), d = DAFTAR[n];
    if (n === 3 && x > .12 && x < .88 && y > .09 && y < .94) { const t = RAK3[Math.min(4, Math.floor((y - .09) / .17)) * 3 + Math.min(2, Math.floor((x - .12) / .2534))]; return t > 0 ? ke(t) : BK.ke(t); }
    if (d && x > .08 && x < .92) { const b = d[2][Math.round((y - d[0]) / d[1])]; if (b) return ke(b + 9); }
    const z = X / (W * (dua ? 2 : 1)); if (z < .3) ke(tuju(1)); else if (z > .7) ke(tuju(-1));
  }
  st.addEventListener('pointerdown', v => { if (!v.isPrimary || sibuk) return; tarik = { x: v.clientX, y: v.clientY, t: v.timeStamp, arah: 0 }; });
  st.addEventListener('pointermove', v => {
    if (!tarik || !v.isPrimary) return; const d = v.clientX - tarik.x;
    if (!tarik.arah) { if (Math.abs(d) < 8 || Math.abs(d) < Math.abs(v.clientY - tarik.y)) return; const n = tuju(Math.sign(d)); if (!ada(n)) { tarik = null; return; } sibuk = true; tarik.arah = Math.sign(d); tarik.n = n; const g = tarik; st.setPointerCapture(v.pointerId); siapkan(g.arah, n).then(() => { g.siap = true; if (g.lepas) g.lepas(); else gambar(g.u); }); }
    const r = Math.min(1, Math.max(0, (d - tarik.arah * 8) * tarik.arah / (W * (dua ? 1.5 : .85)))); tarik.u = tarik.arah > 0 ? r : 1 - r; tarik.r = r; if (tarik.siap) gambar(tarik.u);
  });
  const angkat = async v => {
    const g = tarik; tarik = null; if (!g) return;
    if (!g.arah) {
      if (v.type === 'pointerup' && Math.abs(v.clientY - g.y) < 12) ketuk(v); return;
    }
    if (!g.siap) await new Promise(r => g.lepas = r);
    const jadi = v.type === 'pointerup' && (g.r > .3 || g.r > .06 && v.timeStamp - g.t < 260); if (jadi) bunyi();
    await jalan(g.arah > 0 === jadi ? 1 : 0, 380); await usai(jadi ? g.n : hb);
  };
  st.addEventListener('pointerup', angkat); st.addEventListener('pointercancel', angkat);
  e.addEventListener('click', v => { const b = v.target.closest('[data-b]'); if (!b) return; const k = b.dataset.b; if (k === 'lanjut') ke(tuju(1)); if (k === 'balik') ke(tuju(-1)); if (k === 'suara') { BK.S.bs = BK.S.bs === false; BK.save(); b.setAttribute('aria-pressed', BK.S.bs); } });
  new ResizeObserver(ukur).observe(q('.meja')); ukur(); info(); diam();
  return { e, ke };
}
