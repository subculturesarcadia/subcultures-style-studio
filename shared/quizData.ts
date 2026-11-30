import type { AestheticId } from './catalog';

export interface QuizOption {
  id: string;
  label: string;
  caption: string;
  image?: string;
  weights: Record<AestheticId, number>;
  substyles: string[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  subtitle: string;
  layout: 'visual-grid' | 'editorial-cards';
  options: QuizOption[];
}

export const QUIZ_VERSION = '1.0.0';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1-closet-pull',
    prompt: 'Which rack in a vintage boutique pulls you in first?',
    subtitle: 'Go with your gut — no overthinking.',
    layout: 'visual-grid',
    options: [
      {
        id: 'q1-y2k',
        label: 'Rhinestone baby tees, velour & low-rise denim',
        caption: 'Glossy early-2000s pop & McBling energy',
        image: '/assets/editorial/y2k-collage.jpg',
        weights: { y2k: 3, fairycore: 0, alternative: 0 },
        substyles: ['mcbling', 'all_pink_y2k'],
      },
      {
        id: 'q1-fairy',
        label: 'Mossy knits, distressed cargos & forest lace',
        caption: 'Moody earthy layers & fairy-grunge textures',
        image: '/assets/editorial/fairygrunge-collage.jpg',
        weights: { y2k: 0, fairycore: 3, alternative: 1 },
        substyles: ['grungy_earthy'],
      },
      {
        id: 'q1-alt',
        label: 'Black velvet corsets, plaid & silver hardware',
        caption: 'Dark romantic, punk & goth silhouettes',
        image: '/assets/editorial/goth-collage.jpg',
        weights: { y2k: 0, fairycore: 0, alternative: 3 },
        substyles: ['goth', 'punk'],
      },
      {
        id: 'q1-blend',
        label: 'Graphic long-sleeves, layered mesh & nostalgic denim',
        caption: 'A little cyber, a little grunge, hard to box in',
        image: '/assets/editorial/cyber-collage.jpg',
        weights: { y2k: 2, fairycore: 1, alternative: 2 },
        substyles: ['cyber_y2k', 'grunge'],
      },
    ],
  },
  {
    id: 'q2-textures',
    prompt: 'Pick the fabric & texture combo you want to live in:',
    subtitle: 'Texture says everything about how an outfit feels.',
    layout: 'editorial-cards',
    options: [
      {
        id: 'q2-velour',
        label: 'Plush velour, satin trim & sparkly mesh',
        caption: 'Playful shine and soft glam',
        weights: { y2k: 3, fairycore: 0, alternative: 0 },
        substyles: ['all_pink_y2k', 'mcbling'],
      },
      {
        id: 'q2-knit',
        label: 'Open-weave distressed knit, faded cotton & raw lace',
        caption: 'Lived-in, organic & tactile',
        weights: { y2k: 0, fairycore: 3, alternative: 1 },
        substyles: ['grungy_earthy', 'feminine_fairy'],
      },
      {
        id: 'q2-hardware',
        label: 'Tartan wool, fishnet, leather & heavy silver chains',
        caption: 'Structured bite and contrast',
        weights: { y2k: 0, fairycore: 0, alternative: 3 },
        substyles: ['punk', 'goth'],
      },
      {
        id: 'q2-corduroy',
        label: 'Vintage corduroy, faded band tees & worn-in denim',
        caption: 'Thrifted heritage with quiet edge',
        weights: { y2k: 1, fairycore: 2, alternative: 2 },
        substyles: ['vintage_hippie', 'grunge'],
      },
    ],
  },
  {
    id: 'q3-silhouette',
    prompt: 'Choose a dream fit photo for your weekend moodboard:',
    subtitle: 'Notice the styling proportions and atmosphere.',
    layout: 'visual-grid',
    options: [
      {
        id: 'q3-y2k-model',
        label: 'Monochrome hot pink with metallic bag & platform sneakers',
        caption: 'Bold, playful, magazine-cover energy',
        image: '/assets/editorial/y2k-model.jpg',
        weights: { y2k: 3, fairycore: 0, alternative: 0 },
        substyles: ['all_pink_y2k', 'cyber_y2k'],
      },
      {
        id: 'q3-fairy-model',
        label: 'Lace corset, mossy tartan maxi & layered chain belt',
        caption: 'Shadowed forest romance',
        image: '/assets/editorial/fairygrunge-model.jpg',
        weights: { y2k: 0, fairycore: 3, alternative: 1 },
        substyles: ['grungy_earthy', 'feminine_fairy'],
      },
      {
        id: 'q3-goth-model',
        label: 'Oversized open-knit black sweater, maxi skirt & platforms',
        caption: 'Moody, dark editorial poise',
        image: '/assets/editorial/goth-model.jpg',
        weights: { y2k: 0, fairycore: 1, alternative: 3 },
        substyles: ['goth'],
      },
      {
        id: 'q3-emo-model',
        label: 'Oversized graphic tee dress, fishnet sleeves & lace-up boots',
        caption: 'Effortless concert-ready edge',
        image: '/assets/editorial/emo-model.jpg',
        weights: { y2k: 1, fairycore: 0, alternative: 3 },
        substyles: ['emo', 'grunge'],
      },
    ],
  },
  {
    id: 'q4-accessories',
    prompt: 'Which finishing touch completes the look?',
    subtitle: 'Accessories anchor your whole aesthetic.',
    layout: 'editorial-cards',
    options: [
      {
        id: 'q4-clips',
        label: 'Butterfly hair clips, tinted shades & a mini baguette bag',
        caption: 'Sweet glam with early-00s polish',
        weights: { y2k: 3, fairycore: 0, alternative: 0 },
        substyles: ['all_pink_y2k', 'mcbling'],
      },
      {
        id: 'q4-moth',
        label: 'Crescent moon hairpins, moth pendant & arm warmers',
        caption: 'Subtle mystical details',
        weights: { y2k: 0, fairycore: 3, alternative: 1 },
        substyles: ['feminine_fairy', 'grungy_earthy'],
      },
      {
        id: 'q4-chains',
        label: 'Spiked or studded choker, safety pins & cross earrings',
        caption: 'Unapologetic metal & attitude',
        weights: { y2k: 0, fairycore: 0, alternative: 3 },
        substyles: ['punk', 'goth'],
      },
      {
        id: 'q4-mixed',
        label: 'Silver chain belt, layered rings & a thrifted crossbody',
        caption: 'Wearable across multiple moods',
        weights: { y2k: 2, fairycore: 2, alternative: 1 },
        substyles: ['cyber_y2k', 'vintage_hippie'],
      },
    ],
  },
  {
    id: 'q5-palette',
    prompt: 'Which color story feels closest to your closet right now?',
    subtitle: 'Think about the shades you reach for most.',
    layout: 'editorial-cards',
    options: [
      {
        id: 'q5-pink',
        label: 'Bubblegum pink, hot magenta, baby blue & chrome silver',
        caption: 'Glossy and high-contrast pop',
        weights: { y2k: 3, fairycore: 0, alternative: 0 },
        substyles: ['all_pink_y2k', 'mcbling'],
      },
      {
        id: 'q5-moss',
        label: 'Forest moss, olive, espresso brown, charcoal & dusty mauve',
        caption: 'Earthy, misty & muted',
        weights: { y2k: 0, fairycore: 3, alternative: 0 },
        substyles: ['grungy_earthy', 'vintage_hippie'],
      },
      {
        id: 'q5-obsidian',
        label: 'Jet black, oxblood burgundy, deep plum & tarnished pewter',
        caption: 'Rich dark tones with edge',
        weights: { y2k: 0, fairycore: 0, alternative: 3 },
        substyles: ['goth', 'emo'],
      },
      {
        id: 'q5-twilight',
        label: 'Faded denim, icy lilac, black & washed charcoal',
        caption: 'Cool-toned Y2K meets alt',
        weights: { y2k: 2, fairycore: 1, alternative: 2 },
        substyles: ['cyber_y2k', 'emo'],
      },
    ],
  },
  {
    id: 'q6-shoes',
    prompt: 'Look down — what shoes are on your feet?',
    subtitle: 'Shoes set the attitude of every silhouette.',
    layout: 'editorial-cards',
    options: [
      {
        id: 'q6-platforms',
        label: 'Glossy pink platform heels or rhinestone wedges',
        caption: 'Main-character height & shine',
        weights: { y2k: 3, fairycore: 0, alternative: 0 },
        substyles: ['mcbling', 'all_pink_y2k'],
      },
      {
        id: 'q6-worn-boots',
        label: 'Scuffed brown lace-up boots or beat-up canvas high-tops',
        caption: 'Grounded, ready to wander',
        weights: { y2k: 0, fairycore: 3, alternative: 1 },
        substyles: ['grungy_earthy', 'vintage_hippie'],
      },
      {
        id: 'q6-buckle-boots',
        label: 'Chunky black multi-buckle platform boots',
        caption: 'Heavy stomp, sharp silhouette',
        weights: { y2k: 0, fairycore: 0, alternative: 3 },
        substyles: ['goth', 'punk'],
      },
      {
        id: 'q6-sneakers',
        label: 'Chunky Y2K skate sneakers or platform Mary Janes',
        caption: 'Nostalgic street comfort',
        weights: { y2k: 2, fairycore: 1, alternative: 2 },
        substyles: ['cyber_y2k', 'emo'],
      },
    ],
  },
  {
    id: 'q7-substyle-vibe',
    prompt: 'Pick the collage energy that matches your inner soundtrack:',
    subtitle: 'Whether you want sweet glam, woodland grunge, or loud guitars.',
    layout: 'visual-grid',
    options: [
      {
        id: 'q7-mcbling',
        label: 'Velour tracksuits, crown graphics & playful sparkle',
        caption: 'Unapologetic 2000s it-girl energy',
        image: '/assets/editorial/mcbling-collage.jpg',
        weights: { y2k: 3, fairycore: 0, alternative: 0 },
        substyles: ['mcbling'],
      },
      {
        id: 'q7-femmefairy',
        label: 'Delicate earthy tanks, layered chokers & mossy elegance',
        caption: 'Soft-goth woodland whimsy',
        image: '/assets/editorial/femmefairy-model.jpg',
        weights: { y2k: 0, fairycore: 3, alternative: 1 },
        substyles: ['feminine_fairy', 'grungy_earthy'],
      },
      {
        id: 'q7-punk',
        label: 'Studded denim vests, tartan skirts & safety-pin energy',
        caption: 'DIY rebellion and loud silhouettes',
        image: '/assets/editorial/punk-collage.jpg',
        weights: { y2k: 0, fairycore: 0, alternative: 3 },
        substyles: ['punk', 'emo'],
      },
      {
        id: 'q7-hippie-earthy',
        label: 'Corduroy jackets, vintage earth tees & relaxed cargos',
        caption: 'Grounded 70s-meets-90s thrift charm',
        image: '/assets/editorial/earthy-bundle-collage.jpg',
        weights: { y2k: 1, fairycore: 3, alternative: 0 },
        substyles: ['vintage_hippie', 'grungy_earthy'],
      },
    ],
  },
  {
    id: 'q8-styling-rule',
    prompt: 'How do you like your outfits to feel on a typical day?',
    subtitle: 'Your everyday styling compass.',
    layout: 'editorial-cards',
    options: [
      {
        id: 'q8-glam',
        label: 'Coordinated, flirty & eye-catching from across the room',
        caption: 'Polished nostalgia with shine',
        weights: { y2k: 3, fairycore: 0, alternative: 0 },
        substyles: ['all_pink_y2k', 'mcbling'],
      },
      {
        id: 'q8-layered',
        label: 'Flowy, layered & slightly undone in a poetic way',
        caption: 'Softly mystical and textured',
        weights: { y2k: 0, fairycore: 3, alternative: 1 },
        substyles: ['feminine_fairy', 'vintage_hippie'],
      },
      {
        id: 'q8-sharp',
        label: 'Sharp, dark & full of attitude — zero bland basics',
        caption: 'Rebellious editorial confidence',
        weights: { y2k: 0, fairycore: 0, alternative: 3 },
        substyles: ['goth', 'punk'],
      },
      {
        id: 'q8-hybrid',
        label: 'A mashup — pink baby tee with combat boots, or lace with cargos',
        caption: 'Rule-breaking hybrid styling',
        weights: { y2k: 2, fairycore: 2, alternative: 2 },
        substyles: ['cyber_y2k', 'grunge', 'emo'],
      },
    ],
  },
];
