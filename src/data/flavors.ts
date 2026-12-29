export type FlavorId =
  | 'strawberry'
  | 'blueberry'
  | 'blackberry'
  | 'doucheberry'
  | 'goldenberry';

export type IngredientPartKey =
  | 'fruit'
  | 'juice'
  | 'garnish'
  | 'ice'
  | 'glass';

export interface IngredientDetail {
  key: IngredientPartKey;
  name: string;
  role: string;
  ratio: string;
  origin: string;
  description: string;
}

export interface SensoryProfile {
  sweetness: number;
  acidity: number;
  body: number;
  aroma: number;
}

export interface FlavorPalette {
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  glowA: string;
  glowB: string;
  accent: string;
  accentSoft: string;
  liquidColor: string;
  liquidTopColor: string;
  glassTint: string;
  particleColor: string;
  rimLightColor: string;
  sceneBg: string;
  swatch: string;
  buttonInk: string;
}

export interface FlavorSpec {
  id: FlavorId;
  index: number;
  name: string;
  latinName: string;
  thumbUrl: string;
  shortNote: string;
  tagline: string;
  description: string;
  originRegion: string;
  harvestSeason: string;
  pressTemp: string;
  volumeMl: number;
  calories: number;
  vitaminCPercent: number;
  naturalSugarG: number;
  tastingNotes: string[];
  pairings: string[];
  sensory: SensoryProfile;
  palette: FlavorPalette;
  audioChordHz: number[];
  ingredients: IngredientDetail[];
}

