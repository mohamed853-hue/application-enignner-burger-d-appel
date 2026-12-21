using EngineerBurgerSms.Models;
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
        try
        {
            RefreshPermissionsUi();

            _settings = await _db.GetSettingsAsync();
            _sims = _simService.GetActiveSimCards().ToList();
            SimPicker.ItemsSource = _sims.Select(s => s.DisplayLabel).ToList();

            AutoSmsSwitch.IsToggled = _settings.AutoSmsEnabled;
            TemplateEditor.Text = _settings.MessageTemplate;
            AppendNameSwitch.IsToggled = _settings.AppendNameEnabled;
            DelayEntry.Text = _settings.DelayHours.ToString();
            BatchEntry.Text = _settings.BatchLimit.ToString();
            CooldownDaysEntry.Text = _settings.CooldownDays.ToString();
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "charger les paramètres", ex);
        }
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
        MainThread.BeginInvokeOnMainThread(async () =>
        {
            try
            {
                RefreshPermissionsUi();
            }
            catch (Exception ex)
            {
                await UiErrorHandler.ShowAsync(this, "actualiser les autorisations", ex);
            }
        });
    }

    private async void OnTogglePermissionsPanel(object? sender, TappedEventArgs e)
    {
        try
        {
            _permissionsOpen = !_permissionsOpen;
            PermissionsListPanel.IsVisible = _permissionsOpen;
            PermissionsChevronLabel.Text = _permissionsOpen ? "▲" : "▼";
            if (_permissionsOpen)
                RefreshPermissionsUi();
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "afficher les autorisations", ex);
        }
    }

    private async void OnOpenAllSettingsClicked(object? sender, EventArgs e)
    {
        try
        {
            _permissionSettings.OpenAppPermissionSettings();
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "ouvrir les paramètres Android", ex);
        }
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
                btn.Clicked += async (_, _) =>
                {
                    try
                    {
                        _permissionSettings.OpenSettingsForPermission(key);
                    }
                    catch (Exception ex)
                    {
                        await UiErrorHandler.ShowAsync(this, "ouvrir les paramètres d'autorisation", ex);
                    }
                };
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
        try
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
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "enregistrer les paramètres", ex);
        }
    }
}
