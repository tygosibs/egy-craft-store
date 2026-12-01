import { ArtisanStore, MarketplaceConfig, WelcomePopupConfig } from '../types/platform';
import { DEFAULT_STORE_OFFERS } from '../utils/promoCalculator';
import { GENERATED_ASSETS, THEME_PRESETS } from './themes';

interface StoreSeedSpec {
  id: string;
  slug: string;
  brandName: string;
  artistName: string;
  specialty: string;
  location: string;
  bio: string;
  logoInitials: string;
  themeId: string;
  featured?: boolean;
  welcomePopup?: WelcomePopupConfig;
}

export function createDefaultWelcomePopup(brandOrMarketName: string): WelcomePopupConfig {
  return {
    enabled: true,
    badgeText: 'عرض ترحيبي خاص لفترة محدودة',
    headline: `خصم 15% + هدية على طلبك الأول من ${brandOrMarketName}`,
    subheadline:
      'انسخ كود الخصم الفوري واستفد من عروض الورش الحرفية أو سجّل الآن للحصول على تنبيهات القطع النادرة.',
    promoCode: 'HERFA15',
    ctaText: 'سجّل الآن وفعّل العرض',
    ctaAction: 'register-customer',
    imageUrl: GENERATED_ASSETS.heroAtelier,
  };
}

const initialMarketTheme =
  THEME_PRESETS.find((t) => t.id === 'artistry-nest-gallery') || THEME_PRESETS[0];

export const DEFAULT_MARKETPLACE_CONFIG: MarketplaceConfig = {
  name: 'سوق حِرفة للحرفيين المصريين والعرب',
  tagline: 'منصة متعددة التجار تجمع نخبة الورش والفنانين المستقلين في مكان واحد',
  heroTitle: 'اكتشف إبداعات أمهر الحرفيين في سوق واحد متجدد',
  heroSubtitle:
    'تصفح مقتنيات عشرات الورش المستقلة، شاهد كواليس الصنع بالفيديو مباشرة، وتسوق بعروض وهدايا حصرية.',
  activeThemeId: initialMarketTheme.id,
  architecture: initialMarketTheme.architecture,
  palette: { ...initialMarketTheme.palette },
  typography: { ...initialMarketTheme.typography },
  shape: { ...initialMarketTheme.shape },
  welcomePopup: {
    enabled: true,
    badgeText: 'موسم الحرف المصرية العالمية',
    headline: 'احصل على خصم 15% أو اختر قطعتين والثالثة هدية',
    subheadline:
      'أهلاً بك في سوق الحرفيين العام — انسخ الكود الآن للتسوق من أي تاجر أو سجّل متجرك معنا مجاناً.',
    promoCode: 'HERFA15',
    ctaText: 'سجّل الآن للاستفادة من العروض',
    ctaAction: 'register-customer',
    imageUrl: GENERATED_ASSETS.heroAtelier,
  },
};

function buildStoreFromTheme(spec: StoreSeedSpec): ArtisanStore {
  const theme = THEME_PRESETS.find((t) => t.id === spec.themeId) || THEME_PRESETS[0];
  return {
    id: spec.id,
    slug: spec.slug,
    brandName: spec.brandName,
    artistName: spec.artistName,
    specialty: spec.specialty,
    location: spec.location,
    bio: spec.bio,
    logoInitials: spec.logoInitials,
    activeThemeId: theme.id,
    architecture: theme.architecture,
    palette: { ...theme.palette },
    typography: { ...theme.typography },
    shape: { ...theme.shape },
    sections: theme.defaultSections.map((s) => ({ ...s })),
    products: theme.sampleExhibits.map((p, idx) => ({
      ...p,
      id: `${spec.id}-prod-${idx + 1}`,
    })),
    promoOffers: DEFAULT_STORE_OFFERS.map((o) => ({ ...o })),
    welcomePopup: spec.welcomePopup || createDefaultWelcomePopup(spec.brandName),
    shippingFee: 65,
    freeShippingThreshold: 2500,
    featuredInMarketplace: Boolean(spec.featured),
    createdAt: new Date().toISOString(),
    orders: [],
  };
}

