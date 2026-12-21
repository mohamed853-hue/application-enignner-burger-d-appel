export interface MauiFileEntry {
  path: string;
  language: 'xml' | 'csharp' | 'markdown';
  category: 'Projet' | 'Modèles SQLite' | 'Services' | 'Android' | 'Vues XAML' | 'Ressources';
  description: string;
  content: string;
}

export const mauiCoreFiles: MauiFileEntry[] = [
  {
    path: 'EngineerBurgerSms.csproj',
    language: 'xml',
    category: 'Projet',
    description: '.NET 10 MAUI Android project with SQLite and AndroidX WorkManager.',
    content: `<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFrameworks>net10.0-android36.0</TargetFrameworks>
    <OutputType>Exe</OutputType>
    <RootNamespace>EngineerBurgerSms</RootNamespace>
    <UseMaui>true</UseMaui>
    <SingleProject>true</SingleProject>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>

    <ApplicationTitle>Engineer Burger</ApplicationTitle>
    <ApplicationId>com.engineerburger.callmanager</ApplicationId>
    <ApplicationDisplayVersion>1.0.0</ApplicationDisplayVersion>
    <ApplicationVersion>1</ApplicationVersion>

    <SupportedOSPlatformVersion Condition="$([MSBuild]::GetTargetPlatformIdentifier('$(TargetFramework)')) == 'android'">24.0</SupportedOSPlatformVersion>
  </PropertyGroup>

  <ItemGroup>
    <!-- Icône officielle Burger-Phone (lanceur APK + fenêtre Téléphone par défaut) -->
    <MauiIcon Include="Resources\\AppIcon\\appicon.png" Color="#FFFFFF" />
    <!-- Mascotte Engineer Burger (splash screen, en-tête, PDF, widget Horloge) -->
    <MauiImage Include="Resources\\Images\\logo_engineer_burger.png" />
    <!-- Icône d'appel Burger-Phone (boutons d'appel et FAB clavier) -->
    <MauiImage Include="Resources\\Images\\ic_burger_phone.png" />
    <MauiSplashScreen Include="Resources\\Images\\logo_engineer_burger.png" Color="#F9F6F0" BaseSize="220,220" />
  </ItemGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.Maui.Controls" Version="10.0.130" />
    <PackageReference Include="sqlite-net-pcl" Version="1.9.172" />
    <PackageReference Include="SQLitePCLRaw.bundle_green" Version="2.1.10" />
    <PackageReference Include="Xamarin.AndroidX.Core.Core.Ktx" Version="1.19.1" />
    <PackageReference Include="Xamarin.AndroidX.Work.Runtime" Version="2.12.0" />
  </ItemGroup>

</Project>
`,
  },
  {
    path: 'MauiProgram.cs',
    language: 'csharp',
    category: 'Projet',
    description: 'Injection de dépendances MAUI (SQLite, SIM, SMS, PDF, Default Dialer).',
    content: `using EngineerBurgerSms.Services;
using EngineerBurgerSms.Views;

namespace EngineerBurgerSms;

public static class MauiProgram
{
    public static MauiApp CreateMauiApp()
    {
        SQLitePCL.Batteries_V2.Init();

        var builder = MauiApp.CreateBuilder();
        builder.UseMauiApp<App>();

        builder.Services.AddSingleton<DatabaseService>();
        builder.Services.AddSingleton<LocalizationService>();

#if ANDROID
        builder.Services.AddSingleton<ISimService, EngineerBurgerSms.Platforms.Android.SimManagerService>();
        builder.Services.AddSingleton<ISmsService, EngineerBurgerSms.Platforms.Android.SmsService>();
        builder.Services.AddSingleton<IPdfExportService, EngineerBurgerSms.Platforms.Android.PdfReportService>();
        builder.Services.AddSingleton<IDialerService, EngineerBurgerSms.Platforms.Android.AndroidDialerService>();
        builder.Services.AddSingleton<IWorkSchedulerService, EngineerBurgerSms.Platforms.Android.WorkManagerScheduler>();
        builder.Services.AddSingleton<IWidgetPinService, EngineerBurgerSms.Platforms.Android.WidgetPinService>();
        builder.Services.AddSingleton<IPermissionSettingsService, EngineerBurgerSms.Platforms.Android.AndroidPermissionSettingsService>();
#endif

        builder.Services.AddTransient<OnboardingPage>();
        builder.Services.AddTransient<CallsPage>();
        builder.Services.AddTransient<DialpadPage>();
        builder.Services.AddTransient<CustomerEditPage>();
        builder.Services.AddTransient<StatsPage>();
        builder.Services.AddTransient<SettingsPage>();

        return builder.Build();
    }
}
`,
  },
  {
    path: 'App.xaml',
    language: 'xml',
    category: 'Projet',
    description: 'Dictionnaires de styles chauds (#F9F6F0 / #FFB800 / #1E1B18).',
    content: `<?xml version="1.0" encoding="UTF-8" ?>
<Application xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
             xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml"
             x:Class="EngineerBurgerSms.App">
    <Application.Resources>
        <ResourceDictionary>
            <ResourceDictionary.MergedDictionaries>
                <ResourceDictionary Source="Resources/Styles/Colors.xaml" />
                <ResourceDictionary Source="Resources/Styles/Styles.xaml" />
            </ResourceDictionary.MergedDictionaries>
        </ResourceDictionary>
    </Application.Resources>
</Application>
`,
  },
  {
    path: 'App.xaml.cs',
    language: 'csharp',
    category: 'Projet',
    description: 'Base SQLite vide au premier lancement, Onboarding obligatoire puis AppShell.',
    content: `using EngineerBurgerSms.Services;
using EngineerBurgerSms.Views;

namespace EngineerBurgerSms;

public partial class App : Application
{
    public App(OnboardingPage onboardingPage, LocalizationService localization)
    {
        InitializeComponent();

        var done = Preferences.Default.Get("onboarding_done", false);
        MainPage = done
            ? new AppShell(localization)
            : new NavigationPage(onboardingPage)
            {
                BarBackgroundColor = Color.FromArgb("#F9F6F0"),
                BarTextColor = Color.FromArgb("#1E1B18")
            };
    }
}
`,
  },
  {
    path: 'AppShell.xaml',
    language: 'xml',
    category: 'Projet',
    description: 'Navigation basse standard à 3 onglets : Appels, Statistiques, Paramètres.',
    content: `<?xml version="1.0" encoding="UTF-8" ?>
<Shell xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
       xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml"
       xmlns:views="clr-namespace:EngineerBurgerSms.Views"
       x:Class="EngineerBurgerSms.AppShell"
       Shell.NavBarIsVisible="False"
       Shell.TabBarBackgroundColor="#FFFFFF"
       Shell.TabBarTitleColor="#8C5E00"
       Shell.TabBarUnselectedColor="#8C8275">

    <TabBar>
        <ShellContent x:Name="CallsTab"
                      Title="Appels"
                      Icon="ic_tab_calls"
                      ContentTemplate="{DataTemplate views:CallsPage}" />

        <ShellContent x:Name="StatsTab"
                      Title="Statistiques"
                      Icon="ic_tab_stats"
                      ContentTemplate="{DataTemplate views:StatsPage}" />

        <ShellContent x:Name="SettingsTab"
                      Title="Paramètres"
                      Icon="ic_tab_settings"
                      ContentTemplate="{DataTemplate views:SettingsPage}" />
    </TabBar>
</Shell>
`,
  },
  {
    path: 'AppShell.xaml.cs',
    language: 'csharp',
    category: 'Projet',
    description: 'Code-behind AppShell : bascule RTL/LTR et titres bilingues (FR / AR) des 3 onglets.',
    content: `using EngineerBurgerSms.Services;

namespace EngineerBurgerSms;

public partial class AppShell : Shell
{
    private readonly LocalizationService _localization;

    public AppShell(LocalizationService localization)
    {
        InitializeComponent();
        _localization = localization;
        _localization.LanguageChanged += OnLanguageChanged;
        ApplyLocalization();
    }

    private void OnLanguageChanged(object? sender, EventArgs e)
    {
        MainThread.BeginInvokeOnMainThread(ApplyLocalization);
    }

    private void ApplyLocalization()
    {
        FlowDirection = _localization.CurrentFlowDirection;
        CallsTab.Title = _localization.IsArabic ? "المكالمات" : "Appels";
        StatsTab.Title = _localization.IsArabic ? "الإحصائيات" : "Statistiques";
        SettingsTab.Title = _localization.IsArabic ? "الإعدادات" : "Paramètres";
    }
}
`,
  },
  {
    path: 'Resources/Styles/Colors.xaml',
    language: 'xml',
    category: 'Ressources',
    description: 'Palette chaude crème matte Engineer Burger (#F9F6F0, #F5EFE6, #E6DEC9, #FFB800, #1E1B18).',
    content: `<?xml version="1.0" encoding="UTF-8" ?>
<ResourceDictionary xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
                    xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml">
    <Color x:Key="CreamBackground">#F9F6F0</Color>
    <Color x:Key="CreamDeep">#F5EFE6</Color>
    <Color x:Key="WarmDivider">#E6DEC9</Color>
    <Color x:Key="SoftWhite">#FFFFFF</Color>
    <Color x:Key="BrandYellow">#FFB800</Color>
    <Color x:Key="BrandInk">#8C5E00</Color>
    <Color x:Key="CharcoalInk">#1E1B18</Color>
    <Color x:Key="MutedInk">#6A6156</Color>
    <Color x:Key="DialGreen">#16A34A</Color>
    <Color x:Key="DangerRed">#DC2626</Color>
</ResourceDictionary>
`,
  },
  {
    path: 'Resources/Styles/Styles.xaml',
    language: 'xml',
    category: 'Ressources',
    description: 'Styles visuels doux et chaleureux pour cartes, boutons et entrées.',
    content: `<?xml version="1.0" encoding="UTF-8" ?>
<ResourceDictionary xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
                    xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml">

    <Style TargetType="ContentPage">
        <Setter Property="BackgroundColor" Value="{StaticResource CreamBackground}" />
    </Style>

    <Style TargetType="Label">
        <Setter Property="TextColor" Value="{StaticResource CharcoalInk}" />
        <Setter Property="FontSize" Value="14" />
    </Style>

    <Style x:Key="CardBorder" TargetType="Border">
        <Setter Property="BackgroundColor" Value="{StaticResource SoftWhite}" />
        <Setter Property="Stroke" Value="{StaticResource WarmDivider}" />
        <Setter Property="StrokeThickness" Value="1" />
        <Setter Property="StrokeShape" Value="RoundRectangle 14" />
        <Setter Property="Padding" Value="14" />
    </Style>

    <Style x:Key="PrimaryButton" TargetType="Button">
        <Setter Property="BackgroundColor" Value="{StaticResource BrandYellow}" />
        <Setter Property="TextColor" Value="{StaticResource CharcoalInk}" />
        <Setter Property="FontAttributes" Value="Bold" />
        <Setter Property="CornerRadius" Value="12" />
        <Setter Property="HeightRequest" Value="48" />
    </Style>
</ResourceDictionary>
`,
  },
  {
    path: 'Models/Models.cs',
    language: 'csharp',
    category: 'Modèles SQLite',
    description: 'Tables SQLite : clients, appels, SMS logs et paramètres (AutoSmsEnabled = false par défaut).',
    content: `using SQLite;

namespace EngineerBurgerSms.Models;

[Table("Customers")]
public class CustomerRecord
{
    [PrimaryKey, AutoIncrement]
    public int Id { get; set; }

    [Indexed(Unique = true)]
    public string PhoneNumber { get; set; } = string.Empty;

    public string CustomerName { get; set; } = string.Empty;
    public int CallCount { get; set; }
    public int SmsSentCount { get; set; }
    public DateTime LastCallAt { get; set; }
    public string LastCallDirection { get; set; } = "incoming"; // incoming | outgoing | missed
    public string LastSimSlotLabel { get; set; } = "SIM 1";
    public DateTime? LastSmsAt { get; set; }
    public bool ExcludeFromSms { get; set; }
}

[Table("CallEvents")]
public class CallEvent
{
    [PrimaryKey, AutoIncrement]
    public int Id { get; set; }

    [Indexed]
    public string PhoneNumber { get; set; } = string.Empty;
    public string Direction { get; set; } = "incoming";
    public string SimSlotLabel { get; set; } = "SIM 1";
    public DateTime OccurredAt { get; set; }
    public int HourOfDay { get; set; }
}

[Table("SmsLogs")]
public class SmsLogEntry
{
    [PrimaryKey, AutoIncrement]
    public int Id { get; set; }

    [Indexed]
    public string PhoneNumber { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public string MessageText { get; set; } = string.Empty;
    public string SimSlotLabel { get; set; } = "SIM 1";
    public string SimCarrier { get; set; } = string.Empty;
    public DateTime SentAt { get; set; }
    public string Status { get; set; } = "Pending"; // Pending | Sent | Failed
    public string ErrorDetail { get; set; } = string.Empty;
}

[Table("AppSettings")]
public class AppSettings
{
    [PrimaryKey]
    public int Id { get; set; } = 1;

    public int SelectedSubscriptionId { get; set; } = -1;

    // CRITIQUE : STRICTEMENT FALSE / OFF PAR DÉFAUT
    public bool AutoSmsEnabled { get; set; } = false;

    public string MessageTemplate { get; set; } =
        "Merci pour votre commande chez Engineer Burger ! À bientôt. / شكراً لطلبكم من المهندس برغر ! نراكم قريباً.";

    public bool AppendNameEnabled { get; set; } = true;
    public int DelayHours { get; set; } = 24;
    public int BatchLimit { get; set; } = 20;
    public int CooldownDays { get; set; } = 7;
}

public class SimCardInfo
{
    public int SubscriptionId { get; set; }
    public int SlotIndex { get; set; }
    public string SlotLabel => $"SIM {SlotIndex + 1}";
    public string CarrierName { get; set; } = "Opérateur";
    public string DisplayLabel => $"{SlotLabel} - {CarrierName}";
}
`,
  },
  {
    path: 'Services/Interfaces.cs',
    language: 'csharp',
    category: 'Services',
    description: 'Contrats de services natifs Android (Dialer par défaut, SIM, SMS, WorkManager, PDF).',
    content: `using EngineerBurgerSms.Models;

namespace EngineerBurgerSms.Services;

public interface ISimService
{
    IReadOnlyList<SimCardInfo> GetActiveSimCards();
    SimCardInfo? GetSelectedOrDefaultSim(int preferredSubscriptionId);
}

public interface ISmsService
{
    Task<(bool Success, string Error)> SendSmsViaSimAsync(int subscriptionId, string phoneNumber, string messageText);
}

public interface IDialerService
{
    bool IsDefaultDialer();
    void RequestDefaultDialerRole();
    void PlaceCall(string phoneNumber, int subscriptionId);
}

public interface IWorkSchedulerService
{
    void SyncBackgroundWorker(bool autoSmsEnabled);
}

public interface IWidgetPinService
{
    bool IsPinSupported();
    bool RequestPinClockWidget();
}

public interface IPdfExportService
{
    Task<string> ExportReportPdfAsync(
        IReadOnlyList<CustomerRecord> customers,
        IReadOnlyList<CallEvent> callEvents,
        IReadOnlyList<SmsLogEntry> smsLogs,
        SimCardInfo? activeSim);
}

public class PermissionItemStatus
{
    public string Key { get; set; } = string.Empty;
    public string LabelFr { get; set; } = string.Empty;
    public string LabelAr { get; set; } = string.Empty;
    public string DescriptionFr { get; set; } = string.Empty;
    public bool IsGranted { get; set; }
}

public interface IPermissionSettingsService
{
    IReadOnlyList<PermissionItemStatus> GetAllPermissionStatuses();
    void OpenSettingsForPermission(string key);
    void OpenAppPermissionSettings();
}
`,
  },
  {
    path: 'Services/UiErrorHandler.cs',
    language: 'csharp',
    category: 'Services',
    description: 'Affiche les erreurs d’action à l’utilisateur et les conserve dans la sortie Debug.',
    content: `namespace EngineerBurgerSms.Services;

public static class UiErrorHandler
{
    public static Task ShowAsync(Page page, string action, Exception exception)
    {
        System.Diagnostics.Debug.WriteLine(exception);
        return page.DisplayAlert(
            "Engineer Burger",
            $"Impossible de {action}.\\n{exception.Message}",
            "OK");
    }
}
`,
  },
  {
    path: 'Services/DatabaseService.cs',
    language: 'csharp',
    category: 'Services',
    description: 'Helper SQLite strictement vide au démarrage (aucune donnée simulée) + formatage {nom} + CSV.',
    content: `using System.Text;
using EngineerBurgerSms.Models;
using SQLite;

namespace EngineerBurgerSms.Services;

public class DatabaseService
{
    private SQLiteAsyncConnection? _db;
    private readonly SemaphoreSlim _initializationLock = new(1, 1);
    private readonly string _dbPath =
        Path.Combine(FileSystem.AppDataDirectory, "engineer_burger.db3");

    public async Task InitializeAsync()
    {
        await _initializationLock.WaitAsync();
        try
        {
            if (_db is not null) return;

            var db = new SQLiteAsyncConnection(_dbPath);
            await db.CreateTableAsync<CustomerRecord>();
            await db.CreateTableAsync<CallEvent>();
            await db.CreateTableAsync<SmsLogEntry>();
            await db.CreateTableAsync<AppSettings>();

            // Seuls les paramètres par défaut (AutoSmsEnabled = false) sont créés.
            // Aucun contact ni appel fictif n'est inséré.
            var settings = await db.Table<AppSettings>().FirstOrDefaultAsync();
            if (settings is null)
            {
                await db.InsertAsync(new AppSettings { AutoSmsEnabled = false });
            }

            _db = db;
        }
        finally
        {
            _initializationLock.Release();
        }
    }

    public async Task<AppSettings> GetSettingsAsync()
    {
        await InitializeAsync();
        return await _db!.Table<AppSettings>().FirstOrDefaultAsync()
               ?? new AppSettings { AutoSmsEnabled = false };
    }

    public async Task SaveSettingsAsync(AppSettings settings)
    {
        await InitializeAsync();
        settings.Id = 1;
        await _db!.InsertOrReplaceAsync(settings);
    }

    public async Task<List<CustomerRecord>> GetCustomersAsync()
    {
        await InitializeAsync();
        return await _db!.Table<CustomerRecord>()
            .OrderByDescending(c => c.LastCallAt)
            .ToListAsync();
    }

    public async Task<List<CallEvent>> GetCallEventsAsync()
    {
        await InitializeAsync();
        return await _db!.Table<CallEvent>()
            .OrderByDescending(e => e.OccurredAt)
            .ToListAsync();
    }

    public async Task<List<SmsLogEntry>> GetSmsLogsAsync()
    {
        await InitializeAsync();
        return await _db!.Table<SmsLogEntry>()
            .OrderByDescending(l => l.SentAt)
            .ToListAsync();
    }

    public async Task LogCallAsync(string rawPhone, string direction, string simSlotLabel, DateTime? timestamp = null)
    {
        await InitializeAsync();
        var phone = NormalizePhone(rawPhone);
        if (string.IsNullOrWhiteSpace(phone)) return;

        var when = timestamp ?? DateTime.Now;
        var existing = await _db!.Table<CustomerRecord>()
            .FirstOrDefaultAsync(c => c.PhoneNumber == phone);

        if (existing is null)
        {
            await _db.InsertAsync(new CustomerRecord
            {
                PhoneNumber = phone,
                CallCount = 1,
                LastCallAt = when,
                LastCallDirection = direction,
                LastSimSlotLabel = simSlotLabel
            });
        }
        else
        {
            existing.CallCount += 1;
            existing.LastCallAt = when;
            existing.LastCallDirection = direction;
            existing.LastSimSlotLabel = simSlotLabel;
            await _db.UpdateAsync(existing);
        }

        await _db.InsertAsync(new CallEvent
        {
            PhoneNumber = phone,
            Direction = direction,
            SimSlotLabel = simSlotLabel,
            OccurredAt = when,
            HourOfDay = when.Hour
        });
    }

    public async Task<CustomerRecord?> GetCustomerByPhoneAsync(string rawPhone)
    {
        await InitializeAsync();
        var phone = NormalizePhone(rawPhone);
        return await _db!.Table<CustomerRecord>()
            .FirstOrDefaultAsync(c => c.PhoneNumber == phone);
    }

    public async Task UpdateCustomerAsync(CustomerRecord customer)
    {
        await InitializeAsync();
        customer.CustomerName = (customer.CustomerName ?? string.Empty).Trim();
        await _db!.UpdateAsync(customer);
    }

    public async Task DeleteCustomerAsync(string phoneNumber)
    {
        await InitializeAsync();
        await _db!.ExecuteAsync("DELETE FROM Customers WHERE PhoneNumber = ?", phoneNumber);
        await _db!.ExecuteAsync("DELETE FROM CallEvents WHERE PhoneNumber = ?", phoneNumber);
    }

    public async Task AddSmsLogAsync(SmsLogEntry log)
    {
        await InitializeAsync();
        await _db!.InsertAsync(log);

        if (log.Status == "Sent")
        {
            var customer = await _db.Table<CustomerRecord>()
                .FirstOrDefaultAsync(c => c.PhoneNumber == log.PhoneNumber);
            if (customer is not null)
            {
                customer.SmsSentCount += 1;
                customer.LastSmsAt = log.SentAt;
                await _db.UpdateAsync(customer);
            }
        }
    }

    public static string BuildMessageText(AppSettings settings, string? customerName)
    {
        var template = (settings.MessageTemplate ?? string.Empty).Trim();
        var cleanName = (customerName ?? string.Empty).Trim();
        if (string.IsNullOrEmpty(template)) return string.Empty;

        if (template.Contains("{nom}"))
        {
            return settings.AppendNameEnabled && !string.IsNullOrEmpty(cleanName)
                ? template.Replace("{nom}", cleanName)
                : template.Replace(" {nom}", "").Replace("{nom}", "").Trim();
        }

        return settings.AppendNameEnabled && !string.IsNullOrEmpty(cleanName)
            ? $"{template} {cleanName}"
            : template;
    }

    public async Task<string> ExportCsvAsync()
    {
        var customers = await GetCustomersAsync();
        var calls = await GetCallEventsAsync();
        var logs = await GetSmsLogsAsync();

        var sb = new StringBuilder();
        sb.AppendLine("Type,Telephone,Nom,Appels,SmsEnvoyes,DernierAppel,DernierSms,Exclu");
        foreach (var c in customers)
        {
            sb.AppendLine($"CLIENT,\\\"{c.PhoneNumber}\\\",\\\"{c.CustomerName}\\\",{c.CallCount},{c.SmsSentCount},{c.LastCallAt:O},{c.LastSmsAt:O},{(c.ExcludeFromSms ? "OUI" : "NON")}");
        }
        sb.AppendLine();
        sb.AppendLine("Type,Telephone,Direction,SIM,Date");
        foreach (var ev in calls)
        {
            sb.AppendLine($"APPEL,\\\"{ev.PhoneNumber}\\\",{ev.Direction},{ev.SimSlotLabel},{ev.OccurredAt:O}");
        }
        sb.AppendLine();
        sb.AppendLine("Type,Telephone,Nom,SIM,Operateur,Statut,Date,Message");
        foreach (var l in logs)
        {
            var msg = l.MessageText.Replace("\\"", "'").Replace("\\n", " | ");
            sb.AppendLine($"SMS,\\\"{l.PhoneNumber}\\\",\\\"{l.CustomerName}\\\",{l.SimSlotLabel},{l.SimCarrier},{l.Status},{l.SentAt:O},\\\"{msg}\\\"");
        }

        var path = Path.Combine(FileSystem.CacheDirectory, $"EngineerBurger_Backup_{DateTime.Now:yyyyMMdd_HHmm}.csv");
        await File.WriteAllTextAsync(path, sb.ToString(), new UTF8Encoding(true));
        return path;
    }

    private static string NormalizePhone(string raw)
    {
        var trimmed = raw.Trim();
        var plus = trimmed.StartsWith('+');
        var digits = new string(trimmed.Where(char.IsDigit).ToArray());
        return plus ? $"+{digits}" : digits;
    }
}
`,
  },
  {
    path: 'Services/LocalizationService.cs',
    language: 'csharp',
    category: 'Services',
    description: 'Gestion bilingue Français / Arabe avec bascule FlowDirection RTL.',
    content: `namespace EngineerBurgerSms.Services;

public class LocalizationService
{
    public string CurrentLanguage { get; private set; } = "fr";
    public bool IsArabic => CurrentLanguage == "ar";
    public FlowDirection CurrentFlowDirection =>
        IsArabic ? FlowDirection.RightToLeft : FlowDirection.LeftToRight;

    public event EventHandler? LanguageChanged;

    public void ToggleLanguage()
    {
        CurrentLanguage = IsArabic ? "fr" : "ar";
        LanguageChanged?.Invoke(this, EventArgs.Empty);
    }
}
`,
  },
];
