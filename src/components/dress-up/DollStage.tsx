import {
  DOLL_CANVAS,
  GAME_ITEMS,
  SKIN_TONES,
  type DollOutfitState,
  type GameItem,
} from '../../../shared/gameCatalog';

interface DollStageProps {
  outfit: DollOutfitState;
  compact?: boolean;
}

export function DollStage({ outfit, compact = false }: DollStageProps) {
  const skin = SKIN_TONES.find((s) => s.id === outfit.skinTone) ?? SKIN_TONES[1];

  const equippedIds = [
    outfit.hairId,
    outfit.shoesId,
    outfit.bottomId,
    outfit.dressId,
    outfit.topId,
    outfit.outerwearId,
    outfit.accessoryNeckId,
    outfit.accessoryBagId,
    outfit.accessoryHeadId,
  ].filter((id): id is string => Boolean(id));

  const equippedItems: GameItem[] = equippedIds
    .map((id) => GAME_ITEMS.find((item) => item.id === id))
    .filter((item): item is GameItem => Boolean(item))
    .sort((a, b) => a.zIndex - b.zIndex);

  const hairItem = equippedItems.find((i) => i.layer === 'hair');
  const overBodyItems = equippedItems.filter((i) => i.layer !== 'hair');

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: compact ? '210px' : '370px',
        aspectRatio: `${DOLL_CANVAS.width} / ${DOLL_CANVAS.height}`,
        marginInline: 'auto',
        borderRadius: '20px',
        background:
          'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.92) 0%, rgba(255,226,242,0.52) 60%, rgba(240,210,232,0.35) 100%)',
        border: '2px solid var(--border-color)',
        overflow: 'hidden',
        userSelect: 'none',
      }}
      aria-label="Interactive 2D fashion doll preview"
    >
      {/* Hair Layer (zIndex 25 so crown & bangs sit cleanly over forehead while framing face) */}
      {hairItem && (
        <img
          src={hairItem.assetPath}
          alt={hairItem.name}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            zIndex: 25,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Original Bratz-Inspired 2D Fashion Doll Base SVG */}
      <svg
        viewBox={`0 0 ${DOLL_CANVAS.width} ${DOLL_CANVAS.height}`}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 20,
          pointerEvents: 'none',
        }}
        role="img"
        aria-label={`Fashion doll base with ${skin.label} skin tone`}
      >
        <defs>
          <radialGradient id="dollBlush" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF6B9E" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#FF6B9E" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="200" cy="735" rx="74" ry="12" fill="rgba(40,12,30,0.16)" />

        {/* Left Arm (hand on hip pose) */}
        <path
          d="M156 258 C134 282, 120 322, 124 338 C128 354, 148 378, 158 386 L166 376 C158 368, 144 345, 142 332 C140 318, 154 288, 166 270 Z"
          fill={skin.baseHex}
          stroke="#2A121C"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Right Arm (graceful drop for holding purse) */}
        <path
          d="M244 258 C264 285, 276 322, 278 352 C280 378, 278 398, 276 414 L265 410 C266 392, 266 370, 262 346 C256 318, 245 288, 234 270 Z"
          fill={skin.baseHex}
          stroke="#2A121C"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Legs */}
        <path
          d="M158 408 C150 475, 154 530, 160 572 C164 615, 160 660, 158 708 C158 720, 182 720, 184 708 C185 660, 189 610, 191 568 C194 522, 198 475, 200 442 C202 475, 206 522, 209 568 C211 610, 215 660, 216 708 C218 720, 242 720, 242 708 C240 660, 236 615, 240 572 C246 530, 250 475, 242 408 Z"
          fill={skin.baseHex}
          stroke="#2A121C"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Subtle knee highlights */}
        <ellipse cx="176" cy="560" rx="6" ry="9" fill={skin.shadowHex} opacity="0.45" />
        <ellipse cx="224" cy="560" rx="6" ry="9" fill={skin.shadowHex} opacity="0.45" />

        {/* Torso & Hips */}
        <path
          d="M164 252 C154 256, 154 274, 162 292 C168 310, 172 338, 170 356 C164 378, 154 398, 156 416 C164 432, 184 440, 200 440 C216 440, 236 432, 244 416 C246 398, 236 378, 230 356 C228 338, 232 310, 238 292 C246 274, 246 256, 236 252 Q200 264 164 252 Z"
          fill={skin.baseHex}
          stroke="#2A121C"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Base Doll Undergarment Layer (stays hidden under clothes) */}
        <path
          d="M163 276 Q200 288 237 276 L232 308 Q200 315 168 308 Z"
          fill="#F9D5E5"
          stroke="#C27E9E"
          strokeWidth="1.3"
        />
        <path
          d="M158 394 Q200 406 242 394 L232 426 Q200 436 168 426 Z"
          fill="#F9D5E5"
          stroke="#C27E9E"
          strokeWidth="1.3"
        />

        {/* Neck & Collarbone */}
        <path
          d="M188 198 L187 254 Q200 262 213 254 L212 198 Z"
          fill={skin.baseHex}
          stroke="#2A121C"
          strokeWidth="2.2"
        />
        <path d="M188 210 Q200 222 212 210" fill={skin.shadowHex} opacity="0.55" />

        {/* Ears */}
        <ellipse cx="149" cy="154" rx="6" ry="11" fill={skin.baseHex} stroke="#2A121C" strokeWidth="2" />
        <ellipse cx="251" cy="154" rx="6" ry="11" fill={skin.baseHex} stroke="#2A121C" strokeWidth="2" />

        {/* Stylized Bratz-Inspired Head */}
        <path
          d="M150 132 C150 96, 174 82, 200 82 C226 82, 250 96, 250 132 C250 166, 234 202, 200 205 C166 202, 150 166, 150 132 Z"
          fill={skin.baseHex}
          stroke="#2A121C"
          strokeWidth="2.4"
        />

        {/* Editorial Blush */}
        <ellipse cx="168" cy="162" rx="14" ry="8" fill="url(#dollBlush)" />
        <ellipse cx="232" cy="162" rx="14" ry="8" fill="url(#dollBlush)" />

        {/* Expressive Arched Brows */}
        <path d="M160 123 Q174 114 188 122" stroke="#2B1419" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d="M212 122 Q226 114 240 123" stroke="#2B1419" strokeWidth="3.2" strokeLinecap="round" fill="none" />

        {/* Large Almond Eyes with Winged Eyeliner & Glossy Catchlights */}
        {/* Left Eye */}
        <path d="M158 139 Q174 127 190 139 Q174 152 158 139 Z" fill="#FFFFFF" stroke="#180A12" strokeWidth="2" />
        <circle cx="174" cy="139" r="7.5" fill="#5E3524" />
        <circle cx="174" cy="139" r="4" fill="#170B10" />
        <circle cx="177" cy="136" r="2.3" fill="#FFFFFF" />
        <circle cx="171" cy="142" r="1.2" fill="#FFFFFF" />
        <path d="M153 136 Q173 125 191 139" stroke="#180A12" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <path d="M158 138 L150 131" stroke="#180A12" strokeWidth="2.6" strokeLinecap="round" />

        {/* Right Eye */}
        <path d="M210 139 Q226 127 242 139 Q226 152 210 139 Z" fill="#FFFFFF" stroke="#180A12" strokeWidth="2" />
        <circle cx="226" cy="139" r="7.5" fill="#5E3524" />
        <circle cx="226" cy="139" r="4" fill="#170B10" />
        <circle cx="229" cy="136" r="2.3" fill="#FFFFFF" />
        <circle cx="223" cy="142" r="1.2" fill="#FFFFFF" />
        <path d="M209 139 Q227 125 247 136" stroke="#180A12" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <path d="M242 138 L250 131" stroke="#180A12" strokeWidth="2.6" strokeLinecap="round" />

        {/* Sculpted Nose */}
        <path d="M196 156 Q200 161 204 156" stroke={skin.shadowHex} strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* Full Glossy Lips */}
        <path
          d="M182 175 Q191 168 200 172 Q209 168 218 175 Q209 180 200 179 Q191 180 182 175 Z"
          fill="#C24672"
          stroke="#5C132D"
          strokeWidth="1.5"
        />
        <path
          d="M183 176 Q200 191 217 176 Q200 180 183 176 Z"
          fill="#DF5E8D"
          stroke="#5C132D"
          strokeWidth="1.5"
        />
        {/* Lip Gloss Shine */}
        <ellipse cx="200" cy="182" rx="6" ry="1.8" fill="#FFD6E7" opacity="0.85" />
      </svg>

      {/* Layered Clothing, Shoes, Hair-Front & Accessories in Exact Z-Index Order */}
      {overBodyItems.map((item) => (
        <img
          key={item.id}
          src={item.assetPath}
          alt={item.name}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            zIndex: item.zIndex,
            pointerEvents: 'none',
          }}
        />
      ))}
    </div>
  );
}
