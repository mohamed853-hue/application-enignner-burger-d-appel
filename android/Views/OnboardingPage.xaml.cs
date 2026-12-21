using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Views;

public partial class OnboardingPage : ContentPage
{
    private readonly IDialerService _dialer;
    private readonly IWidgetPinService _widgetPin;
    private readonly IPermissionSettingsService _permissionSettings;
    private readonly LocalizationService _localization;
    private readonly DatabaseService _database;
    private bool _isEnteringApp;

    public OnboardingPage(
        IDialerService dialer,
        IWidgetPinService widgetPin,
        IPermissionSettingsService permissionSettings,
        LocalizationService localization,
        DatabaseService database)
    {
        InitializeComponent();
        _dialer = dialer;
        _widgetPin = widgetPin;
        _permissionSettings = permissionSettings;
        _localization = localization;
        _database = database;
    }

    private async void OnEnterAppClicked(object sender, EventArgs e)
    {
        if (_isEnteringApp) return;
        _isEnteringApp = true;

        try
        {
#if ANDROID
            var activity = Platform.CurrentActivity;
            if (activity is not null)
            {
                var perms = new List<string>
                {
                    Android.Manifest.Permission.ReadCallLog,
                    Android.Manifest.Permission.ReadPhoneState,
                    Android.Manifest.Permission.SendSms,
                    Android.Manifest.Permission.CallPhone
                };
                if (Android.OS.Build.VERSION.SdkInt >= Android.OS.BuildVersionCodes.O)
                    perms.Add(Android.Manifest.Permission.AnswerPhoneCalls);
                if (Android.OS.Build.VERSION.SdkInt >= Android.OS.BuildVersionCodes.Tiramisu)
                    perms.Add(Android.Manifest.Permission.PostNotifications);

                AndroidX.Core.App.ActivityCompat.RequestPermissions(activity, perms.ToArray(), 1001);
            }
            await Task.Delay(750);

            var statuses = _permissionSettings.GetAllPermissionStatuses();
            var missingRuntime = statuses.Any(s => s.Key != "defaultDialer" && !s.IsGranted);
            if (missingRuntime)
            {
                var openSettings = await DisplayAlert(
                    "Engineer Burger",
                    "Certaines autorisations sont encore désactivées. Ouvrir les paramètres Android pour les activer ?",
                    "Paramètres",
                    "Plus tard");
                if (openSettings)
                    _permissionSettings.OpenAppPermissionSettings();
            }

            if (!_dialer.IsDefaultDialer())
            {
                _dialer.RequestDefaultDialerRole();
                await Task.Delay(600);
            }

            if (_widgetPin.IsPinSupported())
            {
                var pin = await DisplayAlert(
                    "Engineer Burger",
                    "Ajouter le widget Horloge Engineer Burger à votre écran d'accueil ?",
                    "Épingler",
                    "Plus tard");
                if (pin) _widgetPin.RequestPinClockWidget();
            }
#endif
            await _database.InitializeAsync();
            Application.Current!.MainPage = new AppShell(_localization);
            Preferences.Default.Set("onboarding_done", true);
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "ouvrir l'application", ex);
        }
        finally
        {
            _isEnteringApp = false;
        }
    }
}
