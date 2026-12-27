/* экраны телефона. Обои и обложки игр нарисованы шейдерами (real/art), иконки — кривыми, поэтому чёткие в родных 1080 × 2400 */
window.Screens=(()=>{
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = t => t * t * (3 - 2 * t);
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const FONT = '"Inter",-apple-system,"Roboto","Helvetica Neue",Arial,sans-serif', MONO = '"DejaVu Sans Mono","Menlo","Consolas",monospace';
function txt(c, s, x, y, size, col, o = {}) {
  c.save(); c.fillStyle = col; c.font = `${o.w || 600} ${size}px ${o.f || FONT}`; c.textAlign = o.a || 'left'; c.textBaseline = o.b || 'middle';
  if (o.rot) { c.translate(x, y); c.rotate(o.rot); x = 0; y = 0; }
  if (o.sx) { c.translate(x, y); c.scale(o.sx, 1); x = 0; y = 0; }
  if (o.ls) c.letterSpacing = o.ls + 'px';
  c.fillText(s, x, y); c.restore();
}
function rrPath(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function noiseFill(c, w, h, col, n, r0, r1, seed) { const R = rng(seed); c.fillStyle = col; for (let i = 0; i < n; i++) { const r = lerp(r0, r1, R()); c.beginPath(); c.arc(R() * w, R() * h, r, 0, 7); c.fill(); } }
/* ===================== phone-mode screens: iPhone-style layout, own icons and wallpaper =====================
   Units are mm on the 74.7 x 132.8 mm active area (portrait). */
const UIC = { time: '', date: '', wd: '', day: '', batt: 82 };
function clock() { const d = new Date(), t = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }), a = d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  if (t === UIC.time) return false; UIC.time = t; UIC.date = a[0].toUpperCase() + a.slice(1); UIC.wd = d.toLocaleDateString('ru-RU', { weekday: 'short' }).toUpperCase(); UIC.day = String(d.getDate()); return true; }
clock();

const IM = {}; // картинки: wall — обои, hero — фон игрового режима, covers — девять обложек в ряд
function squircle(c, x, y, s) {
  const a = s / 2, n = 5; c.beginPath();
  for (let i = 0; i <= 160; i++) { const t = i / 160 * 2 * Math.PI, ct = Math.cos(t), st = Math.sin(t), px = x + a * Math.sign(ct) * Math.pow(Math.abs(ct), 2 / n), py = y + a * Math.sign(st) * Math.pow(Math.abs(st), 2 / n); if (i) c.lineTo(px, py); else c.moveTo(px, py); }
  c.closePath();
}
function wall(c, W, H, dim) {
  c.fillStyle = '#020206'; c.fillRect(0, 0, W, H);
  if (IM.wall) c.drawImage(IM.wall, 0, 0, W, H);
  if (dim) { c.fillStyle = `rgba(2,2,6,${dim})`; c.fillRect(0, 0, W, H); }
}

// ---------- status bar: small time on the left (home only), signal / LTE / battery on the right
// text placed by its real ink box (not the font's em box): it lands exactly where asked in any font
function inkTxt(c, s, x, cy, size, col, wgt, al = 'center') {
  c.save(); c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.font = `${wgt} 100px ${FONT}`; const m = c.measureText(s), k = size / 100;
  let l = -m.actualBoundingBoxLeft * k, r = m.actualBoundingBoxRight * k, a = m.actualBoundingBoxAscent * k, d = m.actualBoundingBoxDescent * k;
  if (![l, r, a, d].every(Number.isFinite)) { l = 0; r = m.width * k; a = .72 * size; d = 0; }
  const capA = c.measureText('Н').actualBoundingBoxAscent * k;   // vertical: centre on the capital height, so every word in a row shares one baseline
  const ox = al === 'right' ? x - r : al === 'left' ? x - l : x - (l + r) / 2, by = cy + (Number.isFinite(capA) && capA > 0 ? capA : a - d) / 2;
  c.font = `${wgt} ${size}px ${FONT}`; c.fillText(s, ox, by); c.restore();
  return { x0: ox + l, x1: ox + r, top: by - a, base: by + d };
}
function statusBar(c, W, H, withTime) {
  const cy = 3.45;   // one optical centre line for the time, the bars, LTE and the battery
  if (withTime) inkTxt(c, UIC.time, 9.6, cy, 2.5, '#fff', 650);
  // battery: whole body tinted, charged part solid, the percent exactly in the middle of the body
  const w = 7.4, h = 3.4, x0 = W - 4.7 - w, y0 = cy - h / 2;
  c.save(); rrPath(c, x0, y0, w, h, 1.05); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); c.clip();
  c.fillStyle = '#fff'; c.fillRect(x0, y0, w * UIC.batt / 100, h); c.restore();
  c.fillStyle = 'rgba(255,255,255,.4)'; rrPath(c, x0 + w + .3, cy - .6, .5, 1.2, .22); c.fill();
  inkTxt(c, String(UIC.batt), x0 + w / 2, cy, 2.35, '#111', 800);
  // LTE and the signal bars, laid out right-to-left from the battery on the same line
  const t = inkTxt(c, 'LTE', x0 - 1.6, cy, 2.35, '#fff', 700, 'right'), ch = t.base - t.top;
  const bw = .9, bp = 1.3, bx = t.x0 - 1.0 - (3 * bp + bw);
  [.42, .61, .8, 1].forEach((f, i) => { c.fillStyle = '#fff'; rrPath(c, bx + i * bp, t.base - ch * f, bw, ch * f, .25); c.fill(); });
}

