import type { AndroidPermissions } from '../types';

export type PermissionKey = keyof AndroidPermissions;

export type AndroidSettingsTarget =
  | 'role_dialer'
  | 'app_permissions'
  | 'notification_settings';

export interface PermissionDefinition {
  key: PermissionKey;
  target: AndroidSettingsTarget;
  labelFr: string;
  labelAr: string;
  descFr: string;
  descAr: string;
  settingsPathFr: string;
  settingsPathAr: string;
}

export const ANDROID_PERMISSION_ITEMS: readonly PermissionDefinition[] = [
  {
    key: 'defaultDialer',
    target: 'role_dialer',
    labelFr: 'Téléphone par défaut',
    labelAr: 'تطبيق الهاتف الافتراضي',
    descFr: "Permet de recevoir et d'afficher les appels directement dans l'application.",
    descAr: 'يتيح استقبال المكالمات وإظهارها مباشرة داخل التطبيق.',
    settingsPathFr: 'Paramètres → Applications par défaut → Téléphone',
    settingsPathAr: 'الإعدادات ← التطبيقات الافتراضية ← الهاتف',
  },
  {
    key: 'readCallLog',
    target: 'app_permissions',
    labelFr: 'Journal des appels',
    labelAr: 'سجل المكالمات',
    descFr: 'Enregistre automatiquement les numéros des appels clients.',
    descAr: 'يسجل أرقام مكالمات العملاء تلقائياً.',
    settingsPathFr: 'Paramètres → Applications → Engineer Burger → Autorisations → Journaux d’appels',
    settingsPathAr: 'الإعدادات ← التطبيقات ← المهندس برغر ← الأذونات ← سجل المكالمات',
  },
  {
    key: 'readPhoneState',
    target: 'app_permissions',
    labelFr: 'État du téléphone et SIM',
    labelAr: 'حالة الهاتف وشرائح SIM',
    descFr: 'Détecte les cartes SIM actives et les appels entrants.',
    descAr: 'يتعرف على شرائح SIM النشطة والمكالمات الواردة.',
    settingsPathFr: 'Paramètres → Applications → Engineer Burger → Autorisations → Téléphone',
    settingsPathAr: 'الإعدادات ← التطبيقات ← المهندس برغر ← الأذونات ← الهاتف',
  },
  {
    key: 'callPhone',
    target: 'app_permissions',
    labelFr: 'Passer des appels',
    labelAr: 'إجراء المكالمات',
    descFr: 'Permet de rappeler un client en un appui depuis le clavier.',
    descAr: 'يتيح إعادة الاتصال بالعميل بلمسة واحدة من لوحة الأرقام.',
    settingsPathFr: 'Paramètres → Applications → Engineer Burger → Autorisations → Téléphone',
    settingsPathAr: 'الإعدادات ← التطبيقات ← المهندس برغر ← الأذونات ← الهاتف',
  },
  {
    key: 'answerPhoneCalls',
    target: 'app_permissions',
    labelFr: 'Répondre aux appels',
    labelAr: 'الرد على المكالمات',
    descFr: 'Permet de décrocher ou refuser depuis l’écran Engineer Burger.',
    descAr: 'يتيح الرد أو الرفض من شاشة المهندس برغر.',
    settingsPathFr: 'Paramètres → Applications → Engineer Burger → Autorisations → Téléphone',
    settingsPathAr: 'الإعدادات ← التطبيقات ← المهندس برغر ← الأذونات ← الهاتف',
  },
  {
    key: 'sendSms',
    target: 'app_permissions',
    labelFr: 'Envoi de SMS',
    labelAr: 'إرسال رسائل SMS',
    descFr: 'Permet l’envoi des messages de remerciement via votre carte SIM.',
    descAr: 'يتيح إرسال رسائل الشكر عبر شريحة SIM الخاصة بك.',
    settingsPathFr: 'Paramètres → Applications → Engineer Burger → Autorisations → SMS',
    settingsPathAr: 'الإعدادات ← التطبيقات ← المهندس برغر ← الأذونات ← الرسائل SMS',
  },
  {
    key: 'postNotifications',
    target: 'notification_settings',
    labelFr: 'Notifications et écran d’appel',
    labelAr: 'الإشعارات وشاشة المكالمات',
    descFr: 'Affiche l’appel entrant même lorsque l’écran est verrouillé.',
    descAr: 'يعرض المكالمة الواردة حتى عندما تكون الشاشة مقفلة.',
    settingsPathFr: 'Paramètres → Applications → Engineer Burger → Notifications',
    settingsPathAr: 'الإعدادات ← التطبيقات ← المهندس برغر ← الإشعارات',
  },
] as const;

export interface PermissionSummary {
  grantedCount: number;
  totalCount: number;
  allGranted: boolean;
  missingKeys: PermissionKey[];
}

export function createEmptyPermissions(): AndroidPermissions {
  return {
    defaultDialer: false,
    readCallLog: false,
    readPhoneState: false,
    callPhone: false,
    answerPhoneCalls: false,
    sendSms: false,
    postNotifications: false,
  };
}

export function summarizePermissions(permissions: AndroidPermissions): PermissionSummary {
  const missingKeys: PermissionKey[] = [];
  let grantedCount = 0;

  for (const item of ANDROID_PERMISSION_ITEMS) {
    if (permissions[item.key] === true) {
      grantedCount += 1;
    } else {
      missingKeys.push(item.key);
    }
  }

  const totalCount = ANDROID_PERMISSION_ITEMS.length;
  return {
    grantedCount,
    totalCount,
    allGranted: grantedCount === totalCount,
    missingKeys,
  };
}

export function readRealNativePermissions(): AndroidPermissions {
  // Sur navigateur web, aucune fausse autorisation n'est simulée.
  // Sur Android natif, seul le système d'exploitation fournit le vrai statut.
  return createEmptyPermissions();
}
