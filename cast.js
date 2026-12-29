'use strict';
/* Çizgi film oyuncuları: eklemler ters kinematikle bükülür, yüz ifadeleri sayılarla ayarlanır.
   Ayaklar (0,0)'da, boy yaklaşık 200 birim. */
const LINE = '#3b2450'; // ince, koyu mor çizgi

const blend = (a, b, p) => typeof a === 'number' ? mix(a, b, p) : Array.isArray(a) ? a.map((v, i) => blend(v, b[i], p)) : Object.fromEntries(Object.keys(a).map(k => [k, blend(a[k], b[k] ?? a[k], p)]));
// Yavaş başlar, hedefi hafifçe aşıp yerine oturur
const settle = (t, a, b) => { const p = Math.max(0, Math.min(1, (t - a) / (b - a))), e = p * p * (3 - 2 * p); return e + Math.sin(p * 3.1416) * p * .16; };
// Zaman çizelgesi: [[an, değer], ...] arasında yumuşak geçer
function track(t, keys, how = ease) {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t > keys[i - 1][0]) v = blend(v, keys[i][1], how(t, keys[i - 1][0], keys[i][0]));
  return v;
}
function ik(a, b, l1, l2, dir) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(.01, Math.hypot(dx, dy)), k = Math.max(1, d / (l1 + l2) * 1.002); // uzanınca hafif esner
  l1 *= k; l2 *= k;
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * dir;
  return [a, [a[0] + dx / d * m - dy / d * h, a[1] + dy / d * m + dx / d * h], b];
}
// Omuzdan bileğe incelen, dirseği yumuşak kol ya da bacak
function tube(g, [a, b, c], w0, w1, fill, pen = 2) {
  const P = [], N = 9, k = [b[0] + (b[0] - (a[0] + c[0]) / 2) * .34, b[1] + (b[1] - (a[1] + c[1]) / 2) * .34];
  for (let i = 0; i <= N; i++) { const p = i / N, q = 1 - p; P.push([q * q * a[0] + 2 * p * q * k[0] + p * p * c[0], q * q * a[1] + 2 * p * q * k[1] + p * p * c[1]]); }
  for (const [col, e] of [[LINE, pen], [fill, 0]]) for (let i = 0; i < N; i++) line(g, [P[i], P[i + 1]], col, mix(w0, w1, i / N) + e);
  return P;
}
function shape(g, d, fill, w = 1.1, ink = LINE) {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (w) { g.strokeStyle = ink; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
  return p;
}

const CALM = { smile: 0, open: 0, worry: 0, fierce: 0, lid: 1, look: 0, up: 0, joy: 0, blush: 0 }; // yüz ifadesi
const blinkAt = (t, every, off = 0) => { const p = (t + off) % every; return p < .16 ? 1 - Math.sin(p / .16 * 3.1416) * .92 : 1; };

function eye(g, s, x, y, w, h, f, iris, lash) {
  if (f.joy > .55) return void shape(g, `M${x - w},${y + 1.4} Q${x},${y - h * 1.15} ${x + w},${y + 1.4}`, null, lash * 1.35, '#23121f'); // gülerken kısılan göz
  const L = f.lid * (1 - f.joy), o = h * L, c = y + (1 - L) * h * .3, near = 1 - Math.max(0, s * f.look) * .14;
  const d = `M${x - w * near},${c + s * .5} C${x - w * .6 * near},${c - o * 1.25} ${x + w * .6 * near},${c - o * 1.25} ${x + w * near},${c - s * .5} C${x + w * .5 * near},${c + o * .85} ${x - w * .5 * near},${c + o * .85} ${x - w * near},${c + s * .5}Z`;
  g.save(); const p = shape(g, d, '#fffaf0', 0); g.clip(p);
  const ix = x + f.look * w * .3, iy = c - f.up * h * .4;
  disc(g, ix, iy, h * .78, h * .84, '#2c1518'); disc(g, ix, iy + h * .14, h * .6, h * .6, iris); disc(g, ix, iy, h * .34, h * .36, '#12080e');
  disc(g, ix - h * .26, iy - h * .3, h * .24, h * .24, '#fff'); disc(g, ix + h * .28, iy + h * .3, h * .11, h * .11, 'rgba(255,255,255,.8)');
  g.fillStyle = 'rgba(70,30,60,.2)'; g.fillRect(x - w, c - o * 1.2, w * 2, h * .42); g.restore();
  shape(g, `M${x - w * near},${c + s * .5} C${x - w * .6 * near},${c - o * 1.28} ${x + w * .6 * near},${c - o * 1.28} ${x + w * near},${c - s * .5}`, null, lash, '#23121f');
}

/* ---------- Harita ve silahlar ---------- */
function chart(g, x, y, t) { // ejderhanın kulesini gösteren eski harita
  g.save(); g.translate(x, y); g.rotate(-.05 + Math.sin(t * 2) * .012);
  shape(g, 'M-29,-25 Q-14,-30 0,-26 Q16,-22 29,-28 L31,10 Q15,16 0,12 Q-15,8 -30,14Z', lg(g, -28, -26, 28, 12, '#fff0c6', '#eccf94', '#c89a62'), 1.3);
  shape(g, 'M-10,-28 L-11,9.6 M11,-24.4 L12,14', null, 1, 'rgba(140,90,60,.35)');
  shape(g, 'M-23,5 Q-16,-6 -8,-2 T6,-6 T15,-13', null, 1.9, '#c8344a'); g.save(); g.setLineDash([2.4, 2.6]); shape(g, 'M-23,5 Q-16,-6 -8,-2 T6,-6 T15,-13', null, 2.2, '#f3dba6'); g.restore();
  shape(g, 'M15,-12 L15,-21 L17,-21 L17,-19 L19,-19 L19,-21 L21,-21 L21,-19 L23,-19 L23,-21 L25,-21 L25,-12Z', '#5a3a6a', .7); shape(g, 'M-4,-18 l3,-5 l3,5Z M1,-17 l3.4,-6 l3.4,6Z', '#a87a52', .6); shape(g, 'M-24,-14 q4,-3 8,0 t8,0 M-22,-9 q3,-2 6,0', null, 1, '#4a86a8'); shape(g, 'M-26,2 l5,5 m0,-5 l-5,5', null, 1.8, '#a81f3c');
  for (const X of [-30, 30]) { line(g, [[X, X < 0 ? -26 : -29], [X, X < 0 ? 14 : 11]], LINE, 6.4); line(g, [[X, X < 0 ? -26 : -29], [X, X < 0 ? 14 : 11]], '#dcb67a', 4.2); }
  g.restore();
}
/* Silah kendi ekseninde çizilir: tutulan yer (0,0), ucu +x yönünde */
const STEEL = ['#ffffff', '#c3cede', '#7c88a4'];
const ARMS = {
  sword(g, A) {
    const L = A.len || 80, w = A.w || 4;
    shape(g, `M4,${-w} L${L - 10},${-w * .72} L${L},0 L${L - 10},${w * .72} L4,${w}Z`, lg(g, 0, -w, 0, w, ...STEEL), 1.2); line(g, [[8, 0], [L - 16, 0]], 'rgba(90,104,140,.55)', 1.1);
    line(g, [[-12, 0], [3, 0]], LINE, 6.4); line(g, [[-12, 0], [3, 0]], A.grip, 4.4); for (let i = 0; i < 4; i++) line(g, [[-10 + i * 3.4, -2], [-9 + i * 3.4, 2]], 'rgba(255,230,180,.5)', .9);
    disc(g, -14.6, 0, 4.4, 4.4, LINE); disc(g, -14.6, 0, 3.4, 3.4, A.gold); if (A.gem) disc(g, -14.6, 0, 1.6, 1.6, A.gem);
    if (A.cup) { shape(g, 'M5,-9 Q-1,-8 -1,0 Q-1,8 5,9 Q9,0 5,-9Z', lg(g, 0, -9, 0, 9, '#fff0b8', A.gold, '#8a5a24'), 1.1); shape(g, 'M2,8 Q-8,12 -14,3', null, 3.6, LINE); shape(g, 'M2,8 Q-8,12 -14,3', null, 2.2, A.gold); line(g, [[4, -13], [4, 13]], LINE, 3.8); line(g, [[4, -13], [4, 13]], A.gold, 2.2); }
    else { const h = A.guard || 13; line(g, [[4, -h], [4, h]], LINE, 6); line(g, [[4, -h], [4, h]], A.gold, 4); for (const k of [-1, 1]) { disc(g, 4, k * h, 3.2, 3.2, LINE); disc(g, 4, k * h, 2.3, 2.3, A.gold); } }
  },
  gun(g, A) { // uzun namlulu tüfek
    line(g, [[4, -2], [80, -3]], LINE, 6); line(g, [[4, -2], [80, -3]], '#8f9ab0', 3.8); line(g, [[6, -3.2], [79, -4.2]], '#e4eaf4', 1.1);
    shape(g, 'M58,1 L8,3.6 L-8,5 L-40,14 Q-46,15 -46,9 L-47,-1 Q-46,-5 -40,-4 L-14,-4.6 L4,-5 L58,-1.4Z', lg(g, 0, -5, 0, 14, A.wood[0], A.wood[1], A.wood[2]), 1.2); shape(g, 'M-46,-1 L-46,12', null, 3, A.gold);
    for (const x of [26, 48]) { line(g, [[x, -5.6], [x, 2.2]], LINE, 4.6); line(g, [[x, -5], [x, 1.6]], A.gold, 2.8); }
    shape(g, 'M-6,5 Q-5,12 3,11 Q7,9 6,4', null, 2, LINE); line(g, [[-1, 5], [0, 9]], LINE, 1.6); shape(g, 'M-4,-5 L-9,-12 L-5,-13 L2,-6Z', '#a8b2c6', 1); disc(g, 80, -3, 2, 3.4, LINE);
    if (A.bayonet) shape(g, 'M78,-5.4 L102,-3.4 L80,-.8Z', lg(g, 0, -6, 0, 0, ...STEEL), 1.1);
    if (A.sling) shape(g, 'M48,3 Q8,24 -34,13', null, 2.4, A.sling);
  },
  pistol(g, A) { // çakmaklı tabanca
    line(g, [[2, -7], [42, -8]], LINE, 7); line(g, [[2, -7], [42, -8]], '#8f9ab0', 4.8); line(g, [[4, -8.4], [41, -9.4]], '#e4eaf4', 1.3); disc(g, 43, -8, 2.4, 4.6, LINE); disc(g, 43, -8, 1.3, 3.2, A.gold);
    shape(g, 'M34,-5 L8,-3 Q6,2 1,9 Q-3,14 -8,11 Q-11,8 -7,2 Q-5,-4 -4,-9 Q0,-12 6,-11 L34,-8.6Z', lg(g, 0, -10, 0, 12, ...A.wood), 1.2); disc(g, -7, 10, 4, 3.4, LINE); disc(g, -7, 10, 3, 2.5, A.gold);
    shape(g, 'M4,-2 Q5,5 11,4 Q15,2 14,-3', null, 1.8, LINE); shape(g, 'M-1,-10 L-5,-17 L-1,-18 L5,-11Z', '#a8b2c6', 1); line(g, [[24, -11.6], [24, -4.6]], A.gold, 2.4);
  },
  bow(g, A) {
    for (const [c, w] of [[LINE, 6.4], [A.wood[0], 4.4]]) shape(g, 'M-13,-58 Q-6,-55 -3,-48 C10,-34 12,-16 3,0 C12,16 10,34 -3,48 Q-6,55 -13,58', null, w, c); shape(g, 'M-3,-46 C8,-33 10,-16 2,-2 M-3,46 C8,33 10,16 2,2', null, 1.2, 'rgba(255,230,170,.6)');
    for (const k of [-1, 1]) line(g, [[6.4, k * 26], [9.4, k * 21]], A.gold, 5);
    shape(g, 'M-12,-57 L-15,0 L-12,57', null, 1.4, '#fff6e2'); line(g, [[3, -8], [3, 8]], LINE, 8); line(g, [[3, -7], [3, 7]], '#a81f3c', 6);
  },
  arrow(g, A) { line(g, [[-15, 0], [42, 0]], LINE, 3.4); line(g, [[-15, 0], [42, 0]], '#e0b878', 1.9); shape(g, 'M41,-5 L53,0 L41,5 L44,0Z', lg(g, 0, -5, 0, 5, ...STEEL), 1); for (const k of [-1, 1]) shape(g, `M-15,0 L-20,${k * 5} L-8,${k * 5} L-4,0Z`, k < 0 ? '#e04a5a' : '#fff6e2', .9); },
};
const heldArm = (g, A, x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); ARMS[A.kind](g, A); g.restore(); };
const REST = { sword: -1.08, gun: -1.16, pistol: -.78, bow: .2 }; // eldeyken duruş açısı
function stowed(g, A, drawn) { // drawn: silah elde, yalnızca kını ya da sadağı görünür
  if (A.kind === 'sword') { if (!drawn) heldArm(g, A, -25, -90, 2.02); const a = 2.02, p = r => [-25 + Math.cos(a) * r, -90 + Math.sin(a) * r], L = (A.len || 80) - 10; line(g, [p(8), p(L)], LINE, 11); line(g, [p(8), p(L)], A.sheath, 8.6); line(g, [p(8), p(12)], A.gold, 9); line(g, [p(L - 5), p(L)], A.gold, 8.6); }
  if (A.kind === 'gun' && !drawn) heldArm(g, A, 10, -130, -1.02);
  if (A.kind === 'bow') {
    if (!drawn) heldArm(g, { ...A, kind: 'bow' }, 30, -128, .5);
    g.save(); g.translate(-33, -140); g.rotate(-.42); for (const [x, y, c] of [[-6, -35, '#e04a5a'], [0, -39, '#fff6e2'], [6, -34, '#e04a5a']]) { line(g, [[x, -18], [x, y]], '#e0b878', 2); shape(g, `M${x - 3.4},${y - 3} L${x},${y - 6} L${x + 3.4},${y - 3} L${x + 3.4},${y + 8} L${x},${y + 5} L${x - 3.4},${y + 8}Z`, c, .9); } box(g, -11, -22, 22, 60, 5, LINE); box(g, -9.8, -20.8, 19.6, 57.6, 4, lg(g, -10, 0, 10, 0, '#b06a40', '#6e3624')); box(g, -9.8, -18, 19.6, 5, 1, A.gold); g.restore();
  }
}

