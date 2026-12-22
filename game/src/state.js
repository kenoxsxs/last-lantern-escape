// Puzzle state for The Last Lantern. Three locks, one room, every clue in
// plain sight: the stopped clock, the harbour painting, the coloured books.
//
// Chain: rug -> brass key -> desk drawer -> moon lens + note
//        painting stars (3-1-4) -> keypad lock opens
//        clock stopped at 7:42 + book spines -> dial safe 7-4-2 -> iron crank
//        crank winds the door mechanism, brass key turns, keypad already
//        open -> all three locks green -> door opens -> escape.
export const KEYPAD_CODE = '314';
export const DIAL_CODE = [7, 4, 2];

export function newState() {
  return {
    screen: 'title',        // title | play | win
    startedAt: 0, elapsed: 0, hints: 0, moves: 0,
    inventory: [],          // 'brass-key' | 'moon-lens' | 'iron-crank' | 'note'
    selected: null,
    rugLifted: false, drawerOpen: false, safeOpen: false,
    paintingSeen: false, clockSeen: false, booksSeen: false, noteRead: false,
    keypad: '', keypadOpen: false,          // lock 1
    dial: [0, 0, 0], dialOpen: false,       // lock 2 (safe dial)
    cranked: false, keyTurned: false,       // lock 3 (door mechanism)
    focus: null,            // null | 'keypad' | 'dial' | 'painting' | 'note' | 'clock'
    message: '', messageUntil: 0,
    doorOpen: 0,            // 0..1 animation
    shake: 0, flash: null, flashUntil: 0,
  };
}
export function say(s, text, now, ms = 4200) { s.message = text; s.messageUntil = now + ms; }
export function has(s, item) { return s.inventory.includes(item); }
export function give(s, item) { if (!has(s, item)) s.inventory.push(item); }
export function locksOpen(s) {
  return (s.keypadOpen ? 1 : 0) + (s.cranked ? 1 : 0) + (s.keyTurned ? 1 : 0);
}
export function objective(s) {
  if (s.screen === 'win') return 'You escaped the vault.';
  if (!s.rugLifted) return 'Search the room. Something glints under the rug…';
  if (!has(s, 'brass-key')) return 'Take what the rug was hiding.';
  if (!s.drawerOpen) return 'A brass key. The desk drawer has a brass lock.';
  if (!s.keypadOpen) return 'Lock 1 — keypad. The painting hides a number in plain sight.';
  if (!s.safeOpen) return 'Lock 2 — dial safe. The clock stopped for a reason.';
  if (!has(s, 'iron-crank')) return 'Take the iron crank from the safe.';
  if (!s.cranked) return 'Lock 3 — fit the crank to the door mechanism and wind it.';
  if (!s.keyTurned) return 'All wound. Turn the brass key in the door.';
  return 'Every lock is open. Push the door!';
}
export function hint(s) {
  if (!s.rugLifted) return 'Hint: click the corner of the red rug.';
  if (!s.drawerOpen) return 'Hint: select the brass key, then click the desk drawer.';
  if (!s.keypadOpen) return 'Hint: click the painting. Count the bright stars, left to right: 3 · 1 · 4.';
  if (!s.safeOpen) return 'Hint: the clock stopped at 7:42. Set the safe dial to 7 – 4 – 2.';
  if (!s.cranked) return 'Hint: select the iron crank, click the wheel beside the door.';
  if (!s.keyTurned) return 'Hint: select the brass key, click the door keyhole.';
  return 'Hint: click the door.';
}
export const ITEM_NAMES = {
  'brass-key': 'Brass Key', 'moon-lens': 'Moon Lens',
  'iron-crank': 'Iron Crank', 'note': "Keeper's Note",
};
