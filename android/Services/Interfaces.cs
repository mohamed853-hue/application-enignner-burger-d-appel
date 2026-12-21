using EngineerBurgerSms.Models;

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
