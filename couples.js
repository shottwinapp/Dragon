'use strict';
/* Oyunun kahramanları: her dilin kendi âşık çifti. Çizimin iskeleti cast.js'te, burada yüz, saç, başlık ve dönem kıyafeti var.
   Ölçüler cast.js ile aynı: ayaklar (0,0)'da, boy yaklaşık 200 birim. */
const GOLD = '#f2c14e', IVORY = '#fff6e2', LACE = '#fffdf6';
const g3 = (g, x0, x1, c) => lg(g, x0, 0, x1, 0, ...c);
const beads = (g, pts, r, c, ink = 0) => { for (const [x, y] of pts) { if (ink) disc(g, x, y, r + ink, r + ink, LINE); disc(g, x, y, r, r, c); } };
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0));
const plume = (g, x, y, a, len, c, c2) => { // şapka tüyü
  g.save(); g.translate(x, y); g.rotate(a);
  shape(g, `M0,0 C${len * .2},-9 ${len * .7},-13 ${len},-3 C${len * .8},4 ${len * .3},6 0,0Z`, lg(g, 0, -8, 0, 5, c, c2), 1);
  shape(g, `M0,0 Q${len * .5},-6 ${len * .9},-3 M${len * .3},-3 l5,-4 M${len * .5},-4 l5,-4 M${len * .5},-4 l6,3`, null, .8, 'rgba(255,255,255,.5)'); g.restore();
};
const hairTop = (g, c, q) => shape(g, `M-20.6,-180 C-25.4,-198 -20,-214 -4,-217 C${4 + q},${-223 + q} 22,-216 24,-203 C25.4,-194 22.6,-186 20.6,-180 C19.8,-187 18.6,-192 15.4,-196 C8,-193.6 -4,-195.4 -11.6,-201 C-15.6,-196 -18.6,-190 -20.6,-180Z`, lg(g, -16, -216, 18, -186, ...c), 1.2);
const hairParted = (g, c, end = -152) => { for (const s of [-1, 1]) shape(g, `M${-s},-216 C${s * 15},-219 ${s * 26},-207 ${s * 25},-187 C${s * 25.4},-174 ${s * 29},-164 ${s * 26},${end} Q${s * 21},${end + 1} ${s * 19.6},${end - 8} C${s * 20.6},-178 ${s * 18},-193 ${-s},-203Z`, lg(g, -20, -216, 22, end, ...c), 1.1); };
const hairBack = (g, c, end) => shape(g, `M0,-214 C-30,-214 -30,-180 -29,${end - 8} Q-16,${end + 5} 0,${end} Q16,${end + 5} 29,${end - 8} C30,-180 30,-214 0,-214Z`, lg(g, -28, -200, 28, end, ...c), 1.2);
const crown = (g, y, w, c, gem) => {
  shape(g, `M${-w},${y} L${-w - 2},${y - 13} L${-w * .55},${y - 6} L${-w * .3},${y - 16} L0,${y - 7} L${w * .3},${y - 16} L${w * .55},${y - 6} L${w + 2},${y - 13} L${w},${y} Q0,${y + 5} ${-w},${y}Z`, lg(g, -w, 0, w, 0, '#ffe79a', GOLD, c), 1.1);
  beads(g, [[-w - 2, y - 14], [-w * .3, y - 17], [w * .3, y - 17], [w + 2, y - 14]], 1.7, '#fff6d8', .7); beads(g, [[0, y - 1.6]], 2, gem, .7); beads(g, [[-w * .55, y - 2], [w * .55, y - 2]], 1.4, '#4aa3c8', .5);
};
// Pelerinin ya da eteğin üstündeki tekrar eden süs
const fleur = (g, x, y, s, c) => { shape(g, `M${x},${y - 5 * s} q${2.4 * s},${3 * s} 0,${7 * s} q${-2.4 * s},${-4 * s} 0,${-7 * s}Z M${x - s},${y + 2 * s} q${-4.4 * s},${-.4 * s} ${-3.4 * s},${-4 * s} q${.6 * s},${-1.6 * s} ${2 * s},${-.4 * s} q${-1 * s},${2 * s} ${1.4 * s},${4.4 * s}Z M${x + s},${y + 2 * s} q${4.4 * s},${-.4 * s} ${3.4 * s},${-4 * s} q${-.6 * s},${-1.6 * s} ${-2 * s},${-.4 * s} q${s},${2 * s} ${-1.4 * s},${4.4 * s}Z`, c, 0); line(g, [[x - 2 * s, y + 2.4 * s], [x + 2 * s, y + 2.4 * s]], c, .9 * s); line(g, [[x, y + 2 * s], [x, y + 5 * s]], c, 1.1 * s); };

/* he: skin, hair, brow, iris; cape [açık, orta, koyu]; legs(s) bacak rengi, lw bacak kalınlığı; coat gövde, sleeve kol; robe uzun etek
   she: hair, back saçın boyu; skirt etek, bodice gövde, sleeve kol; P(u, v) eteğin üstünde bir nokta: u -1..1 soldan sağa, v 0..1 belden yere */
