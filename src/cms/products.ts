// ────────────────────────────────────────────────────────────────
//  DiVision Eyewear — Product Catalog
//  Products live separately from site copy and support per-lang
//  names, categories and descriptions.
// ────────────────────────────────────────────────────────────────

export interface ProductColor {
  label: string;
  hex: string;
}

export type FilterTag = 'optical' | 'sunglasses' | 'womens' | 'mens';
export type FrameShape = 'round' | 'square' | 'wayfarer' | 'aviator';

export interface Product {
  id: string;               // URL slug, e.g. "mediterranee"
  ref: string;              // Internal ref, e.g. "DV-OPT-2401"
  shape: FrameShape;
  cardBg: string;           // Background colour for collection card
  images: string[];         // Image URLs — empty array = SVG fallback
  colors: ProductColor[];
  sizes: string[];          // e.g. ["49 MM", "51 MM"]
  price: string;            // Retail display price
  wholesalePrice: string;   // B2B wholesale price
  filterTags: FilterTag[];
  badge: string | null;
  name: Record<string, string>;
  category: Record<string, string>;
  description: Record<string, string>;
}

export const PRODUCTS_KEY = 'division-products';

export const defaultProducts: Product[] = [
  {
    id: 'mediterranee',
    ref: 'DV-OPT-2401',
    shape: 'round',
    cardBg: '#e8f4f5',
    images: [],
    colors: [
      { label: 'Aqua Crystal', hex: '#0D9DA8' },
      { label: 'Rose Gold',    hex: '#c4956a' },
      { label: 'Onyx Black',   hex: '#1c1c1e' },
    ],
    sizes: ['49 MM', '51 MM', '53 MM'],
    price: '240.00 TND',
    wholesalePrice: '48.00 TND',
    filterTags: ['optical', 'womens'],
    badge: 'New',
    name: {
      en: 'Méditerranée',
      fr: 'Méditerranée',
      ar: 'ميديتيرانيه',
    },
    category: {
      en: "Women's Optical Frame",
      fr: 'Monture optique femme',
      ar: 'إطار بصري نسائي',
    },
    description: {
      en: 'A refined round optical frame inspired by the Mediterranean coast. Lightweight acetate construction with spring hinges for all-day comfort. Available in three distinctive colorways.',
      fr: 'Une monture ronde raffinée inspirée de la côte méditerranéenne. Construction légère en acétate avec charnières à ressort pour un confort toute la journée.',
      ar: 'إطار بصري دائري راقٍ مستوحى من الساحل المتوسطي. بناء خفيف الوزن من الأسيتات مع مفصلات زنبركية لراحة طوال اليوم.',
    },
  },
  {
    id: 'carthage',
    ref: 'DV-OPT-2402',
    shape: 'square',
    cardBg: '#eef0f4',
    images: [],
    colors: [
      { label: 'Matte Black', hex: '#1c1c1e' },
      { label: 'Gunmetal',    hex: '#5a5a6e' },
      { label: 'Tortoise',    hex: '#8B4513' },
    ],
    sizes: ['51 MM', '53 MM', '55 MM'],
    price: '260.00 TND',
    wholesalePrice: '52.00 TND',
    filterTags: ['optical', 'mens'],
    badge: null,
    name: {
      en: 'Carthage',
      fr: 'Carthage',
      ar: 'قرطاج',
    },
    category: {
      en: "Men's Optical Frame",
      fr: 'Monture optique homme',
      ar: 'إطار بصري رجالي',
    },
    description: {
      en: "Bold rectangular frames with a contemporary edge. Precision-cut titanium front with acetate temples. The signature frame of DiVision's optical line.",
      fr: "Montures rectangulaires audacieuses avec une touche contemporaine. Façade en titane découpée avec précision et branches en acétate.",
      ar: "إطارات مستطيلة جريئة بلمسة معاصرة. واجهة تيتانيوم مقطوعة بدقة مع ذراعين من الأسيتات.",
    },
  },
  {
    id: 'havana',
    ref: 'DV-SUN-2501',
    shape: 'wayfarer',
    cardBg: '#f2ede8',
    images: [],
    colors: [
      { label: 'Classic Havana', hex: '#8B4513' },
      { label: 'Jet Black',      hex: '#1c1c1e' },
      { label: 'Sand',           hex: '#c4a882' },
    ],
    sizes: ['140 MM', '145 MM'],
    price: '360.00 TND',
    wholesalePrice: '72.00 TND',
    filterTags: ['sunglasses'],
    badge: 'New 2025',
    name: {
      en: 'Havana',
      fr: 'Havana',
      ar: 'هافانا',
    },
    category: {
      en: 'Unisex Sunglasses',
      fr: 'Lunettes solaires mixtes',
      ar: 'نظارة شمسية مشتركة',
    },
    description: {
      en: 'Timeless wayfarer silhouette with polarised lenses and UV400 protection. Handcrafted acetate frames with metal-reinforced hinges for lasting durability.',
      fr: 'Silhouette wayfarer intemporelle avec verres polarisés et protection UV400. Montures en acétate artisanales avec charnières renforcées en métal.',
      ar: 'تصميم ويفيرر خالد مع عدسات مستقطبة وحماية UV400. إطارات أسيتات مصنوعة يدوياً بمفصلات معززة بالمعدن.',
    },
  },
  {
    id: 'crystal',
    ref: 'DV-SUN-2502',
    shape: 'aviator',
    cardBg: '#eef4f5',
    images: [],
    colors: [
      { label: 'Silver / Blue', hex: '#4a90d9' },
      { label: 'Gold / Green',  hex: '#8a9a5b' },
      { label: 'Rose Gold',     hex: '#c4956a' },
    ],
    sizes: ['140 MM', '145 MM', '150 MM'],
    price: '425.00 TND',
    wholesalePrice: '85.00 TND',
    filterTags: ['sunglasses'],
    badge: null,
    name: {
      en: 'Crystal',
      fr: 'Crystal',
      ar: 'كريستال',
    },
    category: {
      en: 'Unisex Sunglasses',
      fr: 'Lunettes solaires mixtes',
      ar: 'نظارة شمسية مشتركة',
    },
    description: {
      en: 'Classic aviator frames with crystal-clear gradient lenses. Lightweight stainless steel construction with adjustable nose pads for a perfect fit every time.',
      fr: 'Montures aviateur classiques avec verres dégradés cristal. Construction légère en acier inoxydable avec plaquettes de nez réglables.',
      ar: 'إطارات أفياتور كلاسيكية مع عدسات متدرجة كريستالية. بناء خفيف الوزن من الفولاذ المقاوم للصدأ مع وسادات أنف قابلة للتعديل.',
    },
  },
];

export function loadProducts(): Product[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Product[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return JSON.parse(JSON.stringify(defaultProducts));
}

export function saveProducts(products: Product[]): void {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function emptyProduct(): Product {
  return {
    id: '',
    ref: '',
    shape: 'round',
    cardBg: '#e8f4f5',
    images: [],
    colors: [{ label: 'Default', hex: '#0D9DA8' }],
    sizes: ['49 MM'],
    price: '0.00 TND',
    wholesalePrice: '0.00 TND',
    filterTags: ['optical'],
    badge: null,
    name: { en: '', fr: '', ar: '' },
    category: { en: '', fr: '', ar: '' },
    description: { en: '', fr: '', ar: '' },
  };
}
