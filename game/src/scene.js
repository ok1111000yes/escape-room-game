// The Tideglass Room — the hand-drawn SVG room.
// render(state) returns the whole scene as an SVG string; main.js
// re-renders after every action. Interactive parts carry data-action
// attributes and class "hotspot" so they work with mouse and keyboard.
(function (root) {
  'use strict';

  var SYMBOL_GLYPHS = {
    wave: '<path d="M-16 4 Q-8 -8 0 4 T16 4" fill="none" stroke="#ffe9a8" stroke-width="4" stroke-linecap="round"/>',
    gull: '<path d="M-16 2 Q-8 -10 0 0 Q8 -10 16 2" fill="none" stroke="#ffe9a8" stroke-width="4" stroke-linecap="round"/>',
    star: '<path d="M0 -15 L4 -4 L16 -4 L6 3 L10 15 L0 7 L-10 15 L-6 3 L-16 -4 L-4 -4 Z" fill="#ffe9a8"/>',
    shell: '<path d="M-13 10 A14 14 0 0 1 13 10 Z" fill="none" stroke="#ffe9a8" stroke-width="4"/><path d="M0 -4 V10 M-8 0 L-5 10 M8 0 L5 10" stroke="#ffe9a8" stroke-width="3"/>'
  };

  function esc(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  }

  function stoneWall() {
    var rows = '';
    for (var y = 0; y < 540; y += 54) {
      var offset = (y / 54) % 2 === 0 ? 0 : 70;
      for (var x = -70; x < 1280; x += 140) {
        rows += '<rect x="' + (x + offset) + '" y="' + y + '" width="136" height="50" rx="7" fill="#33404f" stroke="#26313d" stroke-width="3"/>';
      }
    }
    return '<rect x="0" y="0" width="1280" height="545" fill="#2b3644"/>' + rows +
      '<rect x="0" y="0" width="1280" height="545" fill="url(#wallShade)"/>';
  }

  function floor() {
    var planks = '';
    for (var x = 0; x < 1280; x += 128) {
      planks += '<path d="M' + x + ' 545 L' + (x - 60) + ' 720" stroke="#4a3421" stroke-width="4"/>';
    }
    return '<rect x="0" y="545" width="1280" height="175" fill="#5d4128"/>' +
      '<rect x="0" y="545" width="1280" height="14" fill="#6f4e30"/>' + planks +
      '<ellipse cx="640" cy="668" rx="330" ry="42" fill="#7a3b3b"/>' +
      '<ellipse cx="640" cy="668" rx="300" ry="34" fill="none" stroke="#c9a35c" stroke-width="4" stroke-dasharray="14 10"/>';
  }

  function windowScene(state) {
    var rain = '';
    for (var i = 0; i < 26; i += 1) {
      var x = 105 + ((i * 37) % 210);
      var y = 105 + ((i * 53) % 250);
      rain += '<line x1="' + x + '" y1="' + y + '" x2="' + (x - 9) + '" y2="' + (y + 26) +
        '" stroke="#bcd6e8" stroke-width="2.4" opacity="0.55"><animate attributeName="y1" values="' + y + ';' + (y + 34) +
        '" dur="0.7s" repeatCount="indefinite"/><animate attributeName="y2" values="' + (y + 26) + ';' + (y + 60) +
        '" dur="0.7s" repeatCount="indefinite"/></line>';
    }
    return '<g class="hotspot" data-action="window" tabindex="0" role="button" aria-label="Storm window">' +
      '<path d="M92 392 V178 A118 118 0 0 1 328 178 V392 Z" fill="#16222e" stroke="#10161d" stroke-width="10"/>' +
      '<clipPath id="winClip"><path d="M100 384 V182 A110 110 0 0 1 320 182 V384 Z"/></clipPath>' +
      '<g clip-path="url(#winClip)">' +
      '<rect x="92" y="70" width="236" height="322" fill="#1d2f42"/>' +
      '<circle cx="272" cy="132" r="26" fill="#e8eef2" opacity="0.85"/>' +
      '<path d="M92 300 Q150 268 205 296 T328 288 V392 H92 Z" fill="#274b63"/>' +
      '<path d="M92 332 Q160 302 225 330 T328 322 V392 H92 Z" fill="#1d3a4f"/>' +
      '<path d="M110 318 q22 -14 44 0 M210 348 q22 -14 44 0 M150 366 q22 -14 44 0" stroke="#9fc3d9" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M238 262 l14 -34 l14 34 Z" fill="#0f1a24"/><rect x="248" y="240" width="8" height="10" fill="#ffd97a"/>' +
      rain +
      '</g>' +
      '<path d="M210 74 V392 M96 240 H324" stroke="#10161d" stroke-width="9"/>' +
      '<rect x="76" y="392" width="268" height="18" rx="5" fill="#4a3421"/>' +
      '</g>';
  }

  function tideBoard() {
    var heights = ['8', '2', '6', '4'];
    var cells = '';
    heights.forEach(function (digit, i) {
      var x = 420 + i * 62;
      cells += '<text x="' + x + '" y="252" class="chalk chalk-big" text-anchor="middle">' + digit + '</text>' +
        '<ellipse cx="' + x + '" cy="238" rx="24" ry="30" fill="none" stroke="#e0655a" stroke-width="4"/>';
    });
    return '<g class="hotspot" data-action="tideboard" tabindex="0" role="button" aria-label="Tide board">' +
      '<rect x="372" y="96" width="300" height="212" rx="8" fill="#22302b" stroke="#6f4e30" stroke-width="10"/>' +
      '<text x="522" y="136" class="chalk chalk-title" text-anchor="middle">TIDES</text>' +
      '<text x="522" y="166" class="chalk" text-anchor="middle">high water heights (ft)</text>' +
      '<line x1="398" y1="182" x2="646" y2="182" stroke="#cfe3d8" stroke-width="2" opacity="0.6"/>' +
      cells +
      '<text x="522" y="292" class="chalk" text-anchor="middle">mind the drawer code, keeper</text>' +
      '</g>';
  }

  function clock() {
    return '<g class="hotspot" data-action="clock" tabindex="0" role="button" aria-label="Wall clock">' +
      '<circle cx="722" cy="128" r="52" fill="#e9dfc9" stroke="#6f4e30" stroke-width="9"/>' +
      '<circle cx="722" cy="128" r="5" fill="#333"/>' +
      '<line x1="722" y1="128" x2="722" y2="92" stroke="#333" stroke-width="6" stroke-linecap="round"/>' +
      '<line x1="722" y1="128" x2="750" y2="142" stroke="#333" stroke-width="5" stroke-linecap="round"/>' +
      '<text x="722" y="88" class="clock-num" text-anchor="middle">12</text>' +
      '<text x="722" y="182" class="clock-num" text-anchor="middle">6</text>' +
      '</g>';
  }

  function painting() {
    return '<g class="hotspot" data-action="painting" tabindex="0" role="button" aria-label="Painting of the lighthouse">' +
      '<rect x="806" y="82" width="150" height="112" fill="#274b63" stroke="#c9a35c" stroke-width="8"/>' +
      '<path d="M806 168 Q850 146 890 164 T956 158 V194 H806 Z" fill="#1d3a4f"/>' +
      '<path d="M868 168 L878 104 H892 L902 168 Z" fill="#e9dfc9"/>' +
      '<path d="M872 132 H898 M876 112 H894" stroke="#b0413e" stroke-width="7"/>' +
      '<circle cx="885" cy="98" r="8" fill="#ffd97a"/>' +
      '<path d="M820 182 q8 -7 16 0 M846 184 q8 -7 16 0" stroke="#ffe9a8" stroke-width="3" fill="none"/>' +
      '</g>';
  }

  function desk(state) {
    var drawerFace = state.drawerOpen
      ? '<rect x="438" y="492" width="190" height="52" rx="6" fill="#2e1f12" stroke="#8a653c" stroke-width="4"/>' +
        '<rect x="430" y="540" width="206" height="16" rx="5" fill="#8a653c"/>' +
        (state.crankTaken ? '' :
          '<g class="hotspot" data-action="take-crank" tabindex="0" role="button" aria-label="Take the crank handle">' +
          '<circle cx="500" cy="518" r="13" fill="none" stroke="#c8ccd2" stroke-width="7"/>' +
          '<line x1="500" y1="518" x2="545" y2="518" stroke="#c8ccd2" stroke-width="8" stroke-linecap="round"/>' +
          '<circle cx="552" cy="518" r="9" fill="#8a653c"/></g>')
      : '<rect x="438" y="492" width="190" height="52" rx="6" fill="#77522f" stroke="#4a3421" stroke-width="4"/>' +
        '<rect x="566" y="502" width="46" height="32" rx="5" fill="#1c2733" stroke="#c9a35c" stroke-width="3"/>' +
        '<circle cx="578" cy="512" r="3.4" fill="#ffd97a"/><circle cx="589" cy="512" r="3.4" fill="#ffd97a"/><circle cx="600" cy="512" r="3.4" fill="#ffd97a"/>' +
        '<circle cx="578" cy="525" r="3.4" fill="#9fc3d9"/><circle cx="589" cy="525" r="3.4" fill="#9fc3d9"/><circle cx="600" cy="525" r="3.4" fill="#9fc3d9"/>';
    return '<g>' +
      '<rect x="356" y="452" width="330" height="26" rx="6" fill="#8a653c"/>' +
      '<rect x="372" y="478" width="26" height="150" fill="#6f4e30"/>' +
      '<rect x="644" y="478" width="26" height="150" fill="#6f4e30"/>' +
      '<rect x="398" y="478" width="246" height="78" fill="#5d4128"/>' +
      '<g class="hotspot" data-action="drawer" tabindex="0" role="button" aria-label="Desk drawer with keypad">' + drawerFace + '</g>' +
      '<g class="hotspot" data-action="logbook" tabindex="0" role="button" aria-label="Keeper logbook">' +
      '<path d="M452 452 L512 438 L572 452 L572 428 L512 414 L452 428 Z" fill="#e9dfc9" stroke="#8a653c" stroke-width="3"/>' +
      '<line x1="512" y1="414" x2="512" y2="438" stroke="#8a653c" stroke-width="3"/>' +
      '<path d="M464 430 q20 -6 38 0 M522 430 q20 -6 38 0" stroke="#7a6a4f" stroke-width="3" fill="none"/>' +
      '</g>' +
      '<g class="hotspot" data-action="telescope" tabindex="0" role="button" aria-label="Brass telescope">' +
      '<path d="M372 452 L300 356 L322 344 L398 440 Z" fill="#c9a35c"/>' +
      '<path d="M300 356 L322 344 L330 358 L308 370 Z" fill="#8a6a34"/>' +
      '<path d="M388 446 L356 560 M388 446 L420 560" stroke="#4a3421" stroke-width="8" stroke-linecap="round"/>' +
      '</g>' +
      '<circle cx="628" cy="436" r="17" fill="#ffd97a" opacity="0.9"/>' +
      '<path d="M612 452 h32 l-6 -18 h-20 Z" fill="#33404f"/>' +
      '</g>';
  }

  function lensCabinet(state) {
    var rings = state.rings.map(function (symbol, i) {
      var x = 756 + i * 92;
      return '<g class="hotspot ring" data-action="ring" data-index="' + i + '" tabindex="0" role="button" aria-label="Symbol ring ' + (i + 1) + ', showing ' + symbol + '">' +
        '<circle cx="' + x + '" cy="486" r="38" fill="#22303e" stroke="#c9a35c" stroke-width="6"/>' +
        '<g transform="translate(' + x + ' 486)">' + SYMBOL_GLYPHS[symbol] + '</g>' +
        '<path d="M' + x + ' 438 l-8 -12 h16 Z" fill="#c9a35c"/>' +
        '</g>';
    }).join('');
    var glow = state.cabinetOpen
      ? '<circle cx="848" cy="318" r="118" fill="url(#lensGlow)"/>' +
        '<circle cx="848" cy="318" r="64" fill="#fff3c4"/>'
      : '<circle cx="848" cy="318" r="64" fill="#3d5a73"/>';
    var crank = state.crankFitted
      ? '<g><circle cx="700" cy="486" r="12" fill="none" stroke="#c8ccd2" stroke-width="7"/>' +
        '<line x1="700" y1="486" x2="700" y2="440" stroke="#c8ccd2" stroke-width="8" stroke-linecap="round"/>' +
        '<circle cx="700" cy="432" r="9" fill="#8a653c"/></g>'
      : '<g class="hotspot" data-action="fit-crank" tabindex="0" role="button" aria-label="Crank socket">' +
        '<circle cx="700" cy="486" r="17" fill="#16222e" stroke="#c9a35c" stroke-width="5"/>' +
        '<circle cx="700" cy="486" r="6" fill="#0b1118"/></g>';
    var key = state.cabinetOpen && !state.keyTaken
      ? '<g class="hotspot" data-action="take-key" tabindex="0" role="button" aria-label="Take the brass key">' +
        '<circle cx="848" cy="572" r="13" fill="none" stroke="#ffd97a" stroke-width="7"/>' +
        '<line x1="860" y1="572" x2="906" y2="572" stroke="#ffd97a" stroke-width="8" stroke-linecap="round"/>' +
        '<line x1="892" y1="572" x2="892" y2="590" stroke="#ffd97a" stroke-width="7"/>' +
        '<line x1="906" y1="572" x2="906" y2="594" stroke="#ffd97a" stroke-width="7"/></g>'
      : '';
    return '<g>' +
      '<rect x="684" y="206" width="328" height="424" rx="18" fill="#4c3a22" stroke="#2e1f12" stroke-width="8"/>' +
      '<rect x="700" y="222" width="296" height="392" rx="12" fill="#5d4729"/>' +
      glow +
      '<circle cx="848" cy="318" r="84" fill="none" stroke="#c9a35c" stroke-width="10"/>' +
      '<circle cx="848" cy="318" r="64" fill="none" stroke="#8a6a34" stroke-width="4"/>' +
      '<path d="M848 254 V382 M784 318 H912 M803 273 L893 363 M893 273 L803 363" stroke="#c9a35c" stroke-width="3" opacity="0.55"/>' +
      '<text x="848" y="232" class="cabinet-label" text-anchor="middle">LENS CABINET</text>' +
      rings + crank + key +
      '</g>';
  }

  function door(state) {
    if (state.doorOpen) {
      return '<g class="hotspot" data-action="door" tabindex="0" role="button" aria-label="Open door">' +
        '<rect x="1046" y="168" width="172" height="462" fill="#101820"/>' +
        '<path d="M1046 630 L1132 470 L1218 630 Z" fill="#1d2f42"/>' +
        '<circle cx="1156" cy="240" r="24" fill="#e8eef2" opacity="0.9"/>' +
        '<path d="M1046 168 L972 214 V676 L1046 630 Z" fill="#5d4128" stroke="#3a2817" stroke-width="6"/>' +
        '<circle cx="1018" cy="430" r="11" fill="#c9a35c"/>' +
        '<text x="1132" y="676" class="door-label" text-anchor="middle">OUT</text></g>';
    }
    return '<g class="hotspot" data-action="door" tabindex="0" role="button" aria-label="Locked storm door">' +
      '<rect x="1046" y="168" width="172" height="462" rx="8" fill="#5d4128" stroke="#3a2817" stroke-width="8"/>' +
      '<path d="M1088 168 V630 M1132 168 V630 M1176 168 V630" stroke="#4a3421" stroke-width="6"/>' +
      '<rect x="1066" y="206" width="132" height="150" fill="none" stroke="#4a3421" stroke-width="7"/>' +
      '<rect x="1066" y="446" width="132" height="150" fill="none" stroke="#4a3421" stroke-width="7"/>' +
      '<circle cx="1078" cy="404" r="14" fill="#c9a35c"/>' +
      '<circle cx="1078" cy="438" r="10" fill="#2e1f12"/>' +
      '<rect x="1074" y="438" width="8" height="18" fill="#2e1f12"/>' +
      '<text x="1132" y="146" class="door-label" text-anchor="middle">STORM DOOR</text></g>';
  }

  function render(state) {
    return '<svg id="room" viewBox="0 0 1280 720" role="img" aria-label="The Tideglass Room: a lighthouse keeper room in a storm">' +
      '<defs>' +
      '<linearGradient id="wallShade" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#000" stop-opacity="0.25"/><stop offset="0.5" stop-color="#000" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#000" stop-opacity="0.35"/></linearGradient>' +
      '<radialGradient id="lensGlow"><stop offset="0" stop-color="#ffeeb0" stop-opacity="0.95"/>' +
      '<stop offset="1" stop-color="#ffeeb0" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      stoneWall() + floor() +
      windowScene(state) + tideBoard() + clock() + painting() +
      desk(state) + lensCabinet(state) + door(state) +
      '<g class="hotspot" data-action="rug" tabindex="0" role="button" aria-label="Rug">' +
      '<ellipse cx="640" cy="668" rx="330" ry="42" fill="transparent"/></g>' +
      '<text x="36" y="52" class="room-title">The Tideglass Room</text>' +
      '<text x="36" y="80" class="room-sub">The causeway is drowned. Get the storm door open.</text>' +
      '</svg>';
  }

  root.TGScene = { render: render, SYMBOL_GLYPHS: SYMBOL_GLYPHS, esc: esc };
})(typeof self !== 'undefined' ? self : this);
