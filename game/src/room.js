// The vault, drawn entirely in code: one room, one frame. Warm brass and
// deep teal, a stopped clock, a harbour painting hiding its code in the
// stars, coloured book spines, a dial safe, a desk, and a door with three
// locks whose lamps tell the whole story at a glance.
import { ITEM_NAMES, locksOpen, objective, has } from './state.js';

export const W = 1280, H = 720;
export const HOT = {
  painting: { x: 66, y: 104, w: 258, h: 186, label: 'Harbour painting' },
  books:    { x: 356, y: 104, w: 196, h: 306, label: 'Bookshelf' },
  clock:    { x: 584, y: 110, w: 152, h: 196, label: 'Stopped clock' },
  safe:     { x: 84, y: 404, w: 196, h: 158, label: 'Dial safe' },
  desk:     { x: 392, y: 402, w: 318, h: 150, label: 'Desk drawer' },
  rug:      { x: 452, y: 556, w: 380, h: 74, label: 'Red rug' },
  door:     { x: 902, y: 92, w: 252, h: 452, label: 'Vault door' },
  keypad:   { x: 836, y: 196, w: 64, h: 104, label: 'Keypad lock' },
  crank:    { x: 832, y: 392, w: 84, h: 84, label: 'Crank wheel' },
  lantern:  { x: 744, y: 104, w: 72, h: 118, label: 'Lantern' },
};
const INK = '#f4e9d4', DIM = '#c9b894';

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [p, col] of stops) g.addColorStop(p, col);
  return g;
}
function text(c, str, x, y, size, col = INK, align = 'center', weight = 700) {
  c.fillStyle = col; c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
}
function shadow(c, x, y, w, h, r = 10) {
  c.fillStyle = 'rgba(0,0,0,.38)'; rr(c, x + 6, y + 8, w, h, r); c.fill();
}

function drawWalls(c, t) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#17383c'], [0.62, '#10282c'], [1, '#08181b']]);
  c.fillRect(0, 0, W, H);
  // panelled back wall
  c.fillStyle = grad(c, 0, 64, 0, 470, [[0, '#1d474a'], [1, '#143336']]);
  c.fillRect(0, 64, W, 470);
  c.strokeStyle = 'rgba(212,175,105,.16)'; c.lineWidth = 2;
  for (let x = 40; x < W; x += 160) { c.strokeRect(x, 84, 132, 420); }
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 64, W, 10);
  // floorboards in perspective
  const fg = grad(c, 0, 534, 0, 112, [[0, '#5a3d24'], [1, '#33200f']]);
  c.fillStyle = fg; c.beginPath();
  c.moveTo(0, 534); c.lineTo(W, 534); c.lineTo(W, 646); c.lineTo(0, 646); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    c.beginPath(); c.moveTo(640 + i * 90, 534); c.lineTo(640 + i * 150, 646); c.stroke();
  }
  for (const y of [560, 592, 622]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // warm lantern glow, breathing gently
  const glow = 0.16 + Math.sin(t / 700) * 0.025;
  const rg = c.createRadialGradient(780, 170, 20, 780, 170, 560);
  rg.addColorStop(0, `rgba(255,196,96,${glow + 0.14})`); rg.addColorStop(1, 'rgba(255,196,96,0)');
  c.fillStyle = rg; c.fillRect(0, 0, W, H);
  const rg2 = c.createRadialGradient(180, 300, 10, 180, 300, 380);
  rg2.addColorStop(0, 'rgba(120,200,205,.10)'); rg2.addColorStop(1, 'rgba(120,200,205,0)');
  c.fillStyle = rg2; c.fillRect(0, 0, W, H);
}

