import {
  CustomWorkshopEntry,
  ProductItem,
  ProductVariantOption,
} from '../types/platform';

export interface CraftSubcategorySpec {
  id: string;
  name: string;
  itemTypes: string[];
}

export interface WorkshopStyleSpec {
  id: string;
  name: string;
  tagline: string;
  subcategories: CraftSubcategorySpec[];
}

/**
 * 36+ Authentic Craft Workshop Styles -> Subcategories -> Product Types
 * Covers rope & textile (macramé, crochet, punch needle -> cushion, runner, carpet, swings),
 * carpentry (fretwork, woodturning, shaping), chemical/casting (resin, concrete, jesmonite),
 * ceramics, copper, leather, silver, candles, glass, etc.
 */
export const WORKSHOP_TAXONOMY: WorkshopStyleSpec[] = [
  {
    id: 'ropes-textiles',
    name: 'الحبال والنسيج اليدوي',
    tagline: 'فن العقد والخيوط الطبيعية من القطن والجوت والكتان',
    subcategories: [
      {
        id: 'macrame',
        name: 'مكرمية',
        itemTypes: [
          'خدادية (كوشن)',
          'مفرش طاولة (رنر)',
          'سجاد (كاربت)',
          'مراجيح وكراسي معلقة',
          'معلقات جدارية',
          'حامل أصص زرع',
          'ستائر مكرمية',
          'شنط وإكسسوارات',
        ],
      },
      {
        id: 'crochet',
        name: 'كروشيه',
        itemTypes: [
          'خدادية كروشيه',
          'مفرش سفرة',
          'سجادة كليم دائرية',
          'شال وملابس يدوية',
          'دمى أميجرومي',
          'سلال تخزين',
          'بطانية أطفال',
        ],
      },
      {
        id: 'punch-needle',
        name: 'بانش نيدل (Punch Needle)',
        itemTypes: [
          'خدادية بانش نيدل',
          'سجاد بارز (كاربت)',
          'لوحة نسيج جدارية',
          'كوستر أكواب',
          'مرآة بإطار صوف',
        ],
      },
      {
        id: 'knitting-wool',
        name: 'تريكو وغزل الصوف',
        itemTypes: [
          'بطانيات صوف طبيعي',
          'أوشحة وقبعات',
          'جوارب وقفازات',
          'ملابس شتوية يدوية',
        ],
      },
      {
        id: 'hand-loom',
        name: 'نول يدوي وأخميم',
        itemTypes: [
          'شال كتان ونيلة',
          'مفارش سرير وسفرة',
          'أقمشة ديكور طبيعية',
          'فوط وحمام مغربي/مصري',
        ],
      },
    ],
  },
  {
    id: 'woodworking',
    name: 'النجارة والأخشاب',
    tagline: 'تشكيل ونحت وحفر وتطعيم الأخشاب الطبيعية المعمرة',
    subcategories: [
      {
        id: 'fretwork-scrollsaw',
        name: 'أركت',
        itemTypes: [
          'صواني تقديم أركت',
          'فوانيس ووحدات إضاءة',
          'لوحات أسماء وزخارف',
          'علب مجوهرات ومناديل',
          'رفوف حائط مزخرفة',
        ],
      },
      {
        id: 'wood-shaping',
        name: 'تشكيل أخشاب طبيعية',
        itemTypes: [
          'ألواح تقطيع وتقديم',
          'طاولات جذع شجر',
          'مرايا بإطار خشب طبيعي',
          'مقاعد وبنش خشب',
        ],
      },
      {
        id: 'woodturning',
        name: 'خراطة خشب',
        itemTypes: [
          'أواني ومباخر مخروطة',
          'شمعدانات خشبية',
          'أطباق فاكهة',
          'هاون ومدق خشبي',
        ],
      },
      {
        id: 'arabesque-oyma',
        name: 'أرابيسك وحفر أويما',
        itemTypes: [
          'مشربيات وفواصل ديكور',
          'صناديق مطعمة بالصدف',
          'لوحات نحت بارز',
          'طاولات شطرنج وطاولة',
        ],
      },
    ],
  },
  {
    id: 'casting-polymers',
    name: 'الريزن والكونكريت والمواد التشكيلية',
    tagline: 'صب وتشكيل خامات الريزن والكونكريت والجيسونايت الحديثة',
    subcategories: [
      {
        id: 'epoxy-resin',
        name: 'ريزن إيبوكسي',
        itemTypes: [
          'صواني تقديم ريزن',
          'ساعات حائط ريزن',
          'طاولات ريزن مع خشب',
          'كوسترات وأطقم مكتب',
          'إكسسوارات وحُلي',
          'فواصل كتب وهدايا',
        ],
      },
      {
        id: 'architectural-concrete',
        name: 'كونكريت معماري',
        itemTypes: [
          'أصص زرع كونكريت',
          'شمعدانات ومباخر',
          'صواني ديكور مودرن',
          'فازات ونوافير صغيرة',
        ],
      },
      {
        id: 'jesmonite',
        name: 'جيسونايت (Jesmonite)',
        itemTypes: [
          'أطقم حمام وتنظيم',
          'كوسترات تيرازو',
          'أواني زينة ملونة',
        ],
      },
      {
        id: 'polymer-clay',
        name: 'طين بوليمر حراري',
        itemTypes: [
          'حلقان وإكسسوارات',
          'مجات ملبّسة بالصلصال',
          'ميداليات ومجسمات',
        ],
      },
    ],
  },
  {
    id: 'pottery-ceramics',
    name: 'الفخار والخزف',
    tagline: 'تشكيل طمي النيل والبورسلين والتزجيج بأفران الحرارة العالية',
    subcategories: [
      {
        id: 'wheel-thrown',
        name: 'تشكيل دولاب الفخار',
        itemTypes: ['فازات وأواني زهور', 'أكواب ومجات قهوة', 'أباريق وأطقم سفرة', 'مباخر خزفية'],
      },
      {
        id: 'tunis-fayoum-paint',
        name: 'خزف مرسوم يدوياً',
        itemTypes: ['أطباق ديكور حائط', 'أطقم شاي وإفطار', 'طواجن فخار مزخرفة'],
      },
      {
        id: 'hand-sculpted-clay',
        name: 'نحت خزفي حر',
        itemTypes: ['تماثيل ومنحوتات', 'أصص نباتات عضوية', 'حامل شموع فني'],
      },
    ],
  },
  {
    id: 'copper-metals',
    name: 'النحاس والمعادن',
    tagline: 'فن التخريم والطرق والنقش على النحاس الأصفر والأحمر',
    subcategories: [
      {
        id: 'khan-alkhalili-piercing',
        name: 'تخريم خان الخليلي',
        itemTypes: ['نجف وفوانيس نحاسية', 'أباجورات إضاءة ظلال', 'شمعدانات مخرمة'],
      },
      {
        id: 'repousse-engraving',
        name: 'نقش وطرق وتكفيت',
        itemTypes: ['صواني ضيافة منقوشة', 'كنك ودلال قهوة', 'لوحات نحاسية مكفتة بالفضة'],
      },
    ],
  },
  {
    id: 'jewelry-silver',
    name: 'الفضة والمجوهرات',
    tagline: 'صياغة الفضة الإسترليني والأحجار شبه الكريمة',
    subcategories: [
      {
        id: 'sterling-silver',
        name: 'صياغة فضة إسترليني',
        itemTypes: ['خواتم فضة', 'أساور وكفوف', 'قلائد وسلاسل', 'أقراط وحلقان'],
      },
      {
        id: 'wire-gemstone',
        name: 'سلك نحاسي وفضي بالأحجار',
        itemTypes: ['تعليقات أحجار كريمة', 'خواتم فيروز وعقيق', 'إكسسوارات بوهيمي'],
      },
    ],
  },
  {
    id: 'natural-leather',
    name: 'الجلود الطبيعية',
    tagline: 'جلود مدبوغة نباتياً مخيطة يدوياً بغرزة السرج',
    subcategories: [
      {
        id: 'saddle-stitch',
        name: 'خياطة يدوية وغرزة السرج',
        itemTypes: ['حقائب يد وسفر', 'محافظ رجالي وحريمي', 'أحزمة جلد طبيعي', 'جرابات لابتوب ومفاتيح'],
      },
      {
        id: 'leather-tooling',
        name: 'نحت وحرق وتلوين الجلد',
        itemTypes: ['أغلفة كتب ومذكرات', 'حقائب منقوشة', 'مقتنيات مكتب جلدية'],
      },
    ],
  },
  {
    id: 'candles-scents',
    name: 'الشموع والعطور والصابون',
    tagline: 'شموع الصويا وشمع العسل والزيوت العطرية النقية',
    subcategories: [
      {
        id: 'soy-candles',
        name: 'شموع صويا ومنحوتة',
        itemTypes: ['شموع معطرة في أوعية', 'شموع أعمدة ومنحوتات', 'فواحات شمعية'],
      },
      {
        id: 'natural-soap-oud',
        name: 'صابون طبيعي وعطور وبخور',
        itemTypes: ['صابون زيت زيتون وأعشاب', 'معطرات جو وخشب عود', 'بخور ومعمول طبيعي'],
      },
    ],
  },
  {
    id: 'glass-stained',
    name: 'الزجاج والزجاج المعشق',
    tagline: 'الزجاج المنفوخ يدوياً وفن التّعشيق بالرصاص والنحاس',
    subcategories: [
      {
        id: 'stained-tiffany',
        name: 'تيفاني وزجاج معشق',
        itemTypes: ['أباجورات ومصابيح زجاج ملون', 'معلقات شمسية (Suncatchers)', 'ألواح ونوافذ ديكور'],
      },
      {
        id: 'blown-painted-glass',
        name: 'زجاج منفوخ ومرسوم',
        itemTypes: ['فازات زجاج منفوخ', 'أكواب وكاسات مرسومة', 'مشكاوات إضاءة إسلامية'],
      },
    ],
  },
  {
    id: 'khayamiya-patchwork',
    name: 'الخيامية والباتشورك',
    tagline: 'فن أبليك القماش التراثي وتنسيق الأقمشة الهندسية',
    subcategories: [
      {
        id: 'khayamiya',
        name: 'أبليك خيامية يدوي',
        itemTypes: ['خداديات خيامية', 'لوحات جدارية', 'مفارش ومفروشات رمضانية', 'ستائر وأغطية'],
      },
      {
        id: 'quilting-patchwork',
        name: 'باتشورك ولحاف يدوي',
        itemTypes: ['مفارش سرير', 'سجاد قماشي', 'حقائب باتشورك'],
      },
    ],
  },
  {
    id: 'baskets-palm',
    name: 'السلال والخوص والنخيل',
    tagline: 'جدل سعف النخيل والجريد والحلفا والغاب والرتان',
    subcategories: [
      {
        id: 'palm-reed',
        name: 'خوص وجريد وسعف نخيل',
        itemTypes: ['أطباق جدارية ملونة', 'سلال تخزين والغسيل', 'أغطية إضاءة بوهيمي (أباجورة)', 'قبعات وحقائب قش'],
      },
    ],
  },
  {
    id: 'mosaic-inlay',
    name: 'الفسيفساء والموزاييك',
    tagline: 'تجميع قطع السيراميك والزجاج والرخام في تكوينات هندسية',
    subcategories: [
      {
        id: 'mosaic-art',
        name: 'موزاييك سيراميك وزجاج',
        itemTypes: ['طاولات حديقة وقهوة', 'مرايا فسيفساء', 'لوحات وجداريات', 'صواني وكوسترات موزاييك'],
      },
    ],
  },
  {
    id: 'mother-of-pearl',
    name: 'التطعيم بالصدف والعظم',
    tagline: 'تطعيم الخشب بالصدف البحري الطبيعي والزخارف المملوكية',
    subcategories: [
      {
        id: 'pearl-inlay',
        name: 'صدف هندسي دقيق',
        itemTypes: ['مرايا مطعمة بالصدف', 'علب مجوهرات ومصاحف', 'طاولات زهر وشطرنج', 'صواني استقبال'],
      },
    ],
  },
  {
    id: 'calligraphy-illumination',
    name: 'الخط العربي والزخرفة والتذهيب',
    tagline: 'لوحات الخط الكوفي والثلث والنسخ وتذهيب الأوراق',
    subcategories: [
      {
        id: 'arabic-calligraphy',
        name: 'خط عربي وتذهيب',
        itemTypes: ['لوحات خطية مؤطرة', 'إهداءات وأسماء بالخط', 'لوحات بردي مزخرفة'],
      },
    ],
  },
  {
    id: 'bookbinding-paper',
    name: 'تغليف الكتب والورق اليدوي',
    tagline: 'تجليد فني بالكتان والجلد وصناعة الورق من الألياف الطبيعية',
    subcategories: [
      {
        id: 'handmade-books',
        name: 'دفاتر وتجليد يدوي',
        itemTypes: ['مفكرات يومية مجلدة', 'ألبومات صور كتان', 'ورق قطني وبردي', 'بطاقات دعوة يدوية'],
      },
    ],
  },
  {
    id: 'stone-alabaster',
    name: 'الحجر والرخام والألباستر',
    tagline: 'نحت حجر الألباستر الشفاف والرخام المصري',
    subcategories: [
      {
        id: 'alabaster-carving',
        name: 'ألبستر ورخام منحوت',
        itemTypes: ['وحدات إضاءة ألباستر', 'مباخر وفازات رخام', 'منحوتات مكتبية'],
      },
    ],
  },
  {
    id: 'wood-resin-hybrid',
    name: 'الخشب والريزن المختلط',
    tagline: 'دمج شرائح الخشب الطبيعي مع الريزن الشفاف والملون',
    subcategories: [
      {
        id: 'river-tables',
        name: 'طاولات النهر والديكور المختلط',
        itemTypes: ['طاولات قهوة وسفرة', 'صواني تقديم خشب وريزن', 'كوسترات وساعات حائط'],
      },
    ],
  },
  {
    id: 'silk-fabric-painting',
    name: 'الرسم على القماش والحرير',
    tagline: 'تلوين يدوي للأوشحة والملابس والمفروشات بألوان ثابتة',
    subcategories: [
      {
        id: 'silk-batik',
        name: 'رسم حرير وباتيك',
        itemTypes: ['أوشحة حرير طبيعي', 'لوحات قماشية', 'خداديات ومفارش مرسومة'],
      },
    ],
  },
  {
    id: 'beading-crystal',
    name: 'الخرز والكريستال والترتر',
    tagline: 'شك وتطريز يدوي بالخرز الياباني والكريستال واللؤلؤ',
    subcategories: [
      {
        id: 'beadwork',
        name: 'أشغال خرز وحقائب لؤلؤ',
        itemTypes: ['حقائب خرز ولؤلؤ', 'إكسسوارات وأساور', 'مفارش خرز وكوسترات'],
      },
    ],
  },
  {
    id: 'wooden-toys-dolls',
    name: 'الدمى والألعاب الخشبية والتعليمية',
    tagline: 'ألعاب منتسوري وأدوات تعليمية آمنة ودمى قماشية',
    subcategories: [
      {
        id: 'montessori-dolls',
        name: 'ألعاب خشبية ودمى قماشية',
        itemTypes: ['مكعبات وبازل خشب', 'عرائس قماشية طبيعية', 'ديكور أرفف أطفال'],
      },
    ],
  },
  {
    id: 'terrarium-botanical',
    name: 'الديكور النباتي والمحفوظ',
    tagline: 'تنسيق حدائق الزجاج (تيراريوم) والطحالب المحفوظة والزهور المجففة',
    subcategories: [
      {
        id: 'terrarium',
        name: 'تيراريوم ونباتات مجففة',
        itemTypes: ['أحواض زجاجية نباتية', 'بوكيهات زهور مجففة', 'لوحات طحلب طبيعي'],
      },
    ],
  },
  {
    id: 'pyrography',
    name: 'الحرق والكي على الخشب (Pyrography)',
    tagline: 'رسم وتظليل حراري دقيق على الخشب والفلين',
    subcategories: [
      {
        id: 'wood-burning',
        name: 'رسم حراري يدوي',
        itemTypes: ['بورتريهات على الخشب', 'لافتات وأسماء متاجر', 'صواني ولوحات تقديم محفورة'],
      },
    ],
  },
  {
    id: 'wrought-iron',
    name: 'الحديد المشغول والفورجيه',
    tagline: 'طرق وتشكيل الحديد بالحدادة الفنية التقليدية',
    subcategories: [
      {
        id: 'blacksmith-decor',
        name: 'حديد مشغول وديكور',
        itemTypes: ['حوامل نباتات وإضاءة', 'إطارات مرايا حديدية', 'أبواب وفواصل ديكور'],
      },
    ],
  },
  {
    id: 'kilim-carpets',
    name: 'السجاد اليدوي والكليم',
    tagline: 'نسج الكليم الصوف وسجاد الحرانية التراثي بالأنوال الرأسية',
    subcategories: [
      {
        id: 'harrania-kilim',
        name: 'كليم صوف وسجاد حائط',
        itemTypes: ['سجاد صالون وممرات', 'معلقات جدارية صوف', 'مشايات ومفارش أرضية'],
      },
    ],
  },
  {
    id: 'aswan-clay-figurines',
    name: 'الطين الأسواني والمجسمات التراثية',
    tagline: 'نحت مجسمات البيئة المصرية والنوبية والريفية',
    subcategories: [
      {
        id: 'clay-miniatures',
        name: 'تماثيل ومجسمات يدوية',
        itemTypes: ['تماثيل تراثية', 'بيوت نوبية مصغرة', 'مقتنيات تذكارية'],
      },
    ],
  },
  {
    id: 'heritage-apparel',
    name: 'الأزياء التراثية والعباءات اليدوية',
    tagline: 'تطريز بدوي وسيناوي ونوبي على القطن والكتان',
    subcategories: [
      {
        id: 'embroidered-garments',
        name: 'أزياء مطرزة يدوياً',
        itemTypes: ['قفاطين وعباءات', 'شالات مطرزة', 'أحزمة وشنط تراثية'],
      },
    ],
  },
  {
    id: 'botanical-apothecary',
    name: 'مستحضرات العناية والأعشاب الطبيعية',
    tagline: 'زيوت معصورة على البارد وأملاح استحمام وكريمات شمع العسل',
    subcategories: [
      {
        id: 'herbal-care',
        name: 'عناية طبيعية بالبشرة',
        itemTypes: ['زيوت طبيعية وكريمات', 'أملاح وسكراب', 'مجموعات سبا وهدايا'],
      },
    ],
  },
  {
    id: 'wire-sculpting',
    name: 'تشكيل السلك المعدني (Wire Art)',
    tagline: 'تطويع الأسلاك النحاسية والألومنيوم في مجسمات وأشجار كريمة',
    subcategories: [
      {
        id: 'wire-trees',
        name: 'أشجار أسلاك ومجسمات',
        itemTypes: ['أشجار أحجار كريمة', 'لوحات خطوط معدنية', 'منحوتات مكتبية'],
      },
    ],
  },
  {
    id: 'handmade-instruments',
    name: 'الأدوات الموسيقية التراثية',
    tagline: 'صناعة العود والدف والطبلة والناي يدوياً من الخشب والجلد',
    subcategories: [
      {
        id: 'oud-percussion',
        name: 'آلات وترية وإيقاعية',
        itemTypes: ['عود يدوي مطعم', 'دف وطبلة مزخرفة', 'ناي ومزمار'],
      },
    ],
  },
  {
    id: 'burlap-jute-bags',
    name: 'صناعة حقائب الخيش والكانفاس',
    tagline: 'حقائب صيفية وتجهيز شنط التسوق الصديقة للبيئة',
    subcategories: [
      {
        id: 'eco-bags',
        name: 'حقائب خيش وكانفاس مرسومة',
        itemTypes: ['حقائب بحر وتسوق', 'باوتش ومقالم', 'أغطية زجاجات وهدايا'],
      },
    ],
  },
  {
    id: 'fine-painting',
    name: 'الرسم الزيتي والمائي والبورتريه',
    tagline: 'لوحات أصلية مرسومة باليد على الكانفاس والورق القطني',
    subcategories: [
      {
        id: 'canvas-art',
        name: 'لوحات فنية أصلية',
        itemTypes: ['لوحات كانفاس كبيرة', 'لوحات مائية مؤطرة', 'بورتريهات مخصصة'],
      },
    ],
  },
  {
    id: 'islamic-geometry',
    name: 'الفنون الإسلامية والهندسة التراثية',
    tagline: 'الأطباق النجمية والزخارف المعمارية بالخشب والجبس والسيراميك',
    subcategories: [
      {
        id: 'geometric-panels',
        name: 'أطباق نجمية وجداريات',
        itemTypes: ['لوحات هندسية مفرغة', 'فواصل غرف إسلامية', 'وحدات ديكور أسقف وجدران'],
      },
    ],
  },
  {
    id: 'upcycling-craft',
    name: 'إعادة التدوير الفني (Upcycling)',
    tagline: 'تحويل الزجاجات والأخشاب والأقمشة المستعادة إلى قطع ديكور فاخرة',
    subcategories: [
      {
        id: 'eco-upcycle',
        name: 'تصاميم مستدامة معاد تدويرها',
        itemTypes: ['مصابيح زجاج معاد تشكيله', 'أثاث خشبي مجدد', 'حقائب أقمشة معاد تدويرها'],
      },
    ],
  },
  {
    id: 'hospitality-coffee',
    name: 'مستلزمات الضيافة والقهوة العربية',
    tagline: 'أطقم القهوة والتمور والصواني التراثية المخصصة للمجالس',
    subcategories: [
      {
        id: 'coffee-sets',
        name: 'أطقم ضيافة ومباخر',
        itemTypes: ['أطقم فناجين وبخور', 'صواني ضيافة فاخرة', 'علب تمر وحلوى'],
      },
    ],
  },
  {
    id: 'bridal-souvenirs',
    name: 'تجهيزات العرائس والهدايا التذكارية',
    tagline: 'توزيعات أفراح وكتب كتاب وصواني شبكة مصممة حسب الطلب',
    subcategories: [
      {
        id: 'wedding-crafts',
        name: 'هدايا ومستلزمات مناسبات',
        itemTypes: ['طارات تطريز للزفاف', 'صواني شبكة بالريزن/الخشب', 'توزيعات شموع وعطور'],
      },
    ],
  },
  {
    id: 'kids-room-decor',
    name: 'ديكور غرف الأطفال اليدوي',
    tagline: 'أضواء ليلية ورايات وأسماء أطفال بألوان هادئة وآمنة',
    subcategories: [
      {
        id: 'nursery-decor',
        name: 'زينة وإضاءة غرف أطفال',
        itemTypes: ['لافتات أسماء أطفال', 'معلقات سرير (موبايل)', 'أرفف وسلال ألعاب'],
      },
    ],
  },
];

