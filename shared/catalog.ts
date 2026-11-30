export type AestheticId = 'y2k' | 'fairycore' | 'alternative';
export type BundleTierId = 'mini' | 'small' | 'medium';

export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded'
  | 'partially_refunded';

export type FulfillmentStatus =
  | 'awaiting_questionnaire'
  | 'ready_for_curation'
  | 'curating'
  | 'ready_to_ship'
  | 'shipped'
  | 'completed'
  | 'on_hold';

export type QuestionnaireCompletionStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed';

export interface BundleTierConfig {
  id: BundleTierId;
  name: string;
  clothingCount: number;
  accessoryCount: number;
  priceCents: number;
  priceDisplay: string;
  summary: string;
}

export interface AestheticBundleConfig {
  id: AestheticId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  substyleHighlights: string[];
  heroImage: string;
  galleryImages: { src: string; alt: string; caption: string }[];
  curationNotes: string[];
}

export const BUNDLE_TIERS: BundleTierConfig[] = [
  {
    id: 'mini',
    name: 'Mini Bundle',
    clothingCount: 2,
    accessoryCount: 1,
    priceCents: 7500,
    priceDisplay: '$75',
    summary: '2 hand-curated clothing pieces + 1 matching accessory',
  },
  {
    id: 'small',
    name: 'Small Bundle',
    clothingCount: 3,
    accessoryCount: 1,
    priceCents: 9500,
    priceDisplay: '$95',
    summary: '3 hand-curated clothing pieces + 1 matching accessory',
  },
  {
    id: 'medium',
    name: 'Medium Bundle',
    clothingCount: 5,
    accessoryCount: 1,
    priceCents: 17500,
    priceDisplay: '$175',
    summary: '5 hand-curated clothing pieces + 1 statement accessory',
  },
];

export const AESTHETIC_BUNDLES: Record<AestheticId, AestheticBundleConfig> = {
  y2k: {
    id: 'y2k',
    name: 'Y2K Style Bundle',
    shortName: 'Y2K',
    tagline: 'Glossy early-2000s glam, McBling & baby-tee nostalgia',
    description:
      'Individually curated early-2000s statement pieces — think rhinestone tanks, low-rise denim, velour sets, asymmetrical tops, and metallic or pink glam accessories.',
    substyleHighlights: ['McBling', 'All-Pink Y2K', 'Cyber Y2K'],
    heroImage: '/assets/editorial/y2k-collage.jpg',
    galleryImages: [
      {
        src: '/assets/editorial/y2k-collage.jpg',
        alt: 'Past Y2K bundle collage featuring pink graphic tees, low-rise flared jeans, and rhinestone belts',
        caption: 'Example Y2K curation palette (illustrative past mix)',
      },
      {
        src: '/assets/editorial/mcbling-collage.jpg',
        alt: 'McBling Y2K inspiration pieces with velour hoodie, lace cami, and denim mini skirts',
        caption: 'McBling & glam layering direction',
      },
      {
        src: '/assets/editorial/y2k-model.jpg',
        alt: 'Modeled pink Y2K styling with metallic handbag, platform sneakers, and tinted sunglasses',
        caption: 'Styled Y2K editorial silhouette',
      },
      {
        src: '/assets/editorial/cyber-collage.jpg',
        alt: 'Cyber Y2K accented silhouettes and graphic prints',
        caption: 'Restrained Cyber Y2K accent influence',
      },
    ],
    curationNotes: [
      'Sourced primarily from thrift and vintage finds, with occasional new pieces from our Florida shop.',
      'Every bundle is one-of-a-kind — sample collages show aesthetic inspiration, not exact guaranteed items.',
      'After checkout, your personalization questionnaire lets you lean McBling, All-Pink, Cyber Y2K, or a mix.',
    ],
  },
  fairycore: {
    id: 'fairycore',
    name: 'Fairycore Style Bundle',
    shortName: 'Fairycore / Fairy Grunge',
    tagline: 'Moody earthy layers, fairy grunge & vintage-hippie mysticism',
    description:
      'Individually curated earthy and shadowed fairy-inspired pieces — mossy knits, distressed vintage tees, flowing asymmetrical skirts, lace layers, and natural hardware.',
    substyleHighlights: ['Grungy / Earthy', 'Feminine / Fairy-Inspired', 'Vintage Hippie'],
    heroImage: '/assets/editorial/fairygrunge-collage.jpg',
    galleryImages: [
      {
        src: '/assets/editorial/fairygrunge-collage.jpg',
        alt: 'Fairy grunge bundle collage featuring brown zip hoodie, olive cargos, flannel, and worn sneakers',
        caption: 'Example Fairy Grunge curation palette (illustrative past mix)',
      },
      {
        src: '/assets/editorial/fairygrunge-model.jpg',
        alt: 'Modeled fairy grunge outfit with black lace corset, plaid maxi skirt, and chain belt',
        caption: 'Moody forest-edge styling',
      },
      {
        src: '/assets/editorial/femmefairy-model.jpg',
        alt: 'Modeled earthy fairy look with olive studded tank, dark maxi skirt, and mesh gloves',
        caption: 'Delicate fairy-inspired layering',
      },
      {
        src: '/assets/editorial/earthy-bundle-collage.jpg',
        alt: 'Earthy vintage bundle collage with green corduroy jacket, olive cargo pants, and graphic long-sleeves',
        caption: 'Earthy & vintage-hippie blend',
      },
    ],
    curationNotes: [
      'Focused on earthy forest tones, worn-in textures, and shadowed romanticism rather than bright pastel cottagecore.',
      'Every bundle is one-of-a-kind — listing imagery shows mood and direction, not identical inventory.',
      'After checkout, dial in your balance of Grungy/Earthy, Feminine Fairy, or Vintage Hippie influences.',
    ],
  },
  alternative: {
    id: 'alternative',
    name: 'Alternative Style Bundle',
    shortName: 'Alternative',
    tagline: 'Goth, punk, grunge & emo styling with real hardware and bite',
    description:
      'Individually curated dark and rebellious pieces — lace corsets, graphic band-style tees, plaid skirts, mesh sleeves, silver chains, and layered statement silhouettes.',
    substyleHighlights: ['Goth', 'Punk', 'Grunge', 'Emo'],
    heroImage: '/assets/editorial/goth-collage.jpg',
    galleryImages: [
      {
        src: '/assets/editorial/goth-collage.jpg',
        alt: 'Alternative goth bundle collage featuring velvet bell-sleeve tops, lace skirts, and chunky boots',
        caption: 'Example dark romantic & goth curation (illustrative past mix)',
      },
      {
        src: '/assets/editorial/punk-collage.jpg',
        alt: 'Punk bundle inspiration featuring tartan plaid bondage pants, studded vests, and safety-pin skirts',
        caption: 'Punk hardware & tartan influence',
      },
      {
        src: '/assets/editorial/goth-model.jpg',
        alt: 'Modeled dark knit sweater over black maxi skirt and platform boots by misty water',
        caption: 'Editorial alternative silhouette',
      },
      {
        src: '/assets/editorial/emo-model.jpg',
        alt: 'Modeled emo graphic tee dress with fishnet sleeves and chunky lace-up boots',
        caption: 'Emo & grunge streetwear blend',
      },
    ],
    curationNotes: [
      'Fashion-forward goth, punk, grunge, and emo curation — expressive and wearable, never costume-y.',
      'Every bundle is one-of-a-kind — sample photos reflect past inspiration and vibe, not exact stock.',
      'After checkout, specify how much Goth, Punk, Grunge, or Emo energy you want in your box.',
    ],
  },
};