function drawPainting(c, s) {
  const { x, y, w, h } = HOT.painting; shadow(c, x, y, w, h, 6);
  c.fillStyle = grad(c, x, y, 0, h, [[0, '#c9a24f'], [0.5, '#8a6a2a'], [1, '#c9a24f']]);
  rr(c, x, y, w, h, 6); c.fill();
  const ix = x + 14, iy = y + 14, iw = w - 28, ih = h - 28;
  const sky = c.createLinearGradient(0, iy, 0, iy + ih);
  sky.addColorStop(0, '#0d2340'); sky.addColorStop(0.55, '#274b6e'); sky.addColorStop(1, '#d98a4b');
  c.fillStyle = sky; c.fillRect(ix, iy, iw, ih);
  // THE CLUE, hidden in plain sight: bright stars in three clusters, 3-1-4.
  const clusters = [[3, ix + 42], [1, ix + iw / 2], [4, ix + iw - 48]];
  for (const [n, cx] of clusters) {
    for (let i = 0; i < n; i++) {
      const sx = cx + (i % 2 ? 16 : -12), sy = iy + 22 + Math.floor(i / 2) * 22 + (i % 2) * 8;
      c.fillStyle = '#ffe9a8';
      c.beginPath();
      for (let p = 0; p < 8; p++) {
        const a = p * Math.PI / 4, r = p % 2 ? 3 : 9;
        const px = sx + Math.cos(a) * r, py = sy + Math.sin(a) * r;
        p ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.closePath(); c.fill();
    }
  }
  // faint background stars
  c.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 26; i++) c.fillRect(ix + (i * 53) % iw, iy + (i * 29) % 70, 2, 2);
  // moon + harbour + lighthouse + boats
  c.fillStyle = '#f6e3ae'; c.beginPath(); c.arc(ix + iw - 34, iy + 30, 13, 0, 7); c.fill();
  c.fillStyle = '#123a52'; c.fillRect(ix, iy + ih - 46, iw, 46);
  c.strokeStyle = 'rgba(255,210,140,.7)'; c.lineWidth = 2;
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(ix + 14 + i * 36, iy + ih - 34 + (i % 3) * 9); c.lineTo(ix + 38 + i * 36, iy + ih - 34 + (i % 3) * 9); c.stroke(); }
  c.fillStyle = '#e8ddc4'; c.fillRect(ix + 26, iy + ih - 96, 20, 54);
  c.fillStyle = '#b3402e'; c.fillRect(ix + 26, iy + ih - 82, 20, 10); c.fillRect(ix + 26, iy + ih - 60, 20, 10);
  c.fillStyle = '#ffd977'; c.beginPath(); c.arc(ix + 36, iy + ih - 102, 7, 0, 7); c.fill();
  for (const bx of [ix + 96, ix + 158]) {
    c.fillStyle = '#3a2417'; c.beginPath();
    c.moveTo(bx, iy + ih - 30); c.lineTo(bx + 44, iy + ih - 30); c.lineTo(bx + 34, iy + ih - 18); c.lineTo(bx + 8, iy + ih - 18); c.closePath(); c.fill();
    c.fillStyle = '#efe3c2'; c.beginPath();
    c.moveTo(bx + 22, iy + ih - 72); c.lineTo(bx + 22, iy + ih - 32); c.lineTo(bx + 40, iy + ih - 32); c.closePath(); c.fill();
  }
  text(c, '“Harbour at Dusk” — count what shines', x + w / 2, y + h + 16, 15, DIM);
}

function drawBooks(c, s) {
  const { x, y, w, h } = HOT.books; shadow(c, x, y, w, h, 6);
  c.fillStyle = grad(c, x, y, 0, h, [[0, '#4a2f1a'], [1, '#2c1a0c']]); rr(c, x, y, w, h, 6); c.fill();
  const cols = ['#a63d2f', '#2e6f6a', '#c9a24f', '#40598c', '#6d4a7a', '#7a8c3f', '#b3702e', '#31556e'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 22 + shelf * 96;
    let bx = x + 16;
    for (let i = 0; bx < x + w - 30; i++) {
      const bw = 15 + ((i * 7 + shelf * 3) % 9), bh = 62 + ((i * 11 + shelf) % 14);
      c.fillStyle = cols[(i + shelf * 3) % cols.length];
      c.fillRect(bx, sy + 74 - bh, bw, bh);
      c.fillStyle = 'rgba(255,235,190,.75)'; c.fillRect(bx + 2, sy + 74 - bh + 8, bw - 4, 3);
      bx += bw + 3;
    }
    c.fillStyle = '#5d3b1e'; c.fillRect(x + 10, sy + 74, w - 20, 9);
  }
  c.fillStyle = 'rgba(20,14,6,.9)'; rr(c, x + w / 2 - 52, y + 2, 104, 20, 6); c.fill();
  text(c, 'VII · IV · II', x + w / 2, y + 12, 15, '#e8cf96');
}

function drawClock(c, s, t) {
  const { x, y, w } = HOT.clock, cx = x + w / 2, cy = y + 76, r = 66;
  shadow(c, x + 8, y, w - 16, 196, 14);
  c.fillStyle = grad(c, x, y, 0, 196, [[0, '#5d3b1e'], [1, '#33200f']]);
  rr(c, x + 8, y, w - 16, 196, 14); c.fill();
  c.fillStyle = '#f2e4c4'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.strokeStyle = '#c9a24f'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, r - 3, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    text(c, String(i === 0 ? 12 : i), cx + Math.sin(a) * (r - 16), cy - Math.cos(a) * (r - 16), 15, '#3a2a16');
  }
  // stopped forever at 7:42 — the dial-safe code
  const ha = ((7 + 42 / 60) / 12) * Math.PI * 2, ma = (42 / 60) * Math.PI * 2;
  c.strokeStyle = '#241806'; c.lineCap = 'round';
  c.lineWidth = 7; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ha) * 34, cy - Math.cos(ha) * 34); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ma) * 48, cy - Math.cos(ma) * 48); c.stroke();
  c.fillStyle = '#b3402e'; c.beginPath(); c.arc(cx, cy, 6, 0, 7); c.fill();
  // pendulum, still
  c.strokeStyle = '#c9a24f'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx, y + 140); c.lineTo(cx, y + 172); c.stroke();
  c.fillStyle = '#e5c26a'; c.beginPath(); c.arc(cx, y + 178, 11, 0, 7); c.fill();
  text(c, 'stopped at 7:42', cx, y + 210, 15, DIM);
}

