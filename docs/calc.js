// Jadwal sholat: Subuh 20 derajat, Isya 18 derajat, Ashar Syafi'i, ihtiyat 2-3 menit (kriteria Kemenag RI).
// Prayer.java memakai rumus yang sama; ubah keduanya bersamaan.
const P = [['subuh', 'Subuh'], ['dzuhur', 'Dzuhur'], ['ashar', 'Ashar'], ['maghrib', 'Maghrib'], ['isya', 'Isya']];
const NAMA = Object.fromEntries(P);

function prayerMinutes(y, m, d, lat, lng, tzHours, adj) {
  const R = Math.PI / 180, sin = x => Math.sin(x * R), cos = x => Math.cos(x * R), tan = x => Math.tan(x * R);
  const asin = x => Math.asin(x) / R, acos = x => Math.acos(x) / R, atan2 = (a, b) => Math.atan2(a, b) / R;
  const mod = (a, b) => ((a % b) + b) % b;
  const jd = Date.UTC(y, m - 1, d) / 864e5 + 2440587.5 - lng / 360;
  const sun = f => {
    const D = jd + f - 2451545, g = mod(357.529 + 0.98560028 * D, 360), q = mod(280.459 + 0.98564736 * D, 360);
    const L = mod(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360), e = 23.439 - 0.00000036 * D;
    const ra = mod(atan2(cos(e) * sin(L), cos(L)) / 15, 24);
    let eq = q / 15 - ra; if (eq > 12) eq -= 24; if (eq < -12) eq += 24;
    return [asin(sin(e) * sin(L)), eq];
  };
  const noon = f => mod(12 - sun(f)[1], 24);
  const at = (angle, f, dir) => {
    const dec = sun(f)[0];
    return noon(f) + dir * acos((-sin(angle) - sin(dec) * sin(lat)) / (cos(dec) * cos(lat))) / 15;
  };
  const asr = f => {
    const x = 1 + tan(Math.abs(lat - sun(f)[0]));
    return at(-atan2(1, x), f, 1);
  };
  let t = [5, 6, 12, 15, 18, 18.5];
  for (let i = 0; i < 3; i++) t = [
    at(20, t[0] / 24, -1), at(0.833, t[1] / 24, -1), noon(t[2] / 24),
    asr(t[3] / 24), at(0.833, t[4] / 24, 1), at(18, t[5] / 24, 1)
  ];
  const ih = [2, -2, 3, 2, 3, 2], keys = ['subuh', 'terbit', 'dzuhur', 'ashar', 'maghrib', 'isya'], out = {};
  keys.forEach((k, i) => {
    const v = (t[i] + tzHours - lng / 15) * 60 + ih[i];
    out[k] = isNaN(v) ? null : (i === 1 ? Math.floor(v) : Math.ceil(v)) + (Number((adj || {})[k]) || 0);
  });
  return out;
}
