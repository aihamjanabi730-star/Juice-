import { FlavorId, FlavorSpec, IngredientPartKey } from '../data/flavors';

export type Language = 'en' | 'ar';

export interface UIStrings {
  brand: string;
  nav: {
    flavors: string;
    notes: string;
    exploded: string;
    harvest: string;
  };
  reserveBox: string;
  dragToRotate: string;
  mlChilled: string;
  scrollToExplode: string;
  exploded: {
    eyebrow: string;
    eyebrowSub: string;
    title: string;
  };
  notes: {
    eyebrow: string;
    pressTemp: string;
    vitaminC: string;
    energy: string;
    kcal: string;
    dv: string;
    sensoryTitle: string;
    sensorySub: string;
    sweetness: string;
    acidity: string;
    body: string;
    aroma: string;
    pairings: string;
  };
  craft: {
    eyebrow: string;
    eyebrowSub: string;
    title: string;
    openExploded: string;
    inspect: string;
  };
  harvest: {
    eyebrow: string;
    eyebrowSub: string;
    title: string;
    reserveCta: string;
    viewingNow: string;
    switchFlavor: string;
    sugarSuffix: string;
  };
  footer: {
    line1: string;
    line2: string;
    copyright: string;
  };
  dock: {
    hide: string;
    controls: string;
    inspect: string;
    assemble: string;
    prevLabel: string;
    nextLabel: string;
    showLabel: string;
    pauseRotation: string;
    resumeRotation: string;
    resetView: string;
    mute: string;
    unmute: string;
    exitInspect: string;
    inspectIngredients: string;
    paginationNav: string;
    dockRegion: string;
    selectFlavorGroup: string;
  };
  modal: {
    close: string;
    eyebrowPrefix: string;
    eyebrowSuffix: string;
    title: string;
    subtitle: string;
    flightSize: string;
    bottles: string;
    eachVolume: string;
    fullName: string;
    namePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    submit: string;
    errorName: string;
    errorEmail: string;
    savedTitle: string;
    savedBody: (name: string, pack: string, refCode: string) => string;
    includedLine: string;
    returnBtn: string;
  };
  langToggle: string;
  langToggleAria: string;
}

