// The Tideglass Room — DOM panels: keypad, clue close-ups, inventory,
// message line and the win card. main.js owns the game state and passes
// callbacks in; this file only builds and shows interface pieces.
(function (root) {
  'use strict';

  var ITEM_LABELS = {
    'crank': { icon: '⚙', name: 'Iron crank' },
    'brass-key': { icon: '🗝', name: 'Brass key' }
  };

  function el(id) { return document.getElementById(id); }

  function showMessage(text) {
    var box = el('message');
    box.textContent = text;
    box.classList.remove('pop');
    void box.offsetWidth;
    box.classList.add('pop');
  }

  function renderInventory(state) {
    var bar = el('inventory');
    if (!state.inventory.length) {
      bar.innerHTML = '<span class="inv-empty">Inventory empty — click things in the room.</span>';
      return;
    }
    bar.innerHTML = state.inventory.map(function (item) {
      var info = ITEM_LABELS[item] || { icon: '•', name: item };
      return '<span class="inv-item" title="' + info.name + '">' +
        '<span class="inv-icon">' + info.icon + '</span>' + info.name + '</span>';
    }).join('');
  }

  function renderHud(state, elapsedSeconds) {
    var mins = Math.floor(elapsedSeconds / 60);
    var secs = elapsedSeconds % 60;
    el('hud-time').textContent = mins + ':' + (secs < 10 ? '0' : '') + secs;
    el('hud-clicks').textContent = state.clicks + ' clicks';
    el('hud-locks').textContent = 'Locks ' + root.TGState.locksOpened(state) + ' / 3';
  }

  function openPanel(html) {
    var overlay = el('overlay');
    el('panel').innerHTML = html +
      '<button type="button" class="panel-close" data-close aria-label="Close panel">✕</button>';
    overlay.hidden = false;
    var first = el('panel').querySelector('button:not(.panel-close), input');
    if (first) first.focus();
  }

  function closePanel() {
    el('overlay').hidden = true;
    el('panel').innerHTML = '';
  }

  function panelOpen() {
    return !el('overlay').hidden;
  }

  // Keypad panel for the desk drawer. onSubmit(code) returns true when
  // the drawer opened; the panel then closes itself.
  function openKeypad(onSubmit) {
    var entered = '';
    var digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'];
    openPanel(
      '<h2>Drawer keypad</h2>' +
      '<p class="panel-note">Four digits. The keeper chalked a reminder somewhere in plain sight.</p>' +
      '<div class="keypad-display" id="keypad-display">––––</div>' +
      '<div class="keypad-grid">' +
      digits.map(function (d) {
        return '<button type="button" class="keypad-key" data-digit="' + d + '">' + d + '</button>';
      }).join('') +
      '</div>'
    );
    var display = el('keypad-display');
    function refresh() {
      display.textContent = (entered + '––––').slice(0, 4).split('').join(' ');
    }
    function press(digit) {
      root.TGAudio.play('key', digit === 'C' || digit === '↵' ? 0 : digit);
      if (digit === 'C') entered = '';
      else if (digit === '↵') { submit(); return; }
      else if (entered.length < 4) entered += digit;
      refresh();
      if (entered.length === 4) submit();
    }
    function submit() {
      if (onSubmit(entered)) closePanel();
      else { entered = ''; refresh(); display.classList.add('shake'); }
    }
    el('panel').querySelectorAll('.keypad-key').forEach(function (button) {
      button.addEventListener('click', function () { press(button.dataset.digit); });
    });
    refresh();
    return { press: press };
  }

  function openClue(title, bodyHtml) {
    openPanel('<h2>' + title + '</h2><div class="clue-body">' + bodyHtml + '</div>');
  }

  function tideBoardClue() {
    openClue('Tide board',
      '<p>Chalked high-water heights, and four of them circled in red:</p>' +
      '<p class="clue-big"><span class="circled">8</span> <span class="circled">2</span> ' +
      '<span class="circled">6</span> <span class="circled">4</span></p>' +
      '<p>Underneath, in the keeper\'s hand: <em>"mind the drawer code, keeper."</em></p>');
  }

  function logbookClue() {
    openClue('Keeper\'s logbook',
      '<p class="clue-verse">"Wave first, then gull, then star —<br>the lens remembers, near and far."</p>' +
      '<p>Below the verse, a sketch of the lens cabinet with its three symbol rings.</p>');
  }

  function showWin(state, elapsedSeconds) {
    var mins = Math.floor(elapsedSeconds / 60);
    var secs = elapsedSeconds % 60;
    openPanel(
      '<h2>🌊 You are out!</h2>' +
      '<p class="panel-note">The storm door swings wide. Salt air, gulls, and the long stair down ' +
      'to the causeway as the tide turns.</p>' +
      '<p class="win-stats">Time ' + mins + ':' + (secs < 10 ? '0' : '') + secs +
      ' · ' + state.clicks + ' clicks · ' + state.hintsUsed + ' hints</p>' +
      '<button type="button" class="primary" id="play-again">Play again</button>'
    );
    el('play-again').addEventListener('click', function () { root.location.reload(); });
  }

  root.TGUi = {
    showMessage: showMessage,
    renderInventory: renderInventory,
    renderHud: renderHud,
    openPanel: openPanel,
    closePanel: closePanel,
    panelOpen: panelOpen,
    openKeypad: openKeypad,
    tideBoardClue: tideBoardClue,
    logbookClue: logbookClue,
    showWin: showWin
  };
})(typeof self !== 'undefined' ? self : this);
