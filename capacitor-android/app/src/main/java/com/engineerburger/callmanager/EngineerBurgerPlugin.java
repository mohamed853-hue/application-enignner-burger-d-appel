package com.engineerburger.callmanager;

import android.Manifest;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.os.Build;
import android.telecom.PhoneAccountHandle;
import android.telecom.TelecomManager;
import android.telephony.SubscriptionInfo;
import android.telephony.SubscriptionManager;
import android.database.Cursor;
import android.provider.CallLog;
import android.provider.Settings;
import android.app.role.RoleManager;

import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.time.Instant;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.TimeUnit;

@CapacitorPlugin(
    name = "EngineerBurger",
    permissions = {
        @Permission(alias = "readCallLog", strings = { Manifest.permission.READ_CALL_LOG }),
        @Permission(alias = "readPhoneState", strings = { Manifest.permission.READ_PHONE_STATE }),
        @Permission(alias = "callPhone", strings = { Manifest.permission.CALL_PHONE }),
        @Permission(alias = "answerPhoneCalls", strings = { Manifest.permission.ANSWER_PHONE_CALLS }),
        @Permission(alias = "sendSms", strings = { Manifest.permission.SEND_SMS }),
        @Permission(alias = "postNotifications", strings = { Manifest.permission.POST_NOTIFICATIONS })
    }
)
public class EngineerBurgerPlugin extends Plugin {
    private static final String PREFS_NAME = "engineer_burger_native";
    private static final String KEY_CALLS_SINCE = "calls_since";
    private static final String KEY_AUTOMATION_SETTINGS = "automation_settings";
    private static final String KEY_AUTOMATION_CUSTOMERS = "automation_customers";
    private static final String KEY_SMS_LOGS = "sms_logs";
    private static final String KEY_PENDING_DIALPAD = "pending_dialpad";
    private static final String KEY_PENDING_DIAL_NUMBER = "pending_dial_number";
    private static final String FOLLOW_UP_WORK_NAME = "EngineerBurgerSmsFollowUp";

    @PluginMethod
    public void getSnapshot(PluginCall call) {
        try {
            JSObject result = new JSObject();
            result.put("permissions", permissionSnapshot());
            result.put("sims", readSimCards());
            result.put("callHistory", readCallHistory());
            result.put("smsLogs", readSavedSmsLogs());
            result.put("widgetPinned", isWidgetPinned());
            appendPendingDialIntent(result);
            call.resolve(result);
        } catch (Exception exception) {
            call.reject("Impossible de lire l'état Android de l'application.", exception);
        }
    }

    @PluginMethod
    public void requestPermission(PluginCall call) {
        String permission = call.getString("permission", "");
        if ("defaultDialer".equals(permission)) {
            requestDefaultDialer(call);
            return;
        }

        if ("all".equals(permission)) {
            call.getData().put("requestAllPermissions", true);
            if (isDefaultDialer()) {
                requestNextPermission(call, 0);
            } else {
                requestDefaultDialer(call);
            }
            return;
        }

        if ("postNotifications".equals(permission) && Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            call.resolve(permissionSnapshot());
            return;
        }

        if (isKnownPermissionAlias(permission)) {
            requestPermissionForAlias(permission, call, "permissionsResult");
            return;
        }

        call.reject("Type d'autorisation Android inconnu.");
    }

    @PluginMethod
    public void openPermissionSettings(PluginCall call) {
        String permission = call.getString("permission", "");
        try {
            if ("defaultDialer".equals(permission)) {
                requestDefaultDialer(call);
                return;
            }

            if ("postNotifications".equals(permission) && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                Intent intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                intent.putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
                getActivity().startActivity(intent);
            } else {
                Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                intent.setData(Uri.parse("package:" + getContext().getPackageName()));
                getActivity().startActivity(intent);
            }
            call.resolve();
        } catch (Exception exception) {
            call.reject("Impossible d'ouvrir les paramètres Android.", exception);
        }
    }

