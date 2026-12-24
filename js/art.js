/* Ilustraciones vectoriales originales. Coordenadas del dibujo: 200 × 300. */
window.TarotArt = (() => {
  const line = (x1,y1,x2,y2) => `<path d="M${x1} ${y1}L${x2} ${y2}"/>`;
  const circle = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const polygon = (x,y,r,n,offset=-Math.PI/2) => {
    const points = Array.from({length:n}, (_,i) => {
      const a = offset + i*2*Math.PI/n;
      return `${(x+r*Math.cos(a)).toFixed(1)},${(y+r*Math.sin(a)).toFixed(1)}`;
    }).join(" ");
    return `<polygon points="${points}"/>`;
  };
  const rays = (x,y,r,s,n) => Array.from({length:n},(_,i) => {
    const a = i*2*Math.PI/n;
    return line(x+r*Math.cos(a),y+r*Math.sin(a),x+s*Math.cos(a),y+s*Math.sin(a));
  }).join("");
  const spark = (x,y,r) => `<path d="M${x} ${y-r} Q${x+2} ${y-2} ${x+r} ${y} Q${x+2} ${y+2} ${x} ${y+r} Q${x-2} ${y+2} ${x-r} ${y} Q${x-2} ${y-2} ${x} ${y-r}Z"/>`;
  const moon = '<path d="M113 91 A43 43 0 1 0 133 161 A36 36 0 0 1 113 91Z"/>' + spark(128,109,9);
  const sun = circle(100,132,27) + circle(100,132,33) + rays(100,132,37,51,24) + '<path d="M84 132 Q90 126 96 132 M104 132 Q110 126 116 132 M91 143 Q100 150 109 143"/>';
  const star = polygon(100,132,49,8) + polygon(100,132,33,4) + circle(100,132,42) + rays(100,132,51,58,16);
  const wheel = circle(100,132,43)+circle(100,132,34)+circle(100,132,9)+rays(100,132,10,42,12)+polygon(100,132,28,3);
  const tower = '<path d="M73 181 L79 111 L70 111 L70 96 L83 96 L83 105 L94 105 L94 96 L106 96 L106 105 L117 105 L117 96 L130 96 L130 111 L121 111 L128 181 Z M92 181 V149 Q100 139 108 149 V181 M83 122 H117"/>' + spark(138,86,10);
  const balance = '<path d="M100 88 V176 M72 176 H128 M61 111 L100 101 L139 111 M65 113 L52 145 H78 Z M135 113 L122 145 H148 Z"/>' + circle(100,101,5);
  const cups = '<path d="M60 111 Q62 143 78 143 Q94 143 96 111 Z M78 143 V163 M67 165 H89 M105 128 Q107 158 123 158 Q139 158 141 128 Z M123 158 V176 M112 178 H134 M88 105 Q108 86 122 116"/>';
  const garden = '<path d="M100 182 V122 M100 156 Q69 157 65 136 Q90 133 100 156 M100 145 Q130 143 136 120 Q110 119 100 145"/>' + circle(100,112,11)+Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return circle(100+21*Math.cos(a),112+21*Math.sin(a),10)}).join("");
  const keys = '<path d="M79 119 L126 170 M121 119 L74 170 M112 155 L122 146 M117 161 L127 152 M83 155 L73 146 M78 161 L68 152"/>'+circle(72,109,12)+circle(128,109,12);
  const heart = '<path d="M100 165 C86 150 60 137 65 118 C70 101 91 103 100 119 C109 103 130 101 135 118 C140 137 114 150 100 165Z"/>' + rays(100,133,48,55,12);
  const lantern = '<path d="M80 112 L89 100 H111 L120 112 L115 165 H85 Z M80 112 H120 M85 165 H115 M93 100 Q100 83 107 100 M100 165 V178 M88 180 H112 M100 119 Q84 145 100 152 Q116 145 100 119Z"/>';
  const motifs = {
    wanderer: '<path d="M58 168 L85 125 L103 151 L122 115 L148 168 Z M54 177 Q100 163 146 177"/>'+spark(99,96,16),
    magician: polygon(100,132,42,4)+circle(100,132,23)+spark(100,132,19)+rays(100,132,46,53,12),
    moon, garden, throne: '<path d="M70 176 V112 Q100 80 130 112 V176 M76 152 H124 V168 H76 Z M82 149 V119 Q100 98 118 119 V149 M80 168 V180 M120 168 V180"/>' + spark(100,121,8),
    keys, lovers:heart, chariot: polygon(100,125,37,6)+circle(76,166,13)+circle(124,166,13)+line(76,166,124,166)+spark(100,125,15),
    sun, lantern, wheel, balance, suspended: circle(100,132,39)+polygon(100,132,32,3,Math.PI/2)+line(100,90,100,174)+spark(100,132,12),
    eclipse: circle(100,132,43)+circle(111,132,34)+rays(100,132,46,54,20),
    cups, chains: '<ellipse cx="83" cy="123" rx="15" ry="23" transform="rotate(-35 83 123)"/><ellipse cx="117" cy="145" rx="15" ry="23" transform="rotate(-35 117 145)"/>'+spark(100,133,9),
    tower, star, crescent:moon + '<path d="M58 173 Q80 160 100 173 T142 173"/>',
    radiant:sun + '<path d="M58 179 Q100 164 142 179"/>',
    judgment: '<path d="M70 156 L100 112 L130 156 M78 157 H122 M100 112 V91"/>'+spark(100,91,10)+rays(100,140,44,53,10),
    world: circle(100,132,43)+polygon(100,132,32,4)+circle(100,132,21)+spark(100,132,13)
  };
  function card(card, back=false) {
    const stars = Array.from({length:38},(_,i)=>{
      const x=17+(i*47%166), y=20+(i*71%257);
      return `<circle cx="${x}" cy="${y}" r="${i%4===0?1.2:.65}" fill="#d8b979" stroke="none" opacity=".65"/>`;
    }).join("");
    const art = back
      ? circle(100,150,57)+circle(100,150,49)+polygon(100,150,43,8)+polygon(100,150,33,4)+spark(100,150,24)+rays(100,150,59,69,32)+spark(100,56,12)+spark(100,244,12)
      : circle(100,132,58)+circle(100,132,62)+ (motifs[card.art] || star) + '<path d="M55 195 Q100 183 145 195 M67 201 Q100 193 133 201"/>' + spark(48,91,6)+spark(151,175,7);
    return `<svg class="tarot-svg" viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="1" y="1" width="198" height="298" rx="12" fill="#211332" stroke="#c6a365" stroke-width="2"/>
      <path d="M8 75 Q100 10 192 75 V230 Q100 292 8 230Z" fill="#302044" opacity=".65"/>
      ${stars}
      <g fill="none" stroke="#d4b478" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
        <rect x="8" y="8" width="184" height="284" rx="8" opacity=".8"/>
        <rect x="13" y="13" width="174" height="274" rx="5" opacity=".45"/>
        ${[ [21,23],[179,23],[21,277],[179,277] ].map(([x,y])=>spark(x,y,5)).join("")}
        ${art}
        ${back?"":'<path d="M49 216 H151 M65 255 H135"/>'}
      </g>
      ${back?"":`<g fill="#e6cc96" font-family="Georgia,serif" text-anchor="middle"><text x="100" y="36" font-size="13">${card.number}</text><text x="100" y="239" font-size="12">${card.name}</text></g>`}
    </svg>`;
  }
  return {card};
})();