// ---------- иконки: пластина со светом по верхней кромке и знак из двух слоёв — матовое стекло сзади, белый спереди
const lin = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((v, i) => Array.isArray(v) ? g.addColorStop(v[0], v[1]) : g.addColorStop(i / (st.length - 1), v)); return g; };
const rad = (c, x, y, r0, r1, ...st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((v, i) => Array.isArray(v) ? g.addColorStop(v[0], v[1]) : g.addColorStop(i / (st.length - 1), v)); return g; };
const fillC = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const ringC = (c, x, y, r, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
const rrF = (c, x, y, w, h, r, col) => { rrPath(c, x, y, w, h, r); c.fillStyle = col; c.fill(); };
const poly = (c, P, col) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = col; c.fill(); };
const line = (c, P, w, col) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const soft = (c, col, blur, dy, f) => { c.save(); c.shadowColor = col; c.shadowBlur = blur; c.shadowOffsetY = dy; f(); c.restore(); };
const WH = c => lin(c, 0, -8, 0, 8, '#ffffff', '#e9edf6'), GL1 = 'rgba(255,255,255,.42)';
function appIcon(c, x, y, s, bg, glyph, shadow = true) {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (shadow) { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 16; c.shadowOffsetY = 5; }
  squircle(c, x, y, s); c.fillStyle = lin(c, x - s * .18, y - s / 2, x + s * .18, y + s / 2, ...bg); c.fill();
  c.shadowColor = 'transparent'; squircle(c, x, y, s); c.clip();
  const u = s / 20; c.save(); c.translate(x, y); c.scale(u, u);
  c.fillStyle = rad(c, -5, -11, 0, 17, 'rgba(255,255,255,.26)', 'rgba(255,255,255,0)'); c.fillRect(-10, -10, 20, 20);
  c.fillStyle = lin(c, 0, 4, 0, 10, 'rgba(0,0,0,0)', 'rgba(0,0,0,.14)'); c.fillRect(-10, 4, 20, 6);
  glyph(c); c.restore();
  squircle(c, x, y, s - .02); c.lineWidth = .30; c.strokeStyle = lin(c, x, y - s / 2, x, y + s / 2, [0, 'rgba(255,255,255,.62)'], [.18, 'rgba(255,255,255,.16)'], [.6, 'rgba(255,255,255,.05)'], [1, 'rgba(255,255,255,.14)']); c.stroke();
  c.restore();
}
const D = 'rgba(0,0,0,.30)';
const GL = {
  calendar(c) {
    c.fillStyle = lin(c, 0, -10, 0, -2.6, '#ff9240', '#f0570c'); c.fillRect(-11, -11, 22, 8.5); c.fillStyle = 'rgba(160,50,0,.35)'; c.fillRect(-11, -2.6, 22, .22);
    for (const x of [-4.6, 4.6]) { rrF(c, x - .62, -9.7, 1.24, 3.0, .62, 'rgba(120,34,0,.40)'); rrF(c, x - .42, -9.9, .84, 2.8, .42, '#fff3e8'); }
    txt(c, UIC.wd, 0, -5.0, 2.9, '#fff', { a: 'center', w: 750, ls: .12 }); txt(c, UIC.day, 0, 3.75, 9.6, '#1b1c21', { a: 'center', w: 650 });
  },
  photos(c) {
    fillC(c, 4.3, -3.9, 5.6, 'rgba(255,236,170,.30)'); fillC(c, 4.3, -3.9, 2.75, lin(c, 0, -6.6, 0, -1.2, '#fff6cf', '#ffc94a'));
    poly(c, [[-11, 11], [-11, 3.6], [-3.6, -3.7], [1.8, 2.0], [5.2, -1.2], [11, 4.4], [11, 11]], lin(c, 0, -4, 0, 9, 'rgba(255,255,255,.72)', 'rgba(255,255,255,.22)'));
    poly(c, [[-3.6, -3.7], [-1.35, -1.3], [-2.4, -.5], [-3.5, -1.3], [-4.6, -.3], [-5.9, -1.4]], '#ffffff');
    soft(c, 'rgba(10,50,120,.45)', 12, -2, () => { c.fillStyle = lin(c, 0, 3, 0, 10, '#ffffff', '#dfeaff'); c.beginPath(); c.moveTo(-11, 11); c.lineTo(-11, 6.6); c.bezierCurveTo(-6, 2.6, -1.5, 8.6, 3.5, 6.2); c.bezierCurveTo(6.4, 4.8, 8.6, 4.4, 11, 5.2); c.lineTo(11, 11); c.fill(); });
  },
  camera(c) {
    soft(c, 'rgba(0,0,0,.7)', 14, 4, () => fillC(c, 0, .5, 7.1, lin(c, -5, -6, 5, 7, '#e3e7ee', '#7d848f', '#c9ced7', '#666c77')));
    fillC(c, 0, .5, 6.25, '#0a0b0f'); ringC(c, 0, .5, 5.35, .55, lin(c, 0, -5, 0, 6, '#ff9a4a', '#ff5a10'));
    fillC(c, 0, .5, 4.7, rad(c, -1.2, -1.0, .2, 6.2, '#5a78c8', '#28285e', '#0a0a18')); fillC(c, 0, .5, 2.2, rad(c, .5, 1.0, 0, 2.4, '#0a1230', '#05060d')); ringC(c, 0, .5, 3.3, .18, 'rgba(160,190,255,.30)');
    c.save(); c.beginPath(); c.arc(0, .5, 4.7, 0, 7); c.clip(); c.fillStyle = lin(c, -3.4, -4, .6, 1.4, 'rgba(255,255,255,.85)', 'rgba(255,255,255,0)'); c.beginPath(); c.ellipse(-1.75, -1.75, 2.05, 1.25, -.72, 0, 7); c.fill(); fillC(c, 1.9, 2.5, .62, 'rgba(190,120,255,.75)'); c.restore();
    fillC(c, 7.05, -6.9, 1.12, rad(c, 7.05, -6.9, 0, 1.12, '#fffbe9', '#ffd68a'));
  },
  weather(c) {
    fillC(c, 3.0, -3.0, 7.2, rad(c, 3, -3, 3, 7.2, 'rgba(255,214,90,.55)', 'rgba(255,214,90,0)')); fillC(c, 3.0, -3.0, 4.35, lin(c, 0, -7.2, 0, 1.2, '#fff0a6', '#ffb81f'));
    const cl = (x, y, k) => { c.beginPath(); c.arc(x - 3.9 * k, y + 1.5 * k, 2.9 * k, Math.PI * .5, Math.PI * 1.42); c.arc(x - .7 * k, y - 1.2 * k, 3.9 * k, Math.PI * 1.08, Math.PI * 1.86); c.arc(x + 4.0 * k, y + 1.25 * k, 3.15 * k, Math.PI * 1.36, Math.PI * .5); c.closePath(); };
    soft(c, 'rgba(8,50,130,.45)', 14, 5, () => { cl(-.9, 2.5, 1.06); c.fillStyle = lin(c, 0, -4, 0, 7, '#ffffff', '#cfe3ff'); c.fill(); });
  },
  clock(c) {
    soft(c, 'rgba(0,0,0,.6)', 12, 4, () => fillC(c, 0, 0, 7.7, lin(c, 0, -8, 0, 8, '#ffffff', '#dfe3ea'))); ringC(c, 0, 0, 7.25, .9, lin(c, 0, -7, 0, 7, '#ff9444', '#f2550a'));
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r0 = i % 3 ? 5.35 : 4.75; line(c, [[Math.sin(a) * r0, -Math.cos(a) * r0], [Math.sin(a) * 5.95, -Math.cos(a) * 5.95]], i % 3 ? .34 : .62, i % 3 ? '#9aa0ab' : '#23252b'); }
    const d = new Date(), M = d.getMinutes() / 60 * 2 * Math.PI, H = ((d.getHours() % 12) + d.getMinutes() / 60) / 12 * 2 * Math.PI;
    soft(c, D, 5, 2, () => { line(c, [[-Math.sin(H) * .9, Math.cos(H) * .9], [Math.sin(H) * 3.3, -Math.cos(H) * 3.3]], 1.05, '#17181c'); line(c, [[-Math.sin(M) * .9, Math.cos(M) * .9], [Math.sin(M) * 5.0, -Math.cos(M) * 5.0]], .72, '#17181c'); }); fillC(c, 0, 0, .95, '#ff6a18'); fillC(c, 0, 0, .34, '#fff');
  },
  maps(c) {
    soft(c, 'rgba(0,60,25,.50)', 14, 5, () => poly(c, [[-7.4, -4.6], [-2.5, -6.4], [2.5, -4.6], [7.4, -6.4], [7.4, 5.6], [2.5, 7.4], [-2.5, 5.6], [-7.4, 7.4]], '#fff'));
    poly(c, [[-7.4, -4.6], [-2.5, -6.4], [-2.5, 5.6], [-7.4, 7.4]], '#ffffff'); poly(c, [[-2.5, -6.4], [2.5, -4.6], [2.5, 7.4], [-2.5, 5.6]], '#dff0e4'); poly(c, [[2.5, -4.6], [7.4, -6.4], [7.4, 5.6], [2.5, 7.4]], '#f8fdf9');
    c.save(); c.beginPath(); c.moveTo(-7.4, -4.6); c.lineTo(-2.5, -6.4); c.lineTo(2.5, -4.6); c.lineTo(7.4, -6.4); c.lineTo(7.4, 5.6); c.lineTo(2.5, 7.4); c.lineTo(-2.5, 5.6); c.lineTo(-7.4, 7.4); c.clip();
    c.lineWidth = 1.9; c.strokeStyle = '#9fd4ff'; c.beginPath(); c.moveTo(-8, -1.5); c.bezierCurveTo(-4, -3.6, -2, .2, 1, -.8); c.bezierCurveTo(4, -1.8, 5, 2.6, 8, 1.2); c.stroke(); c.lineWidth = 1.0; c.strokeStyle = '#ffb43a'; c.beginPath(); c.moveTo(-5.6, 7.4); c.bezierCurveTo(-5.0, 2.6, .4, 4.8, 2.7, 1.9); c.stroke(); c.restore();
    soft(c, 'rgba(120,20,0,.45)', 8, 3, () => { c.beginPath(); c.arc(2.7, -3.6, 3.05, Math.PI * .84, Math.PI * 2.16); c.quadraticCurveTo(4.6, -.2, 2.7, 2.2); c.quadraticCurveTo(.8, -.2, 2.7 - 3.05 * Math.cos(Math.PI * .16), -3.6 + 3.05 * Math.sin(Math.PI * .16)); c.closePath(); c.fillStyle = lin(c, 0, -6.6, 0, 2, '#ff8a3c', '#f04a0a'); c.fill(); }); fillC(c, 2.7, -3.6, 1.22, '#fff');
  },
  notes(c) {
    c.save(); c.translate(1.0, -.5); c.rotate(.13); rrF(c, -5.6, -6.7, 11.2, 13.8, 1.3, 'rgba(255,255,255,.55)'); c.restore();
    c.save(); c.translate(-.6, .4); c.rotate(-.05); soft(c, 'rgba(130,80,0,.42)', 12, 4, () => rrF(c, -5.6, -6.9, 11.2, 13.8, 1.3, lin(c, 0, -7, 0, 7, '#ffffff', '#fff6df')));
    line(c, [[-3.5, -4.1], [1.6, -4.1]], .95, '#f08a00'); for (const [y, w] of [[-1.3, 3.5], [1.1, 3.5], [3.5, 1.2]]) line(c, [[-3.5, y], [w, y]], .55, '#d9c7a0'); c.restore();
    c.save(); c.translate(4.5, 3.6); c.rotate(-.78); soft(c, 'rgba(90,50,0,.45)', 8, 3, () => { rrF(c, -.95, -6.6, 1.9, 9.0, .5, lin(c, -1, 0, 1, 0, '#ff9b4d', '#f25c0c')); poly(c, [[-.95, 2.2], [.95, 2.2], [0, 4.5]], '#ffe2bd'); }); poly(c, [[-.36, 3.7], [.36, 3.7], [0, 4.5]], '#33271c'); rrF(c, -.95, -6.9, 1.9, 1.5, .5, '#fff'); c.restore();
  },
  settings(c) {
    const N = 10, gear = (R0, R1) => { c.beginPath(); for (let i = 0; i < N * 24; i++) { const a = i / (N * 24) * 2 * Math.PI, t = Math.cos(a * N), k = clamp(t * 2.4, -1, 1), r = lerp(R0, R1, k * .5 + .5); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); };
    soft(c, 'rgba(0,0,0,.50)', 12, 4, () => { gear(6.35, 7.9); c.fillStyle = lin(c, -5, -7, 5, 7, '#ffffff', '#c3c9d4', '#eef1f6'); c.fill(); }); fillC(c, 0, 0, 4.55, lin(c, 0, -5, 0, 5, '#4a505b', '#6d7480'));
    for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * Math.PI - Math.PI / 2; line(c, [[Math.cos(a) * 1.4, Math.sin(a) * 1.4], [Math.cos(a) * 5.0, Math.sin(a) * 5.0]], 1.15, '#eef1f6'); } fillC(c, 0, 0, 2.15, '#eef1f6'); fillC(c, 0, 0, 1.3, lin(c, 0, -1.3, 0, 1.3, '#ff9444', '#f2550a'));
  },
  music(c) {
    ringC(c, 0, 0, 7.6, .42, 'rgba(255,255,255,.20)'); ringC(c, 0, 0, 5.6, .42, 'rgba(255,255,255,.13)');
    soft(c, 'rgba(50,0,110,.55)', 12, 4, () => { c.fillStyle = WH(c); c.beginPath(); c.moveTo(-3.3, -4.5); c.quadraticCurveTo(-3.3, -5.4, -2.4, -5.65); c.lineTo(4.4, -7.35); c.quadraticCurveTo(5.5, -7.55, 5.5, -6.5); c.lineTo(5.5, 2.7); c.lineTo(4.05, 2.7); c.lineTo(4.05, -3.2); c.lineTo(-1.85, -1.7); c.lineTo(-1.85, 4.6); c.lineTo(-3.3, 4.6); c.closePath(); c.fill(); for (const [x, y] of [[-4.0, 4.7], [3.35, 2.9]]) { c.beginPath(); c.ellipse(x, y, 2.35, 1.82, -.38, 0, 7); c.fill(); } });
  },
  video(c) { fillC(c, 0, 0, 7.5, 'rgba(255,255,255,.20)'); ringC(c, 0, 0, 7.5, .3, 'rgba(255,255,255,.40)'); soft(c, 'rgba(110,10,0,.50)', 12, 4, () => { c.fillStyle = WH(c); c.strokeStyle = '#fff'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(-2.1, -3.6); c.lineTo(4.0, 0); c.lineTo(-2.1, 3.6); c.closePath(); c.stroke(); c.fill(); }); },
  files(c) {
    c.beginPath(); c.moveTo(-7.4, 4); c.lineTo(-7.4, -4.6); c.quadraticCurveTo(-7.4, -6.1, -5.9, -6.1); c.lineTo(-2.5, -6.1); c.quadraticCurveTo(-1.7, -6.1, -1.2, -5.5); c.lineTo(-.5, -4.6); c.lineTo(5.9, -4.6); c.quadraticCurveTo(7.4, -4.6, 7.4, -3.1); c.lineTo(7.4, 4); c.closePath(); c.fillStyle = lin(c, 0, -6, 0, 4, 'rgba(255,255,255,.75)', 'rgba(255,255,255,.40)'); c.fill();
    rrF(c, -5.6, -3.4, 11.2, 5, .7, 'rgba(255,255,255,.80)'); soft(c, 'rgba(0,40,120,.45)', 12, -1, () => rrF(c, -7.4, -1.7, 14.8, 8.4, 1.5, lin(c, 0, -2, 0, 7, '#ffffff', '#dbe9ff'))); rrF(c, -1.9, 4.0, 3.8, .75, .37, '#8dbcf7');
  },
  store(c) {
    c.lineWidth = 1.15; c.strokeStyle = 'rgba(255,255,255,.72)'; c.beginPath(); c.moveTo(-3.1, -1.5); c.lineTo(-3.1, -3.7); c.arc(0, -3.7, 3.1, Math.PI, 0); c.lineTo(3.1, -1.5); c.stroke();
    soft(c, 'rgba(0,50,70,.50)', 12, 4, () => { c.beginPath(); c.moveTo(-5.6, -2.9); c.lineTo(5.6, -2.9); c.quadraticCurveTo(6.3, -2.9, 6.4, -2.2); c.lineTo(7.1, 5.7); c.quadraticCurveTo(7.2, 7.3, 5.6, 7.3); c.lineTo(-5.6, 7.3); c.quadraticCurveTo(-7.2, 7.3, -7.1, 5.7); c.lineTo(-6.4, -2.2); c.quadraticCurveTo(-6.3, -2.9, -5.6, -2.9); c.closePath(); c.fillStyle = lin(c, 0, -3, 0, 7, '#ffffff', '#d5f1f8'); c.fill(); });
    c.lineWidth = .95; c.strokeStyle = '#1391b0'; c.beginPath(); c.arc(0, .1, 3.1, .12, Math.PI - .12); c.stroke(); fillC(c, -3.1, .1, .72, '#1391b0'); fillC(c, 3.1, .1, .72, '#1391b0');
  },
  calc(c) {
    const T = [[-7.1, -7.1, 0], [.5, -7.1, 1], [-7.1, .5, 2], [.5, .5, 3]]; T.forEach(([x, y, k]) => { soft(c, 'rgba(0,0,0,.30)', 7, 2, () => rrF(c, x, y, 6.6, 6.6, 1.7, k === 3 ? lin(c, 0, y, 0, y + 6.6, '#ffa251', '#f4600f') : lin(c, 0, y, 0, y + 6.6, '#ffffff', '#dfe4ee'))); const X = x + 3.3, Y = y + 3.3, q = 1.75, col = k === 3 ? '#fff' : '#38404f';
      if (k === 0) { line(c, [[X - q, Y], [X + q, Y]], .82, col); line(c, [[X, Y - q], [X, Y + q]], .82, col); } if (k === 1) line(c, [[X - q, Y], [X + q, Y]], .82, col); if (k === 2) { line(c, [[X - 1.3, Y - 1.3], [X + 1.3, Y + 1.3]], .82, col); line(c, [[X + 1.3, Y - 1.3], [X - 1.3, Y + 1.3]], .82, col); } if (k === 3) { line(c, [[X - q, Y - .85], [X + q, Y - .85]], .82, col); line(c, [[X - q, Y + .85], [X + q, Y + .85]], .82, col); } });
  },
  contacts(c) {
    const P = (x, y, k) => { c.beginPath(); c.arc(x, y - 2.9 * k, 3.05 * k, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 6.1 * k, y + 7 * k); c.bezierCurveTo(x - 6.1 * k, y - .4 * k, x + 6.1 * k, y - .4 * k, x + 6.1 * k, y + 7 * k); c.quadraticCurveTo(x, y + 8.4 * k, x - 6.1 * k, y + 7 * k); c.fill(); };
    c.fillStyle = 'rgba(255,255,255,.46)'; P(3.4, -.7, .86); soft(c, 'rgba(60,40,20,.50)', 12, 3, () => { c.fillStyle = WH(c); P(-1.6, .4, .98); });
  },
  voice(c) { [2.2, 4.6, 8.2, 11.6, 6.2, 13.2, 7.4, 10.0, 5.2, 2.4].forEach((h, i) => { const x = -6.75 + i * 1.5, a = h * .47; line(c, [[x, -a], [x, a]], .88, i === 5 ? '#ffb066' : 'rgba(255,255,255,' + (.62 + .38 * h / 13.2) + ')'); }); },
  android(c) { rrF(c, -7, -7, 6.3, 6.3, 1.75, WH(c)); fillC(c, 3.85, -3.85, 3.2, 'rgba(255,255,255,.60)'); rrF(c, -7, .7, 6.3, 6.3, 1.75, 'rgba(255,255,255,.60)'); rrF(c, .7, .7, 6.3, 6.3, 1.75, WH(c)); },
  games(c) {
    soft(c, 'rgba(15,10,90,.60)', 14, 5, () => { c.beginPath(); c.moveTo(-4.3, -4.9); c.bezierCurveTo(-2.4, -5.2, -1.9, -4.1, 0, -4.1); c.bezierCurveTo(1.9, -4.1, 2.4, -5.2, 4.3, -4.9); c.bezierCurveTo(7.4, -4.5, 8.4, .4, 8.5, 3.6); c.bezierCurveTo(8.6, 6.2, 6.0, 6.7, 4.7, 4.7); c.bezierCurveTo(3.8, 3.3, 3.2, 2.6, 1.9, 2.6); c.lineTo(-1.9, 2.6); c.bezierCurveTo(-3.2, 2.6, -3.8, 3.3, -4.7, 4.7); c.bezierCurveTo(-6.0, 6.7, -8.6, 6.2, -8.5, 3.6); c.bezierCurveTo(-8.4, .4, -7.4, -4.5, -4.3, -4.9); c.closePath(); c.fillStyle = lin(c, 0, -5, 0, 6, '#ffffff', '#d9dcff'); c.fill(); });
    rrF(c, -6.1, -1.75, 3.9, 1.3, .35, '#4b46d6'); rrF(c, -4.8, -3.05, 1.3, 3.9, .35, '#4b46d6'); [[4.2, -2.9, '#ff7a2a'], [5.65, -1.1, '#4b46d6'], [2.75, -1.1, '#4b46d6'], [4.2, .7, '#4b46d6']].forEach(([x, y, k]) => fillC(c, x, y, .82, k));
  },
  pads(c) {
    soft(c, 'rgba(0,0,0,.75)', 12, 4, () => rrF(c, -5.1, -8.2, 10.2, 16.4, 2.1, lin(c, -5, -8, 5, 8, '#6a6f7a', '#33363e'))); rrPath(c, -5.1, -8.2, 10.2, 16.4, 2.1); c.lineWidth = .25; c.strokeStyle = 'rgba(255,255,255,.45)'; c.stroke();
    for (const y of [-4.25, 4.25]) { fillC(c, 1.0, y, 3.15, lin(c, -2, y - 3, 3, y + 3, '#3a3d45', '#1b1c21')); ringC(c, 1.0, y, 3.15, .52, lin(c, 0, y - 3, 0, y + 3, '#ff9a4a', '#ff5a10')); } fillC(c, -3.2, -6.3, 1.05, '#0b0c10'); ringC(c, -3.2, -6.3, 1.05, .2, 'rgba(255,255,255,.5)'); rrF(c, -4.0, -4.1, 1.75, 11.0, .3, 'rgba(0,0,0,.28)');
  },
  term(c) { rrF(c, -7.7, -6.6, 15.4, 13.2, 1.8, lin(c, 0, -6.6, 0, 6.6, '#1d2027', '#0a0b0f')); rrPath(c, -7.7, -6.6, 15.4, 13.2, 1.8); c.lineWidth = .24; c.strokeStyle = 'rgba(255,255,255,.28)'; c.stroke(); ['#ff6a4a', '#ffc14a', '#3ddc84'].forEach((k, i) => fillC(c, -5.7 + i * 1.75, -4.7, .56, k)); line(c, [[-5.3, -1.6], [-2.5, .8], [-5.3, 3.2]], 1.15, '#ff8a3a'); line(c, [[-.6, 3.4], [4.4, 3.4]], 1.15, '#ffffff'); },
  modes(c) { if (IM.wall) c.drawImage(IM.wall, 0, 2400 * .515 - 540, 1080, 1080, -10, -10, 20, 20); else fillC(c, 0, 0, 5, '#000'); },
  phone(c) { soft(c, 'rgba(0,70,20,.55)', 12, 4, () => { c.save(); c.translate(.2, .1); c.rotate(-2.356); c.beginPath(); c.moveTo(-7.7, .1); c.bezierCurveTo(-7.6, -5.4, 7.6, -5.4, 7.7, .1); c.lineTo(7.7, 1.5); c.quadraticCurveTo(7.7, 2.7, 6.5, 2.6); c.lineTo(4.4, 2.35); c.quadraticCurveTo(3.4, 2.2, 3.3, 1.2); c.lineTo(3.15, -.35); c.bezierCurveTo(1.3, -1.0, -1.3, -1.0, -3.15, -.35); c.lineTo(-3.3, 1.2); c.quadraticCurveTo(-3.4, 2.2, -4.4, 2.35); c.lineTo(-6.5, 2.6); c.quadraticCurveTo(-7.7, 2.7, -7.7, 1.5); c.closePath(); c.fillStyle = '#fff'; c.lineWidth = .5; c.strokeStyle = '#fff'; c.stroke(); c.fill(); c.restore(); }); },
  msg(c) {
    const B = (x, y, w, h, t) => { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + t * w * .30, y + h * .72); c.quadraticCurveTo(x + t * w * .62, y + h * 1.12, x + t * w * .98, y + h * 1.26); c.quadraticCurveTo(x + t * w * .86, y + h * .92, x + t * w * .80, y + h * .42); c.closePath(); c.fill(); };
    c.fillStyle = 'rgba(255,255,255,.42)'; B(3.0, -2.6, 5.5, 4.3, 1); soft(c, 'rgba(10,20,110,.55)', 12, 4, () => { c.fillStyle = WH(c); B(-1.4, .9, 6.3, 5.0, -1); }); for (const x of [-4.0, -1.4, 1.2]) fillC(c, x, .9, .78, '#4a68e8');
  },
  web(c) {
    soft(c, 'rgba(120,30,0,.45)', 12, 4, () => fillC(c, 0, 0, 7.6, lin(c, 0, -8, 0, 8, '#ffffff', '#ffe6d2'))); c.save(); c.beginPath(); c.arc(0, 0, 7.6, 0, 7); c.clip(); c.strokeStyle = '#ee6410'; c.lineWidth = .62; c.beginPath(); c.ellipse(0, 0, 3.4, 7.6, 0, 0, 7); c.moveTo(0, -8); c.lineTo(0, 8); c.moveTo(-8, 0); c.lineTo(8, 0); c.stroke(); for (const y of [-8.9, 8.9]) { c.beginPath(); c.ellipse(0, y, 8.4, 5.2, 0, 0, 7); c.stroke(); } c.restore(); ringC(c, 0, 0, 7.3, .6, '#ee6410');
  },
  mail(c) {
    soft(c, 'rgba(0,45,110,.50)', 12, 4, () => rrF(c, -7.7, -5.4, 15.4, 10.8, 1.5, lin(c, 0, -5, 0, 5, '#eaf4ff', '#ffffff'))); c.save(); rrPath(c, -7.7, -5.4, 15.4, 10.8, 1.5); c.clip(); line(c, [[-8, 6], [-1.7, -.2]], .5, '#a9cdf4'); line(c, [[8, 6], [1.7, -.2]], .5, '#a9cdf4');
    soft(c, 'rgba(0,60,140,.40)', 7, 3, () => { c.beginPath(); c.moveTo(-8.4, -5.9); c.lineTo(-.95, 1.0); c.quadraticCurveTo(0, 1.8, .95, 1.0); c.lineTo(8.4, -5.9); c.closePath(); c.fillStyle = lin(c, 0, -6, 0, 2, '#ffffff', '#f3f9ff'); c.fill(); }); c.restore();
  },
  torch(c) { poly(c, [[-3.3, -7.2], [3.3, -7.2], [3.3, -4.9], [1.95, -2.2], [1.95, 6.2], [-1.95, 6.2], [-1.95, -2.2], [-3.3, -4.9]], '#fff'); rrF(c, -1.95, 4.6, 3.9, 2.8, .9, '#fff'); rrF(c, -3.3, -5.45, 6.6, .55, 0, 'rgba(20,20,26,.75)'); rrF(c, -.55, -.9, 1.1, 2.5, .55, 'rgba(20,20,26,.85)'); },
  camsmall(c) { rrF(c, -7.2, -4.3, 14.4, 10.4, 2.1, '#fff'); poly(c, [[-3.3, -4], [-2.1, -6.2], [2.1, -6.2], [3.3, -4]], '#fff'); ringC(c, 0, .9, 2.85, .95, 'rgba(20,20,26,.88)'); fillC(c, 5.2, -2.3, .55, 'rgba(20,20,26,.7)'); },
};
const APPS = [
  ['Календарь', ['#ffffff', '#eef0f5'], 'calendar'], ['Фото', ['#2f6bf0', '#59a6ff', '#ffc9a0'], 'photos'], ['Камера', ['#464a54', '#191b20'], 'camera'], ['Погода', ['#1f6cf2', '#6dbcff'], 'weather'],
  ['Часы', ['#3b3e47', '#131418'], 'clock'], ['Карты', ['#46dd86', '#0f8f4c'], 'maps'], ['Заметки', ['#ffdc5c', '#f5a800'], 'notes'], ['Настройки', ['#8b929e', '#454b56'], 'settings'],
  ['Музыка', ['#c07bff', '#5f22d6'], 'music'], ['Видео', ['#ff7f5c', '#d92b1a'], 'video'], ['Файлы', ['#63b1ff', '#1a62da'], 'files'], ['Магазин', ['#2edcf2', '#0b7896'], 'store'],
  ['Калькулятор', ['#717d92', '#333b49'], 'calc'], ['Контакты', ['#c2a68c', '#7b614b'], 'contacts'], ['Диктофон', ['#2fd9c0', '#0b6d68'], 'voice'], ['Android', ['#4be38f', '#128c4d'], 'android'],
  ['Игры', ['#8d93ff', '#3a30cf'], 'games'], ['Тачпады', ['#4a4e58', '#15161a'], 'pads'], ['Терминал', ['#4a4f5b', '#20232a'], 'term'], ['Режимы', ['#0a0a0e', '#020204'], 'modes'],
];
const DOCK = [['Телефон', ['#4be676', '#12953a'], 'phone'], ['Сообщения', ['#7d9aff', '#2f4be0'], 'msg'], ['Браузер', ['#ffa24a', '#e4540a'], 'web'], ['Почта', ['#58b6ff', '#1269d4'], 'mail']];
function label(c, s, x, y, size = 1.9) { c.save(); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 7; c.shadowOffsetY = 1; inkTxt(c, s, x, y, size, '#fff', 550); c.restore(); }
function homeBar(c, W, H) { rrF(c, W / 2 - 11, H - 2.2, 22, .8, .4, 'rgba(255,255,255,.92)'); }
// матовое стекло: подсвеченная кромка, чуть светлее сверху
function glass(c, x, y, w, h, r, a = 1) { c.save(); rrPath(c, x, y, w, h, r); c.fillStyle = lin(c, 0, y, 0, y + h, `rgba(120,118,132,${.40 * a})`, `rgba(66,64,76,${.40 * a})`); c.fill(); c.lineWidth = .13; c.strokeStyle = lin(c, 0, y, 0, y + h, `rgba(255,255,255,${.42 * a})`, `rgba(255,255,255,${.08 * a})`, `rgba(255,255,255,${.18 * a})`); c.stroke(); c.restore(); }

