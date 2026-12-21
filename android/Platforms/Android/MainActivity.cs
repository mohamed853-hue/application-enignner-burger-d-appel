using Android.App;
using Android.Content;
using Android.Content.PM;

namespace EngineerBurgerSms;

[Activity(
    Theme = "@style/Maui.SplashTheme",
    Icon = "@mipmap/appicon",
    RoundIcon = "@mipmap/appicon_round",
    MainLauncher = true,
    Exported = true,
    ConfigurationChanges = ConfigChanges.ScreenSize | ConfigChanges.Orientation | ConfigChanges.UiMode |
                           ConfigChanges.ScreenLayout | ConfigChanges.SmallestScreenSize | ConfigChanges.Density)]
[IntentFilter(new[] { Intent.ActionDial }, Categories = new[] { Intent.CategoryDefault })]
[IntentFilter(new[] { Intent.ActionDial }, Categories = new[] { Intent.CategoryDefault, Intent.CategoryBrowsable }, DataScheme = "tel")]
[IntentFilter(new[] { Intent.ActionView }, Categories = new[] { Intent.CategoryDefault, Intent.CategoryBrowsable }, DataScheme = "tel")]
[IntentFilter(new[] { Intent.ActionCallButton }, Categories = new[] { Intent.CategoryDefault })]
public class MainActivity : MauiAppCompatActivity
{
    public static event EventHandler? Resumed;

    protected override void OnResume()
    {
        base.OnResume();
        Resumed?.Invoke(this, EventArgs.Empty);
    }
}