const COUPLES = {
  tr: {
    he: { arm: { kind: 'bow', wood: ['#c07a3e'], gold: GOLD }, skin: ['#f4c798', '#dda476', '#a86c4e'], hair: ['#4a3a40', '#1e1418', '#0f0a0e'], brow: '#140d12', iris: '#5a3420', stubble: 1, stache: 'pala', stacheCol: '#1c1216',
      cape: ['#a8794e', '#75492f', '#40263a'], lw: [34, 25], baggy: 1, legs: () => ['#5573b8', '#2f4a8c', '#1d2c5c'], boot: ['#a8623a', '#6b3422'], shaft: 1,
      coat: ['#fffaf0', '#f3e6cc', '#cbb594'], sleeve: ['#fffdf4', '#f1e4cb', '#bfa98c'], sw: [21, 17], cuff: '#c8344a', strap: '#8a5a38',
      body(g, y) {
        shape(g, `M-4,${-157 + y} L0,-134 L4,${-157 + y}Z`, this.skin[1], .8);
        for (const s of [-1, 1]) { // işlemeli cepken
          shape(g, `M${s * 9},${-160 + y} L${s * 40},${-152 + y} C${s * 44},-134 ${s * 34},-112 ${s * 29},-95 L${s * 13},-97 C${s * 17},-118 ${s * 15},-140 ${s * 9},${-160 + y}Z`, lg(g, s * 8, -158, s * 34, -100, '#d8405a', '#a3203f', '#5e1236'), 1.1);
          shape(g, `M${s * 12},${-157 + y} C${s * 18},-138 ${s * 19},-118 ${s * 16},-99 L${s * 28},-98`, null, 2, GOLD);
          shape(g, `M${s * 25},-142 q${s * 7},3 ${s * 3},9 q${s * -6},2 ${s * -5},-4 q${s * 2},-4 ${s * 5},-1 M${s * 24},-122 q${s * 5},3 ${s * 1},7 q${s * -4},1 ${s * -3},-3`, null, 1.3, '#ffd977');
        }
        shape(g, 'M-29,-101 Q0,-96 29,-101 L27,-79 Q0,-73 -27,-79Z', '#e8b23c', 1.2); // kuşak
        for (const [k, c] of [[0, '#c8344a'], [6.5, '#2f8a6a'], [13, '#c8344a']]) shape(g, `M-28,${-97.6 + k} Q0,${-92.6 + k} 28,${-97.6 + k}`, null, 2.6, c);
        shape(g, 'M14,-80 l7,20 l-9,2 l-4,-21Z', '#e8b23c', 1); line(g, [[12, -65], [19, -67]], '#c8344a', 2.4); for (let i = 0; i < 4; i++) line(g, [[12.6 + i * 2.6, -58.6 - i * .5], [13 + i * 2.7, -54 - i * .5]], '#c8344a', 1);
      },
      top(g, q) { hairTop(g, this.hair, q); },
      hat(g, t) { // fes ve üstüne sarılı poşu
        shape(g, 'M-17,-205 C-18,-228 -10,-235 1,-235 C12,-235 19,-227 18,-205Z', lg(g, -17, 0, 18, 0, '#e0485a', '#b0263c', '#6e1430'), 1.2);
        shape(g, `M4,-235 Q17,-238 21,-226 q${Math.sin(t * 3)},7 1,13`, null, 1.6, '#23121f'); line(g, [[22, -213], [22.6, -206]], '#23121f', 3);
        shape(g, 'M-26.5,-198 C-30,-213 -15,-219 0,-218 C15,-219 30,-213 27,-198 C17,-206 -17,-206 -26.5,-198Z', lg(g, 0, -218, 0, -198, '#fffdf2', '#eadcc0', '#b9a488'), 1.2);
        shape(g, 'M-25,-206 Q-8,-217 12,-217 M-20,-203 Q2,-214 24,-210 M-8,-204.6 Q10,-210 26,-203', null, 1.2, 'rgba(130,96,90,.55)'); beads(g, row(7, i => [-21 + i * 7, -207 - Math.sin(i / 6 * 3.14) * 4]), 1.2, '#c8344a');
        shape(g, 'M25,-203 q9,3 7,14 q-6,-3 -10,-10Z', '#eadcc0', 1); line(g, [[27, -196], [31, -191]], '#c8344a', 1.4);
      } },
    she: { skin: ['#fbd8b2', '#ecba90', '#c0805f'], hair: ['#5e4048', '#2a1820', '#140b12'], brow: '#23141a', iris: '#6a3c20', lip: '#cf4458', back: 'veil', veil: ['#ffffff', '#f6ead6', '#cdb7b8'], hem: -20, W: 40,
      skirt: ['#c23a62', '#8a1b45', '#4c0f36'], bodice: ['#c23a62', '#94204a', '#5a1238'], sleeve: ['#c23a62', '#94204a', '#5a1238'], wide: ['#f2c14e', '#fff3d6'], cuff: GOLD, salvar: ['#ffe7b8', '#d8a860'],
      deco(g, P) { // bindallı: üç etek, altın sırma dallar
        shape(g, `M${P(-.2, 0)} Q${P(-.3, .5)} ${P(-.42, 1)} L${P(.42, 1)} Q${P(.3, .5)} ${P(.2, 0)}Z`, lg(g, 0, -90, 0, -20, '#fff2cf', '#f0cf8e'), .9);
        for (const u of [-.24, -.08, .08, .24]) shape(g, `M${P(u * .7, .1)} Q${P(u, .5)} ${P(u * 1.3, .97)}`, null, 1.8, '#d8544e');
        for (const s of [-1, 1]) { shape(g, `M${P(s * .2, 0)} Q${P(s * .3, .5)} ${P(s * .42, 1)}`, null, 2.4, GOLD); shape(g, `M${P(s * .55, .2)} Q${P(s * .8, .5)} ${P(s * .62, .9)}`, null, 1.3, GOLD); beads(g, [[.62, .34], [.76, .46], [.62, .56], [.8, .66], [.62, .76], [.82, .84]].map(([u, v]) => P(s * u, v)), 1.9, '#ffd977'); }
        shape(g, `M${row(13, (i, p) => P(p * 2 - 1, .95)).join('L')}`, null, 2.6, GOLD);
      },
      body(g, y) {
        shape(g, `M-8,${-134 + y} L0,${-113 + y} L8,${-134 + y}Z`, '#fff6e2', .9);
        for (const s of [-1, 1]) { shape(g, `M${s * 9},${-133 + y} L${s * 1},${-111 + y} L${s * 1},-94`, null, 2, GOLD); shape(g, `M${s * 14},-120 q${s * -5},6 ${s * -1},11 q${s * 3},4 ${s * -2},8`, null, 1.2, '#ffd977'); }
        beads(g, row(7, (i, p) => [-9 + p * 18, -129 + y + Math.sin(p * 3.14) * 9]), 2.3, '#ffd24a', .7);
        shape(g, 'M-15,-97 Q0,-92 15,-97 L15,-89 Q0,-84 -15,-89Z', GOLD, 1); disc(g, 0, -90.6, 5, 5, LINE); disc(g, 0, -90.6, 4, 4, '#ffe79a'); disc(g, 0, -90.6, 1.9, 1.9, '#c8344a');
      },
      hat(g) { shape(g, 'M-15,-184 C-16,-200 -11,-206 0,-206 C11,-206 16,-200 15,-184 Q0,-191 -15,-184Z', lg(g, -15, 0, 15, 0, '#e0485a', '#a3203f'), 1.1); shape(g, 'M-15,-188 Q0,-195 15,-188', null, 2, GOLD); beads(g, row(9, (i, p) => [-16.4 + p * 32.8, -181.4 - Math.sin(p * 3.14) * 5.4]), 2.2, '#ffd24a', .6); beads(g, [[0, -199]], 2.2, '#ffd24a', .6); } },
  },
  en: {
    he: { arm: { kind: 'gun', wood: ['#b0703e', '#7e4628', '#4c2820'], gold: '#d8a84a' }, skin: ['#e9b98c', '#cc9268', '#94604a'], hair: ['#4c4048', '#1f171d', '#0e0a0e'], brow: '#130d12', iris: '#4a3a30', stubble: .6, whiskers: 1,
      cape: ['#5e6472', '#383d4c', '#1f2032'], lw: [19, 13.5], legs: () => ['#e2d2ae', '#bca67e', '#857054'], boot: ['#4a3630', '#231820'], shaft: 1.35, bootTop: '#a87246',
      coat: ['#5c5148', '#3a302f', '#1e181f'], sleeve: ['#645850', '#3e3432', '#201a21'], cuff: '#fff6e2', strap: '#2a2836',
      body(g, y) {
        shape(g, `M-14,${-158 + y} L14,${-158 + y} C16,-134 13,-108 11,-83 L0,-76 L-11,-83 C-13,-108 -16,-134 -14,${-158 + y}Z`, lg(g, -13, 0, 13, 0, '#9a6a4a', '#7a4632', '#4e2a2c'), .9); for (const s of [-1, 1]) beads(g, row(4, i => [s * 4.6, -130 + i * 11]), 1.4, GOLD, .5);
        for (const s of [-1, 1]) { shape(g, `M${s * 12},${-159 + y} L${s * 30},${-150 + y} L${s * 27},${-134 + y} L${s * 20},${-131 + y} L${s * 12},-92 C${s * 14},-120 ${s * 15},-140 ${s * 12},${-159 + y}Z`, lg(g, s * 8, -158, s * 28, -110, '#786a5e', '#453a3a'), 1); }
      },
      collar(g, y) { shape(g, `M-12,${-164 + y} Q0,${-158 + y} 12,${-164 + y} L13,${-152 + y} Q0,${-145 + y} -13,${-152 + y}Z`, LACE, 1); shape(g, `M-2,${-151 + y} C-9,-146 -9,-138 -6,-132 L0,-137 L6,-131 C9,-139 8,-146 2,${-151 + y}Z`, lg(g, 0, -150, 0, -132, LACE, '#d8d0dc'), 1); shape(g, `M-11,${-157 + y} Q0,${-150 + y} 11,${-157 + y}`, null, .9, 'rgba(110,96,130,.5)'); },
      behind(g) { hairBack(g, this.hair, -160); },
      top(g, q) { // kırlarda rüzgârın dağıttığı saç
        shape(g, `M-22,-172 C-30,-184 -29,-204 -20,-210 L-24,-217 L-13,-216 C-9,-224 ${2 + q},-227 7,-222 L16,-225 L16,-217 C26,-214 30,-200 26,-190 L29,-184 L23,-172 C22,-182 21,-190 17,-197 L12,-190 L7,-199 L1,-189 L-5,-200 L-11,-190 L-14,-199 C-18,-192 -21,-184 -22,-172Z`, lg(g, -18, -218, 20, -184, ...this.hair), 1.2);
        shape(g, 'M-15,-206 q6,-8 16,-8 M-4,-210 q10,-7 19,0 M10,-206 q7,0 11,7', null, 1.1, 'rgba(210,190,200,.3)');
      } },
    she: { skin: ['#ffe3c8', '#f3c9a6', '#cc9478'], hair: ['#a8704a', '#69402c', '#3c2224'], brow: '#5a3626', iris: '#5a7a4a', lip: '#d8606c', back: 'curls', hem: -13, W: 41,
      skirt: ['#dceaf6', '#a9c4e0', '#6f86b4'], bodice: ['#dceaf6', '#b4cce6', '#7f97c0'], sleeve: ['#ffe9d2', '#f3c9a6', '#cc9478'], puff: ['#e6f0fa', '#a9c4e0'], cuff: 0, high: 1,
      deco(g, P) { for (let i = 0; i < 26; i++) { const p = P(rnd(i + 5) * 1.8 - .9, .1 + rnd(i + 31) * .7); beads(g, [p], 1.2, i % 3 ? '#fffdf6' : '#e8788a'); } for (const v of [.86, .93]) shape(g, `M${row(13, (i, p) => P(p * 2 - 1, v)).join('L')}`, null, 1.6, '#fffdf6'); },
      body(g, y) {
        shape(g, `M-12,${-132 + y} Q0,-114 12,${-132 + y} L6,${-137 + y} L-6,${-137 + y}Z`, this.skin[0], 0);
        for (const s of [-1, 1]) shape(g, `M${s * 7},${-137 + y} L${s * 20},${-130 + y} C${s * 19},-120 ${s * 10},-114 ${s * 1},-111 C${s * 7},-120 ${s * 9},-128 ${s * 7},${-137 + y}Z`, lg(g, 0, -136, 0, -112, LACE, '#e2d8e4'), .9); // dantel yaka
        shape(g, 'M-17,-112 Q0,-107 17,-112 L16,-105 Q0,-100 -16,-105Z', '#c8485e', 1); shape(g, 'M-5,-104 l-5,24 l5,-2 l3,-21 M-2,-104 l4,27 l4,-3 l-4,-24', '#c8485e', .8);
      },
      behindHat(g) { shape(g, 'M-31,-160 C-37,-190 -24,-212 0,-212 C24,-212 37,-190 31,-160 C26,-176 16,-184 0,-184 C-16,-184 -26,-176 -31,-160Z', lg(g, 0, -212, 0, -165, '#ffeab0', '#e6bd6e', '#b5834a'), 1.2); shape(g, 'M-33,-172 C-32,-194 -20,-205 0,-205 C20,-205 32,-194 33,-172', null, 1, 'rgba(140,90,50,.5)'); },
      hat(g) { shape(g, 'M-25,-178 C-20,-194 -10,-199 0,-199 C10,-199 20,-194 25,-178', null, 4.6, LINE); shape(g, 'M-25,-178 C-20,-194 -10,-199 0,-199 C10,-199 20,-194 25,-178', null, 3.2, '#c8485e'); for (const [x, y, c] of [[17, -194, '#f08a9a'], [23, -188, '#fff0d0'], [11, -198, '#fff0d0']]) { disc(g, x, y, 4, 3.8, LINE); disc(g, x, y, 3.3, 3.1, c); disc(g, x, y, 1.1, 1.1, '#e0a030'); } } },
  },
  de: {
    he: { arm: { kind: 'sword', len: 86, w: 4.6, guard: 15, grip: '#8a2c3c', gold: GOLD, sheath: '#7a2438', gem: '#c8344a' }, skin: ['#ffe0c0', '#efbf98', '#bd8264'], hair: ['#ffe39a', '#dba850', '#9a6a34'], brow: '#8a5c2c', iris: '#3f78b0',
      cape: ['#e05a5a', '#a82c40', '#571a3c'], lw: [18, 13], legs: () => ['#7f8aa0', '#565f78', '#343a56'], boot: ['#8a5a3a', '#4e2c22'], shaft: .8,
      coat: ['#4f7ac8', '#2d4f9c', '#1b2c66'], sleeve: ['#c6ccd8', '#8f98ac', '#555c78'], mail: 1, cuff: '#8a5a3a', strap: '#a82c40',
      robe: { k: .42, c: ['#4f7ac8', '#2d4f9c', '#1b2c66'], trim: GOLD, slit: 1 },
      body(g, y) { // göğsünde altın arp
        shape(g, `M-13,${-160 + y} Q0,-136 13,${-160 + y}`, null, 3.6, GOLD);
        shape(g, 'M-9,-108 L-9,-134 Q-3,-139 1,-132 Q6,-128 11,-133 Q10,-116 -6,-107Z', null, 3.8, LINE); shape(g, 'M-9,-108 L-9,-134 Q-3,-139 1,-132 Q6,-128 11,-133 Q10,-116 -6,-107Z', null, 2.5, GOLD); for (const [x, a, b] of [[-5, -132, -111], [-1, -129, -113.6], [3, -127, -117.4], [7, -128, -122]]) line(g, [[x, a], [x, b]], '#ffe79a', .8);
        box(g, -28, -93, 56, 7.6, 2, LINE); box(g, -27, -92, 54, 5.6, 1.5, '#7a4630'); beads(g, row(7, i => [-21 + i * 7, -89.2]), 1.3, GOLD); box(g, -5, -94, 10, 9.6, 2, GOLD);
      },
      collar(g, y) { shape(g, `M-14,${-162 + y} Q0,${-154 + y} 14,${-162 + y} L18,${-152 + y} Q0,${-142 + y} -18,${-152 + y}Z`, lg(g, -16, 0, 16, 0, '#d8dde6', '#98a0b4'), 1); },
      behind(g) { hairBack(g, this.hair, -146); }, top(g) { hairParted(g, this.hair); shape(g, 'M-5,-211 C-16,-208 -21,-196 -22,-178 M5,-211 C16,-208 21,-196 22,-178', null, 1.1, 'rgba(255,250,220,.6)'); },
      hat(g) { shape(g, 'M-23.6,-198 Q0,-207 23.6,-198', null, 5.4, LINE); shape(g, 'M-23.6,-198 Q0,-207 23.6,-198', null, 3.8, GOLD); beads(g, [[0, -202.6]], 2.6, '#c8344a', .8); } },
    she: { skin: ['#ffe6cc', '#f5ccac', '#cf987c'], hair: ['#ffe9a8', '#e6b85c', '#a87438'], brow: '#9a6a34', iris: '#3f8a78', lip: '#d8606c', back: 'long', braids: '#c8344a', hem: -10, W: 38,
      skirt: ['#5fc0a4', '#2b8a76', '#175250'], bodice: ['#5fc0a4', '#2f9480', '#1a5c58'], sleeve: ['#fff6e2', '#ecdcc0', '#bda68e'], wide: ['#2f9480', '#fff3d6'], cuff: GOLD,
      deco(g, P) { shape(g, `M${P(-.16, 0)} Q${P(-.2, .5)} ${P(-.24, 1)} L${P(.24, 1)} Q${P(.2, .5)} ${P(.16, 0)}Z`, '#fff3d6', .9); for (const s of [-1, 1]) shape(g, `M${P(s * .16, 0)} Q${P(s * .2, .5)} ${P(s * .24, 1)}`, null, 2.4, GOLD); shape(g, `M${row(13, (i, p) => P(p * 2 - 1, .93)).join('L')}`, null, 4, GOLD); beads(g, row(11, (i, p) => P(p * 1.84 - .92, .93)), 1.3, '#c8344a'); },
      body(g, y) { shape(g, `M-17,${-132 + y} Q0,${-110 + y} 17,${-132 + y}`, null, 4.2, GOLD); beads(g, row(5, (i, p) => [-10 + p * 20, -125.6 + y + Math.sin(p * 3.14) * 4.6]), 1.2, '#c8344a'); shape(g, 'M-15,-95 Q0,-84 15,-95 M0,-89 L1,-52', null, 4.4, LINE); shape(g, 'M-15,-95 Q0,-84 15,-95 M0,-89 L1,-52', null, 3, GOLD); disc(g, 1, -50, 2.6, 3.4, GOLD); },
      hat(g) { shape(g, 'M-24,-176 Q0,-194 24,-176', null, 4.6, LINE); shape(g, 'M-24,-176 Q0,-194 24,-176', null, 3.1, GOLD); beads(g, [[0, -184.6]], 2.9, '#3aa0d0', .8); beads(g, [[-11, -182.4], [11, -182.4]], 1.6, '#c8344a', .5); } },
  },
  fr: {
    he: { arm: { kind: 'sword', len: 78, w: 3.8, guard: 12, grip: '#5a3a2c', gold: '#c0c8d6', sheath: '#4a2c30' }, skin: ['#fbd6b0', '#e6b38c', '#b27a5e'], hair: ['#a87a54', '#6a432e', '#3c241e'], brow: '#4e3022', iris: '#5a6a4a', beard: ['rgba(120,78,50,.9)', 'rgba(70,42,32,.95)'], stache: 'soft', stacheCol: '#5c3a28',
      cape: ['#7a3a4e', '#4e1f38', '#2a1230'], lw: [17, 13], legs: () => ['#6a5a50', '#463a3a', '#2c2430'], boot: ['#7a5238', '#40261f'],
      coat: ['#5a5a74', '#35344e', '#1d1b34'], sleeve: ['#5a5a74', '#35344e', '#1d1b34'], sw: [19, 17], drape: '#8a2c44', cuff: '#c8b48e', strap: '#4e1f38',
      robe: { k: .84, c: ['#5a5a74', '#35344e', '#1d1b34'], trim: '#c8a050' },
      body(g, y) { shape(g, `M-4.4,${-150 + y} L4.4,${-150 + y} L5,-80 L-5,-80Z`, '#8a2c44', .8); for (const s of [-1, 1]) line(g, [[s * 4.6, -148 + y], [s * 5, -80]], '#c8a050', 1.4); shape(g, 'M-28,-94 Q0,-86 28,-94', null, 5, LINE); shape(g, 'M-28,-94 Q0,-86 28,-94', null, 3.4, '#c8b48e'); shape(g, 'M10,-90 L13,-58 M14,-90 L19,-62', null, 2.6, '#c8b48e'); beads(g, [[13, -57], [19, -61]], 2.4, '#c8b48e', .6); },
      collar(g, y) { shape(g, `M-14,${-163 + y} Q0,${-155 + y} 14,${-163 + y} C24,${-160 + y} 34,${-152 + y} 36,-138 Q0,-120 -36,-138 C-34,${-152 + y} -24,${-160 + y} -14,${-163 + y}Z`, lg(g, -34, -156, 34, -132, '#a03a54', '#782442', '#461532'), 1.2); shape(g, 'M-33,-139 Q0,-122 33,-139', null, 1.6, '#c8a050'); shape(g, `M-12,${-162 + y} Q0,${-155 + y} 12,${-162 + y} L11,${-156 + y} Q0,${-150 + y} -11,${-156 + y}Z`, LACE, .8); },
      behind(g) { hairBack(g, this.hair, -164); },
      top(g) { hairParted(g, this.hair, -168); },
      hat(g) { shape(g, 'M-24,-197 C-27,-216 -14,-226 0,-226 C14,-226 27,-216 24,-197 Q0,-207 -24,-197Z', lg(g, -22, -224, 22, -200, '#6a5a78', '#352a4a', '#1c1430'), 1.2); shape(g, 'M-23.4,-199 Q0,-209 23.4,-199', null, 2.6, '#8a2c44'); shape(g, 'M0,-226 q1,-6 4,-7', null, 2, '#352a4a'); } },
    she: { skin: ['#ffe3c8', '#f3c8a6', '#cc9276'], hair: ['#8a5a40', '#543024', '#2e1a1c'], brow: '#4a2c22', iris: '#5a4a80', lip: '#cf5064', back: 'veil', veil: ['#fffdf8', '#f0e8f0', '#b8a8c8'], hem: -10, W: 38,
      skirt: ['#5a78d0', '#2f479c', '#1b2660'], bodice: ['#5a78d0', '#344ea8', '#1f2c6c'], sleeve: ['#5a78d0', '#344ea8', '#1f2c6c'], wide: ['#344ea8', '#e8b8c4'], cuff: GOLD,
      deco(g, P) { [[-.7, .82], [-.35, .8], [0, .84], [.35, .8], [.7, .82], [-.5, .56], [-.16, .54], [.2, .56], [.54, .55], [-.3, .3], [.06, .3], [.4, .31]].forEach(([u, v]) => fleur(g, ...P(u, v), 1.05, '#ffd977')); shape(g, `M${row(13, (i, p) => P(p * 2 - 1, .96)).join('L')}`, null, 2.8, GOLD); },
      body(g, y) { shape(g, `M-15,${-133 + y} Q0,${-119 + y} 15,${-133 + y}`, null, 3.4, GOLD); fleur(g, -9, -108, .9, '#ffd977'); fleur(g, 9, -108, .9, '#ffd977'); shape(g, 'M-15,-95 Q0,-87 15,-95', null, 4.6, LINE); shape(g, 'M-15,-95 Q0,-87 15,-95', null, 3.2, '#c8485e'); shape(g, 'M0,-91 L-3,-56', null, 3.2, '#c8485e'); },
      wimple(g, y) { shape(g, `M-21,-164 C-21,-146 -14,-133 0,-133 C14,-133 21,-146 21,-164 L23,-146 C22,-130 13,${-125 + y} 0,${-124 + y} C-13,${-125 + y} -22,-130 -23,-146Z`, lg(g, 0, -150, 0, -126, '#fffdf8', '#d8cce0'), 1); },
      hat(g) { shape(g, 'M-23,-172 C-23,-192 -12,-198 0,-198 C12,-198 23,-192 23,-172 C16,-184 8,-187 0,-187 C-8,-187 -16,-184 -23,-172Z', lg(g, -20, -196, 20, -176, '#fffdf8', '#e0d4e8'), 1.1); shape(g, 'M-22.6,-178 Q0,-199 22.6,-178', null, 3, GOLD); fleur(g, 0, -190, 1, '#c8485e'); } },
  },
  es: {
    he: { arm: { kind: 'sword', len: 90, w: 2.5, cup: 1, grip: '#2a2030', gold: GOLD, sheath: '#231a28' }, skin: ['#f5caa0', '#dda67c', '#a86e52'], hair: ['#4e3a3c', '#221619', '#100a0e'], brow: '#160e11', iris: '#5a3a24', stache: 'thin', stacheCol: '#1c1216', goatee: '#1c1216',
      cape: ['#d8344a', '#94183a', '#460f30'], lw: [15.5, 12], legs: () => ['#f5ecdc', '#cfc0b4', '#94849a'], trunk: ['#2a2432', '#d8a43c', '#6e1430'], boot: ['#453540', '#1c131f'],
      coat: ['#4c4456', '#282231', '#130f1c'], sleeve: ['#4c4456', '#282231', '#130f1c'], slash: '#e8b84c', puff: ['#4c4456', '#282231'], cuff: LACE, strap: '#94183a',
      body(g, y) { for (const s of [-1, 1]) for (const k of [8, 17, 26]) shape(g, `M${s * k},${-152 + y + k * .18} C${s * (k + 2)},-130 ${s * k * .9},-108 ${s * k * .72},-88`, null, 1.7, GOLD); beads(g, row(6, i => [0, -142 + y + i * 9.6]), 1.7, '#ffe79a', .6); box(g, -28, -90, 56, 7, 2, '#7a3a28'); box(g, -4.6, -91, 9.2, 9, 1.6, GOLD); },
      collar(g, y) { ruff(g, 0, -154 + y, 21, 7); },
      top(g, q) { hairTop(g, this.hair, q); },
      hat(g, t) { shape(g, 'M-17,-205 C-18,-226 -14,-231 0,-231 C14,-231 18,-226 17,-205Z', lg(g, -16, 0, 17, 0, '#4c4456', '#221c2a', '#110d18'), 1.2); shape(g, 'M-17.4,-207 Q0,-214 17.4,-207', null, 4, '#c8283e'); shape(g, 'M-37,-202 C-28,-215 28,-215 38,-206 C32,-196 12,-203 0,-203 C-14,-203 -28,-193 -37,-202Z', lg(g, 0, -212, 0, -197, '#4c4456', '#1c1724'), 1.2); plume(g, 13, -212, -2.5 + Math.sin(t * 3) * .05, 40, '#ff6a6a', '#b81e3a'); } },
    she: { skin: ['#fbd6b0', '#eab890', '#bc7c5e'], hair: ['#523a40', '#241519', '#110a0e'], brow: '#1e1216', iris: '#5a3420', lip: '#d02c44', back: 'mantilla', veil: ['rgba(60,44,66,.9)', 'rgba(28,18,34,.9)', 'rgba(16,10,22,.92)'], updo: 1, hem: -11, W: 46,
      skirt: ['#f0525a', '#c01e3c', '#6c1034'], bodice: ['#f0525a', '#c4223e', '#7a1236'], sleeve: ['#f0525a', '#c4223e', '#7a1236'], frill: 1, cuff: '#231823',
      deco(g, P) { for (const v of [.42, .68, .93]) { const w = row(25, (i, p) => { const q = P(p * 2 - 1, v); return [q[0], q[1] + (i % 2 ? 3.4 : -1)]; }); line(g, w, LINE, 6.6); line(g, w, '#2a1a28', 5); line(g, w.map(([x, y]) => [x, y - 3.6]), '#ff8a86', 1.2); } },
      body(g, y) { shape(g, `M-14,${-132 + y} Q0,-116 14,${-132 + y} L6,${-137 + y} L-6,${-137 + y}Z`, this.skin[0], 0); const w = row(13, (i, p) => [-17 + p * 34, -131 + y + Math.sin(p * 3.14) * 10 + (i % 2 ? 2 : 0)]); line(g, w, '#2a1a28', 3.6); shape(g, 'M-5,-114 L0,-90 L5,-114', '#2a1a28', .8); for (let i = 0; i < 4; i++) shape(g, `M-3,${-111 + i * 5} l6,3`, null, .9, GOLD); shape(g, 'M-15,-95 Q0,-86 15,-95', null, 3.6, '#2a1a28'); beads(g, [[0, -125 + y]], 2.1, GOLD, .6); },
      hat(g) { shape(g, 'M-15,-190 C-19,-212 -10,-219 0,-219 C10,-219 19,-212 15,-190 Q0,-199 -15,-190Z', lg(g, 0, -219, 0, -190, '#ffdf94', '#c98a34'), 1.1); shape(g, 'M-10,-196 L-13,-212 M-5,-198 L-6,-216 M0,-199 L0,-217 M5,-198 L6,-216 M10,-196 L13,-212 M-14,-206 Q0,-214 14,-206', null, 1.1, '#7a4a20'); rose(g, 19, -186, 6.2, '#ff4a5c', '#a8142f'); } },
  },
  pt: {
    he: { arm: { kind: 'sword', len: 82, w: 5.2, guard: 16, grip: '#1f7048', gold: GOLD, sheath: '#8a1c34', gem: '#2f9e6a' }, skin: ['#f8cea6', '#e2ac84', '#ac7458'], hair: ['#9a5a38', '#5c2f22', '#32191a'], brow: '#43241c', iris: '#4a6a3a', beard: ['rgba(134,72,44,.92)', 'rgba(76,38,28,.96)'], stache: 'soft', stacheCol: '#5c2f22',
      cape: ['#e04a50', '#a81f3c', '#561236'], ermine: 1, lw: [17.5, 13], legs: () => ['#fff3dc', '#d8c4a4', '#9a8478'], boot: ['#b0683a', '#643220'], shaft: 1,
      coat: ['#4faa6c', '#1f7048', '#0f3f38'], sleeve: ['#4faa6c', '#1f7048', '#0f3f38'], cuff: GOLD, strap: '#a81f3c',
      robe: { k: .5, c: ['#4faa6c', '#1f7048', '#0f3f38'], trim: GOLD, slit: 1 },
      body(g, y) { for (const [w, c] of [[11, LINE], [9.4, '#fffaf0']]) { line(g, [[0, -134], [0, -106]], c, w); line(g, [[-13, -120], [13, -120]], c, w); } line(g, [[0, -133], [0, -107]], '#c81e34', 5.4); line(g, [[-12, -120], [12, -120]], '#c81e34', 5.4); box(g, -28, -93, 56, 7.4, 2, LINE); box(g, -27, -92, 54, 5.4, 1.5, '#8a4a2c'); box(g, -5, -94, 10, 9.4, 2, GOLD); },
      collar(g, y) { shape(g, `M-14,${-163 + y} Q0,${-155 + y} 14,${-163 + y} C26,${-160 + y} 34,${-154 + y} 37,-141 Q18,-134 0,-137 Q-18,-134 -37,-141 C-34,${-154 + y} -26,${-160 + y} -14,${-163 + y}Z`, lg(g, 0, -162, 0, -136, '#fffdf8', '#e0d6e0'), 1.1); for (const [x, q] of [[-27, -147], [-17, -152], [-15, -143], [-5, -146], [6, -144], [16, -151], [17, -143], [27, -147]]) shape(g, `M${x},${q - 2} q1.4,2.6 0,5 q-1.4,-2.4 0,-5Z`, '#2a1c26', 0); },
      behind(g) { hairBack(g, this.hair, -154); }, top(g) { hairParted(g, this.hair, -158); },
      hat(g) { crown(g, -204, 21, '#b87a20', '#c81e34'); } },
    she: { skin: ['#ffe5ca', '#f5caa8', '#cf9678'], hair: ['#ffdf98', '#d8a04c', '#945c30'], brow: '#8a5a30', iris: '#4a7aa0', lip: '#d4566a', back: 'long', hem: -10, W: 40,
      skirt: ['#e65a62', '#b32442', '#641438'], bodice: ['#fff8e6', '#eeddbc', '#c0a68a'], sleeve: ['#fff8e6', '#eeddbc', '#c0a68a'], cuff: '#c81e34',
      deco(g, P) { shape(g, `M${row(13, (i, p) => P(p * 2 - 1, .93)).join('L')}`, null, 7, LINE); shape(g, `M${row(13, (i, p) => P(p * 2 - 1, .93)).join('L')}`, null, 5.4, '#fffdf6'); beads(g, row(12, (i, p) => P(p * 1.86 - .93, .93)), 1.1, '#2a1c26'); for (const s of [-1, 1]) shape(g, `M${P(s * .3, .06)} Q${P(s * .36, .5)} ${P(s * .42, .86)}`, null, 1.5, GOLD); shape(g, `M${P(0, .02)} Q${P(0, .5)} ${P(0, .88)}`, null, 1.5, GOLD); },
      body(g, y) { // kürklü, yanları açık üstlük
        shape(g, `M-16,${-133 + y} Q0,${-116 + y} 16,${-133 + y} C11,-116 9,-106 11,-90 Q0,-86 -11,-90 C-9,-106 -11,-116 -16,${-133 + y}Z`, lg(g, -10, 0, 12, 0, '#e65a62', '#b32442'), 0);
        for (const s of [-1, 1]) { const d = `M${s * 16},${-132 + y} C${s * 9},-118 ${s * 8},-106 ${s * 11},-89`; shape(g, d, null, 6.4, LINE); shape(g, d, null, 4.8, '#fffdf6'); beads(g, [[13, -124], [9.6, -112], [9.6, -100]].map(([x, q]) => [s * x, q]), .9, '#2a1c26'); }
        shape(g, `M-14,${-134 + y} Q0,${-117 + y} 14,${-134 + y}`, null, 2.6, GOLD); beads(g, [[0, -112], [0, -104], [0, -96]], 1.7, GOLD, .6); beads(g, [[0, -122 + y]], 2.5, '#2f9e6a', .7); },
      hat(g) { crown(g, -184, 16.5, '#c08a28', '#2f9e6a'); } },
  },
  it: {
    he: { arm: { kind: 'sword', len: 84, w: 2.7, cup: 1, grip: '#6a2438', gold: '#e8b84c', sheath: '#4a2c78' }, skin: ['#fdd6b0', '#eab48c', '#b67a5c'], hair: ['#8a5238', '#4e2a22', '#2a1618'], brow: '#3a201a', iris: '#6a4426',
      cape: ['#f0a848', '#c86a2c', '#6e2c30'], lw: [17, 12.5], legs: s => s < 0 ? ['#e8505a', '#b8263e', '#701838'] : ['#ffe39a', '#e0ac48', '#9a6c3c'], trunk: ['#6a4aa8', '#f2c14e', '#3a2468'], boot: ['#8a5a3a', '#4a2a22'],
      coat: ['#8a68c8', '#5a3c98', '#30205e'], sleeve: ['#e8505a', '#b8263e', '#701838'], puff: ['#8a68c8', '#5a3c98'], slash: '#fff3d6', cuff: '#fffaf0', strap: '#c86a2c',
      body(g, y) { for (const s of [-1, 1]) shape(g, `M${s * 26},${-150 + y} C${s * 20},-126 ${s * 12},-108 ${s * 6},-86`, null, 2, GOLD); shape(g, `M-8,${-156 + y} L0,-118 L8,${-156 + y}Z`, '#fffaf0', .9); for (let i = 0; i < 3; i++) shape(g, `M${-5.4 + i * 1.6},${-147 + i * 8} L${5.4 - i * 1.6},${-143 + i * 8}`, null, 1.1, '#8a5a3a'); box(g, -28, -92, 56, 6.4, 2, GOLD); beads(g, row(6, i => [-20 + i * 8, -88.8]), 1.3, '#b8263e'); },
      collar(g, y) { shape(g, `M-13,${-162 + y} Q0,${-155 + y} 13,${-162 + y} L15,${-153 + y} L4,${-150 + y} L0,${-154 + y} L-4,${-150 + y} L-15,${-153 + y}Z`, '#fffaf0', 1); },
      behind(g) { hairBack(g, this.hair, -158); }, top(g, q) { hairParted(g, this.hair, -164); shape(g, 'M-14,-200 Q-4,-190 6,-197 Q12,-190 17,-196 L16,-210 L-14,-210Z', this.hair[1], 0); shape(g, 'M-12,-201 Q-3,-191 6,-197 Q12,-190 17,-197', null, 1, 'rgba(255,200,160,.35)'); },
      hat(g, t) { shape(g, 'M-28,-203 C-34,-216 -20,-231 2,-229 C24,-229 34,-216 25,-202 Q0,-213 -28,-203Z', lg(g, -26, -228, 24, -204, '#f0606a', '#b8263e', '#701838'), 1.2); shape(g, 'M-24,-203 Q0,-213 24,-203', null, 3, GOLD); shape(g, 'M-18,-219 Q-6,-224 6,-222', null, 1.3, 'rgba(255,220,210,.5)'); plume(g, 17, -209, -1.1 + Math.sin(t * 3) * .06, 32, '#fffdf4', '#e0d4e8'); } },
    she: { skin: ['#ffe2c6', '#f4c6a0', '#cc9070'], hair: ['#a86a42', '#6a3a28', '#3a1e1e'], brow: '#543022', iris: '#7a4c2a', lip: '#d8586a', back: 'long', hem: -10, W: 41, high: 1,
      skirt: ['#ffc2cc', '#e88aa4', '#a0507e'], bodice: ['#d0486c', '#a02850', '#641a42'], sleeve: ['#ffc2cc', '#e88aa4', '#a0507e'], puff: ['#d0486c', '#a02850'], slash: '#fffaf0', cuff: GOLD,
      deco(g, P) { shape(g, `M${P(-.18, 0)} Q${P(-.24, .5)} ${P(-.32, 1)} L${P(.32, 1)} Q${P(.24, .5)} ${P(.18, 0)}Z`, '#fff4dc', .9); [[0, .2], [-.1, .4], [.1, .4], [0, .6], [-.16, .8], [.16, .8]].forEach(([u, v]) => { const [x, y] = P(u, v); shape(g, `M${x},${y - 3.4} l2.6,3.4 l-2.6,3.4 l-2.6,-3.4Z`, GOLD, 0); }); for (const s of [-1, 1]) shape(g, `M${P(s * .18, 0)} Q${P(s * .24, .5)} ${P(s * .32, 1)}`, null, 2.2, GOLD); shape(g, `M${row(13, (i, p) => P(p * 2 - 1, .95)).join('L')}`, null, 2.8, GOLD); },
      body(g, y) { shape(g, `M-13,${-133 + y} L-10,${-122 + y} L10,${-122 + y} L13,${-133 + y} L6,${-138 + y} L-6,${-138 + y}Z`, this.skin[0], 0); shape(g, `M-14,${-133 + y} L-10.6,${-121 + y} L10.6,${-121 + y} L14,${-133 + y}`, null, 2.8, GOLD); for (let i = 0; i < 3; i++) shape(g, `M-4,${-117 + i * 4.4} L4,${-114.6 + i * 4.4} M4,${-117 + i * 4.4} L-4,${-114.6 + i * 4.4}`, null, .9, GOLD); shape(g, 'M-17,-105 Q0,-99 17,-105', null, 3, GOLD); beads(g, row(7, (i, p) => [-7.4 + p * 14.8, -132 + y + Math.sin(p * 3.14) * 5]), 1.4, '#fffdf6', .4); },
      hat(g) { shape(g, 'M-20,-184 C-19,-199 -9,-203 0,-203 C9,-203 19,-199 20,-184 Q0,-197 -20,-184Z', lg(g, -18, 0, 18, 0, '#e0a83c', '#a86a24'), 1.1); shape(g, 'M-14,-190 L-6,-202 M-6,-194 L4,-203 M4,-194 L13,-199 M14,-190 L6,-202 M6,-194 L-4,-203 M-4,-194 L-13,-199', null, .9, '#fff0b8'); beads(g, row(9, (i, p) => [-20 + p * 40, -184 - Math.sin(p * 3.14) * 6.6]), 1.8, '#fffdf6', .5); } },
  },
  nl: {
    he: { arm: { kind: 'pistol', wood: ['#b87844', '#7e4628', '#4c2820'], gold: GOLD }, skin: ['#ffdebe', '#f2bb94', '#c07e60'], hair: ['#ffd98a', '#d49a48', '#8e5c30'], brow: '#9a6a38', iris: '#3f86c0', blush: .3,
      cape: 0, scarf: 1, lw: [33, 25], legs: () => ['#4a5478', '#28304e', '#151a34'], short: 1, boot: 'klomp',
      coat: ['#3a4468', '#222a48', '#11162e'], sleeve: ['#f06a6a', '#cc3a4a', '#7e1f3c'], stripes: '#fffaf0', cuff: '#222a48', strap: 0,
      body(g, y) {
        shape(g, `M-11,${-158 + y} L11,${-158 + y} L7,-126 L-7,-126Z`, '#cc3a4a', .8); for (let i = 0; i < 4; i++) line(g, [[-7 + i * 4.6, -156 + y], [-5.4 + i * 3.6, -127]], '#fffaf0', 1.5);
        shape(g, `M-12,${-157 + y} L0,-124 L12,${-157 + y}`, null, 1.8, '#5a6690'); for (const s of [-1, 1]) beads(g, row(4, i => [s * 9, -124 + i * 10.5]), 2.4, '#e8ecf4', .7);
        for (const s of [-1, 1]) { disc(g, s * 8, -87, 5.6, 5.6, LINE); disc(g, s * 8, -87, 4.6, 4.6, '#e8ecf4'); disc(g, s * 8, -87, 2.2, 2.2, '#a8b0c4'); }
      },
      collar(g, y) { shape(g, `M-13,${-162 + y} Q0,${-154 + y} 13,${-162 + y} L14,${-153 + y} Q0,${-143 + y} -14,${-153 + y}Z`, '#e04a50', 1); shape(g, `M-1,${-149 + y} L-9,-136 L-2,-139 L2,-133 L3,${-149 + y}Z`, '#e04a50', 1); beads(g, [[-8, -153 + y], [0, -149 + y], [8, -153 + y], [-3, -141]], 1.2, '#fffaf0'); },
      top(g, q) { hairTop(g, this.hair, q); shape(g, 'M-19,-196 L-14,-187 L-9,-195 L-4,-187 L1,-195 L7,-188 L11,-195 L17,-188 L20,-200 L-16,-206Z', this.hair[0], .9); },
      hat(g) { shape(g, 'M-24,-200 C-30,-212 -22,-228 0,-228 C22,-228 30,-212 24,-200 Q0,-208 -24,-200Z', lg(g, -22, -226, 22, -202, '#4a5478', '#222a48', '#11162e'), 1.2); shape(g, 'M-23,-201 C-14,-193 14,-193 23,-201 Q0,-209 -23,-201Z', '#151a34', 1.1); shape(g, 'M-24,-203 Q0,-211 24,-203', null, 1.8, '#8a96bc'); } },
    she: { skin: ['#ffe8d2', '#f8ccac', '#d2947a'], hair: ['#ffe39c', '#e0ae56', '#a07038'], brow: '#a87a44', iris: '#3f86c0', lip: '#dc5c6c', back: 'none', braids: '#e04a50', hem: -22, W: 44, stock: '#28304e',
      skirt: ['#fffaf0', '#f0e2d8', '#c0a8b8'], bodice: ['#4a68b0', '#2a4288', '#182656'], sleeve: ['#fffdf6', '#efe6ea', '#b8a8c0'], puff: ['#fffdf6', '#efe6ea'], cuff: 0, klomp: 1,
      deco(g, P) {
        for (let i = 0; i < 9; i++) { const u = -1 + i * .25; if (i % 2 === 0) continue; shape(g, `M${P(u - .07, 0)} Q${P(u - .07, .5)} ${P(u - .07, .98)} L${P(u + .07, .98)} Q${P(u + .07, .5)} ${P(u + .07, 0)}Z`, i % 4 === 1 ? '#d8405a' : '#3a62b0', 0); }
        shape(g, `M${P(-.6, 0)} Q${P(-.52, .5)} ${P(-.5, .86)} Q${P(0, .93)} ${P(.5, .86)} Q${P(.52, .5)} ${P(.6, 0)}Z`, lg(g, -20, -90, 20, -30, '#fffdf8', '#dfd4e4'), 1); shape(g, `M${P(-.5, .74)} Q${P(0, .81)} ${P(.5, .74)}`, null, 2, '#3a62b0'); [[-.3, .62], [0, .64], [.3, .62]].forEach(([u, v]) => { const [x, y] = P(u, v); tulip(g, x, y, 1, '#e04a50'); });
      },
      body(g, y) { shape(g, `M-8,${-134 + y} L8,${-134 + y} L5,-104 L-5,-104Z`, '#fffdf6', .9); for (const k of [0, 1, 2]) tulip(g, 0, -121 + k * 8 + y * .5, .7, k % 2 ? '#3a62b0' : '#e04a50'); for (const s of [-1, 1]) shape(g, `M${s * 9},${-134 + y} L${s * 5},-103`, null, 2, '#e04a50'); shape(g, 'M-15,-95 Q0,-89 15,-95', null, 4, '#fffdf8'); beads(g, row(7, (i, p) => [-7.6 + p * 15.2, -133 + y + Math.sin(p * 3.14) * 4]), 2, '#e0404e', .5); },
      hat(g) { // kanatlı dantel başlık
        for (const s of [-1, 1]) shape(g, `M${s * 15},-184 C${s * 25},-181 ${s * 27},-172 ${s * 25},-164 Q${s * 33},-160 ${s * 40},-170 C${s * 40},-182 ${s * 28},-192 ${s * 16},-194Z`, lg(g, 0, -194, 0, -160, '#ffffff', '#d8d0e4'), 1.1);
        shape(g, 'M-24,-177 C-22,-190 -14,-206 0,-218 C14,-206 22,-190 24,-177 C16,-187 8,-190 0,-190 C-8,-190 -16,-187 -24,-177Z', lg(g, -16, -212, 18, -180, '#ffffff', '#e4dcec'), 1.2);
        for (const s of [-1, 1]) shape(g, `M${s * 4},-207 Q${s * 15},-194 ${s * 20},-184 M${s * 4},-196 q${s * 5},1 ${s * 8},5`, null, 1, 'rgba(120,130,190,.55)'); beads(g, row(9, (i, p) => [-22 + p * 44, -180.6 - Math.sin(p * 3.14) * 8]), 1.3, '#b8c4e8');
      } },
  },
  ru: {
    he: { arm: { kind: 'gun', wood: ['#9a5a38', '#6a3824', '#40201c'], gold: '#e0b04a', bayonet: 1, sling: '#5a3a2a' }, skin: ['#fddcbc', '#eab994', '#b67e64'], hair: ['#6a4a3c', '#36221e', '#1c1114'], brow: '#2c1a18', iris: '#4a6a8a', stache: 'curl', stacheCol: '#36221e',
      cape: ['#a8b0c0', '#6e768c', '#3c405c'], lw: [19, 14], legs: () => ['#3e4a78', '#222c54', '#121736'], stripe: '#d8344a', boot: ['#4a4254', '#17121f'], shaft: 1.35,
      coat: ['#fffef8', '#eceaf0', '#a8a4c0'], sleeve: ['#fffef8', '#eceaf0', '#a8a4c0'], cuff: '#c8283e', strap: 0,
      body(g, y) {
        for (const s of [-1, 1]) { shape(g, `M${s * 14},${-155 + y} C${s * 15},-130 ${s * 12},-108 ${s * 9},-86`, null, 1.4, '#c8283e'); beads(g, row(5, i => [s * (11.4 - i * .8), -146 + y + i * 12]), 1.9, GOLD, .6); }
        shape(g, `M-34,${-151 + y} C-26,-130 -14,-122 -4,-128 M-34,${-150 + y} C-28,-120 -12,-114 -4,-126`, null, 1.8, GOLD);
        for (const [x, c] of [[17, '#3a62b0'], [23, '#c8283e']]) { box(g, x - 2, -137 + y, 4.4, 6, .6, c); disc(g, x, -128 + y, 3.2, 3.2, LINE); disc(g, x, -128 + y, 2.5, 2.5, GOLD); }
        box(g, -28, -93, 56, 7.6, 2, LINE); box(g, -27, -92, 54, 5.6, 1.4, '#e0b04a'); box(g, -5, -94, 10, 9.6, 2, '#fff0b8'); disc(g, 0, -89.2, 2, 2, '#c8283e');
      },
      over(g, y) {
        for (const s of [-1, 1]) { shape(g, `M${s * 21},${-157 + y} L${s * 39},${-151 + y} Q${s * 44},${-147 + y} ${s * 41},${-143 + y} L${s * 20},${-151 + y}Z`, lg(g, 0, -157, 0, -143, '#ffe79a', '#d09a30'), 1.1); for (let i = 0; i < 6; i++) line(g, [[s * (31 + i * 2), -146.6 + y + i * .6], [s * (32 + i * 2.1), -139 + y + i * .6]], '#d8a43c', 1.5); }
      },
      collar(g, y) { shape(g, `M-12,${-166 + y} Q0,${-160 + y} 12,${-166 + y} L13,${-152 + y} Q0,${-146 + y} -13,${-152 + y}Z`, lg(g, -12, 0, 12, 0, '#e04a5a', '#a81c36'), 1.1); shape(g, `M-12,${-164 + y} Q0,${-158 + y} 12,${-164 + y} M0,${-160 + y} L0,${-149 + y}`, null, 1.4, GOLD); },
      top(g, q) { hairTop(g, this.hair, q); },
      hat(g) { shape(g, 'M-23,-203 L-29,-217 C-22,-231 22,-231 29,-217 L23,-203Z', lg(g, -26, -228, 26, -206, '#fffef8', '#e8e6ee', '#aaa6c0'), 1.2); shape(g, 'M-23.4,-209 Q0,-216 23.4,-209 L23,-200 Q0,-208 -23,-200Z', '#c8283e', 1.1); shape(g, 'M-19,-201.6 Q0,-208 19,-201.6 Q14,-194.6 0,-194.6 Q-14,-194.6 -19,-201.6Z', '#1b1626', 1.1); disc(g, 0, -210, 3.6, 3.6, LINE); disc(g, 0, -210, 2.8, 2.8, GOLD); } },
    she: { skin: ['#ffe4cc', '#f4c8a8', '#ca8e76'], hair: ['#5e4044', '#2c191e', '#150c11'], brow: '#2a181c', iris: '#5a4a50', lip: '#cc3c54', back: 'none', curls: 1, updo: 1, hem: -9, W: 45,
      skirt: ['#8a4a86', '#54265e', '#2a1238'], bodice: ['#8a4a86', '#54265e', '#2e143c'], sleeve: ['#8a4a86', '#54265e', '#2e143c'], fur: ['#8a6a5e', '#4e3434', '#2a1a20'], cuff: 'fur',
      deco(g, P) { for (const s of [-1, 1]) shape(g, `M${P(s * .1, 0)} C${P(s * .5, .25)} ${P(s * .8, .4)} ${P(s * .96, .5)}`, null, 3, '#2a1238'); shape(g, `M${P(-.5, .08)} Q${P(0, .5)} ${P(.5, .08)} M${P(-.7, .16)} Q${P(0, .78)} ${P(.7, .16)}`, null, 1.8, 'rgba(230,180,230,.4)'); furBand(g, row(17, (i, p) => P(p * 2 - 1, .93)), 5, this.fur); },
      body(g, y) { beads(g, row(4, i => [0, -112 + i * 6]), 1.5, '#e8c8f0', .5); furBand(g, [[-17, -133 + y], [-12, -126 + y], [-6, -119 + y], [0, -116 + y], [6, -119 + y], [12, -126 + y], [17, -133 + y]], 4.6, this.fur); },
      neck(g, y) { line(g, [[-7, -136 + y], [0, -133 + y], [7, -136 + y]], '#fffdf6', 2.4); },
      hat(g) { shape(g, 'M-22,-182 C-26,-204 -14,-211 0,-211 C14,-211 26,-204 22,-182 Q0,-194 -22,-182Z', lg(g, -20, -208, 20, -186, ...this.fur), 1.2); furBand(g, row(9, (i, p) => [-21 + p * 42, -185 - Math.sin(p * 3.14) * 6.4]), 5, this.fur); beads(g, [[13, -195]], 3, '#e8c8f0', .8); } },
  },
};
function furBand(g, pts, r, c) { const all = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 3; k++) all.push([mix(pts[i][0], pts[i + 1][0], k / 3), mix(pts[i][1], pts[i + 1][1], k / 3)]); all.push(pts[pts.length - 1]); all.forEach(([x, y], i) => disc(g, x, y + (i % 2 ? .8 : -.8), r + 1, r + 1, LINE)); all.forEach(([x, y], i) => { disc(g, x, y + (i % 2 ? .8 : -.8), r, r, c[1]); disc(g, x - r * .25, y - r * .35, r * .5, r * .45, c[0]); }); }
function ruff(g, x, y, w, h) { // kolalı kırma yaka
  const n = 11; for (let i = 0; i < n; i++) { const p = i / (n - 1) * 2 - 1, X = x + p * w, Y = y + (1 - p * p) * 4 - 1; disc(g, X, Y, 4.2, h, LINE); } for (let i = 0; i < n; i++) { const p = i / (n - 1) * 2 - 1, X = x + p * w, Y = y + (1 - p * p) * 4 - 1; disc(g, X, Y, 3.4, h - .9, i % 2 ? '#fffdf8' : '#e4dcec'); disc(g, X, Y + 1.6, 1.1, h * .45, 'rgba(120,104,150,.4)'); }
}
function rose(g, x, y, r, c, c2) { disc(g, x, y, r + .9, r + .9, LINE); disc(g, x, y, r, r, c); shape(g, `M${x - r * .6},${y} a${r * .6},${r * .6} 0 1 1 ${r * .9},${r * .5} a${r * .4},${r * .4} 0 1 1 ${-r * .5},${-r * .7}`, null, 1.1, c2); }
function tulip(g, x, y, s, c) { line(g, [[x, y], [x, y + 6 * s]], '#3a8a5a', 1.2 * s); shape(g, `M${x - 3 * s},${y - 4 * s} l1.6,${2 * s} L${x},${y - 5 * s} l${1.4 * s},${3 * s} l${1.6 * s},${-2 * s} q0,${5.4 * s} ${-3 * s},${5.4 * s} q${-3 * s},0 ${-3 * s},${-5.4 * s}Z`, c, 0); }

