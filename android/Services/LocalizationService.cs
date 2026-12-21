namespace EngineerBurgerSms.Services;

public class LocalizationService
{
    public string CurrentLanguage { get; private set; } = "fr";
    public bool IsArabic => CurrentLanguage == "ar";
    public FlowDirection CurrentFlowDirection =>
        IsArabic ? FlowDirection.RightToLeft : FlowDirection.LeftToRight;

    public event EventHandler? LanguageChanged;

    public void ToggleLanguage()
    {
        CurrentLanguage = IsArabic ? "fr" : "ar";
        LanguageChanged?.Invoke(this, EventArgs.Empty);
    }
}