/* ---------- Oğlan ---------- */
const EM = {
  stand: { lb: 1, rb: -1, hip: [0, 0], lean: 0, lh: [-45, -90], rh: [46, -90], lf: [-17, -8], rf: [18, -8] },
  chart: { lb: 1, rb: -1, hip: [0, 0], lean: 0, lh: [-13, -98], rh: [20, -103], lf: [-17, -8], rf: [18, -8] },
  hail: { lb: 1, rb: .8, hip: [3, 0], lean: .06, lh: [-15, -98], rh: [78, -168], lf: [-24, -8], rf: [25, -8] },
  crouch: { lb: 1, rb: -1, hip: [-7, 30], lean: .42, lh: [-58, -96], rh: [22, -84], lf: [-26, -8], rf: [22, -8] },
  leap: { lb: 1, rb: .7, hip: [0, -6], lean: .46, lh: [-56, -100], rh: [44, -212], lf: [-66, -26], rf: [-6, -14] },
  open: { lb: 1, rb: -1, hip: [0, 0], lean: .04, lh: [-50, -96], rh: [58, -104], lf: [-17, -8], rf: [18, -8] },
  cheer: { lb: 1, rb: .7, hip: [0, 0], lean: 0, lh: [-47, -92], rh: [54, -194], lf: [-19, -8], rf: [20, -8] },
  fall: { lb: -.6, rb: .7, hip: [0, 4], lean: .2, lh: [-62, -130], rh: [60, -170], lf: [-26, -12], rf: [30, -20] },
};
// Adım döngüsü: slope merdivende öndeki ayağı yükseltir
function stride(ph, len, lift, lean, slope = 0) {
  const c = Math.cos(ph), s = Math.sin(ph), foot = (x, up) => [x, -8 - x * slope - lift * Math.max(0, up)];
  return { lb: 1, rb: -1, hip: [0, Math.abs(c) * 4 - (slope ? 2 : 0)], lean, lh: [-33 - c * 7, -98 - Math.abs(c) * 4], rh: [62 + c * 9, -110 - Math.abs(c) * 6], lf: foot(len * c, -s), rf: foot(-len * c, s) };
}
function klomp(g) { // tahta ayakkabı
  shape(g, 'M-10,-6 Q-4,-8 5,-7 Q14,-4 20,-3 Q27,-6 26,1 Q25,8.6 18,8.6 L-9,8.6 Q-13,1 -10,-6Z', lg(g, 0, -7, 6, 9, '#ffe08a', '#d08c38'), 1.2); shape(g, 'M7,-5 Q11,1 19,2', null, 1.2, '#c8344a');
}
function heHead(g, K, f, t) {
  const o = f.look * 4.2, u = -f.up * 1.6, S = K.skin;
  for (const s of [-1, 1]) { const x = s * 20 - f.look * 1.6; disc(g, x, -181, 4.5, 6.6, LINE); disc(g, x, -181, 3.7, 5.8, S[1]); disc(g, x + s * .4, -181, 1.8, 3.4, 'rgba(150,80,70,.5)'); }
  const j = f.open * 2.6;
  const face = shape(g, `M-19.6,-190 C-20.6,-176 -18.4,-166 -11.5,${-158 + j * .6} Q-6,${-153.6 + j} 0,${-153.4 + j} Q6,${-153.6 + j} 11.5,${-158 + j * .6} C18.4,-166 20.6,-176 19.6,-190 C18,-208 -18,-208 -19.6,-190Z`, lg(g, -18, -198, 20, -160, ...S), 0);
  g.save(); g.clip(face);
  if (K.stubble) {
    const beard = shape(g, 'M-23,-186 C-18.6,-178 -14,-174 -9,-173 Q0,-175 9,-173 C14,-174 18.6,-178 23,-186 L23,-146 L-23,-146Z', lg(g, 0, -182, 0, -154, 'rgba(46,26,40,.04)', `rgba(46,26,40,${.3 * K.stubble})`), 0);
    g.save(); g.clip(beard); for (let i = 0; i < 70 * K.stubble; i++) disc(g, (rnd(i) - .5) * 38, -173 + rnd(i + 40) * 20, .4, .5, 'rgba(36,20,30,.28)'); g.restore();
  }
  if (K.beard) shape(g, 'M-23,-188 C-18.4,-180 -17,-172 -12,-170.6 Q-6,-172.4 0,-171 Q6,-172.4 12,-170.6 C17,-172 18.4,-180 23,-188 L23,-146 L-23,-146Z', lg(g, 0, -182, 0, -152, ...K.beard), 0);
  if (K.whiskers) for (const s of [-1, 1]) shape(g, `M${s * 22},-192 L${s * 16.6},-188 Q${s * 17},-176 ${s * 11},-167 L${s * 20},-164Z`, K.hair[1], 0);
  shape(g, 'M10,-204 C21,-190 18,-168 6,-152 L26,-148 L26,-206Z', 'rgba(110,50,70,.2)', 0);
  for (const x of [-10, 12]) disc(g, x + o * .5, -174.5, 5.4, 3.2, `rgba(232,96,86,${.16 + (K.blush || 0) + f.blush * .32})`);
  g.restore(); g.strokeStyle = LINE; g.lineWidth = 1.2; g.stroke(face);
  g.save(); g.translate(o, u);
  for (const s of [-1, 1]) {
    eye(g, s, s * 8.2, -182.6, 5.1, 4.2, f, K.iris, 1.5);
    // Kaş: endişede iç ucu kalkar, kararlılıkta iner
    const a = -190.6 - f.worry * 3 + f.fierce * 2.9 - (f.lid - 1) * 3, b = -190 + f.worry * 1.4 - f.fierce * 1, mid = -193.6 - f.worry * .3 + f.fierce * 1.2 - (f.lid - 1) * 3;
    shape(g, `M${s * 2.8},${a} Q${s * 8.6},${mid - .4} ${s * 15},${b} Q${s * 8.8},${mid + 2.8} ${s * 3},${a + 2.8}Z`, K.brow, .7, K.brow);
  }
  if (f.worry > .3 || f.fierce > .5) shape(g, 'M-1.4,-191 q-.7,2 0,4 M1.6,-191 q.7,2 0,4', null, .7, `rgba(130,66,60,${.5 * Math.max(f.worry, f.fierce)})`);
  shape(g, `M${-.4 + f.look},-182 Q${-3 + f.look * 2.6},-177 ${-2.6 + f.look * 1.4},-175.4 Q.4,-173 3.4,-175.4`, null, 1.3, '#9c5a48'); disc(g, -.4 + f.look, -178, 1, 2.4, 'rgba(255,240,215,.4)');
  const c = f.smile * 2.4, y = -165, d = f.open * 6.6;
  if (K.goatee) shape(g, `M-4.4,${-159.6 + d * .7 + c * .5} Q0,${-161 + d * .7 + c * .5} 4.4,${-159.6 + d * .7 + c * .5} L1.6,${-150 + j} Q0,${-148 + j} -1.6,${-150 + j}Z`, K.goatee, .6);
  const m = shape(g, `M-6.4,${y - c} Q0,${y + c * .9 - .4} 6.4,${y - c} Q3.6,${y + c * 1.3 + d + .8} 0,${y + c * 1.3 + d + .8} Q-3.6,${y + c * 1.3 + d + .8} -6.4,${y - c}Z`, f.open > .08 ? '#6b2430' : '#c07066', 1, '#6e3036');
  if (f.open > .15) { g.save(); g.clip(m); g.fillStyle = '#fff6e6'; g.fillRect(-7, y - c - 1, 14, 3 + c * .6); g.restore(); }
  const st = { // bıyık çeşitleri
    pala: 'M0,-171.6 C-5,-174.4 -10,-171.6 -13,-167 Q-15,-164.6 -17,-168.4 Q-16.4,-160.6 -11,-162.4 C-6.4,-164.6 -3,-167.6 0,-168 C3,-167.6 6.4,-164.6 11,-162.4 Q16.4,-160.6 17,-168.4 Q15,-164.6 13,-167 C10,-171.6 5,-174.4 0,-171.6Z',
    curl: 'M0,-171 C-4.6,-173 -8.6,-170.6 -11,-167.6 Q-13,-166 -14.4,-169 Q-14.4,-163.4 -10,-164.6 C-6,-166 -3,-168 0,-168.6 C3,-168 6,-166 10,-164.6 Q14.4,-163.4 14.4,-169 Q13,-166 11,-167.6 C8.6,-170.6 4.6,-173 0,-171Z',
    thin: 'M0,-170.6 C-4.6,-172 -8.6,-170 -12.4,-167.4 C-8.6,-168 -5,-168.2 0,-168.6 C5,-168.2 8.6,-168 12.4,-167.4 C8.6,-170 4.6,-172 0,-170.6Z',
    soft: 'M0,-170.8 C-4.8,-172.6 -9.6,-170 -11,-164.6 C-8.6,-167 -5.4,-167.8 0,-168 C5.4,-167.8 8.6,-167 11,-164.6 C9.6,-170 4.8,-172.6 0,-170.8Z' }[K.stache];
  if (st) shape(g, st, K.stacheCol, .5, K.stacheCol);
  g.restore();
  K.top(g, Math.sin(t * 3.4) * .8); K.hat?.(g, t);
}