export function getMergedWorkshops(
  customWorkshops?: CustomWorkshopEntry[],
  products?: ProductItem[]
): WorkshopStyleSpec[] {
  const map = new Map<string, WorkshopStyleSpec>();

  for (const w of WORKSHOP_TAXONOMY) {
    map.set(w.name, {
      ...w,
      subcategories: w.subcategories.map((s) => ({
        ...s,
        itemTypes: [...s.itemTypes],
      })),
    });
  }

  const mergeEntry = (wsName?: string, subName?: string, itemName?: string) => {
    const wTrim = wsName?.trim();
    if (!wTrim) return;
    let ws = map.get(wTrim);
    if (!ws) {
      ws = {
        id: `custom-ws-${wTrim}`,
        name: wTrim,
        tagline: 'ورشة مخصصة من إعداد الفنان',
        subcategories: [],
      };
      map.set(wTrim, ws);
    }

    const sTrim = subName?.trim();
    if (!sTrim) return;
    let sub = ws.subcategories.find((s) => s.name === sTrim || s.id === sTrim);
    if (!sub) {
      sub = {
        id: `custom-sub-${sTrim}`,
        name: sTrim,
        itemTypes: [],
      };
      ws.subcategories.push(sub);
    }

    const iTrim = itemName?.trim();
    if (iTrim && !sub.itemTypes.includes(iTrim)) {
      sub.itemTypes.push(iTrim);
    }
  };

  for (const cw of customWorkshops || []) {
    mergeEntry(cw.name);
    for (const cs of cw.subcategories || []) {
      mergeEntry(cw.name, cs.name);
      for (const it of cs.itemTypes || []) {
        mergeEntry(cw.name, cs.name, it);
      }
    }
  }

  for (const prod of products || []) {
    mergeEntry(prod.workshopStyle, prod.craftSubcategory, prod.itemType || prod.category);
  }

  return Array.from(map.values());
}

