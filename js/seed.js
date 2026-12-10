// بيانات أولية للمقر. كل حاجة معلّمة "تجريبي" بتتحذف من الإعدادات.

function iso(d) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
export function day(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return iso(d);
}
export function todayStr() { return day(0); }

export function seedState() {
  const now = new Date().toISOString();
  const departments = [
    { id: 'mgmt', name: 'الإدارة', color: '#d8a657' },
    { id: 'opps', name: 'الفرص والمناقصات', color: '#4a8fe0' },
    { id: 'props', name: 'المقترحات', color: '#8b7be8' },
    { id: 'delivery', name: 'التسليم والتنفيذ', color: '#3fb8a6' },
    { id: 'commercial', name: 'التسويق والمبيعات', color: '#e0803e' },
    { id: 'finance', name: 'المالية', color: '#48b978' },
    { id: 'research', name: 'البحث والتقييم', color: '#c86b9c' }
  ];

  const people = [
    {
      id: 'selim', name: 'سليم طارق', title: 'المؤسس والمدير التنفيذي', deptId: 'mgmt',
      kind: 'owner', status: 'active',
      responsibilities: [
        'قرارات الشغل اللي بيطلع بره الشركة',
        'مراجعة المقترحات قبل التقديم',
        'اختيار الفرص اللي ندخلها',
        'مراجعة التسليم والتقييم'
      ],
      deliverables: [{ what: 'موافقة نهائية على أي حاجة بتطلع باسم الشركة', to: 'إنستنكت' }],
      note: 'كل حاجة بتطلع بره الشركة بتحتاج موافقته على النسخة النهائية.',
      lastUpdate: { text: 'آخر قرار: استبعاد فرصتين من قائمة الفرص', at: now }
    },
    {
      id: 'instinct', name: 'إنستنكت', title: 'مدير المكتب', deptId: 'mgmt',
      kind: 'assistant', status: 'active',
      responsibilities: [
        'تشغيل أدوار الفريق بالترتيب',
        'مراجعة المخرجات على قواعد الشركة',
        'تنبيه سليم بالقرارات المستنية',
        'تجهيز التسليمات بين الأدوار'
      ],
      deliverables: [{ what: 'تحديثات ومسودات جاهزة لقرار سليم', to: 'سليم' }],
      note: 'مربوط بسليم على iMessage. التطبيق ده مش موصول بيه، فأي تحديث هنا مكتوب بالإيد.',
      lastUpdate: { text: 'آخر تحديث: ملف الفرص اتراجع', at: now }
    },
    {
      id: 'karim', name: 'كريم', title: 'الاستراتيجية', deptId: 'mgmt', kind: 'agent', status: 'ready',
      responsibilities: ['تحديد اتجاه الشركة وقطاعات التركيز', 'ترتيب أولويات الفرص', 'مراجعة أداء الأدوار'],
      deliverables: [{ what: 'مذكرة اتجاه وأولويات', to: 'سليم' }],
      lastUpdate: { text: 'مستني مراجعة سليم لأولويات الشهر', at: now }
    },
    {
      id: 'mostafa', name: 'مصطفى', title: 'التشغيل', deptId: 'mgmt', kind: 'agent', status: 'ready',
      responsibilities: ['تسجيل قرارات الاجتماعات', 'متابعة مواعيد التسليم بين الأدوار', 'تحديث سجلات المقر'],
      deliverables: [{ what: 'محضر اجتماع وقرارات مسجلة', to: 'سليم وإنستنكت' }],
      lastUpdate: { text: 'سجل قرارات الأسبوع اتحدث', at: now }
    },
    {
      id: 'adel', name: 'عادل', title: 'القانون والامتثال', deptId: 'mgmt', kind: 'agent', status: 'ready',
      responsibilities: ['مراجعة شروط المناقصات', 'فحص تعارض المصالح على قاعدة CRS', 'مراجعة العقود قبل التوقيع'],
      deliverables: [{ what: 'ملاحظات قانونية على كل مناقصة', to: 'سليم' }],
      lastUpdate: { text: 'اتنين فرص جداد مستنيين فحص تعارض المصالح', at: now }
    },
    {
      id: 'amr', name: 'عمرو', title: 'المالية', deptId: 'finance', kind: 'agent', status: 'ready',
      responsibilities: ['تقديرات التكلفة وأسعار اليوم', 'متابعة التدفق النقدي', 'مراجعة الشروط المالية في العروض'],
      deliverables: [{ what: 'جدول تكلفة لكل عرض', to: 'سليم' }],
      lastUpdate: { text: 'جدول تكلفة عرض تدريب الصون تحت الإعداد', at: now }
    },
    {
      id: 'hany', name: 'هاني', title: 'باحث الفرص', deptId: 'opps', kind: 'agent', status: 'paused',
      responsibilities: ['البحث اليومي في بوابات المناقصات', 'تسجيل كل فرصة بمصدرها وتاريخها', 'فحص الفرصة على قاعدة CRS'],
      deliverables: [{ what: 'فرص مسجلة في سجل الفرص', to: 'مريم' }],
      note: 'موقوف لحد ما سليم يقول ابدأ.',
      lastUpdate: { text: 'موقوف بقرار سليم', at: now }
    },
    {
      id: 'mariam', name: 'مريم', title: 'تقييم الفرص', deptId: 'research', kind: 'agent', status: 'paused',
      responsibilities: ['تقييم كل فرصة بدرجة وأسباب', 'تقدير الجهد والمخاطر', 'توصية بدخول أو استبعاد'],
      deliverables: [{ what: 'تقييم مكتوب لكل فرصة', to: 'سليم' }],
      note: 'موقوفة لحد ما سليم يقول ابدأ.',
      lastUpdate: { text: 'موقوفة بقرار سليم', at: now }
    },
    {
      id: 'youssef', name: 'يوسف', title: 'كاتب المقترحات', deptId: 'props', kind: 'agent', status: 'active',
      responsibilities: ['كتابة العرض الفني', 'ترتيب هيكل المقترح', 'تجميع ملاحق الخبرة'],
      deliverables: [{ what: 'مسودة عرض فني', to: 'ليلى' }],
      lastUpdate: { text: 'شغال على الجزء الفني من عرض التقييم', at: now }
    },
    {
      id: 'salma', name: 'سلمى', title: 'البحث', deptId: 'props', kind: 'agent', status: 'ready',
      responsibilities: ['جمع المصادر والأرقام بتواريخها', 'مراجعة خبرة الشركة', 'تحضير أمثلة مشابهة'],
      deliverables: [{ what: 'ملف مصادر وأرقام', to: 'يوسف' }],
      lastUpdate: { text: 'ملف المصادر اتسلم ليوسف', at: now }
    },
    {
      id: 'laila', name: 'ليلى', title: 'التحرير', deptId: 'props', kind: 'agent', status: 'review',
      responsibilities: ['تحرير اللغة وتوحيد المصطلحات', 'مراجعة الالتزام بقواعد الكتابة', 'تدقيق النسخة النهائية'],
      deliverables: [{ what: 'نسخة نهائية للمراجعة', to: 'سليم' }],
      lastUpdate: { text: 'النسخة العربية جاهزة للمراجعة', at: now }
    },
    {
      id: 'nour', name: 'نور', title: 'المدربة', deptId: 'delivery', kind: 'agent', status: 'ready',
      responsibilities: ['تصميم محتوى التدريب', 'تسهيل الجلسات', 'تجهيز مواد المشاركين'],
      deliverables: [{ what: 'حزمة تدريب جاهزة', to: 'رانيا' }],
      lastUpdate: { text: 'محتوى اليوم الأول خلص', at: now }
    },
    {
      id: 'rania', name: 'رانيا', title: 'المتابعة والتقييم والبيانات', deptId: 'delivery', kind: 'agent', status: 'active',
      responsibilities: ['أدوات جمع البيانات', 'تحليل نتائج التدريب', 'تقرير الأثر'],
      deliverables: [{ what: 'تقرير متابعة وتقييم', to: 'سليم' }],
      lastUpdate: { text: 'استبيان قبل وبعد تحت التجربة', at: now }
    },
    {
      id: 'ashraf', name: 'أشرف', title: 'المبيعات وتطوير الأعمال', deptId: 'commercial', kind: 'agent', status: 'paused',
      responsibilities: ['متابعة العملاء المحتملين', 'تحضير عروض الأسعار', 'تسجيل مراحل البيع'],
      deliverables: [{ what: 'سجل عملاء محدث', to: 'فرح' }],
      note: 'موقوف لحد ما سليم يقول ابدأ.',
      lastUpdate: { text: 'موقوف بقرار سليم', at: now }
    },
    {
      id: 'farah', name: 'فرح', title: 'علاقات العملاء', deptId: 'commercial', kind: 'agent', status: 'paused',
      responsibilities: ['التواصل مع العملاء الحاليين', 'متابعة الرضا بعد التسليم', 'جمع شهادات العملاء'],
      deliverables: [{ what: 'تقرير علاقات العملاء', to: 'سليم' }],
      note: 'موقوفة لحد ما سليم يقول ابدأ.',
      lastUpdate: { text: 'موقوفة بقرار سليم', at: now }
    },
    {
      id: 'dalia', name: 'داليا', title: 'التسويق', deptId: 'commercial', kind: 'agent', status: 'ready',
      responsibilities: ['خطة المحتوى', 'الملف التعريفي بالشركة', 'الحضور على لينكدإن'],
      deliverables: [{ what: 'خطة محتوى شهرية', to: 'سليم' }],
      lastUpdate: { text: 'خطة الشهر الجاي تحت المراجعة', at: now }
    },
    {
      id: 'gawdat', name: 'مو جودات', title: 'مستشار (شخصية افتراضية)', deptId: 'mgmt', kind: 'advisor', status: 'ready',
      responsibilities: ['رأي في اجتماعات القرار'],
      deliverables: [],
      note: 'شخصية مستشار داخلية للاجتماعات. مش الشخص الحقيقي ومش بتتكلم باسمه.',
      lastUpdate: { text: 'مستني اجتماع', at: now }
    },
    {
      id: 'musk', name: 'إيلون ماسك', title: 'مستشار (شخصية افتراضية)', deptId: 'mgmt', kind: 'advisor', status: 'ready',
      responsibilities: ['رأي في اجتماعات القرار'],
      deliverables: [],
      note: 'شخصية مستشار داخلية للاجتماعات. مش الشخص الحقيقي ومش بتتكلم باسمه.',
      lastUpdate: { text: 'مستني اجتماع', at: now }
    }
  ];

  const projects = [
    { id: 'p1', name: 'تقييم خارجي لبرنامج تعليم', client: 'منظمة دولية', demo: true },
    { id: 'p2', name: 'أكاديمية تدريب على الحوار الاجتماعي', client: 'منظمة دولية', demo: true },
    { id: 'p3', name: 'عرض تدريب صون', client: 'منظمة محلية', demo: true }
  ];

  const tasks = [
    {
      id: 't1', title: 'مراجعة شروط المناقصة وتحديد المتطلبات', project: 'p1', ownerId: 'adel', deptId: 'mgmt',
      due: day(-2), status: 'done', output: 'قائمة متطلبات مع ملاحظات الالتزام', demo: true,
      createdAt: now, updatedAt: now, handoffs: []
    },
    {
      id: 't2', title: 'تقدير التكلفة وأسعار اليوم', project: 'p1', ownerId: 'amr', deptId: 'finance',
      due: day(0), status: 'prog', output: 'جدول تكلفة معتمد', demo: true,
      createdAt: now, updatedAt: now,
      handoffs: [{ at: now, fromId: 'karim', toId: 'amr', note: 'نطاق العمل اتحدد، محتاج تقدير تكلفة', next: 'جدول تكلفة يشمل اليوميات والمصاريف' }]
    },
    {
      id: 't3', title: 'كتابة الجزء الفني من العرض', project: 'p1', ownerId: 'youssef', deptId: 'props',
      due: day(2), status: 'prog', output: 'مسودة عرض فني', demo: true,
      createdAt: now, updatedAt: now, handoffs: []
    },
    {
      id: 't4', title: 'تدقيق النسخة العربية من العرض', project: 'p1', ownerId: 'laila', deptId: 'props',
      due: day(1), status: 'review', output: 'نسخة نهائية مدققة', demo: true,
      createdAt: now, updatedAt: now,
      handoffs: [{ at: now, fromId: 'youssef', toId: 'laila', note: 'المسودة الفنية خلصت، محتاجة تحرير ومصطلحات', next: 'نسخة عربية نهائية للمراجعة' }]
    },
    {
      id: 't5', title: 'تصميم حزمة التدريب', project: 'p3', ownerId: 'nour', deptId: 'delivery',
      due: day(5), status: 'new', output: 'حزمة مواد المشاركين', demo: true,
      createdAt: now, updatedAt: now, handoffs: []
    },
    {
      id: 't6', title: 'تجهيز أداة قياس قبل وبعد', project: 'p3', ownerId: 'rania', deptId: 'delivery',
      due: day(-1), status: 'prog', output: 'استبيان جاهز للتجربة', demo: true,
      createdAt: now, updatedAt: now, handoffs: []
    },
    {
      id: 't7', title: 'تحديث سجل الفرص بالمناقصات الجديدة', project: 'p2', ownerId: 'hany', deptId: 'opps',
      due: day(0), status: 'new', output: 'سجل فرص محدث بمصادر وتواريخ', demo: true,
      createdAt: now, updatedAt: now, handoffs: []
    },
    {
      id: 't8', title: 'تقييم فرصة أكاديمية الحوار الاجتماعي', project: 'p2', ownerId: 'mariam', deptId: 'opps',
      due: day(-3), status: 'review', output: 'تقييم مكتوب بدرجة وأسباب', demo: true,
      createdAt: now, updatedAt: now,
      handoffs: [{ at: now, fromId: 'hany', toId: 'mariam', note: 'الفرصة اتسجلت بكل مرفقاتها', next: 'تقييم وتوصية' }]
    },
    {
      id: 't9', title: 'خطة محتوى الشهر القادم', project: 'p2', ownerId: 'dalia', deptId: 'commercial',
      due: day(4), status: 'new', output: 'خطة محتوى مع مواعيد النشر', demo: true,
      createdAt: now, updatedAt: now, handoffs: []
    },
    {
      id: 't10', title: 'تسجيل قرارات اجتماع الأسبوع', project: 'p1', ownerId: 'mostafa', deptId: 'mgmt',
      due: day(0), status: 'done', output: 'محضر وقرارات مسجلة', demo: true,
      createdAt: now, updatedAt: now, handoffs: []
    },
    {
      id: 't11', title: 'فحص تعارض المصالح على الفرصتين الجديدتين', project: 'p2', ownerId: 'adel', deptId: 'mgmt',
      due: day(1), status: 'new', output: 'ملاحظة مكتوبة لكل فرصة', demo: true,
      createdAt: now, updatedAt: now, handoffs: []
    }
  ];

  const leads = [
    {
      id: 'l1', name: 'مسؤول برامج', org: 'منظمة دولية في القاهرة', stage: 'تم التواصل',
      lastContact: day(-4), nextAction: 'إرسال الملف التعريفي بالشركة', nextDate: day(1),
      projectId: 'p1', demo: true
    },
    {
      id: 'l2', name: 'مدير تنفيذي', org: 'مؤسسة تنمية محلية', stage: 'مهتم مبدئيًا',
      lastContact: day(-2), nextAction: 'مكالمة تعريفية 30 دقيقة', nextDate: day(3),
      projectId: 'p3', demo: true
    },
    {
      id: 'l3', name: 'منسق مشروعات', org: 'شركة تدريب شريكة', stage: 'عرض سعر مرسل',
      lastContact: day(-6), nextAction: 'متابعة الرد على العرض', nextDate: day(-1),
      projectId: 'p2', demo: true
    }
  ];

  const integrations = [
    {
      id: 'notion', name: 'مساحة العمل على Notion', state: 'linked',
      note: 'المقر وملفات الأدوار موجودة هناك. التطبيق ده مش بيقرأ منها تلقائيًا.',
      url: 'https://app.notion.com/p/42ab1284efde81988a59ee2e01697710'
    },
    {
      id: 'opps', name: 'موقع مراجعة الفرص', state: 'linked',
      note: 'الفرص بتتراجع هناك. التطبيق ده مش بيقرأ منه.',
      url: 'https://hq-opps-f13fef5b.netlify.app'
    },
    { id: 'calendar', name: 'تقويم جوجل', state: 'off', note: 'مش متوصل. المواعيد هنا بتتكتب يدوي.' },
    { id: 'gmail', name: 'البريد', state: 'off', note: 'مش متوصل. مفيش رسائل بتتبعت من التطبيق.' },
    { id: 'drive', name: 'ملفات جوجل درايف', state: 'off', note: 'مش متوصل. مفيش ملفات بتتقرأ أو بتترفع.' },
    { id: 'slack', name: 'سلاك', state: 'off', note: 'مش متوصل.' },
    { id: 'crm', name: 'نظام عملاء (CRM)', state: 'off', note: 'مش متوصل. سجل العملاء هنا يدوي.' },
    { id: 'whatsapp', name: 'واتساب بزنس', state: 'off', note: 'مش متوصل. مفيش رسائل بتتبعت.' }
  ];

  return {
    version: 1,
    company: {
      name: 'الشركة',
      tagline: 'استشارات وتدريبات للمنظمات الدولية في مصر والمنطقة العربية',
      ownerName: 'سليم طارق',
      goals: ['متابعة التسليم', 'تنظيم شغل الفريق', 'متابعة الفرص والمقترحات'],
      layout: 'grid',
      showLeads: true
    },
    departments,
    people,
    projects,
    tasks,
    leads,
    integrations,
    meta: { createdAt: now, seeded: true }
  };
}
