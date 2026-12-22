// The Last Lantern — interaction. Click hotspots, select inventory items,
// solve keypad (painting stars 3-1-4), dial safe (clock 7:42), then wind
// the crank wheel and turn the brass key. ?shot= states stage screenshots.
import { draw, HOT, W, H } from './room.js';
import {
  newState, say, has, give, hint, locksOpen, KEYPAD_CODE, DIAL_CODE,
} from './state.js';
import { sfx, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const c = canvas.getContext('2d');
let s = newState();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

function stage(name) {
  s.screen = 'play'; s.startedAt = performance.now();
  if (name === 'cover') {
    s.rugLifted = true; give(s, 'brass-key'); s.drawerOpen = true;
    give(s, 'moon-lens'); give(s, 'note'); s.selected = 'brass-key';
    s.elapsed = 75400; s.moves = 9;
    
  } else if (name === 'keypad') {
    s.rugLifted = true; give(s, 'brass-key'); s.drawerOpen = true;
    give(s, 'moon-lens'); give(s, 'note'); s.focus = 'keypad'; s.keypad = '31';
    s.elapsed = 128000; s.moves = 14;
  } else if (name === 'dial') {
    s.rugLifted = true; give(s, 'brass-key'); s.drawerOpen = true;
    give(s, 'moon-lens'); give(s, 'note'); s.keypadOpen = true; s.keypad = '314';
    s.focus = 'dial'; s.dial = [7, 4, 0]; s.elapsed = 196000; s.moves = 21;
  } else if (name === 'win') {
    s.rugLifted = true; give(s, 'brass-key'); give(s, 'moon-lens');
    give(s, 'iron-crank'); give(s, 'note');
    s.drawerOpen = true; s.safeOpen = true; s.keypadOpen = true;
    s.cranked = true; s.keyTurned = true; s.doorOpen = 1;
    s.screen = 'win'; s.elapsed = 264000; s.moves = 27; s.hints = 1;
  }
}
if (shot) stage(shot);

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
}
addEventListener('resize', resize); resize();

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (e.clientX - r.left - ox) / scale, y: (e.clientY - r.top - oy) / scale };
}
const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

function announce(msg) { status.textContent = msg; }
function wrong(msg, now) { s.shake = 9; sfx.wrong(); say(s, msg, now); announce(msg); }
function good(msg, now) { say(s, msg, now); announce(msg); }

function checkDoor(now) {
  if (s.keypadOpen && s.cranked && s.keyTurned) {
    good('All three locks open — click the door!', now); sfx.chime();
  }
}

