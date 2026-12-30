// Tajwid berwarna untuk teks IndoPak. Diuji per ayat terhadap data cpfair/quran-tajweed.
const TJ = { g: 'Ghunnah', i: 'Ikhfa', q: 'Iqlab', d: 'Idgham dengan dengung', l: 'Idgham tanpa dengung', s: 'Ikhfa syafawi', m: 'Idgham mimi', k: 'Qalqalah' };
function tajwid(t) {
  const c = [], SK = /[\u06E1\u0652]/;
  let kata = 0;
  for (const ch of t) { // satu kelompok = huruf + harakatnya
    if (/\s/.test(ch)) { kata++; c.push({ b: ' ', x: ch, w: kata }); } else if (/[\u0621-\u064A\u0671-\u06D3]/.test(ch) && ch !== '\u0640' && !/[\u064B-\u065F\u0670]/.test(ch) || !c.length) c.push({ b: ch, x: ch, w: kata }); else c.at(-1).x += ch;
  }
  const h = c.filter(x => x.b !== ' '), isi = 'تثجدذزسشصضطظفقكک';
  const kosong = x => /[\u0627\u0649\u064A\u06CC\u0648\u0671]/.test(x.b) && !/[\u064B-\u0652\u0670\u06E1\u0654\u0653\u0657\u0656\u08F0-\u08F2]/.test(x.x);
  h.forEach((x, i) => {
    const nun = x.b === 'ن' && SK.test(x.x), tw = NTW(x.x), sd = /\u0651/.test(x.x);
    let j = i + 1;
    if (nun || tw) {
      if (tw) while (h[j] && h[j].w === x.w && kosong(h[j])) j++;
      const n = h[j], beda = n && n.w !== x.w;
      if (n) {
        const k = n.b === 'ب' ? 'q' : beda && 'ينمویو'.includes(n.b) && !kosong(n) ? 'd' : beda && 'لر'.includes(n.b) ? 'l' : isi.includes(n.b) ? 'i' : '';
        if (k) { for (let a = i; a <= j; a++) h[a].r ??= k; h[i].r = k; h[i].awal = k; }
      }
    } else if (x.b === 'م' && SK.test(x.x) && h[j]) { const k = h[j].b === 'ب' ? 's' : h[j].b === 'م' ? 'm' : ''; if (k) { x.r = x.awal = k; h[j].r = k; } }
    if ((x.b === 'ن' || x.b === 'م') && sd && !/\u0653/.test(x.x) && !x.r) x.r = x.awal = 'g';
    if ('قطبجد'.includes(x.b) && (SK.test(x.x) && !(h[i + 1] && /\u0651/.test(h[i + 1].x)) || i === h.length - 1) && !x.r) x.r = x.awal = 'k';
  });
  return c;
}
const NTW = x => /[\u064B-\u064D\u08F0-\u08F2]/.test(x);
const tajwidHtml = t => { let o = '', r = ''; for (const x of tajwid(t)) { const n = x.b === ' ' ? r && false : x.r || ''; if (x.b === ' ') { if (r) { o += '</u>'; r = ''; } o += x.x; continue; } if (n !== r) { if (r) o += '</u>'; if (n) o += `<u class="t-${n}">`; r = n; } o += x.x; } return o + (r ? '</u>' : ''); };
