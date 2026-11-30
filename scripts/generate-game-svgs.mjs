import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(process.cwd(), 'public/game');

function writeSvg(relPath, inner) {
  const full = path.join(OUT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 760" width="400" height="760" fill="none">\n${inner}\n</svg>\n`;
  fs.writeFileSync(full, svg, 'utf-8');
}

// ============================================================================
// HAIR (Crown at y=85, Head x=150..250, y=85..205, Shoulders y=254)
// ============================================================================
writeSvg('hair/hair-y2k-caramel-waves.svg', `
  <defs>
    <linearGradient id="caramel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E7B374"/>
      <stop offset="50%" stop-color="#C68743"/>
      <stop offset="100%" stop-color="#8B5423"/>
    </linearGradient>
  </defs>
  <!-- Back voluminous curls -->
  <path d="M132 135 C95 165, 108 220, 96 268 C88 305, 112 345, 134 335 C146 310, 145 255, 152 200 Z" fill="url(#caramel)" stroke="#4A2B11" stroke-width="2.5"/>
  <path d="M268 135 C305 165, 292 220, 304 268 C312 305, 288 345, 266 335 C254 310, 255 255, 248 200 Z" fill="url(#caramel)" stroke="#4A2B11" stroke-width="2.5"/>
  <!-- Top crown & parted bangs -->
  <path d="M142 130 C138 78, 175 62, 200 66 C225 62, 262 78, 258 130 C252 104, 224 92, 200 98 C176 92, 148 104, 142 130 Z" fill="url(#caramel)" stroke="#4A2B11" stroke-width="2.5"/>
  <path d="M144 122 C132 150, 132 185, 144 210 C150 185, 152 155, 155 130 Z" fill="#D59854" stroke="#4A2B11" stroke-width="2"/>
  <path d="M256 122 C268 150, 268 185, 256 210 C250 185, 248 155, 245 130 Z" fill="#D59854" stroke="#4A2B11" stroke-width="2"/>
  <!-- Pink butterfly clips -->
  <g transform="translate(148,108) rotate(-18)">
    <ellipse cx="-5" cy="-3" rx="6" ry="4" fill="#FF66B5" stroke="#6B1040" stroke-width="1.3"/>
    <ellipse cx="5" cy="-3" rx="6" ry="4" fill="#FF66B5" stroke="#6B1040" stroke-width="1.3"/>
    <ellipse cx="-4" cy="3" rx="4.5" ry="3" fill="#FF9ED2" stroke="#6B1040" stroke-width="1.3"/>
    <ellipse cx="4" cy="3" rx="4.5" ry="3" fill="#FF9ED2" stroke="#6B1040" stroke-width="1.3"/>
  </g>
  <g transform="translate(252,108) rotate(18)">
    <ellipse cx="-5" cy="-3" rx="6" ry="4" fill="#FF66B5" stroke="#6B1040" stroke-width="1.3"/>
    <ellipse cx="5" cy="-3" rx="6" ry="4" fill="#FF66B5" stroke="#6B1040" stroke-width="1.3"/>
    <ellipse cx="-4" cy="3" rx="4.5" ry="3" fill="#FF9ED2" stroke="#6B1040" stroke-width="1.3"/>
    <ellipse cx="4" cy="3" rx="4.5" ry="3" fill="#FF9ED2" stroke="#6B1040" stroke-width="1.3"/>
  </g>
`);

writeSvg('hair/hair-y2k-space-buns.svg', `
  <!-- Spiky buns -->
  <circle cx="144" cy="76" r="24" fill="#2A1D29" stroke="#120912" stroke-width="2.5"/>
  <circle cx="256" cy="76" r="24" fill="#2A1D29" stroke="#120912" stroke-width="2.5"/>
  <path d="M132 58 L120 42 L142 54 M150 52 L156 36 L158 55" stroke="#FF4CA8" stroke-width="4" stroke-linecap="round"/>
  <path d="M268 58 L280 42 L258 54 M250 52 L244 36 L242 55" stroke="#FF4CA8" stroke-width="4" stroke-linecap="round"/>
  <!-- Crown & hot pink face-framing streaks -->
  <path d="M144 130 C145 78, 178 68, 200 72 C222 68, 255 78, 256 130 C244 102, 222 92, 200 96 C178 92, 156 102, 144 130 Z" fill="#2A1D29" stroke="#120912" stroke-width="2.5"/>
  <path d="M148 115 C140 155, 134 210, 142 246 C149 216, 154 166, 156 130 Z" fill="#FF4CA8" stroke="#6E1242" stroke-width="1.8"/>
  <path d="M252 115 C260 155, 266 210, 258 246 C251 216, 246 166, 244 130 Z" fill="#FF4CA8" stroke="#6E1242" stroke-width="1.8"/>
`);

writeSvg('hair/hair-alt-spiky-wolf.svg', `
  <!-- Jagged spiky jet-black wolf cut -->
  <path d="M136 125 L112 108 L134 98 L122 76 L150 78 L156 54 L178 68 L200 46 L222 68 L244 54 L250 78 L278 76 L266 98 L288 108 L264 125 L278 165 L260 198 L268 238 L242 214 L245 135 C235 102, 165 102, 155 135 L158 214 L132 238 L140 198 L122 165 Z" fill="#18161C" stroke="#080709" stroke-width="2.5" stroke-linejoin="round"/>
  <!-- Choppy micro-bangs -->
  <path d="M152 118 L164 94 L176 116 L188 90 L200 118 L212 90 L224 116 L236 94 L248 118 C236 86, 164 86, 152 118 Z" fill="#23202A" stroke="#080709" stroke-width="2" stroke-linejoin="round"/>
`);

writeSvg('hair/hair-alt-crimson-bangs.svg', `
  <!-- Split dye obsidian + deep crimson -->
  <path d="M142 125 C120 160, 122 235, 134 286 L154 256 L154 135 Z" fill="#17141A" stroke="#050406" stroke-width="2.5"/>
  <path d="M258 125 C280 160, 278 235, 266 286 L246 256 L246 135 Z" fill="#8C1835" stroke="#2D0712" stroke-width="2.5"/>
  <path d="M144 126 C142 78, 175 64, 200 66 L200 102 C178 96, 156 108, 144 126 Z" fill="#17141A" stroke="#050406" stroke-width="2.5"/>
  <path d="M256 126 C258 78, 225 64, 200 66 L200 102 C222 96, 244 108, 256 126 Z" fill="#8C1835" stroke="#2D0712" stroke-width="2.5"/>
  <path d="M150 116 L168 128 L184 106 L200 124 L200 84 C174 84, 156 96, 150 116 Z" fill="#1E1A22" stroke="#050406" stroke-width="1.8"/>
  <path d="M250 116 L232 128 L216 106 L200 124 L200 84 C226 84, 244 96, 250 116 Z" fill="#A61F41" stroke="#2D0712" stroke-width="1.8"/>
`);

writeSvg('hair/hair-fairy-forest-curls.svg', `
  <defs>
    <linearGradient id="darkBrunette" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#4A2E20"/>
      <stop offset="100%" stop-color="#28170F"/>
    </linearGradient>
  </defs>
  <path d="M136 130 C110 175, 114 255, 110 340 C122 365, 146 355, 150 310 C152 245, 152 175, 154 130 Z" fill="url(#darkBrunette)" stroke="#1B0E08" stroke-width="2.5"/>
  <path d="M264 130 C290 175, 286 255, 290 340 C278 365, 254 355, 250 310 C248 245, 248 175, 246 130 Z" fill="url(#darkBrunette)" stroke="#1B0E08" stroke-width="2.5"/>
  <path d="M142 128 C142 75, 178 64, 200 68 C222 64, 258 75, 258 128 C246 100, 222 92, 200 96 C178 92, 154 100, 142 128 Z" fill="url(#darkBrunette)" stroke="#1B0E08" stroke-width="2.5"/>
`);

writeSvg('hair/hair-fairy-ash-tendrils.svg', `
  <path d="M140 125 C124 180, 128 245, 134 300 C142 296, 148 270, 150 220 Z" fill="#D5C4A1" stroke="#6E5D40" stroke-width="2.2"/>
  <path d="M260 125 C276 180, 272 245, 266 300 C258 296, 252 270, 250 220 Z" fill="#D5C4A1" stroke="#6E5D40" stroke-width="2.2"/>
  <path d="M144 128 C142 78, 176 64, 200 66 C224 64, 258 78, 256 128 C242 98, 220 92, 200 96 C180 92, 158 98, 144 128 Z" fill="#E3D4B5" stroke="#6E5D40" stroke-width="2.4"/>
  <!-- Tiny woven braid ties -->
  <circle cx="137" cy="245" r="4" fill="#6D7D57"/>
  <circle cx="263" cy="245" r="4" fill="#6D7D57"/>
`);

// ============================================================================
// TOPS (Shoulders x=150..250 y=254, Bust y=295, Waist x=170..230 y=358)
// ============================================================================
writeSvg('tops/top-y2k-rhinestone-cami.svg', `
  <defs>
    <linearGradient id="hotPink" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FF5EB8"/>
      <stop offset="100%" stop-color="#E1187C"/>
    </linearGradient>
  </defs>
  <!-- Spaghetti straps -->
  <line x1="166" y1="248" x2="168" y2="275" stroke="#FF5EB8" stroke-width="3.5"/>
  <line x1="234" y1="248" x2="232" y2="275" stroke="#FF5EB8" stroke-width="3.5"/>
  <!-- Sweetheart crop cami -->
  <path d="M162 272 Q182 284 200 278 Q218 284 238 272 L233 348 Q200 356 167 348 Z" fill="url(#hotPink)" stroke="#7E0A44" stroke-width="2.2"/>
  <!-- Rhinestone sparkles -->
  <g fill="#FFF5FA" opacity="0.9">
    <circle cx="182" cy="292" r="2.2"/><circle cx="195" cy="296" r="2"/><circle cx="206" cy="294" r="2.2"/><circle cx="220" cy="290" r="2"/>
    <circle cx="188" cy="306" r="2"/><circle cx="200" cy="310" r="2.5"/><circle cx="212" cy="306" r="2"/>
    <circle cx="192" cy="322" r="1.8"/><circle cx="208" cy="322" r="1.8"/>
  </g>
`);

writeSvg('tops/top-y2k-angel-babytee.svg', `
  <!-- Baby tee with cap sleeves -->
  <path d="M164 250 L144 264 L152 290 L166 284 L169 348 Q200 355 231 348 L234 284 L248 290 L256 264 L236 250 Q200 264 164 250 Z" fill="#FFB8DC" stroke="#9C2A65" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M178 260 Q200 272 222 260" stroke="#9C2A65" stroke-width="2"/>
  <!-- Angel wing graphic -->
  <path d="M200 296 C188 286, 176 294, 182 310 C190 306, 196 306, 200 314 C204 306, 210 306, 218 310 C224 294, 212 286, 200 296 Z" fill="#FFFFFF" stroke="#C83E88" stroke-width="1.5"/>
  <circle cx="200" cy="302" r="5" fill="#FF3D9A"/>
`);

writeSvg('tops/top-y2k-cyber-halter.svg', `
  <defs>
    <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F2F6FF"/>
      <stop offset="45%" stop-color="#B9C6DF"/>
      <stop offset="100%" stop-color="#7684A3"/>
    </linearGradient>
  </defs>
  <path d="M188 238 L166 286 L172 346 Q200 358 228 346 L234 286 L212 238 Z" fill="url(#chrome)" stroke="#3B455E" stroke-width="2.2"/>
  <circle cx="200" cy="272" r="7" fill="#FF6AC1" stroke="#3B455E" stroke-width="1.8"/>
`);

writeSvg('tops/top-alt-burgundy-corset.svg', `
  <defs>
    <linearGradient id="oxblood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#6B142C"/>
      <stop offset="100%" stop-color="#260812"/>
    </linearGradient>
  </defs>
  <line x1="168" y1="248" x2="168" y2="274" stroke="#181217" stroke-width="3.5"/>
  <line x1="232" y1="248" x2="232" y2="274" stroke="#181217" stroke-width="3.5"/>
  <path d="M162 272 Q180 284 200 278 Q220 284 238 272 L231 356 L200 366 L169 356 Z" fill="url(#oxblood)" stroke="#11090E" stroke-width="2.4"/>
  <!-- Black lace cups & corset boning -->
  <path d="M162 272 Q180 295 200 282 Q220 295 238 272 Q220 264 200 278 Q180 264 162 272 Z" fill="#171319" stroke="#080609" stroke-width="1.5"/>
  <line x1="184" y1="292" x2="184" y2="356" stroke="#120B10" stroke-width="1.8"/>
  <line x1="216" y1="292" x2="216" y2="356" stroke="#120B10" stroke-width="1.8"/>
  <path d="M193 292 L207 304 M207 292 L193 304 M193 310 L207 322 M207 310 L193 322 M193 328 L207 340 M207 328 L193 340" stroke="#C8BED0" stroke-width="1.3"/>
`);

writeSvg('tops/top-alt-mesh-stripes.svg', `
  <!-- Striped long-sleeve emo top -->
  <path d="M163 252 L140 266 L118 330 L146 378 L156 372 L134 330 L152 284 L167 282 L170 356 Q200 364 230 356 L233 282 L248 284 L268 338 L266 400 L278 400 L282 334 L258 266 L237 252 Q200 265 163 252 Z" fill="#1B1821" stroke="#0A080C" stroke-width="2.2" stroke-linejoin="round"/>
  <g stroke="#9E1B3B" stroke-width="5" opacity="0.9">
    <line x1="168" y1="285" x2="232" y2="285"/>
    <line x1="169" y1="303" x2="231" y2="303"/>
    <line x1="170" y1="321" x2="230" y2="321"/>
    <line x1="170" y1="339" x2="230" y2="339"/>
  </g>
`);

writeSvg('tops/top-alt-pentagram-knit.svg', `
  <path d="M164 252 L158 286 L169 354 Q200 362 231 354 L242 286 L236 252 Q200 266 164 252 Z" fill="#1A181F" stroke="#070609" stroke-width="2.4"/>
  <!-- Red graphic star -->
  <polygon points="200,284 206,302 225,302 210,313 215,331 200,320 185,331 190,313 175,302 194,302" fill="none" stroke="#C82348" stroke-width="2.4"/>
  <circle cx="200" cy="310" r="19" stroke="#C82348" stroke-width="1.6"/>
`);

writeSvg('tops/top-fairy-olive-tank.svg', `
  <path d="M166 252 L160 282 L169 350 Q200 358 231 350 L240 282 L234 252 L222 252 Q200 274 178 252 Z" fill="#636F4C" stroke="#2D3421" stroke-width="2.2"/>
  <!-- Dark beaded neckline studs -->
  <g fill="#2A2722">
    <circle cx="182" cy="272" r="2.2"/><circle cx="191" cy="278" r="2.4"/><circle cx="200" cy="280" r="2.6"/><circle cx="209" cy="278" r="2.4"/><circle cx="218" cy="272" r="2.2"/>
    <circle cx="187" cy="286" r="1.8"/><circle cx="200" cy="290" r="2"/><circle cx="213" cy="286" r="1.8"/>
  </g>
`);

writeSvg('tops/top-fairy-brown-lace-cami.svg', `
  <line x1="168" y1="248" x2="168" y2="275" stroke="#4D3525" stroke-width="3"/>
  <line x1="232" y1="248" x2="232" y2="275" stroke="#4D3525" stroke-width="3"/>
  <path d="M163 274 Q182 285 200 279 Q218 285 237 274 L232 350 Q200 360 168 350 Z" fill="#5F4332" stroke="#2D1C12" stroke-width="2.2"/>
  <path d="M163 274 Q182 292 200 282 Q218 292 237 274" stroke="#2D1C12" stroke-width="2.5" stroke-dasharray="3 2"/>
  <path d="M168 349 L176 355 L184 349 L192 355 L200 349 L208 355 L216 349 L224 355 L232 349" stroke="#2D1C12" stroke-width="1.8"/>
`);

writeSvg('tops/top-fairy-moth-tee.svg', `
  <path d="M163 250 L142 266 L150 294 L166 286 L168 354 Q200 362 232 354 L234 286 L250 294 L258 266 L237 250 Q200 264 163 250 Z" fill="#7D8669" stroke="#363B2A" stroke-width="2.2"/>
  <!-- Moth motif -->
  <ellipse cx="200" cy="308" rx="3.5" ry="12" fill="#2A261F"/>
  <path d="M198 302 C180 288, 174 304, 188 312 C180 318, 186 326, 198 314 Z" fill="#D9CEB8" stroke="#2A261F" stroke-width="1.4"/>
  <path d="M202 302 C220 288, 226 304, 212 312 C220 318, 214 326, 202 314 Z" fill="#D9CEB8" stroke="#2A261F" stroke-width="1.4"/>
`);

// ============================================================================
// BOTTOMS (Waist x=170..230 y=358, Hips x=154..246 y=405, Ankles y=665)
// ============================================================================
writeSvg('bottoms/bottom-y2k-lowrise-flares.svg', `
  <defs>
    <linearGradient id="denim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3C5882"/>
      <stop offset="60%" stop-color="#273D5E"/>
      <stop offset="100%" stop-color="#1E304B"/>
    </linearGradient>
  </defs>
  <path d="M163 386 Q200 398 237 386 L248 430 L256 680 L204 680 L200 475 L196 680 L144 680 L152 430 Z" fill="url(#denim)" stroke="#142033" stroke-width="2.4" stroke-linejoin="round"/>
  <!-- Waistband + silver chain belt -->
  <path d="M162 392 Q200 404 238 392" stroke="#9BAEC9" stroke-width="2" stroke-dasharray="4 2"/>
  <path d="M160 395 Q185 415 215 404 Q232 398 240 393" stroke="#E5E9F0" stroke-width="2.5" stroke-dasharray="3 2"/>
`);

writeSvg('bottoms/bottom-y2k-velour-mini.svg', `
  <path d="M164 378 Q200 388 236 378 L254 456 Q200 468 146 456 Z" fill="#FF59AE" stroke="#85134D" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M164 388 Q200 398 236 388" stroke="#FFC4E3" stroke-width="2"/>
`);

writeSvg('bottoms/bottom-alt-plaid-mini.svg', `
  <defs>
    <pattern id="plaidPattern" width="16" height="16" patternUnits="userSpaceOnUse">
      <rect width="16" height="16" fill="#2A1722"/>
      <rect x="0" y="6" width="16" height="4" fill="#8C1A36" opacity="0.8"/>
      <rect x="6" y="0" width="4" height="16" fill="#8C1A36" opacity="0.8"/>
      <line x1="0" y1="13" x2="16" y2="13" stroke="#D5CEDB" stroke-width="1"/>
      <line x1="13" y1="0" x2="13" y2="16" stroke="#D5CEDB" stroke-width="1"/>
    </pattern>
  </defs>
  <path d="M164 374 Q200 385 236 374 L256 462 L238 458 L234 464 L214 458 L200 464 L186 458 L166 464 L162 458 L144 462 Z" fill="url(#plaidPattern)" stroke="#0F090E" stroke-width="2.4" stroke-linejoin="round"/>
  <!-- Safety pins & hip chain -->
  <path d="M158 394 Q188 418 228 408" stroke="#D7D2DE" stroke-width="2.2" stroke-dasharray="3 2"/>
  <rect x="166" y="422" width="10" height="4" rx="2" stroke="#E8E4F0" stroke-width="1.5"/>
  <rect x="168" y="434" width="10" height="4" rx="2" stroke="#E8E4F0" stroke-width="1.5"/>
`);

writeSvg('bottoms/bottom-alt-bondage-cargos.svg', `
  <path d="M163 382 Q200 394 237 382 L250 436 L260 676 L205 676 L200 475 L195 676 L140 676 L150 436 Z" fill="#1D1B22" stroke="#08070B" stroke-width="2.4"/>
  <!-- Bondage straps & silver O-rings -->
  <path d="M148 470 L195 495 M252 470 L205 495 M145 548 L196 566 M255 548 L204 566" stroke="#363240" stroke-width="6"/>
  <circle cx="154" cy="445" r="4" stroke="#CFC9D8" stroke-width="2"/>
  <circle cx="246" cy="445" r="4" stroke="#CFC9D8" stroke-width="2"/>
`);

writeSvg('bottoms/bottom-fairy-moss-asym-skirt.svg', `
  <path d="M164 374 Q200 386 236 374 L268 588 L226 562 L198 618 L170 572 L134 596 Z" fill="#46543A" stroke="#1E2518" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M164 388 L254 550 L210 540 L185 594 L148 552 Z" fill="#2A3027" opacity="0.65"/>
`);

writeSvg('bottoms/bottom-fairy-olive-cargos.svg', `
  <path d="M162 384 Q200 396 238 384 L250 436 L258 676 L204 676 L200 476 L196 676 L142 676 L150 436 Z" fill="#5D6B48" stroke="#28301E" stroke-width="2.4"/>
  <rect x="142" y="486" width="22" height="38" rx="4" fill="#4E5B3C" stroke="#28301E" stroke-width="1.8"/>
  <rect x="236" y="486" width="22" height="38" rx="4" fill="#4E5B3C" stroke="#28301E" stroke-width="1.8"/>
`);

// ============================================================================
// DRESSES
// ============================================================================
writeSvg('dresses/dress-y2k-satin-slip.svg', `
  <line x1="168" y1="248" x2="168" y2="274" stroke="#FF5EB8" stroke-width="3"/>
  <line x1="232" y1="248" x2="232" y2="274" stroke="#FF5EB8" stroke-width="3"/>
  <path d="M162 272 Q180 284 200 278 Q220 284 238 272 L233 356 L258 468 Q200 482 142 468 L167 356 Z" fill="#A6C8FF" stroke="#365A96" stroke-width="2.2"/>
  <path d="M162 272 Q180 294 200 280 Q220 294 238 272" stroke="#FF5EB8" stroke-width="3"/>
  <path d="M142 468 Q200 482 258 468" stroke="#FF5EB8" stroke-width="4" stroke-dasharray="4 3"/>
`);

writeSvg('dresses/dress-alt-velvet-lace.svg', `
  <path d="M163 252 L140 268 L120 338 L142 360 L158 292 L166 286 L168 356 L138 476 L164 494 L182 472 L200 492 L218 472 L236 494 L262 476 L232 356 L234 286 L242 292 L258 360 L280 338 L260 268 L237 252 Q200 278 163 252 Z" fill="#18141D" stroke="#060408" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M168 356 L232 356" stroke="#8C1A36" stroke-width="3"/>
`);

writeSvg('dresses/dress-fairy-mauve-slip.svg', `
  <line x1="168" y1="248" x2="168" y2="276" stroke="#4D353C" stroke-width="2.8"/>
  <line x1="232" y1="248" x2="232" y2="276" stroke="#4D353C" stroke-width="2.8"/>
  <path d="M163 274 Q200 288 237 274 L231 356 L266 530 L226 502 L200 546 L174 502 L134 530 L169 356 Z" fill="#9E7983" stroke="#432C33" stroke-width="2.2" stroke-linejoin="round"/>
`);

// ============================================================================
// OUTERWEAR
// ============================================================================
writeSvg('outerwear/outer-y2k-pink-velour-zip.svg', `
  <!-- Open cropped pink velour hoodie -->
  <path d="M158 250 L138 264 L116 334 L144 382 L156 376 L136 332 L154 282 L168 282 L168 350 L186 350 L186 264 Z" fill="#FF3D9A" stroke="#7A0C44" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M242 250 L262 264 L284 334 L274 392 L262 390 L266 336 L246 282 L232 282 L232 350 L214 350 L214 264 Z" fill="#FF3D9A" stroke="#7A0C44" stroke-width="2.2" stroke-linejoin="round"/>
`);

writeSvg('outerwear/outer-alt-studded-vest.svg', `
  <path d="M158 250 L148 288 L162 292 L164 360 L185 360 L186 254 Z" fill="#222530" stroke="#090A0E" stroke-width="2.2"/>
  <path d="M242 250 L252 288 L238 292 L236 360 L215 360 L214 254 Z" fill="#222530" stroke="#090A0E" stroke-width="2.2"/>
  <g fill="#E0DCE8">
    <circle cx="170" cy="270" r="2.2"/><circle cx="170" cy="285" r="2.2"/><circle cx="170" cy="300" r="2.2"/>
    <circle cx="230" cy="270" r="2.2"/><circle cx="230" cy="285" r="2.2"/><circle cx="230" cy="300" r="2.2"/>
  </g>
`);

writeSvg('outerwear/outer-fairy-moss-cardigan.svg', `
  <!-- Open distressed olive knit cardigan -->
  <path d="M158 250 L138 264 L118 334 L144 382 L156 376 L136 332 L154 282 L166 282 L162 416 L186 416 L186 260 Z" fill="#637049" stroke="#28301B" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M242 250 L262 264 L282 334 L274 394 L262 392 L266 336 L246 282 L234 282 L238 416 L214 416 L214 260 Z" fill="#637049" stroke="#28301B" stroke-width="2.2" stroke-linejoin="round"/>
  <!-- Distressed knit lines -->
  <path d="M168 380 L180 380 M170 392 L182 392 M220 375 L232 375 M218 390 L230 390" stroke="#3B4429" stroke-width="1.8"/>
`);

// ============================================================================
// SHOES (Ankles at y=665, Feet x=150..186 & x=214..250, y=665..735)
// ============================================================================
writeSvg('shoes/shoes-y2k-pink-platforms.svg', `
  <!-- Left platform heel -->
  <path d="M156 672 L185 672 L188 708 L178 730 L150 730 L152 700 Z" fill="#FF3D9A" stroke="#6E0A3C" stroke-width="2.2" stroke-linejoin="round"/>
  <rect x="150" y="716" width="36" height="14" rx="4" fill="#D41772" stroke="#6E0A3C" stroke-width="2"/>
  <!-- Right platform heel -->
  <path d="M215 672 L244 672 L248 700 L250 730 L222 730 L212 708 Z" fill="#FF3D9A" stroke="#6E0A3C" stroke-width="2.2" stroke-linejoin="round"/>
  <rect x="214" y="716" width="36" height="14" rx="4" fill="#D41772" stroke="#6E0A3C" stroke-width="2"/>
`);

writeSvg('shoes/shoes-y2k-flipflops.svg', `
  <rect x="148" y="706" width="38" height="24" rx="6" fill="#1E1A22" stroke="#08060A" stroke-width="2"/>
  <path d="M152 706 L167 688 L182 706" stroke="#FF59AE" stroke-width="5" stroke-linecap="round"/>
  <rect x="214" y="706" width="38" height="24" rx="6" fill="#1E1A22" stroke="#08060A" stroke-width="2"/>
  <path d="M218 706 L233 688 L248 706" stroke="#FF59AE" stroke-width="5" stroke-linecap="round"/>
`);

writeSvg('shoes/shoes-alt-buckle-boots.svg', `
  <!-- Left chunky multi-buckle boot -->
  <path d="M153 585 L188 585 L190 712 L188 732 L148 732 L150 698 Z" fill="#1B1920" stroke="#070609" stroke-width="2.4" stroke-linejoin="round"/>
  <rect x="148" y="718" width="42" height="14" rx="3" fill="#0E0D11" stroke="#070609" stroke-width="2"/>
  <rect x="153" y="610" width="35" height="6" fill="#2E2B36" stroke="#D5CEDE" stroke-width="1.3"/>
  <rect x="152" y="638" width="36" height="6" fill="#2E2B36" stroke="#D5CEDE" stroke-width="1.3"/>
  <rect x="151" y="666" width="37" height="6" fill="#2E2B36" stroke="#D5CEDE" stroke-width="1.3"/>
  <!-- Right chunky multi-buckle boot -->
  <path d="M212 585 L247 585 L250 698 L252 732 L212 732 L210 712 Z" fill="#1B1920" stroke="#070609" stroke-width="2.4" stroke-linejoin="round"/>
  <rect x="210" y="718" width="42" height="14" rx="3" fill="#0E0D11" stroke="#070609" stroke-width="2"/>
  <rect x="212" y="610" width="35" height="6" fill="#2E2B36" stroke="#D5CEDE" stroke-width="1.3"/>
  <rect x="212" y="638" width="36" height="6" fill="#2E2B36" stroke="#D5CEDE" stroke-width="1.3"/>
  <rect x="212" y="666" width="37" height="6" fill="#2E2B36" stroke="#D5CEDE" stroke-width="1.3"/>
`);

writeSvg('shoes/shoes-fairy-brown-boots.svg', `
  <path d="M154 610 L187 610 L190 712 L188 732 L149 732 L150 698 Z" fill="#63402A" stroke="#2D1B10" stroke-width="2.3" stroke-linejoin="round"/>
  <rect x="148" y="718" width="41" height="14" rx="4" fill="#3B2518" stroke="#22130B" stroke-width="2"/>
  <path d="M164 624 L176 632 M176 624 L164 632 M164 644 L176 652 M176 644 L164 652 M164 664 L176 672 M176 664 L164 672" stroke="#D4C2A8" stroke-width="1.5"/>
  <path d="M213 610 L246 610 L250 698 L251 732 L212 732 L210 712 Z" fill="#63402A" stroke="#2D1B10" stroke-width="2.3" stroke-linejoin="round"/>
  <rect x="211" y="718" width="41" height="14" rx="4" fill="#3B2518" stroke="#22130B" stroke-width="2"/>
  <path d="M224 624 L236 632 M236 624 L224 632 M224 644 L236 652 M236 644 L224 652 M224 664 L236 672 M236 664 L224 672" stroke="#D4C2A8" stroke-width="1.5"/>
`);

// ============================================================================
// ACCESSORIES
// ============================================================================
writeSvg('accessories/acc-y2k-tinted-shades.svg', `
  <!-- Pink tinted shades pushed onto forehead/hairline -->
  <path d="M156 98 Q176 90 194 98 Q194 116 175 116 Q156 116 156 98 Z" fill="#FF6AC1" fill-opacity="0.7" stroke="#FFD6EE" stroke-width="2.5"/>
  <path d="M206 98 Q224 90 244 98 Q244 116 225 116 Q206 116 206 98 Z" fill="#FF6AC1" fill-opacity="0.7" stroke="#FFD6EE" stroke-width="2.5"/>
  <line x1="194" y1="100" x2="206" y2="100" stroke="#FFD6EE" stroke-width="2.5"/>
`);

writeSvg('accessories/acc-y2k-baguette-bag.svg', `
  <!-- Baguette purse held by right hand near (276, 412) -->
  <path d="M266 406 C262 375, 290 375, 288 406" stroke="#FF6EC0" stroke-width="3.5" fill="none"/>
  <path d="M254 406 L298 406 L304 452 Q276 462 248 452 Z" fill="#FF48A5" stroke="#7A0B44" stroke-width="2.2" stroke-linejoin="round"/>
  <rect x="272" y="424" width="10" height="7" rx="2" fill="#FFF0F8"/>
`);

writeSvg('accessories/acc-alt-choker-cross.svg', `
  <!-- Studded choker -->
  <path d="M185 232 Q200 240 215 232" stroke="#15121A" stroke-width="7" stroke-linecap="round"/>
  <circle cx="192" cy="235" r="2" fill="#E3DCEB"/>
  <circle cx="200" cy="236" r="2" fill="#E3DCEB"/>
  <circle cx="208" cy="235" r="2" fill="#E3DCEB"/>
  <!-- Cross earrings -->
  <g stroke="#E3DCEB" stroke-width="2" stroke-linecap="round">
    <line x1="149" y1="160" x2="149" y2="178"/><line x1="143" y1="166" x2="155" y2="166"/>
    <line x1="251" y1="160" x2="251" y2="178"/><line x1="245" y1="166" x2="257" y2="166"/>
  </g>
`);

writeSvg('accessories/acc-alt-heart-bag.svg', `
  <path d="M268 406 C264 375, 290 375, 288 406" stroke="#18131B" stroke-width="3.2" fill="none"/>
  <path d="M276 448 C252 432, 246 406, 263 402 C271 400, 276 408, 276 412 C276 408, 281 400, 289 402 C306 406, 300 432, 276 448 Z" fill="#1D1722" stroke="#08060A" stroke-width="2.2"/>
  <line x1="276" y1="418" x2="276" y2="432" stroke="#D5CEDB" stroke-width="1.8"/>
  <line x1="271" y1="423" x2="281" y2="423" stroke="#D5CEDB" stroke-width="1.8"/>
`);

writeSvg('accessories/acc-fairy-moth-necklace.svg', `
  <path d="M185 242 Q200 270 215 242" stroke="#B7B0A4" stroke-width="1.6" fill="none"/>
  <ellipse cx="200" cy="264" rx="2.5" ry="6" fill="#474139"/>
  <path d="M198 261 C188 254, 186 263, 196 266 Z" fill="#C7BFA9" stroke="#3B352D" stroke-width="1"/>
  <path d="M202 261 C212 254, 214 263, 204 266 Z" fill="#C7BFA9" stroke="#3B352D" stroke-width="1"/>
`);

writeSvg('accessories/acc-fairy-moon-pins.svg', `
  <path d="M236 108 A8 8 0 1 0 245 120 A6 6 0 1 1 236 108 Z" fill="#DDE2EB" stroke="#4D525C" stroke-width="1.2"/>
  <line x1="158" y1="108" x2="172" y2="115" stroke="#DDE2EB" stroke-width="2.4" stroke-linecap="round"/>
`);

console.log('Generated all SVG dress-up game assets successfully.');