export function getTierConfig(tier: string): BundleTierConfig | undefined {
  return BUNDLE_TIERS.find((t) => t.id === tier);
}

export function isValidAesthetic(value: string): value is AestheticId {
  return value === 'y2k' || value === 'fairycore' || value === 'alternative';
}

export function isValidTier(value: string): value is BundleTierId {
  return value === 'mini' || value === 'small' || value === 'medium';
}

export const SUBSTYLE_OPTIONS: Record<
  AestheticId,
  { id: string; label: string; description: string }[]
> = {
  y2k: [
    { id: 'mcbling', label: 'McBling', description: 'Rhinestones, velour, low-rise denim & bold logos' },
    { id: 'all_pink_y2k', label: 'All-Pink Y2K', description: 'Glossy pinks, baby tees, butterfly & heart motifs' },
    { id: 'cyber_y2k', label: 'Cyber Y2K', description: 'Metallics, sporty silhouettes, cool silver accents' },
  ],
  fairycore: [
    { id: 'grungy_earthy', label: 'Grungy / Earthy', description: 'Distressed knits, cargos, moss & bark tones' },
    { id: 'feminine_fairy', label: 'Feminine / Fairy-Inspired', description: 'Lace camisoles, sheer hems, moth & moon details' },
    { id: 'vintage_hippie', label: 'Vintage Hippie', description: 'Flared silhouettes, patchwork, warm corduroy & earth prints' },
  ],
  alternative: [
    { id: 'goth', label: 'Goth', description: 'Velvet, dark lace, corsetry & romantic silhouettes' },
    { id: 'punk', label: 'Punk', description: 'Plaid, studs, safety pins, ripped layers & hardware' },
    { id: 'grunge', label: 'Grunge', description: 'Oversized flannels, distressed denim & lived-in textures' },
    { id: 'emo', label: 'Emo', description: 'Stripes, band-style graphics, fishnets & dark skinny/layer cuts' },
  ],
};

export const TOP_SIZE_OPTIONS = [
  'XXS',
  'XS',
  'S',
  'M',
  'L',
  'XL',
  '2XL',
  '3XL',
  'Free Size / Oversized',
  'Other / See Notes',
] as const;

export const FAVORITE_COLOR_OPTIONS = [
  'Hot Pink',
  'Baby Pink',
  'Black',
  'Charcoal / Grey',
  'Deep Plum / Purple',
  'Burgundy / Oxblood',
  'Red',
  'Forest Green',
  'Moss / Olive',
  'Chocolate Brown',
  'Cream / Ivory',
  'Dusty Mauve',
  'Silver / Metallic',
  'Denim Blue',
  'White',
] as const;

export const FULFILLMENT_STATUS_LABELS: Record<FulfillmentStatus, string> = {
  awaiting_questionnaire: 'Awaiting Questionnaire',
  ready_for_curation: 'Ready for Curation',
  curating: 'Curating',
  ready_to_ship: 'Ready to Ship',
  shipped: 'Shipped',
  completed: 'Completed',
  on_hold: 'On Hold / Needs Attention',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
  partially_refunded: 'Partially Refunded',
};