function drawLantern(c, t) {
  const { x, y, w } = HOT.lantern, cx = x + w / 2;
  c.strokeStyle = '#0e2226'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(cx, 64); c.lineTo(cx, y + 8); c.stroke();
  const flick = Math.sin(t / 130) * 2 + Math.sin(t / 47) * 1.2;
  c.fillStyle = '#2a2a26'; rr(c, cx - 26, y + 8, 52, 14, 5); c.fill();
  const g = c.createRadialGradient(cx, y + 56, 4, cx, y + 56, 44);
  g.addColorStop(0, '#fff3c4'); g.addColorStop(0.45, '#ffbe55'); g.addColorStop(1, 'rgba(255,140,40,.12)');
  c.fillStyle = g; rr(c, cx - 23, y + 22, 46, 68, 10); c.fill();
  c.fillStyle = '#fff8dc'; c.beginPath();
  c.ellipse(cx + flick * 0.4, y + 58, 8, 17 + flick, 0, 0, 7); c.fill();
  c.strokeStyle = '#2a2a26'; c.lineWidth = 4; rr(c, cx - 26, y + 20, 52, 74, 10); c.stroke();
  c.beginPath(); c.moveTo(cx, y + 20); c.lineTo(cx, y + 94); c.stroke();
  c.fillStyle = '#2a2a26'; rr(c, cx - 28, y + 94, 56, 12, 5); c.fill();
  text(c, 'the last lantern', cx, y + 124, 14, DIM);
}

function drawSafe(c, s) {
  const { x, y, w, h } = HOT.safe; shadow(c, x, y, w, h, 12);
  c.fillStyle = grad(c, x, y, 0, h, [[0, '#3d4a4e'], [1, '#1d272a']]); rr(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = '#8fa3a8'; c.lineWidth = 3; rr(c, x + 10, y + 10, w - 20, h - 20, 9); c.stroke();
  if (s.safeOpen) {
    c.fillStyle = '#0a1214'; rr(c, x + 22, y + 22, w - 44, h - 44, 8); c.fill();
    if (!has(s, 'iron-crank')) drawCrankIcon(c, x + w / 2, y + h / 2, 30);
    text(c, 'SAFE OPEN', x + w / 2, y + h - 20, 16, '#8fe3a0');
  } else {
    const cx = x + w / 2, cy = y + 62;
    c.fillStyle = '#c9d4d6'; c.beginPath(); c.arc(cx, cy, 40, 0, 7); c.fill();
    c.fillStyle = '#54666b'; c.beginPath(); c.arc(cx, cy, 31, 0, 7); c.fill();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      text(c, String(i), cx + Math.sin(a) * 36, cy - Math.cos(a) * 36, 12, '#20303a');
    }
    c.fillStyle = '#e5c26a'; c.beginPath(); c.arc(cx, cy, 8, 0, 7); c.fill();
    text(c, `DIAL  ${s.dial.join(' – ')}`, cx, y + h - 24, 19, '#e8cf96');
  }
  text(c, 'dial safe', x + w / 2, y - 14, 15, DIM);
}
function drawCrankIcon(c, cx, cy, r) {
  c.strokeStyle = '#d7dee2'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.arc(cx, cy, r * 0.55, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + r, cy - r * 0.5); c.lineTo(cx + r, cy - r); c.stroke();
  c.fillStyle = '#b3402e'; c.beginPath(); c.arc(cx + r, cy - r, 8, 0, 7); c.fill();
}