export const UI_STRINGS: Record<Language, UIStrings> = {
  en: {
    brand: 'Solene',
    nav: {
      flavors: 'Flavors',
      notes: 'Notes',
      exploded: 'Exploded',
      harvest: 'Harvest',
    },
    reserveBox: 'Reserve Box',
    dragToRotate: 'Drag the glass to rotate',
    mlChilled: 'ml chilled',
    scrollToExplode: 'Scroll to explode ingredients',
    exploded: {
      eyebrow: 'Exploded Anatomy',
      eyebrowSub: 'Scroll to separate every layer',
      title: 'Every layer suspended in mid-air',
    },
    notes: {
      eyebrow: '01. Tasting Notes',
      pressTemp: 'Press Temp',
      vitaminC: 'Vitamin C',
      energy: 'Energy',
      kcal: 'kcal',
      dv: 'DV',
      sensoryTitle: 'Sensory balance',
      sensorySub: 'Profile shifts live when you switch flavors.',
      sweetness: 'Sweetness',
      acidity: 'Acidity',
      body: 'Body',
      aroma: 'Aroma',
      pairings: 'Suggested Pairings',
    },
    craft: {
      eyebrow: '02. Ingredient Anatomy',
      eyebrowSub: 'Interactive 3D layers',
      title: 'Inspect every element in the glass',
      openExploded: 'Open 3D Exploded View',
      inspect: 'Inspect',
    },
    harvest: {
      eyebrow: '03. Harvest Collection',
      eyebrowSub: 'Five single-fruit pressings',
      title: 'Experience the complete tasting flight',
      reserveCta: 'Reserve Tasting Box',
      viewingNow: 'Viewing now',
      switchFlavor: 'Switch flavor',
      sugarSuffix: 'g sugar',
    },
    footer: {
      line1: 'Cold-pressed to order',
      line2: 'No added sweeteners',
      copyright: '© 2026 Solene',
    },
    dock: {
      hide: 'Hide',
      controls: 'Controls',
      inspect: 'Inspect',
      assemble: 'Assemble',
      prevLabel: 'Previous flavor',
      nextLabel: 'Next flavor',
      showLabel: 'Show flavor',
      pauseRotation: 'Pause rotation',
      resumeRotation: 'Resume rotation',
      resetView: 'Reset 3D camera view',
      mute: 'Mute sound effects',
      unmute: 'Unmute sound effects',
      exitInspect: 'Exit ingredient inspection',
      inspectIngredients: 'Inspect ingredients',
      paginationNav: 'Flavor pagination',
      dockRegion: 'Flavor and 3D controls',
      selectFlavorGroup: 'Select juice flavor',
    },
    modal: {
      close: 'Close tasting box reservation',
      eyebrowPrefix: 'Seasonal flight',
      eyebrowSuffix: 'All 5 flavors',
      title: 'Reserve Tasting Box',
      subtitle: 'Chilled single-fruit pressings packed fresh in insulated glass carriers.',
      flightSize: 'Flight size',
      bottles: 'bottles',
      eachVolume: '330 ml each',
      fullName: 'Full name',
      namePlaceholder: 'Elena Morales',
      email: 'Email address',
      emailPlaceholder: 'elena@example.com',
      submit: 'Confirm Reservation',
      errorName: 'Please enter your name so we can label your tasting box.',
      errorEmail: 'Please enter a valid email address.',
      savedTitle: 'Reservation saved',
      savedBody: (name, pack, refCode) =>
        `Thank you, ${name}. Your ${pack}-bottle seasonal tasting flight reference is ${refCode}.`,
      includedLine: 'Includes Strawberry, Blueberry, Blackberry, Doucheberry, and Goldenberry.',
      returnBtn: 'Return to gallery',
    },
    langToggle: 'عربي',
    langToggleAria: 'Switch language to Arabic',
  },
  ar: {
    brand: 'سولين',
    nav: {
      flavors: 'النكهات',
      notes: 'النوتات',
      exploded: 'التفاصيل',
      harvest: 'الحصاد',
    },
    reserveBox: 'احجز الصندوق',
    dragToRotate: 'اسحب الكأس للتدوير',
    mlChilled: 'مل مُبرّد',
    scrollToExplode: 'مرّر للأسفل لتفكيك المكونات',
    exploded: {
      eyebrow: 'تفكيك الطبقات',
      eyebrowSub: 'مرّر لفصل كل مكوّن',
      title: 'كل طبقة معلّقة في الهواء',
    },
    notes: {
      eyebrow: '٠١. نوتات التذوّق',
      pressTemp: 'حرارة العصر',
      vitaminC: 'فيتامين سي',
      energy: 'السعرات',
      kcal: 'سعرة',
      dv: 'يومي',
      sensoryTitle: 'التوازن الحسي',
      sensorySub: 'يتغيّر المذاق مباشرةً عند تبديل النكهة.',
      sweetness: 'الحلاوة',
      acidity: 'الحموضة',
      body: 'القوام',
      aroma: 'العبير',
      pairings: 'توليفات مقترحة',
    },
    craft: {
      eyebrow: '٠٢. تشريح المكونات',
      eyebrowSub: 'طبقات ثلاثية الأبعاد تفاعلية',
      title: 'استكشف كل عنصر داخل الكأس',
      openExploded: 'عرض التفكيك ثلاثي الأبعاد',
      inspect: 'استكشف',
    },
    harvest: {
      eyebrow: '٠٣. مجموعة الحصاد',
      eyebrowSub: 'خمس عصرات فاكهة طبيعية',
      title: 'اختبر تجربة التذوّق الكاملة',
      reserveCta: 'احجز صندوق التذوّق',
      viewingNow: 'تعرض الآن',
      switchFlavor: 'بدّل النكهة',
      sugarSuffix: 'غ سكر',
    },
    footer: {
      line1: 'يُعصر على البارد عند الطلب',
      line2: 'بدون سكريات مضافة',
      copyright: '© ٢٠٢٦ سولين',
    },
    dock: {
      hide: 'إخفاء',
      controls: 'الأدوات',
      inspect: 'استكشف',
      assemble: 'تجميع',
      prevLabel: 'النكهة السابقة',
      nextLabel: 'النكهة التالية',
      showLabel: 'عرض النكهة',
      pauseRotation: 'إيقاف الدوران',
      resumeRotation: 'تشغيل الدوران',
      resetView: 'إعادة ضبط الكاميرا',
      mute: 'كتم الصوت',
      unmute: 'تشغيل الصوت',
      exitInspect: 'إنهاء استكشاف المكونات',
      inspectIngredients: 'استكشاف المكونات',
      paginationNav: 'ترقيم النكهات',
      dockRegion: 'أدوات النكهات والعرض ثلاثي الأبعاد',
      selectFlavorGroup: 'اختر نكهة العصير',
    },
    modal: {
      close: 'إغلاق نافذة الحجز',
      eyebrowPrefix: 'مجموعة موسمية',
      eyebrowSuffix: 'جميع النكهات الخمس',
      title: 'احجز صندوق التذوّق',
      subtitle: 'عصرات فاكهة مُبرّدة طازجة تُعبّأ في عبوات زجاجية عازلة.',
      flightSize: 'حجم المجموعة',
      bottles: 'زجاجات',
      eachVolume: '٣٣٠ مل لكل عبوة',
      fullName: 'الاسم الكامل',
      namePlaceholder: 'ليلى المنصور',
      email: 'البريد الإلكتروني',
      emailPlaceholder: 'layla@example.com',
      submit: 'تأكيد الحجز',
      errorName: 'يرجى إدخال اسمك لتسجيل صندوق التذوّق باسمك.',
      errorEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
      savedTitle: 'تم حفظ الحجز',
      savedBody: (name, pack, refCode) =>
        `شكراً لك يا ${name}. رقم حجز مجموعة التذوّق (${pack} زجاجات) هو ${refCode}.`,
      includedLine: 'تشمل الفراولة، التوت الأزرق، التوت الأسود، دوش بيري، والتوت الذهبي.',
      returnBtn: 'العودة إلى المعرض',
    },
    langToggle: 'EN',
    langToggleAria: 'Switch language to English',
  },
};