export function upsertCustomTaxonomyEntry(
  current: CustomWorkshopEntry[] | undefined,
  workshopName: string,
  subcategoryName?: string,
  itemTypeName?: string
): CustomWorkshopEntry[] {
  const wTrim = workshopName.trim();
  if (!wTrim) return current ? [...current] : [];

  const list: CustomWorkshopEntry[] = (current || []).map((w) => ({
    ...w,
    subcategories: (w.subcategories || []).map((s) => ({
      ...s,
      itemTypes: [...s.itemTypes],
    })),
  }));

  let ws = list.find((w) => w.name === wTrim);
  if (!ws) {
    ws = {
      id: `cw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: wTrim,
      subcategories: [],
    };
    list.push(ws);
  }

  const sTrim = subcategoryName?.trim();
  if (sTrim) {
    let sub = ws.subcategories.find((s) => s.name === sTrim);
    if (!sub) {
      sub = {
        id: `csub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: sTrim,
        itemTypes: [],
      };
      ws.subcategories.push(sub);
    }
    const iTrim = itemTypeName?.trim();
    if (iTrim && !sub.itemTypes.includes(iTrim)) {
      sub.itemTypes.push(iTrim);
    }
  }

  return list;
}

export function getWorkshopStyleByName(
  name?: string,
  customWorkshops?: CustomWorkshopEntry[],
  products?: ProductItem[]
): WorkshopStyleSpec | undefined {
  if (!name) return undefined;
  const merged =
    customWorkshops || products
      ? getMergedWorkshops(customWorkshops, products)
      : WORKSHOP_TAXONOMY;
  return merged.find((w) => w.name === name || w.id === name);
}