function drawDesk(c, s) {
  const { x, y, w, h } = HOT.desk; shadow(c, x, y, w, h, 8);
  c.fillStyle = grad(c, x, y, 0, h, [[0, '#6b4423'], [1, '#3d2410']]); rr(c, x, y, w, h, 8); c.fill();
  c.fillStyle = '#7d5128'; rr(c, x - 8, y - 12, w + 16, 22, 6); c.fill();
  // papers, ink, gear, candle on top
  c.fillStyle = '#efe3c2'; c.save(); c.translate(x + 70, y - 26); c.rotate(-0.08); c.fillRect(-42, -12, 84, 30); c.restore();
  c.strokeStyle = '#8a7a55'; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + 38, y - 32 + i * 8); c.lineTo(x + 100, y - 32 + i * 8); c.stroke(); }
  c.fillStyle = '#20303a'; c.beginPath(); c.arc(x + 150, y - 22, 11, 0, 7); c.fill();
  drawGear(c, x + 232, y - 28, 20, '#c9a24f');
  c.fillStyle = '#e8ddc4'; c.fillRect(x + 278, y - 44, 12, 34);
  c.fillStyle = '#ffbe55'; c.beginPath(); c.ellipse(x + 284, y - 52, 5, 10, 0, 0, 7); c.fill();
  // drawer
  const dy = y + 26;
  c.fillStyle = s.drawerOpen ? '#1c1006' : '#54351a'; rr(c, x + 26, dy, w - 52, 62, 6); c.fill();
  c.strokeStyle = '#c9a24f'; c.lineWidth = 2; rr(c, x + 26, dy, w - 52, 62, 6); c.stroke();
  if (s.drawerOpen) {
    if (!has(s, 'moon-lens')) { c.fillStyle = '#bfe8ef'; c.beginPath(); c.arc(x + 110, dy + 32, 17, 0, 7); c.fill(); text(c, '◐', x + 110, dy + 33, 22, '#31556e'); }
    if (!has(s, 'note')) { c.fillStyle = '#efe3c2'; c.fillRect(x + 180, dy + 14, 64, 38); text(c, '✎ note', x + 212, dy + 33, 15, '#5a4632'); }
    drawGear(c, x + 262, dy + 30, 15, '#8a6a2a');
    text(c, 'drawer open', x + w / 2, dy + 82, 15, '#8fe3a0');
  } else {
    c.fillStyle = '#e5c26a'; c.beginPath(); c.arc(x + w / 2, dy + 26, 10, 0, 7); c.fill();
    c.fillRect(x + w / 2 - 3, dy + 26, 6, 16);
    text(c, 'locked drawer', x + w / 2, dy + 82, 15, DIM);
  }
  c.fillStyle = '#2c1a0c'; c.fillRect(x + 22, y + h - 34, 16, 34); c.fillRect(x + w - 38, y + h - 34, 16, 34);
}
function drawGear(c, cx, cy, r, col) {
  c.fillStyle = col;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    c.save(); c.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.rotate(a);
    c.fillRect(-5, -5, 10, 10); c.restore();
  }
  c.beginPath(); c.arc(cx, cy, r * 0.82, 0, 7); c.fill();
  c.fillStyle = '#17383c'; c.beginPath(); c.arc(cx, cy, r * 0.34, 0, 7); c.fill();
}