// flow: pelerini savuran rüzgâr (+ sağa, - sola). Ayakları poz belirler
function heCel(g, { t = 0, pose = EM.stand, face = CALM, flow = 0, head = 0, prop = '', who = HE() }) { // prop: boşken silahı elinde; 'free' silahı kınında, elleri boş; 'chart' haritaya bakar; 'hail' harita bir elinde, silahını kaldırır
  const K = who, b = Math.sin(t * 2.3), P = pose, [hx, hy] = P.hip, w = k => Math.sin(t * 4.2 - k) * (2.5 + Math.abs(flow) * 7);
  const F = { ...face, lid: Math.max(.06, face.lid * (face.open > .5 ? 1 : blinkAt(t, 2.9, 1.1))) };
  const upper = draw => { g.save(); g.translate(hx, hy - 90); g.rotate(P.lean); g.translate(0, 90); draw(); g.restore(); };
  // Pelerin omuzdan savrulur; uçları gecikmeli dalgalanır
  if (K.cape) upper(() => {
    const f = flow, a = Math.abs(f), L = [-33 + 82 * f + w(.4), -12 - 34 * a + w(1.4) * .6], R = [33 + 82 * f + w(1), -14 - 30 * a + w(2) * .6], M = [(L[0] + R[0]) / 2 + w(1.6) * .5, (L[1] + R[1]) / 2 + 7];
    shape(g, `M-33,-153 C${-43 + 16 * f},-118 ${-43 + 48 * f + w(0) * .6},${-64 - 10 * a} ${L} Q${(L[0] + M[0]) / 2},${(L[1] + M[1]) / 2 + 11} ${M} Q${(M[0] + R[0]) / 2},${(M[1] + R[1]) / 2 + 10} ${R} C${42 + 50 * f + w(.3) * .6},${-64 - 10 * a} ${43 + 14 * f},-118 33,-153Z`, lg(g, -44 + 50 * f, -150, 44 + 60 * f, -10, ...K.cape), 1.3);
    for (let i = 0; i < 5; i++) { const p = (i + .7) / 5.6, x = mix(L[0], R[0], p), y = mix(L[1], R[1], p); shape(g, `M${mix(-28, 28, p)},-146 C${mix(-42, 42, p) + 14 * f},-108 ${mix(-46, 46, p) + 50 * f + w(p * 2) * .5},${-60 - 8 * a} ${x},${y}`, null, 3.4, i % 2 ? 'rgba(255,226,200,.2)' : 'rgba(40,14,44,.3)'); }
  });
  const A0 = K.arm, armed = prop === '' || prop === 'hail';
  upper(() => { if (A0.kind !== 'pistol') stowed(g, A0, armed); });
  // Bacaklar
  for (const [s, foot] of [[-1, P.lf], [1, P.rf]]) {
    const J = ik([hx + s * 11, hy - 90], foot, 42, 40.6, -1), C = K.legs(s), [x, y] = foot;
    if (K.short) { tube(g, J, 13, 11, '#fffaf0'); const E = [mix(J[1][0], J[2][0], .5), mix(J[1][1], J[2][1], .5)]; tube(g, [J[0], [mix(J[0][0], J[1][0], .8), mix(J[0][1], J[1][1], .8)], E], K.lw[0], K.lw[1], g3(g, -26, 28, C)); }
    else {
      const A = K.baggy ? tube(g, J, 15, 13, K.boot[1]) : tube(g, J, K.lw[0], K.lw[1], g3(g, -24, 26, C));
      if (K.stripe) line(g, A.slice(0, 7).map(([X, Y]) => [X + s * 5, Y]), K.stripe, 2);
      if (K.trunk) { // kabarık kısa pantolon
        const Q = [J[0], [mix(J[0][0], J[1][0], .72), mix(J[0][1], J[1][1], .72)]]; line(g, Q, LINE, 29); line(g, Q, K.trunk[0], 26.6); for (const o of [-8, 0, 8]) line(g, Q.map(([X, Y], i) => [X + o * (i ? 1 : .7), Y + (i ? 4 : 0)]), K.trunk[1], 2.6);
      }
      if (K.shaft) { const n = Math.round(9 - K.shaft * 3.2), B = A.slice(n), W = K.baggy ? 14.4 : Math.max(14.4, K.lw[1] - 1); line(g, B, LINE, W + 2); line(g, B, lg(g, x - 8, 0, x + 9, 0, ...K.boot), W); const [q, r] = B; if (K.bootTop) { g.lineCap = 'butt'; for (const [c, n] of [[LINE, W + 3.4], [K.bootTop, W + 1.4]]) { g.beginPath(); g.moveTo(q[0], q[1] - (c === LINE ? 5 : 4)); g.lineTo(q[0] + (r[0] - q[0]) * .2, q[1] + (c === LINE ? 5 : 4)); g.strokeStyle = c; g.lineWidth = n; g.stroke(); } } }
      if (K.baggy) { const E = [mix(J[1][0], J[2][0], .5), mix(J[1][1], J[2][1], .5)], M = [mix(J[0][0], J[1][0], .85) + s * 3, mix(J[0][1], J[1][1], .85)]; tube(g, [J[0], M, E], K.lw[0], K.lw[1], g3(g, -30, 30, C)); shape(g, `M${J[0][0]},${J[0][1] + 6} Q${M[0] + s * 4},${M[1]} ${E[0] + s * 3},${E[1] + 6} M${J[0][0] + s * 7},${J[0][1] + 8} Q${M[0] + s * 11},${M[1]} ${E[0] + s * 8},${E[1] + 2}`, null, 1.6, 'rgba(16,20,60,.35)'); }
    }
    line(g, [[J[1][0] - 5, J[1][1] + 3], [J[1][0] + 4, J[1][1] + 1]], 'rgba(60,40,70,.3)', 1.2);
    g.save(); g.translate(x, y); g.rotate(Math.max(-.5, Math.min(.9, (y + 8) * -.02)));
    if (K.boot === 'klomp') klomp(g);
    else { shape(g, 'M-9,-6 L7,-7 Q12,-1 21,1 Q25,3 24,8.6 L-10,8.6 Q-12,2 -9,-6Z', lg(g, -8, -5, 14, 9, ...K.boot), 1.2); line(g, [[-9, 7.8], [23, 7.8]], 'rgba(20,10,24,.6)', 1.8); }
    g.restore();
  }
  // Uzun gömlek ya da cübbe: etekleri ayaklarla birlikte açılır
  if (K.robe) {
    const R = K.robe, xs = [P.lf[0], P.rf[0]], ground = (P.lf[1] + P.rf[1]) / 2 + 8, y0 = hy - 92, y1 = mix(y0, ground, R.k), pad = 13 + R.k * 7, L = Math.min(hx - 27, mix(hx - 22, Math.min(...xs) - pad, R.k)), Q = Math.max(hx + 27, mix(hx + 22, Math.max(...xs) + pad, R.k)), v = w(1) * .5;
    shape(g, `M${hx - 27},${y0} Q${mix(hx - 30, L, .6)},${mix(y0, y1, .5)} ${L + v},${y1} Q${(L + Q) / 2 + v},${y1 + 7} ${Q + v},${y1 - 1} Q${mix(hx + 30, Q, .6)},${mix(y0, y1, .5)} ${hx + 27},${y0}Z`, g3(g, L, Q, R.c), 1.3);
    for (const p of [.2, .4, .64, .84]) shape(g, `M${mix(hx - 22, hx + 22, p)},${y0 + 8} Q${mix(hx - 26, hx + 26, p)},${mix(y0, y1, .5)} ${mix(L, Q, p) + v},${y1 - 3}`, null, 2, p < .5 ? 'rgba(255,255,255,.16)' : 'rgba(16,8,40,.28)');
    if (R.slit) shape(g, `M${hx + 1},${mix(y0, y1, .5)} L${(L + Q) / 2 - 4 + v},${y1 + 3} L${(L + Q) / 2 + 5 + v},${y1 + 3}Z`, 'rgba(20,10,40,.55)', 0);
    shape(g, `M${L + v + 1},${y1 - 3} Q${(L + Q) / 2 + v},${y1 + 4} ${Q + v - 1},${y1 - 4}`, null, 3, R.trim);
  }
  const hand = (s, H, bend) => {
    const S = [s * 33, -143 - b * 1.4], J = ik(S, H, 29, 27, bend), W = K.sw || [18, 12.5], A = tube(g, J, W[0], W[1], lg(g, S[0] - 10, -150, S[0] + 14, -96, ...K.sleeve));
    const [x, y] = J[2], a = Math.atan2(y - A[7][1], x - A[7][0]);
    if (K.mail) for (let i = 1; i < 9; i++) for (const o of [-4.4, 0, 4.4]) disc(g, A[i][0] + o * .8, A[i][1] + (o ? 1.6 : 0), 1.5, 1.1, 'rgba(40,46,74,.4)');
    if (K.stripes) for (let i = 1; i < 9; i += 1) { const n = Math.atan2(A[i][1] - A[i - 1][1], A[i][0] - A[i - 1][0]) + 1.57, r = mix(W[0], W[1], i / 9) * .42; line(g, [[A[i][0] - Math.cos(n) * r, A[i][1] - Math.sin(n) * r], [A[i][0] + Math.cos(n) * r, A[i][1] + Math.sin(n) * r]], K.stripes, 2); }
    if (K.puff) { const [px, py] = [mix(S[0], A[3][0], .5), mix(S[1], A[3][1], .5) + 1], n = Math.atan2(A[3][1] - S[1], A[3][0] - S[0]); g.save(); g.translate(px, py); g.rotate(n); disc(g, 0, 0, 15, 13, LINE); disc(g, 0, 0, 13.8, 11.8, lg(g, 0, -12, 0, 12, ...K.puff)); if (K.slash) for (const o of [-6, 0, 6]) shape(g, `M-9,${o} Q0,${o * 1.7} 9,${o}`, null, 2.8, K.slash); g.restore(); }
    line(g, [A[4], [A[4][0] + 4, A[4][1] + 3]], 'rgba(20,20,56,.35)', 1.3);
    g.save(); g.translate(x, y); g.rotate(a);
    box(g, -4.4, -W[1] / 2 - 1.4, 6, W[1] + 2.8, 1.8, LINE); box(g, -3.6, -W[1] / 2 - .6, 4.4, W[1] + 1.2, 1.4, K.cuff);
    shape(g, 'M0,-5.4 C5,-7 11,-5.6 12.4,-1.6 C13,2.6 9.6,6 4.6,6 L0,5.2Z', lg(g, 0, -6, 4, 7, K.skin[0], K.skin[1]), 1.1); shape(g, 'M4,-5.8 Q8.4,-9.6 11,-7 Q9.4,-4.6 7,-4Z', K.skin[1], .9);
    shape(g, 'M8.4,-1 L12,-.6 M8,2 L11.4,2.4', null, .7, 'rgba(150,84,74,.7)');
    g.restore();
  };
  const front = prop === 'chart' || prop === 'hail', headAt = draw => { const y = -b * 1.4; g.save(); g.translate(0, y * 1.2 - 156); g.rotate(head - P.lean * .7); g.scale(1.1, 1.1); g.translate(0, 156); draw(); g.restore(); };
  if (!front) upper(() => { if (A0.kind === 'bow' && armed) heldArm(g, { ...A0, kind: 'arrow' }, P.lh[0] - 3, P.lh[1] + 7, -2.05); hand(-1, P.lh, P.lb); }); // öteki elinde oku
  upper(() => {
    const k = 1 + b * .012, y = -b * 1.4; // göğüs nefesle genişler
    g.save(); g.scale(k, 1);
    const d = `M-37,${-150 + y} C-45,-133 -33,-112 -27.5,-84 Q0,-79 27.5,-84 C33,-112 45,-133 37,${-150 + y} Q20,${-159 + y} 0,${-160 + y} Q-20,${-159 + y} -37,${-150 + y}Z`, torso = shape(g, d, lg(g, -38, -150, 36, -96, ...K.coat), 1.3);
    K.body(g, y); g.restore();
    if (K.strap) for (const [c, n] of [[LINE, 6.4], [K.strap, 4.4]]) shape(g, `M-35,${-150 + y} Q-20,${-161 + y} -12,${-160 + y} M35,${-150 + y} Q20,${-161 + y} 12,${-160 + y}`, null, n, c);
    if (K.behind) headAt(() => K.behind(g));
    shape(g, `M-10.4,-169 L10.4,-169 L13,${-154 + y} L0,${-145 + y} L-13,${-154 + y}Z`, lg(g, 0, -168, 0, -147, K.skin[2], K.skin[1]), .9);
    K.collar?.(g, y);
    headAt(() => heHead(g, K, F, t));
    if (A0.kind === 'pistol' && !armed) heldArm(g, A0, 15, -88, 1.05); // kemerinde
    if (front) { hand(-1, P.lh, P.lb); chart(g, P.lh[0] + (prop === 'hail' ? -4 : 17), P.lh[1] - 4, t); }
    if (armed) { const [px, py] = P.rh, up = Math.max(0, Math.min(1, (-104 - py) / 70)); heldArm(g, A0, px + (A0.kind === 'bow' ? 9 : A0.kind === 'pistol' ? 7 : 1), py + 4, REST[A0.kind] - up * (A0.kind === 'bow' ? .25 : A0.kind === 'pistol' ? .5 : .3) + Math.sin(t * 2.3) * .025 + head * .3); }
    hand(1, P.rh, P.rb); K.over?.(g, y);
  });
}

