using Android.App;
using Android.App.Roles;
using Android.Content;
using Android.OS;
using Android.Telecom;
using EngineerBurgerSms.Services;
using Uri = Android.Net.Uri;

namespace EngineerBurgerSms.Platforms.Android;

public class AndroidDialerService : IDialerService
{
    public bool IsDefaultDialer()
    {
        var context = Platform.AppContext;
        var tm = (TelecomManager?)context.GetSystemService(Context.TelecomService);
        return tm?.DefaultDialerPackage == context.PackageName;
    }

    public void RequestDefaultDialerRole()
    {
        var activity = Platform.CurrentActivity;
        if (activity is null) return;

        if (Build.VERSION.SdkInt >= BuildVersionCodes.Q)
        {
            var roleManager = (RoleManager?)activity.GetSystemService(Context.RoleService);
            if (roleManager is not null && roleManager.IsRoleAvailable(RoleManager.RoleDialer))
            {
                var intent = roleManager.CreateRequestRoleIntent(RoleManager.RoleDialer);
                activity.StartActivityForResult(intent, 2001);
                return;
            }
        }

        var dialerIntent = new Intent(TelecomManager.ActionChangeDefaultDialer);
        dialerIntent.PutExtra(TelecomManager.ExtraChangeDefaultDialerPackageName, activity.PackageName);
        activity.StartActivityForResult(dialerIntent, 2001);
    }

    public void PlaceCall(string phoneNumber, int subscriptionId)
    {
        var context = Platform.AppContext;
        var uri = Uri.Parse($"tel:{phoneNumber.Replace(" ", "")}");
        var intent = new Intent(Intent.ActionCall, uri);
        intent.AddFlags(ActivityFlags.NewTask);
        context.StartActivity(intent);
    }
}