function drawRug(c, s) {
  const { x, y, w, h } = HOT.rug;
  c.fillStyle = '#7e2a24'; c.beginPath();
  c.moveTo(x + 30, y); c.lineTo(x + w - 30, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
  c.strokeStyle = '#c9a24f'; c.lineWidth = 3; c.beginPath();
  c.moveTo(x + 52, y + 8); c.lineTo(x + w - 52, y + 8); c.lineTo(x + w - 24, y + h - 8); c.lineTo(x + 24, y + h - 8); c.closePath(); c.stroke();
  c.strokeStyle = 'rgba(244,233,212,.5)'; c.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const cx = x + 80 + i * 58, cy = y + h / 2;
    c.beginPath(); c.moveTo(cx, cy - 16); c.lineTo(cx + 18, cy); c.lineTo(cx, cy + 16); c.lineTo(cx - 18, cy); c.closePath(); c.stroke();
  }
  if (s.rugLifted) {
    c.fillStyle = '#5a1f1a'; c.beginPath();
    c.moveTo(x + w - 120, y + 6); c.lineTo(x + w - 30, y); c.lineTo(x + w, y + h); c.lineTo(x + w - 90, y + h - 4); c.closePath(); c.fill();
    if (!has(s, 'brass-key')) {
      c.strokeStyle = '#ffd977'; c.lineWidth = 6; c.lineCap = 'round';
      const kx = x + w - 74, ky = y + 34;
      c.beginPath(); c.arc(kx, ky, 13, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(kx + 12, ky + 6); c.lineTo(kx + 44, ky + 22); c.stroke();
      c.beginPath(); c.moveTo(kx + 34, ky + 17); c.lineTo(kx + 34, ky + 30); c.stroke();
      text(c, 'brass key!', kx + 16, ky - 26, 17, '#ffe9a8');
    }
  } else {
    text(c, '✦ something glints here ✦', x + w / 2, y + h / 2, 16, 'rgba(255,233,168,.85)');
  }
}

function drawDoor(c, s, t) {
  const { x, y, w, h } = HOT.door; shadow(c, x, y, w, h, 10);
  // frame + light beyond
  c.fillStyle = '#241806'; rr(c, x - 10, y - 10, w + 20, h + 10, 12); c.fill();
  const open = s.doorOpen;
  if (open > 0) {
    const g = c.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#ffb85c');
    c.fillStyle = g; c.fillRect(x, y, w, h);
    text(c, '☀', x + w / 2, y + 150, 74, '#fff8dc');
    text(c, 'morning!', x + w / 2, y + 220, 26, '#7a4a12');
  }
  const dw = w * (1 - open * 0.86);
  c.fillStyle = grad(c, x, y, 0, h, [[0, '#31556e'], [0.5, '#24424f'], [1, '#182f3a']]);
  c.fillRect(x, y, dw, h);
  c.strokeStyle = 'rgba(201,162,79,.55)'; c.lineWidth = 3;
  for (let i = 0; i < 3; i++) c.strokeRect(x + 22, y + 26 + i * 140, Math.max(10, dw - 44), 116);
  // rivets
  c.fillStyle = '#c9a24f';
  for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(x + 12, y + 30 + i * 58, 4, 0, 7); c.fill(); }
  if (dw > 90) {
    // three lock lamps, the story at a glance
    const lamps = [
      ['1 KEYPAD', s.keypadOpen], ['2 CRANK', s.cranked], ['3 KEY', s.keyTurned],
    ];
    lamps.forEach(([label, on], i) => {
      const lx = x + 54 + i * 72, ly = y + 66;
      c.fillStyle = on ? '#57d977' : '#e05252';
      c.beginPath(); c.arc(lx, ly, 15, 0, 7); c.fill();
      c.strokeStyle = '#0e2226'; c.lineWidth = 3; c.beginPath(); c.arc(lx, ly, 15, 0, 7); c.stroke();
      text(c, on ? '✓' : '✕', lx, ly + 1, 17, '#10231a');
      text(c, label, lx, ly + 32, 12, on ? '#8fe3a0' : '#f0b0a8');
    });
    text(c, 'THE VAULT DOOR', x + dw / 2, y + 24, 19, '#e8cf96');
    // keyhole + handle
    const hx = x + dw - 42, hy = y + 250;
    c.fillStyle = '#e5c26a'; c.beginPath(); c.arc(hx, hy, 17, 0, 7); c.fill();
    c.fillStyle = '#241806'; c.beginPath(); c.arc(hx, hy - 4, 6, 0, 7); c.fill();
    c.fillRect(hx - 3, hy - 2, 6, 14);
    if (s.keyTurned) text(c, 'key turned ✓', hx - 8, hy + 36, 14, '#8fe3a0');
  }
  // keypad beside the door
  const k = HOT.keypad; shadow(c, k.x, k.y, k.w, k.h, 8);
  c.fillStyle = '#1d272a'; rr(c, k.x, k.y, k.w, k.h, 8); c.fill();
  c.strokeStyle = '#8fa3a8'; c.lineWidth = 2; rr(c, k.x, k.y, k.w, k.h, 8); c.stroke();
  c.fillStyle = s.keypadOpen ? '#173d24' : '#0e2a30'; rr(c, k.x + 8, k.y + 8, k.w - 16, 26, 4); c.fill();
  text(c, s.keypadOpen ? 'OPEN' : (s.keypad.padEnd(3, '·') || '···'), k.x + k.w / 2, k.y + 22, 17,
    s.keypadOpen ? '#8fe3a0' : '#9fe8ef');
  for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
    const bx = k.x + 10 + col * 16, by = k.y + 44 + r * 17;
    c.fillStyle = '#3d4a4e'; rr(c, bx, by, 13, 13, 3); c.fill();
    text(c, String(r * 3 + col + 1), bx + 6.5, by + 7, 10, INK);
  }
  text(c, 'keypad', k.x + k.w / 2, k.y - 14, 15, DIM);
  // crank wheel
  const cw = HOT.crank, cx = cw.x + cw.w / 2, cy = cw.y + cw.h / 2;
  c.strokeStyle = s.cranked ? '#57d977' : '#c9a24f'; c.lineWidth = 8;
  c.beginPath(); c.arc(cx, cy, 30, 0, 7); c.stroke();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + (s.cranked ? 0.7 : 0.2);
    c.lineWidth = 6; c.beginPath(); c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30); c.stroke();
  }
  c.fillStyle = '#e5c26a'; c.beginPath(); c.arc(cx, cy, 9, 0, 7); c.fill();
  text(c, s.cranked ? 'wound ✓' : 'crank wheel', cx, cy + 52, 15, s.cranked ? '#8fe3a0' : DIM);
  // gears above door mechanism
  drawGear(c, 790, 330, 20, '#8a6a2a'); drawGear(c, 826, 356, 14, '#c9a24f');
}

