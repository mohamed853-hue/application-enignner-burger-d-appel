import type { Language } from '../types';

export interface Translations {
  brandName: string;
  welcomeBanner: string;
  // Onboarding (minimalist + sequential dialogs)
  continueToApp: string;
  seqStep1Title: string;
  seqStep1Desc: string;
  seqStep1Allow: string;
  seqStep2Title: string;
  seqStep2Desc: string;
  seqStep2Allow: string;
  seqStep3Title: string;
  seqStep3Desc: string;
  seqStep3Allow: string;
  seqSkip: string;
  // Hero counter & Widget
  callsTodayLabel: string;
  widgetSectionTitle: string;
  widgetSectionDesc: string;
  widgetPinnedBadge: string;
  widgetPinAction: string;
  widgetToastPinned: string;
  // Navigation
  navCalls: string;
  navStats: string;
  navSettings: string;
  // Calls tab
  searchPlaceholder: string;
  emptyCallsMessage: string;
  emptyCallsHint: string;
  callsCountSuffix: string;
  smsSentSuffix: string;
  callAction: string;
  editCustomer: string;
  excludedTag: string;
  unnamedCustomer: string;
  openDialpad: string;
  dialpadTitle: string;
  dialpadEmpty: string;
  dialingToast: string;
  // Customer modal
  customerNameLabel: string;
  customerNamePlaceholder: string;
  phoneLabel: string;
  excludeToggleLabel: string;
  excludeToggleHint: string;
  save: string;
  cancel: string;
  delete: string;
  // Stats tab
  statsTitle: string;
  kpiTotalCalls: string;
  kpiTotalSms: string;
  kpiActiveClients: string;
  topCustomersTitle: string;
  topCustomersEmpty: string;
  peakHoursTitle: string;
  peakHoursEmpty: string;
  simStatsTitle: string;
  exportPdf: string;
  exportCsv: string;
  smsHistoryTitle: string;
  smsHistoryEmpty: string;
  statusSent: string;
  statusPending: string;
  statusFailed: string;
  clientCol: string;
  callsCol: string;
  smsCol: string;
  lastCallLabel: string;
  // Settings tab
  settingsTitle: string;
  simStatusTitle: string;
  simSelectorLabel: string;
  autoSmsTitle: string;
  autoSmsHintOff: string;
  autoSmsHintOn: string;
  autoSmsBadgeOff: string;
  autoSmsBadgeOn: string;
  templateTitle: string;
  templateHint: string;
  appendNameTitle: string;
  appendNameHint: string;
  previewWithName: string;
  previewWithoutName: string;
  automationTitle: string;
  delayHoursLabel: string;
  customHoursLabel: string;
  batchLimitLabel: string;
  cooldownDaysLabel: string;
  daysSuffix: string;
  saveSettings: string;
  settingsSavedToast: string;
  // Permissions accordion (Settings)
  permsSectionTitle: string;
  permsSectionHintMissing: string;
  permsSectionHintAllOk: string;
  permsStatusGranted: string;
  permsStatusDenied: string;
  permsActionOpenSettings: string;
  permsOpenAllSettingsBtn: string;
  permsWebNoticePrefix: string;
  permsWebNoticeSuffix: string;
  // PDF Modal
  pdfModalTitle: string;
  pdfPrintBtn: string;
  pdfCloseBtn: string;
  // Export toasts
  toastCsvExported: string;
}

