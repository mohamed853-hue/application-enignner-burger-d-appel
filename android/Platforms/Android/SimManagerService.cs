using Android.Content;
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
