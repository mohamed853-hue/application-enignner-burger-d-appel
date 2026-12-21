using Android.Content;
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
