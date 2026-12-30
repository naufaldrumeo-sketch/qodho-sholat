// Buku wirid: dibuka dari kiri ke kanan seperti kitab, lembarannya melipat mengikuti jari.
let hb = 1, bk = null;
const RAK3 = [6, 10, 90, 103, 111, 117, 139, 154, 168, 194, 187, 181, 205, 209, 210]; // urutan gambar rak di halaman 3
function pasangBuku() {
  const e = document.getElementById('buku');
  if (!e) { bk = null; return; }
  if (!bk || bk.e !== e) bk = buatBuku(e);
}
function buatBuku(e) {
  const q = s => e.querySelector(s), st = q('.lembar'), bawah = q('.bawah'), atas = q('.atas'), lipat = q('.lipat'), gB = q('.bawah img'), gA = q('.atas img'), gL = q('.lipat img'), sB = q('.bawah i'), sL = q('.lipat i');
  let W = 0, H = 0, u = 0, sibuk = false, tarik = null, suara;
  const muat = (g, n) => { const a = BK.hw(n); if (g.dataset.n !== String(n)) { g.dataset.n = n; g.src = a; } return Promise.race([g.decode().catch(() => { }), new Promise(r => setTimeout(r, 1500))]); };
  const info = () => {
    const w = BK.WIRID.find(([, a, b]) => hb >= a && hb <= b); q('.nama').textContent = w ? w[0] : 'Wirid Harian'; q('.ke').textContent = w ? `${hb - w[1] + 1} dari ${w[2] - w[1] + 1}` : '';
    q('[data-b=lanjut]').disabled = hb >= 212; q('[data-b=balik]').disabled = hb <= 1; gA.alt = `Halaman ${hb}`;
    for (const n of [hb + 1, hb - 1, hb + 2]) if (n > 0 && n < 213) new Image().src = BK.hw(n);
  };
  const ukur = () => { const r = q('.meja').getBoundingClientRect(); W = Math.min(r.width, r.height * .714); H = W / .714; st.style.width = W + 'px'; st.style.height = H + 'px'; gambar(u); };
  // Sisi lembar yang lebih dekat ke sudut asal terlipat, sisanya tetap rata.
  const potong = (M, n) => {
    const p = [[0, 0], [W, 0], [W, H], [0, H]], d = p.map(([x, y]) => (x - M[0]) * n[0] + (y - M[1]) * n[1]), o = [];
    p.forEach((a, i) => { const j = (i + 1) % 4, b = p[j]; if (d[i] >= 0) o.push(a); if (d[i] * d[j] < 0) { const t = d[i] / (d[i] - d[j]); o.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } });
    return o.length ? `polygon(${o.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)';
  };
  function gambar(v) {
    u = v; const rata = u < .003, habis = u > .997;
    lipat.style.display = sB.style.display = rata || habis ? 'none' : ''; atas.style.clipPath = rata ? '' : habis ? 'polygon(0 0,0 0,0 0)' : ''; if (rata || habis) return;
    let x = 2 * W * u, y = H - Math.sin(Math.PI * u) * W * .34; const ke = Math.hypot(x - W, y - H); if (ke > W) { x = W + (x - W) * W / ke; y = H + (y - H) * W / ke; }
    const L = Math.hypot(x, y - H), n = [x / L, (y - H) / L], M = [x / 2, (y + H) / 2], k = 2 * (M[0] * n[0] + M[1] * n[1]);
    atas.style.clipPath = potong(M, n); lipat.style.clipPath = potong(M, [-n[0], -n[1]]);
    lipat.style.transform = `matrix(${1 - 2 * n[0] * n[0]},${-2 * n[0] * n[1]},${-2 * n[0] * n[1]},${1 - 2 * n[1] * n[1]},${k * n[0]},${k * n[1]})`;
    const s = Math.atan2(n[0], -n[1]), g = Math.abs(W * Math.sin(s)) + Math.abs(H * Math.cos(s)), t = (M[0] - W / 2) * n[0] + (M[1] - H / 2) * n[1] + g / 2, px = z => `${(t - z).toFixed(1)}px`;
    sL.style.background = `linear-gradient(${s}rad,#0000 ${px(W * .5)},#0002 ${px(W * .2)},#0000 ${px(W * .08)},#0006 ${px(0)})`;
    sB.style.background = `linear-gradient(${s}rad,#0000 ${px(W * .16)},#0006 ${px(0)})`;
  }
  const jalan = (ke, ms) => new Promise(r => { const a = u, t0 = performance.now(); (function f(t) { const p = Math.min(1, Math.max(0, (t - t0) / ms)); gambar(a + (ke - a) * (1 - (1 - p) ** 3)); p < 1 ? requestAnimationFrame(f) : r(); })(t0); });
  const siapkan = (arah, n) => { const [a, b] = arah > 0 ? [hb, n] : [n, hb]; if (arah < 0) gambar(1); return Promise.all([muat(gB, b), muat(gA, a), muat(gL, a)]); };
  const bunyi = () => { if (BK.S.bs === false) return; suara ||= new Audio(BK.berkas('balik.mp3')); suara.currentTime = 0; suara.play().catch(() => { }); };
  async function usai(n) { hb = n; info(); await muat(gA, hb); gambar(0); sibuk = false; }
  async function ke(n) {
    if (sibuk || n === hb || n < 1 || n > 212) return; sibuk = true; const arah = n > hb ? 1 : -1;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return usai(n);
    if (arah < 0) await muat(gB, hb); await siapkan(arah, n); bunyi(); await jalan(arah > 0 ? 1 : 0, 620); await usai(n);
  }
  st.addEventListener('pointerdown', v => { if (!v.isPrimary || sibuk) return; tarik = { x: v.clientX, y: v.clientY, t: v.timeStamp, arah: 0 }; });
  st.addEventListener('pointermove', v => {
    if (!tarik || !v.isPrimary) return; const d = v.clientX - tarik.x;
    if (!tarik.arah) { if (Math.abs(d) < 8 || Math.abs(d) < Math.abs(v.clientY - tarik.y)) return; const n = hb + Math.sign(d); if (n < 1 || n > 212) { tarik = null; return; } sibuk = true; tarik.arah = Math.sign(d); tarik.n = n; const g = tarik; st.setPointerCapture(v.pointerId); (g.arah < 0 ? muat(gB, hb) : Promise.resolve()).then(() => siapkan(g.arah, n)).then(() => { g.siap = true; if (g.lepas) g.lepas(); else gambar(g.u); }); }
    const r = Math.min(1, Math.max(0, (d - tarik.arah * 8) * tarik.arah / (W * .85))); tarik.u = tarik.arah > 0 ? r : 1 - r; tarik.r = r; if (tarik.siap) gambar(tarik.u);
  });
  const angkat = async v => {
    const g = tarik; tarik = null; if (!g) return;
    if (!g.arah) {
      if (v.type !== 'pointerup' || Math.abs(v.clientY - g.y) > 12) return; const k = st.getBoundingClientRect(), x = (v.clientX - k.left) / k.width, y = (v.clientY - k.top) / k.height;
      if (hb === 3 && x > .12 && x < .88 && y > .09 && y < .94) return ke(RAK3[Math.min(4, Math.floor((y - .09) / .17)) * 3 + Math.min(2, Math.floor((x - .12) / .2534))]);
      if (x < .3) ke(hb + 1); else if (x > .7) ke(hb - 1); return;
    }
    if (!g.siap) await new Promise(r => g.lepas = r);
    const jadi = v.type === 'pointerup' && (g.r > .3 || g.r > .06 && v.timeStamp - g.t < 260); if (jadi) bunyi();
    await jalan(g.arah > 0 === jadi ? 1 : 0, 380); await usai(jadi ? g.n : hb);
  };
  st.addEventListener('pointerup', angkat); st.addEventListener('pointercancel', angkat);
  e.addEventListener('click', v => { const b = v.target.closest('[data-b]'); if (!b) return; const k = b.dataset.b; if (k === 'lanjut') ke(hb + 1); if (k === 'balik') ke(hb - 1); if (k === 'suara') { BK.S.bs = BK.S.bs === false; BK.save(); b.setAttribute('aria-pressed', BK.S.bs); } });
  new ResizeObserver(ukur).observe(q('.meja')); ukur(); muat(gA, hb).then(() => gambar(0)); info();
  return { e, ke };
}
