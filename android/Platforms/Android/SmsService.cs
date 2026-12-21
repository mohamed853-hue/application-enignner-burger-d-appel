using Android.OS;
using Android.Telephony;
using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Platforms.Android;

public class SmsService : ISmsService
{
    public Task<(bool Success, string Error)> SendSmsViaSimAsync(int subscriptionId, string phoneNumber, string messageText)
    {
        try
        {
            SmsManager? smsManager;
            if (Build.VERSION.SdkInt >= BuildVersionCodes.S)
            {
                var baseMgr = (SmsManager?)Platform.AppContext.GetSystemService(Java.Lang.Class.FromType(typeof(SmsManager)));
                smsManager = baseMgr?.CreateForSubscriptionId(subscriptionId);
            }
            else
            {
#pragma warning disable CS0618
                smsManager = SmsManager.GetSmsManagerForSubscriptionId(subscriptionId);
#pragma warning restore CS0618
            }

            if (smsManager is null)
                return Task.FromResult((false, "SmsManager indisponible."));

            var parts = smsManager.DivideMessage(messageText);
            if (parts is not null && parts.Count > 1)
                smsManager.SendMultipartTextMessage(phoneNumber, null, parts, null, null);
            else
                smsManager.SendTextMessage(phoneNumber, null, messageText, null, null);

            return Task.FromResult((true, string.Empty));
        }
        catch (Exception ex)
        {
            return Task.FromResult((false, ex.Message));
        }
    }
}
