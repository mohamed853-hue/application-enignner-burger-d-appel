# Engineer Burger — Checklist Complète de Compilation Android

## 1. Fichiers obligatoires (tous présents — 0 manquant)
- `EngineerBurgerSms.csproj` (net10.0-android36.0, `<MauiIcon>` Burger-Phone, `<MauiImage>` mascotte + icône d'appel, aucune police manquante)
- `MauiProgram.cs` (initialisation SQLite native et injection de tous les services et vues)
- `App.xaml` / `App.xaml.cs`
- `AppShell.xaml` / `AppShell.xaml.cs` (RTL/LTR + icônes vectorielles `ic_tab_calls`, `ic_tab_stats`, `ic_tab_settings`)
- `Resources/Styles/Colors.xaml` & `Resources/Styles/Styles.xaml`
- `Models/Models.cs` (`AutoSmsEnabled = false` strictement par défaut)
- `Services/Interfaces.cs`, `Services/DatabaseService.cs`, `Services/LocalizationService.cs`, `Services/UiErrorHandler.cs`
- `Platforms/Android/MainApplication.cs`, `MainActivity.cs`, `AndroidManifest.xml`
- `Platforms/Android/InCallServiceImpl.cs`, `IncomingCallActivity.cs`, `AndroidDialerService.cs`
- `Platforms/Android/SimManagerService.cs`, `SmsService.cs`, `SmsFollowUpWorker.cs`, `CallReceiver.cs`
- `Platforms/Android/AndroidPermissionSettingsService.cs`, `PdfReportService.cs`
- `Platforms/Android/EngineerBurgerClockWidget.cs`, `WidgetPinService.cs`
- `Platforms/Android/Resources/drawable/` (`widget_bg_cream.xml`, `ic_tab_calls.xml`, `ic_tab_stats.xml`, `ic_tab_settings.xml`)
- `Platforms/Android/Resources/xml/` (`engineer_burger_clock_info.xml`, `file_paths.xml`)
- `Platforms/Android/Resources/layout/widget_engineer_burger_clock.xml`
- `Views/` (`OnboardingPage`, `CallsPage`, `DialpadPage`, `CustomerEditPage`, `StatsPage`, `SettingsPage` — tous avec `.xaml` et `.xaml.cs`)

## 2. Vérification stricte des ressources visuelles
- `Resources/AppIcon/appicon.png` : icône **Burger-Phone** (génère `@mipmap/appicon` et `@mipmap/appicon_round`)
- `Resources/Images/ic_burger_phone.png` : icône **Burger-Phone** (boutons d'appel & FAB)
- `Resources/Images/logo_engineer_burger.png` : **Mascotte Engineer Burger** (splash, en-tête, PDF et widget Horloge)

## 3. Déclarations AndroidManifest & Composants
- `android:icon="@mipmap/appicon"` & `android:roundIcon="@mipmap/appicon_round"`
- `EngineerBurgerClockWidget` (`APPWIDGET_UPDATE`)
- `FileProvider` (`${applicationId}.fileprovider` → `@xml/file_paths`)
- `InCallServiceImpl` (enregistré via attribut `[Service]`, `BIND_INCALL_SERVICE`, `IN_CALL_SERVICE_UI=true`)
- `IncomingCallActivity` (enregistrée via attribut `[Activity]`, `ShowWhenLocked`, `TurnScreenOn`)
- Permissions : `READ_CALL_LOG`, `READ_PHONE_STATE`, `READ_PHONE_NUMBERS`, `CALL_PHONE`, `ANSWER_PHONE_CALLS`, `MANAGE_OWN_CALLS`, `SEND_SMS`, `POST_NOTIFICATIONS`, `WAKE_LOCK`, `USE_FULL_SCREEN_INTENT`, `MODIFY_AUDIO_SETTINGS`, `RECEIVE_BOOT_COMPLETED`

## 4. Dépendances NuGet
- `Microsoft.Maui.Controls` `10.0.130`
- `sqlite-net-pcl` `1.9.172`
- `SQLitePCLRaw.bundle_green` `2.1.10`
- `SQLitePCL.Batteries_V2.Init()` appelé avant toute connexion SQLite
- `Xamarin.AndroidX.Core.Core.Ktx` `1.19.1`
- `Xamarin.AndroidX.Work.Runtime` `2.12.0`

## 5. Gardes de niveau d'API Android
- `API 24+` : `minSdkVersion` (PDF natif, FileProvider, SQLite)
- `API 26+` : `ANSWER_PHONE_CALLS`, `ActionAppNotificationSettings`, `RequestPinAppWidget`
- `API 27+` : `SetShowWhenLocked(true)`, `SetTurnScreenOn(true)`
- `API 29+` : `RoleManager.RoleDialer`
- `API 31+` : `SmsManager.CreateForSubscriptionId`
- `API 33+` : `POST_NOTIFICATIONS`

## 6. Commandes exactes de compilation (Visual Studio ou CLI)
```bash
dotnet restore EngineerBurgerSms.csproj
dotnet publish EngineerBurgerSms.csproj -f net10.0-android36.0 -c Release
```
Pour installer directement sur un téléphone Android branché en USB :
```bash
dotnet build EngineerBurgerSms.csproj -f net10.0-android36.0 -c Debug -t:Run
```
