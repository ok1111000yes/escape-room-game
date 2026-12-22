// state.js — the room's puzzle logic: items, locks, clues, hints. No DOM here,
// so the whole solution path can be tested headlessly.
//
// The chain, in order: rug → brass key → drawer → battery + note → keypad
// (1147, the minute Tomas left); painting → "the small clocks remember" →
// shelf clocks 3 · 1 · 4 → safe dials → iron key → deadbolt → door.
// The toolbox → screwdriver → vent → pocket watch path is a confirming
// side-chain: it repeats the 11:47 clue without gating progress.

export const ITEMS = {
  brassKey:   { icon: '🗝️', name: 'Brass key',   blurb: 'A small brass key, warm from under the rug.' },
  screwdriver:{ icon: '🪛', name: 'Screwdriver', blurb: 'Tomas\'s favourite flat-head, chewed handle and all.' },
  battery:    { icon: '🔋', name: 'Battery',     blurb: 'A chunky 9V battery. Something in here drinks these.' },
  note:       { icon: '📜', name: 'Tomas\'s note', blurb: 'A note in Tomas\'s spidery hand.' },
  pocketWatch:{ icon: '⏱️', name: 'Pocket watch', blurb: 'Still ticking. It agrees with the big clock: 11:47.' },
  ironKey:    { icon: '🔑', name: 'Iron key',    blurb: 'A heavy iron key, cold from the safe. It fits a deadbolt.' },
};

export const KEYPAD_CODE = '1147';   // the grandfather clock stopped at 11:47
export const SAFE_COMBO = [3, 1, 4]; // the three small shelf clocks stopped at 3, 1 and 4
// Both codes are also written into the room itself (clock face, shelf clocks,
// Tomas's note), so a player who reads the scene never needs this file.

export function createGame() {
  return {
    started: false,
    won: false,
    inventory: [],          // item ids, in found order
    selected: null,         // selected inventory item id
    flags: {
      rugLifted: false, toolboxOpen: false, ventOpen: false,
      drawerOpen: false, batteryIn: false, paintingTilted: false,
      lampOn: true, catWoken: false,
    },
    locks: { safe: false, keypad: false, deadbolt: false },
    dials: [0, 0, 0],
    keypadEntry: '',
    hintsUsed: 0,
    moves: 0,
    startedAt: null,
    finishedAt: null,
  };
}

export const has = (g, item) => g.inventory.includes(item);
export const locksOpened = (g) => Object.values(g.locks).filter(Boolean).length;

function take(g, item) {
  if (!has(g, item)) g.inventory.push(item);
  return { took: item };
}

/** Every hotspot in the room, and what clicking it does. Returns a result the UI renders:
 *  { message, tone: 'info'|'good'|'bad', panel?: 'keypad'|'safe'|'note'|'clocks', sound?, took? } */