function paintHome(c, W, H) {
  wall(c, W, H, .30); c.fillStyle = lin(c, 0, 0, 0, 12, 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)'); c.fillRect(0, 0, W, 12);
  statusBar(c, W, H, true);
  const s = 11.2, mL = 2.8, cw = (W - 2 * mL) / 4, y0 = 17.0, py = 22.35;
  APPS.forEach((a, i) => { const x = mL + cw * (i % 4 + .5), y = y0 + Math.floor(i / 4) * py; appIcon(c, x, y, s, a[1], GL[a[2]]); label(c, a[0], x, y + s / 2 + 2.05); });
  rrF(c, W / 2 - 2.0, H - 26.3, 2.6, .9, .45, '#fff'); fillC(c, W / 2 + 1.75, H - 25.85, .45, 'rgba(255,255,255,.42)');
  glass(c, 2.4, H - 22.6, W - 4.8, 17.9, 7.4); DOCK.forEach((a, i) => appIcon(c, mL + cw * (i + .5), H - 13.65, s, a[1], GL[a[2]]));
  homeBar(c, W, H);
}
function paintLock(c, W, H) {
  wall(c, W, H, 0); c.fillStyle = lin(c, 0, 0, 0, 46, 'rgba(0,0,0,.40)', 'rgba(0,0,0,0)'); c.fillRect(0, 0, W, 46);
  statusBar(c, W, H, false);
  c.save(); c.strokeStyle = '#fff'; c.lineWidth = .34; c.beginPath(); c.arc(W / 2, 6.6, .72, Math.PI, 0); c.lineTo(W / 2 + .72, 7.4); c.moveTo(W / 2 - .72, 7.4); c.lineTo(W / 2 - .72, 6.6); c.stroke(); rrF(c, W / 2 - 1.15, 7.2, 2.3, 1.8, .38, '#fff'); c.restore();
  inkTxt(c, UIC.date, W / 2, 13.2, 2.75, 'rgba(255,255,255,.95)', 600);
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 24; inkTxt(c, UIC.time, W / 2, 25.6, 20.5, '#fff', 600); c.restore();
  inkTxt(c, 'Москва  ·  2 °C  ·  облачно', W / 2, 38.4, 2.05, 'rgba(255,226,198,.95)', 550);
  const ny = H - 41.5; glass(c, 2.8, ny, W - 5.6, 13.2, 4.4, 1.35); appIcon(c, 8.6, ny + 6.6, 7.0, DOCK[1][1], GL.msg, false);
  txt(c, 'Горбушка', 13.8, ny + 4.4, 2.1, '#fff', { w: 700 }); txt(c, 'сейчас', W - 6.0, ny + 4.4, 1.7, 'rgba(255,255,255,.68)', { a: 'right', w: 500 }); txt(c, 'Детали для Eclipse пришли, забирай', 13.8, ny + 8.8, 1.95, 'rgba(255,255,255,.94)', { w: 450 });
  for (const [x, g] of [[11.4, GL.torch], [W - 11.4, GL.camsmall]]) { glass(c, x - 4.6, H - 17.6, 9.2, 9.2, 4.6, 1.1); c.save(); c.translate(x, H - 13.0); c.scale(.29, .29); c.lineCap = 'round'; c.lineJoin = 'round'; g(c); c.restore(); }
  inkTxt(c, 'Проведите вверх, чтобы открыть', W / 2, H - 5.4, 1.6, 'rgba(255,255,255,.78)', 500);
  homeBar(c, W, H);
}