    @PluginMethod
    public void placeCall(PluginCall call) {
        String phoneNumber = call.getString("phoneNumber", "").trim();
        if (phoneNumber.isEmpty()) {
            call.reject("Le numéro de téléphone est vide.");
            return;
        }
        if (!hasPermission(Manifest.permission.CALL_PHONE)) {
            call.reject("L'autorisation de passer des appels n'est pas accordée.");
            return;
        }

        try {
            Intent intent = new Intent(Intent.ACTION_CALL, Uri.fromParts("tel", phoneNumber, null));
            int subscriptionId = call.getInt("subscriptionId", -1);
            PhoneAccountHandle account = findPhoneAccount(subscriptionId);
            if (account != null) {
                intent.putExtra(TelecomManager.EXTRA_PHONE_ACCOUNT_HANDLE, account);
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (Exception exception) {
            call.reject("Android n'a pas pu démarrer l'appel.", exception);
        }
    }

    @PluginMethod
    public void pinWidget(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            call.reject("L'épinglage de widget nécessite Android 8 ou une version ultérieure.");
            return;
        }
        AppWidgetManager manager = AppWidgetManager.getInstance(getContext());
        ComponentName provider = new ComponentName(getContext(), EngineerBurgerWidgetProvider.class);
        if (!manager.isRequestPinAppWidgetSupported()) {
            call.resolve(new JSObject().put("requested", false));
            return;
        }
        boolean requested = manager.requestPinAppWidget(provider, null, null);
        call.resolve(new JSObject().put("requested", requested));
    }

    @PluginMethod
    public void shareCsv(PluginCall call) {
        String content = call.getString("content");
        if (content == null) {
            call.reject("Le contenu CSV est manquant.");
            return;
        }
        shareFile(call, content, "EngineerBurger_Backup.csv", "text/csv");
    }

    @PluginMethod
    public void sharePdfReport(PluginCall call) {
        JSArray customers = call.getArray("customers");
        JSArray calls = call.getArray("callHistory");
        JSArray smsLogs = call.getArray("smsLogs");
        if (customers == null || calls == null || smsLogs == null) {
            call.reject("Les données du rapport sont incomplètes.");
            return;
        }

        PdfDocument document = new PdfDocument();
        try {
            PdfDocument.Page page = document.startPage(
                new PdfDocument.PageInfo.Builder(595, 842, 1).create()
            );
            Canvas canvas = page.getCanvas();
            Paint header = new Paint(Paint.ANTI_ALIAS_FLAG);
            header.setColor(Color.rgb(255, 184, 0));
            canvas.drawRect(0, 0, 595, 98, header);

            Paint title = new Paint(Paint.ANTI_ALIAS_FLAG);
            title.setColor(Color.rgb(30, 27, 24));
            title.setTextSize(20);
            title.setFakeBoldText(true);
            canvas.drawText("Engineer Burger | المهندس برغر", 28, 42, title);

            Paint body = new Paint(Paint.ANTI_ALIAS_FLAG);
            body.setColor(Color.rgb(30, 27, 24));
            body.setTextSize(12);
            canvas.drawText("Rapport du " + java.time.ZonedDateTime.now().toLocalDate(), 28, 72, body);
            int sentCount = countSmsWithStatus(smsLogs, "Sent");
            canvas.drawText(
                "Appels : " + calls.length() + "   SMS envoyés : " + sentCount + "   Clients : " + customers.length(),
                28,
                132,
                body
            );

            Paint section = new Paint(Paint.ANTI_ALIAS_FLAG);
            section.setColor(Color.rgb(140, 94, 0));
            section.setTextSize(15);
            section.setFakeBoldText(true);
            canvas.drawText("Clients les plus actifs", 28, 174, section);

            List<JSONObject> rankedCustomers = jsonObjects(customers);
            Collections.sort(rankedCustomers, new Comparator<JSONObject>() {
                @Override
                public int compare(JSONObject left, JSONObject right) {
                    return Integer.compare(right.optInt("callCount", 0), left.optInt("callCount", 0));
                }
            });
            int y = 202;
            int displayed = 0;
            for (JSONObject customer : rankedCustomers) {
                if (customer.optBoolean("excluded", false)) {
                    continue;
                }
                String name = customer.optString("name", "").trim();
                if (name.isEmpty()) {
                    name = "Sans nom";
                }
                String line = customer.optString("phoneNumber", "")
                    + " - " + name
                    + " (" + customer.optInt("callCount", 0) + " appels / "
                    + customer.optInt("smsSentCount", 0) + " SMS)";
                canvas.drawText(truncate(line, 82), 28, y, body);
                y += 20;
                displayed++;
                if (displayed >= 28) {
                    break;
                }
            }
            if (displayed == 0) {
                canvas.drawText("Aucun appel enregistré pour le moment.", 28, y, body);
            }

            document.finishPage(page);
            File file = new File(getContext().getCacheDir(), "EngineerBurger_Rapport.pdf");
            try (FileOutputStream output = new FileOutputStream(file)) {
                document.writeTo(output);
            }
            shareFile(call, file, "application/pdf");
        } catch (Exception exception) {
            call.reject("Impossible de créer le rapport PDF.", exception);
        } finally {
            document.close();
        }
    }

    @PluginMethod
    public void syncAutomationData(PluginCall call) {
        JSObject settings = call.getObject("settings");
        JSArray customers = call.getArray("customers");
        if (settings == null || customers == null) {
            call.reject("Les paramètres et les clients sont requis pour synchroniser l'automatisation.");
            return;
        }

        boolean enabled = settings.getBoolean("autoSmsEnabled", false);
        getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_AUTOMATION_SETTINGS, settings.toString())
            .putString(KEY_AUTOMATION_CUSTOMERS, customers.toString())
            .apply();

        WorkManager workManager = WorkManager.getInstance(getContext());
        if (!enabled) {
            workManager.cancelUniqueWork(FOLLOW_UP_WORK_NAME);
            call.resolve(new JSObject().put("scheduled", false));
            return;
        }

        if (!hasPermission(Manifest.permission.SEND_SMS) || !hasPermission(Manifest.permission.READ_PHONE_STATE)) {
            workManager.cancelUniqueWork(FOLLOW_UP_WORK_NAME);
            call.resolve(
                new JSObject()
                    .put("scheduled", false)
                    .put("error", "Accordez les autorisations Téléphone et SMS pour activer l'envoi automatique.")
            );
            return;
        }

        PeriodicWorkRequest request = new PeriodicWorkRequest.Builder(
            SmsFollowUpWorker.class,
            30,
            TimeUnit.MINUTES
        ).build();
        workManager.enqueueUniquePeriodicWork(
            FOLLOW_UP_WORK_NAME,
            ExistingPeriodicWorkPolicy.UPDATE,
            request
        );
        call.resolve(new JSObject().put("scheduled", true));
    }

