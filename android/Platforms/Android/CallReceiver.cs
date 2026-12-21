using Android.App;
using Android.Content;
using Android.Provider;
using Android.Telephony;
using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Platforms.Android;

[BroadcastReceiver(Enabled = true, Exported = true)]
[IntentFilter(new[] { TelephonyManager.ActionPhoneStateChanged })]
public class CallReceiver : BroadcastReceiver
{
    private static string _lastLoggedNumber = string.Empty;
    private static DateTime _lastLoggedAt = DateTime.MinValue;

    public override void OnReceive(Context? context, Intent? intent)
    {
        if (context is null || intent?.Action != TelephonyManager.ActionPhoneStateChanged) return;
        if (intent.GetStringExtra(TelephonyManager.ExtraState) != TelephonyManager.ExtraStateIdle) return;

        try
        {
            using var cursor = context.ContentResolver?.Query(
                CallLog.Calls.ContentUri!,
                new[] { CallLog.Calls.Number, CallLog.Calls.Type },
                null,
                null,
                $"{CallLog.Calls.Date} DESC");

            if (cursor is not null && cursor.MoveToFirst())
            {
                var number = cursor.GetString(0);
                if (string.IsNullOrWhiteSpace(number)) return;

                // Anti-doublon avec InCallServiceImpl (fenêtre de 15 secondes)
                if (_lastLoggedNumber == number && (DateTime.Now - _lastLoggedAt).TotalSeconds < 15)
                    return;

                _lastLoggedNumber = number;
                _lastLoggedAt = DateTime.Now;

                var type = (CallType)cursor.GetInt(1);
                var dir = type == CallType.Outgoing ? "outgoing" : type == CallType.Missed ? "missed" : "incoming";
                var db = IPlatformApplication.Current?.Services.GetService<DatabaseService>();
                if (db is not null)
                    _ = db.LogCallAsync(number, dir, "SIM 1", DateTime.Now);
            }
        }
        catch (Java.Lang.SecurityException) { }
    }
}
