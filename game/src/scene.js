// scene.js — the workshop itself: one hand-drawn SVG room, rain and all.
// renderScene(state) returns the whole frame; hotspots carry data-spot / data-label.
//
// Layout, left to right: bookshelf with the three stopped shelf clocks
// (3 · 1 · 4, the safe combination hiding in plain sight), arched rainy
// window with the fern, grandfather clock frozen at 11:47 (the keypad code),
// vent and lighthouse painting over the desk, floor safe, and the door with
// its keypad and iron deadbolt. Rug and cat anchor the foreground.
// Deterministic pseudo-randomness (seeded) keeps books, rain and dust stable
// between re-renders, so the room never shimmers when state changes.

const BOOK_COLOURS = ['#7a3b2e', '#2e5a6b', '#6b5a2e', '#4a2e5a', '#2e6b4a', '#8a5a33', '#5a2e3b', '#33506b'];
const seeded = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

function booksRow(x, y, count, seed) {
  let out = '', cx = x;
  for (let i = 0; i < count; i++) {
    const w = 13 + seeded(seed + i) * 10, h = 52 + seeded(seed + i * 3) * 22;
    const c = BOOK_COLOURS[Math.floor(seeded(seed + i * 7) * BOOK_COLOURS.length)];
    const lean = seeded(seed + i * 11) > 0.86 ? ` transform="rotate(9 ${cx} ${y})"` : '';
    out += `<g${lean}><rect x="${cx}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}"/>` +
      `<rect x="${cx + 2}" y="${y - h + 7}" width="${w - 4}" height="3" fill="rgba(255,220,150,.55)"/>` +
      `<rect x="${cx + 2}" y="${y - 12}" width="${w - 4}" height="3" fill="rgba(255,220,150,.4)"/></g>`;
    cx += w + 2.5;
  }
  return out;
}

function smallClock(cx, cy, hour) {
  const angle = (hour / 12) * 360 - 90, rad = angle * Math.PI / 180;
  const hx = cx + Math.cos(rad) * 15, hy = cy + Math.sin(rad) * 15;
  let ticks = '';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ticks += `<line x1="${cx + Math.cos(a) * 21}" y1="${cy + Math.sin(a) * 21}" x2="${cx + Math.cos(a) * 24.5}" y2="${cy + Math.sin(a) * 24.5}" stroke="#5a451f" stroke-width="1.6"/>`;
  }
  return `<g>
    <rect x="${cx - 27}" y="${cy + 24}" width="54" height="7" rx="3" fill="#3a2a16"/>
    <circle cx="${cx}" cy="${cy}" r="28" fill="#e9d9ae" stroke="#8a6d33" stroke-width="4"/>
    ${ticks}
    <line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#2c2010" stroke-width="4" stroke-linecap="round"/>
    <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 20}" stroke="#2c2010" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="3.4" fill="#8a6d33"/></g>`;
}