const CURATED_VENDOR_SPECS: StoreSeedSpec[] = [
  {
    id: 'store-noor-ceramics',
    slug: 'noor-ceramics',
    brandName: 'دار الفخار السيناوي',
    artistName: 'نور الدين السعيد',
    specialty: 'فخار وخزف يدوي',
    location: 'الفسطاط — القاهرة',
    bio: 'ورشة متخصصة في تشكيل الخزف الحجري الطبيعي والتزجيج بأكاسيد المعادن دون قوالب صناعية.',
    logoInitials: 'نف',
    themeId: 'travertine-atelier',
    featured: true,
  },
  {
    id: 'store-layla-jewelry',
    slug: 'layla-silver-atelier',
    brandName: 'مرسم ليلى للفضيات',
    artistName: 'ليلى الشناوي',
    specialty: 'مجوهرات وحُلي فضية',
    location: 'الزمالك — القاهرة',
    bio: 'صياغة يدوية للفضة الإسترليني والأحجار شبه الكريمة بتقنيات الطرق والنقش التقليدي.',
    logoInitials: 'مف',
    themeId: 'midnight-turquoise',
    featured: true,
  },
  {
    id: 'store-hasan-brass',
    slug: 'hasan-brass-works',
    brandName: 'نحاسيات المعلم حسن',
    artistName: 'حسن عبد الباقي',
    specialty: 'نحاسيات وإضاءة تراثية',
    location: 'خان الخليلي — القاهرة',
    bio: 'توارثنا فن التخريم والنقش على النحاس منذ ثلاثة أجيال لصناعة وحدات إضاءة تدوم عمراً.',
    logoInitials: 'نح',
    themeId: 'khan-alkhalili-brass',
    featured: true,
  },
  {
    id: 'store-amira-loom',
    slug: 'amira-indigo-loom',
    brandName: 'نول النيلة العضوي',
    artistName: 'أميرة رشوان',
    specialty: 'منسوجات ونول يدوي',
    location: 'أخميم — سوهاج',
    bio: 'منسوجات يدوية من القطن المصري والكتان مصبوغة بالنيلة الطبيعية على الأنوال الخشبية.',
    logoInitials: 'نن',
    themeId: 'indigo-loom-house',
    featured: true,
  },
  {
    id: 'store-fayoum-pottery',
    slug: 'fayoum-tunis-clay',
    brandName: 'خزف قرية تونس',
    artistName: 'مريم الجندي',
    specialty: 'فخار وخزف',
    location: 'قرية تونس — الفيوم',
    bio: 'أطباق وأكواب فخارية مرسومة باليد بألوان الطمي والنخيل المطلة على بحيرة قارون.',
    logoInitials: 'خت',
    themeId: 'tunis-fayoum-pottery',
    featured: true,
  },
  {
    id: 'store-damietta-wood',
    slug: 'damietta-walnut-craft',
    brandName: 'منجرة دمياط للأرابيسك',
    artistName: 'أحمد الشرقاوي',
    specialty: 'خشبيات ونحت',
    location: 'دمياط القديمة',
    bio: 'تحف خشبية ومنحوتات أويما وتطعيم بالصدف من أخشاب الجوز والزيتون المعمرة.',
    logoInitials: 'مد',
    themeId: 'damietta-atelier-wood',
    featured: false,
  },
  {
    id: 'store-alexandria-leather',
    slug: 'alexandria-leather-atelier',
    brandName: 'مدبغة الإسكندرية اليدوية',
    artistName: 'يوسف المنصوري',
    specialty: 'مصنوعات جلدية',
    location: 'الإسكندرية — بحري',
    bio: 'حقائب سفر ومحافظ جلدية مخيطة يدوياً بغرزة السرج من الجلود الطبيعية المدبوغة نباتياً.',
    logoInitials: 'مج',
    themeId: 'alexandria-leather-bind',
    featured: false,
  },
  {
    id: 'store-cairo-perfume',
    slug: 'cairo-oud-botanical',
    brandName: 'بيت العود والعطور الملكية',
    artistName: 'سارة الحناوي',
    specialty: 'عطور وشموع',
    location: 'الحسين — القاهرة',
    bio: 'شموع صويا طبيعية وزيوت عطرية مستخلصة من الياسمين واللوتس والعود المعتق.',
    logoInitials: 'بع',
    themeId: 'cairo-perfume-souq',
    featured: true,
  },
];

export const INITIAL_SEED_STORES: ArtisanStore[] = CURATED_VENDOR_SPECS.map(buildStoreFromTheme);