function clickRoom(p, now) {
  s.moves++;
  // HUD buttons
  if (inRect(p, { x: 1046, y: 14, w: 102, h: 36 })) {
    s.hints++; good(hint(s), now, ); sfx.click(); return;
  }
  if (inRect(p, { x: 1166, y: 14, w: 102, h: 36 })) { restart(); return; }
  // inventory
  const slots = ['brass-key', 'moon-lens', 'iron-crank', 'note'];
  for (let i = 0; i < 4; i++) {
    if (inRect(p, { x: 330 + i * 190, y: 654, w: 172, h: 58 })) {
      const item = slots[i];
      if (!has(s, item)) { good('Empty slot — keep searching the room.', now); return; }
      if (item === 'note') { s.focus = 'note'; s.noteRead = true; sfx.paper(); return; }
      s.selected = s.selected === item ? null : item; sfx.click();
      good(s.selected ? `Selected. Now click where to use it.` : 'Put away.', now);
      return;
    }
  }
  if (inRect(p, HOT.keypad)) {
    if (s.keypadOpen) good('Keypad lock already open ✓', now);
    else { s.focus = 'keypad'; sfx.click(); }
    return;
  }
  if (inRect(p, HOT.safe)) {
    if (s.safeOpen && !has(s, 'iron-crank')) {
      give(s, 'iron-crank'); sfx.key();
      good('You take the iron crank from the safe.', now);
    } else if (s.safeOpen) good('The safe is empty now.', now);
    else { s.focus = 'dial'; sfx.click(); }
    return;
  }
  if (inRect(p, HOT.painting)) { s.focus = 'painting'; s.paintingSeen = true; sfx.paper(); return; }
  if (inRect(p, HOT.clock)) { s.focus = 'clock'; s.clockSeen = true; sfx.tick(); return; }
  if (inRect(p, HOT.books)) {
    s.booksSeen = true; sfx.paper();
    good('Book spines, gilt: VII · IV · II — seven, four, two.', now); return;
  }
  if (inRect(p, HOT.lantern)) { good('The last lantern. It will hold until morning — hurry.', now); sfx.click(); return; }
  if (inRect(p, HOT.rug)) {
    if (!s.rugLifted) {
      s.rugLifted = true; sfx.paper();
      good('Under the rug: a brass key! Click it to take it.', now);
    } else if (!has(s, 'brass-key')) {
      give(s, 'brass-key'); s.selected = 'brass-key'; sfx.key();
      good('Brass key taken. The desk drawer has a brass lock.', now);
    } else good('Miso opens one eye, then sleeps again.', now);
    return;
  }
  if (inRect(p, HOT.desk)) {
    if (!s.drawerOpen) {
      if (s.selected === 'brass-key' || has(s, 'brass-key')) {
        s.drawerOpen = true; sfx.drawer();
        good('The brass key turns. Drawer open — click it again to look inside.', now);
      } else wrong('Locked. It needs a brass key.', now);
    } else if (!has(s, 'moon-lens') || !has(s, 'note')) {
      give(s, 'moon-lens'); give(s, 'note'); sfx.paper();
      good('Inside: a moon lens and the keeper’s note (in your inventory).', now);
    } else good('The drawer holds only dust and clock gears.', now);
    return;
  }
  if (inRect(p, HOT.crank)) {
    if (s.cranked) good('The mechanism is wound tight ✓', now);
    else if (has(s, 'iron-crank')) {
      s.cranked = true; sfx.creak(); setTimeout(() => sfx.unlock(), 350);
      good('Crank fitted and wound — lock 2 open!', now); checkDoor(now);
    } else wrong('A crank wheel with no crank. Something must fit it…', now);
    return;
  }
  if (inRect(p, HOT.door)) {
    if (s.keypadOpen && s.cranked && s.keyTurned) {
      sfx.creak(); s.screen = 'escaping';
      good('The vault door swings open…', now);
    } else if (!s.keyTurned && s.cranked && has(s, 'brass-key')) {
      s.keyTurned = true; sfx.unlock();
      good('The brass key turns — lock 3 open!', now); checkDoor(now);
    } else if (!s.keypadOpen) wrong('The keypad lock (1) is still red. The painting knows its number.', now);
    else if (!s.cranked) wrong('The crank lock (2) is still red. Wind the wheel beside the door.', now);
    else wrong('Turn the brass key in the door keyhole.', now);
    return;
  }
  good('Nothing there but dust and ticking silence.', now);
}

