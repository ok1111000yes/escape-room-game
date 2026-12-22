// The Tideglass Room — boot and wiring.
// Renders the SVG room, routes clicks and keys to the interaction
// handlers, runs the clock, and keeps inventory/HUD in sync.
(function (root) {
  'use strict';

  var state = root.TGState.createGame();
  var startedAt = Date.now();
  var keypad = null;
  var thunderTimer = null;

  function elapsed() {
    return Math.floor((Date.now() - startedAt) / 1000);
  }

  function render() {
    document.getElementById('stage').innerHTML = root.TGScene.render(state);
    root.TGUi.renderInventory(state);
    root.TGUi.renderHud(state, elapsed());
  }

  function openKeypad() {
    keypad = root.TGUi.openKeypad(function (code) {
      var result = root.TGState.tryDrawerCode(state, code);
      root.TGUi.showMessage(result.message);
      root.TGAudio.play(result.ok ? 'unlock' : 'buzz');
      if (result.ok) render();
      return result.ok;
    });
  }

  var dispatch = root.TGInteractions.makeHandlers(state, {
    openKeypad: openKeypad,
    onWin: function () {
      render();
      setTimeout(function () { root.TGUi.showWin(state, elapsed()); }, 650);
    }
  });

  function activate(target) {
    var action = target.dataset.action;
    if (!action) return;
    root.TGAudio.startRain();
    if (dispatch(action, target)) render();
  }

  function bindStage() {
    var stage = document.getElementById('stage');
    stage.addEventListener('click', function (event) {
      var target = event.target.closest('[data-action]');
      if (target) activate(target);
    });
    stage.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      var target = event.target.closest('[data-action]');
      if (target) {
        event.preventDefault();
        activate(target);
      }
    });
  }

  function bindChrome() {
    document.getElementById('hint-btn').addEventListener('click', function () {
      root.TGAudio.startRain();
      root.TGAudio.play('click');
      root.TGUi.showMessage('Hint: ' + root.TGState.hint(state));
      render();
    });
    document.getElementById('sound-btn').addEventListener('click', function (event) {
      var muted = root.TGAudio.toggleMute();
      event.currentTarget.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
      if (!muted) root.TGAudio.startRain();
    });
    document.getElementById('restart-btn').addEventListener('click', function () {
      root.location.reload();
    });
    document.getElementById('overlay').addEventListener('click', function (event) {
      if (event.target.id === 'overlay' || event.target.hasAttribute('data-close')) {
        root.TGUi.closePanel();
        keypad = null;
      }
    });
  }

  function bindKeys() {
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && root.TGUi.panelOpen()) {
        root.TGUi.closePanel();
        keypad = null;
        return;
      }
      if (keypad && root.TGUi.panelOpen()) {
        if (/^[0-9]$/.test(event.key)) keypad.press(event.key);
        else if (event.key === 'Enter') keypad.press('↵');
        else if (event.key === 'Backspace') keypad.press('C');
        return;
      }
      if (event.key === 'h' || event.key === 'H') {
        document.getElementById('hint-btn').click();
      }
    });
  }

  function scheduleThunder() {
    thunderTimer = setTimeout(function () {
      if (!state.won) root.TGAudio.play('thunder');
      scheduleThunder();
    }, 14000 + Math.random() * 18000);
  }

  function tick() {
    root.TGUi.renderHud(state, elapsed());
    if (!state.won) setTimeout(tick, 1000);
  }

  function boot() {
    render();
    bindStage();
    bindChrome();
    bindKeys();
    scheduleThunder();
    tick();
    root.TGUi.showMessage('Storm night in the lamp room. The storm door is locked — three locks between you and the stair.');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // Exposed for the screenshot script and curious keepers.
  root.TGGame = { state: state, render: render };
})(typeof self !== 'undefined' ? self : this);
