// The Tideglass Room — pure game state and rules.
// Three locks in a chain: keypad drawer -> crank -> symbol rings -> key -> door.
// No DOM here: the same file runs in the browser (window.TGState)
// and under Node for the logic tests (module.exports).
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.TGState = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // The drawer keypad code is chalked in plain sight on the tide board:
  // the four red-circled tide heights, left to right.
  var DRAWER_CODE = '8264';

  // The lens cabinet has three symbol rings. The keeper's logbook verse
  // gives the order: wave, then gull, then star.
  var RING_SYMBOLS = ['wave', 'gull', 'star', 'shell'];
  var RING_SOLUTION = ['wave', 'gull', 'star'];

  function createGame() {
    return {
      startedAt: null,
      clicks: 0,
      hintsUsed: 0,
      won: false,
      drawerOpen: false,      // lock 1: keypad drawer
      crankTaken: false,
      crankFitted: false,
      cabinetOpen: false,     // lock 2: three-ring dial cabinet
      keyTaken: false,
      doorOpen: false,        // lock 3: brass key in the door
      rings: ['shell', 'shell', 'shell'],
      inventory: [],
      seen: {},               // clue ids the player has examined
      log: []
    };
  }

  function note(state, text) {
    state.log.push(text);
    return text;
  }

  function has(state, item) {
    return state.inventory.indexOf(item) !== -1;
  }

  function give(state, item) {
    if (!has(state, item)) state.inventory.push(item);
  }

  function examine(state, clueId) {
    state.clicks += 1;
    state.seen[clueId] = true;
    var lines = {
      tideboard: 'Tide board: four heights are circled in red chalk — 8, 2, 6, 4.',
      logbook: 'Logbook verse: "Wave first, then gull, then star — the lens remembers."',
      window: 'Storm glass. The sea is climbing the rocks; the causeway is drowned.',
      telescope: 'Through the telescope: a fishing boat riding out the swell, lantern lit.',
      clock: 'The wall clock stopped at high tide. Its hands point at the tide board.',
      painting: 'A painting of this lighthouse in calmer weather. Someone pencilled a wave, a gull and a star in the corner.',
      rug: 'Under the rug: salt, sand, and a chalk arrow pointing at the desk.',
      lamp: 'The great lens is dark. Its crank socket is empty.'
    };
    return note(state, lines[clueId] || 'Nothing unusual.');
  }

  // Lock 1 — desk drawer keypad.
  function tryDrawerCode(state, code) {
    state.clicks += 1;
    if (state.drawerOpen) return { ok: true, message: note(state, 'The drawer is already open.') };
    if (String(code) !== DRAWER_CODE) {
      return { ok: false, message: note(state, 'The keypad buzzes. Wrong code.') };
    }
    state.drawerOpen = true;
    return { ok: true, message: note(state, 'Click. The drawer slides open — a crank handle lies inside.') };
  }

  function takeCrank(state) {
    state.clicks += 1;
    if (!state.drawerOpen) return { ok: false, message: note(state, 'The drawer is locked.') };
    if (state.crankTaken) return { ok: false, message: note(state, 'You already have the crank.') };
    state.crankTaken = true;
    give(state, 'crank');
    return { ok: true, message: note(state, 'Taken: iron crank handle.') };
  }

  function fitCrank(state) {
    state.clicks += 1;
    if (!has(state, 'crank')) return { ok: false, message: note(state, 'The lens socket needs a crank handle.') };
    if (state.crankFitted) return { ok: false, message: note(state, 'The crank is already fitted.') };
    state.crankFitted = true;
    return { ok: true, message: note(state, 'The crank seats into the lens cabinet with a clunk. The three rings can turn now.') };
  }

  // Lock 2 — three symbol rings on the lens cabinet.
  function turnRing(state, index) {
    state.clicks += 1;
    if (!state.crankFitted) {
      return { ok: false, message: note(state, 'The rings will not budge without the crank fitted.') };
    }
    if (state.cabinetOpen) return { ok: true, message: note(state, 'The cabinet is already open.') };
    var current = RING_SYMBOLS.indexOf(state.rings[index]);
    state.rings[index] = RING_SYMBOLS[(current + 1) % RING_SYMBOLS.length];
    var solved = state.rings.every(function (symbol, i) { return symbol === RING_SOLUTION[i]; });
    if (solved) {
      state.cabinetOpen = true;
      return { ok: true, solved: true, message: note(state, 'Wave, gull, star — the lens flares and the cabinet pops open. A brass key glints inside.') };
    }
    return { ok: true, solved: false, message: note(state, 'Ring ' + (index + 1) + ' now shows ' + state.rings[index] + '.') };
  }

  function takeKey(state) {
    state.clicks += 1;
    if (!state.cabinetOpen) return { ok: false, message: note(state, 'The cabinet is shut fast.') };
    if (state.keyTaken) return { ok: false, message: note(state, 'You already have the brass key.') };
    state.keyTaken = true;
    give(state, 'brass-key');
    return { ok: true, message: note(state, 'Taken: brass door key.') };
  }

  // Lock 3 — the storm door.
  function tryDoor(state) {
    state.clicks += 1;
    if (state.doorOpen) return { ok: true, message: note(state, 'The door stands open to the stair.') };
    if (!has(state, 'brass-key')) {
      return { ok: false, message: note(state, 'Locked. The keyhole is brass, worn bright by use.') };
    }
    state.doorOpen = true;
    state.won = true;
    return { ok: true, message: note(state, 'The brass key turns. Cold sea air rushes in — you are out!') };
  }

  function locksOpened(state) {
    return (state.drawerOpen ? 1 : 0) + (state.cabinetOpen ? 1 : 0) + (state.doorOpen ? 1 : 0);
  }

  // Progress-aware hint ladder: always points at the next lock.
  function hint(state) {
    state.hintsUsed += 1;
    if (!state.drawerOpen) {
      return state.seen.tideboard
        ? 'The circled tide heights are the drawer code, left to right.'
        : 'Start with the chalk tide board on the wall — something there is circled.';
    }
    if (!state.crankTaken) return 'Take the crank handle from the open drawer.';
    if (!state.crankFitted) return 'Fit the crank into the socket on the lens cabinet.';
    if (!state.cabinetOpen) {
      return state.seen.logbook
        ? 'Turn the rings to wave, gull, star — click a ring to advance it.'
        : 'The keeper\'s logbook on the desk describes the ring order.';
    }
    if (!state.keyTaken) return 'Take the brass key from the open cabinet.';
    if (!state.doorOpen) return 'Use the brass key on the storm door.';
    return 'You are already out. Breathe.';
  }

  return {
    DRAWER_CODE: DRAWER_CODE,
    RING_SYMBOLS: RING_SYMBOLS,
    RING_SOLUTION: RING_SOLUTION,
    createGame: createGame,
    examine: examine,
    tryDrawerCode: tryDrawerCode,
    takeCrank: takeCrank,
    fitCrank: fitCrank,
    turnRing: turnRing,
    takeKey: takeKey,
    tryDoor: tryDoor,
    locksOpened: locksOpened,
    hint: hint,
    has: has
  };
});
