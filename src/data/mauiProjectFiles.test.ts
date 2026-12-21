import test from 'node:test';
import assert from 'node:assert/strict';
import { allMauiProjectFiles } from './mauiProjectFiles';

const byPath = new Map(allMauiProjectFiles.map((f) => [f.path, f.content]));

test('all required .NET MAUI Android project files are present with zero missing entries', () => {
  const required = [
    'EngineerBurgerSms.csproj',
    'MauiProgram.cs',
    'App.xaml',
    'App.xaml.cs',
    'AppShell.xaml',
    'AppShell.xaml.cs',
    'Resources/Styles/Colors.xaml',
    'Resources/Styles/Styles.xaml',
    'Models/Models.cs',
    'Services/Interfaces.cs',
    'Services/UiErrorHandler.cs',
    'Services/DatabaseService.cs',
    'Services/LocalizationService.cs',
    'Platforms/Android/MainApplication.cs',
    'Platforms/Android/MainActivity.cs',
    'Platforms/Android/AndroidManifest.xml',
    'Platforms/Android/InCallServiceImpl.cs',
    'Platforms/Android/IncomingCallActivity.cs',
    'Platforms/Android/AndroidDialerService.cs',
    'Platforms/Android/AndroidPermissionSettingsService.cs',
    'Platforms/Android/SimManagerService.cs',
    'Platforms/Android/SmsService.cs',
    'Platforms/Android/SmsFollowUpWorker.cs',
    'Platforms/Android/CallReceiver.cs',
    'Platforms/Android/PdfReportService.cs',
    'Platforms/Android/EngineerBurgerClockWidget.cs',
    'Platforms/Android/WidgetPinService.cs',
    'Platforms/Android/Resources/xml/engineer_burger_clock_info.xml',
    'Platforms/Android/Resources/xml/file_paths.xml',
    'Platforms/Android/Resources/drawable/widget_bg_cream.xml',
    'Platforms/Android/Resources/drawable/ic_tab_calls.xml',
    'Platforms/Android/Resources/drawable/ic_tab_stats.xml',
    'Platforms/Android/Resources/drawable/ic_tab_settings.xml',
    'Platforms/Android/Resources/layout/widget_engineer_burger_clock.xml',
    'Views/OnboardingPage.xaml',
    'Views/OnboardingPage.xaml.cs',
    'Views/CallsPage.xaml',
    'Views/CallsPage.xaml.cs',
    'Views/DialpadPage.xaml',
    'Views/DialpadPage.xaml.cs',
    'Views/CustomerEditPage.xaml',
    'Views/CustomerEditPage.xaml.cs',
    'Views/StatsPage.xaml',
    'Views/StatsPage.xaml.cs',
    'Views/SettingsPage.xaml',
    'Views/SettingsPage.xaml.cs',
    'COMPILATION_CHECKLIST.md',
  ];

  for (const file of required) {
    assert.ok(byPath.has(file), `Missing required project file: ${file}`);
  }
});

test('no missing font files or unbundled tab icon PNGs are referenced', () => {
  const csproj = byPath.get('EngineerBurgerSms.csproj') ?? '';
  const mauiProgram = byPath.get('MauiProgram.cs') ?? '';
  const appShell = byPath.get('AppShell.xaml') ?? '';

  assert.equal(csproj.includes('Resources\\Fonts'), false);
  assert.equal(mauiProgram.includes('OpenSans'), false);
  assert.equal(appShell.includes('ic_phone.png'), false);
  assert.equal(appShell.includes('ic_chart.png'), false);
  assert.equal(appShell.includes('ic_settings.png'), false);
  assert.ok(appShell.includes('ic_tab_calls'));
  assert.ok(appShell.includes('ic_tab_stats'));
  assert.ok(appShell.includes('ic_tab_settings'));
});

test('AndroidManifest declares FileProvider, clock widget, Burger-Phone icon, and all required permissions', () => {
  const manifest = byPath.get('Platforms/Android/AndroidManifest.xml') ?? '';
  const expected = [
    'android:icon="@mipmap/appicon"',
    'android:roundIcon="@mipmap/appicon_round"',
    'EngineerBurgerClockWidget',
    'androidx.core.content.FileProvider',
    '@xml/file_paths',
    'READ_CALL_LOG',
    'READ_PHONE_STATE',
    'CALL_PHONE',
    'ANSWER_PHONE_CALLS',
    'SEND_SMS',
    'POST_NOTIFICATIONS',
    'USE_FULL_SCREEN_INTENT',
  ];

  for (const token of expected) {
    assert.ok(manifest.includes(token), `AndroidManifest missing: ${token}`);
  }
});

