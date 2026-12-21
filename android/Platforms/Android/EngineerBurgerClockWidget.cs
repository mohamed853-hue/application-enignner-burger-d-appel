using Android.App;
using Android.Appwidget;
using Android.Content;
using Android.Widget;

namespace EngineerBurgerSms.Platforms.Android;

[BroadcastReceiver(
    Name = "com.engineerburger.callmanager.EngineerBurgerClockWidget",
    Exported = true,
    Label = "Engineer Burger — Horloge")]
[IntentFilter(new[] { AppWidgetManager.ActionAppwidgetUpdate })]
[MetaData(AppWidgetManager.MetaDataAppwidgetProvider, Resource = "@xml/engineer_burger_clock_info")]
public class EngineerBurgerClockWidget : AppWidgetProvider
{
    public override void OnUpdate(Context? context, AppWidgetManager? appWidgetManager, int[]? appWidgetIds)
    {
        if (context is null || appWidgetManager is null || appWidgetIds is null) return;

        foreach (var widgetId in appWidgetIds)
        {
            var views = new RemoteViews(context.PackageName, Resource.Layout.widget_engineer_burger_clock);

            // Touchez le widget pour ouvrir directement l'application Engineer Burger
            var launchIntent = context.PackageManager?.GetLaunchIntentForPackage(context.PackageName);
            if (launchIntent is not null)
            {
                launchIntent.AddFlags(ActivityFlags.NewTask | ActivityFlags.ClearTop);
                var pendingIntent = PendingIntent.GetActivity(
                    context,
                    0,
                    launchIntent,
                    PendingIntentFlags.UpdateCurrent | PendingIntentFlags.Immutable);
                views.SetOnClickPendingIntent(Resource.Id.widget_root, pendingIntent);
            }

            appWidgetManager.UpdateAppWidget(widgetId, views);
        }
    }
}
