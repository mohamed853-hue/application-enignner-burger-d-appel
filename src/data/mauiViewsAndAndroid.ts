import type { MauiFileEntry } from './mauiCoreFiles';

export const mauiViewsAndAndroidFiles: MauiFileEntry[] = [
  {
    path: 'Platforms/Android/AndroidManifest.xml',
    language: 'xml',
    category: 'Android',
    description: 'Configuration Android complète : Default Dialer (icône Burger-Phone), widget Horloge, appels, SIM et SMS.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <application
        android:allowBackup="true"
        android:supportsRtl="true"
        android:icon="@mipmap/appicon"
        android:roundIcon="@mipmap/appicon_round"
        android:label="Engineer Burger">

        <!-- Récepteur du Widget Horloge Engineer Burger sur l'écran d'accueil -->
        <receiver
            android:name="com.engineerburger.callmanager.EngineerBurgerClockWidget"
            android:exported="true"
            android:label="Engineer Burger — Horloge">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/engineer_burger_clock_info" />
        </receiver>
    </application>

    <!-- Permissions runtime & Téléphone par défaut (écran d'appel plein écran) -->
    <uses-permission android:name="android.permission.READ_CALL_LOG" />
    <uses-permission android:name="android.permission.READ_PHONE_STATE" />
    <uses-permission android:name="android.permission.READ_PHONE_NUMBERS" />
    <uses-permission android:name="android.permission.CALL_PHONE" />
    <uses-permission android:name="android.permission.ANSWER_PHONE_CALLS" />
    <uses-permission android:name="android.permission.MANAGE_OWN_CALLS" />
    <uses-permission android:name="android.permission.SEND_SMS" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />

    <uses-feature android:name="android.hardware.telephony" android:required="false" />
</manifest>
`,
  },
  {
    path: 'Platforms/Android/MainActivity.cs',
    language: 'csharp',
    category: 'Android',
    description: 'MainActivity avec icône Burger-Phone et intent-filters Default Dialer (ACTION_DIAL / tel:).',
    content: `using Android.App;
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
`,
  },
  {
    path: 'Platforms/Android/EngineerBurgerClockWidget.cs',
    language: 'csharp',
    category: 'Android',
    description: 'Widget Horloge Android (AppWidgetProvider) : heure/date en direct + mascotte Engineer Burger.',
    content: `using Android.App;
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
`,
  },
  {
    path: 'Platforms/Android/WidgetPinService.cs',
    language: 'csharp',
    category: 'Android',
    description: 'Demande l’épinglage du widget Horloge via AppWidgetManager.requestPinAppWidget().',
    content: `using Android.Appwidget;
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
`,
  },
  {
    path: 'Platforms/Android/Resources/drawable/widget_bg_cream.xml',
    language: 'xml',
    category: 'Ressources',
    description: 'Fond charbon/verre chaud avec bordure dorée #FFB800 pour le widget Horloge.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
       android:shape="rectangle">
    <gradient
        android:angle="135"
        android:startColor="#231F1B"
        android:centerColor="#1E1B18"
        android:endColor="#2C251C" />
    <corners android:radius="22dp" />
    <stroke
        android:width="1.5dp"
        android:color="#FFB800" />
</shape>
`,
  },
  {
    path: 'Platforms/Android/Resources/xml/engineer_burger_clock_info.xml',
    language: 'xml',
    category: 'Ressources',
    description: 'Métadonnées du widget Horloge Engineer Burger (taille 4x1 / 4x2 redimensionnable).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="250dp"
    android:minHeight="68dp"
    android:targetCellWidth="4"
    android:targetCellHeight="1"
    android:updatePeriodMillis="1800000"
    android:initialLayout="@layout/widget_engineer_burger_clock"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen" />
`,
  },
  {
    path: 'Platforms/Android/Resources/layout/widget_engineer_burger_clock.xml',
    language: 'xml',
    category: 'Ressources',
    description: 'Disposition du widget Horloge numérique en direct avec mascotte Engineer Burger (FR / AR).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="horizontal"
    android:gravity="center_vertical"
    android:padding="14dp"
    android:background="@drawable/widget_bg_cream">

    <!-- Horloge numérique en direct -->
    <LinearLayout
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical">

        <TextClock
            android:id="@+id/widget_time"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:format24Hour="HH:mm"
            android:format12Hour="hh:mm a"
            android:textColor="#FFFFFF"
            android:textSize="30sp"
            android:textStyle="bold" />

        <TextClock
            android:id="@+id/widget_date"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:format24Hour="EEE dd MMM"
            android:format12Hour="EEE dd MMM"
            android:textColor="#E6DEC9"
            android:textSize="12sp"
            android:textAllCaps="true" />
    </LinearLayout>

    <!-- Nom bilingue + Mascotte Engineer Burger -->
    <LinearLayout
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:gravity="end"
        android:layout_marginEnd="10dp">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Engineer Burger"
            android:textColor="#FFB800"
            android:textSize="12sp"
            android:textStyle="bold" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="المهندس برغر"
            android:textColor="#F9F6F0"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>

    <ImageView
        android:layout_width="44dp"
        android:layout_height="44dp"
        android:src="@drawable/logo_engineer_burger"
        android:contentDescription="Engineer Burger"
        android:scaleType="fitCenter" />
</LinearLayout>
`,
  },
  {
    path: 'Platforms/Android/InCallServiceImpl.cs',
    language: 'csharp',
    category: 'Android',
    description: 'InCallService complet : journalise l’appel réel dans SQLite et ouvre immédiatement l’écran d’appel natif Engineer Burger (entrant et sortant).',
    content: `using Android;
using Android.App;
using Android.Content;
using Android.OS;
using Android.Telecom;
using Android.Telephony;
using EngineerBurgerSms.Services;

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
        var number = details?.Handle?.SchemeSpecificPart ?? "Numéro inconnu";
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
`,
  },
  {
    path: 'Platforms/Android/IncomingCallActivity.cs',
    language: 'csharp',
    category: 'Android',
    description: 'Écran natif d’appel entrant et en cours (s’ouvre par-dessus l’écran verrouillé avec Répondre, Refuser, Raccrocher, Muet et Haut-parleur).',
    content: `using Android.App;
using Android.Content;
using Android.Content.PM;
using Android.Graphics;
using Android.Graphics.Drawables;
using Android.OS;
using Android.Telecom;
using Android.Views;
using Android.Widget;
using AndroidX.AppCompat.App;
using EngineerBurgerSms.Services;
using Color = Android.Graphics.Color;
using Orientation = Android.Widget.Orientation;

namespace EngineerBurgerSms.Platforms.Android;

[Activity(
    Name = "com.engineerburger.callmanager.IncomingCallActivity",
    Exported = false,
    LaunchMode = LaunchMode.SingleTop,
    ExcludeFromRecents = true,
    ShowWhenLocked = true,
    TurnScreenOn = true,
    ScreenOrientation = ScreenOrientation.Portrait,
    Theme = "@style/Theme.AppCompat.Light.NoActionBar")]
public class IncomingCallActivity : AppCompatActivity
{
    public const string ExtraPhoneNumber = "phone_number";
    public const string ExtraDirection = "call_direction";
    public const string ExtraSimLabel = "sim_label";
    public const string ExtraInitialState = "initial_state";

    private TextView? _statusLabel;
    private TextView? _callerNameLabel;
    private TextView? _phoneNumberLabel;
    private TextView? _timerLabel;
    private TextView? _simBadgeLabel;
    private Button? _answerButton;
    private Button? _rejectButton;
    private Button? _muteButton;
    private Button? _speakerButton;

    private readonly Handler _handler = new(Looper.MainLooper!);
    private Action? _tickRunnable;
    private DateTime? _connectedAt;
    private bool _isMuted;
    private bool _isSpeaker;
    private string _phoneNumber = "Numéro inconnu";

    protected override void OnCreate(Bundle? savedInstanceState)
    {
        base.OnCreate(savedInstanceState);

        // Permet l'affichage immédiat même téléphone verrouillé ou écran éteint
        if (Build.VERSION.SdkInt >= BuildVersionCodes.OMr1)
        {
            SetShowWhenLocked(true);
            SetTurnScreenOn(true);
        }
        else
        {
#pragma warning disable CS0618
            Window?.AddFlags(WindowManagerFlags.ShowWhenLocked |
                             WindowManagerFlags.TurnScreenOn |
                             WindowManagerFlags.KeepScreenOn);
#pragma warning restore CS0618
        }

        Window?.SetStatusBarColor(Color.ParseColor("#F9F6F0"));
        BuildUi();
        BindIntent(Intent);

        InCallServiceImpl.CallStateChanged += OnCallStateChanged;
        StartTimerLoop();
    }

    protected override void OnNewIntent(Intent? intent)
    {
        base.OnNewIntent(intent);
        Intent = intent;
        BindIntent(intent);
    }

    protected override void OnDestroy()
    {
        InCallServiceImpl.CallStateChanged -= OnCallStateChanged;
        if (_tickRunnable is not null)
            _handler.RemoveCallbacks(_tickRunnable);
        base.OnDestroy();
    }

    private void BuildUi()
    {
        var root = new LinearLayout(this)
        {
            Orientation = Orientation.Vertical
        };
        root.SetGravity(GravityFlags.CenterHorizontal);
        root.SetBackgroundColor(Color.ParseColor("#F9F6F0"));
        var pad = Dp(24);
        root.SetPadding(pad, Dp(44), pad, Dp(36));

        // Badge SIM active
        _simBadgeLabel = new TextView(this)
        {
            Text = "SIM 1",
            TextSize = 12,
            Typeface = Typeface.DefaultBold
        };
        _simBadgeLabel.SetTextColor(Color.ParseColor("#8C5E00"));
        _simBadgeLabel.SetPadding(Dp(14), Dp(6), Dp(14), Dp(6));
        _simBadgeLabel.Background = RoundedBg("#FFF6DC", "#FFB800", 99, 1);
        root.AddView(_simBadgeLabel, WrapParams(0, 0, 0, Dp(28)));

        // Mascotte officielle dans un médaillon doré
        var logoFrame = new FrameLayout(this);
        logoFrame.Background = RoundedBg("#FFFFFF", "#FFB800", 999, 3);
        logoFrame.SetPadding(Dp(10), Dp(10), Dp(10), Dp(10));
        var logo = new ImageView(this);
        logo.SetImageResource(Resource.Drawable.logo_engineer_burger);
        logo.SetScaleType(ImageView.ScaleType.FitCenter);
        logoFrame.AddView(logo, new FrameLayout.LayoutParams(Dp(104), Dp(104)));
        root.AddView(logoFrame, new LinearLayout.LayoutParams(Dp(124), Dp(124)) { BottomMargin = Dp(18) });

        var brand = new TextView(this)
        {
            Text = "Engineer Burger | المهندس برغر",
            TextSize = 16,
            Typeface = Typeface.DefaultBold,
            Gravity = GravityFlags.Center
        };
        brand.SetTextColor(Color.ParseColor("#1E1B18"));
        root.AddView(brand, WrapParams(0, 0, 0, Dp(6)));

        _statusLabel = new TextView(this)
        {
            Text = "Appel entrant… | مكالمة واردة…",
            TextSize = 14,
            Typeface = Typeface.DefaultBold,
            Gravity = GravityFlags.Center
        };
        _statusLabel.SetTextColor(Color.ParseColor("#8C5E00"));
        root.AddView(_statusLabel, WrapParams(0, 0, 0, Dp(18)));

        _callerNameLabel = new TextView(this)
        {
            Text = string.Empty,
            TextSize = 20,
            Typeface = Typeface.DefaultBold,
            Gravity = GravityFlags.Center,
            Visibility = ViewStates.Gone
        };
        _callerNameLabel.SetTextColor(Color.ParseColor("#1E1B18"));
        root.AddView(_callerNameLabel, WrapParams(0, 0, 0, Dp(4)));

        _phoneNumberLabel = new TextView(this)
        {
            Text = _phoneNumber,
            TextSize = 28,
            Typeface = Typeface.DefaultBold,
            Gravity = GravityFlags.Center
        };
        _phoneNumberLabel.SetTextColor(Color.ParseColor("#1E1B18"));
        root.AddView(_phoneNumberLabel, WrapParams(0, 0, 0, Dp(10)));

        _timerLabel = new TextView(this)
        {
            Text = "00:00",
            TextSize = 15,
            Typeface = Typeface.Monospace,
            Gravity = GravityFlags.Center,
            Visibility = ViewStates.Invisible
        };
        _timerLabel.SetTextColor(Color.ParseColor("#6A6156"));
        root.AddView(_timerLabel, WrapParams(0, 0, 0, Dp(12)));

        // Espace flexible
        root.AddView(new View(this), new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MatchParent, 0, 1f));

        // Boutons secondaires (Muet / Haut-parleur)
        var audioRow = new LinearLayout(this) { Orientation = Orientation.Horizontal };
        audioRow.SetGravity(GravityFlags.Center);

        _muteButton = CreateActionPill("Muet | كتم", "#FFFFFF", "#1E1B18", "#E6DEC9");
        _muteButton.Click += (_, _) =>
        {
            _isMuted = InCallServiceImpl.SetCallMuted(!_isMuted);
            _muteButton.Background = RoundedBg(_isMuted ? "#1E1B18" : "#FFFFFF", "#E6DEC9", 99, 1);
            _muteButton.SetTextColor(Color.ParseColor(_isMuted ? "#FFFFFF" : "#1E1B18"));
        };
        audioRow.AddView(_muteButton, new LinearLayout.LayoutParams(0, Dp(48), 1f) { RightMargin = Dp(10) });

        _speakerButton = CreateActionPill("Haut-parleur | مكبر", "#FFFFFF", "#1E1B18", "#E6DEC9");
        _speakerButton.Click += (_, _) =>
        {
            _isSpeaker = InCallServiceImpl.SetSpeakerEnabled(!_isSpeaker);
            _speakerButton.Background = RoundedBg(_isSpeaker ? "#FFB800" : "#FFFFFF", "#E6DEC9", 99, 1);
            _speakerButton.SetTextColor(Color.ParseColor("#1E1B18"));
        };
        audioRow.AddView(_speakerButton, new LinearLayout.LayoutParams(0, Dp(48), 1f) { LeftMargin = Dp(10) });

        root.AddView(audioRow, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MatchParent, ViewGroup.LayoutParams.WrapContent) { BottomMargin = Dp(24) });

        // Boutons principaux (Refuser/Raccrocher & Répondre)
        var callRow = new LinearLayout(this) { Orientation = Orientation.Horizontal };
        callRow.SetGravity(GravityFlags.Center);

        _rejectButton = CreateActionPill("Refuser | رفض", "#DC2626", "#FFFFFF", "#DC2626");
        _rejectButton.Click += (_, _) => InCallServiceImpl.RejectOrHangupCurrentCall();
        callRow.AddView(_rejectButton, new LinearLayout.LayoutParams(0, Dp(58), 1f) { RightMargin = Dp(10) });

        _answerButton = CreateActionPill("Répondre | رد", "#16A34A", "#FFFFFF", "#16A34A");
        _answerButton.Click += (_, _) => InCallServiceImpl.AnswerCurrentCall();
        callRow.AddView(_answerButton, new LinearLayout.LayoutParams(0, Dp(58), 1f) { LeftMargin = Dp(10) });

        root.AddView(callRow, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MatchParent, ViewGroup.LayoutParams.WrapContent));

        SetContentView(root);
    }

    private void BindIntent(Intent? intent)
    {
        if (intent is null) return;

        _phoneNumber = intent.GetStringExtra(ExtraPhoneNumber) ?? "Numéro inconnu";
        var simLabel = intent.GetStringExtra(ExtraSimLabel) ?? "SIM 1";
        var initialState = (CallState)intent.GetIntExtra(ExtraInitialState, (int)CallState.Ringing);

        if (_phoneNumberLabel is not null) _phoneNumberLabel.Text = _phoneNumber;
        if (_simBadgeLabel is not null) _simBadgeLabel.Text = simLabel;

        UpdateUiForState(initialState);
        _ = LookupCustomerNameAsync(_phoneNumber);
    }

    private async Task LookupCustomerNameAsync(string phone)
    {
        try
        {
            var db = IPlatformApplication.Current?.Services.GetService<DatabaseService>();
            if (db is null) return;
            var customers = await db.GetCustomersAsync();
            var normalized = new string(phone.Where(char.IsDigit).ToArray());
            var match = customers.FirstOrDefault(c =>
            {
                var cDigits = new string((c.PhoneNumber ?? string.Empty).Where(char.IsDigit).ToArray());
                return !string.IsNullOrEmpty(normalized) && (cDigits == normalized || cDigits.EndsWith(normalized) || normalized.EndsWith(cDigits));
            });

            if (!string.IsNullOrWhiteSpace(match?.CustomerName))
            {
                RunOnUiThread(() =>
                {
                    if (_callerNameLabel is not null)
                    {
                        _callerNameLabel.Text = match.CustomerName;
                        _callerNameLabel.Visibility = ViewStates.Visible;
                    }
                });
            }
        }
        catch { }
    }

    private void OnCallStateChanged(Call? call, CallState state)
    {
        RunOnUiThread(() => UpdateUiForState(state));
    }

    private void UpdateUiForState(CallState state)
    {
        switch (state)
        {
            case CallState.Ringing:
                if (_statusLabel is not null) _statusLabel.Text = "Appel entrant… | مكالمة واردة…";
                if (_answerButton is not null) _answerButton.Visibility = ViewStates.Visible;
                if (_rejectButton is not null) _rejectButton.Text = "Refuser | رفض";
                if (_timerLabel is not null) _timerLabel.Visibility = ViewStates.Invisible;
                break;

            case CallState.Dialing:
            case CallState.Connecting:
                if (_statusLabel is not null) _statusLabel.Text = "Appel en cours… | جارٍ الاتصال…";
                if (_answerButton is not null) _answerButton.Visibility = ViewStates.Gone;
                if (_rejectButton is not null) _rejectButton.Text = "Raccrocher | إنهاء";
                break;

            case CallState.Active:
                _connectedAt ??= DateTime.Now;
                if (_statusLabel is not null) _statusLabel.Text = "Communication active | مكالمة جارية";
                if (_answerButton is not null) _answerButton.Visibility = ViewStates.Gone;
                if (_rejectButton is not null) _rejectButton.Text = "Raccrocher | إنهاء";
                if (_timerLabel is not null) _timerLabel.Visibility = ViewStates.Visible;
                break;

            case CallState.Disconnected:
                if (_statusLabel is not null) _statusLabel.Text = "Appel terminé | انتهت المكالمة";
                if (_answerButton is not null) _answerButton.Visibility = ViewStates.Gone;
                _handler.PostDelayed(() => { if (!IsFinishing) Finish(); }, 900);
                break;
        }
    }

    private void StartTimerLoop()
    {
        _tickRunnable = () =>
        {
            if (_connectedAt.HasValue && _timerLabel is not null)
            {
                var elapsed = DateTime.Now - _connectedAt.Value;
                _timerLabel.Text = elapsed.TotalHours >= 1
                    ? elapsed.ToString(@"hh\:mm\:ss")
                    : elapsed.ToString(@"mm\:ss");
            }
            if (!IsFinishing && _tickRunnable is not null)
                _handler.PostDelayed(_tickRunnable, 1000);
        };
        _handler.PostDelayed(_tickRunnable, 1000);
    }

    private Button CreateActionPill(string text, string bgHex, string fgHex, string borderHex)
    {
        var btn = new Button(this)
        {
            Text = text,
            TextSize = 14,
            Typeface = Typeface.DefaultBold
        };
        btn.SetAllCaps(false);
        btn.SetTextColor(Color.ParseColor(fgHex));
        btn.Background = RoundedBg(bgHex, borderHex, 99, 1);
        return btn;
    }

    private GradientDrawable RoundedBg(string fillHex, string strokeHex, int radiusDp, int strokeDp)
    {
        var shape = new GradientDrawable();
        shape.SetShape(ShapeType.Rectangle);
        shape.SetColor(Color.ParseColor(fillHex));
        shape.SetCornerRadius(Dp(radiusDp));
        shape.SetStroke(Dp(strokeDp), Color.ParseColor(strokeHex));
        return shape;
    }

    private LinearLayout.LayoutParams WrapParams(int left, int top, int right, int bottom) =>
        new(ViewGroup.LayoutParams.WrapContent, ViewGroup.LayoutParams.WrapContent)
        {
            LeftMargin = left,
            TopMargin = top,
            RightMargin = right,
            BottomMargin = bottom
        };

    private int Dp(int value) => (int)Math.Round(value * (Resources?.DisplayMetrics?.Density ?? 1f));
}
`,
  },
  {
    path: 'Platforms/Android/AndroidDialerService.cs',
    language: 'csharp',
    category: 'Android',
    description: 'Demande le rôle Default Dialer (RoleManager / TelecomManager) et lance les appels directs.',
    content: `using Android.App;
using Android.App.Roles;
using Android.Content;
using Android.OS;
using Android.Telecom;
using EngineerBurgerSms.Services;
using Uri = Android.Net.Uri;

namespace EngineerBurgerSms.Platforms.Android;

public class AndroidDialerService : IDialerService
{
    public bool IsDefaultDialer()
    {
        var context = Platform.AppContext;
        var tm = (TelecomManager?)context.GetSystemService(Context.TelecomService);
        return tm?.DefaultDialerPackage == context.PackageName;
    }

    public void RequestDefaultDialerRole()
    {
        var activity = Platform.CurrentActivity;
        if (activity is null) return;

        if (Build.VERSION.SdkInt >= BuildVersionCodes.Q)
        {
            var roleManager = (RoleManager?)activity.GetSystemService(Context.RoleService);
            if (roleManager is not null && roleManager.IsRoleAvailable(RoleManager.RoleDialer))
            {
                var intent = roleManager.CreateRequestRoleIntent(RoleManager.RoleDialer);
                activity.StartActivityForResult(intent, 2001);
                return;
            }
        }

        var dialerIntent = new Intent(TelecomManager.ActionChangeDefaultDialer);
        dialerIntent.PutExtra(TelecomManager.ExtraChangeDefaultDialerPackageName, activity.PackageName);
        activity.StartActivityForResult(dialerIntent, 2001);
    }

    public void PlaceCall(string phoneNumber, int subscriptionId)
    {
        var context = Platform.AppContext;
        var uri = Uri.Parse($"tel:{phoneNumber.Replace(" ", "")}");
        var intent = new Intent(Intent.ActionCall, uri);
        intent.AddFlags(ActivityFlags.NewTask);
        context.StartActivity(intent);
    }
}
`,
  },
  {
    path: 'Platforms/Android/SmsFollowUpWorker.cs',
    language: 'csharp',
    category: 'Android',
    description: 'Service en arrière-plan Android WorkManager : ne fait RIEN si AutoSmsEnabled == false.',
    content: `using Android.Content;
using AndroidX.Work;
using EngineerBurgerSms.Models;
using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Platforms.Android;

public class SmsFollowUpWorker : Worker
{
    public SmsFollowUpWorker(Context context, WorkerParameters workerParams)
        : base(context, workerParams)
    {
    }

    public override Result DoWork()
    {
        return RunAsync().GetAwaiter().GetResult();
    }

    private static async Task<Result> RunAsync()
    {
        var db = new DatabaseService();
        await db.InitializeAsync();
        var settings = await db.GetSettingsAsync();

        // SÉCURITÉ CRITIQUE : Si l'interrupteur est OFF, ne rien faire du tout !
        if (!settings.AutoSmsEnabled)
            return Result.InvokeSuccess();

        var simService = new SimManagerService();
        var smsService = new SmsService();
        var activeSim = simService.GetSelectedOrDefaultSim(settings.SelectedSubscriptionId);
        if (activeSim is null)
            return Result.InvokeSuccess();

        var customers = await db.GetCustomersAsync();
        var now = DateTime.Now;

        var targets = customers
            .Where(c => !c.ExcludeFromSms)
            .Where(c => (now - c.LastCallAt).TotalHours >= settings.DelayHours)
            .Where(c => !c.LastSmsAt.HasValue || (now - c.LastSmsAt.Value).TotalDays >= settings.CooldownDays)
            .OrderBy(c => c.LastSmsAt.HasValue)
            .ThenByDescending(c => c.CallCount)
            .Take(Math.Max(1, settings.BatchLimit))
            .ToList();

        foreach (var customer in targets)
        {
            var body = DatabaseService.BuildMessageText(settings, customer.CustomerName);
            var (ok, error) = await smsService.SendSmsViaSimAsync(activeSim.SubscriptionId, customer.PhoneNumber, body);

            await db.AddSmsLogAsync(new SmsLogEntry
            {
                PhoneNumber = customer.PhoneNumber,
                CustomerName = customer.CustomerName,
                MessageText = body,
                SimSlotLabel = activeSim.SlotLabel,
                SimCarrier = activeSim.CarrierName,
                SentAt = DateTime.Now,
                Status = ok ? "Sent" : "Failed",
                ErrorDetail = error
            });
        }

        return Result.InvokeSuccess();
    }
}

public class WorkManagerScheduler : IWorkSchedulerService
{
    private const string UniqueWorkName = "EngineerBurgerSmsFollowUp";

    public void SyncBackgroundWorker(bool autoSmsEnabled)
    {
        var wm = WorkManager.GetInstance(Platform.AppContext);
        if (!autoSmsEnabled)
        {
            wm.CancelUniqueWork(UniqueWorkName);
            return;
        }

        var request = PeriodicWorkRequest.Builder
            .From<SmsFollowUpWorker>(TimeSpan.FromMinutes(30))
            .Build();

        wm.EnqueueUniquePeriodicWork(
            UniqueWorkName,
            ExistingPeriodicWorkPolicy.Update!,
            request);
    }
}
`,
  },
  {
    path: 'Platforms/Android/SimManagerService.cs',
    language: 'csharp',
    category: 'Android',
    description: 'Détection des cartes SIM physiques (SIM 1 / SIM 2) via SubscriptionManager.',
    content: `using Android.Content;
using Android.Telephony;
using EngineerBurgerSms.Models;
using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Platforms.Android;

public class SimManagerService : ISimService
{
    public IReadOnlyList<SimCardInfo> GetActiveSimCards()
    {
        var result = new List<SimCardInfo>();
        var subManager = (SubscriptionManager?)Platform.AppContext.GetSystemService(Context.TelephonySubscriptionService);
        if (subManager is null) return result;

        try
        {
            var list = subManager.ActiveSubscriptionInfoList;
            if (list is null) return result;

            foreach (var info in list.OrderBy(i => i.SimSlotIndex))
            {
                result.Add(new SimCardInfo
                {
                    SubscriptionId = info.SubscriptionId,
                    SlotIndex = info.SimSlotIndex,
                    CarrierName = info.CarrierName?.ToString() ?? info.DisplayName?.ToString() ?? "Opérateur"
                });
            }
        }
        catch (Java.Lang.SecurityException) { }

        return result;
    }

    public SimCardInfo? GetSelectedOrDefaultSim(int preferredSubscriptionId)
    {
        var sims = GetActiveSimCards();
        return sims.FirstOrDefault(s => s.SubscriptionId == preferredSubscriptionId) ?? sims.FirstOrDefault();
    }
}
`,
  },
  {
    path: 'Platforms/Android/SmsService.cs',
    language: 'csharp',
    category: 'Android',
    description: 'Envoi SMS natif ciblant la carte SIM physique sélectionnée via SmsManager.',
    content: `using Android.OS;
using Android.Telephony;
using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Platforms.Android;

public class SmsService : ISmsService
{
    public Task<(bool Success, string Error)> SendSmsViaSimAsync(int subscriptionId, string phoneNumber, string messageText)
    {
        try
        {
            SmsManager? smsManager;
            if (Build.VERSION.SdkInt >= BuildVersionCodes.S)
            {
                var baseMgr = (SmsManager?)Platform.AppContext.GetSystemService(Java.Lang.Class.FromType(typeof(SmsManager)));
                smsManager = baseMgr?.CreateForSubscriptionId(subscriptionId);
            }
            else
            {
#pragma warning disable CS0618
                smsManager = SmsManager.GetSmsManagerForSubscriptionId(subscriptionId);
#pragma warning restore CS0618
            }

            if (smsManager is null)
                return Task.FromResult((false, "SmsManager indisponible."));

            var parts = smsManager.DivideMessage(messageText);
            if (parts is not null && parts.Count > 1)
                smsManager.SendMultipartTextMessage(phoneNumber, null, parts, null, null);
            else
                smsManager.SendTextMessage(phoneNumber, null, messageText, null, null);

            return Task.FromResult((true, string.Empty));
        }
        catch (Exception ex)
        {
            return Task.FromResult((false, ex.Message));
        }
    }
}
`,
  },
  {
    path: 'Platforms/Android/CallReceiver.cs',
    language: 'csharp',
    category: 'Android',
    description: 'Enregistrement automatique des appels entrants/sortants dans SQLite.',
    content: `using Android.App;
using Android.Content;
using Android.Provider;
using Android.Telephony;
using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Platforms.Android;

[BroadcastReceiver(Enabled = true, Exported = true)]
[IntentFilter(new[] { TelephonyManager.ActionPhoneStateChanged })]
public class CallReceiver : BroadcastReceiver
{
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
                var type = (CallType)cursor.GetInt(1);
                var dir = type == CallType.Outgoing ? "outgoing" : type == CallType.Missed ? "missed" : "incoming";
                var db = IPlatformApplication.Current?.Services.GetService<DatabaseService>();
                if (db is not null && !string.IsNullOrWhiteSpace(number))
                    _ = db.LogCallAsync(number, dir, "SIM 1", DateTime.Now);
            }
        }
        catch (Java.Lang.SecurityException) { }
    }
}
`,
  },
  {
    path: 'Platforms/Android/PdfReportService.cs',
    language: 'csharp',
    category: 'Android',
    description: 'Générateur de rapport PDF Engineer Burger natif (Android PdfDocument).',
    content: `using Android.Graphics;
using Android.Graphics.Pdf;
using EngineerBurgerSms.Models;
using EngineerBurgerSms.Services;
using Paint = Android.Graphics.Paint;
using Color = Android.Graphics.Color;

namespace EngineerBurgerSms.Platforms.Android;

public class PdfReportService : IPdfExportService
{
    public Task<string> ExportReportPdfAsync(
        IReadOnlyList<CustomerRecord> customers,
        IReadOnlyList<CallEvent> callEvents,
        IReadOnlyList<SmsLogEntry> smsLogs,
        SimCardInfo? activeSim)
    {
        var doc = new PdfDocument();
        var page = doc.StartPage(new PdfDocument.PageInfo.Builder(595, 842, 1).Create());
        var canvas = page.Canvas!;

        canvas.DrawRect(0, 0, 595, 842, new Paint { Color = Color.ParseColor("#F9F6F0") });
        canvas.DrawRect(0, 0, 595, 86, new Paint { Color = Color.ParseColor("#FFB800") });

        var headerPaint = new Paint { Color = Color.ParseColor("#1E1B18"), TextSize = 20, FakeBoldText = true };
        var bodyPaint = new Paint { Color = Color.ParseColor("#1E1B18"), TextSize = 11 };

        canvas.DrawText("Engineer Burger  |  المهندس برغر", 32, 42, headerPaint);
        canvas.DrawText($"Rapport généré le {DateTime.Now:dd/MM/yyyy HH:mm}  ·  SIM : {activeSim?.DisplayLabel ?? "Aucune"}", 32, 66, bodyPaint);

        int y = 120;
        canvas.DrawText($"Total appels : {callEvents.Count}   |   Total SMS envoyés : {smsLogs.Count(l => l.Status == "Sent")}", 32, y, headerPaint);
        y += 34;

        canvas.DrawText("Top Clients :", 32, y, headerPaint);
        y += 22;
        foreach (var c in customers.Where(x => !x.ExcludeFromSms).OrderByDescending(x => x.CallCount).Take(12))
        {
            var name = string.IsNullOrWhiteSpace(c.CustomerName) ? "Sans nom" : c.CustomerName;
            canvas.DrawText($"{c.PhoneNumber}  -  {name}  ({c.CallCount} appels / {c.SmsSentCount} SMS)", 32, y, bodyPaint);
            y += 18;
        }

        doc.FinishPage(page);
        var path = System.IO.Path.Combine(FileSystem.CacheDirectory, $"EngineerBurger_Rapport_{DateTime.Now:yyyyMMdd_HHmm}.pdf");
        using (var fs = new FileStream(path, FileMode.Create, FileAccess.Write))
            doc.WriteTo(fs);
        doc.Close();
        return Task.FromResult(path);
    }
}
`,
  },
  {
    path: 'Views/OnboardingPage.xaml',
    language: 'xml',
    category: 'Vues XAML',
    description: 'Écran de bienvenue épuré (mascotte + salutation bilingue + bouton unique).',
    content: `<?xml version="1.0" encoding="utf-8" ?>
<ContentPage xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
             xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml"
             x:Class="EngineerBurgerSms.Views.OnboardingPage"
             BackgroundColor="#F9F6F0"
             NavigationPage.HasNavigationBar="False">
    <Grid Padding="28" RowDefinitions="*,Auto" VerticalOptions="Fill">
        <VerticalStackLayout VerticalOptions="Center" Spacing="14">
            <Image Source="logo_engineer_burger.png" HeightRequest="200" Aspect="AspectFit" HorizontalOptions="Center" />
            <Label Text="Bienvenue chez Engineer Burger" FontSize="24" FontAttributes="Bold" TextColor="#1E1B18" HorizontalTextAlignment="Center" />
            <Label Text="مرحباً بكم في المهندس برغر" FontSize="22" FontAttributes="Bold" TextColor="#8C5E00" HorizontalTextAlignment="Center" />
        </VerticalStackLayout>

        <Button Grid.Row="1"
                Text="Accéder à l'application | الدخول إلى التطبيق"
                Style="{StaticResource PrimaryButton}"
                Margin="0,0,0,24"
                Clicked="OnEnterAppClicked" />
    </Grid>
</ContentPage>
`,
  },
  {
    path: 'Views/OnboardingPage.xaml.cs',
    language: 'csharp',
    category: 'Vues XAML',
    description: 'Déclenche séquentiellement : permissions runtime → Default Dialer → épinglage widget Horloge.',
    content: `using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Views;

public partial class OnboardingPage : ContentPage
{
    private readonly IDialerService _dialer;
    private readonly IWidgetPinService _widgetPin;
    private readonly LocalizationService _localization;

    public OnboardingPage(IDialerService dialer, IWidgetPinService widgetPin, LocalizationService localization)
    {
        InitializeComponent();
        _dialer = dialer;
        _widgetPin = widgetPin;
        _localization = localization;
    }

    private async void OnEnterAppClicked(object sender, EventArgs e)
    {
#if ANDROID
        // 1. Permissions runtime (READ_CALL_LOG, READ_PHONE_STATE, SEND_SMS, CALL_PHONE)
        var activity = Platform.CurrentActivity;
        if (activity is not null)
        {
            AndroidX.Core.App.ActivityCompat.RequestPermissions(activity, new[]
            {
                Android.Manifest.Permission.ReadCallLog,
                Android.Manifest.Permission.ReadPhoneState,
                Android.Manifest.Permission.SendSms,
                Android.Manifest.Permission.CallPhone
            }, 1001);
        }
        await Task.Delay(700);

        // 2. Fenêtre système Téléphone par défaut (avec l'icône Burger-Phone)
        _dialer.RequestDefaultDialerRole();
        await Task.Delay(600);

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
`,
  },
  {
    path: 'Views/DialpadPage.xaml',
    language: 'xml',
    category: 'Vues XAML',
    description: 'Clavier téléphonique natif ouvert depuis le bouton flottant (FAB).',
    content: `<?xml version="1.0" encoding="utf-8" ?>
<ContentPage xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
             xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml"
             x:Class="EngineerBurgerSms.Views.DialpadPage"
             Title="Clavier">
    <VerticalStackLayout Padding="20" Spacing="16" VerticalOptions="End">
        <Label x:Name="NumberLabel" Text="" FontSize="28" FontAttributes="Bold" HorizontalTextAlignment="Center" />
        <Grid ColumnDefinitions="*,*,*" RowDefinitions="Auto,Auto,Auto,Auto" ColumnSpacing="12" RowSpacing="12">
            <Button Grid.Row="0" Grid.Column="0" Text="1" Clicked="OnDigitClicked" />
            <Button Grid.Row="0" Grid.Column="1" Text="2" Clicked="OnDigitClicked" />
            <Button Grid.Row="0" Grid.Column="2" Text="3" Clicked="OnDigitClicked" />
            <Button Grid.Row="1" Grid.Column="0" Text="4" Clicked="OnDigitClicked" />
            <Button Grid.Row="1" Grid.Column="1" Text="5" Clicked="OnDigitClicked" />
            <Button Grid.Row="1" Grid.Column="2" Text="6" Clicked="OnDigitClicked" />
            <Button Grid.Row="2" Grid.Column="0" Text="7" Clicked="OnDigitClicked" />
            <Button Grid.Row="2" Grid.Column="1" Text="8" Clicked="OnDigitClicked" />
            <Button Grid.Row="2" Grid.Column="2" Text="9" Clicked="OnDigitClicked" />
            <Button Grid.Row="3" Grid.Column="0" Text="*" Clicked="OnDigitClicked" />
            <Button Grid.Row="3" Grid.Column="1" Text="0" Clicked="OnDigitClicked" />
            <Button Grid.Row="3" Grid.Column="2" Text="#" Clicked="OnDigitClicked" />
        </Grid>
        <Button Text="Appeler" BackgroundColor="#16A34A" TextColor="White" HeightRequest="52" CornerRadius="26" Clicked="OnCallClicked" />
    </VerticalStackLayout>
</ContentPage>
`,
  },
  {
    path: 'Views/DialpadPage.xaml.cs',
    language: 'csharp',
    category: 'Vues XAML',
    description: 'Code-behind du clavier téléphonique enregistrant l’appel sortant dans SQLite.',
    content: `using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Views;

public partial class DialpadPage : ContentPage
{
    private readonly IDialerService _dialer;
    private readonly DatabaseService _db;
    private string _digits = string.Empty;

    public DialpadPage(IDialerService dialer, DatabaseService db)
    {
        InitializeComponent();
        _dialer = dialer;
        _db = db;
    }

    private void OnDigitClicked(object sender, EventArgs e)
    {
        if (sender is Button b)
        {
            _digits += b.Text;
            NumberLabel.Text = _digits;
        }
    }

    private async void OnCallClicked(object sender, EventArgs e)
    {
        if (string.IsNullOrWhiteSpace(_digits)) return;
        await _db.LogCallAsync(_digits, "outgoing", "SIM 1", DateTime.Now);
        _dialer.PlaceCall(_digits, -1);
    }
}
`,
  },
  {
    path: 'Views/CallsPage.xaml',
    language: 'xml',
    category: 'Vues XAML',
    description: 'Onglet Appels épuré avec compteur animé du jour et icône officielle Burger-Phone.',
    content: `<?xml version="1.0" encoding="utf-8" ?>
<ContentPage xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
             xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml"
             x:Class="EngineerBurgerSms.Views.CallsPage">
    <Grid RowDefinitions="Auto,Auto,Auto,*">
        <HorizontalStackLayout Padding="14,12" Spacing="10">
            <Image Source="logo_engineer_burger.png" HeightRequest="44" WidthRequest="44" />
            <VerticalStackLayout VerticalOptions="Center">
                <Label Text="Engineer Burger | المهندس برغر" FontAttributes="Bold" FontSize="15" />
                <Label Text="Bienvenue chez Engineer Burger | مرحباً بكم في المهندس برغر" FontSize="11" TextColor="#8C5E00" />
            </VerticalStackLayout>
        </HorizontalStackLayout>

        <!-- Compteur animé : Appels aujourd'hui -->
        <Border Grid.Row="1" Margin="14,0,14,10" Stroke="#FFB800" StrokeThickness="2" StrokeShape="RoundRectangle 18" BackgroundColor="#FFFFFF" Padding="16">
            <Grid ColumnDefinitions="*,Auto">
                <VerticalStackLayout>
                    <Label Text="Appels aujourd'hui | مكالمات اليوم" FontSize="12" FontAttributes="Bold" TextColor="#8C5E00" />
                    <Label x:Name="TodayCountLabel" Text="0" FontSize="34" FontAttributes="Bold" TextColor="#1E1B18" />
                </VerticalStackLayout>
                <Image Grid.Column="1" Source="ic_burger_phone.png" HeightRequest="50" WidthRequest="50" VerticalOptions="Center" />
            </Grid>
        </Border>

        <Entry Grid.Row="2" x:Name="SearchEntry" Margin="14,0,14,10" Placeholder="Rechercher un contact ou numéro" BackgroundColor="#FFFFFF" />

        <CollectionView Grid.Row="3" x:Name="CallsView" EmptyView="Aucun appel pour le moment | لا توجد مكالمات حالياً">
            <CollectionView.ItemTemplate>
                <DataTemplate>
                    <Border Style="{StaticResource CardBorder}" Margin="14,0,14,8">
                        <Grid ColumnDefinitions="*,Auto">
                            <VerticalStackLayout>
                                <Label Text="{Binding PhoneNumber}" FontAttributes="Bold" FontSize="15" />
                                <Label Text="{Binding CustomerName}" FontSize="12" TextColor="#8C5E00" />
                                <Label Text="{Binding CallCount, StringFormat='{0} appels'}" FontSize="11" TextColor="#6A6156" />
                            </VerticalStackLayout>
                            <ImageButton Grid.Column="1" Source="ic_burger_phone.png" BackgroundColor="#FFF6DC" Padding="4" WidthRequest="46" HeightRequest="46" CornerRadius="14" Clicked="OnQuickCallClicked" />
                        </Grid>
                    </Border>
                </DataTemplate>
            </CollectionView.ItemTemplate>
        </CollectionView>
    </Grid>
</ContentPage>
`,
  },
  {
    path: 'Views/CallsPage.xaml.cs',
    language: 'csharp',
    category: 'Vues XAML',
    description: 'Chargement des appels SQLite réels et appel direct.',
    content: `using EngineerBurgerSms.Models;
using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Views;

public partial class CallsPage : ContentPage
{
    private readonly DatabaseService _db;
    private readonly IDialerService _dialer;

    public CallsPage(DatabaseService db, IDialerService dialer)
    {
        InitializeComponent();
        _db = db;
        _dialer = dialer;
    }

    protected override async void OnAppearing()
    {
        base.OnAppearing();
        CallsView.ItemsSource = await _db.GetCustomersAsync();
    }

    private void OnQuickCallClicked(object sender, EventArgs e)
    {
        if (sender is BindableObject bo && bo.BindingContext is CustomerRecord c)
            _dialer.PlaceCall(c.PhoneNumber, -1);
    }
}
`,
  },
  {
    path: 'Platforms/Android/AndroidPermissionSettingsService.cs',
    language: 'csharp',
    category: 'Android',
    description: 'Vérifie réellement chaque permission auprès d’Android et redirige directement vers les Paramètres système (aucune simulation).',
    content: `using Android;
using Android.App.Roles;
using Android.Content;
using Android.Content.PM;
using Android.OS;
using Android.Provider;
using Android.Telecom;
using AndroidX.Core.App;
using AndroidX.Core.Content;
using EngineerBurgerSms.Services;
using Uri = Android.Net.Uri;

namespace EngineerBurgerSms.Platforms.Android;

public class AndroidPermissionSettingsService : IPermissionSettingsService
{
    public IReadOnlyList<PermissionItemStatus> GetAllPermissionStatuses()
    {
        var context = Platform.AppContext;
        return new List<PermissionItemStatus>
        {
            new()
            {
                Key = "defaultDialer",
                LabelFr = "Téléphone par défaut",
                LabelAr = "تطبيق الهاتف الافتراضي",
                DescriptionFr = "Reçoit et affiche les appels directement dans l'application.",
                IsGranted = IsDefaultDialer(context)
            },
            new()
            {
                Key = "readCallLog",
                LabelFr = "Journal des appels",
                LabelAr = "سجل المكالمات",
                DescriptionFr = "Enregistre automatiquement les numéros des appels clients.",
                IsGranted = IsRuntimeGranted(context, Manifest.Permission.ReadCallLog)
            },
            new()
            {
                Key = "readPhoneState",
                LabelFr = "État du téléphone et SIM",
                LabelAr = "حالة الهاتف وشرائح SIM",
                DescriptionFr = "Détecte les cartes SIM actives et les appels entrants.",
                IsGranted = IsRuntimeGranted(context, Manifest.Permission.ReadPhoneState)
            },
            new()
            {
                Key = "callPhone",
                LabelFr = "Passer des appels",
                LabelAr = "إجراء المكالمات",
                DescriptionFr = "Permet de rappeler un client depuis le clavier.",
                IsGranted = IsRuntimeGranted(context, Manifest.Permission.CallPhone)
            },
            new()
            {
                Key = "answerPhoneCalls",
                LabelFr = "Répondre aux appels",
                LabelAr = "الرد على المكالمات",
                DescriptionFr = "Permet de décrocher ou refuser depuis Engineer Burger.",
                IsGranted = Build.VERSION.SdkInt < BuildVersionCodes.O ||
                            IsRuntimeGranted(context, Manifest.Permission.AnswerPhoneCalls)
            },
            new()
            {
                Key = "sendSms",
                LabelFr = "Envoi de SMS",
                LabelAr = "إرسال رسائل SMS",
                DescriptionFr = "Permet l'envoi de SMS de remerciement via votre SIM.",
                IsGranted = IsRuntimeGranted(context, Manifest.Permission.SendSms)
            },
            new()
            {
                Key = "postNotifications",
                LabelFr = "Notifications et écran d'appel",
                LabelAr = "الإشعارات وشاشة المكالمات",
                DescriptionFr = "Affiche l'appel entrant même écran verrouillé.",
                IsGranted = AreNotificationsAllowed(context)
            },
        };
    }

    public void OpenSettingsForPermission(string key)
    {
        var context = Platform.AppContext;
        switch (key)
        {
            case "defaultDialer":
                OpenDefaultDialerSettings(context);
                break;
            case "postNotifications":
                OpenNotificationSettings(context);
                break;
            default:
                OpenAppPermissionSettings();
                break;
        }
    }

    public void OpenAppPermissionSettings()
    {
        var context = Platform.AppContext;
        var intent = new Intent(Settings.ActionApplicationDetailsSettings);
        intent.SetData(Uri.Parse($"package:{context.PackageName}"));
        intent.AddFlags(ActivityFlags.NewTask);
        context.StartActivity(intent);
    }

    private static bool IsDefaultDialer(Context context)
    {
        var tm = (TelecomManager?)context.GetSystemService(Context.TelecomService);
        return tm?.DefaultDialerPackage == context.PackageName;
    }

    private static bool IsRuntimeGranted(Context context, string permission) =>
        ContextCompat.CheckSelfPermission(context, permission) == Permission.Granted;

    private static bool AreNotificationsAllowed(Context context)
    {
        var enabled = NotificationManagerCompat.From(context).AreNotificationsEnabled();
        if (!enabled) return false;

        if (Build.VERSION.SdkInt >= BuildVersionCodes.Tiramisu)
            return IsRuntimeGranted(context, Manifest.Permission.PostNotifications);

        return true;
    }

    private void OpenDefaultDialerSettings(Context context)
    {
        try
        {
            var activity = Platform.CurrentActivity;
            if (activity is not null && Build.VERSION.SdkInt >= BuildVersionCodes.Q)
            {
                var roleManager = (RoleManager?)activity.GetSystemService(Context.RoleService);
                if (roleManager is not null && roleManager.IsRoleAvailable(RoleManager.RoleDialer) && !roleManager.IsRoleHeld(RoleManager.RoleDialer))
                {
                    var roleIntent = roleManager.CreateRequestRoleIntent(RoleManager.RoleDialer);
                    activity.StartActivityForResult(roleIntent, 2002);
                    return;
                }
            }

            var defaultAppsIntent = new Intent(Settings.ActionManageDefaultAppsSettings);
            defaultAppsIntent.AddFlags(ActivityFlags.NewTask);
            context.StartActivity(defaultAppsIntent);
        }
        catch
        {
            OpenAppPermissionSettings();
        }
    }

    private void OpenNotificationSettings(Context context)
    {
        try
        {
            if (Build.VERSION.SdkInt >= BuildVersionCodes.O)
            {
                var intent = new Intent(Settings.ActionAppNotificationSettings);
                intent.PutExtra(Settings.ExtraAppPackage, context.PackageName);
                intent.AddFlags(ActivityFlags.NewTask);
                context.StartActivity(intent);
                return;
            }
        }
        catch { }
        OpenAppPermissionSettings();
    }
}
`,
  },
  {
    path: 'Views/SettingsPage.xaml',
    language: 'xml',
    category: 'Vues XAML',
    description: 'Paramètres avec mini-onglet dépliable des autorisations (fermé par défaut, rouge tant que tout n’est pas autorisé, vert ensuite).',
    content: `<?xml version="1.0" encoding="utf-8" ?>
<ContentPage xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
             xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml"
             x:Class="EngineerBurgerSms.Views.SettingsPage">
    <ScrollView>
        <VerticalStackLayout Padding="14" Spacing="14">

            <!-- Mini-onglet dépliable des autorisations (fermé par défaut, rouge jusqu'à 7/7) -->
            <Border x:Name="PermissionsHeaderBorder"
                    BackgroundColor="#FEF2F2"
                    Stroke="#DC2626"
                    StrokeThickness="2"
                    StrokeShape="RoundRectangle 16"
                    Padding="0">
                <VerticalStackLayout Spacing="0">
                    <Grid Padding="14" ColumnDefinitions="*,Auto" ColumnSpacing="10">
                        <Grid.GestureRecognizers>
                            <TapGestureRecognizer Tapped="OnTogglePermissionsPanel" />
                        </Grid.GestureRecognizers>
                        <VerticalStackLayout Spacing="2">
                            <HorizontalStackLayout Spacing="8">
                                <Label x:Name="PermissionsTitleLabel"
                                       Text="Autorisations du téléphone"
                                       FontAttributes="Bold"
                                       FontSize="15"
                                       TextColor="#991B1B" />
                                <Border x:Name="PermissionsCountBadge"
                                        BackgroundColor="#DC2626"
                                        StrokeThickness="0"
                                        StrokeShape="RoundRectangle 6"
                                        Padding="7,2">
                                    <Label x:Name="PermissionsCountLabel"
                                           Text="0/7"
                                           FontSize="11"
                                           FontAttributes="Bold"
                                           TextColor="White" />
                                </Border>
                            </HorizontalStackLayout>
                            <Label x:Name="PermissionsHintLabel"
                                   Text="Touchez pour ouvrir et autoriser dans les paramètres du téléphone."
                                   FontSize="12"
                                   TextColor="#B91C1C" />
                        </VerticalStackLayout>
                        <Label Grid.Column="1"
                               x:Name="PermissionsChevronLabel"
                               Text="▼"
                               FontSize="14"
                               TextColor="#DC2626"
                               VerticalOptions="Center" />
                    </Grid>

                    <!-- Fermé par défaut (IsVisible="False") -->
                    <VerticalStackLayout x:Name="PermissionsListPanel"
                                         IsVisible="False"
                                         BackgroundColor="#FFFFFF"
                                         Padding="12"
                                         Spacing="8">
                        <VerticalStackLayout x:Name="PermissionsRowsContainer" Spacing="8" />
                        <Button x:Name="OpenAllSettingsButton"
                                Text="Ouvrir les paramètres de l'application"
                                BackgroundColor="#DC2626"
                                TextColor="White"
                                FontAttributes="Bold"
                                FontSize="12"
                                CornerRadius="10"
                                HeightRequest="40"
                                Clicked="OnOpenAllSettingsClicked" />
                    </VerticalStackLayout>
                </VerticalStackLayout>
            </Border>

            <Border Style="{StaticResource CardBorder}">
                <Grid ColumnDefinitions="*,Auto">
                    <Label Text="Envoi automatique de SMS | إرسال الرسائل التلقائي" FontAttributes="Bold" VerticalOptions="Center" />
                    <Switch Grid.Column="1" x:Name="AutoSmsSwitch" IsToggled="False" OnColor="#FFB800" />
                </Grid>
            </Border>

            <Border Style="{StaticResource CardBorder}">
                <VerticalStackLayout Spacing="8">
                    <Label Text="Carte SIM d'envoi" FontAttributes="Bold" />
                    <Picker x:Name="SimPicker" />
                    <Label Text="Modèle SMS (tag {nom} optionnel)" FontAttributes="Bold" />
                    <Editor x:Name="TemplateEditor" AutoSize="TextChanges" />
                    <Grid ColumnDefinitions="*,Auto">
                        <Label Text="Ajouter le nom à la fin (si disponible)" VerticalOptions="Center" />
                        <Switch Grid.Column="1" x:Name="AppendNameSwitch" OnColor="#FFB800" />
                    </Grid>
                </VerticalStackLayout>
            </Border>

            <Border Style="{StaticResource CardBorder}">
                <VerticalStackLayout Spacing="8">
                    <Label Text="Délai après appel (heures)" />
                    <Entry x:Name="DelayEntry" Keyboard="Numeric" />
                    <Label Text="Limite par cycle (ex. 10, 20, 50)" />
                    <Entry x:Name="BatchEntry" Keyboard="Numeric" />
                    <Label Text="Anti-spam (jours)" />
                    <Entry x:Name="CooldownDaysEntry" Keyboard="Numeric" />
                </VerticalStackLayout>
            </Border>

            <Button Text="Enregistrer les paramètres" Style="{StaticResource PrimaryButton}" Clicked="OnSaveClicked" />
        </VerticalStackLayout>
    </ScrollView>
</ContentPage>
`,
  },
  {
    path: 'Views/SettingsPage.xaml.cs',
    language: 'csharp',
    category: 'Vues XAML',
    description: 'Actualise réellement les autorisations Android au retour des Paramètres système (aucune fausse validation).',
    content: `using EngineerBurgerSms.Models;
using EngineerBurgerSms.Services;
using Microsoft.Maui.Controls.Shapes;

namespace EngineerBurgerSms.Views;

public partial class SettingsPage : ContentPage
{
    private readonly DatabaseService _db;
    private readonly ISimService _simService;
    private readonly IWorkSchedulerService _scheduler;
    private readonly IPermissionSettingsService _permissionSettings;
    private AppSettings _settings = new();
    private List<SimCardInfo> _sims = new();
    private bool _permissionsOpen = false; // Fermé par défaut

    public SettingsPage(
        DatabaseService db,
        ISimService simService,
        IWorkSchedulerService scheduler,
        IPermissionSettingsService permissionSettings)
    {
        InitializeComponent();
        _db = db;
        _simService = simService;
        _scheduler = scheduler;
        _permissionSettings = permissionSettings;
    }

    protected override async void OnAppearing()
    {
        base.OnAppearing();
#if ANDROID
        MainActivity.Resumed += OnAndroidResumed;
#endif
        RefreshPermissionsUi();

        _settings = await _db.GetSettingsAsync();
        _sims = _simService.GetActiveSimCards().ToList();
        SimPicker.ItemsSource = _sims.Select(s => s.DisplayLabel).ToList();

        AutoSmsSwitch.IsToggled = _settings.AutoSmsEnabled; // FALSE par défaut
        TemplateEditor.Text = _settings.MessageTemplate;
        AppendNameSwitch.IsToggled = _settings.AppendNameEnabled;
        DelayEntry.Text = _settings.DelayHours.ToString();
        BatchEntry.Text = _settings.BatchLimit.ToString();
        CooldownDaysEntry.Text = _settings.CooldownDays.ToString();
    }

    protected override void OnDisappearing()
    {
#if ANDROID
        MainActivity.Resumed -= OnAndroidResumed;
#endif
        base.OnDisappearing();
    }

    private void OnAndroidResumed(object? sender, EventArgs e)
    {
        MainThread.BeginInvokeOnMainThread(RefreshPermissionsUi);
    }

    private void OnTogglePermissionsPanel(object? sender, TappedEventArgs e)
    {
        _permissionsOpen = !_permissionsOpen;
        PermissionsListPanel.IsVisible = _permissionsOpen;
        PermissionsChevronLabel.Text = _permissionsOpen ? "▲" : "▼";
        if (_permissionsOpen)
            RefreshPermissionsUi();
    }

    private void OnOpenAllSettingsClicked(object? sender, EventArgs e)
    {
        _permissionSettings.OpenAppPermissionSettings();
    }

    private void RefreshPermissionsUi()
    {
        var items = _permissionSettings.GetAllPermissionStatuses();
        var grantedCount = items.Count(i => i.IsGranted);
        var allOk = grantedCount == items.Count && items.Count > 0;

        PermissionsCountLabel.Text = $"{grantedCount}/{items.Count}";

        var greenBg = Color.FromArgb("#F0FDF4");
        var greenBorder = Color.FromArgb("#16A34A");
        var greenText = Color.FromArgb("#14532D");
        var redBg = Color.FromArgb("#FEF2F2");
        var redBorder = Color.FromArgb("#DC2626");
        var redText = Color.FromArgb("#991B1B");

        PermissionsHeaderBorder.BackgroundColor = allOk ? greenBg : redBg;
        PermissionsHeaderBorder.Stroke = allOk ? greenBorder : redBorder;
        PermissionsTitleLabel.TextColor = allOk ? greenText : redText;
        PermissionsCountBadge.BackgroundColor = allOk ? greenBorder : redBorder;
        PermissionsHintLabel.TextColor = allOk ? Color.FromArgb("#166534") : Color.FromArgb("#B91C1C");
        PermissionsHintLabel.Text = allOk
            ? "Toutes les autorisations sont activées sur votre téléphone."
            : "Certaines autorisations manquent. Touchez pour ouvrir et autoriser dans les paramètres.";
        PermissionsChevronLabel.TextColor = allOk ? greenBorder : redBorder;
        OpenAllSettingsButton.IsVisible = !allOk;

        PermissionsRowsContainer.Children.Clear();
        foreach (var item in items)
        {
            var rowBorder = new Border
            {
                BackgroundColor = item.IsGranted ? greenBg : redBg,
                Stroke = item.IsGranted ? Color.FromArgb("#BBF7D0") : Color.FromArgb("#FECACA"),
                StrokeThickness = 1,
                StrokeShape = new RoundRectangle { CornerRadius = 12 },
                Padding = new Thickness(12, 10)
            };

            var grid = new Grid
            {
                ColumnDefinitions = new ColumnDefinitionCollection
                {
                    new ColumnDefinition(GridLength.Star),
                    new ColumnDefinition(GridLength.Auto)
                },
                ColumnSpacing = 10
            };

            var textStack = new VerticalStackLayout { Spacing = 2, VerticalOptions = LayoutOptions.Center };
            textStack.Children.Add(new Label
            {
                Text = $"{item.LabelFr} | {item.LabelAr}",
                FontAttributes = FontAttributes.Bold,
                FontSize = 13,
                TextColor = Color.FromArgb("#1E1B18")
            });
            textStack.Children.Add(new Label
            {
                Text = item.DescriptionFr,
                FontSize = 11,
                TextColor = Color.FromArgb("#6A6156")
            });

            View statusView;
            if (item.IsGranted)
            {
                statusView = new Border
                {
                    BackgroundColor = greenBorder,
                    StrokeThickness = 0,
                    StrokeShape = new RoundRectangle { CornerRadius = 8 },
                    Padding = new Thickness(10, 6),
                    VerticalOptions = LayoutOptions.Center,
                    Content = new Label
                    {
                        Text = "Autorisée ✓",
                        FontSize = 11,
                        FontAttributes = FontAttributes.Bold,
                        TextColor = Colors.White
                    }
                };
            }
            else
            {
                var btn = new Button
                {
                    Text = "Autoriser →",
                    BackgroundColor = redBorder,
                    TextColor = Colors.White,
                    FontSize = 11,
                    FontAttributes = FontAttributes.Bold,
                    CornerRadius = 8,
                    HeightRequest = 34,
                    Padding = new Thickness(12, 0),
                    VerticalOptions = LayoutOptions.Center
                };
                var key = item.Key;
                btn.Clicked += (_, _) => _permissionSettings.OpenSettingsForPermission(key);
                statusView = btn;
            }

            grid.Add(textStack, 0, 0);
            grid.Add(statusView, 1, 0);
            rowBorder.Content = grid;
            PermissionsRowsContainer.Children.Add(rowBorder);
        }
    }

    private async void OnSaveClicked(object sender, EventArgs e)
    {
        _settings.AutoSmsEnabled = AutoSmsSwitch.IsToggled;
        _settings.MessageTemplate = TemplateEditor.Text ?? string.Empty;
        _settings.AppendNameEnabled = AppendNameSwitch.IsToggled;

        if (int.TryParse(DelayEntry.Text, out var d)) _settings.DelayHours = Math.Max(0, d);
        if (int.TryParse(BatchEntry.Text, out var b)) _settings.BatchLimit = Math.Max(1, b);
        if (int.TryParse(CooldownDaysEntry.Text, out var c)) _settings.CooldownDays = Math.Max(0, c);
        if (SimPicker.SelectedIndex >= 0 && SimPicker.SelectedIndex < _sims.Count)
            _settings.SelectedSubscriptionId = _sims[SimPicker.SelectedIndex].SubscriptionId;

        await _db.SaveSettingsAsync(_settings);
        _scheduler.SyncBackgroundWorker(_settings.AutoSmsEnabled);
        await DisplayAlert("Engineer Burger", "Paramètres enregistrés.", "OK");
    }
}
`,
  },
  {
    path: 'README_VISUAL_STUDIO.md',
    language: 'markdown',
    category: 'Projet',
    description: 'Guide étape par étape en français pour configurer et compiler dans Visual Studio 2022.',
    content: `# Engineer Burger — Guide Visual Studio 2022 (.NET MAUI)

## 1. Prérequis
- Visual Studio 2022 (17.8+) avec la charge de travail **.NET Multi-platform App UI development (MAUI)**.
- Un smartphone **Android 7.0+ (API 24+)** Dual-SIM avec Débogage USB activé.

## 2. Ouverture du projet
1. Extrayez l'archive **EngineerBurgerSms_NET_MAUI.zip**.
2. Vérifiez la présence des deux images officielles :
   - \`Resources/Images/logo_engineer_burger.png\` (mascotte pour l'écran de bienvenue, l'en-tête, le PDF et le widget Horloge)
   - \`Resources/AppIcon/appicon.png\` et \`Resources/Images/ic_burger_phone.png\` (icône Burger-Phone pour l'application, la boîte de dialogue Téléphone par défaut et les boutons d'appel)
3. Ouvrez \`EngineerBurgerSms.csproj\` dans Visual Studio 2022.
4. Attendez la restauration automatique des packages NuGet (\`sqlite-net-pcl\`, \`Xamarin.AndroidX.Work.Runtime\`).

## 3. Lancement sur un appareil réel
1. Sélectionnez la cible **net8.0-android** et votre smartphone Android.
2. Appuyez sur **F5** pour compiler et déployer.
3. Au premier lancement, l'écran d'accueil épuré affiche la mascotte et un bouton unique **Accéder à l'application** qui déclenche séquentiellement :
   - Les autorisations d'appels, SIM et SMS.
   - La définition de **Engineer Burger** comme **application Téléphone par défaut** (avec l'icône Burger-Phone).
   - La proposition optionnelle d'épinglage du **widget Horloge Engineer Burger** sur l'écran d'accueil.
4. Une fois définie comme **application Téléphone par défaut**, tout appel entrant ou sortant s'ouvre **directement dans Engineer Burger** (\`IncomingCallActivity.cs\` piloté par \`InCallServiceImpl.cs\`), y compris sur l'écran verrouillé (boutons **Répondre**, **Refuser / Raccrocher**, **Muet** et **Haut-parleur**).
5. Dans **Paramètres**, le mini-onglet **Autorisations du téléphone** (fermé par défaut) reste **rouge** tant que les 7 autorisations réelles Android ne sont pas activées. Chaque bouton **Autoriser** redirige directement vers les vrais paramètres système Android (\`ActionApplicationDetailsSettings\`, \`ActionManageDefaultAppsSettings\` ou \`ActionAppNotificationSettings\`) et l'état repasse au **vert** automatiquement dès le retour dans l'application.
6. Le widget Horloge (\`TextClock\`) se synchronise automatiquement sur l'heure et la date locales du téléphone.
7. Dans **Paramètres**, l'interrupteur **Envoi automatique de SMS** est strictement **désactivé (OFF)** par défaut.
`,
  },
];
