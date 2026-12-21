import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Globe,
  Phone,
  Settings,
  Smartphone,
} from 'lucide-react';
import { CallsTab } from './components/CallsTab';
import { CustomerEditModal } from './components/CustomerEditModal';
import { DialpadModal } from './components/DialpadModal';
import { IdleAmbientOverlay } from './components/IdleAmbientOverlay';
import { OnboardingScreen } from './components/OnboardingScreen';
import { PdfReportModal } from './components/PdfReportModal';
import { SettingsTab } from './components/SettingsTab';
import { StatsTab } from './components/StatsTab';
import { createEmptyState } from './data/seedData';
import { engineerBurgerNative, isAndroidNative } from './native/engineerBurger';
import { mergeNativeSnapshot } from './native/nativeState';
import type {
  AppSettings,
  AppStateData,
  AppTab,
  CallLogEntry,
  CustomerRecord,
  Language,
} from './types';
import { downloadCsvFile } from './utils/exportHelpers';
import { translations } from './utils/i18n';
import {
  type PermissionDefinition,
  readRealNativePermissions,
} from './utils/permissionHelpers';
import {
  computeAnalytics,
  countCallsToday,
  generateCsvContent,
  normalizePhoneNumber,
} from './utils/smsEngine';

const STORAGE_KEY = 'engineer_burger_sms_state_v3';
const LANG_KEY = 'engineer_burger_lang_v1';

function loadInitialState(): AppStateData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<AppStateData>;
    const empty = createEmptyState();
    return {
      onboardingDone: Boolean(parsed.onboardingDone),
      widgetPinned: Boolean(parsed.widgetPinned),
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      callHistory: Array.isArray(parsed.callHistory) ? parsed.callHistory : [],
      smsLogs: Array.isArray(parsed.smsLogs) ? parsed.smsLogs : [],
      sims: Array.isArray(parsed.sims) && parsed.sims.length > 0 ? parsed.sims : empty.sims,
      // Ne jamais charger de fausses autorisations simulées depuis localStorage
      permissions: readRealNativePermissions(),
      settings: { ...empty.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return createEmptyState();
  }
}