// ---------------------------------------------------------------- игровой режим: лаунчер как у приставки; названия и рисунки свои
const GAMES = [['Закатная трасса', 'Гонки', 0], ['Орбита', 'Космос', 1], ['Тихий лес', 'Приключение', 2], ['Неон-сити', 'Детектив', 3], ['Дюны', 'Выживание', 4], ['Красная луна', 'Экшен', 5], ['Глубина', 'Подводный мир', 6], ['Сияние', 'Зима', 7], ['Рассвет', 'Полёт', 8]];
function cover(c, i, x, y, w, h, r) { c.save(); rrPath(c, x, y, w, h, r); c.clip(); if (IM.covers) { const k = IM.covers.width / 9; c.drawImage(IM.covers, i * k, 0, k, IM.covers.height, x, y, w, h); } else { c.fillStyle = '#223'; c.fillRect(x, y, w, h); } c.restore(); }
function paintGame(c, W, H) {
  const lx = 7.6, G0 = GAMES[0]; c.fillStyle = '#050409'; c.fillRect(0, 0, W, H); if (IM.hero) c.drawImage(IM.hero, 0, 0, W, W * .35);
  c.fillStyle = lin(c, 0, 0, W * .62, 0, 'rgba(6,4,12,.93)', 'rgba(6,4,12,.62)', 'rgba(6,4,12,0)'); c.fillRect(0, 0, W, H);
  c.fillStyle = lin(c, 0, H * .40, 0, H, [0, 'rgba(6,4,12,0)'], [.20, 'rgba(6,4,12,.08)'], [.36, 'rgba(6,4,12,.72)'], [.55, 'rgba(6,4,12,.97)'], [.62, 'rgba(6,4,12,1)'], [1, 'rgba(6,4,12,1)']); c.fillRect(0, H * .40, W, H * .6);
  c.fillStyle = lin(c, 0, 0, 0, 11, 'rgba(4,2,10,.62)', 'rgba(4,2,10,0)'); c.fillRect(0, 0, W, 11);
  // верхняя строка
  const ty = 5.6; if (IM.wall) { c.save(); c.beginPath(); c.arc(lx + 2.1, ty, 2.35, 0, 7); c.clip(); c.drawImage(IM.wall, 25, 2400 * .515 - 515, 1030, 1030, lx - .25, ty - 2.35, 4.7, 4.7); c.restore(); }
  let tx = lx + 8.0; ['Главная', 'Библиотека', 'Загрузки', 'Настройки'].forEach((s, i) => { if (!i) { const w = 11.9; rrF(c, tx - 1.9, ty - 2.05, w, 4.1, 2.05, 'rgba(255,255,255,.96)'); inkTxt(c, s, tx - 1.9 + w / 2, ty, 2.0, '#120a14', 700); tx += w + 1.4; } else { const r = inkTxt(c, s, tx, ty, 2.0, 'rgba(255,255,255,.76)', 600, 'left'); tx = r.x1 + 4.0; } });
  const tm = inkTxt(c, UIC.time, W - 7.0, ty, 2.25, '#fff', 650, 'right'), bw = 6.6, bh = 3.05, bx = tm.x0 - 3.0 - bw, by = ty - bh / 2;
  c.save(); rrPath(c, bx, by, bw, bh, .95); c.fillStyle = 'rgba(255,255,255,.38)'; c.fill(); c.clip(); c.fillStyle = '#fff'; c.fillRect(bx, by, bw * UIC.batt / 100, bh); c.restore(); rrF(c, bx + bw + .28, ty - .55, .48, 1.1, .22, 'rgba(255,255,255,.38)'); inkTxt(c, String(UIC.batt), bx + bw / 2, ty, 2.05, '#111', 800);
  const wx = bx - 3.6, wy = ty + 1.25; c.save(); c.lineCap = 'butt'; [[2.75, .62], [1.72, .62]].forEach(([r, w]) => { c.strokeStyle = '#fff'; c.lineWidth = w; c.beginPath(); c.arc(wx, wy, r, -Math.PI * .75, -Math.PI * .25); c.stroke(); }); c.beginPath(); c.moveTo(wx, wy + .05); c.arc(wx, wy + .05, .92, -Math.PI * .75, -Math.PI * .25); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore();
  // выбранная игра
  txt(c, 'ПРОДОЛЖИТЬ', lx, 15.2, 1.5, '#ffa35c', { w: 750, ls: .34 }); txt(c, G0[0], lx - .2, 20.6, 5.3, '#fff', { w: 800, ls: -.09 });
  txt(c, 'Вчера  ·  34 ч в игре  ·  достижения 18 из 40', lx, 26.0, 1.8, 'rgba(255,255,255,.82)', { w: 500 });
  rrF(c, lx, 28.5, 33, .55, .27, 'rgba(255,255,255,.22)'); rrF(c, lx, 28.5, 33 * .45, .55, .27, lin(c, lx, 0, lx + 15, 0, '#ff7a2a', '#ffb36b'));
  const b0 = 31.0, bh0 = 5.6, cy = b0 + bh0 / 2; c.save(); c.shadowColor = 'rgba(255,100,20,.60)'; c.shadowBlur = 34; c.shadowOffsetY = 6; rrF(c, lx, b0, 20.5, bh0, bh0 / 2, lin(c, 0, b0, 0, b0 + bh0, '#ff9b4e', '#f9590f')); c.restore(); rrPath(c, lx + .08, b0 + .08, 20.34, bh0 - .16, bh0 / 2); c.lineWidth = .13; c.strokeStyle = lin(c, 0, b0, 0, b0 + bh0, 'rgba(255,255,255,.70)', 'rgba(255,255,255,.05)'); c.stroke();
  c.save(); c.lineJoin = 'round'; c.lineWidth = .5; c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(lx + 4.5, cy - 1.1); c.lineTo(lx + 6.35, cy); c.lineTo(lx + 4.5, cy + 1.1); c.closePath(); c.stroke(); c.fill(); c.restore(); inkTxt(c, 'Играть', lx + 12.6, cy, 2.35, '#fff', 750);
  const ox = lx + 20.5 + 1.7 + bh0 / 2; glass(c, ox - bh0 / 2, b0, bh0, bh0, bh0 / 2, 1.2); [-1, 0, 1].forEach(k => fillC(c, ox + k * 1.12, cy, .34, '#fff'));
  { const cx = ox + bh0 / 2 + 1.7, w = 17.6; glass(c, cx, b0, w, bh0, bh0 / 2, 1.0); fillC(c, cx + 2.6, cy, .95, 'rgba(61,220,132,.28)'); fillC(c, cx + 2.6, cy, .5, '#46e58f'); inkTxt(c, '60 к/с  ·  15 Вт', cx + 4.3, cy, 1.75, '#fff', 600, 'left'); }
  // полка
  inkTxt(c, 'Недавние', lx, 41.2, 2.05, '#fff', 700, 'left'); inkTxt(c, 'Все игры · 128', W - 7.0, 41.2, 1.7, 'rgba(255,255,255,.66)', 600, 'right');
  const w0 = 13.6, h0 = w0 * 604 / 424, gap = 1.9, y0 = 44.0; let x = lx + .7;
  for (let i = 0; i < 9; i++) { const k = i % 9, f = !i, w = f ? 14.6 : w0, h = f ? w * 604 / 424 : h0, y = f ? y0 - .4 : y0 + .3; if (x > W) break;
    c.save(); c.shadowColor = f ? 'rgba(255,110,30,.65)' : 'rgba(0,0,0,.65)'; c.shadowBlur = f ? 40 : 18; c.shadowOffsetY = f ? 0 : 6; rrF(c, x, y, w, h, 1.35, '#000'); c.restore(); cover(c, k, x, y, w, h, 1.35);
    c.save(); rrPath(c, x + .06, y + .06, w - .12, h - .12, 1.3); c.lineWidth = .13; c.strokeStyle = lin(c, 0, y, 0, y + h, 'rgba(255,255,255,.55)', 'rgba(255,255,255,.08)', 'rgba(255,255,255,.12)'); c.stroke(); c.restore(); if (!f) { rrF(c, x, y, w, h, 1.35, 'rgba(6,4,12,.10)'); }
    if (f) { rrPath(c, x - .72, y - .72, w + 1.44, h + 1.44, 1.95); c.lineWidth = .46; c.strokeStyle = lin(c, x, y, x + w, y + h, '#ffc08a', '#ff6a1a'); c.stroke(); } x += w + (f ? gap + .9 : gap); }
  c.fillStyle = lin(c, W - 10, 0, W, 0, 'rgba(6,4,12,0)', 'rgba(6,4,12,.92)'); c.fillRect(W - 10, y0 - 1.5, 10, h0 + 3);
  // подсказки
  const hy = H - 3.0; inkTxt(c, 'Bazzite · игровой режим', lx, hy, 1.5, 'rgba(255,255,255,.52)', 600, 'left'); let rx = W - 7.0;
  [['≡', 'Меню'], ['B', 'Назад'], ['A', 'Играть']].forEach(([k, s]) => { const t = inkTxt(c, s, rx, hy, 1.6, 'rgba(255,255,255,.86)', 600, 'right'), cx = t.x0 - 2.0; fillC(c, cx, hy, 1.3, 'rgba(255,255,255,.92)'); if (k === '≡') [-.42, 0, .42].forEach(d => rrF(c, cx - .62, hy + d - .09, 1.24, .18, .09, '#120a14')); else inkTxt(c, k, cx, hy, 1.45, '#120a14', 800); rx = cx - 1.3 - 2.8; });
}
function make(kind, w, h, k) { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.scale(k, k); ({ home: paintHome, lock: paintLock, game: paintGame })[kind](g, w, h); return c; }
return { make, clock, img: IM };
})();