    @PermissionCallback
    private void permissionsResult(PluginCall call) {
        int index = call.getInt("allPermissionIndex", -1);
        if (index >= 0) {
            requestNextPermission(call, index + 1);
            return;
        }
        call.resolve(permissionSnapshot());
    }

    @ActivityCallback
    private void defaultDialerResult(PluginCall call, androidx.activity.result.ActivityResult result) {
        if (call.getBoolean("requestAllPermissions", false)) {
            requestNextPermission(call, 0);
            return;
        }
        call.resolve(permissionSnapshot());
    }

    private void requestDefaultDialer(PluginCall call) {
        if (isDefaultDialer()) {
            if (call.getBoolean("requestAllPermissions", false)) {
                requestNextPermission(call, 0);
            } else {
                call.resolve(permissionSnapshot());
            }
            return;
        }
        try {
            Intent intent;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                RoleManager roleManager = getContext().getSystemService(RoleManager.class);
                if (roleManager == null || !roleManager.isRoleAvailable(RoleManager.ROLE_DIALER)) {
                    call.reject("Le rôle Téléphone par défaut n'est pas disponible sur cet appareil.");
                    return;
                }
                intent = roleManager.createRequestRoleIntent(RoleManager.ROLE_DIALER);
            } else {
                intent = new Intent(TelecomManager.ACTION_CHANGE_DEFAULT_DIALER);
                intent.putExtra(TelecomManager.EXTRA_CHANGE_DEFAULT_DIALER_PACKAGE_NAME, getContext().getPackageName());
            }
            startActivityForResult(call, intent, "defaultDialerResult");
        } catch (Exception exception) {
            call.reject("Impossible de demander le rôle Téléphone par défaut.", exception);
        }
    }

    private void requestNextPermission(PluginCall call, int index) {
        String[] permissions = {
            "readCallLog",
            "readPhoneState",
            "callPhone",
            "answerPhoneCalls",
            "sendSms",
            "postNotifications"
        };
        while (index < permissions.length
            && "postNotifications".equals(permissions[index])
            && Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            index++;
        }
        if (index < permissions.length && "readCallLog".equals(permissions[index]) && !isDefaultDialer()) {
            index++;
        }
        if (index >= permissions.length) {
            call.resolve(permissionSnapshot());
            return;
        }
        call.getData().put("allPermissionIndex", index);
        requestPermissionForAlias(permissions[index], call, "permissionsResult");
    }

    private JSObject permissionSnapshot() {
        JSObject permissions = new JSObject();
        permissions.put("defaultDialer", isDefaultDialer());
        permissions.put("readCallLog", hasPermission(Manifest.permission.READ_CALL_LOG));
        permissions.put("readPhoneState", hasPermission(Manifest.permission.READ_PHONE_STATE));
        permissions.put("callPhone", hasPermission(Manifest.permission.CALL_PHONE));
        permissions.put("answerPhoneCalls", Build.VERSION.SDK_INT < Build.VERSION_CODES.O || hasPermission(Manifest.permission.ANSWER_PHONE_CALLS));
        permissions.put("sendSms", hasPermission(Manifest.permission.SEND_SMS));
        permissions.put("postNotifications", areNotificationsAllowed());
        return permissions;
    }

    private boolean isKnownPermissionAlias(String alias) {
        return "readCallLog".equals(alias)
            || "readPhoneState".equals(alias)
            || "callPhone".equals(alias)
            || "answerPhoneCalls".equals(alias)
            || "sendSms".equals(alias)
            || "postNotifications".equals(alias);
    }

    private boolean hasPermission(String permission) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
            && Manifest.permission.POST_NOTIFICATIONS.equals(permission)) {
            return ContextCompat.checkSelfPermission(getContext(), permission) == PackageManager.PERMISSION_GRANTED;
        }
        if (Manifest.permission.POST_NOTIFICATIONS.equals(permission)
            && Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            return areNotificationsAllowed();
        }
        return ContextCompat.checkSelfPermission(getContext(), permission) == PackageManager.PERMISSION_GRANTED;
    }

    private boolean isDefaultDialer() {
        TelecomManager telecomManager = getContext().getSystemService(TelecomManager.class);
        return telecomManager != null && getContext().getPackageName().equals(telecomManager.getDefaultDialerPackage());
    }

    private boolean areNotificationsAllowed() {
        if (!NotificationManagerCompat.from(getContext()).areNotificationsEnabled()) {
            return false;
        }
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU
            || hasPermission(Manifest.permission.POST_NOTIFICATIONS);
    }

    private JSArray readSimCards() throws JSONException {
        JSArray sims = new JSArray();
        if (!hasPermission(Manifest.permission.READ_PHONE_STATE)) {
            return sims;
        }

        SubscriptionManager manager = getContext().getSystemService(SubscriptionManager.class);
        if (manager == null) {
            return sims;
        }

        List<SubscriptionInfo> subscriptions;
        try {
            subscriptions = manager.getActiveSubscriptionInfoList();
        } catch (SecurityException exception) {
            throw new IllegalStateException("Impossible de lire les cartes SIM malgré l'autorisation accordée.", exception);
        }
        if (subscriptions == null) {
            return sims;
        }

        subscriptions = new java.util.ArrayList<>(subscriptions);
        Collections.sort(subscriptions, (left, right) -> Integer.compare(left.getSimSlotIndex(), right.getSimSlotIndex()));
        for (SubscriptionInfo subscription : subscriptions) {
            int slotIndex = Math.max(0, subscription.getSimSlotIndex());
            String carrier = subscription.getCarrierName() == null
                ? "Opérateur"
                : subscription.getCarrierName().toString();
            JSObject sim = new JSObject();
            sim.put("id", subscription.getSubscriptionId());
            sim.put("slotIndex", slotIndex);
            sim.put("slotLabel", "SIM " + (slotIndex + 1));
            sim.put("carrierName", carrier);
            sim.put("numberHint", "");
            sims.put(sim);
        }
        return sims;
    }

    private JSArray readCallHistory() throws JSONException {
        JSArray calls = new JSArray();
        if (!hasPermission(Manifest.permission.READ_CALL_LOG)) {
            return calls;
        }

        long since = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getLong(KEY_CALLS_SINCE, 0L);
        if (since == 0L) {
            since = System.currentTimeMillis();
            getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putLong(KEY_CALLS_SINCE, since)
                .apply();
        }

        String[] projection = {
            CallLog.Calls._ID,
            CallLog.Calls.NUMBER,
            CallLog.Calls.TYPE,
            CallLog.Calls.DATE,
            CallLog.Calls.PHONE_ACCOUNT_ID
        };
        String selection = CallLog.Calls.DATE + " >= ?";
        String[] selectionArgs = { String.valueOf(since) };
        String sortOrder = CallLog.Calls.DATE + " DESC";

        try (Cursor cursor = getContext().getContentResolver().query(
            CallLog.Calls.CONTENT_URI,
            projection,
            selection,
            selectionArgs,
            sortOrder
        )) {
            if (cursor == null) {
                throw new IllegalStateException("Android n'a pas retourné le journal des appels.");
            }

            int idIndex = cursor.getColumnIndexOrThrow(CallLog.Calls._ID);
            int numberIndex = cursor.getColumnIndexOrThrow(CallLog.Calls.NUMBER);
            int typeIndex = cursor.getColumnIndexOrThrow(CallLog.Calls.TYPE);
            int dateIndex = cursor.getColumnIndexOrThrow(CallLog.Calls.DATE);
            int accountIndex = cursor.getColumnIndex(CallLog.Calls.PHONE_ACCOUNT_ID);
            while (cursor.moveToNext()) {
                String phoneNumber = cursor.getString(numberIndex);
                if (phoneNumber == null || phoneNumber.trim().isEmpty()) {
                    continue;
                }
                long timestamp = cursor.getLong(dateIndex);
                JSObject event = new JSObject();
                event.put("id", "android-call-" + cursor.getLong(idIndex));
                event.put("phoneNumber", phoneNumber);
                event.put("direction", directionForCallType(cursor.getInt(typeIndex)));
                event.put("simSlotLabel", resolveSimLabel(
                    getContext(),
                    accountIndex < 0 ? "" : cursor.getString(accountIndex)
                ));
                event.put("occurredAt", Instant.ofEpochMilli(timestamp).toString());
                event.put("hour", java.time.ZonedDateTime.ofInstant(Instant.ofEpochMilli(timestamp), java.time.ZoneId.systemDefault()).getHour());
                calls.put(event);
            }
        } catch (SecurityException exception) {
            throw new IllegalStateException("L'autorisation de lecture du journal d'appels a été révoquée.", exception);
        }
        return calls;
    }

    private String directionForCallType(int type) {
        if (type == CallLog.Calls.OUTGOING_TYPE) {
            return "outgoing";
        }
        if (type == CallLog.Calls.MISSED_TYPE
            || type == CallLog.Calls.REJECTED_TYPE
            || type == CallLog.Calls.BLOCKED_TYPE) {
            return "missed";
        }
        return "incoming";
    }

    public static String resolveSimLabel(Context context, String accountId) {
        if (accountId != null
            && !accountId.isEmpty()
            && ContextCompat.checkSelfPermission(context, Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED) {
            try {
                SubscriptionManager manager = context.getSystemService(SubscriptionManager.class);
                List<SubscriptionInfo> subscriptions = manager == null ? null : manager.getActiveSubscriptionInfoList();
                if (subscriptions != null) {
                    for (SubscriptionInfo subscription : subscriptions) {
                        boolean matchesSubscription = accountId.contains(
                            String.valueOf(subscription.getSubscriptionId())
                        );
                        boolean matchesIccId = subscription.getIccId() != null
                            && accountId.contains(subscription.getIccId());
                        if (matchesSubscription || matchesIccId) {
                            return "SIM " + (subscription.getSimSlotIndex() + 1);
                        }
                    }
                }
            } catch (SecurityException ignored) {
                // The call log can still be displayed without carrier metadata.
            }
        }
        return "SIM 1";
    }

    private PhoneAccountHandle findPhoneAccount(int subscriptionId) {
        if (subscriptionId < 0) {
            return null;
        }
        TelecomManager telecomManager = getContext().getSystemService(TelecomManager.class);
        if (telecomManager == null) {
            return null;
        }
        try {
            List<PhoneAccountHandle> accounts = telecomManager.getCallCapablePhoneAccounts();
            SubscriptionManager manager = getContext().getSystemService(SubscriptionManager.class);
            List<SubscriptionInfo> subscriptions = manager == null ? null : manager.getActiveSubscriptionInfoList();
            for (PhoneAccountHandle account : accounts) {
                if (account.getId().contains(String.valueOf(subscriptionId))) {
                    return account;
                }
                if (subscriptions != null) {
                    for (SubscriptionInfo subscription : subscriptions) {
                        if (subscription.getSubscriptionId() == subscriptionId
                            && subscription.getIccId() != null
                            && account.getId().contains(subscription.getIccId())) {
                            return account;
                        }
                    }
                }
            }
        } catch (SecurityException ignored) {
            // Android will show its SIM chooser if no account can be resolved.
        }
        return null;
    }

    private JSArray readSavedSmsLogs() throws JSONException {
        String rawLogs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getString(KEY_SMS_LOGS, "[]");
        JSONArray saved = new JSONArray(rawLogs);
        JSArray logs = new JSArray();
        for (int index = 0; index < saved.length(); index++) {
            JSONObject item = saved.optJSONObject(index);
            if (item != null) {
                logs.put(JSObject.fromJSONObject(item));
            }
        }
        return logs;
    }

    private void appendPendingDialIntent(JSObject result) {
        android.content.SharedPreferences preferences = getContext()
            .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        boolean openDialpad = preferences.getBoolean(KEY_PENDING_DIALPAD, false);
        String phoneNumber = preferences.getString(KEY_PENDING_DIAL_NUMBER, "");
        result.put("openDialpad", openDialpad);
        result.put("pendingDialNumber", phoneNumber);
        if (openDialpad) {
            preferences.edit()
                .remove(KEY_PENDING_DIALPAD)
                .remove(KEY_PENDING_DIAL_NUMBER)
                .apply();
        }
    }

    private boolean isWidgetPinned() {
        AppWidgetManager manager = AppWidgetManager.getInstance(getContext());
        int[] widgetIds = manager.getAppWidgetIds(
            new ComponentName(getContext(), EngineerBurgerWidgetProvider.class)
        );
        return widgetIds.length > 0;
    }

    private void shareFile(PluginCall call, String content, String fileName, String mimeType) {
        File file = new File(getContext().getCacheDir(), fileName);
        try (FileOutputStream output = new FileOutputStream(file)) {
            output.write(content.getBytes(StandardCharsets.UTF_8));
            shareFile(call, file, mimeType);
        } catch (Exception exception) {
            call.reject("Impossible de préparer le fichier à partager.", exception);
        }
    }

    private void shareFile(PluginCall call, File file, String mimeType) {
        try {
            Uri uri = FileProvider.getUriForFile(
                getContext(),
                getContext().getPackageName() + ".fileprovider",
                file
            );
            Intent share = new Intent(Intent.ACTION_SEND);
            share.setType(mimeType);
            share.putExtra(Intent.EXTRA_STREAM, uri);
            share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent chooser = Intent.createChooser(share, "Partager le fichier Engineer Burger");
            chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(chooser);
            call.resolve();
        } catch (Exception exception) {
            call.reject("Impossible d'ouvrir le partage Android.", exception);
        }
    }

    private int countSmsWithStatus(JSArray logs, String status) {
        int count = 0;
        for (int index = 0; index < logs.length(); index++) {
            JSONObject log = logs.optJSONObject(index);
            if (log != null && status.equals(log.optString("status", ""))) {
                count++;
            }
        }
        return count;
    }

    private List<JSONObject> jsonObjects(JSArray values) {
        List<JSONObject> items = new java.util.ArrayList<>();
        for (int index = 0; index < values.length(); index++) {
            JSONObject item = values.optJSONObject(index);
            if (item != null) {
                items.add(item);
            }
        }
        return items;
    }

    private String truncate(String value, int maxLength) {
        return value.length() <= maxLength ? value : value.substring(0, maxLength - 1) + "...";
    }
}
