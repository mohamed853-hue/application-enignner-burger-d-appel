using EngineerBurgerSms.Models;
using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Views;

public partial class DialpadPage : ContentPage
{
    private readonly IDialerService _dialer;
    private readonly ISimService _simService;
    private readonly DatabaseService _db;
    private List<SimCardInfo> _sims = new();
    private string _digits = string.Empty;

    public DialpadPage(IDialerService dialer, ISimService simService, DatabaseService db)
    {
        InitializeComponent();
        _dialer = dialer;
        _simService = simService;
        _db = db;
    }

    protected override async void OnAppearing()
    {
        base.OnAppearing();
        try
        {
            _sims = _simService.GetActiveSimCards().ToList();
            SimPicker.ItemsSource = _sims.Select(s => s.DisplayLabel).ToList();
            if (_sims.Count > 0 && SimPicker.SelectedIndex < 0)
                SimPicker.SelectedIndex = 0;
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "charger les cartes SIM", ex);
        }
    }

    private void OnDigitClicked(object sender, EventArgs e)
    {
        if (sender is Button b)
        {
            _digits += b.Text;
            NumberLabel.Text = _digits;
        }
    }

    private void OnBackspaceClicked(object sender, EventArgs e)
    {
        if (_digits.Length > 0)
        {
            _digits = _digits[..^1];
            NumberLabel.Text = _digits;
        }
    }

    private async void OnCallClicked(object sender, EventArgs e)
    {
        if (string.IsNullOrWhiteSpace(_digits)) return;
        try
        {
            var sim = (SimPicker.SelectedIndex >= 0 && SimPicker.SelectedIndex < _sims.Count)
                ? _sims[SimPicker.SelectedIndex]
                : null;
            var simLabel = sim?.SlotLabel ?? "SIM 1";
            var subId = sim?.SubscriptionId ?? -1;

            await _db.LogCallAsync(_digits, "outgoing", simLabel, DateTime.Now);
            _dialer.PlaceCall(_digits, subId);
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "passer l'appel", ex);
        }
    }
}
