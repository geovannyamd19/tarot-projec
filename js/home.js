const hero = document.getElementById("hero-art");
hero.innerHTML = `
  <div class="orbit-art">
    <svg class="celestial-lines" viewBox="0 0 540 420" fill="none" aria-hidden="true">
      <g stroke="#ba9b65" stroke-width=".7">
        <ellipse cx="270" cy="210" rx="230" ry="169" transform="rotate(-19 270 210)" opacity=".5"/>
        <ellipse cx="270" cy="210" rx="207" ry="150" transform="rotate(-19 270 210)" opacity=".32"/>
        <circle cx="270" cy="210" r="178" stroke-dasharray="2 7" opacity=".65"/>
        <path d="M34 112 L76 78 L116 99 L150 58 M399 320 L442 346 L485 307 L511 318" opacity=".7"/>
      </g>
      <g fill="#d7b574">
        ${[[34,112],[76,78],[116,99],[150,58],[399,320],[442,346],[485,307],[511,318],[270,28],[52,248],[490,115],[110,332],[380,57]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.3"/><path d="M${x} ${y-7} Q${x+1} ${y-1} ${x+6} ${y} Q${x+1} ${y+1} ${x} ${y+7} Q${x-1} ${y+1} ${x-6} ${y} Q${x-1} ${y-1} ${x} ${y-7}Z"/>`).join("")}
      </g>
    </svg>
    <div class="hero-card left">${TarotArt.card(TarotCards[18])}</div>
    <div class="hero-card right">${TarotArt.card(TarotCards[19])}</div>
    <div class="hero-card center">${TarotArt.card(null,true)}</div>
  </div>`;
