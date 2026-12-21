using Android;
using Android.App;
using Android.Content;
using Android.OS;
using Android.Telecom;
using Android.Telephony;
using EngineerBurgerSms.Services;
using CallState = Android.Telecom.CallState;

namespace EngineerBurgerSms.Platforms.Android;

[Service(
    Name = "com.engineerburger.callmanager.InCallServiceImpl",
    Permission = Manifest.Permission.BindIncallService,
    Exported = true)]
[IntentFilter(new[] { "android.telecom.InCallService" })]
[MetaData("android.telecom.IN_CALL_SERVICE_UI", Value = "true")]
[MetaData("android.telecom.IN_CALL_SERVICE_RINGING", Value = "false")]
public class InCallServiceImpl : InCallService
{
    public static InCallServiceImpl? Instance { get; private set; }
    public static Call? CurrentCall { get; private set; }
    public static event Action<Call?, CallState>? CallStateChanged;

    private CallCallback? _activeCallback;

    public override void OnCreate()
    {
        base.OnCreate();
        Instance = this;
    }

    public override void OnDestroy()
    {
        DetachCallback();
        if (ReferenceEquals(Instance, this))
            Instance = null;
        base.OnDestroy();
    }

    public override void OnCallAdded(Call? call)
    {
        base.OnCallAdded(call);
        if (call is null) return;

        DetachCallback();
        CurrentCall = call;

        _activeCallback = new CallCallback(this);
        call.RegisterCallback(_activeCallback);

        var details = call.GetDetails();
        var number = details?.GetHandle()?.SchemeSpecificPart ?? "Numéro inconnu";
        var state = call.State;
        var direction = state == CallState.Ringing ? "incoming" : "outgoing";
        var simLabel = ResolveSimLabel(details?.AccountHandle);

        // Journalisation réelle dans la base SQLite locale
        if (!string.IsNullOrWhiteSpace(number) && number != "Numéro inconnu")
        {
            var db = IPlatformApplication.Current?.Services.GetService<DatabaseService>();
            if (db is not null)
            {
                _ = db.LogCallAsync(number, direction, simLabel, DateTime.Now);
            }
        }

        // Ouvre immédiatement l'écran d'appel Engineer Burger (même sur l'écran verrouillé)
        OpenIncomingCallScreen(number, direction, simLabel, state);
        CallStateChanged?.Invoke(call, state);
    }

    public override void OnCallRemoved(Call? call)
    {
        base.OnCallRemoved(call);
        if (ReferenceEquals(CurrentCall, call))
        {
            DetachCallback();
            CurrentCall = null;
            CallStateChanged?.Invoke(call, CallState.Disconnected);
        }
    }

    private void DetachCallback()
    {
        if (CurrentCall is not null && _activeCallback is not null)
        {
            try { CurrentCall.UnregisterCallback(_activeCallback); } catch { }
        }
        _activeCallback = null;
    }

    private void OpenIncomingCallScreen(string phoneNumber, string direction, string simLabel, CallState state)
    {
        var intent = new Intent(this, typeof(IncomingCallActivity));
        intent.AddFlags(ActivityFlags.NewTask | ActivityFlags.SingleTop | ActivityFlags.ClearTop | ActivityFlags.ReorderToFront);
        intent.PutExtra(IncomingCallActivity.ExtraPhoneNumber, phoneNumber);
        intent.PutExtra(IncomingCallActivity.ExtraDirection, direction);
        intent.PutExtra(IncomingCallActivity.ExtraSimLabel, simLabel);
        intent.PutExtra(IncomingCallActivity.ExtraInitialState, (int)state);
        StartActivity(intent);
    }

    private string ResolveSimLabel(PhoneAccountHandle? accountHandle)
    {
        try
        {
            var subManager = (SubscriptionManager?)GetSystemService(Context.TelephonySubscriptionService);
            var list = subManager?.ActiveSubscriptionInfoList;
            if (list is not null && accountHandle?.Id is not null)
            {
                var match = list.FirstOrDefault(s => accountHandle.Id.Contains(s.SubscriptionId.ToString()) ||
                                                     (!string.IsNullOrEmpty(s.IccId) && accountHandle.Id.Contains(s.IccId)));
                if (match is not null)
                {
                    var carrier = match.CarrierName?.ToString() ?? match.DisplayName?.ToString() ?? string.Empty;
                    return string.IsNullOrWhiteSpace(carrier)
                        ? $"SIM {match.SimSlotIndex + 1}"
                        : $"SIM {match.SimSlotIndex + 1} - {carrier}";
                }
            }
        }
        catch (Java.Lang.SecurityException) { }
        return "SIM 1";
    }

    public static void AnswerCurrentCall()
    {
        try { CurrentCall?.Answer(VideoProfileState.AudioOnly); } catch { }
    }

    public static void RejectOrHangupCurrentCall()
    {
        if (CurrentCall is null) return;
        try
        {
            if (CurrentCall.State == CallState.Ringing)
                CurrentCall.Reject(false, null);
            else
                CurrentCall.Disconnect();
        }
        catch { }
    }

    public static bool SetCallMuted(bool muted)
    {
        try
        {
            Instance?.SetMuted(muted);
            return muted;
        }
        catch
        {
            return false;
        }
    }

    public static bool SetSpeakerEnabled(bool enabled)
    {
        try
        {
#pragma warning disable CS0618
            Instance?.SetAudioRoute(enabled ? CallAudioRoute.Speaker : CallAudioRoute.Earpiece);
#pragma warning restore CS0618
            return enabled;
        }
        catch
        {
            return false;
        }
    }

    private sealed class CallCallback : Call.Callback
    {
        private readonly InCallServiceImpl _service;

        public CallCallback(InCallServiceImpl service) => _service = service;

        public override void OnStateChanged(Call? call, CallState state)
        {
            base.OnStateChanged(call, state);
            if (call is null) return;
            CallStateChanged?.Invoke(call, state);
        }
    }
}