export function getSubcategoriesForWorkshop(
  workshopName?: string,
  customWorkshops?: CustomWorkshopEntry[],
  products?: ProductItem[]
): CraftSubcategorySpec[] {
  const found = getWorkshopStyleByName(workshopName, customWorkshops, products);
  return found ? found.subcategories : [];
}

export function getItemTypesForSubcategory(
  workshopName?: string,
  subcatName?: string,
  customWorkshops?: CustomWorkshopEntry[],
  products?: ProductItem[]
): string[] {
  const subs = getSubcategoriesForWorkshop(workshopName, customWorkshops, products);
  const sub = subs.find((s) => s.name === subcatName || s.id === subcatName);
  return sub ? sub.itemTypes : [];
}

/**
 * Resolves the variant labels available for any product (supports both new multi-price
 * `variantOptions` and legacy `variants` array).
 */
export function getProductVariantLabels(product: ProductItem): string[] {
  if (product.variantOptions && product.variantOptions.length > 0) {
    return product.variantOptions.map((v) => v.label);
  }
  return product.variants || [];
}

/**
 * Resolves price + compareAtPrice for a selected size/variant, falling back cleanly
 * to the base product price if no specific variant override exists.
 */
export function getProductPricingForVariant(
  product: ProductItem,
  variantLabel?: string
): { price: number; compareAtPrice?: number; activeOption?: ProductVariantOption } {
  if (product.variantOptions && product.variantOptions.length > 0) {
    const matched =
      (variantLabel
        ? product.variantOptions.find((v) => v.label === variantLabel)
        : undefined) || product.variantOptions[0];
    return {
      price: matched.price,
      compareAtPrice: matched.compareAtPrice ?? product.compareAtPrice,
      activeOption: matched,
    };
  }
  return {
    price: product.price,
    compareAtPrice: product.compareAtPrice,
  };
}

/**
 * Resolves full readable craft path (Workshop -> Subcategory -> ItemType or Category)
 */
export function getProductTaxonomyBreadcrumbs(product: ProductItem): string[] {
  const parts = [product.workshopStyle, product.craftSubcategory, product.itemType].filter(
    (x): x is string => Boolean(x && x.trim())
  );
  if (parts.length > 0) return parts;
  return product.category ? [product.category] : [];
}