test('AutoSmsEnabled defaults strictly to false in models, database, and UI', () => {
  const models = byPath.get('Models/Models.cs') ?? '';
  const db = byPath.get('Services/DatabaseService.cs') ?? '';
  const settingsXaml = byPath.get('Views/SettingsPage.xaml') ?? '';

  assert.ok(models.includes('public bool AutoSmsEnabled { get; set; } = false;'));
  assert.ok(db.includes('AutoSmsEnabled = false'));
  assert.ok(settingsXaml.includes('x:Name="AutoSmsSwitch" IsToggled="False"'));
});

test('CSV export escapes quoted C# fields in each row type', () => {
  const db = byPath.get('Services/DatabaseService.cs') ?? '';

  assert.ok(db.includes(String.raw`sb.AppendLine($"CLIENT,\"{c.PhoneNumber}\",\"{c.CustomerName}\",`));
  assert.ok(db.includes(String.raw`sb.AppendLine($"APPEL,\"{ev.PhoneNumber}\",`));
  assert.ok(db.includes(String.raw`sb.AppendLine($"SMS,\"{l.PhoneNumber}\",\"{l.CustomerName}\",`));
});

test('Android call files disambiguate platform CallState and Button types', () => {
  const callService = byPath.get('Platforms/Android/InCallServiceImpl.cs') ?? '';
  const callActivity = byPath.get('Platforms/Android/IncomingCallActivity.cs') ?? '';

  assert.ok(callService.includes('using CallState = Android.Telecom.CallState;'));
  assert.ok(callService.includes('details?.GetHandle()?.SchemeSpecificPart'));
  assert.ok(callActivity.includes('using Button = Android.Widget.Button;'));
  assert.ok(callActivity.includes('using View = Android.Views.View;'));
});

test('all MauiProgram registrations correspond to existing files and classes', () => {
  const mauiProgram = byPath.get('MauiProgram.cs') ?? '';
  const combinedSource = allMauiProjectFiles.map((f) => f.content).join('\n');

  const classes = [
    'DatabaseService',
    'LocalizationService',
    'SimManagerService',
    'SmsService',
    'PdfReportService',
    'AndroidDialerService',
    'WorkManagerScheduler',
    'WidgetPinService',
    'AndroidPermissionSettingsService',
    'OnboardingPage',
    'CallsPage',
    'DialpadPage',
    'CustomerEditPage',
    'StatsPage',
    'SettingsPage',
  ];

  for (const cls of classes) {
    assert.ok(mauiProgram.includes(cls), `MauiProgram should register ${cls}`);
    assert.ok(
      combinedSource.includes(`class ${cls}`) || combinedSource.includes(`partial class ${cls}`),
      `Missing class definition for ${cls}`,
    );
  }
});

test('database initialization is awaited and serialized before exposing the connection', () => {
  const app = byPath.get('App.xaml.cs') ?? '';
  const db = byPath.get('Services/DatabaseService.cs') ?? '';

  assert.equal(app.includes('_ = databaseService.InitializeAsync();'), false);
  assert.ok(db.includes('await _initializationLock.WaitAsync();'));
  assert.ok(db.includes('_initializationLock.Release();'));
  assert.ok(
    db.indexOf('_db = db;') > db.indexOf('await db.CreateTableAsync<AppSettings>();'),
  );
});

test('SQLite provider is initialized before MAUI services are created', () => {
  const mauiProgram = byPath.get('MauiProgram.cs') ?? '';
  assert.ok(mauiProgram.indexOf('SQLitePCL.Batteries_V2.Init();') < mauiProgram.indexOf('MauiApp.CreateBuilder()'));
});

test('onboarding initializes SQLite before saving completion and the call animation has no fire-and-forget task', () => {
  const onboarding = byPath.get('Views/OnboardingPage.xaml.cs') ?? '';
  const callsPage = byPath.get('Views/CallsPage.xaml.cs') ?? '';

  assert.ok(onboarding.indexOf('await _database.InitializeAsync();') < onboarding.indexOf('Preferences.Default.Set("onboarding_done", true);'));
  assert.equal(callsPage.includes('_ = Task.Run('), false);
  assert.ok(callsPage.includes('UiErrorHandler.ShowAsync(this, "charger les appels", ex)'));
});
