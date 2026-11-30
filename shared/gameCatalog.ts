import type { AestheticId } from './catalog';

export type GameCategory =
  | 'hair'
  | 'top'
  | 'bottom'
  | 'dress'
  | 'outerwear'
  | 'shoes'
  | 'accessory';

export type GameLayer =
  | 'hair'
  | 'shoes'
  | 'bottom'
  | 'dress'
  | 'top'
  | 'outerwear'
  | 'accessory_neck'
  | 'accessory_bag'
  | 'accessory_head';

export interface SkinToneOption {
  id: string;
  label: string;
  baseHex: string;
  shadowHex: string;
  highlightHex: string;
}

export interface GameItem {
  id: string;
  name: string;
  aesthetic: AestheticId;
  category: GameCategory;
  layer: GameLayer;
  zIndex: number;
  assetPath: string;
  unlockTier: 'free' | 'post_purchase';
  tags: string[];
  active: boolean;
}

export const DOLL_CANVAS = {
  width: 400,
  height: 760,
  anchors: {
    headCenter: { x: 200, y: 155 },
    neck: { x: 200, y: 245 },
    shoulders: { x: 200, y: 270 },
    waist: { x: 200, y: 390 },
    hips: { x: 200, y: 440 },
    feet: { x: 200, y: 690 },
  },
} as const;

export const SKIN_TONES: SkinToneOption[] = [
  {
    id: 'porcelain',
    label: 'Porcelain',
    baseHex: '#FCE7DE',
    shadowHex: '#E8BEB0',
    highlightHex: '#FFF6F2',
  },
  {
    id: 'peach',
    label: 'Warm Peach',
    baseHex: '#F4CEB6',
    shadowHex: '#D8A286',
    highlightHex: '#FFE4D3',
  },
  {
    id: 'olive',
    label: 'Golden Olive',
    baseHex: '#DFB189',
    shadowHex: '#BA855E',
    highlightHex: '#F2CCA8',
  },
  {
    id: 'caramel',
    label: 'Caramel',
    baseHex: '#C58A5E',
    shadowHex: '#9A623B',
    highlightHex: '#DDA478',
  },
  {
    id: 'chestnut',
    label: 'Rich Chestnut',
    baseHex: '#8E5637',
    shadowHex: '#663820',
    highlightHex: '#AD704D',
  },
  {
    id: 'espresso',
    label: 'Deep Espresso',
    baseHex: '#5C3422',
    shadowHex: '#3B1E12',
    highlightHex: '#7A4933',
  },
];

