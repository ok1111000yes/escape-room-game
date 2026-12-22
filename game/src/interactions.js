// The Tideglass Room — hotspot actions.
// Every clickable thing in the SVG maps to one handler here. Handlers
// mutate state through TGState, play a sound, and return true when the
// scene needs a re-render.
(function (root) {
  'use strict';

  function makeHandlers(state, hooks) {
    var S = root.TGState;
    var A = root.TGAudio;
    var Ui = root.TGUi;

    function say(result, sound) {
      Ui.showMessage(result.message);
      if (sound) A.play(sound);
      return true;
    }

    function examine(clueId, openClue) {
      A.play('click');
      Ui.showMessage(S.examine(state, clueId));
      if (openClue) openClue();
      return true;
    }

    var handlers = {
      'window': function () { return examine('window'); },
      'clock': function () { return examine('clock'); },
      'painting': function () { return examine('painting'); },
      'telescope': function () { return examine('telescope'); },
      'rug': function () { return examine('rug'); },
      'tideboard': function () { return examine('tideboard', Ui.tideBoardClue); },
      'logbook': function () { return examine('logbook', Ui.logbookClue); },

      'drawer': function () {
        if (state.drawerOpen) {
          if (!state.crankTaken) return say(S.takeCrank(state), 'pickup');
          Ui.showMessage('The drawer holds only tide tables and a stub of red chalk.');
          A.play('click');
          return true;
        }
        A.play('click');
        hooks.openKeypad();
        return false;
      },

      'take-crank': function () { return say(S.takeCrank(state), 'pickup'); },

      'fit-crank': function () {
        var result = S.fitCrank(state);
        return say(result, result.ok ? 'clunk' : 'buzz');
      },

      'ring': function (target) {
        var index = Number(target.dataset.index);
        var result = S.turnRing(state, index);
        if (!result.ok) return say(result, 'buzz');
        A.play('ring', index);
        if (result.solved) A.play('flare');
        Ui.showMessage(result.message);
        return true;
      },

      'take-key': function () { return say(S.takeKey(state), 'pickup'); },

      'door': function () {
        var result = S.tryDoor(state);
        if (result.ok && state.won) {
          A.play('door');
          Ui.showMessage(result.message);
          hooks.onWin();
          return true;
        }
        return say(result, 'buzz');
      }
    };

    return function dispatch(action, target) {
      var handler = handlers[action];
      if (!handler) return false;
      return handler(target);
    };
  }

  root.TGInteractions = { makeHandlers: makeHandlers };
})(typeof self !== 'undefined' ? self : this);
