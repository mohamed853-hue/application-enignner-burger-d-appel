using EngineerBurgerSms.Services;

namespace EngineerBurgerSms;

public partial class AppShell : Shell
{
    private readonly LocalizationService _localization;

    public AppShell(LocalizationService localization)
    {
        InitializeComponent();
        _localization = localization;
        _localization.LanguageChanged += OnLanguageChanged;
        ApplyLocalization();
    }

    private void OnLanguageChanged(object? sender, EventArgs e)
    {
        MainThread.BeginInvokeOnMainThread(ApplyLocalization);
    }

    private void ApplyLocalization()
    {
        FlowDirection = _localization.CurrentFlowDirection;
        CallsTab.Title = _localization.IsArabic ? "المكالمات" : "Appels";
        StatsTab.Title = _localization.IsArabic ? "الإحصائيات" : "Statistiques";
        SettingsTab.Title = _localization.IsArabic ? "الإعدادات" : "Paramètres";
    }
}
