// ui.js — inventory bar, toast, HUD chips, and the close-up panels
// (keypad, safe dials, Tomas's note, the three small clocks).
// Everything here is presentation: it reads game state and renders it,
// and hands clicks back through callbacks. Puzzle rules live in state.js.

import { ITEMS, locksOpened, objectiveFor } from './state.js';

const $ = (id) => document.getElementById(id);
let toastTimer = null;

export function showToast(message, tone = 'info') {
  const toast = $('toast');
  toast.textContent = message;
  toast.className = tone === 'info' ? '' : tone;
  toast.hidden = false;
  $('status').textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 5200);
}

export function renderHud(g) {
  const n = locksOpened(g);
  $('lock-icons').textContent = ['safe', 'keypad', 'deadbolt']
    .map((k) => (g.locks[k] ? '🔓' : '🔒')).join('');
  $('lock-label').textContent = `${n} / 3 locks`;
  $('objective').textContent = objectiveFor(g);
}

export function renderInventory(g, onSelect) {
  const bar = $('inventory');
  bar.innerHTML = '';
  const slots = Math.max(6, g.inventory.length);
  for (let i = 0; i < slots; i++) {
    const id = g.inventory[i];
    const slot = document.createElement('div');
    slot.className = 'slot' + (id ? ' filled' : '') + (id && g.selected === id ? ' selected' : '');
    if (id) {
      const item = ITEMS[id];
      slot.innerHTML = `<span class="icon">${item.icon}</span><span class="name">${item.name}</span>`;
      slot.title = `${item.name} — ${item.blurb}`;
      slot.addEventListener('click', () => onSelect(id));
    }
    bar.appendChild(slot);
  }
}

export function closePanel() { $('panel').hidden = true; }
export const panelOpen = () => !$('panel').hidden;

function openPanel(html) {
  $('panel-body').innerHTML = html;
  $('panel').hidden = false;
  return $('panel-body');
}

export function showKeypad(g, onKey) {
  const dead = !g.flags.batteryIn;
  const body = openPanel(`
    <h3>🚪 Door keypad</h3>
    <p class="sub">${dead
      ? 'Dead as a doornail. It wants a battery before it wants a code.'
      : 'Four digits. Tomas chose something he would never forget — the minute he left.'}</p>
    <div class="keypad-display ${dead ? 'dead' : ''}" id="kp-display">${dead ? '····' : (g.keypadEntry.padEnd(4, '·'))}</div>
    <div class="keypad-grid">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join('')}
      <button type="button" class="wide" data-key="C">Clear</button>
      <button type="button" data-key="0">0</button>
      <button type="button" class="wide" data-key="⌫">⌫</button>
    </div>`);
  body.querySelectorAll('[data-key]').forEach((btn) =>
    btn.addEventListener('click', () => onKey(btn.dataset.key)));
}

export function refreshKeypad(g) {
  const display = $('kp-display');
  if (display) display.textContent = g.flags.batteryIn ? g.keypadEntry.padEnd(4, '·') : '····';
}

export function showSafe(g, onTurn, onTry) {
  const body = openPanel(`
    <h3>🔐 Floor safe</h3>
    <p class="sub">Three brass dials. “The small clocks remember” — three numbers, in order.</p>
    <div class="dial-row">
      ${g.dials.map((d, i) => `
        <div class="dial">
          <div class="wheel"><span class="tick"></span><b id="dial-${i}">${d}</b></div>
          <div class="steppers">
            <button type="button" data-dial="${i}" data-delta="-1" aria-label="Dial ${i + 1} down">−</button>
            <button type="button" data-dial="${i}" data-delta="1" aria-label="Dial ${i + 1} up">+</button>
          </div>
        </div>`).join('')}
    </div>
    <div class="panel-actions"><button type="button" class="primary" id="safe-try">Turn the handle</button></div>`);
  body.querySelectorAll('[data-dial]').forEach((btn) =>
    btn.addEventListener('click', () => onTurn(Number(btn.dataset.dial), Number(btn.dataset.delta))));
  body.querySelector('#safe-try').addEventListener('click', onTry);
}

export function refreshDials(g) {
  g.dials.forEach((d, i) => { const el = $(`dial-${i}`); if (el) el.textContent = d; });
}

export function showNote() {
  openPanel(`
    <h3>📜 Tomas's note</h3>
    <p class="sub">Found in the desk drawer, under the battery.</p>
    <div class="note-paper">
      “Keypad drinks batteries — keep a spare in the drawer.<br>
      I left at <strong>11:47</strong>, same as always. The big clock knows.<br>
      Safe combination? The small clocks remember, so I don't have to.”
      <div class="sig">— T.</div>
    </div>`);
}

export function showClocks() {
  openPanel(`
    <h3>🕰️ The three small clocks</h3>
    <p class="sub">All stopped, left to right, like a sentence Tomas left for himself.</p>
    <div class="examine-art">🕒 🕐 🕓</div>
    <p class="sub" style="text-align:center;font-size:17px">Three o'clock · one o'clock · four o'clock</p>`);
}

export function shakePanel() {
  const panel = $('panel');
  panel.classList.remove('shake');
  void panel.offsetWidth;
  panel.classList.add('shake');
}

export function showWin(g) {
  const secs = Math.max(1, Math.round(((g.finishedAt ?? Date.now()) - (g.startedAt ?? Date.now())) / 1000));
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  const rating = g.hintsUsed === 0 ? '🏆 No hints — Tomas would hire you.'
    : g.hintsUsed <= 2 ? '⭐ Sharp eyes, steady hands.'
    : '🌧️ Out is out. The cat approves.';
  $('win-stats').textContent =
    `Escaped in ${mm}:${ss} · ${g.moves} clicks · ${g.hintsUsed} hint${g.hintsUsed === 1 ? '' : 's'} — ${rating}`;
  $('win').hidden = false;
}
