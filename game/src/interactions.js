// interactions.js — wires clicks and keys to the puzzle logic in state.js,
// then re-renders whatever changed: scene, inventory, HUD, panels.
//
// The scene is only re-rendered when flags/locks/won actually change (a JSON
// snapshot comparison), so hover tooltips and panel typing never churn the
// SVG or restart its CSS animations.

import { interact, pressKeypad, turnDial, trySafe, nextHint } from './state.js';
import { renderScene } from './scene.js';
import {
  showToast, renderHud, renderInventory, closePanel, panelOpen,
  showKeypad, refreshKeypad, showSafe, refreshDials, showNote, showClocks,
  shakePanel, showWin,
} from './ui.js';
import { playSound, startRain } from './audio.js';

export function createController(game) {
  const wrap = document.getElementById('scene-wrap');
  const tooltip = document.getElementById('tooltip');
  let sceneSnapshot = '';

  function renderSceneIfChanged() {
    const snap = JSON.stringify([game.flags, game.locks, game.won]);
    if (snap === sceneSnapshot) return;
    sceneSnapshot = snap;
    wrap.innerHTML = renderScene(game);
    bindHotspots();
  }

  function renderAll() {
    renderSceneIfChanged();
    renderHud(game);
    renderInventory(game, selectItem);
  }

  function applyResult(result) {
    if (result.sound) playSound(result.sound);
    if (result.message) showToast(result.message, result.tone);
    if (result.shake) shakePanel();
    if (result.closePanel) closePanel();
    if (result.panel === 'keypad') showKeypad(game, onKeypadKey);
    if (result.panel === 'safe') showSafe(game, onDialTurn, onSafeTry);
    if (result.panel === 'note') showNote();
    if (result.panel === 'clocks') showClocks();
    renderAll();
    if (game.won) setTimeout(() => showWin(game), 900);
  }

  function onSpot(spot) {
    if (!game.started || game.won) return;
    startRain();
    applyResult(interact(game, spot));
  }

  function selectItem(id) {
    game.selected = game.selected === id ? null : id;
    playSound('click');
    renderInventory(game, selectItem);
    if (id === 'note' && game.selected === 'note') showNote();
  }

  function onKeypadKey(key) {
    const result = pressKeypad(game, key);
    refreshKeypad(game);
    applyResult(result);
    if (panelOpen() && !game.locks.keypad) refreshKeypad(game);
  }

  function onDialTurn(index, delta) {
    applyResult(turnDial(game, index, delta));
    refreshDials(game);
  }

  function onSafeTry() { applyResult(trySafe(game)); }

  function bindHotspots() {
    wrap.querySelectorAll('.hotspot').forEach((el) => {
      el.addEventListener('click', () => onSpot(el.dataset.spot));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSpot(el.dataset.spot); }
      });
      el.addEventListener('mousemove', (e) => {
        const stage = document.getElementById('stage').getBoundingClientRect();
        tooltip.textContent = el.dataset.label;
        tooltip.style.left = `${e.clientX - stage.left}px`;
        tooltip.style.top = `${e.clientY - stage.top}px`;
        tooltip.hidden = false;
      });
      el.addEventListener('mouseleave', () => { tooltip.hidden = true; });
    });
  }

  function onKeydown(e) {
    if (e.key === 'Escape') { closePanel(); return; }
    if (!game.started || game.won) return;
    if (e.key === 'h' || e.key === 'H') { showToast(`💡 ${nextHint(game)}`, 'info'); playSound('click'); return; }
    if (panelOpen() && /^[0-9]$/.test(e.key)) onKeypadKey(e.key);
    if (panelOpen() && e.key === 'Backspace') onKeypadKey('⌫');
  }

  return { renderAll, onKeydown, applyResult };
}