export default function App() {
  const [state, setState] = useState<AppStateData>(loadInitialState);
  const [lang, setLang] = useState<Language>(() => {
    try {
      return window.localStorage.getItem(LANG_KEY) === 'ar' ? 'ar' : 'fr';
    } catch {
      return 'fr';
    }
  });
  const [activeTab, setActiveTab] = useState<AppTab>('calls');
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(null);
  const [dialpadOpen, setDialpadOpen] = useState(false);
  const [dialpadInitialValue, setDialpadInitialValue] = useState('');
  const [pdfOpen, setPdfOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isIdle, setIsIdle] = useState(() =>
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('idle') === '1',
  );

  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const t = translations[lang];
  const isRtl = lang === 'ar';

  // Auto-trigger cute idle ambient animation when screen stays awake untouched (8s)
  useEffect(() => {
    const forceIdle =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('idle') === '1';
    if (forceIdle) return;

    let timer: number | undefined;
    const IDLE_DELAY_MS = 8000;

    const resetTimer = () => {
      setIsIdle((prev) => (prev ? false : prev));
      if (timer !== undefined) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setIsIdle(true);
      }, IDLE_DELAY_MS);
    };

    const events = ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'scroll', 'wheel'] as const;
    for (const ev of events) {
      window.addEventListener(ev, resetTimer, { passive: true });
    }
    resetTimer();

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      for (const ev of events) {
        window.removeEventListener(ev, resetTimer);
      }
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage unavailable
    }
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Storage unavailable
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [lang, isRtl]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  useEffect(() => {
    if (!isAndroidNative()) return;
    let active = true;

    const refreshNativeState = async () => {
      try {
        const snapshot = await engineerBurgerNative.getSnapshot();
        if (active) {
          setState((current) => mergeNativeSnapshot(current, snapshot));
          if (snapshot.openDialpad) {
            setDialpadInitialValue(snapshot.pendingDialNumber ?? '');
            setDialpadOpen(true);
          }
        }
      } catch (error) {
        if (active) {
          showToast(error instanceof Error ? error.message : String(error));
        }
      }
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') {
        void refreshNativeState();
      }
    };

    void refreshNativeState();
    window.addEventListener('focus', refreshWhenVisible);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    window.addEventListener('engineerBurgerIntent', refreshNativeState);
    return () => {
      active = false;
      window.removeEventListener('focus', refreshWhenVisible);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
      window.removeEventListener('engineerBurgerIntent', refreshNativeState);
    };
  }, []);

  useEffect(() => {
    if (!isAndroidNative()) return;
    let active = true;

    void engineerBurgerNative.syncAutomationData({
      settings: state.settings,
      customers: state.customers,
    }).then((result) => {
      if (active && result.error) {
        showToast(result.error);
      }
    }).catch((error: unknown) => {
      if (active) {
        showToast(error instanceof Error ? error.message : String(error));
      }
    });

    return () => {
      active = false;
    };
  }, [state.customers, state.permissions, state.settings]);

  const activeSim =
    state.sims.find((s) => s.id === state.settings.selectedSimId) ?? state.sims[0];

  const analytics = useMemo(
    () =>
      computeAnalytics(
        state.customers,
        state.callHistory,
        state.smsLogs,
        state.sims,
      ),
    [state.customers, state.callHistory, state.smsLogs, state.sims],
  );

  const callsToday = useMemo(
    () => countCallsToday(state.callHistory),
    [state.callHistory],
  );

  const handleToggleLanguage = () => {
    setLang((prev) => (prev === 'fr' ? 'ar' : 'fr'));
  };

  const handleOpenPermissionSettings = (item: PermissionDefinition | 'all') => {
    if (!isAndroidNative()) return;
    const permission = item === 'all' ? 'all' : item.key;
    void (async () => {
      await engineerBurgerNative.requestPermission({ permission });
      const snapshot = await engineerBurgerNative.getSnapshot();
      setState((prev) => mergeNativeSnapshot(prev, snapshot));
    })().catch((error: unknown) => {
      showToast(error instanceof Error ? error.message : String(error));
    });
  };

  const handlePinWidget = () => {
    if (isAndroidNative()) {
      void engineerBurgerNative.pinWidget().then(({ requested }) => {
        if (!requested) {
          showToast(lang === 'ar'
            ? 'تعذر تثبيت الأداة على هذا الجهاز.'
            : 'Android ne permet pas d’épingler le widget sur cet appareil.');
          return;
        }
        showToast(lang === 'ar'
          ? 'اختر إضافة لتثبيت الأداة على الشاشة الرئيسية.'
          : 'Confirmez l’ajout dans Android pour épingler le widget.');
      }).catch((error: unknown) => {
        showToast(error instanceof Error ? error.message : String(error));
      });
      return;
    }
    setState((prev) => ({ ...prev, widgetPinned: true }));
    showToast(t.widgetToastPinned);
  };

  const handleFinishOnboarding = () => {
    setState((prev) => ({ ...prev, onboardingDone: true }));
  };

  const handlePlaceCall = (rawPhone: string, simSlotLabel: string) => {
    const phone = normalizePhoneNumber(rawPhone);
    if (!phone) return;
    if (isAndroidNative()) {
      const selectedSim = state.sims.find((sim) => sim.slotLabel === simSlotLabel);
      void engineerBurgerNative.placeCall({
        phoneNumber: phone,
        subscriptionId: selectedSim?.id ?? state.settings.selectedSimId,
      }).then(() => {
        showToast(`${t.dialingToast} ${simSlotLabel} : ${phone}`);
      }).catch((error: unknown) => {
        showToast(error instanceof Error ? error.message : String(error));
      });
      return;
    }
    const now = new Date();
    const iso = now.toISOString();
    const hour = now.getHours();

    const newCall: CallLogEntry = {
      id: `call_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      phoneNumber: phone,
      direction: 'outgoing',
      simSlotLabel,
      occurredAt: iso,
      hour,
    };

    setState((prev) => {
      const existing = prev.customers.find((c) => c.phoneNumber === phone);
      const updatedCustomers = existing
        ? prev.customers.map((c) =>
            c.id === existing.id
              ? {
                  ...c,
                  callCount: c.callCount + 1,
                  lastCallAt: iso,
                  lastCallDirection: 'outgoing' as const,
                  lastSimSlotLabel: simSlotLabel,
                  callHours: [...c.callHours, hour],
                }
              : c,
          )
        : [
            {
              id: `cust_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              phoneNumber: phone,
              name: '',
              callCount: 1,
              smsSentCount: 0,
              lastCallAt: iso,
              lastCallDirection: 'outgoing' as const,
              lastSimSlotLabel: simSlotLabel,
              lastSmsAt: null,
              excluded: false,
              callHours: [hour],
            },
            ...prev.customers,
          ];

      return {
        ...prev,
        customers: updatedCustomers,
        callHistory: [newCall, ...prev.callHistory],
      };
    });

    showToast(`${t.dialingToast} ${simSlotLabel} : ${phone}`);
  };

  const handleSaveCustomer = (id: string, name: string, excluded: boolean) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === id ? { ...c, name, excluded } : c,
      ),
    }));
  };

  const handleDeleteCustomer = (id: string) => {
    setState((prev) => {
      const target = prev.customers.find((c) => c.id === id);
      return {
        ...prev,
        customers: prev.customers.filter((c) => c.id !== id),
        callHistory: target
          ? prev.callHistory.filter((ch) => ch.phoneNumber !== target.phoneNumber)
          : prev.callHistory,
      };
    });
  };

  const handleSaveSettings = (next: AppSettings) => {
    setState((prev) => ({ ...prev, settings: next }));
    showToast(t.settingsSavedToast);
  };

  const handleExportCsv = () => {
    const csv = generateCsvContent(state.customers, state.callHistory, state.smsLogs);
    if (isAndroidNative()) {
      void engineerBurgerNative.shareCsv({ content: csv }).then(() => {
        showToast(t.toastCsvExported);
      }).catch((error: unknown) => {
        showToast(error instanceof Error ? error.message : String(error));
      });
      return;
    }
    downloadCsvFile(csv);
    showToast(t.toastCsvExported);
  };

  const handlePrintReport = () => {
    if (!isAndroidNative()) {
      window.print();
      return;
    }
    void engineerBurgerNative.sharePdfReport({
      customers: state.customers,
      callHistory: state.callHistory,
      smsLogs: state.smsLogs,
    }).catch((error: unknown) => {
      showToast(error instanceof Error ? error.message : String(error));
    });
  };

  if (!state.onboardingDone && !autostart) {
    return (
      <OnboardingScreen
        lang={lang}
        t={t}
        onToggleLanguage={handleToggleLanguage}
        onPinWidget={handlePinWidget}
        onFinish={handleFinishOnboarding}
      />
    );
  }

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-[100dvh] bg-[#F9F6F0] text-[#1E1B18] flex flex-col overflow-x-hidden"
    >
      {/* Strictly clean consumer-ready top header — responsive across all phones + idle golden wave */}
      <header className="sticky top-0 z-30 relative bg-[#F5EFE6]/95 backdrop-blur-md border-b border-[#E6DEC9] overflow-hidden print:hidden">
        <div
          className={`relative max-w-3xl mx-auto px-3 min-[380px]:px-4 sm:px-6 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 flex items-center justify-between gap-2 min-[380px]:gap-3 transition-all duration-500 ${
            isIdle ? 'eb-header-idle-wave' : ''
          }`}
        >
          {/* Subtle animated breathing bottom shimmer line inside selected header bar */}
          <div
            aria-hidden="true"
            className="pointer-events-none eb-header-idle-line absolute bottom-0 inset-x-0 h-[2px]"
          />

          <div className="relative flex items-center gap-2 min-[380px]:gap-2.5 min-w-0 flex-1">
            <img
              src="/assets/aistudio/image_7a7d1aca.png"
              alt="Engineer Burger"
              className="shrink-0 h-10 w-10 min-[380px]:h-11 min-[380px]:w-11 sm:h-12 sm:w-12 object-contain mix-blend-multiply select-none"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-[380px]:gap-2 min-w-0">
                <h1 className="text-[13px] min-[380px]:text-sm sm:text-base font-extrabold text-[#1E1B18] truncate leading-tight">
                  {t.brandName}
                </h1>
                <span
                  className="hidden min-[340px]:inline-flex items-center gap-1 rounded-full border border-[#F3D88B] bg-[#FFF6DC] px-1.5 min-[380px]:px-2 py-0.5 text-[9px] min-[380px]:text-[10px] font-bold text-[#8C5E00] shrink-0"
                  style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
                >
                  <Smartphone className="h-2.5 w-2.5 min-[380px]:h-3 min-[380px]:w-3" />
                  {activeSim?.slotLabel ?? 'SIM 1'}
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] font-semibold text-[#8C5E00] truncate mt-0.5">
                <span className="sm:hidden">
                  {lang === 'ar'
                    ? 'مرحباً بكم في المهندس برغر'
                    : 'Bienvenue chez Engineer Burger'}
                </span>
                <span className="hidden sm:inline">{t.welcomeBanner}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleLanguage}
            className="relative shrink-0 inline-flex items-center gap-1 min-[380px]:gap-1.5 rounded-full border border-[#E6DEC9] bg-[#FFFFFF] hover:bg-[#F9F6F0] px-2.5 min-[380px]:px-3 py-1.5 text-[11px] min-[380px]:text-xs font-bold text-[#1E1B18] shadow-xs transition-colors cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[#8C5E00]" />
            <span>{lang === 'fr' ? 'AR' : 'FR'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-3 min-[380px]:px-4 sm:px-6 pt-3.5 sm:pt-4 pb-[env(safe-area-inset-bottom)]">
        {activeTab === 'calls' && (
          <CallsTab
            lang={lang}
            t={t}
            customers={state.customers}
            callsToday={callsToday}
            activeSimSlot={activeSim?.slotLabel ?? 'SIM 1'}
            onSelectCustomer={(c) => setEditingCustomer(c)}
            onQuickCall={handlePlaceCall}
            onOpenDialpad={() => {
              setDialpadInitialValue('');
              setDialpadOpen(true);
            }}
          />
        )}
        {activeTab === 'stats' && (
          <StatsTab
            lang={lang}
            t={t}
            analytics={analytics}
            smsLogs={state.smsLogs}
            onOpenPdf={() => setPdfOpen(true)}
            onExportCsv={handleExportCsv}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsTab
            lang={lang}
            t={t}
            settings={state.settings}
            permissions={state.permissions}
            sims={state.sims}
            widgetPinned={state.widgetPinned}
            onPinWidget={handlePinWidget}
            onOpenPermissionSettings={handleOpenPermissionSettings}
            onSaveSettings={handleSaveSettings}
          />
        )}
      </main>

      {/* Bottom 3-Tab Navigation Bar */}
      <nav
        aria-label="Navigation principale"
        className="fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E6DEC9] pb-[env(safe-area-inset-bottom)] print:hidden"
      >
        <div className="max-w-3xl mx-auto grid grid-cols-3 h-15 sm:h-16">
          {(
            [
              { id: 'calls', label: t.navCalls, icon: Phone },
              { id: 'stats', label: t.navStats, icon: BarChart3 },
              { id: 'settings', label: t.navSettings, icon: Settings },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <span
                  className={`h-7 px-4 rounded-full flex items-center justify-center transition-colors ${
                    active ? 'bg-[#FFF6DC] text-[#8C5E00]' : 'text-[#6A6156]'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span
                  className={`text-[11px] leading-none ${
                    active ? 'font-bold text-[#1E1B18]' : 'font-medium text-[#6A6156]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      {editingCustomer && (
        <CustomerEditModal
          lang={lang}
          t={t}
          customer={editingCustomer}
          onClose={() => setEditingCustomer(null)}
          onSave={handleSaveCustomer}
          onDelete={handleDeleteCustomer}
        />
      )}

      {dialpadOpen && (
        <DialpadModal
          lang={lang}
          t={t}
          sims={state.sims}
          defaultSimId={state.settings.selectedSimId}
          initialPhoneNumber={dialpadInitialValue}
          onClose={() => {
            setDialpadOpen(false);
            setDialpadInitialValue('');
          }}
          onCall={handlePlaceCall}
        />
      )}

      {pdfOpen && (
        <PdfReportModal
          lang={lang}
          t={t}
          analytics={analytics}
          onPrint={handlePrintReport}
          onClose={() => setPdfOpen(false)}
        />
      )}

      {/* Cute Ambient Idle Overlay when screen stays awake untouched */}
      {isIdle && !editingCustomer && !dialpadOpen && !pdfOpen && (
        <IdleAmbientOverlay
          lang={lang}
          callsToday={callsToday}
          onDismiss={() => setIsIdle(false)}
        />
      )}

      {/* Centered Toast (RTL-safe) */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-[calc(8.5rem+env(safe-area-inset-bottom))] sm:bottom-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#1E1B18] text-[#F9F6F0] px-4 py-2 text-xs font-semibold shadow-lg whitespace-nowrap max-w-[90vw] truncate print:hidden"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
