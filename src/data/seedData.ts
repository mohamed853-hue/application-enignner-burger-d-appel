import type { AppStateData } from '../types';

/**
 * État initial STRICTEMENT VIDE : aucune donnée simulée, aucun contact préchargé.
 * L'interrupteur d'envoi automatique de SMS est strictement désactivé (false) par défaut.
 */
export function createEmptyState(): AppStateData {
  return {
    onboardingDone: false,
    widgetPinned: false,
    customers: [],
    callHistory: [],
    smsLogs: [],
    sims: [
      {
        id: 1,
        slotIndex: 0,
        slotLabel: 'SIM 1',
        carrierName: 'Emplacement 1',
        numberHint: '',
      },
      {
        id: 2,
        slotIndex: 1,
        slotLabel: 'SIM 2',
        carrierName: 'Emplacement 2',
        numberHint: '',
      },
    ],
    permissions: {
      defaultDialer: false,
      readCallLog: false,
      readPhoneState: false,
      callPhone: false,
      answerPhoneCalls: false,
      sendSms: false,
      postNotifications: false,
    },
    settings: {
      selectedSimId: 1,
      autoSmsEnabled: false,
      messageTemplate:
        'Merci pour votre commande chez Engineer Burger ! À bientôt. / شكراً لطلبكم من المهندس برغر ! نراكم قريباً.',
      appendNameEnabled: true,
      delayHours: 24,
      batchLimit: 20,
      cooldownDays: 7,
    },
  };
}
