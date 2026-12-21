using Android;
using Android.App.Roles;
using Android.Content;
using Android.Content.PM;
using Android.OS;
using Android.Provider;
using Android.Telecom;
using AndroidX.Core.App;
using AndroidX.Core.Content;
using EngineerBurgerSms.Services;
using Uri = Android.Net.Uri;

namespace EngineerBurgerSms.Platforms.Android;

public class AndroidPermissionSettingsService : IPermissionSettingsService
{
    public IReadOnlyList<PermissionItemStatus> GetAllPermissionStatuses()
    {
        var context = Platform.AppContext;
        return new List<PermissionItemStatus>
        {
            new()
            {
                Key = "defaultDialer",
                LabelFr = "Téléphone par défaut",
                LabelAr = "تطبيق الهاتف الافتراضي",
                DescriptionFr = "Reçoit et affiche les appels directement dans l'application.",
                IsGranted = IsDefaultDialer(context)
            },
            new()
            {
                Key = "readCallLog",
                LabelFr = "Journal des appels",
                LabelAr = "سجل المكالمات",
                DescriptionFr = "Enregistre automatiquement les numéros des appels clients.",
                IsGranted = IsRuntimeGranted(context, Manifest.Permission.ReadCallLog)
            },
            new()
            {
                Key = "readPhoneState",
                LabelFr = "État du téléphone et SIM",
                LabelAr = "حالة الهاتف وشرائح SIM",
                DescriptionFr = "Détecte les cartes SIM actives et les appels entrants.",
                IsGranted = IsRuntimeGranted(context, Manifest.Permission.ReadPhoneState)
            },
            new()
            {
                Key = "callPhone",
                LabelFr = "Passer des appels",
                LabelAr = "إجراء المكالمات",
                DescriptionFr = "Permet de rappeler un client depuis le clavier.",
                IsGranted = IsRuntimeGranted(context, Manifest.Permission.CallPhone)
            },
            new()
            {
                Key = "answerPhoneCalls",
                LabelFr = "Répondre aux appels",
                LabelAr = "الرد على المكالمات",
                DescriptionFr = "Permet de décrocher ou refuser depuis Engineer Burger.",
                IsGranted = Build.VERSION.SdkInt < BuildVersionCodes.O ||
                            IsRuntimeGranted(context, Manifest.Permission.AnswerPhoneCalls)
            },
            new()
            {
                Key = "sendSms",
                LabelFr = "Envoi de SMS",
                LabelAr = "إرسال رسائل SMS",
                DescriptionFr = "Permet l'envoi de SMS de remerciement via votre SIM.",
                IsGranted = IsRuntimeGranted(context, Manifest.Permission.SendSms)
            },
            new()
            {
                Key = "postNotifications",
                LabelFr = "Notifications et écran d'appel",
                LabelAr = "الإشعارات وشاشة المكالمات",
                DescriptionFr = "Affiche l'appel entrant même écran verrouillé.",
                IsGranted = AreNotificationsAllowed(context)
            },
        };
    }

    public void OpenSettingsForPermission(string key)
    {
        var context = Platform.AppContext;
        switch (key)
        {
            case "defaultDialer":
                OpenDefaultDialerSettings(context);
                break;
            case "postNotifications":
                OpenNotificationSettings(context);
                break;
            default:
                OpenAppPermissionSettings();
                break;
        }
    }

    public void OpenAppPermissionSettings()
    {
        var context = Platform.AppContext;
        var intent = new Intent(Settings.ActionApplicationDetailsSettings);
        intent.SetData(Uri.Parse($"package:{context.PackageName}"));
        intent.AddFlags(ActivityFlags.NewTask);
        context.StartActivity(intent);
    }

    private static bool IsDefaultDialer(Context context)
    {
        var tm = (TelecomManager?)context.GetSystemService(Context.TelecomService);
        return tm?.DefaultDialerPackage == context.PackageName;
    }

    private static bool IsRuntimeGranted(Context context, string permission) =>
        ContextCompat.CheckSelfPermission(context, permission) == Permission.Granted;

    private static bool AreNotificationsAllowed(Context context)
    {
        var enabled = NotificationManagerCompat.From(context).AreNotificationsEnabled();
        if (!enabled) return false;

        if (Build.VERSION.SdkInt >= BuildVersionCodes.Tiramisu)
            return IsRuntimeGranted(context, Manifest.Permission.PostNotifications);

        return true;
    }

    private void OpenDefaultDialerSettings(Context context)
    {
        try
        {
            var activity = Platform.CurrentActivity;
            if (activity is not null && Build.VERSION.SdkInt >= BuildVersionCodes.Q)
            {
                var roleManager = (RoleManager?)activity.GetSystemService(Context.RoleService);
                if (roleManager is not null && roleManager.IsRoleAvailable(RoleManager.RoleDialer) && !roleManager.IsRoleHeld(RoleManager.RoleDialer))
                {
                    var roleIntent = roleManager.CreateRequestRoleIntent(RoleManager.RoleDialer);
                    activity.StartActivityForResult(roleIntent, 2002);
                    return;
                }
            }

            var defaultAppsIntent = new Intent(Settings.ActionManageDefaultAppsSettings);
            defaultAppsIntent.AddFlags(ActivityFlags.NewTask);
            context.StartActivity(defaultAppsIntent);
        }
        catch
        {
            OpenAppPermissionSettings();
        }
    }

    private void OpenNotificationSettings(Context context)
    {
        try
        {
            if (Build.VERSION.SdkInt >= BuildVersionCodes.O)
            {
                var intent = new Intent(Settings.ActionAppNotificationSettings);
                intent.PutExtra(Settings.ExtraAppPackage, context.PackageName);
                intent.AddFlags(ActivityFlags.NewTask);
                context.StartActivity(intent);
                return;
            }
        }
        catch { }
        OpenAppPermissionSettings();
    }
}