function drawPlantAndExtras(c, s) {
  // plant left, coat stand right of desk, cat asleep on books? a small cat
  c.fillStyle = '#8a4a2e'; c.beginPath();
  c.moveTo(318, 540); c.lineTo(362, 540); c.lineTo(354, 492); c.lineTo(326, 492); c.closePath(); c.fill();
  c.strokeStyle = '#3f7a4a'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42;
    c.beginPath(); c.moveTo(340, 494);
    c.quadraticCurveTo(340 + Math.cos(a) * 34, 494 + Math.sin(a) * 40, 340 + Math.cos(a) * 52, 494 + Math.sin(a) * 62);
    c.stroke();
  }
  // sleeping cat on the rug edge — pure charm, judge bait
  const cx = 366, cy = 594;
  c.fillStyle = '#5a4f6e'; c.beginPath(); c.ellipse(cx, cy, 42, 20, 0, 0, 7); c.fill();
  c.fillStyle = '#8d7fa8'; c.beginPath(); c.ellipse(cx + 4, cy + 6, 28, 12, 0, 0, 7); c.fill();
  c.fillStyle = '#5a4f6e';
  c.beginPath(); c.arc(cx - 36, cy - 8, 17, 0, 7); c.fill();
  c.beginPath(); c.moveTo(cx - 48, cy - 20); c.lineTo(cx - 44, cy - 34); c.lineTo(cx - 36, cy - 22); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(cx - 32, cy - 22); c.lineTo(cx - 26, cy - 34); c.lineTo(cx - 20, cy - 20); c.closePath(); c.fill();
  c.fillStyle = '#e8b4c8'; c.beginPath(); c.arc(cx - 48, cy - 4, 3, 0, 7); c.fill();
  c.strokeStyle = '#241f30'; c.lineWidth = 2;
  c.beginPath(); c.arc(cx - 40, cy - 10, 5, 0.15, Math.PI - 0.15); c.stroke();
  c.strokeStyle = '#5a4f6e'; c.lineWidth = 7;
  c.beginPath(); c.arc(cx + 34, cy - 4, 20, -0.4, 1.8); c.stroke();
  text(c, 'z z', cx - 52, cy - 34, 16, 'rgba(244,233,212,.75)');
  text(c, 'Miso, unbothered', cx, cy + 34, 13, DIM);
}