interface FlavorTranslationAr {
  name: string;
  shortNote: string;
  tagline: string;
  description: string;
  originRegion: string;
  harvestSeason: string;
  tastingNotes: string[];
  pairings: string[];
  ingredients: Record<
    IngredientPartKey,
    { name: string; role: string; origin: string; description: string }
  >;
}

const AR_FLAVORS: Record<FlavorId, FlavorTranslationAr> = {
  strawberry: {
    name: 'الفراولة',
    shortNote: 'توت ياقوتي ناضج بالشمس ونعناع الحديقة',
    tagline: 'حلاوة مخملية مشرقة مع لمسة منعشة من النعناع.',
    description:
      'تُعصر فراولة مارا دي بوا على البارد خلال ست ساعات من قطاف الفجر لتمنح رحيقاً ياقوتياً فواحاً يتناغم مع نفحات الزهور ولمسة لطيفة من النعناع الطازج.',
    originRegion: 'بساتين وادي اللوار',
    harvestSeason: 'مايو — يوليو',
    tastingNotes: ['مربى التوت البري', 'ماء الورد', 'نعناع مطحون'],
    pairings: ['تارت اللوز', 'جبن الماعز الناعم', 'برغموت فوار'],
    ingredients: {
      fruit: {
        name: 'فراولة مارا كاملة',
        role: 'الفاكهة الأساسية',
        origin: 'وادي اللوار، فرنسا',
        description: 'حبات قرمزية منتقاة يدوياً ببذورها الذهبية لعمق طبيعي يشبه العسل.',
      },
      juice: {
        name: 'رحيق الياقوت الأول',
        role: 'القلب المُبرّد',
        origin: 'عصر بارد فوري',
        description: 'عصير غير مُصفّى يُعصر ببطء للحفاظ على اللون الزاهي والرائحة العطرية.',
      },
      garnish: {
        name: 'نعناع الحديقة الحلو',
        role: 'لمسة نباتية',
        origin: 'بيوت زجاجية تراثية',
        description: 'غصن نعناع بارد يُضاف فوق الحافة لإبراز العبير الفواح.',
      },
      ice: {
        name: 'مكعبات ثلج الألب النقية',
        role: 'توازن البرودة',
        origin: 'مياه مفلترة ثلاثياً',
        description: 'مكعبات كريستالية مجمدة ببطء لتبريد نقي بأقل تخفيف ممكن.',
      },
      glass: {
        name: 'كأس كريستال مثقّل',
        role: 'الإناء',
        origin: 'زجاج مشطّب يدوياً',
        description: 'حافة رفيعة توصل عبير التوت بوضوح مع قاعدة بصرية ثقيلة.',
      },
    },
  },
  blueberry: {
    name: 'التوت الأزرق',
    shortNote: 'توت المرتفعات والخزامى الغسقي',
    tagline: 'صفاء ياقوتي أزرق بلمسة معدنية منعشة.',
    description:
      'يُجمع من المنحدرات الشمالية الباردة حيث تركّز الليالي المنعشة السكريات الطبيعية، ليلمع كل كأس بلون نيلي غني بمضادات الأكسدة وتوازن رقيق من رعي الحمام الليموني.',
    originRegion: 'سواحل مين البرية',
    harvestSeason: 'يوليو — سبتمبر',
    tastingNotes: ['برقوق أزرق', 'بنفسج ناعم', 'لويزة ليمونية'],
    pairings: ['بريوش الهيل', 'جبن غودا معتّق', 'بندق محمص'],
    ingredients: {
      fruit: {
        name: 'توت أزرق بري صغير',
        role: 'الفاكهة الأساسية',
        origin: 'سهول مين، أمريكا',
        description: 'حبات صغيرة سميكة القشرة مغطاة بغبار فضي طبيعي لنكهة مركّزة.',
      },
      juice: {
        name: 'خلاصة التوت النيلي',
        role: 'القلب المُبرّد',
        origin: 'عصر بارد فوري',
        description: 'عصرة ياقوتية عميقة متوازنة بنقعة باردة من اللويزة العطرية.',
      },
      garnish: {
        name: 'تاج نعناع بارد الأطراف',
        role: 'لمسة نباتية',
        origin: 'أحواض أعشاب شمالية',
        description: 'أوراق غضة منعشة تعكس برودة الساحل وحلاوة التوت.',
      },
      ice: {
        name: 'مكعبات ثلج الألب النقية',
        role: 'توازن البرودة',
        origin: 'مياه مفلترة ثلاثياً',
        description: 'صفاء نقي يحافظ على إشراقة اللون الأزرق من أول رشفة حتى الأخيرة.',
      },
      glass: {
        name: 'كأس كريستال مثقّل',
        role: 'الإناء',
        origin: 'زجاج مشطّب يدوياً',
        description: 'جدران عاكسة تبرز التدرج البنفسجي المزرق تحت الإضاءة.',
      },
    },
  },
  blackberry: {
    name: 'التوت الأسود',
    shortNote: 'فصوص العليق المخملية والزعتر البري',
    tagline: 'ثراء برقوقي عميق تلطفه لمسات الأعشاب الخشبية.',
    description:
      'يُقطف عند تمام نضجه اللامع من أسيجة مشمسة ليقدم قواماً مخملياً داكناً يجمع بين الحموضة المشرقة وعبير الزعتر البري.',
    originRegion: 'أسيجة ويلاميت',
    harvestSeason: 'أغسطس — أكتوبر',
    tastingNotes: ['كشمش أسود', 'كاكاو ناعم', 'زعتر بري'],
    pairings: ['تارت الشوكولاتة الداكنة', 'تين مشوي', 'جبن بيكورينو'],
    ingredients: {
      fruit: {
        name: 'توت العليق المتراص',
        role: 'الفاكهة الأساسية',
        origin: 'وادي ويلاميت، أمريكا',
        description: 'حبات لامعة متعددة الفصوص غنية بالنعومة والعمق الطبيعي.',
      },
      juice: {
        name: 'عصرة التوت المخملية',
        role: 'القلب المُبرّد',
        origin: 'عصر بارد فوري',
        description: 'عصر هيدروليكي بطيء يستخلص اللون البرقوقي الغني دون مرارة البذور.',
      },
      garnish: {
        name: 'غصن أعشاب عطرية',
        role: 'لمسة نباتية',
        origin: 'مدرجات المرتفعات',
        description: 'أوراق خضراء تعيد إحياء أجواء الغابات الظليلة.',
      },
      ice: {
        name: 'مكعبات ثلج الألب النقية',
        role: 'توازن البرودة',
        origin: 'مياه مفلترة ثلاثياً',
        description: 'قطع ثلجية كثيفة تبرّد القوام الغني دون إضعاف عبيره.',
      },
      glass: {
        name: 'كأس كريستال مثقّل',
        role: 'الإناء',
        origin: 'زجاج مشطّب يدوياً',
        description: 'قاعدة بصرية سميكة تعكس بريقاً برقوقياً ساحراً على السطح.',
      },
    },
  },
  doucheberry: {
    name: 'دوش بيري',
    shortNote: 'توت جبلي مُثلّج وزهور نباتية بيضاء',
    tagline: 'توت ألب نادر تتخلله نسمات الضباب الجليدي المنعشة.',
    description:
      'يُحصد مرة واحدة سنوياً على امتداد الوديان الجبلية الضبابية، ويمزج التوت الندي بلون الفيروز مع زهرة البيلسان ولمسة نباتية متألقة.',
    originRegion: 'قمم الدولوميت الضبابية',
    harvestSeason: 'سبتمبر — أكتوبر',
    tastingNotes: ['توت ندي بارد', 'ضباب البيلسان', 'كمثرى خضراء'],
    pairings: ['بسكويت اليوزو', 'ريكوتا طازجة', 'شاي أبيض'],
    ingredients: {
      fruit: {
        name: 'توت دوش بيري البري المثلّج',
        role: 'الفاكهة الأساسية',
        origin: 'سفوح الدولوميت، إيطاليا',
        description: 'حبات برية مغلفة بالندى تتميز بقرمشة معدنية وختام عطري.',
      },
      juice: {
        name: 'نقيع نباتي جليدي',
        role: 'القلب المُبرّد',
        origin: 'عصر بارد فوري',
        description: 'مزيج زجاجي بلون البحر معطر ببتلات البيلسان البرية.',
      },
      garnish: {
        name: 'ورقة فضية خضراء منعشة',
        role: 'لمسة نباتية',
        origin: 'حدائق الألب المحمية',
        description: 'أوراق عطرية باردة تضيف نفحة عليا مفعمة بالحيوية.',
      },
      ice: {
        name: 'مكعبات ثلج الألب النقية',
        role: 'توازن البرودة',
        origin: 'مياه مفلترة ثلاثياً',
        description: 'حواف بلورية حادة تعزز انعكاسات اللون الفيروزي اللامع.',
      },
      glass: {
        name: 'كأس كريستال مثقّل',
        role: 'الإناء',
        origin: 'زجاج مشطّب يدوياً',
        description: 'تصميم انسيابي يبرز تصاعد الفقاعات الدقيقة في الداخل.',
      },
    },
  },
  goldenberry: {
    name: 'التوت الذهبي',
    shortNote: 'فانوس ذهبي وعسل بري مشمس',
    tagline: 'حموضة استوائية مشرقة يلفها دفء البساتين الذهبية.',
    description:
      'ينمو التوت الذهبي داخل أغلفة ورقية تشبه الفوانيس في أعالي الأنديز، ليفاجئك بطعم الأناناس المنعش وعسل الزهور وإشراقة الزعفران عند عصره على البارد.',
    originRegion: 'مدرجات الوادي المقدس',
    harvestSeason: 'أبريل — يونيو',
    tastingNotes: ['قشر الأناناس', 'عسل الزهور البرية', 'حمضيات الزعفران'],
    pairings: ['جوز الهند المحمص', 'كعك الفستق', 'جبن مانشيجو معتّق'],
    ingredients: {
      fruit: {
        name: 'توت الأنديز الذهبي',
        role: 'الفاكهة الأساسية',
        origin: 'الوادي المقدس، بيرو',
        description: 'كرات كهرمانية لامعة تُستخرج برفق من أغلفتها الورقية الرقيقة.',
      },
      juice: {
        name: 'رحيق الشمس الحمضي',
        role: 'القلب المُبرّد',
        origin: 'عصر بارد فوري',
        description: 'عصرة استوائية غنية طبيعياً بفيتامين سي ونعومة مشرقة.',
      },
      garnish: {
        name: 'قشرة فانوس ونعناع طازج',
        role: 'لمسة نباتية',
        origin: 'حصاد مدرجات الأنديز',
        description: 'بتلات الكأس الورقية تؤطر الزجاج كتحفة شمسية دافئة.',
      },
      ice: {
        name: 'مكعبات ثلج الألب النقية',
        role: 'توازن البرودة',
        origin: 'مياه مفلترة ثلاثياً',
        description: 'تنكسر أشعة الكهرمان بنقاء عبر الأوجه البلورية الباردة.',
      },
      glass: {
        name: 'كأس كريستال مثقّل',
        role: 'الإناء',
        origin: 'زجاج مشطّب يدوياً',
        description: 'شفافية بصرية تبرز الوهج الذهبي الصاعد من القاعدة.',
      },
    },
  },
};

export function getLocalizedFlavor(flavor: FlavorSpec, lang: Language): FlavorSpec {
  if (lang === 'en') return flavor;
  const ar = AR_FLAVORS[flavor.id];
  if (!ar) return flavor;
  return {
    ...flavor,
    name: ar.name,
    shortNote: ar.shortNote,
    tagline: ar.tagline,
    description: ar.description,
    originRegion: ar.originRegion,
    harvestSeason: ar.harvestSeason,
    tastingNotes: ar.tastingNotes,
    pairings: ar.pairings,
    ingredients: flavor.ingredients.map((item) => {
      const tr = ar.ingredients[item.key];
      return tr ? { ...item, ...tr } : item;
    }),
  };
}
