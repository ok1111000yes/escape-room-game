// main.js — boot, timer, top-bar buttons, and the ?shot= states used to take
// the entry screenshots from the real running game.
//
// Screenshot states drive the genuine state machine (interact / pressKeypad /
// turnDial / trySafe) rather than faking DOM, so a screenshot can never show
// a moment the game itself cannot reach.

import { createGame, interact, pressKeypad, turnDial, trySafe, nextHint } from './state.js';
import { createController } from './interactions.js';
import { closePanel, showToast } from './ui.js';
import { playSound, startRain, setMuted, isMuted } from './audio.js';

const game = createGame();
const controller = createController(game);
const $ = (id) => document.getElementById(id);

function startTimer() {
  setInterval(() => {
    if (!game.started || game.won || !game.startedAt) return;
    const secs = Math.floor((Date.now() - game.startedAt) / 1000);
    $('timer').textContent =
      `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  }, 500);
}

function begin() {
  game.started = true;
  game.startedAt = Date.now();
  $('intro').hidden = true;
  startRain();
  playSound('creak');
  showToast('The door clicks shut behind you. Three locks. One room. Begin anywhere.', 'info');
  controller.renderAll();
}

/** Screenshot states: drive the real game logic to a photogenic moment. */
function applyShotState(shot) {
  game.started = true;
  game.startedAt = Date.now() - 1000 * 60 * 3 - 1000 * 24; // 03:24 on the clock
  $('intro').hidden = true;
  const doSpot = (spot) => controller.applyResult(interact(game, spot));
  if (shot === 'room' || shot === 'keypad' || shot === 'safe' || shot === 'win') {
    doSpot('rug'); doSpot('toolbox'); doSpot('vent'); doSpot('drawer'); closePanel();
    doSpot('painting');
  }
  if (shot === 'room') {
    showToast('Brass key, screwdriver, battery, a ticking pocket watch — the room is talking.', 'good');
  }
  if (shot === 'keypad' || shot === 'win') {
    doSpot('keypad');                       // inserts the battery, opens the panel
    pressKeypad(game, '1'); pressKeypad(game, '1');
    if (shot === 'keypad') {
      document.getElementById('kp-display').textContent = game.keypadEntry.padEnd(4, '·');
      showToast('The big clock stopped at 11:47. Four digits…', 'info');
    }
  }
  if (shot === 'safe' || shot === 'win') {
    if (shot === 'win') { pressKeypad(game, '4'); controller.applyResult(pressKeypad(game, '7')); }
    doSpot('safe');
    turnDial(game, 0, 3); turnDial(game, 1, 1); turnDial(game, 2, 4);
    game.dials.forEach((d, i) => { document.getElementById(`dial-${i}`).textContent = d; });
    if (shot === 'safe') showToast('“The small clocks remember”: 3 · 1 · 4', 'info');
  }
  if (shot === 'win') {
    controller.applyResult(trySafe(game));
    doSpot('deadbolt');
    doSpot('door');
  }
  controller.renderAll();
}

function boot() {
  controller.renderAll();
  startTimer();
  $('start-btn').addEventListener('click', begin);
  $('again-btn').addEventListener('click', () => location.reload());
  $('restart-btn').addEventListener('click', () => location.reload());
  $('panel-close').addEventListener('click', closePanel);
  $('hint-btn').addEventListener('click', () => {
    if (!game.started) return;
    showToast(`💡 ${nextHint(game)}`, 'info');
    playSound('click');
  });
  $('sound-btn').addEventListener('click', (e) => {
    setMuted(!isMuted());
    e.currentTarget.textContent = isMuted() ? '🔇' : '🔊';
    if (!isMuted()) startRain();
  });
  document.addEventListener('keydown', controller.onKeydown);
  setInterval(() => { if (game.started && !game.won && Math.random() < 0.16) playSound('thunder'); }, 17000);

  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) applyShotState(shot);
}

boot();
