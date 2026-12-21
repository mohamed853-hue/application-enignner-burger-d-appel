using Android.Appwidget;
using Android.Content;
using Android.OS;
using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Platforms.Android;

public class WidgetPinService : IWidgetPinService
{
    public bool IsPinSupported()
    {
        if (Build.VERSION.SdkInt < BuildVersionCodes.O) return false;
        var mgr = AppWidgetManager.GetInstance(Platform.AppContext);
        return mgr?.IsRequestPinAppWidgetSupported ?? false;
    }

    public bool RequestPinClockWidget()
    {
        if (!IsPinSupported()) return false;
        var mgr = AppWidgetManager.GetInstance(Platform.AppContext);
        var provider = new ComponentName(Platform.AppContext, Java.Lang.Class.FromType(typeof(EngineerBurgerClockWidget)));
        return mgr?.RequestPinAppWidget(provider, null, null) ?? false;
    }
}