const HE = () => COUPLES[duo].he, SHE = () => COUPLES[duo].she;

/* Oyun tahtasındaki küçük kahraman: 1x1 kutuda. mid gövdenin ortası, hat başlığı; back: arkası dönük */
const MINI = {
  tr: { coat: '#b3243f', mid: '#fff3dc', belt: '#e8b23c', hat(g) { poly(g, [[.33, .08], [.35, -.16], [.65, -.16], [.67, .08]], '#c42c44'); line(g, [[.62, -.16], [.76, -.12], [.77, .02]], '#23121f', .025); line(g, [[.29, .12], [.5, .07], [.71, .12]], '#eadcc0', .13); line(g, [[.28, .13], [.5, .06], [.72, .1]], '#c8344a', .025); } },
  en: { mid: '#8a5238', long: 1 },
  de: { mid: '#f2c14e', thin: 1, belt: '#7a4630', long: 1, hat(g) { line(g, [[.27, .15], [.5, .11], [.73, .15]], '#f2c14e', .045); disc(g, .5, .11, .03, .03, '#c8344a'); } },
  fr: { mid: '#8a2c44', thin: 1, robe: 1, long: 1, belt: '#c8b48e', hat(g) { poly(g, [[.25, .16], [.28, -.02], [.4, -.1], [.6, -.1], [.72, -.02], [.75, .16], [.5, .1]], '#43345a'); line(g, [[.26, .15], [.5, .1], [.74, .15]], '#8a2c44', .03); } },
  es: { mid: '#e8b84c', thin: 1, belt: '#7a3a28', neck: '#fffaf0', hat(g) { poly(g, [[.32, .08], [.35, -.14], [.65, -.14], [.68, .08]], '#2e2737'); line(g, [[.16, .1], [.5, .06], [.84, .1]], '#2e2737', .08); line(g, [[.34, .04], [.66, .04]], '#c8283e', .04); line(g, [[.66, .02], [.6, -.14], [.42, -.22]], '#f0505a', .06); } },
  pt: { mid: '#fffaf0', cross: 1, belt: '#8a4a2c', neck: '#fffdf8', long: 1, hat(g) { poly(g, [[.28, .12], [.25, -.07], [.38, .02], [.5, -.11], [.62, .02], [.75, -.07], [.72, .12]], '#f2c14e'); disc(g, .5, .05, .03, .03, '#c81e34'); } },
  it: { mid: '#fffaf0', belt: '#f2c14e', long: 1, hat(g) { poly(g, [[.23, .12], [.22, -.02], [.38, -.11], [.62, -.11], [.8, -.02], [.76, .12], [.5, .07]], '#c8303f'); line(g, [[.26, .11], [.5, .07], [.75, .11]], '#f2c14e', .03); line(g, [[.72, .06], [.8, -.18]], '#fffdf4', .06); } },
  nl: { mid: '#cc3a4a', neck: '#e04a50', buttons: 1, hat(g) { poly(g, [[.25, .13], [.24, 0], [.38, -.09], [.62, -.09], [.76, 0], [.75, .13]], '#2c3552'); line(g, [[.28, .14], [.5, .17], [.72, .14]], '#151a34', .05); } },
  ru: { mid: '#c8283e', thin: 1, belt: '#e0b04a', neck: '#c8283e', epaul: 1, hat(g) { poly(g, [[.27, .12], [.2, -.05], [.36, -.12], [.64, -.12], [.8, -.05], [.73, .12]], '#f2f0f6'); line(g, [[.29, .07], [.71, .07]], '#c8283e', .06); line(g, [[.32, .14], [.5, .16], [.68, .14]], '#1b1626', .05); } },
};
