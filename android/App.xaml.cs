using EngineerBurgerSms.Services;
using EngineerBurgerSms.Views;

namespace EngineerBurgerSms;

public partial class App : Application
{
    public App(OnboardingPage onboardingPage, LocalizationService localization)
    {
        InitializeComponent();

        var done = Preferences.Default.Get("onboarding_done", false);
        MainPage = done
            ? new AppShell(localization)
            : new NavigationPage(onboardingPage)
            {
                BarBackgroundColor = Color.FromArgb("#F9F6F0"),
                BarTextColor = Color.FromArgb("#1E1B18")
            };
    }
}
