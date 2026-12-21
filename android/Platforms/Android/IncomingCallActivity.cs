using Android.App;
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
using Button = Android.Widget.Button;
using Color = Android.Graphics.Color;
using Orientation = Android.Widget.Orientation;
using View = Android.Views.View;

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
                    ? elapsed.ToString(@"hh:mm:ss")
                    : elapsed.ToString(@"mm:ss");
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
