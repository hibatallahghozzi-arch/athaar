// Copied (subset) from frontend/src/i18n/ar.ts. Keys marked "mobile" are new on mobile only.
import type { Dict } from "./fr";

export const ar: Dict = {
  common: {
    language: "اللغة", logout: "تسجيل الخروج",
    demoData: "بيانات تجريبية", progress: "التقدّم", lastUpdate: "آخر تحديث",
    noData: "لا توجد بيانات بعد", unread: "غير مقروءة",
    notifications: "الإشعارات", noNotifications: "لا توجد إشعارات جديدة.", viewAll: "عرض الكل",
    loading: "جارٍ التحميل…", retry: "إعادة المحاولة", errorGeneric: "حدث خطأ ما.",
    mainNav: "التنقل الرئيسي",
    today: "اليوم", tomorrow: "غدًا", yesterday: "أمس", // mobile
    switchTo: "التبديل إلى الفرنسية", // mobile
    restartRequired: "أغلق التطبيق ثم افتحه من جديد لتطبيق اتجاه الكتابة.", // mobile
  },
  nav: { home: "الرئيسية", children: "أبنائي", notifications: "الإشعارات", appointments: "المواعيد" },
  status: {
    stable: "مستقر", attention: "يتطلب انتباهًا", in_support: "قيد الدعم",
    waiting_parent: "في انتظار إجراء من ولي الأمر",
  },
  login: { greetSub: "سعداء برؤيتك. سجّل الدخول للمتابعة.", greetEvening: "مساء الخير!", greetAfternoon: "مساء الخير!", greetMorning: "صباح الخير!",
    title: "تسجيل الدخول", subtitle: "ادخل إلى فضائك في أثر.", email: "البريد الإلكتروني", password: "كلمة المرور",
    show: "إظهار كلمة المرور", hide: "إخفاء كلمة المرور", forgot: "نسيت كلمة المرور؟",
    submit: "دخول", submitting: "جارٍ الدخول…",
    emailRequired: "أدخل بريدك الإلكتروني.", emailInvalid: "بريد إلكتروني غير صالح.",
    passwordRequired: "أدخل كلمة المرور.", invalid: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    unavailable: "تسجيل الدخول غير متاح: خدمة المصادقة غير مرتبطة بعد. لم يتم التحقق من أي حساب.",
    noRegistration: "تُنشأ الحسابات من قِبل مؤسستك. ستتلقى بريدًا إلكترونيًا للتفعيل لاختيار كلمة المرور.",
    tagline: "كل <k1>تلميذ</k1> مهم، وكل <k2>مسار</k2> يستحق الدعم.",
    demoTitle: "معاينة بصرية (تجريبية)",
    demoText: "هذه المعاينة لا تستعمل أي مصادقة ولا تعرض إلا بيانات وهمية.",
    demoLink: "فتح فضاء الولي (تجريبي)",
  },
  forgot: {
    unavailable: "خدمة إعادة التعيين غير مرتبطة بعد. لم يتم إرسال أي طلب.",
  },
  parent: { greetingPrefix: "مرحبًا", summary: "ملخص",
    greeting: "مرحبًا {{name, bidi}}", welcomeText: "إليك نظرة عامة على وضع أبنائك والإجراءات المنتظرة.",
    seeChildren: "عرض أبنائي", myChildren: "أبنائي", pendingActions: "إجراءات منتظرة",
    noPending: "لا توجد إجراءات منتظرة.", upcoming: "الموعد القادم", noAppointments: "لا توجد مواعيد مبرمجة.",
    recent: "النشاط الأخير", noActivity: "لا يوجد نشاط حديث.",
    noChildren: "لا يوجد أي طفل مرتبط بحسابك. يرجى الاتصال بمؤسستك.",
    roadmapApproved: "مسار دعم صادق عليه الفريق", roadmapNone: "لا يوجد مسار دعم مصادَق عليه حاليًا",
    roleLabel: "ولي / وصي", comingSoon: "سيتوفر هذا القسم قريبًا.",
    demoNotice: "بيانات تجريبية: لا تتضمن أي معلومات حقيقية عن التلاميذ.",
    requested: "الطلب في انتظار الرد", confirmed: "مؤكد",
  },
  pendingKind: {
    questionnaire: "أكمل استبيان {{child, bidi}}",
    information_request: "معلومة مطلوبة من الفريق بخصوص {{child, bidi}}",
    appointment_reminder: "موعد قادم بخصوص {{child, bidi}}",
  },
  notifKind: {
    report_available: "تقرير جديد متاح بخصوص {{child, bidi}}",
    roadmap_updated: "تم تحديث مسار الدعم الخاص بـ{{child, bidi}}",
    team_message: "رسالة جديدة من الفريق التربوي ({{child, bidi}})",
  },
  activityKind: {
    action_completed: "تم إنجاز إجراء دعم لفائدة {{child, bidi}}",
    report_shared: "تمت مشاركة تقرير بخصوص {{child, bidi}}",
    appointment_confirmed: "تم تأكيد موعد بخصوص {{child, bidi}}",
  },
  staff: { teacher: "معلّم", supervisor: "قيّم", medical: "طاقم طبي", social_counselor: "مرشد اجتماعي" },
};
