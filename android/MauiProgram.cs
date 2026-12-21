using EngineerBurgerSms.Services;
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