/* ---------- Kız ---------- */
const PI = {
  calm: { b: 1, c: -1, lean: 0, lh: [-5, -96], rh: [8, -99], feet: 0 },
  brace: { b: 1, c: -1, lean: -.05, lh: [-9, -118], rh: [12, -114], feet: 0 },
  scared: { b: -.8, c: .8, lean: .04, lh: [-46, -142], rh: [47, -146], feet: 0 },
  wave: { b: 1, c: .5, lean: -.03, lh: [-30, -84], rh: [50, -168], feet: 0 },
  hold: { b: 1, c: -1, lean: -.03, lh: [-47, -104], rh: [27, -84], feet: 0 },
  reach: { b: 1, c: -1, lean: -.14, lh: [-54, -132], rh: [-34, -120], feet: 0 },
  listen: { b: 1, c: -1, lean: -.08, lh: [-62, -122], rh: [8, -100], feet: 0 },
  hang: { b: -.6, c: .6, lean: .1, lh: [-44, -168], rh: [56, -150], feet: 1 },
};
function sheHead(g, K, f) {
  const o = f.look * 3.6, u = -f.up * 1.4, j = f.open * 2;
  const face = shape(g, `M-18.4,-170 C-19,-157.6 -13.6,-147 -6.4,${-141 + j} Q0,${-136.4 + j} 6.4,${-141 + j} C13.6,-147 19,-157.6 18.4,-170 C18,-190 -18,-190 -18.4,-170Z`, lg(g, -17, -178, 19, -146, ...K.skin), 1.1);
  g.save(); g.clip(face); shape(g, 'M10,-188 C21,-172 16,-152 3,-136 L24,-134 L24,-190Z', 'rgba(130,60,90,.15)', 0);
  for (const s of [-1, 1]) disc(g, s * 11 + o, -153.4 + u, 4.8, 3, `rgba(236,96,104,${.26 + f.blush * .26})`); g.restore();
  g.save(); g.translate(o, u);
  for (const s of [-1, 1]) {
    const x = s * 8.2, y = -161.4;
    eye(g, s, x, y, 5.6, 5.6, f, K.iris, 1.5);
    if (f.lid > .3 && f.joy < .3) for (const [k, l] of [[.72, 2.2], [1, 2.8]]) line(g, [[x + s * 5.6 * k, y - 2.8 * (1.5 - k) * f.lid], [x + s * (5.6 * k + l * .8), y - 2.8 * (1.5 - k) * f.lid - l * .8]], '#23121f', .8);
    const a = -170.8 - f.worry * 3 + f.fierce * 2.4 - (f.lid - 1) * 4, b = -170.4 + f.worry * 1.4 - (f.lid - 1) * 2;
    shape(g, `M${s * 3.4},${a} Q${s * 9.4},${-174.8 - f.worry * .4 - (f.lid - 1) * 4} ${s * 15},${b}`, null, 1.5, K.brow);
  }
  shape(g, `M${-1.6 + f.look},-153.6 Q${f.look * 1.4},-151.8 ${2 + f.look},-153.6`, null, 1.1, '#b06a54'); disc(g, .2 + f.look, -156, .9, 1.4, 'rgba(255,244,224,.6)');
  const c = f.smile * 2, y = -147.6, d = f.open * 6.4, w = 5.8 - f.open * (1 - Math.max(0, f.smile)) * 1.8;
  shape(g, `M${-w},${y - c} Q-2.2,${y - 1.7 + c * .3} 0,${y - .8 + c * .3} Q2.2,${y - 1.7 + c * .3} ${w},${y - c} Q${w * .6},${y + 3.4 + c * .5 + d} 0,${y + 3.6 + c * .5 + d} Q${-w * .6},${y + 3.4 + c * .5 + d} ${-w},${y - c}Z`, K.lip, .6, '#94364e');
  if (f.open > .1) { const m = shape(g, `M${-w * .8},${y - c * .7 + .4} Q0,${y + .9 + c * .3} ${w * .8},${y - c * .7 + .4} Q${w * .5},${y + 1.6 + c * .4 + d} 0,${y + 1.8 + c * .4 + d} Q${-w * .5},${y + 1.6 + c * .4 + d} ${-w * .8},${y - c * .7 + .4}Z`, '#5e1c30', 0); g.save(); g.clip(m); g.fillStyle = '#fffaf0'; g.fillRect(-w, y - c - 1, w * 2, 2.6 + c * .6); disc(g, 0, y + 2 + d, 2.6, 1.6, '#e07880'); g.restore(); }
  else shape(g, `M${-w - .3},${y - c} Q0,${y + 1.4 + c * .7} ${w + .3},${y - c}`, null, .9, '#8c2f48');
  g.restore();
}