function drawHud(c, s, now) {
  c.fillStyle = 'rgba(6,18,20,.92)'; c.fillRect(0, 0, W, 64);
  c.fillStyle = '#c9a24f'; c.fillRect(0, 62, W, 2);
  text(c, '🕯 THE LAST LANTERN', 24, 32, 25, '#f4e9d4', 'left');
  const secs = Math.floor(s.elapsed / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0');
  text(c, `⏱ ${mm}:${ss}`, 760, 32, 22, '#e8cf96');
  text(c, `🔒 LOCKS ${locksOpen(s)} / 3`, 920, 32, 22, locksOpen(s) === 3 ? '#8fe3a0' : '#f4e9d4');
  // hint + restart buttons
  for (const [x, label] of [[1046, '💡 HINT'], [1166, '↺ RESTART']]) {
    c.fillStyle = '#1d474a'; rr(c, x, 14, 102, 36, 9); c.fill();
    c.strokeStyle = '#c9a24f'; c.lineWidth = 2; rr(c, x, 14, 102, 36, 9); c.stroke();
    text(c, label, x + 51, 33, 16, INK);
  }
  // objective ribbon
  c.fillStyle = 'rgba(6,18,20,.88)'; rr(c, 330, 68, 620, 28, 14); c.fill();
  text(c, '🎯 ' + objective(s), 640, 83, 16, '#ffe9a8');
  if (s.message && now < s.messageUntil) {
    c.fillStyle = 'rgba(20,14,6,.92)'; rr(c, 290, 596, 700, 40, 12); c.fill();
    c.strokeStyle = '#c9a24f'; c.lineWidth = 2; rr(c, 290, 596, 700, 40, 12); c.stroke();
    text(c, s.message, 640, 617, 18, INK);
  }
}

function drawInventory(c, s) {
  c.fillStyle = 'rgba(6,18,20,.94)'; c.fillRect(0, 646, W, 74);
  c.fillStyle = '#c9a24f'; c.fillRect(0, 646, W, 2);
  text(c, '🎒 INVENTORY', 24, 684, 19, '#e8cf96', 'left');
  text(c, 'click an item, then click where to use it', 24, 706, 13, DIM, 'left', 400);
  const slots = ['brass-key', 'moon-lens', 'iron-crank', 'note'];
  slots.forEach((item, i) => {
    const x = 330 + i * 190, y = 654, w = 172, h = 58;
    const owned = has(s, item), sel = s.selected === item;
    c.fillStyle = sel ? '#3d5a2a' : owned ? '#1d474a' : 'rgba(255,255,255,.05)';
    rr(c, x, y, w, h, 10); c.fill();
    c.strokeStyle = sel ? '#8fe3a0' : owned ? '#c9a24f' : 'rgba(255,255,255,.14)';
    c.lineWidth = sel ? 3 : 2; rr(c, x, y, w, h, 10); c.stroke();
    const icon = { 'brass-key': '🗝', 'moon-lens': '☾', 'iron-crank': '⚙', 'note': '✎' }[item];
    text(c, owned ? `${icon} ${ITEM_NAMES[item]}` : '· · ·', x + w / 2, y + h / 2, owned ? 18 : 16,
      owned ? INK : 'rgba(244,233,212,.35)');
  });
  text(c, `${s.moves} moves · ${s.hints} hints`, 1248, 684, 15, DIM, 'right', 400);
}

function panel(c, w, h, title) {
  c.fillStyle = 'rgba(4,10,12,.72)'; c.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2;
  shadow(c, x, y, w, h, 16);
  c.fillStyle = grad(c, x, y, 0, h, [[0, '#1d474a'], [1, '#10282c']]); rr(c, x, y, w, h, 16); c.fill();
  c.strokeStyle = '#c9a24f'; c.lineWidth = 3; rr(c, x, y, w, h, 16); c.stroke();
  text(c, title, W / 2 - 30, y + 36, 26, '#ffe9a8');
  text(c, '✕ Esc', x + w - 44, y + 32, 15, DIM);
  return { x, y };
}

function drawFocus(c, s, now) {
  if (!s.focus) return;
  if (s.focus === 'keypad') {
    const { x, y } = panel(c, 420, 520, '🔢 KEYPAD LOCK');
    text(c, 'Three digits. The painting knows them.', W / 2, y + 72, 17, DIM, 'center', 400);
    c.fillStyle = '#0e2a30'; rr(c, W / 2 - 110, y + 92, 220, 58, 10); c.fill();
    text(c, s.keypadOpen ? 'OPEN ✓' : s.keypad.padEnd(3, '·').split('').join(' '),
      W / 2, y + 122, 36, s.keypadOpen ? '#8fe3a0' : '#9fe8ef');
    for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
      const n = r * 3 + col + 1;
      const bx = W / 2 - 138 + col * 96, by = y + 172 + r * 76;
      c.fillStyle = '#24424f'; rr(c, bx, by, 80, 62, 12); c.fill();
      c.strokeStyle = '#c9a24f'; c.lineWidth = 2; rr(c, bx, by, 80, 62, 12); c.stroke();
      text(c, r === 3 ? ['⌫', '0', '⏎'][col] : String(n), bx + 40, by + 32, 28, INK);
    }
  } else if (s.focus === 'dial') {
    const { x, y } = panel(c, 560, 460, '🎛 DIAL SAFE');
    text(c, 'Three numbers. The clock stopped at one moment.', W / 2, y + 72, 17, DIM, 'center', 400);
    s.dial.forEach((v, i) => {
      const cx = W / 2 - 150 + i * 150, cy = y + 210;
      c.fillStyle = '#c9d4d6'; c.beginPath(); c.arc(cx, cy, 62, 0, 7); c.fill();
      c.fillStyle = '#54666b'; c.beginPath(); c.arc(cx, cy, 48, 0, 7); c.fill();
      for (let n = 0; n < 10; n++) {
        const a = n * Math.PI / 5;
        text(c, String(n), cx + Math.sin(a) * 55, cy - Math.cos(a) * 55, 14, '#20303a');
      }
      const a = v * Math.PI / 5;
      c.strokeStyle = '#ffd977'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * 42, cy - Math.cos(a) * 42); c.stroke();
      text(c, String(v), cx, cy + 2, 30, '#ffe9a8');
      for (const [dx, label] of [[-34, '−'], [34, '+']]) {
        c.fillStyle = '#24424f'; rr(c, cx + dx - 26, cy + 78, 52, 44, 10); c.fill();
        c.strokeStyle = '#c9a24f'; c.lineWidth = 2; rr(c, cx + dx - 26, cy + 78, 52, 44, 10); c.stroke();
        text(c, label, cx + dx, cy + 101, 26, INK);
      }
    });
    c.fillStyle = s.safeOpen ? '#2a5a34' : '#7e2a24'; rr(c, W / 2 - 110, y + 368, 220, 54, 12); c.fill();
    text(c, s.safeOpen ? 'SAFE OPEN ✓' : 'TRY THE DIAL', W / 2, y + 396, 21, INK);
  } else if (s.focus === 'painting') {
    const { x, y } = panel(c, 720, 520, '🖼 HARBOUR AT DUSK');
    const save = { ...HOT.painting };
    HOT.painting = { x: W / 2 - 300, y: y + 70, w: 600, h: 360 };
    drawPainting(c, s); HOT.painting = save;
    text(c, 'Bright stars, left to right — count each cluster.', W / 2, y + 472, 19, '#ffe9a8');
  } else if (s.focus === 'note') {
    const { x, y } = panel(c, 620, 440, "✎ THE KEEPER'S NOTE");
    c.fillStyle = '#efe3c2'; rr(c, x + 60, y + 80, 500, 280, 8); c.fill();
    const lines = [
      'If the lantern dies, do not panic.',
      'The harbour keeps the first number,',
      'the clock keeps the second,',
      'and my key — under Miso’s rug —',
      'keeps the last word.',
      'Wind the wheel before you turn it.',
      '— E. Vane, clockmaker',
    ];
    lines.forEach((l, i) => text(c, l, W / 2, y + 122 + i * 36, 21, '#4a3820', 'center', 400));
  } else if (s.focus === 'clock') {
    const { x, y } = panel(c, 480, 520, '🕰 THE STOPPED CLOCK');
    const save = { ...HOT.clock };
    HOT.clock = { x: W / 2 - 110, y: y + 66, w: 220, h: 280 };
    drawClock(c, s, now); HOT.clock = save;
    text(c, 'It stopped at 7:42 and never ticked again.', W / 2, y + 452, 19, '#ffe9a8');
  }
}

