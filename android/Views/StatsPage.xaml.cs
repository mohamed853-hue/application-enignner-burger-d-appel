using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Views;

public partial class StatsPage : ContentPage
{
    private readonly DatabaseService _db;
    private readonly ISimService _simService;
    private readonly IPdfExportService _pdfService;

    public StatsPage(DatabaseService db, ISimService simService, IPdfExportService pdfService)
    {
        InitializeComponent();
        _db = db;
        _simService = simService;
        _pdfService = pdfService;
    }

    protected override async void OnAppearing()
    {
        base.OnAppearing();
        try
        {
            var customers = await _db.GetCustomersAsync();
            var events = await _db.GetCallEventsAsync();
            var smsLogs = await _db.GetSmsLogsAsync();

            TotalCallsLabel.Text = events.Count.ToString();
            TotalSmsLabel.Text = smsLogs.Count(l => l.Status == "Sent").ToString();
            TotalClientsLabel.Text = customers.Count.ToString();

            var sim1 = smsLogs.Count(l => l.SimSlotLabel == "SIM 1" && l.Status == "Sent");
            var sim2 = smsLogs.Count(l => l.SimSlotLabel == "SIM 2" && l.Status == "Sent");
            SimUsageLabel.Text = $"SIM 1 : {sim1} SMS envoyé(s)   |   SIM 2 : {sim2} SMS envoyé(s)";

            PeakHoursContainer.Children.Clear();
            var peaks = events.GroupBy(e => e.HourOfDay).OrderByDescending(g => g.Count()).Take(6).ToList();
            if (peaks.Count == 0)
            {
                PeakHoursContainer.Children.Add(new Label { Text = "Aucun appel enregistré pour le moment.", FontSize = 12, TextColor = Color.FromArgb("#6A6156") });
            }
            else
            {
                var max = Math.Max(1, peaks.Max(p => p.Count()));
                foreach (var p in peaks)
                {
                    var row = new Grid
                    {
                        ColumnDefinitions = new ColumnDefinitionCollection
                        {
                            new ColumnDefinition(56),
                            new ColumnDefinition(GridLength.Star),
                            new ColumnDefinition(40)
                        },
                        ColumnSpacing = 8
                    };
                    row.Add(new Label { Text = $"{p.Key:00}h", FontSize = 12, FontAttributes = FontAttributes.Bold, VerticalOptions = LayoutOptions.Center }, 0, 0);
                    row.Add(new ProgressBar { Progress = (double)p.Count() / max, ProgressColor = Color.FromArgb("#FFB800"), VerticalOptions = LayoutOptions.Center }, 1, 0);
                    row.Add(new Label { Text = p.Count().ToString(), FontSize = 12, HorizontalTextAlignment = TextAlignment.End, VerticalOptions = LayoutOptions.Center }, 2, 0);
                    PeakHoursContainer.Children.Add(row);
                }
            }

            TopClientsContainer.Children.Clear();
            var top = customers.Where(c => !c.ExcludeFromSms).OrderByDescending(c => c.CallCount).Take(10).ToList();
            if (top.Count == 0)
            {
                TopClientsContainer.Children.Add(new Label { Text = "Aucune donnée client pour le moment.", FontSize = 12, TextColor = Color.FromArgb("#6A6156") });
            }
            else
            {
                foreach (var c in top)
                {
                    var label = string.IsNullOrWhiteSpace(c.CustomerName) ? c.PhoneNumber : $"{c.CustomerName} ({c.PhoneNumber})";
                    TopClientsContainer.Children.Add(new Label
                    {
                        Text = $"{label} — {c.CallCount} appel(s) / {c.SmsSentCount} SMS",
                        FontSize = 12,
                        TextColor = Color.FromArgb("#1E1B18")
                    });
                }
            }
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "charger les statistiques", ex);
        }
    }

    private async void OnExportPdfClicked(object? sender, EventArgs e)
    {
        try
        {
            var customers = await _db.GetCustomersAsync();
            var events = await _db.GetCallEventsAsync();
            var logs = await _db.GetSmsLogsAsync();
            var settings = await _db.GetSettingsAsync();
            var activeSim = _simService.GetSelectedOrDefaultSim(settings.SelectedSubscriptionId);

            var path = await _pdfService.ExportReportPdfAsync(customers, events, logs, activeSim);
            await Share.Default.RequestAsync(new ShareFileRequest
            {
                Title = "Rapport PDF — Engineer Burger",
                File = new ShareFile(path)
            });
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "exporter le rapport PDF", ex);
        }
    }

    private async void OnExportCsvClicked(object? sender, EventArgs e)
    {
        try
        {
            var path = await _db.ExportCsvAsync();
            await Share.Default.RequestAsync(new ShareFileRequest
            {
                Title = "Sauvegarde CSV — Engineer Burger",
                File = new ShareFile(path)
            });
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "exporter la sauvegarde CSV", ex);
        }
    }
}