export const FLAVORS: FlavorSpec[] = [
  {
    id: 'strawberry',
    index: 0,
    name: 'Strawberry',
    latinName: 'Fragaria × ananassa',
    thumbUrl: '/src/assets/images/fruit_thumb_strawberry_1798540959487.jpg',
    shortNote: 'Sun-ripened ruby berries & garden mint',
    tagline: 'Bright velvet sweetness with a crisp garden finish.',
    description:
      'Cold-pressed within six hours of dawn harvest, our Mara des Bois strawberries yield a fragrant ruby nectar layered with delicate floral sweetness and a cool whisper of crushed spearmint.',
    originRegion: 'Loire Valley Orchards',
    harvestSeason: 'May — July',
    pressTemp: '3.5 °C',
    volumeMl: 330,
    calories: 108,
    vitaminCPercent: 112,
    naturalSugarG: 18,
    tastingNotes: ['Wild berry jam', 'Rosewater', 'Crushed mint'],
    pairings: ['Almond crostata', 'Soft chèvre', 'Sparkling bergamot'],
    sensory: { sweetness: 82, acidity: 48, body: 64, aroma: 92 },
    palette: {
      bgTop: '#490c1c',
      bgMid: '#7d1931',
      bgBottom: '#23050d',
      glowA: 'rgba(255, 92, 124, 0.36)',
      glowB: 'rgba(255, 194, 168, 0.2)',
      accent: '#ff5c7c',
      accentSoft: '#ffc2cf',
      liquidColor: '#a80f2c',
      liquidTopColor: '#db2b4b',
      glassTint: '#ffe8ed',
      particleColor: '#ff9ab0',
      rimLightColor: '#ff9fb0',
      sceneBg: '#3e0b19',
      swatch: '#e0284d',
      buttonInk: '#2a0610',
    },
    audioChordHz: [523.25, 659.25, 783.99, 1046.5],
    ingredients: [
      {
        key: 'fruit',
        name: 'Whole Mara Strawberries',
        role: 'Primary Fruit',
        ratio: '78%',
        origin: 'Loire Valley, FR',
        description: 'Hand-sorted crimson berries studded with golden achenes for wild honeyed depth.',
      },
      {
        key: 'juice',
        name: 'First-Press Ruby Nectar',
        role: 'Chilled Core',
        ratio: '14%',
        origin: 'Cold-Pressed On Site',
        description: 'Unfiltered slow-masticated juice preserving vivid anthocyanin color and aroma.',
      },
      {
        key: 'garnish',
        name: 'Sweet Garden Mint',
        role: 'Botanical Lift',
        ratio: '4%',
        origin: 'Heirloom Glasshouse',
        description: 'Whole sprig of cool spearmint gently bruised over the rim to awaken aromatics.',
      },
      {
        key: 'ice',
        name: 'Clear Alpine Ice Cubes',
        role: 'Thermal Balance',
        ratio: '4%',
        origin: 'Triple-Filtered Water',
        description: 'Slow-frozen crystal blocks shaped for low dilution and delicate crispness.',
      },
      {
        key: 'glass',
        name: 'Weighted Crystal Tumbler',
        role: 'Vessel',
        ratio: '330 ml',
        origin: 'Hand-Finished Glass',
        description: 'Thin tapered rim directs the berry bouquet cleanly with a heavy optical base.',
      },
    ],
  },
  {
    id: 'blueberry',
    index: 1,
    name: 'Blueberry',
    latinName: 'Vaccinium corymbosum',
    thumbUrl: '/src/assets/images/fruit_thumb_blueberry_1798540959085.jpg',
    shortNote: 'High-altitude berries & twilight lavender',
    tagline: 'Deep sapphire clarity with a clean mineral sparkle.',
    description:
      'Foraged from cool northern slopes where crisp nights concentrate natural sugars, each glass shimmers with indigo antioxidants balanced by lemon verbena and a satin dry finish.',
    originRegion: 'Maine Coastal Barrens',
    harvestSeason: 'July — September',
    pressTemp: '2.8 °C',
    volumeMl: 330,
    calories: 96,
    vitaminCPercent: 78,
    naturalSugarG: 15,
    tastingNotes: ['Blue plum', 'Sweet violet', 'Lemon verbena'],
    pairings: ['Cardamom brioche', 'Aged gouda', 'Toasted hazelnuts'],
    sensory: { sweetness: 64, acidity: 56, body: 72, aroma: 84 },
    palette: {
      bgTop: '#10183d',
      bgMid: '#233378',
      bgBottom: '#090d24',
      glowA: 'rgba(112, 152, 255, 0.34)',
      glowB: 'rgba(164, 130, 255, 0.22)',
      accent: '#7aa2ff',
      accentSoft: '#c9d9ff',
      liquidColor: '#1f2e8f',
      liquidTopColor: '#4c67d9',
      glassTint: '#e6ecff',
      particleColor: '#a8c2ff',
      rimLightColor: '#98b4ff',
      sceneBg: '#121b44',
      swatch: '#4664e6',
      buttonInk: '#0a102b',
    },
    audioChordHz: [440, 554.37, 659.25, 880],
    ingredients: [
      {
        key: 'fruit',
        name: 'Wild Lowbush Blueberries',
        role: 'Primary Fruit',
        ratio: '80%',
        origin: 'Maine Barrens, US',
        description: 'Small thick-skinned berries coated in silvery natural bloom for concentrated flavor.',
      },
      {
        key: 'juice',
        name: 'Indigo Berry Extraction',
        role: 'Chilled Core',
        ratio: '12%',
        origin: 'Cold-Pressed On Site',
        description: 'Deep sapphire pressing balanced with a touch of cold-steeped lemon verbena.',
      },
      {
        key: 'garnish',
        name: 'Frost-Tipped Mint Crown',
        role: 'Botanical Lift',
        ratio: '4%',
        origin: 'Northern Herb Beds',
        description: 'Crisp young leaves chosen to mirror the cool coastal sweetness of the fruit.',
      },
      {
        key: 'ice',
        name: 'Clear Alpine Ice Cubes',
        role: 'Thermal Balance',
        ratio: '4%',
        origin: 'Triple-Filtered Water',
        description: 'Hand-cut clarity keeps the indigo hue radiant from first sip to last.',
      },
      {
        key: 'glass',
        name: 'Weighted Crystal Tumbler',
        role: 'Vessel',
        ratio: '330 ml',
        origin: 'Hand-Finished Glass',
        description: 'Refractive side walls magnify the deep violet-blue gradient beneath studio light.',
      },
    ],
  },
  {
    id: 'blackberry',
    index: 2,
    name: 'Blackberry',
    latinName: 'Rubus fruticosus',
    thumbUrl: '/src/assets/images/fruit_thumb_blackberry_1798540960385.jpg',
    shortNote: 'Velvet bramble drupelets & wild thyme',
    tagline: 'Lush plum complexity softened by woody herb notes.',
    description:
      'Picked at full glossy maturity from sunlit hedgerows, our blackberry press delivers an inky, wine-like richness with bright tart undertones and an aromatic hint of wild thyme.',
    originRegion: 'Willamette Hedgerows',
    harvestSeason: 'August — October',
    pressTemp: '4.0 °C',
    volumeMl: 330,
    calories: 102,
    vitaminCPercent: 86,
    naturalSugarG: 14,
    tastingNotes: ['Dark cassis', 'Brushed cocoa', 'Wild thyme'],
    pairings: ['Dark chocolate tart', 'Roasted figs', 'Pecorino'],
    sensory: { sweetness: 56, acidity: 68, body: 88, aroma: 86 },
    palette: {
      bgTop: '#24102b',
      bgMid: '#481b56',
      bgBottom: '#120716',
      glowA: 'rgba(186, 102, 224, 0.32)',
      glowB: 'rgba(232, 128, 178, 0.18)',
      accent: '#c87cff',
      accentSoft: '#e8c9ff',
      liquidColor: '#3d0e4d',
      liquidTopColor: '#7a2c96',
      glassTint: '#f2e6f7',
      particleColor: '#d7a8f5',
      rimLightColor: '#cf90f5',
      sceneBg: '#220e29',
      swatch: '#8630a8',
      buttonInk: '#1b0724',
    },
    audioChordHz: [392, 493.88, 587.33, 783.99],
    ingredients: [
      {
        key: 'fruit',
        name: 'Aggregate Bramble Berries',
        role: 'Primary Fruit',
        ratio: '82%',
        origin: 'Willamette Valley, US',
        description: 'Glossy multi-drupelet blackberries packed with structured tannins and silkiness.',
      },
      {
        key: 'juice',
        name: 'Velvet Mulberry Press',
        role: 'Chilled Core',
        ratio: '11%',
        origin: 'Cold-Pressed On Site',
        description: 'Slow hydraulic pressing extracts rich plum pigment while avoiding seed bitterness.',
      },
      {
        key: 'garnish',
        name: 'Aromatic Herb Sprig',
        role: 'Botanical Lift',
        ratio: '3%',
        origin: 'Highland Terrace',
        description: 'Fresh leafy accents echo the shaded forest brambles where the berries ripen.',
      },
      {
        key: 'ice',
        name: 'Clear Alpine Ice Cubes',
        role: 'Thermal Balance',
        ratio: '4%',
        origin: 'Triple-Filtered Water',
        description: 'Dense frozen facets cool the rich body without muting its dark fruit perfume.',
      },
      {
        key: 'glass',
        name: 'Weighted Crystal Tumbler',
        role: 'Vessel',
        ratio: '330 ml',
        origin: 'Hand-Finished Glass',
        description: 'Thick optically clear base throws deep plum highlights across the table plane.',
      },
    ],
  },
  {
    id: 'doucheberry',
    index: 3,
    name: 'Doucheberry',
    latinName: 'Rubus caesius var. glauca',
    thumbUrl: '/src/assets/images/fruit_thumb_doucheberry_1798540960277.jpg',
    shortNote: 'Frosted wild dewberry & botanical blossom',
    tagline: 'Rare mountain dewberry layered with crisp glacial mist.',
    description:
      'Harvested once a year along misty alpine ravines, our signature Doucheberry infusion blends jewel-toned frosted dewberries with crisp elderflower and subtle botanical sparkle.',
    originRegion: 'Dolomite Misty Ridges',
    harvestSeason: 'September — October',
    pressTemp: '2.5 °C',
    volumeMl: 330,
    calories: 92,
    vitaminCPercent: 94,
    naturalSugarG: 13,
    tastingNotes: ['Frosted dewberry', 'Elderflower mist', 'Green pear'],
    pairings: ['Yuzu shortbread', 'Fresh ricotta', 'White tea'],
    sensory: { sweetness: 60, acidity: 72, body: 68, aroma: 94 },
    palette: {
      bgTop: '#0b2f35',
      bgMid: '#155c63',
      bgBottom: '#061a1e',
      glowA: 'rgba(84, 224, 214, 0.3)',
      glowB: 'rgba(182, 146, 255, 0.2)',
      accent: '#5ce6da',
      accentSoft: '#c5faf5',
      liquidColor: '#0e5f66',
      liquidTopColor: '#2eb5ad',
      glassTint: '#e3fcf9',
      particleColor: '#9cf2ea',
      rimLightColor: '#88ebe2',
      sceneBg: '#0c2c32',
      swatch: '#23a6a0',
      buttonInk: '#052226',
    },
    audioChordHz: [493.88, 622.25, 739.99, 987.77],
    ingredients: [
      {
        key: 'fruit',
        name: 'Frosted Wild Doucheberries',
        role: 'Primary Fruit',
        ratio: '76%',
        origin: 'Dolomite Foothills, IT',
        description: 'Dew-dusted wild berries prized for their crisp mineral snap and perfumed finish.',
      },
      {
        key: 'juice',
        name: 'Glacial Botanical Infusion',
        role: 'Chilled Core',
        ratio: '16%',
        origin: 'Cold-Pressed On Site',
        description: 'Balanced sea-glass infusion lifted with delicate wild elderflower petals.',
      },
      {
        key: 'garnish',
        name: 'Crisp Silver-Green Leaf',
        role: 'Botanical Lift',
        ratio: '4%',
        origin: 'Alpine Conservatory',
        description: 'Cool fragrant leaves lend an invigorating garden-fresh top note.',
      },
      {
        key: 'ice',
        name: 'Clear Alpine Ice Cubes',
        role: 'Thermal Balance',
        ratio: '4%',
        origin: 'Triple-Filtered Water',
        description: 'Sharp crystalline edges amplify the sparkling aquamarine reflections.',
      },
      {
        key: 'glass',
        name: 'Weighted Crystal Tumbler',
        role: 'Vessel',
        ratio: '330 ml',
        origin: 'Hand-Finished Glass',
        description: 'Minimalist curved glass highlights rising effervescent micro-bubbles.',
      },
    ],
  },
  {
    id: 'goldenberry',
    index: 4,
    name: 'Goldenberry',
    latinName: 'Physalis peruviana',
    thumbUrl: '/src/assets/images/fruit_thumb_goldenberry_1798540960334.jpg',
    shortNote: 'Lantern-husk amber berry & wild honey',
    tagline: 'Radiant tropical tang wrapped in golden orchard warmth.',
    description:
      'Sheltered inside papery lantern husks high in the Andes, every sun-cured goldenberry bursts with tangy pineapple, citrus honey, and bright saffron brilliance when cold-pressed.',
    originRegion: 'Sacred Valley Terraces',
    harvestSeason: 'April — June',
    pressTemp: '4.2 °C',
    volumeMl: 330,
    calories: 114,
    vitaminCPercent: 124,
    naturalSugarG: 16,
    tastingNotes: ['Pineapple zest', 'Wildflower honey', 'Saffron citrus'],
    pairings: ['Toasted coconut', 'Pistachio cake', 'Aged manchego'],
    sensory: { sweetness: 74, acidity: 84, body: 70, aroma: 90 },
    palette: {
      bgTop: '#3e2408',
      bgMid: '#784910',
      bgBottom: '#1f1103',
      glowA: 'rgba(255, 196, 74, 0.36)',
      glowB: 'rgba(255, 138, 66, 0.22)',
      accent: '#ffc44d',
      accentSoft: '#ffe8b0',
      liquidColor: '#b56a06',
      liquidTopColor: '#e89d1c',
      glassTint: '#fff5df',
      particleColor: '#ffdc8a',
      rimLightColor: '#ffd470',
      sceneBg: '#392107',
      swatch: '#e8a220',
      buttonInk: '#261502',
    },
    audioChordHz: [587.33, 739.99, 880, 1174.66],
    ingredients: [
      {
        key: 'fruit',
        name: 'Andean Goldenberries',
        role: 'Primary Fruit',
        ratio: '81%',
        origin: 'Sacred Valley, PE',
        description: 'Glossy amber physalis spheres released gently from their delicate papery husks.',
      },
      {
        key: 'juice',
        name: 'Sun-Gold Citrus Nectar',
        role: 'Chilled Core',
        ratio: '12%',
        origin: 'Cold-Pressed On Site',
        description: 'Vibrant tropical pressing with naturally high vitamin C and silky brightness.',
      },
      {
        key: 'garnish',
        name: 'Botanical Husk & Mint',
        role: 'Botanical Lift',
        ratio: '3%',
        origin: 'Andean Terrace Harvest',
        description: 'Intact papery calyx petals frame the glass like warm sunlit origami.',
      },
      {
        key: 'ice',
        name: 'Clear Alpine Ice Cubes',
        role: 'Thermal Balance',
        ratio: '4%',
        origin: 'Triple-Filtered Water',
        description: 'Refracted amber sunbeams dance cleanly across chilled translucent facets.',
      },
      {
        key: 'glass',
        name: 'Weighted Crystal Tumbler',
        role: 'Vessel',
        ratio: '330 ml',
        origin: 'Hand-Finished Glass',
        description: 'Optical clarity accentuates the warm saffron glow rising from the base.',
      },
    ],
  },
];

export const FLAVOR_COUNT = FLAVORS.length;
