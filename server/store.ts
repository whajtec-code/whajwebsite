import fs from 'fs';
import path from 'path';
import type { WahjDatabase } from '../src/types';

const BUNDLED_DATA_DIR = path.resolve(process.cwd(), 'data');
const BUNDLED_DB_FILE = path.join(BUNDLED_DATA_DIR, 'wahj-db.json');
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = IS_SERVERLESS ? '/tmp/wahj-data' : BUNDLED_DATA_DIR;
const DB_FILE = path.join(DATA_DIR, 'wahj-db.json');
export const CURRENT_SCHEMA_VERSION = 3;

let memoryFallbackDb: WahjDatabase | null = null;

export function createSeedDatabase(): WahjDatabase {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    settings: {
      brandName: 'وهج التقنية الحديثة',
      englishBrandName: 'WAHJ MODERN TECHNOLOGY',
      tagline: 'حلول تقنية متكاملة لقطاع الأعمال',
      heroKicker: 'الرياض · المملكة العربية السعودية',
      heroTitle: 'شريك تقني متكامل لقطاع الأعمال',
      heroSubtitle:
        'تجهيز بيئات العمل، توريد الأجهزة والمعدات المكتبية، أنظمة المراقبة والحضور، الشبكات وغرف الخوادم، والحلول السحابية.',
      heroPrimaryCta: 'اطلب عرض سعر',
      aboutTitle: 'من نحن',
      aboutDescription:
        'وهج التقنية الحديثة مؤسسة سعودية مقرّها الرياض، متخصصة في تقديم الحلول التقنية والخدمات المساندة للشركات والمنشآت. نقدّم منظومة خدمات متكاملة مع التزام راسخ بالجودة والدقة وسرعة الاستجابة.',
      vision:
        'أن نكون من أكثر الشركاء التقنيين موثوقيةً لدى المنشآت في المملكة العربية السعودية، عبر حلول متكاملة ترتقي بكفاءة بيئات الأعمال.',
      mission:
        'تقديم حلول وخدمات تقنية متكاملة وموثوقة، تمكّن عملاءنا من تطوير أعمالهم ورفع كفاءتهم التشغيلية، وتضمن استمرارية أنظمتهم وأجهزتهم.',
      values: [
        {
          title: 'الجودة',
          englishTitle: 'QUALITY',
          description: 'معايير عالية في كل ما نقدّمه.',
        },
        {
          title: 'الموثوقية',
          englishTitle: 'RELIABILITY',
          description: 'حلول مجرّبة وأداء مستقر.',
        },
        {
          title: 'سرعة الاستجابة',
          englishTitle: 'RESPONSIVENESS',
          description: 'دعم فوري يحدّ من التوقف.',
        },
        {
          title: 'التكامل',
          englishTitle: 'INTEGRATION',
          description: 'جهة واحدة لجميع احتياجاتكم.',
        },
      ],
      contactEmail: 'whaj.tec@gmail.com',
      supportPhone: '056 620 5000',
      managementPhone: '053 232 3606',
      socialHandle: '@whjtech',
      contactAddress: 'الرياض، المملكة العربية السعودية',
      workingHours: 'الأحد – الخميس · 9:00 صباحاً – 6:00 مساءً',
      profilePdfUrl: '/assets/aistudio/WAHJ-Profile-1_261204_161441_945925e1.pdf',
      stats: {
        specialisedServices: 10,
        sectorsServed: 6,
        deliveryStages: 4,
      },
    },
    services: [
      {
        id: 'srv-01',
        order: '01',
        title: 'القرطاسية والمستلزمات المكتبية',
        englishTitle: 'Stationery & Office Supplies',
        group: 'حلول بيئات العمل',
        summary:
          'توريد متكامل للقرطاسية والمستلزمات المكتبية بجودة عالية تلبي الاحتياج التشغيلي اليومي.',
        visible: true,
      },
      {
        id: 'srv-02',
        order: '02',
        title: 'تركيب وتجهيز الأثاث المكتبي',
        englishTitle: 'Office Furniture & Fit-out',
        group: 'حلول بيئات العمل',
        summary:
          'تركيب الأثاث المكتبي وتجهيز بيئات عمل عملية ومريحة تعكس الصورة المهنية للمنشأة.',
        visible: true,
      },
      {
        id: 'srv-03',
        order: '03',
        title: 'الطابعات وآلات التصوير',
        englishTitle: 'Printers & Photocopiers',
        group: 'الأجهزة وأنظمة الطباعة والعرض',
        summary:
          'توريد الطابعات وآلات التصوير متعددة المهام وتركيبها وصيانتها لضمان استمرارية العمل.',
        visible: true,
      },
      {
        id: 'srv-04',
        order: '04',
        title: 'أنظمة المراقبة بالكاميرات CCTV',
        englishTitle: 'CCTV Surveillance Systems',
        group: 'الأنظمة الأمنية والحضور',
        summary:
          'تصميم وتركيب أنظمة المراقبة الأمنية مع إمكانية المتابعة الحيّة عن بُعد.',
        visible: true,
      },
      {
        id: 'srv-05',
        order: '05',
        title: 'أجهزة الحاسب المكتبي والمحمول',
        englishTitle: 'Desktop & Laptop Computers',
        group: 'الأجهزة وأنظمة الطباعة والعرض',
        summary:
          'توريد أجهزة الحاسب المكتبي والمحمول وتهيئتها وفق متطلبات بيئة العمل.',
        visible: true,
      },
      {
        id: 'srv-06',
        order: '06',
        title: 'أنظمة العرض المرئي',
        englishTitle: 'Projection & Display Systems',
        group: 'الأجهزة وأنظمة الطباعة والعرض',
        summary:
          'توريد أجهزة العرض وتركيبها، وتجهيز قاعات الاجتماعات والتدريب.',
        visible: true,
      },
      {
        id: 'srv-07',
        order: '07',
        title: 'أنظمة الحضور والانصراف بالبصمة',
        englishTitle: 'Biometric Time Attendance',
        group: 'الأنظمة الأمنية والحضور',
        summary:
          'توريد أجهزة البصمة وتركيبها وتهيئتها لإدارة حضور الموظفين بدقة.',
        visible: true,
      },
      {
        id: 'srv-08',
        order: '08',
        title: 'الشبكات والكابلات الهيكلية',
        englishTitle: 'Networks & Structured Cabling',
        group: 'الشبكات والبنية التحتية',
        summary:
          'تصميم الشبكات السلكية واللاسلكية وتنفيذ التمديدات وفق أفضل الممارسات الفنية.',
        visible: true,
      },
      {
        id: 'srv-09',
        order: '09',
        title: 'غرف الخوادم والبنية التحتية',
        englishTitle: 'Server Rooms & IT Infrastructure',
        group: 'الشبكات والبنية التحتية',
        summary:
          'تجهيز غرف الخوادم والبنية التحتية التقنية بما يضمن الأداء العالي والاستقرار.',
        visible: true,
      },
      {
        id: 'srv-10',
        order: '10',
        title: 'التخزين السحابي والمراقبة عن بُعد',
        englishTitle: 'Cloud Storage & Remote Monitoring',
        group: 'الحلول السحابية',
        summary:
          'حلول سحابية آمنة لحفظ البيانات، ومتابعة الأنظمة والكاميرات عن بُعد في أي وقت.',
        visible: true,
      },
    ],
    sectors: [
      {
        id: 'sec-01',
        order: '01',
        title: 'الشركات والمؤسسات',
        englishTitle: 'Corporates & Enterprises',
        description: 'تجهيز المقرات الإدارية والشبكات وأجهزة العمل.',
      },
      {
        id: 'sec-02',
        order: '02',
        title: 'المنشآت التعليمية',
        englishTitle: 'Educational Institutions',
        description: 'قاعات العرض والتدريب والشبكات وأنظمة الحضور.',
      },
      {
        id: 'sec-03',
        order: '03',
        title: 'المتاجر والمنشآت التجارية',
        englishTitle: 'Retail & Commercial Facilities',
        description: 'أنظمة المراقبة بالكاميرات ونقاط الاتصال والأجهزة.',
      },
      {
        id: 'sec-04',
        order: '04',
        title: 'المستودعات ومراكز التخزين',
        englishTitle: 'Warehouses & Storage',
        description: 'تغطية أمنية بالكاميرات وشبكات طويلة المدى.',
      },
      {
        id: 'sec-05',
        order: '05',
        title: 'المجمّعات والمنشآت السكنية',
        englishTitle: 'Residential Compounds',
        description: 'مراقبة المداخل والمرافق والمتابعة عن بُعد.',
      },
      {
        id: 'sec-06',
        order: '06',
        title: 'المشاريع وشركات المقاولات',
        englishTitle: 'Projects & Contractors',
        description: 'تجهيز المكاتب الميدانية وتنفيذ البنية التحتية.',
      },
    ],
    methodology: [
      {
        order: '01',
        title: 'التوريد',
        englishTitle: 'SUPPLY',
        description: 'تحديد الاحتياج بدقة وتوفير المنتجات والأجهزة الأنسب للمنشأة.',
      },
      {
        order: '02',
        title: 'التركيب والتجهيز',
        englishTitle: 'INSTALLATION',
        description: 'تنفيذ احترافي لأعمال التركيب والتجهيز وفق أعلى المعايير الفنية.',
      },
      {
        order: '03',
        title: 'التشغيل والتسليم',
        englishTitle: 'COMMISSIONING',
        description: 'اختبار الأنظمة وتشغيلها والتحقق من جاهزيتها قبل التسليم.',
      },
      {
        order: '04',
        title: 'الصيانة والدعم',
        englishTitle: 'SUPPORT',
        description: 'متابعة دورية ودعم فني مستمر يضمن استدامة الأداء.',
      },
    ],
    whyWahj: [
      {
        order: '01',
        title: 'حلول مصمّمة لاحتياج كل منشأة',
        subtitle: 'ندرس احتياج المنشأة بدقة ونقدّم الحل الأنسب لطبيعة أعمالها.',
      },
      {
        order: '02',
        title: 'خبرة فنية متخصصة',
        subtitle: 'خبرة عملية في مجالات التقنية والشبكات والأنظمة الأمنية.',
      },
      {
        order: '03',
        title: 'خدمة متكاملة من التوريد إلى الصيانة',
        subtitle: 'جهة واحدة تتولّى التوريد والتركيب والتشغيل والدعم.',
      },
      {
        order: '04',
        title: 'منتجات وحلول موثوقة',
        subtitle: 'نعتمد منتجات وحلولاً موثوقة تضمن جودة الأداء واستدامته.',
      },
      {
        order: '05',
        title: 'جودة ودقة في التنفيذ',
        subtitle: 'نلتزم بأعلى معايير الجودة والدقة في جميع مراحل التنفيذ.',
      },
      {
        order: '06',
        title: 'دعم فني سريع واستجابة فورية',
        subtitle: 'فريق دعم جاهز للاستجابة الفورية بما يحدّ من توقّف الأعمال.',
      },
    ],
    inquiries: [
      {
        id: 'inq-1',
        code: 'WHJ-1041',
        clientName: 'سلطان القحطاني',
        phone: '050 441 8290',
        email: 's.qahtani@rawafid.sa',
        company: 'شركة الآفاق التجارية',
        serviceType: 'غرف الخوادم والبنية التحتية',
        details: 'تجهيز مقر جديد بالرياض يشمل كبينة خوادم و40 نقطة شبكة و16 كاميرا CCTV.',
        status: 'جديد',
        notes: '',
        createdAt: '2026-12-03T10:15:00.000Z',
      },
      {
        id: 'inq-2',
        code: 'WHJ-1040',
        clientName: 'نواف الدوسري',
        phone: '055 908 1120',
        email: 'nawaf@almasarschools.sa',
        company: 'مدارس المنار الأهلية',
        serviceType: 'أنظمة العرض المرئي',
        details: 'تجهيز 6 قاعات عرض مع تركيب 3 أجهزة حضور وانصراف بالبصمة.',
        status: 'قيد المراجعة',
        notes: 'تمت جدولة معاينة الموقع.',
        createdAt: '2026-12-01T14:40:00.000Z',
      },
      {
        id: 'inq-3',
        code: 'WHJ-1039',
        clientName: 'عبدالرحمن الشهري',
        phone: '056 771 4509',
        email: 'a.shehri@masarlog.sa',
        company: 'مستودعات الشرق اللوجستية',
        serviceType: 'أنظمة المراقبة بالكاميرات CCTV',
        details: 'تحديث كاميرات المستودع وربطها بالتخزين السحابي والمتابعة عن بُعد.',
        status: 'تم التواصل',
        notes: 'تم إرسال العرض الفني والمالي.',
        createdAt: '2026-11-28T09:05:00.000Z',
      },
    ],
    analytics: {
      totalViews: 1640,
    },
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readDatabase(): WahjDatabase {
  if (memoryFallbackDb && IS_SERVERLESS && !fs.existsSync(DB_FILE)) {
    return memoryFallbackDb;
  }

  try {
    ensureDataDir();
    if (!fs.existsSync(DB_FILE)) {
      if (IS_SERVERLESS && fs.existsSync(BUNDLED_DB_FILE)) {
        try {
          const rawBundled = fs.readFileSync(BUNDLED_DB_FILE, 'utf-8');
          const parsedBundled = JSON.parse(rawBundled) as Partial<WahjDatabase>;
          if (parsedBundled.schemaVersion === CURRENT_SCHEMA_VERSION) {
            writeDatabase(parsedBundled as WahjDatabase);
            return parsedBundled as WahjDatabase;
          }
        } catch {
          // Fall back to fresh seed
        }
      }
      const seed = createSeedDatabase();
      writeDatabase(seed);
      return seed;
    }

    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<WahjDatabase>;
    if (parsed.schemaVersion !== CURRENT_SCHEMA_VERSION) {
      const seed = createSeedDatabase();
      writeDatabase(seed);
      return seed;
    }
    memoryFallbackDb = parsed as WahjDatabase;
    return parsed as WahjDatabase;
  } catch {
    if (memoryFallbackDb) return memoryFallbackDb;
    const seed = createSeedDatabase();
    memoryFallbackDb = seed;
    return seed;
  }
}

export function writeDatabase(db: WahjDatabase): void {
  memoryFallbackDb = db;
  try {
    ensureDataDir();
    const tmpPath = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
    fs.renameSync(tmpPath, DB_FILE);
  } catch {
    // Keep in-memory fallback if filesystem is read-only
  }
}