function sheCel(g, { t = 0, pose = PI.calm, face = CALM, flow = 0, head = 0, run = 0, ph = 0, who = SHE() }) {
  const K = who, b = Math.sin(t * 2.6 + 1), y = -b * 1.1, f = flow, a = Math.abs(f), w = k => Math.sin(t * 4.6 - k) * (1.4 + a * 4.5), P = pose;
  const F = { ...face, lid: Math.max(.06, face.lid * (face.open > .5 ? 1 : blinkAt(t, 3.3))) }, hs = 30 * f, sk = 32 * f + w(1), up = 10 * a, H = K.hair;
  g.save(); g.translate(0, -92); g.rotate(P.lean); g.translate(0, 92);
  const headAt = draw => { g.save(); g.translate(0, y * 1.2 - 138); g.rotate(head); g.scale(1.06, 1.06); g.translate(0, 138); draw(); g.restore(); };
  // Arkadaki saç ya da örtü: uçlar rüzgârla gecikmeli savrulur. n: örtü daha uzun ve geniş
  const fall = (c, n, wide) => shape(g, `M0,${-195 - wide} C${-31 - wide},${-196 - wide} ${-33 - wide},-170 ${-31 - wide * .6},-152 C${-32 - wide + hs * .3},-138 ${-36 - wide + hs * .8 + w(.6)},${-122 + n * .6 - up * .4} ${-30 - wide + hs * 1.2 + w(1.2)},${-106 + n - up} Q${-18 + hs},${-108 + n - up * .6} ${-9 + hs * .5},${-122 + n} L${9 + hs * .5},${-122 + n} Q${20 + hs},${-106 + n - up * .6} ${32 + wide + hs * 1.3 + w(1.5)},${-108 + n - up} C${38 + wide + hs * .8 + w(.8)},${-124 + n * .6 - up * .4} ${32 + wide + hs * .3},-138 ${31 + wide * .6},-152 C${33 + wide},-170 ${31 + wide},${-196 - wide} 0,${-195 - wide}Z`, lg(g, -32, -190, 30, -110 + n, ...c), 1.2);
  headAt(() => {
    if (K.back === 'veil') { fall(K.veil, 34, 3); for (const s of [-1, 1]) shape(g, `M${s * 24},-178 C${s * 31},-150 ${s * 30 + hs * .6},-120 ${s * 27 + hs * 1.1 + w(1)},${-82 - up}`, null, 1.6, 'rgba(120,90,130,.3)'); }
    if (K.back === 'mantilla') { shape(g, `M0,-219 C-26,-219 -36,-180 -35,-150 C${-38 + hs * .5},-120 ${-42 + hs + w(1)},-100 ${-36 + hs * 1.2 + w(1.2)},${-72 - up} Q${hs},${-84 - up * .5} ${36 + hs * 1.2 + w(1.5)},${-74 - up} C${42 + hs + w(.8)},-100 ${38 + hs * .5},-120 35,-150 C36,-180 26,-219 0,-219Z`, lg(g, -34, -200, 34, -80, ...K.veil), 1.2); const e = row(15, (i, p) => [mix(-35, 35, p) + hs * 1.2 + w(1.3), -76 - up - Math.sin(p * 3.14) * 5 + (i % 2 ? 2.4 : 0)]); beads(g, e, 2.6, 'rgba(24,14,30,.9)'); for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1; disc(g, s * (27 + rnd(i) * 6) + hs * rnd(i) * .8, -160 + i * 4.4, 1.1, 1.1, 'rgba(214,190,220,.45)'); } }
    if (K.back === 'long') fall(H, 8, 0);
    if (K.back === 'curls') { fall(H, -20, 0); K.behindHat?.(g); }
    if (K.updo) shape(g, 'M0,-196 C-28,-197 -31,-172 -27,-154 Q-20,-140 0,-138 Q20,-140 27,-154 C31,-172 28,-197 0,-196Z', lg(g, -28, -190, 28, -145, ...H), 1.2);
    if (K.back === 'none' && !K.updo) shape(g, 'M0,-196 C-27,-197 -29,-172 -26,-154 Q0,-142 26,-154 C29,-172 27,-197 0,-196Z', lg(g, -28, -190, 28, -145, ...H), 1.2);
  });
  // Etek: P(u, v) kumaşın üstündeki nokta, süsler de buna göre savrulur
  const Pt = (u, v) => { const e = v * v * .35 + v * .65; return [u * mix(K.high ? 16 : 14.5, K.W, Math.sin(e * 1.45) * .98 + .02 * e) + sk * Math.pow(v, 1.35), mix(-94, K.hem - up * (.5 + u * .2) + Math.sin(u * 7 + t * 2.2) * 1.4 + (1 - u * u) * 3.4, v)]; };
  const edge = [...row(9, (i, p) => Pt(-1, p)), ...row(13, (i, p) => Pt(-1 + 2 * p, 1)), ...row(9, (i, p) => Pt(1, 1 - p))], cloth = `M${edge.join('L')}Z`;
  for (const s of [-1, 1]) {
    const q = P.feet, c = Math.cos(ph + (s > 0 ? 3.1416 : 0)), k = [s * 9 + q * (w(2 + s) * 1.6 + 6 * f) + run * c * 17, -8 + q * (3 + s * 3) - run * Math.max(0, Math.sin(ph + (s > 0 ? 3.1416 : 0))) * 12];
    if (K.salvar) tube(g, [[s * 7, -46], [s * 9 + q * 3, -28], [k[0], k[1] - 3]], 19, 11, lg(g, -14, 0, 16, 0, ...K.salvar)); else tube(g, [[s * 7, -46], [s * 7.6 + q * 3, -28], k], 9, 6.8, K.stock || lg(g, -10, 0, 12, 0, K.skin[0], K.skin[2]), 1.8);
    g.save(); g.translate(...k); g.rotate(q * (.5 + s * .1)); if (K.klomp) { g.scale(s * .62, .72); g.translate(-3, 2); klomp(g); } else shape(g, 'M-6,-1 Q0,-5 6,-1 L9.4,8 L-7,8Z', lg(g, 0, -4, 0, 8, ...K.bodice.slice(0, 2)), 1.1); g.restore();
  }
  const S0 = shape(g, cloth, g3(g, -K.W, K.W, K.skirt), 0);
  g.save(); g.clip(S0);
  for (const u of [-.72, -.4, -.12, .2, .5, .78]) shape(g, `M${Pt(u * .8, .04)} Q${Pt(u * .95, .5)} ${Pt(u, 1)}`, null, 2.6, u < 0 ? 'rgba(255,255,255,.2)' : 'rgba(30,14,60,.2)');
  K.deco(g, Pt); g.restore(); shape(g, cloth, null, 1.3);
  const hand = (s, T, bend) => {
    const S = [s * 18, -126 + y], J = ik(S, T, 25, 24, bend), A = tube(g, J, K.salvar ? 14 : 13.5, 10, lg(g, S[0] - 8, 0, S[0] + 10, 0, ...K.sleeve)), [x, yy] = J[2], n = Math.atan2(yy - A[7][1], x - A[7][0]);
    if (K.wide) { // dirsekten sarkan geniş kol ağzı
      const [e, m] = [A[4], A[8]], d = 24 + w(s) * .6; shape(g, `M${e[0]},${e[1] - 4} L${m[0]},${m[1] - 5} L${m[0] + 1 - f * 6},${m[1] + 5} Q${mix(e[0], m[0], .6) + sk * .25},${Math.max(e[1], m[1]) + d + 4} ${mix(e[0], m[0], .2) + sk * .2},${Math.max(e[1], m[1]) + d * .7} Q${e[0] - s * 2},${e[1] + 10} ${e[0]},${e[1] - 4}Z`, K.wide[0], 1.1); shape(g, `M${m[0] + 1 - f * 6},${m[1] + 5} Q${mix(e[0], m[0], .6) + sk * .25},${Math.max(e[1], m[1]) + d + 3} ${mix(e[0], m[0], .2) + sk * .2},${Math.max(e[1], m[1]) + d * .7}`, null, 2.4, K.wide[1]);
    }
    if (K.puff) { const [px, py] = A[1]; disc(g, px, py, 10.6, 10, LINE); disc(g, px, py, 9.6, 9, lg(g, 0, py - 9, 0, py + 9, ...K.puff)); if (K.slash) for (const o of [-4, 0, 4]) shape(g, `M${px + o},${py - 7} Q${px + o * 1.6},${py} ${px + o},${py + 7}`, null, 1.9, K.slash); else shape(g, `M${px - 4},${py + 7} q1,-6 -1,-10 M${px + 3},${py + 7} q-1,-6 2,-10`, null, .9, 'rgba(90,90,140,.45)'); }
    if (K.frill) { const [m, h] = [A[5], A[8]]; for (let i = 0; i < 4; i++) { const p = i / 3; disc(g, mix(m[0], h[0], p) , mix(m[1], h[1], p) + 3, 6.4 + p, 6 + p, LINE); disc(g, mix(m[0], h[0], p), mix(m[1], h[1], p) + 3, 5.4 + p, 5 + p, i % 2 ? '#2a1a28' : '#e23a50'); } }
    line(g, [A[4], [A[4][0] + 3, A[4][1] + 3]], 'rgba(60,40,90,.35)', 1.1);
    g.save(); g.translate(x, yy); g.rotate(n);
    if (K.cuff === 'fur') furBand(g, [[-2, -5], [-2, 0], [-2, 5]], 3, K.fur); else if (K.cuff) { box(g, -4, -6.4, 4.8, 12.8, 1.4, LINE); box(g, -3.3, -5.7, 3.4, 11.4, 1.1, K.cuff); }
    shape(g, 'M-1,-4 C3,-5.4 8.6,-4.2 10,-1.2 C10.4,1.8 7.6,4.4 3.6,4.2 L-1,3.8Z', lg(g, 0, -5, 3, 5, K.skin[0], K.skin[1]), .9); if (P === PI.wave && s > 0) for (let i = -1; i < 2; i++) { line(g, [[7, i * 2.6], [14, i * 4.4]], LINE, 4); line(g, [[7, i * 2.6], [14, i * 4.4]], K.skin[0], 2.7); } shape(g, 'M2.6,-4.2 Q6,-7.4 8.4,-5.2 Q7,-3.4 5.2,-3Z', K.skin[1], .8); g.restore();
  };
  const up1 = P.lh[1] < -135, up2 = P.rh[1] < -135; // kalkan kol gövdenin arkasında kalır
  if (up1) hand(-1, P.lh, P.b); if (up2) hand(1, P.rh, P.c);
  shape(g, `M-5.6,-148 L5.6,-148 L8,${-127 + y} L-8,${-127 + y}Z`, lg(g, 0, -146, 0, -128, K.skin[2], K.skin[1]), .9);
  shape(g, `M-21,${-131 + y} Q-12,${-137 + y} -7,${-137 + y} Q0,${-131 + y} 7,${-137 + y} Q12,${-137 + y} 21,${-131 + y} C20,-112 14.6,-104 15,-91 Q0,-85 -15,-91 C-14.6,-104 -20,-112 -21,${-131 + y}Z`, lg(g, -17, 0, 17, 0, ...K.bodice), 1.2);
  K.body(g, y);
  K.neck?.(g, y);
  if (!up1) hand(-1, P.lh, P.b); if (!up2) hand(1, P.rh, P.c);
  headAt(() => {
    K.wimple?.(g, y);
    sheHead(g, K, F);
    const long = K.back === 'long' && !K.braids, e = long ? -114 : K.back === 'curls' || K.curls ? -140 : -156, m = long ? 1 : .3; // yüzü çerçeveleyen tutamlar
    if (!K.wimple) {
      shape(g, `M7,-191 C-10,-196 -27,-185 -26,-168 C-26,-160 ${-28 + hs * .4 * m},${e + 12} ${-26 + hs * m + w(.9) * m},${e - up * .7 * m} Q${-20 + hs * .8 * m},${e - 3} -18.8,${e - 8} C-18.4,-160 -19,-158 -18,-163 C-15,-173 -3,-179 7,-191Z`, lg(g, -28, -190, 0, e, ...H), 1.1);
      shape(g, `M5,-192 C20,-193 27,-182 26,-168 C26,-160 ${28 + hs * .4 * m},${e + 12} ${26 + hs * m + w(1.2) * m},${e - up * .7 * m} Q${21 + hs * .8 * m},${e - 3} 18.8,${e - 8} C18.4,-160 19.4,-158 18.6,-163 C16.6,-173 11,-181 5,-192Z`, lg(g, 4, -190, 30, e, H[0], H[1], H[2]), 1.1);
      shape(g, 'M-2,-187 C-14,-183 -21,-173 -22,-161 M-8,-184 C-16,-179 -19,-170 -20,-163 M12,-187 C19,-180 22,-170 22,-160', null, 1.3, 'rgba(255,236,206,.34)');
    } else shape(g, 'M0,-187 Q-14,-184 -18,-170 M0,-187 Q14,-184 18,-170', null, 3.4, H[1]);
    if (K.back === 'curls' || K.curls) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (24 + Math.sin(i * 1.6) * 1.6) + hs * i * .14 + w(i) * .3, q = -160 + i * 7.4; disc(g, x, q, 5.6 - i * .5, 5 - i * .3, LINE); disc(g, x, q, 4.6 - i * .5, 4 - i * .3, H[1]); shape(g, `M${x - 3},${q - .6} q3,-3 6,0`, null, 1.1, H[0]); }
    if (K.braids) for (const s of [-1, 1]) { const n = 10; for (let i = 0; i < n; i++) { const p = i / n, x = s * (23 - Math.sin(p * 2.6) * 4) + hs * p * p * 1.1 + w(p * 2 + s) * p, q = -158 + i * 6.6; disc(g, x, q, 6 - p * 1.6, 5, LINE); } for (let i = 0; i < n; i++) { const p = i / n, x = s * (23 - Math.sin(p * 2.6) * 4) + hs * p * p * 1.1 + w(p * 2 + s) * p, q = -158 + i * 6.6; disc(g, x, q, 5 - p * 1.6, 4.1, lg(g, x - 5, 0, x + 5, 0, H[0], H[1])); shape(g, `M${x - 3.4},${q - 2} q3.4,4.6 6.8,0`, null, 1, H[2]); if (i === n - 1) { box(g, x - 4, q + 2, 8, 4, 1, K.braids); shape(g, `M${x - 2.6},${q + 6} q2.6,8 5.2,0Z`, H[1], .9); } } }
    K.hat(g, t);
  });
  g.restore();
}