export const GAME_ITEMS: GameItem[] = [
  // ================= HAIR =================
  {
    id: 'hair-y2k-caramel-waves',
    name: 'Caramel Blowout Waves',
    aesthetic: 'y2k',
    category: 'hair',
    layer: 'hair',
    zIndex: 30,
    assetPath: '/game/hair/hair-y2k-caramel-waves.svg',
    unlockTier: 'free',
    tags: ['waves', 'glam', 'blonde'],
    active: true,
  },
  {
    id: 'hair-y2k-space-buns',
    name: 'Pink-Streaked Spiky Buns',
    aesthetic: 'y2k',
    category: 'hair',
    layer: 'hair',
    zIndex: 30,
    assetPath: '/game/hair/hair-y2k-space-buns.svg',
    unlockTier: 'free',
    tags: ['buns', 'cyber', 'pink'],
    active: true,
  },
  {
    id: 'hair-alt-spiky-wolf',
    name: 'Jet Black Shaggy Mullet',
    aesthetic: 'alternative',
    category: 'hair',
    layer: 'hair',
    zIndex: 30,
    assetPath: '/game/hair/hair-alt-spiky-wolf.svg',
    unlockTier: 'free',
    tags: ['shag', 'punk', 'black'],
    active: true,
  },
  {
    id: 'hair-alt-crimson-bangs',
    name: 'Obsidian & Crimson Split Cut',
    aesthetic: 'alternative',
    category: 'hair',
    layer: 'hair',
    zIndex: 30,
    assetPath: '/game/hair/hair-alt-crimson-bangs.svg',
    unlockTier: 'post_purchase',
    tags: ['emo', 'split-dye', 'bangs'],
    active: true,
  },
  {
    id: 'hair-fairy-forest-curls',
    name: 'Long Chestnut Woodland Waves',
    aesthetic: 'fairycore',
    category: 'hair',
    layer: 'hair',
    zIndex: 30,
    assetPath: '/game/hair/hair-fairy-forest-curls.svg',
    unlockTier: 'free',
    tags: ['long', 'earthy', 'waves'],
    active: true,
  },
  {
    id: 'hair-fairy-ash-tendrils',
    name: 'Ash Blonde Mossy Braids',
    aesthetic: 'fairycore',
    category: 'hair',
    layer: 'hair',
    zIndex: 30,
    assetPath: '/game/hair/hair-fairy-ash-tendrils.svg',
    unlockTier: 'post_purchase',
    tags: ['braids', 'blonde', 'fairy'],
    active: true,
  },

  // ================= TOPS =================
  {
    id: 'top-y2k-rhinestone-cami',
    name: 'Hot Pink Rhinestone Cami',
    aesthetic: 'y2k',
    category: 'top',
    layer: 'top',
    zIndex: 70,
    assetPath: '/game/tops/top-y2k-rhinestone-cami.svg',
    unlockTier: 'free',
    tags: ['mcbling', 'pink', 'sparkle'],
    active: true,
  },
  {
    id: 'top-y2k-angel-babytee',
    name: 'Blush Angel Baby Tee',
    aesthetic: 'y2k',
    category: 'top',
    layer: 'top',
    zIndex: 70,
    assetPath: '/game/tops/top-y2k-angel-babytee.svg',
    unlockTier: 'free',
    tags: ['baby-tee', 'graphic', 'pink'],
    active: true,
  },
  {
    id: 'top-y2k-cyber-halter',
    name: 'Metallic Silver Cyber Halter',
    aesthetic: 'y2k',
    category: 'top',
    layer: 'top',
    zIndex: 70,
    assetPath: '/game/tops/top-y2k-cyber-halter.svg',
    unlockTier: 'post_purchase',
    tags: ['cyber', 'silver', 'halter'],
    active: true,
  },
  {
    id: 'top-alt-burgundy-corset',
    name: 'Black Lace & Oxblood Corset',
    aesthetic: 'alternative',
    category: 'top',
    layer: 'top',
    zIndex: 70,
    assetPath: '/game/tops/top-alt-burgundy-corset.svg',
    unlockTier: 'free',
    tags: ['goth', 'corset', 'lace'],
    active: true,
  },
  {
    id: 'top-alt-mesh-stripes',
    name: 'Striped Emo Long-Sleeve & Mesh',
    aesthetic: 'alternative',
    category: 'top',
    layer: 'top',
    zIndex: 70,
    assetPath: '/game/tops/top-alt-mesh-stripes.svg',
    unlockTier: 'free',
    tags: ['emo', 'stripes', 'mesh'],
    active: true,
  },
  {
    id: 'top-alt-pentagram-knit',
    name: 'Distressed Studded Punk Tank',
    aesthetic: 'alternative',
    category: 'top',
    layer: 'top',
    zIndex: 70,
    assetPath: '/game/tops/top-alt-pentagram-knit.svg',
    unlockTier: 'post_purchase',
    tags: ['punk', 'studded', 'black'],
    active: true,
  },
  {
    id: 'top-fairy-olive-tank',
    name: 'Olive Studded Ribbed Tank',
    aesthetic: 'fairycore',
    category: 'top',
    layer: 'top',
    zIndex: 70,
    assetPath: '/game/tops/top-fairy-olive-tank.svg',
    unlockTier: 'free',
    tags: ['olive', 'fairy-grunge', 'studded'],
    active: true,
  },
  {
    id: 'top-fairy-brown-lace-cami',
    name: 'Bark Brown Lace Cami',
    aesthetic: 'fairycore',
    category: 'top',
    layer: 'top',
    zIndex: 70,
    assetPath: '/game/tops/top-fairy-brown-lace-cami.svg',
    unlockTier: 'free',
    tags: ['brown', 'lace', 'earthy'],
    active: true,
  },
  {
    id: 'top-fairy-moth-tee',
    name: 'Faded Moss Moth Graphic Tee',
    aesthetic: 'fairycore',
    category: 'top',
    layer: 'top',
    zIndex: 70,
    assetPath: '/game/tops/top-fairy-moth-tee.svg',
    unlockTier: 'post_purchase',
    tags: ['moth', 'grunge', 'moss'],
    active: true,
  },

  // ================= BOTTOMS =================
  {
    id: 'bottom-y2k-lowrise-flares',
    name: 'Low-Rise Chain-Belt Flares',
    aesthetic: 'y2k',
    category: 'bottom',
    layer: 'bottom',
    zIndex: 50,
    assetPath: '/game/bottoms/bottom-y2k-lowrise-flares.svg',
    unlockTier: 'free',
    tags: ['denim', 'flares', 'chain'],
    active: true,
  },
  {
    id: 'bottom-y2k-velour-mini',
    name: 'Bubblegum Velour Mini Skirt',
    aesthetic: 'y2k',
    category: 'bottom',
    layer: 'bottom',
    zIndex: 50,
    assetPath: '/game/bottoms/bottom-y2k-velour-mini.svg',
    unlockTier: 'free',
    tags: ['velour', 'mini', 'pink'],
    active: true,
  },
  {
    id: 'bottom-alt-plaid-mini',
    name: 'Safety-Pin Tartan Mini Skirt',
    aesthetic: 'alternative',
    category: 'bottom',
    layer: 'bottom',
    zIndex: 50,
    assetPath: '/game/bottoms/bottom-alt-plaid-mini.svg',
    unlockTier: 'free',
    tags: ['punk', 'plaid', 'chains'],
    active: true,
  },
  {
    id: 'bottom-alt-bondage-cargos',
    name: 'Strapped Black Bondage Cargos',
    aesthetic: 'alternative',
    category: 'bottom',
    layer: 'bottom',
    zIndex: 50,
    assetPath: '/game/bottoms/bottom-alt-bondage-cargos.svg',
    unlockTier: 'free',
    tags: ['cargos', 'straps', 'goth'],
    active: true,
  },
  {
    id: 'bottom-fairy-moss-asym-skirt',
    name: 'Moss & Charcoal Layered Midi',
    aesthetic: 'fairycore',
    category: 'bottom',
    layer: 'bottom',
    zIndex: 50,
    assetPath: '/game/bottoms/bottom-fairy-moss-asym-skirt.svg',
    unlockTier: 'free',
    tags: ['asymmetrical', 'moss', 'midi'],
    active: true,
  },
  {
    id: 'bottom-fairy-olive-cargos',
    name: 'Faded Olive Parachute Cargos',
    aesthetic: 'fairycore',
    category: 'bottom',
    layer: 'bottom',
    zIndex: 50,
    assetPath: '/game/bottoms/bottom-fairy-olive-cargos.svg',
    unlockTier: 'free',
    tags: ['olive', 'cargos', 'grunge'],
    active: true,
  },

  // ================= DRESSES =================
  {
    id: 'dress-y2k-satin-slip',
    name: 'Baby Blue & Pink Trim Satin Slip',
    aesthetic: 'y2k',
    category: 'dress',
    layer: 'dress',
    zIndex: 60,
    assetPath: '/game/dresses/dress-y2k-satin-slip.svg',
    unlockTier: 'free',
    tags: ['slip', 'satin', 'y2k'],
    active: true,
  },
  {
    id: 'dress-alt-velvet-lace',
    name: 'Goth Bell-Sleeve Lace Mini Dress',
    aesthetic: 'alternative',
    category: 'dress',
    layer: 'dress',
    zIndex: 60,
    assetPath: '/game/dresses/dress-alt-velvet-lace.svg',
    unlockTier: 'free',
    tags: ['goth', 'velvet', 'bell-sleeve'],
    active: true,
  },
  {
    id: 'dress-fairy-mauve-slip',
    name: 'Dusty Mauve Handkerchief Dress',
    aesthetic: 'fairycore',
    category: 'dress',
    layer: 'dress',
    zIndex: 60,
    assetPath: '/game/dresses/dress-fairy-mauve-slip.svg',
    unlockTier: 'post_purchase',
    tags: ['mauve', 'fairy', 'lace'],
    active: true,
  },

  // ================= OUTERWEAR =================
  {
    id: 'outer-y2k-pink-velour-zip',
    name: 'Hot Pink Velour Cropped Zip',
    aesthetic: 'y2k',
    category: 'outerwear',
    layer: 'outerwear',
    zIndex: 80,
    assetPath: '/game/outerwear/outer-y2k-pink-velour-zip.svg',
    unlockTier: 'post_purchase',
    tags: ['velour', 'hoodie', 'mcbling'],
    active: true,
  },
  {
    id: 'outer-alt-studded-vest',
    name: 'Studded Distressed Denim Vest',
    aesthetic: 'alternative',
    category: 'outerwear',
    layer: 'outerwear',
    zIndex: 80,
    assetPath: '/game/outerwear/outer-alt-studded-vest.svg',
    unlockTier: 'free',
    tags: ['punk', 'denim', 'studs'],
    active: true,
  },
  {
    id: 'outer-fairy-moss-cardigan',
    name: 'Distressed Olive Knit Cardigan',
    aesthetic: 'fairycore',
    category: 'outerwear',
    layer: 'outerwear',
    zIndex: 80,
    assetPath: '/game/outerwear/outer-fairy-moss-cardigan.svg',
    unlockTier: 'free',
    tags: ['cardigan', 'olive', 'knit'],
    active: true,
  },

  // ================= SHOES =================
  {
    id: 'shoes-y2k-pink-platforms',
    name: 'Glossy Pink Platform Heels',
    aesthetic: 'y2k',
    category: 'shoes',
    layer: 'shoes',
    zIndex: 40,
    assetPath: '/game/shoes/shoes-y2k-pink-platforms.svg',
    unlockTier: 'free',
    tags: ['platforms', 'pink', 'heels'],
    active: true,
  },
  {
    id: 'shoes-y2k-flipflops',
    name: 'Black & Pink Wedge Flip-Flops',
    aesthetic: 'y2k',
    category: 'shoes',
    layer: 'shoes',
    zIndex: 40,
    assetPath: '/game/shoes/shoes-y2k-flipflops.svg',
    unlockTier: 'post_purchase',
    tags: ['wedges', 'y2k'],
    active: true,
  },
  {
    id: 'shoes-alt-buckle-boots',
    name: 'Chunky Multi-Buckle Platforms',
    aesthetic: 'alternative',
    category: 'shoes',
    layer: 'shoes',
    zIndex: 40,
    assetPath: '/game/shoes/shoes-alt-buckle-boots.svg',
    unlockTier: 'free',
    tags: ['boots', 'buckles', 'platforms'],
    active: true,
  },
  {
    id: 'shoes-fairy-brown-boots',
    name: 'Worn-In Brown Lace-Up Boots',
    aesthetic: 'fairycore',
    category: 'shoes',
    layer: 'shoes',
    zIndex: 40,
    assetPath: '/game/shoes/shoes-fairy-brown-boots.svg',
    unlockTier: 'free',
    tags: ['boots', 'brown', 'earthy'],
    active: true,
  },

  // ================= ACCESSORIES =================
  {
    id: 'acc-y2k-tinted-shades',
    name: 'Pink Rhinestone Shades',
    aesthetic: 'y2k',
    category: 'accessory',
    layer: 'accessory_head',
    zIndex: 110,
    assetPath: '/game/accessories/acc-y2k-tinted-shades.svg',
    unlockTier: 'free',
    tags: ['sunglasses', 'pink', 'glam'],
    active: true,
  },
  {
    id: 'acc-y2k-baguette-bag',
    name: 'Metallic Pink Baguette Purse',
    aesthetic: 'y2k',
    category: 'accessory',
    layer: 'accessory_bag',
    zIndex: 100,
    assetPath: '/game/accessories/acc-y2k-baguette-bag.svg',
    unlockTier: 'free',
    tags: ['bag', 'pink', 'y2k'],
    active: true,
  },
  {
    id: 'acc-alt-choker-cross',
    name: 'Studded Choker & Silver Crosses',
    aesthetic: 'alternative',
    category: 'accessory',
    layer: 'accessory_neck',
    zIndex: 90,
    assetPath: '/game/accessories/acc-alt-choker-cross.svg',
    unlockTier: 'free',
    tags: ['choker', 'silver', 'goth'],
    active: true,
  },
  {
    id: 'acc-alt-heart-bag',
    name: 'Black Lace Heart Purse',
    aesthetic: 'alternative',
    category: 'accessory',
    layer: 'accessory_bag',
    zIndex: 100,
    assetPath: '/game/accessories/acc-alt-heart-bag.svg',
    unlockTier: 'post_purchase',
    tags: ['bag', 'lace', 'heart'],
    active: true,
  },
  {
    id: 'acc-fairy-moth-necklace',
    name: 'Silver Moth Pendant',
    aesthetic: 'fairycore',
    category: 'accessory',
    layer: 'accessory_neck',
    zIndex: 90,
    assetPath: '/game/accessories/acc-fairy-moth-necklace.svg',
    unlockTier: 'free',
    tags: ['moth', 'necklace', 'mystical'],
    active: true,
  },
  {
    id: 'acc-fairy-moon-pins',
    name: 'Silver Crescent Moon Hairpins',
    aesthetic: 'fairycore',
    category: 'accessory',
    layer: 'accessory_head',
    zIndex: 110,
    assetPath: '/game/accessories/acc-fairy-moon-pins.svg',
    unlockTier: 'free',
    tags: ['moon', 'hairpins', 'fairy'],
    active: true,
  },
];

export interface DollOutfitState {
  skinTone: string;
  hairId: string;
  topId: string | null;
  bottomId: string | null;
  dressId: string | null;
  outerwearId: string | null;
  shoesId: string | null;
  accessoryNeckId: string | null;
  accessoryBagId: string | null;
  accessoryHeadId: string | null;
}

export const DEFAULT_OUTFIT: DollOutfitState = {
  skinTone: 'peach',
  hairId: 'hair-y2k-caramel-waves',
  topId: 'top-y2k-rhinestone-cami',
  bottomId: 'bottom-y2k-lowrise-flares',
  dressId: null,
  outerwearId: null,
  shoesId: 'shoes-y2k-pink-platforms',
  accessoryNeckId: null,
  accessoryBagId: 'acc-y2k-baguette-bag',
  accessoryHeadId: 'acc-y2k-tinted-shades',
};
