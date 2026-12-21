using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Views;

public partial class OnboardingPage : ContentPage
{
    private readonly IDialerService _dialer;
    private readonly IWidgetPinService _widgetPin;
    private readonly IPermissionSettingsService _permissionSettings;
    private readonly LocalizationService _localization;

    public OnboardingPage(
        IDialerService dialer,
        IWidgetPinService widgetPin,
        IPermissionSettingsService permissionSettings,
        LocalizationService localization)
    {
        InitializeComponent();
        _dialer = dialer;
        _widgetPin = widgetPin;
        _permissionSettings = permissionSettings;
        _localization = localization;
    }

    private async void OnEnterAppClicked(object sender, EventArgs e)
    {
#if ANDROID
        // 1. Permissions runtime réelles (avec gardes de niveau d'API Android)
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

        // Si des autorisations restent refusées, propose l'ouverture directe des Paramètres système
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

        // 2. Fenêtre système Téléphone par défaut (avec l'icône Burger-Phone)
        if (!_dialer.IsDefaultDialer())
        {
            _dialer.RequestDefaultDialerRole();
            await Task.Delay(600);
        }

        // 3. Proposition optionnelle d'épinglage du widget Horloge Engineer Burger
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
        Preferences.Default.Set("onboarding_done", true);
        Application.Current!.MainPage = new AppShell(_localization);
    }
}