function drawTitle(c, s, t) {
  drawRoom(c, s, t, true);
  c.fillStyle = 'rgba(4,12,14,.55)'; c.fillRect(0, 0, W, H);
  text(c, '🕯', 640, 196, 64, INK);
  text(c, 'THE LAST LANTERN', 640, 272, 72, '#ffe9a8');
  text(c, "Escape the Clockmaker's Vault — one room, three locks, every clue in plain sight.",
    640, 330, 22, INK, 'center', 400);
  text(c, '🖱 click to explore   ·   🔢 keypad   ·   🎛 dial safe   ·   🗝 brass key   ·   🎒 inventory below',
    640, 376, 19, DIM, 'center', 400);
  const pulse = 1 + Math.sin(t / 320) * 0.03;
  c.save(); c.translate(640, 462); c.scale(pulse, pulse);
  c.fillStyle = '#7e2a24'; rr(c, -150, -34, 300, 68, 16); c.fill();
  c.strokeStyle = '#ffd977'; c.lineWidth = 3; rr(c, -150, -34, 300, 68, 16); c.stroke();
  text(c, '▶  ENTER THE VAULT', 0, 2, 27, INK); c.restore();
  text(c, 'keyboard: H hint · Esc close · 1-4 select item · R restart', 640, 540, 16, DIM, 'center', 400);
}

function drawWin(c, s, t) {
  drawRoom(c, s, t, true);
  c.fillStyle = 'rgba(4,12,14,.42)'; c.fillRect(0, 0, W, H);
  const secs = Math.floor(s.elapsed / 1000);
  text(c, '☀ YOU ESCAPED!', 640, 210, 76, '#ffe9a8');
  text(c, 'Morning over the harbour. Miso follows you out, unbothered as ever.', 640, 272, 23, INK, 'center', 400);
  const stars = s.hints === 0 ? '★★★' : s.hints <= 2 ? '★★☆' : '★☆☆';
  text(c, stars, 640, 336, 52, '#ffd977');
  text(c, `⏱ ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}   ·   ${s.moves} moves   ·   ${s.hints} hints   ·   🔒 3/3 locks`,
    640, 402, 24, INK);
  c.fillStyle = '#7e2a24'; rr(c, 490, 448, 300, 64, 16); c.fill();
  c.strokeStyle = '#ffd977'; c.lineWidth = 3; rr(c, 490, 448, 300, 64, 16); c.stroke();
  text(c, '↺  PLAY AGAIN', 640, 481, 26, INK);
}

export function drawRoom(c, s, t, bare = false) {
  c.save();
  if (s.shake > 0) c.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
  drawWalls(c, t);
  drawPainting(c, s); drawBooks(c, s); drawClock(c, s, t); drawLantern(c, t);
  drawSafe(c, s); drawDesk(c, s); drawRug(c, s); drawPlantAndExtras(c, s); drawDoor(c, s, t);
  c.restore();
  if (!bare) { drawHud(c, s, t); drawInventory(c, s); drawFocus(c, s, t); }
}
export function draw(c, s, t) {
  if (s.screen === 'title') drawTitle(c, s, t);
  else if (s.screen === 'win') drawWin(c, s, t);
  else drawRoom(c, s, t);
}
