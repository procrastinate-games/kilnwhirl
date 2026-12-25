// Original top-down still life. All illustrations are positioned outside the play surface.
function leaf(x, y, angle, scale, tint) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
    <path d="M0 0C11 -17 34 -30 80 -13Q29 19 0 0" fill="${tint}"/>
    <path d="M1 0Q35 -14 79 -13Q32 17 1 0" fill="#062632" opacity=".29"/>
    <path d="M0 0Q29 -11 61 -12M24 -6L31 -15M35 -8L48 -16M44 -10L57 -7" stroke="#fef6b0" opacity=".48" fill="none" stroke-linecap="round"/>
  </g>`;
}

function bloom(x, y, size) {
  return `<g transform="translate(${x} ${y}) scale(${size})">
    ${[2, 76, 148, 219, 288].map((deg, i) => `<path fill="${i % 2 ? '#f39966' : '#e37754'}" d="M0 2C-10 -4 -16 -22 1 -21C16 -21 10 -6 0 2" transform="rotate(${deg})"/>`).join('')}
    <circle r="8" fill="#b44e35"/><circle r="6" fill="#f3bd55"/>
    <path d="M-1 -3h1m1 4h1m-6 1h1" fill="none" stroke="#fff1bc" stroke-width="2.5" stroke-linecap="round"/>
  </g>`;
}

function fern() {
  const jade = '#529780', moss = '#89a864', pine = '#326e65';
  return `<svg class="fern" viewBox="0 0 320 280">
    <path d="M-10 85Q150 68 208 -24M-10 125Q34 138 60 162M20 79Q74 117 133 98M20 -28Q90 26 70 95" stroke="#689772" stroke-width="4" fill="none"/>
    ${leaf(5, 76, -57, 1, pine)}
    ${leaf(28, 73, -22, .97, moss)}
    ${leaf(70, 65, -58, 1.24, jade)}
    ${leaf(104, 49, 21, .94, moss)}
    ${leaf(124, 36, -52, .78, moss)}
    ${leaf(169, 5, 28, .94, pine)}
    ${leaf(20, 82, 54, .9, jade)}
    ${leaf(62, 97, 33, .85, pine)}
    ${leaf(85, 100, -12, .8, jade)}
    ${leaf(-8, 118, 81, .9, moss)}
    ${leaf(41, 146, 64, .7, jade)}
    ${leaf(16, 136, 103, 1.2, pine)}
    ${bloom(77, 67, 1.15)}${bloom(48, 147, .66)}${bloom(155, 32, .56)}
    <g fill="#eab967"><circle cx="128" cy="73" r="3"/><circle cx="145" cy="69" r="2"/><circle cx="62" cy="128" r="3"/></g>
  </svg>`;
}

function cloth() {
  return `<svg class="cloth" viewBox="0 0 320 200">
    <defs>
      <pattern id="weave" width="17" height="17" patternUnits="userSpaceOnUse">
        <path stroke="#eac88c" stroke-width="1" opacity=".16" d="M0 0H17M0 0V17M0 8H17M8 0V17"/>
        <path d="M0 0L17 17" stroke="#593729" opacity=".16"/>
      </pattern>
      <linearGradient id="towel" x2="0" y2="1">
        <stop stop-color="#df9468"/><stop offset=".18" stop-color="#bf6042"/><stop offset=".55" stop-color="#a44d36"/><stop offset="1" stop-color="#773835"/>
      </linearGradient>
    </defs>
    <g transform="translate(-12 36) rotate(34)">
      <rect x="-20" width="320" height="180" rx="8" fill="url(#towel)"/>
      <rect x="-20" width="320" height="180" rx="8" fill="url(#weave)"/>
      <path d="M0 8H320M0 12H320M0 38H320M0 43H320" fill="none" stroke="#ffd394" stroke-width="2"/>
      <path d="M0 25H320" stroke="#f5c381" stroke-width="16"/>
      ${Array.from({ length: 14 }, (_, i) => `<path transform="translate(${22 * i} 25)" fill="#ac503a" fill-rule="evenodd" d="M0 -7L9 0 0 7 -9 0ZM0 -3 3 0 0 3 -3 0Z"/>`).join('')}
      <path d="M0 57H320M0 120H320" stroke="#ffc388" opacity=".54" stroke-width="5"/>
      <path d="M0 61H320M0 116H320" stroke="#713427" opacity=".38" stroke-width="2"/>
    </g>
  </svg>`;
}

function pot(x, y, scale, glaze, pool) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="4" cy="6" rx="69" ry="70" fill="#592e20"/>
    <circle r="70" fill="url(#clay)"/>
    <circle r="65" fill="none" stroke="#fbe8b6" stroke-width="2" stroke-opacity=".56"/>
    <circle r="61" fill="none" stroke="#2b485c" stroke-dasharray="3 7" stroke-width="4"/>
    <circle r="56" fill="url(#inside)" stroke="#fff0d3" stroke-width="3"/>
    <circle r="49" fill="${pool}"/>
    <path d="M-47 -5C-21 -48 24 -61 46 -11Q52 36 6 46Q-42 51 -47 -5" fill="${glaze}"/>
    <path d="M-45 3C-40 44 14 64 41 16C20 46 -31 40 -45 3" fill="#fcffcf" opacity=".33"/>
    <path d="M-15 17C-40 -2 -1 -26 22 -6Q9 -12 3 2Q3 -7 8 -8C-1 -9 -27 1 -15 17" fill="#fff2cf" opacity=".24"/>
    <path d="M-35 -13q6 -14 21 -18M-9 -32l2 -1" stroke="#fffbe0" stroke-width="4" stroke-linecap="round" fill="none" opacity=".79"/>
    <circle cx="29" cy="16" r="2.2" fill="#fffac4" opacity=".56"/>
    <circle cx="33" cy="11" r="1.5" fill="#fffac4" opacity=".49"/>
  </g>`;
}

function pots() {
  return `<svg class="pots" viewBox="0 0 320 310">
    <defs>
      <linearGradient id="clay" x2=".58" y2=".95">
        <stop stop-color="#fff0c4"/><stop offset=".45" stop-color="#e6ac79"/><stop offset="1" stop-color="#a66c41"/>
      </linearGradient>
      <linearGradient id="inside" x2="0" y2="1">
        <stop stop-color="#432225"/><stop offset="1" stop-color="#e09859"/>
      </linearGradient>
    </defs>
    ${pot(307, 151, .91, '#23b3a5', '#066469')}
    ${pot(222, 279, 1.08, '#ec7b4f', '#952e22')}
    <g fill="#41b6a2"><ellipse cx="220" cy="158" rx="5" ry="7"/><circle cx="205" cy="141" r="3"/><circle cx="211" cy="183" r="2.5"/><circle cx="257" cy="71" r="3"/></g>
    <g fill="#d47a52"><circle cx="123" cy="275" r="7"/><circle cx="91" cy="260" r="3"/><circle cx="110" cy="235" r="3"/></g>
  </svg>`;
}

export function studio() {
  return fern() + cloth() + pots() + `<svg class="splash" viewBox="0 0 320 220">
    <path d="M0 -12C55 58 99 -1 146 41Q250 157 320 126V-12" fill="#87c2a3" opacity=".1"/>
    <path d="M4 -12C55 54 100 0 151 38Q250 150 320 120" stroke="#87c2a3" stroke-width="3" opacity=".18" fill="none"/>
    <g fill="#ffc16c" opacity=".74"><circle cx="274" cy="144" r="3"/><circle cx="302" cy="159" r="5"/><circle cx="285" cy="166" r="1.5"/></g>
  </svg>`;
}