function rainLines() {
  let out = '';
  for (let i = 0; i < 42; i++) {
    const x = 330 + seeded(i * 3 + 1) * 164, y = 66 + seeded(i * 5 + 2) * 270;
    const len = 16 + seeded(i * 7) * 22, delay = (seeded(i * 13) * 0.55).toFixed(2);
    out += `<line class="rain-line" style="animation-delay:-${delay}s" x1="${x}" y1="${y}" x2="${x - 5}" y2="${y + len}" stroke="rgba(174,205,255,.5)" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  return out;
}

function dustMotes() {
  let out = '';
  for (let i = 0; i < 16; i++) {
    const x = 620 + seeded(i * 17) * 380, y = 120 + seeded(i * 19) * 260;
    out += `<circle class="dust" style="animation-delay:-${(seeded(i * 23) * 9).toFixed(1)}s" cx="${x}" cy="${y}" r="${1.4 + seeded(i) * 1.8}" fill="#ffe9b0"/>`;
  }
  return out;
}

function hotspot(spot, label, x, y, w, h, rx = 14) {
  return `<g class="hotspot" data-spot="${spot}" data-label="${label}" tabindex="0" role="button" aria-label="${label}">
    <rect class="halo" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="rgba(255,217,122,.10)" stroke="rgba(255,217,122,.85)" stroke-width="2" stroke-dasharray="7 6"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/></g>`;
}

export function renderScene(g) {
  const f = g.flags, L = g.locks;
  const doorOpen = g.won;
  return `<svg viewBox="0 0 1280 576" preserveAspectRatio="xMidYMid slice" role="img"
      aria-label="A clockmaker's workshop at night: bookshelf, rainy window, grandfather clock, desk, safe and a locked door">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b3350"/><stop offset=".62" stop-color="#232a44"/><stop offset="1" stop-color="#1a2036"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a3520"/><stop offset="1" stop-color="#241708"/>
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6b4a26"/><stop offset="1" stop-color="#3d2812"/>
    </linearGradient>
    <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5d3f1e"/><stop offset=".5" stop-color="#7a5527"/><stop offset="1" stop-color="#4a3013"/>
    </linearGradient>
    <radialGradient id="lampLight" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="rgba(255,205,110,.55)"/><stop offset=".55" stop-color="rgba(255,180,80,.20)"/><stop offset="1" stop-color="rgba(255,170,60,0)"/>
    </radialGradient>
    <radialGradient id="moonLight" cx=".5" cy=".4" r=".65">
      <stop offset="0" stop-color="rgba(160,190,255,.30)"/><stop offset="1" stop-color="rgba(160,190,255,0)"/>
    </radialGradient>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#101a36"/><stop offset=".7" stop-color="#1c2a52"/><stop offset="1" stop-color="#2a3a66"/>
    </linearGradient>
    <linearGradient id="safeSteel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4d5a63"/><stop offset=".5" stop-color="#33414a"/><stop offset="1" stop-color="#1f2a31"/>
    </linearGradient>
    <clipPath id="windowClip"><path d="M330 356 L330 150 Q330 66 411 66 Q492 66 492 150 L492 356 Z"/></clipPath>
  </defs>

  <!-- room shell -->
  <rect x="0" y="0" width="1280" height="438" fill="url(#wall)"/>
  <rect x="0" y="392" width="1280" height="46" fill="#171d31"/>
  <rect x="0" y="388" width="1280" height="6" fill="#39436b"/>
  <polygon points="0,438 1280,438 1280,576 0,576" fill="url(#floor)"/>
  ${[452, 472, 496, 524, 556].map((y) => `<line x1="0" y1="${y}" x2="1280" y2="${y}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>`).join('')}
  ${[120, 330, 560, 800, 1040].map((x) => `<line x1="${x}" y1="438" x2="${x - 60}" y2="576" stroke="rgba(0,0,0,.28)" stroke-width="2"/>`).join('')}
  <ellipse cx="411" cy="230" rx="330" ry="250" fill="url(#moonLight)"/>

  <!-- bookshelf with the three small clocks -->
  <g>
    <rect x="36" y="66" width="242" height="378" rx="8" fill="#2c1d0e"/>
    <rect x="48" y="78" width="218" height="354" fill="#1d1308"/>
    ${booksRow(56, 158, 11, 3)}
    <rect x="48" y="158" width="218" height="9" fill="url(#wood)"/>
    ${smallClock(104, 216, 3)}${smallClock(157, 216, 1)}${smallClock(210, 216, 4)}
    <rect x="48" y="252" width="218" height="9" fill="url(#wood)"/>
    ${booksRow(56, 338, 10, 21)}
    <rect x="48" y="338" width="218" height="9" fill="url(#wood)"/>
    ${booksRow(56, 424, 8, 47)}
    <rect x="226" y="384" width="34" height="40" rx="3" fill="#54401e"/>
    <circle cx="243" cy="398" r="9" fill="none" stroke="#d9a441" stroke-width="3"/>
    <rect x="36" y="66" width="242" height="14" rx="7" fill="#3d2812"/>
  </g>

  <!-- arched window, rain, moon -->
  <g>
    <path d="M316 368 L316 150 Q316 52 411 52 Q506 52 506 150 L506 368 Z" fill="#241708"/>
    <g clip-path="url(#windowClip)">
      <rect x="322" y="58" width="178" height="304" fill="url(#nightSky)"/>
      <circle cx="452" cy="112" r="24" fill="#f4ecd2"/>
      <circle cx="443" cy="104" r="21" fill="#16224a" opacity=".55"/>
      <polygon points="322,362 322,300 372,272 420,300 462,278 500,306 500,362" fill="#0d1428"/>
      <rect x="352" y="316" width="13" height="17" fill="#ffca7a" opacity=".9"/>
      <rect x="440" y="308" width="11" height="15" fill="#ffca7a" opacity=".75"/>
      ${rainLines()}
    </g>
    <path d="M411 58 L411 362 M330 196 L492 196 M330 282 L492 282" stroke="#241708" stroke-width="9"/>
    <path d="M316 368 L316 150 Q316 52 411 52 Q506 52 506 150 L506 368" fill="none" stroke="#4a3520" stroke-width="7"/>
    <path d="M300 52 Q286 210 302 372 L330 372 Q318 210 330 60 Z" fill="#5a2333"/>
    <path d="M522 52 Q536 210 520 372 L492 372 Q504 210 492 60 Z" fill="#5a2333"/>
    <rect x="304" y="362" width="214" height="14" rx="5" fill="#3d2812"/>
    <!-- fern on the sill -->
    <g stroke="#3f7d4e" stroke-width="4" fill="none" stroke-linecap="round">
      <path d="M352 362 Q336 322 318 312"/><path d="M356 362 Q350 318 336 300"/>
      <path d="M360 362 Q362 316 356 296"/><path d="M364 362 Q376 320 392 306"/>
      <path d="M366 362 Q384 330 404 324"/>
    </g>
    <polygon points="338,362 380,362 372,392 346,392" fill="#8a4a2e"/>
  </g>

  <!-- grandfather clock, stopped at 11:47 -->
  <g>
    <rect x="536" y="44" width="100" height="428" rx="10" fill="url(#wood)"/>
    <path d="M530 58 Q586 8 642 58 L642 74 L530 74 Z" fill="#3d2812"/>
    <circle cx="586" cy="128" r="43" fill="#e9d9ae" stroke="#8a6d33" stroke-width="6"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${586 + Math.cos(a) * 33}" y1="${128 + Math.sin(a) * 33}" x2="${586 + Math.cos(a) * 38}" y2="${128 + Math.sin(a) * 38}" stroke="#5a451f" stroke-width="2.4"/>`; }).join('')}
    <line x1="586" y1="128" x2="578" y2="98" stroke="#2c2010" stroke-width="6" stroke-linecap="round"/>
    <line x1="586" y1="128" x2="614" y2="150" stroke="#2c2010" stroke-width="4" stroke-linecap="round"/>
    <circle cx="586" cy="128" r="5" fill="#8a6d33"/>
    <text x="586" y="196" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#d9c48f" font-style="italic">11:47</text>
    <rect x="556" y="212" width="60" height="196" rx="8" fill="rgba(10,14,26,.72)" stroke="#8a6d33" stroke-width="3"/>
    <g class="pendulum">
      <line x1="580" y1="222" x2="580" y2="356" stroke="#c9a24d" stroke-width="4"/>
      <circle cx="580" cy="372" r="19" fill="#d9a441" stroke="#8a6d33" stroke-width="3"/>
    </g>
    <rect x="528" y="456" width="116" height="18" rx="6" fill="#2c1d0e"/>
  </g>

  <!-- vent above the desk -->
  <g>
    <rect x="648" y="238" width="56" height="52" rx="5" fill="#141a2c"/>
    ${f.ventOpen
      ? `<rect x="654" y="244" width="44" height="40" fill="#05070d"/>
         <g transform="rotate(-38 652 288)"><rect x="648" y="238" width="56" height="52" rx="5" fill="#3c465e" stroke="#6b7794" stroke-width="2"/>
         ${[248, 260, 272].map((y) => `<line x1="656" y1="${y}" x2="696" y2="${y}" stroke="#141a2c" stroke-width="5"/>`).join('')}</g>`
      : `<rect x="648" y="238" width="56" height="52" rx="5" fill="#3c465e" stroke="#6b7794" stroke-width="2"/>
         ${[250, 262, 274].map((y) => `<line x1="656" y1="${y}" x2="696" y2="${y}" stroke="#141a2c" stroke-width="5"/>`).join('')}
         ${[[654, 244], [698, 244], [654, 284], [698, 284]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#aeb9d4"/><line x1="${x - 2}" y1="${y}" x2="${x + 2}" y2="${y}" stroke="#141a2c" stroke-width="1.4"/>`).join('')}`}
  </g>

  <!-- lighthouse painting (tilts to reveal the scratch) -->
  <g transform="rotate(${f.paintingTilted ? -4.5 : 0} 758 140)">
    <rect x="664" y="66" width="188" height="148" rx="6" fill="#8a6d33"/>
    <rect x="674" y="76" width="168" height="128" fill="#16294d"/>
    <polygon points="674,204 842,204 842,158 770,138 716,152 674,168" fill="#1d3a5f"/>
    <path d="M674 186 Q706 172 738 186 T802 186 T842 182 L842 204 L674 204 Z" fill="#2a5a7d"/>
    <path d="M674 196 Q710 184 746 196 T818 196 L842 192 L842 204 L674 204 Z" fill="#35708f"/>
    <polygon points="742,158 754,96 768,96 778,158" fill="#e8e0cc"/>
    <polygon points="746,132 774,132 776,146 744,146" fill="#b03a2e"/>
    <rect x="750" y="84" width="16" height="14" fill="#ffd97a"/>
    <polygon points="766,90 842,66 842,116" fill="rgba(255,217,122,.28)"/>
    <circle cx="706" cy="98" r="11" fill="#f4ecd2"/>
  </g>
  ${f.paintingTilted ? `<text x="758" y="238" text-anchor="middle" font-family="Georgia,serif" font-size="16" font-style="italic" fill="#cdbb8d">“the small clocks remember”</text>` : ''}

  <!-- desk, lamp, drawer -->
  <g>
    ${f.lampOn ? `<ellipse class="lamp-glow" cx="806" cy="300" rx="300" ry="210" fill="url(#lampLight)"/>` : ''}
    <rect x="650" y="330" width="312" height="18" rx="5" fill="url(#wood)"/>
    <rect x="664" y="348" width="20" height="118" fill="#33220f"/>
    <rect x="812" y="348" width="138" height="118" fill="#3d2812"/>
    <rect x="824" y="360" width="114" height="44" rx="5" fill="${f.drawerOpen ? '#1d1308' : '#54391a'}" stroke="#241708" stroke-width="3"/>
    ${f.drawerOpen
      ? `<rect x="830" y="398" width="118" height="16" rx="4" fill="#6b4a26"/><rect x="872" y="376" width="34" height="9" rx="4" fill="#d9a441"/>`
      : `<circle cx="881" cy="382" r="7" fill="#d9a441"/><circle cx="881" cy="382" r="2.6" fill="#241708"/>`}
    <rect x="824" y="416" width="114" height="40" rx="5" fill="#4a3013" stroke="#241708" stroke-width="3"/>
    <rect x="864" y="432" width="34" height="8" rx="4" fill="#8a6d33"/>
    <!-- papers, gears, teacup on the desk -->
    <g transform="rotate(-6 740 322)"><rect x="706" y="306" width="68" height="26" fill="#e9dcc0"/><line x1="714" y1="315" x2="764" y2="315" stroke="#8a7a55" stroke-width="2"/><line x1="714" y1="322" x2="752" y2="322" stroke="#8a7a55" stroke-width="2"/></g>
    <circle cx="800" cy="322" r="13" fill="none" stroke="#c9a24d" stroke-width="5" stroke-dasharray="6 5"/>
    <circle cx="828" cy="326" r="9" fill="none" stroke="#a87f33" stroke-width="4" stroke-dasharray="5 4"/>
    <path d="M902 314 h30 l-5 18 h-20 Z" fill="#7d9db5"/><path d="M932 318 q12 4 0 12" fill="none" stroke="#7d9db5" stroke-width="4"/>
    <!-- lamp -->
    <path d="M700 330 L724 262 L748 330" fill="none" stroke="#2c2010" stroke-width="7" stroke-linecap="round"/>
    <polygon points="700,268 748,268 734,232 714,232" fill="${f.lampOn ? '#e8a33d' : '#5a4a30'}"/>
    ${f.lampOn ? `<circle class="lamp-glow" cx="724" cy="272" r="17" fill="#ffe2a0"/>` : ''}
    <ellipse cx="724" cy="332" rx="30" ry="6" fill="#241708"/>
  </g>

  <!-- toolbox on the floor -->
  <g>
    ${f.toolboxOpen ? `<g transform="rotate(-24 292 458)"><rect x="290" y="440" width="98" height="20" rx="8" fill="#7a2e22"/></g>` : ''}
    <rect x="290" y="456" width="98" height="52" rx="9" fill="#93392a"/>
    <rect x="290" y="456" width="98" height="15" rx="7" fill="#7a2e22"/>
    <path d="M318 456 q21 -22 42 0" fill="none" stroke="#5d2015" stroke-width="7"/>
    <rect x="328" y="472" width="22" height="16" rx="3" fill="#d9a441"/>
    ${f.toolboxOpen ? `<line x1="316" y1="458" x2="330" y2="436" stroke="#c9c9c9" stroke-width="5"/><line x1="348" y1="458" x2="356" y2="434" stroke="#8a6d33" stroke-width="5"/>` : ''}
  </g>

  <!-- floor safe with three dials -->
  <g>
    <rect x="968" y="326" width="112" height="144" rx="12" fill="url(#safeSteel)" stroke="#141c21" stroke-width="4"/>
    ${L.safe
      ? `<rect x="980" y="340" width="88" height="116" rx="8" fill="#0d1216"/>
         <rect x="986" y="420" width="76" height="12" fill="#1f4d33"/>
         <g transform="rotate(-16 968 398)"><rect x="952" y="326" width="26" height="144" rx="10" fill="#3d4c56" stroke="#141c21" stroke-width="3"/></g>`
      : `<rect x="980" y="340" width="88" height="116" rx="8" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="3"/>
         <circle cx="1024" cy="392" r="27" fill="#222e36" stroke="#8a6d33" stroke-width="5"/>
         <circle cx="1024" cy="392" r="8" fill="#d9a441"/>
         ${[0, 60, 120, 180, 240, 300].map((a) => { const r = a * Math.PI / 180; return `<line x1="${1024 + Math.cos(r) * 19}" y1="${392 + Math.sin(r) * 19}" x2="${1024 + Math.cos(r) * 24}" y2="${392 + Math.sin(r) * 24}" stroke="#d9c48f" stroke-width="3"/>`; }).join('')}
         <rect x="1012" y="432" width="24" height="9" rx="4" fill="#8a6d33"/>`}
    <text x="1024" y="318" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#9fb2bd" font-style="italic">the safe</text>
  </g>

  <!-- the door: keypad, deadbolt, handle -->
  <g>
    <rect x="1092" y="52" width="162" height="428" rx="12" fill="#241708"/>
    ${doorOpen
      ? `<rect x="1104" y="64" width="138" height="416" fill="#ffe9bb"/>
         <polygon class="door-open-glow" points="1104,480 1242,480 1280,576 980,576" fill="rgba(255,220,150,.30)"/>
         <g transform="skewY(4)"><rect x="1236" y="40" width="40" height="440" rx="8" fill="url(#doorWood)"/></g>`
      : `<rect x="1104" y="64" width="138" height="416" rx="8" fill="url(#doorWood)"/>
         <rect x="1122" y="88" width="102" height="128" rx="8" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="5"/>
         <rect x="1122" y="330" width="102" height="122" rx="8" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="5"/>
         <rect x="1114" y="238" width="46" height="76" rx="8" fill="#1c242c" stroke="#8a6d33" stroke-width="3"/>
         <rect x="1122" y="248" width="30" height="17" rx="3" fill="${L.keypad ? '#1f5c38' : f.batteryIn ? '#123524' : '#0d1116'}"/>
         <circle cx="1137" cy="256" r="4.5" fill="${L.keypad ? '#7dffb0' : f.batteryIn ? '#ffb84d' : '#3c4652'}"/>
         ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<circle cx="${1128 + c * 11}" cy="${278 + r * 12}" r="4" fill="#39434e"/>`).join('')).join('')}
         <rect x="1196" y="288" width="34" height="46" rx="7" fill="#8a6d33"/>
         <circle cx="1213" cy="306" r="7" fill="#241708"/><rect x="1210" y="306" width="6" height="13" rx="3" fill="#241708"/>
         ${L.deadbolt ? `<rect x="1180" y="296" width="18" height="12" rx="3" fill="#d9a441"/>` : ''}
         <circle cx="1216" cy="262" r="11" fill="#d9a441"/><rect x="1204" y="258" width="30" height="8" rx="4" fill="#b98a35"/>`}
  </g>

  <!-- rug, cat, dust -->
  <ellipse cx="630" cy="512" rx="348" ry="54" fill="#5a2333"/>
  <ellipse cx="630" cy="512" rx="318" ry="45" fill="none" stroke="#c9a24d" stroke-width="3" stroke-dasharray="10 8" opacity=".65"/>
  <ellipse cx="630" cy="512" rx="252" ry="34" fill="none" stroke="#8a4a5a" stroke-width="6" opacity=".8"/>
  ${f.rugLifted
    ? `<polygon points="300,492 372,478 348,516" fill="#7a3044"/><polygon points="300,492 348,516 316,522" fill="#3d1622"/>`
    : `<polygon points="300,492 344,486 330,508" fill="#6e2a3d"/>`}
  <g class="cat-body">
    <ellipse cx="472" cy="516" rx="52" ry="21" fill="#2e2a33"/>
    <circle cx="424" cy="506" r="19" fill="#35313d"/>
    <polygon points="410,494 414,478 424,492" fill="#35313d"/>
    <polygon points="428,492 438,478 440,496" fill="#35313d"/>
    <path d="M520 512 q34 -4 30 -26" fill="none" stroke="#2e2a33" stroke-width="10" stroke-linecap="round"/>
    <path d="M414 508 q5 4 10 0" stroke="#c9b48c" stroke-width="2.4" fill="none"/>
  </g>
  ${dustMotes()}
  ${f.lampOn ? '' : '<rect x="0" y="0" width="1280" height="576" fill="rgba(6,10,26,.42)"/>'}
  <rect x="0" y="0" width="1280" height="576" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="26" opacity=".5"/>

  <!-- hotspots: drawn last so they sit above the art; door first, then the
       smaller keypad/deadbolt targets on top of it -->
  ${hotspot('books', 'Bookshelf', 44, 74, 226, 92)}
  ${hotspot('shelfClocks', 'Three small clocks', 66, 176, 190, 72)}
  ${hotspot('window', 'Rainy window', 322, 70, 178, 292)}
  ${hotspot('plant', 'Fern', 306, 292, 104, 102)}
  ${hotspot('grandfather', 'Grandfather clock', 530, 40, 112, 436)}
  ${hotspot('vent', 'Vent cover', 642, 232, 68, 64)}
  ${hotspot('painting', 'Lighthouse painting', 660, 62, 196, 156)}
  ${hotspot('lamp', 'Desk lamp', 688, 224, 76, 112)}
  ${hotspot('drawer', 'Desk drawer', 818, 354, 126, 56)}
  ${hotspot('toolbox', 'Toolbox', 284, 428, 110, 86)}
  ${hotspot('safe', 'Floor safe', 962, 320, 124, 156)}
  ${hotspot('rug', 'Rug', 286, 472, 120, 56)}
  ${hotspot('cat', 'Sleeping cat', 398, 474, 156, 58)}
  ${hotspot('door', 'The locked door', 1098, 58, 150, 420)}
  ${hotspot('keypad', 'Door keypad', 1108, 232, 58, 88)}
  ${hotspot('deadbolt', 'Iron deadbolt', 1188, 282, 50, 58)}
</svg>`;
}