function clickFocus(p, now) {
  // close button area
  const panels = { keypad: [420, 520], dial: [560, 460], painting: [720, 520], note: [620, 440], clock: [480, 520] };
  const [pw, ph] = panels[s.focus];
  const px = (W - pw) / 2, py = (H - ph) / 2;
  if (!inRect(p, { x: px, y: py, w: pw, h: ph }) || inRect(p, { x: px + pw - 130, y: py + 8, w: 122, h: 44 })) {
    s.focus = null; sfx.click(); return;
  }
  if (s.focus === 'keypad' && !s.keypadOpen) {
    for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
      const bx = W / 2 - 138 + col * 96, by = py + 172 + r * 76;
      if (!inRect(p, { x: bx, y: by, w: 80, h: 62 })) continue;
      const key = r === 3 ? ['back', '0', 'enter'][col] : String(r * 3 + col + 1);
      if (key === 'back') { s.keypad = s.keypad.slice(0, -1); sfx.beep(1); }
      else if (key === 'enter' || s.keypad.length === 3) { tryKeypad(now); }
      else {
        s.keypad += key; sfx.beep(Number(key));
        if (s.keypad.length === 3) tryKeypad(now);
      }
      return;
    }
  }
  if (s.focus === 'dial' && !s.safeOpen) {
    for (let i = 0; i < 3; i++) {
      const cx = W / 2 - 150 + i * 150, cy = py + 210;
      if (inRect(p, { x: cx - 60, y: cy + 78, w: 52, h: 44 })) {
        s.dial[i] = (s.dial[i] + 9) % 10; sfx.dial(); return;
      }
      if (inRect(p, { x: cx + 8, y: cy + 78, w: 52, h: 44 })) {
        s.dial[i] = (s.dial[i] + 1) % 10; sfx.dial(); return;
      }
      if (Math.hypot(p.x - cx, p.y - cy) < 62) {
        s.dial[i] = (s.dial[i] + 1) % 10; sfx.dial(); return;
      }
    }
    if (inRect(p, { x: W / 2 - 110, y: py + 368, w: 220, h: 54 })) {
      if (s.dial.join() === DIAL_CODE.join()) {
        s.safeOpen = true; s.focus = null; sfx.unlock();
        good('7 – 4 – 2. The safe clicks open: an iron crank inside!', now);
      } else wrong('The dial refuses. What moment did the clock keep?', now);
    }
  }
}
function tryKeypad(now) {
  if (s.keypad === KEYPAD_CODE) {
    s.keypadOpen = true; s.focus = null; sfx.unlock();
    good('3-1-4 — keypad lock open! Lamp 1 turns green.', now); checkDoor(now);
  } else {
    wrong(`“${s.keypad}” — wrong. Count the painting’s bright stars.`, now);
    s.keypad = '';
  }
}
function restart() {
  const keepShot = shot;
  s = newState(); s.screen = 'play'; s.startedAt = performance.now();
  if (keepShot) stage(keepShot);
  sfx.click();
}

canvas.addEventListener('pointerdown', (e) => {
  unlockAudio();
  const p = toGame(e), now = performance.now();
  if (s.screen === 'title') {
    if (inRect(p, { x: 490, y: 428, w: 300, h: 68 })) {
      s.screen = 'play'; s.startedAt = now; sfx.chime();
      good('Locked in. Search the room — start with the rug.', now);
    }
    return;
  }
  if (s.screen === 'win') {
    if (inRect(p, { x: 490, y: 448, w: 300, h: 64 })) restart();
    return;
  }
  if (s.screen !== 'play') return;
  if (s.focus) clickFocus(p, now); else clickRoom(p, now);
});
addEventListener('keydown', (e) => {
  const now = performance.now(); unlockAudio();
  if (e.key === 'Escape') s.focus = null;
  else if (e.key === 'h' || e.key === 'H') { s.hints++; good(hint(s), now); }
  else if (e.key === 'r' || e.key === 'R') restart();
  else if (s.focus === 'keypad' && /^[0-9]$/.test(e.key) && s.keypad.length < 3) {
    s.keypad += e.key; sfx.beep(Number(e.key));
    if (s.keypad.length === 3) tryKeypad(now);
  } else if (['1', '2', '3', '4'].includes(e.key)) {
    const item = ['brass-key', 'moon-lens', 'iron-crank', 'note'][Number(e.key) - 1];
    if (has(s, item)) { s.selected = item; sfx.click(); }
  } else if (s.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
    s.screen = 'play'; s.startedAt = now;
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last); last = now;
  if (s.screen === 'play' && !shot) s.elapsed += dt;
  if (s.screen === 'escaping') {
    s.doorOpen = Math.min(1, s.doorOpen + dt / 1400);
    if (s.doorOpen >= 1) { s.screen = 'win'; sfx.win(); }
  }
  if (s.shake > 0) s.shake = Math.max(0, s.shake - dt / 28);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#08181b'; c.fillRect(0, 0, canvas.width, canvas.height);
  c.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  draw(c, s, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// Test hooks (harmless in play): expose state for local verification.
window.__lantern = { get state() { return s; }, stage, restart };
