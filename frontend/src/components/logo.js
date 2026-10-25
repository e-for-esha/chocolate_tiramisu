// Brand mark: a tiramisu slice in a chocolate medallion, plus the wordmark.
// Inline SVG so the wordmark picks up the page's Playfair Display font.

export const LOGO_MARK = `
  <svg viewBox="0 0 48 48" class="h-10 w-10 shrink-0" aria-hidden="true">
    <circle cx="24" cy="24" r="23" fill="#241913"/>
    <circle cx="24" cy="24" r="20" fill="none" stroke="#a97b40" stroke-width="0.75" opacity="0.7"/>
    <path d="M12 19 L16 15 H36 L32 19 Z" fill="#6b4532"/>
    <g fill="#d6b48c">
      <circle cx="18" cy="17.6" r="0.55"/><circle cx="21.5" cy="16.4" r="0.5"/><circle cx="25" cy="17.8" r="0.55"/>
      <circle cx="28.5" cy="16.6" r="0.5"/><circle cx="31.5" cy="17.5" r="0.5"/><circle cx="23" cy="15.9" r="0.4"/>
    </g>
    <rect x="12" y="19" width="20" height="3.5" fill="#f6ebdd"/>
    <rect x="12" y="22.5" width="20" height="3.5" fill="#a97b40"/>
    <rect x="12" y="26" width="20" height="3.5" fill="#f6ebdd"/>
    <rect x="12" y="29.5" width="20" height="3.5" fill="#a97b40"/>
    <path d="M32 19 L36 15 V18.5 L32 22.5 Z" fill="#d9c6ae"/>
    <path d="M32 22.5 L36 18.5 V22 L32 26 Z" fill="#7f5b30"/>
    <path d="M32 26 L36 22 V25.5 L32 29.5 Z" fill="#d9c6ae"/>
    <path d="M32 29.5 L36 25.5 V29 L32 33 Z" fill="#7f5b30"/>
    <path d="M12.5 9.5 l0.8 1.9 1.9 0.8 -1.9 0.8 -0.8 1.9 -0.8 -1.9 -1.9 -0.8 1.9 -0.8 Z" fill="#fed0bd"/>
  </svg>
`;

export const LOGO_WORDMARK = `
  <svg viewBox="0 0 150 40" class="h-10 w-auto" aria-hidden="true">
    <text x="0" y="19" textLength="148" lengthAdjust="spacingAndGlyphs" fill="#1b1c1a"
      font-family="'Playfair Display', Georgia, serif" font-size="17" font-weight="500">Chocolate Tiramisu</text>
    <line x1="0.5" y1="30" x2="18" y2="30" stroke="#a97b40" stroke-width="0.75"/>
    <text x="24" y="34" fill="#785748" font-family="'Playfair Display', Georgia, serif"
      font-size="12.5" font-style="italic">by Esha</text>
  </svg>
`;