export function interact(g, spot) {
  g.moves++;
  const f = g.flags;
  switch (spot) {
    case 'rug':
      if (!f.rugLifted) {
        f.rugLifted = true;
        return { ...take(g, 'brassKey'), tone: 'good', sound: 'pickup',
          message: 'Under the rug\'s corner: a small brass key, exactly where a clockmaker would hide it.' };
      }
      return { tone: 'info', message: 'Just floorboards and a century of dust.' };

    case 'toolbox':
      if (!f.toolboxOpen) {
        f.toolboxOpen = true;
        return { ...take(g, 'screwdriver'), tone: 'good', sound: 'pickup',
          message: 'The toolbox yields a flat-head screwdriver. Tomas never locks his tools.' };
      }
      return { tone: 'info', message: 'Gears, springs, and three kinds of tweezers. Nothing else useful.' };

    case 'vent':
      if (f.ventOpen) return { tone: 'info', message: 'The vent gapes open. The pocket watch was the only tenant.' };
      if (!has(g, 'screwdriver'))
        return { tone: 'bad', sound: 'rattle', message: 'The vent cover is screwed shut. Four flat-head screws, smug as you like.' };
      f.ventOpen = true;
      return { ...take(g, 'pocketWatch'), tone: 'good', sound: 'unlock',
        message: 'Screws out, cover off — and inside, a pocket watch, still ticking. It reads 11:47.' };

    case 'drawer':
      if (f.drawerOpen) return { tone: 'info', message: 'The drawer holds clock oil, a pencil stub, and Tomas\'s lunch tin. Empty, sadly.' };
      if (!has(g, 'brassKey'))
        return { tone: 'bad', sound: 'rattle', message: 'The desk drawer is locked. A small brass keyhole winks at you.' };
      f.drawerOpen = true;
      take(g, 'battery'); take(g, 'note');
      return { tone: 'good', sound: 'unlock', panel: 'note',
        message: 'The brass key turns. Inside: a chunky battery and a note in Tomas\'s hand.' };

    case 'painting':
      if (!f.paintingTilted) {
        f.paintingTilted = true;
        return { tone: 'info', sound: 'creak',
          message: 'Behind the lighthouse painting, scratched into the plaster: “the small clocks remember.”' };
      }
      return { tone: 'info', message: '“The small clocks remember.” Tomas and his riddles.' };

    case 'shelfClocks':
      return { tone: 'info', panel: 'clocks', sound: 'tick',
        message: 'Three little clocks, all stopped — at 3, at 1, and at 4. In that order, left to right.' };

    case 'grandfather':
      return { tone: 'info', sound: 'tick',
        message: has(g, 'pocketWatch')
          ? 'The grandfather clock stopped at 11:47 — and your pocket watch agrees. Tomas left at 11:47.'
          : 'The grandfather clock is stopped, hands frozen at 11:47. The pendulum still sways, out of habit.' };

    case 'safe':
      if (g.locks.safe) return { tone: 'info', message: 'The safe stands open and empty. It did its one job.' };
      return { tone: 'info', panel: 'safe', sound: 'creak',
        message: 'A floor safe with three brass dials. Three numbers, in order, if you know them.' };

    case 'keypad':
      if (g.locks.keypad) return { tone: 'info', message: 'The keypad glows green. One lock down.' };
      if (!f.batteryIn) {
        if (has(g, 'battery')) {
          f.batteryIn = true;
          g.inventory = g.inventory.filter((i) => i !== 'battery');
          if (g.selected === 'battery') g.selected = null;
          return { tone: 'good', panel: 'keypad', sound: 'beep',
            message: 'You slot the battery in. The keypad wakes with a green blink: four digits, please.' };
        }
        return { tone: 'bad', panel: 'keypad', sound: 'rattle',
          message: 'The door keypad is dead — no battery. Four digits, if it had power.' };
      }
      return { tone: 'info', panel: 'keypad', message: 'The keypad waits, green and patient. Four digits.' };

    case 'deadbolt':
      if (g.locks.deadbolt) return { tone: 'info', message: 'The deadbolt is thrown back. The door is nearly yours.' };
      if (!has(g, 'ironKey'))
        return { tone: 'bad', sound: 'rattle', message: 'An iron deadbolt, keyhole like a mouth. It wants a heavy iron key.' };
      g.locks.deadbolt = true;
      return { tone: 'good', sound: 'clunk',
        message: 'The iron key turns with a deep, satisfying clunk. The deadbolt slides home — open.' };

    case 'door':
      if (g.locks.keypad && g.locks.deadbolt) {
        g.won = true;
        g.finishedAt = Date.now();
        return { tone: 'good', sound: 'win', message: 'Keypad green, deadbolt back — the door swings into the rain.' };
      }
      if (g.locks.keypad || g.locks.deadbolt)
        return { tone: 'bad', sound: 'rattle', message: 'The door shifts a finger\'s width, then holds. One lock still bites.' };
      return { tone: 'bad', sound: 'rattle',
        message: 'Locked three ways: a dead keypad, an iron deadbolt — and whatever the safe is keeping.' };

    case 'lamp':
      f.lampOn = !f.lampOn;
      return { tone: 'info', sound: 'click',
        message: f.lampOn ? 'The desk lamp blooms back to life.' : 'You kill the lamp. Moonlight takes the room, and the rain gets louder.' };

    case 'books':
      return { tone: 'info', message: '“Tide Tables”, “Gears & Escapements”, and a cookbook with every page dog-eared at soup.' };

    case 'plant':
      return { tone: 'info', message: 'A fern, thriving on neglect and clock oil fumes. No key in the pot. You checked.' };

    case 'cat':
      if (!f.catWoken) { f.catWoken = true; return { tone: 'info', sound: 'meow', message: 'The cat opens one eye, judges you, and goes back to sleep. It has seen worse escapes.' }; }
      return { tone: 'info', sound: 'purr', message: 'Purring. The cat believes in you, in its way.' };

    case 'window':
      return { tone: 'info', sound: 'rain', message: 'Rain, rooftops, one lit window across the street. The glass is barred with Tomas\'s own ironwork.' };

    default:
      return { tone: 'info', message: 'Nothing there but atmosphere.' };
  }
}

