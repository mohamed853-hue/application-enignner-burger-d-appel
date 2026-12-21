using EngineerBurgerSms.Models;
using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Views;

public partial class CallsPage : ContentPage
{
    private readonly DatabaseService _db;
    private readonly IDialerService _dialer;
    private readonly ISimService _simService;
    private readonly LocalizationService _localization;
    private List<CustomerRecord> _allCustomers = new();
    private IDispatcherTimer? _glowTimer;
    private bool _glowIsBright;

    public CallsPage(
        DatabaseService db,
        IDialerService dialer,
        ISimService simService,
        LocalizationService localization)
    {
        InitializeComponent();
        _db = db;
        _dialer = dialer;
        _simService = simService;
        _localization = localization;
    }

    protected override async void OnAppearing()
    {
        base.OnAppearing();
        try
        {
            ApplyLocalization();
            await LoadDataAsync();
            StartHeroGlowLoop();
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "charger les appels", ex);
        }
    }

    protected override void OnDisappearing()
    {
        _glowTimer?.Stop();
        _glowTimer = null;
        base.OnDisappearing();
    }

    private async Task LoadDataAsync()
    {
        var settings = await _db.GetSettingsAsync();
        var activeSim = _simService.GetSelectedOrDefaultSim(settings.SelectedSubscriptionId);
        ActiveSimLabel.Text = activeSim?.DisplayLabel ?? "Aucune SIM";

        _allCustomers = await _db.GetCustomersAsync();
        var events = await _db.GetCallEventsAsync();
        var today = DateTime.Today;
        TodayCountLabel.Text = events.Count(e => e.OccurredAt.Date == today).ToString();

        ApplyFilter(SearchEntry.Text);
    }

    private void ApplyFilter(string? query)
    {
        var q = (query ?? string.Empty).Trim().ToLowerInvariant();
        CallsView.ItemsSource = string.IsNullOrEmpty(q)
            ? _allCustomers
            : _allCustomers.Where(c =>
                c.PhoneNumber.ToLowerInvariant().Contains(q) ||
                (c.CustomerName ?? string.Empty).ToLowerInvariant().Contains(q)).ToList();
    }

    private void OnSearchTextChanged(object? sender, TextChangedEventArgs e)
    {
        ApplyFilter(e.NewTextValue);
    }

    private void OnToggleLanguageClicked(object? sender, EventArgs e)
    {
        _localization.ToggleLanguage();
        ApplyLocalization();
    }

    private void ApplyLocalization()
    {
        FlowDirection = _localization.CurrentFlowDirection;
        LangButton.Text = _localization.IsArabic ? "FR" : "AR";
        WelcomeLabel.Text = _localization.IsArabic
            ? "مرحباً بكم في المهندس برغر"
            : "Bienvenue chez Engineer Burger";
        TodayTitleLabel.Text = _localization.IsArabic
            ? "مكالمات اليوم | Appels aujourd'hui"
            : "Appels aujourd'hui | مكالمات اليوم";
        SearchEntry.Placeholder = _localization.IsArabic
            ? "ابحث عن جهة اتصال أو رقم"
            : "Rechercher un contact ou numéro";
    }

    private async void OnQuickCallClicked(object? sender, EventArgs e)
    {
        if (sender is BindableObject bo && bo.BindingContext is CustomerRecord c)
        {
            try
            {
                _dialer.PlaceCall(c.PhoneNumber, -1);
            }
            catch (Exception ex)
            {
                await UiErrorHandler.ShowAsync(this, "passer l'appel", ex);
            }
        }
    }

    private async void OnCustomerRowTapped(object? sender, TappedEventArgs e)
    {
        if (sender is BindableObject bo && bo.BindingContext is CustomerRecord c)
        {
            try
            {
                var page = new CustomerEditPage(_db, c);
                await Navigation.PushModalAsync(new NavigationPage(page));
            }
            catch (Exception ex)
            {
                await UiErrorHandler.ShowAsync(this, "ouvrir la fiche du client", ex);
            }
        }
    }

    private async void OnOpenDialpadClicked(object? sender, EventArgs e)
    {
        try
        {
            var page = new DialpadPage(_dialer, _simService, _db);
            await Navigation.PushModalAsync(new NavigationPage(page));
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "ouvrir le clavier", ex);
        }
    }

    private void StartHeroGlowLoop()
    {
        _glowTimer?.Stop();
        _glowTimer = Dispatcher.CreateTimer();
        _glowTimer.Interval = TimeSpan.FromMilliseconds(1400);
        _glowTimer.Tick += OnGlowTimerTick;
        _glowTimer.Start();
    }

    private void OnGlowTimerTick(object? sender, EventArgs e)
    {
        _glowIsBright = !_glowIsBright;
        HeroGlowBorder.Stroke = Color.FromArgb(_glowIsBright ? "#FFE28A" : "#FFB800");
    }
}