export const translations: Record<Language, Translations> = {
  fr: {
    brandName: 'Engineer Burger',
    welcomeBanner: 'Bienvenue chez Engineer Burger | مرحباً بكم في المهندس برغر',
    continueToApp: "Accéder à l'application | الدخول إلى التطبيق",
    seqStep1Title: 'Autorisations d’appels et SMS',
    seqStep1Desc:
      'Autorisez Engineer Burger à détecter les appels clients, reconnaître vos cartes SIM et envoyer vos SMS de remerciement.',
    seqStep1Allow: 'Autoriser',
    seqStep2Title: 'Définir comme Téléphone par défaut',
    seqStep2Desc:
      'Choisissez Engineer Burger pour gérer tous vos appels entrants et sortants avec l’icône Burger-Phone.',
    seqStep2Allow: 'Définir par défaut',
    seqStep3Title: 'Épingler le widget Horloge ?',
    seqStep3Desc:
      'Ajoutez l’horloge Engineer Burger sur votre écran d’accueil pour afficher l’heure en direct et ouvrir vos appels en un geste.',
    seqStep3Allow: 'Épingler le widget',
    seqSkip: 'Plus tard',
    callsTodayLabel: "Appels aujourd'hui",
    widgetSectionTitle: "Widget horloge d'écran d'accueil",
    widgetSectionDesc:
      "Affiche l’heure et la date en direct aux couleurs d’Engineer Burger. Touchez-le pour ouvrir vos appels instantanément.",
    widgetPinnedBadge: 'Épinglé',
    widgetPinAction: "Ajouter à l'écran d'accueil",
    widgetToastPinned: 'Widget horloge ajouté à votre écran d’accueil.',
    navCalls: 'Appels',
    navStats: 'Statistiques',
    navSettings: 'Paramètres',
    searchPlaceholder: 'Rechercher un contact ou numéro',
    emptyCallsMessage: 'Aucun appel pour le moment | لا توجد مكالمات حالياً',
    emptyCallsHint:
      "Les appels entrants et sortants s'afficheront ici dès qu'un client vous contacte ou lorsque vous appelez via le clavier.",
    callsCountSuffix: 'appels',
    smsSentSuffix: 'SMS envoyés',
    callAction: 'Appeler',
    editCustomer: 'Fiche client',
    excludedTag: 'Exclu des SMS',
    unnamedCustomer: 'Numéro inconnu',
    openDialpad: 'Ouvrir le clavier',
    dialpadTitle: 'Clavier téléphonique',
    dialpadEmpty: 'Composez un numéro...',
    dialingToast: 'Appel lancé via',
    customerNameLabel: 'Nom du client (optionnel)',
    customerNamePlaceholder: 'Ex. Amine, Yasmine...',
    phoneLabel: 'Numéro de téléphone',
    excludeToggleLabel: 'Exclure des SMS',
    excludeToggleHint:
      'Ignorer ce numéro lors des suivis SMS automatiques (fournisseurs, personnel).',
    save: 'Enregistrer',
    cancel: 'Annuler',
    delete: 'Supprimer',
    statsTitle: 'Statistiques',
    kpiTotalCalls: 'Appels enregistrés',
    kpiTotalSms: 'SMS envoyés',
    kpiActiveClients: 'Clients suivis',
    topCustomersTitle: 'Top Clients',
    topCustomersEmpty: 'Aucune donnée client pour le moment.',
    peakHoursTitle: 'Heures de pointe',
    peakHoursEmpty: "Le graphique s'affichera automatiquement dès les premiers appels.",
    simStatsTitle: 'Utilisation des SIM',
    exportPdf: 'Rapport PDF',
    exportCsv: 'Sauvegarde CSV',
    smsHistoryTitle: 'Journal des SMS',
    smsHistoryEmpty: 'Aucun SMS envoyé pour le moment.',
    statusSent: 'Envoyé',
    statusPending: 'En attente',
    statusFailed: 'Échoué',
    clientCol: 'Client',
    callsCol: 'Appels',
    smsCol: 'SMS',
    lastCallLabel: 'Dernier appel',
    settingsTitle: 'Paramètres',
    simStatusTitle: 'Cartes SIM détectées',
    simSelectorLabel: "Carte SIM pour l'envoi des SMS",
    autoSmsTitle: 'Envoi automatique de SMS',
    autoSmsHintOff:
      "Désactivé par défaut. Aucun SMS ne sera envoyé tant que vous n'activez pas cet interrupteur.",
    autoSmsHintOn:
      "Actif. Les SMS de remerciement sont envoyés automatiquement selon le délai et la limite choisis.",
    autoSmsBadgeOff: 'ARRÊTÉ',
    autoSmsBadgeOn: 'ACTIF',
    templateTitle: 'Modèle de message SMS',
    templateHint: 'Balise optionnelle {nom} pour insérer le nom du client s’il existe.',
    appendNameTitle: 'Ajouter le nom à la fin du SMS (si disponible)',
    appendNameHint:
      "Si le nom est absent ou l'option désactivée, le message reste neutre.",
    previewWithName: 'Aperçu (avec nom : Amine)',
    previewWithoutName: 'Aperçu (sans nom)',
    automationTitle: 'Délai, lot et protection anti-spam',
    delayHoursLabel: "Délai après l'appel",
    customHoursLabel: 'heures',
    batchLimitLabel: 'Limite de destinataires par cycle',
    cooldownDaysLabel: 'Délai anti-spam',
    daysSuffix: 'jours',
    saveSettings: 'Enregistrer les paramètres',
    settingsSavedToast: 'Paramètres enregistrés.',
    permsSectionTitle: 'Autorisations du téléphone',
    permsSectionHintMissing:
      'Certaines autorisations manquent. Touchez pour ouvrir la liste et accéder aux paramètres du téléphone.',
    permsSectionHintAllOk:
      'Toutes les autorisations sont activées sur votre téléphone.',
    permsStatusGranted: 'Autorisée',
    permsStatusDenied: 'Non autorisée',
    permsActionOpenSettings: 'Autoriser',
    permsOpenAllSettingsBtn: 'Ouvrir les paramètres de l’application',
    permsWebNoticePrefix: 'Sur téléphone Android, ce bouton ouvre directement :',
    permsWebNoticeSuffix:
      'Aucune autorisation n’est simulée ici — le bouton devient vert uniquement après validation réelle sur le téléphone.',
    pdfModalTitle: 'Rapport PDF — Engineer Burger',
    pdfPrintBtn: 'Imprimer / Enregistrer PDF',
    pdfCloseBtn: 'Fermer',
    toastCsvExported: 'Sauvegarde CSV téléchargée.',
  },
  ar: {
    brandName: 'المهندس برغر',
    welcomeBanner: 'Bienvenue chez Engineer Burger | مرحباً بكم في المهندس برغر',
    continueToApp: "Accéder à l'application | الدخول إلى التطبيق",
    seqStep1Title: 'صلاحيات المكالمات والرسائل',
    seqStep1Desc:
      'اسمح لتطبيق المهندس برغر بالتعرف على مكالمات العملاء وشريحتي SIM وإرسال رسائل الشكر.',
    seqStep1Allow: 'السماح',
    seqStep2Title: 'تعيين كتطبيق الهاتف الافتراضي',
    seqStep2Desc:
      'اختر المهندس برغر لإدارة جميع المكالمات الواردة والصادرة بأيقونة برغر-هاتف.',
    seqStep2Allow: 'تعيين كافتراضي',
    seqStep3Title: 'إضافة ويدجت الساعة للشاشة الرئيسية؟',
    seqStep3Desc:
      'أضف ساعة المهندس برغر الرقمية إلى شاشتك الرئيسية لعرض الوقت مباشرة وفتح المكالمات بلمسة واحدة.',
    seqStep3Allow: 'تثبيت الويدجت',
    seqSkip: 'لاحقاً',
    callsTodayLabel: 'مكالمات اليوم',
    widgetSectionTitle: 'ويدجت الساعة للشاشة الرئيسية',
    widgetSectionDesc:
      'يعرض الوقت والتاريخ مباشرة بتصميم المهندس برغر. اضغط عليه لفتح المكالمات فوراً.',
    widgetPinnedBadge: 'مثبّت',
    widgetPinAction: 'إضافة إلى الشاشة الرئيسية',
    widgetToastPinned: 'تمت إضافة ويدجت الساعة إلى الشاشة الرئيسية.',
    navCalls: 'المكالمات',
    navStats: 'الإحصائيات',
    navSettings: 'الإعدادات',
    searchPlaceholder: 'ابحث عن جهة اتصال أو رقم',
    emptyCallsMessage: 'Aucun appel pour le moment | لا توجد مكالمات حالياً',
    emptyCallsHint:
      'ستظهر المكالمات الواردة والصادرة هنا فور تواصل أي عميل أو عند الاتصال من لوحة الأرقام.',
    callsCountSuffix: 'مكالمات',
    smsSentSuffix: 'رسائل مرسلة',
    callAction: 'اتصال',
    editCustomer: 'بيانات العميل',
    excludedTag: 'مستثنى من SMS',
    unnamedCustomer: 'رقم غير مسجل',
    openDialpad: 'فتح لوحة الأرقام',
    dialpadTitle: 'لوحة الاتصال',
    dialpadEmpty: 'أدخل رقم الهاتف...',
    dialingToast: 'تم الاتصال عبر',
    customerNameLabel: 'اسم العميل (اختياري)',
    customerNamePlaceholder: 'مثال: أمين، ياسمين...',
    phoneLabel: 'رقم الهاتف',
    excludeToggleLabel: 'استثناء من SMS',
    excludeToggleHint:
      'تجاهل هذا الرقم عند إرسال رسائل الشكر التلقائية (موردين، أرقام شخصية).',
    save: 'حفظ',
    cancel: 'إلغاء',
    delete: 'حذف',
    statsTitle: 'الإحصائيات',
    kpiTotalCalls: 'إجمالي المكالمات',
    kpiTotalSms: 'الرسائل المرسلة',
    kpiActiveClients: 'العملاء المسجلون',
    topCustomersTitle: 'أفضل العملاء',
    topCustomersEmpty: 'لا توجد بيانات عملاء حالياً.',
    peakHoursTitle: 'ساعات الذروة',
    peakHoursEmpty: 'سيظهر الرسم البياني تلقائياً بعد تسجيل أولى المكالمات.',
    simStatsTitle: 'استخدام الشرائح',
    exportPdf: 'تقرير PDF',
    exportCsv: 'نسخة CSV',
    smsHistoryTitle: 'سجل الرسائل',
    smsHistoryEmpty: 'لا توجد رسائل مرسلة حالياً.',
    statusSent: 'تم الإرسال',
    statusPending: 'قيد الانتظار',
    statusFailed: 'فشل',
    clientCol: 'العميل',
    callsCol: 'المكالمات',
    smsCol: 'الرسائل',
    lastCallLabel: 'آخر مكالمة',
    settingsTitle: 'الإعدادات',
    simStatusTitle: 'الشرائح المكتشفة',
    simSelectorLabel: 'شريحة إرسال رسائل SMS',
    autoSmsTitle: 'إرسال الرسائل التلقائي',
    autoSmsHintOff:
      'متوقف افتراضياً. لن يتم إرسال أي رسالة حتى تقوم بتفعيل هذا المفتاح بنفسك.',
    autoSmsHintOn:
      'مفعّل. يتم إرسال رسائل الشكر تلقائياً حسب المهلة والحد الأقصى المختارين.',
    autoSmsBadgeOff: 'متوقف',
    autoSmsBadgeOn: 'مفعّل',
    templateTitle: 'نموذج رسالة SMS',
    templateHint: 'يمكن استخدام الوسم الاختياري {nom} لإدراج اسم العميل إن وُجد.',
    appendNameTitle: 'إضافة الاسم في نهاية الرسالة (إن وجد)',
    appendNameHint:
      'إذا لم يتوفر الاسم أو تم إيقاف الخيار، تُرسل الرسالة بشكل محايد وطبيعي.',
    previewWithName: 'معاينة (مع الاسم: أمين)',
    previewWithoutName: 'معاينة (بدون اسم)',
    automationTitle: 'المهلة، الدفعة ومنع التكرار',
    delayHoursLabel: 'المهلة بعد المكالمة',
    customHoursLabel: 'ساعة',
    batchLimitLabel: 'أقصى عدد رسائل في الدورة',
    cooldownDaysLabel: 'مهلة منع التكرار',
    daysSuffix: 'أيام',
    saveSettings: 'حفظ الإعدادات',
    settingsSavedToast: 'تم حفظ الإعدادات.',
    permsSectionTitle: 'أذونات الهاتف',
    permsSectionHintMissing:
      'بعض الأذونات غير مفعّلة. اضغط لفتح القائمة والانتقال إلى إعدادات الهاتف.',
    permsSectionHintAllOk: 'جميع الأذونات مفعّلة على هاتفك.',
    permsStatusGranted: 'مسموح',
    permsStatusDenied: 'غير مسموح',
    permsActionOpenSettings: 'السماح',
    permsOpenAllSettingsBtn: 'فتح إعدادات التطبيق',
    permsWebNoticePrefix: 'على هاتف أندرويد، يفتح هذا الزر مباشرة:',
    permsWebNoticeSuffix:
      'لا تتم محاكاة أي إذن هنا — يتحول الزر إلى الأخضر فقط بعد التفعيل الحقيقي على الهاتف.',
    pdfModalTitle: 'تقرير PDF — المهندس برغر',
    pdfPrintBtn: 'طباعة / حفظ PDF',
    pdfCloseBtn: 'إغلاق',
    toastCsvExported: 'تم تحميل النسخة الاحتياطية CSV.',
  },
};