/** Press one keypad key. Returns a result like interact(). */
export function pressKeypad(g, key) {
  if (!g.flags.batteryIn) return { tone: 'bad', sound: 'rattle', message: 'Dead. It needs a battery before it needs a code.' };
  if (key === 'C') { g.keypadEntry = ''; return { tone: 'info', sound: 'beep' }; }
  if (key === '⌫') { g.keypadEntry = g.keypadEntry.slice(0, -1); return { tone: 'info', sound: 'beep' }; }
  if (!/^[0-9]$/.test(key) || g.keypadEntry.length >= 4) return { tone: 'info' };
  g.keypadEntry += key;
  if (g.keypadEntry.length < 4) return { tone: 'info', sound: 'beep' };
  if (g.keypadEntry === KEYPAD_CODE) {
    g.locks.keypad = true;
    return { tone: 'good', sound: 'unlock', closePanel: true,
      message: '11:47 — the minute Tomas left. The keypad chirps green and the bolt lets go.' };
  }
  const tried = g.keypadEntry;
  g.keypadEntry = '';
  return { tone: 'bad', sound: 'buzz', shake: true,
    message: `${tried} — a flat buzz. The room keeps its secret. What time did Tomas leave?` };
}

/** Turn one safe dial by delta; trySafe() checks the combination. */
export function turnDial(g, index, delta) {
  g.dials[index] = (g.dials[index] + delta + 10) % 10;
  return { tone: 'info', sound: 'dial' };
}

export function trySafe(g) {
  if (g.dials.every((d, i) => d === SAFE_COMBO[i])) {
    g.locks.safe = true;
    take(g, 'ironKey');
    return { tone: 'good', sound: 'clunk', closePanel: true,
      message: '3–1–4. The safe sighs open: inside, a heavy iron key on green felt.' };
  }
  return { tone: 'bad', sound: 'buzz', shake: true,
    message: `${g.dials.join('–')} — the handle refuses. The small clocks remember the order.` };
}

/** Escalating hints, keyed to the furthest unsolved step. */
export function nextHint(g) {
  g.hintsUsed++;
  const f = g.flags;
  if (!f.rugLifted) return 'Start low: Tomas hides things where feet go. Look under the rug.';
  if (!f.drawerOpen) return 'A small brass key wants a small brass keyhole. The desk drawer, perhaps.';
  if (!f.batteryIn) return 'The keypad is dead, and you are carrying its breakfast. Click the keypad.';
  if (!g.locks.keypad) return 'Four digits: the minute the big clock stopped — the minute Tomas left. 11:47.';
  if (!f.toolboxOpen) return 'The toolbox is unlocked. Tomas never locks his tools.';
  if (!f.ventOpen) return 'A screwdriver, four flat-head screws, one smug vent cover. Do the maths.';
  if (!g.locks.safe) return '“The small clocks remember”: three shelf clocks, stopped at 3, 1 and 4. The safe dials want them in order.';
  if (!g.locks.deadbolt) return 'A heavy iron key, an iron deadbolt. Click the deadbolt.';
  return 'Both door locks are open. The door itself is the last click.';
}

export function objectiveFor(g) {
  if (g.won) return 'Out. The rain has never smelled better.';
  const n = locksOpened(g);
  if (n === 0) return 'The door is locked three ways. Find a way out before the storm peaks.';
  if (n === 1) return 'One lock down, two to go. The room is starting to talk.';
  if (n === 2) return 'Two locks down. One more, and the night is yours.';
  return 'Every lock is open. Take the door.';
}
