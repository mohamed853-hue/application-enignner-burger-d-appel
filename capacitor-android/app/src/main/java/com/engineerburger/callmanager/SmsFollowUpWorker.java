package com.engineerburger.callmanager;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.telephony.SmsManager;
import android.telephony.SubscriptionInfo;
import android.telephony.SubscriptionManager;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

public class SmsFollowUpWorker extends Worker {
    private static final String TAG = "EngineerBurgerSmsWorker";
    private static final String PREFS_NAME = "engineer_burger_native";
    private static final String KEY_SETTINGS = "automation_settings";
    private static final String KEY_CUSTOMERS = "automation_customers";
    private static final String KEY_SMS_LOGS = "sms_logs";

    public SmsFollowUpWorker(@NonNull Context context, @NonNull WorkerParameters parameters) {
        super(context, parameters);
    }

    @NonNull
    @Override
    public Result doWork() {
        Context context = getApplicationContext();
        if (ContextCompat.checkSelfPermission(context, Manifest.permission.SEND_SMS) != PackageManager.PERMISSION_GRANTED
            || ContextCompat.checkSelfPermission(context, Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED) {
            Log.e(TAG, "Cycle SMS annulé : autorisations SMS ou Téléphone manquantes.");
            return Result.failure();
        }

        try {
            android.content.SharedPreferences preferences = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            JSONObject settings = new JSONObject(preferences.getString(KEY_SETTINGS, "{}"));
            if (!settings.optBoolean("autoSmsEnabled", false)) {
                return Result.success();
            }

            JSONArray customers = new JSONArray(preferences.getString(KEY_CUSTOMERS, "[]"));
            JSONArray logs = new JSONArray(preferences.getString(KEY_SMS_LOGS, "[]"));
            SubscriptionInfo sim = findSelectedSim(context, settings.optInt("selectedSimId", -1));
            if (sim == null) {
                Log.w(TAG, "Cycle SMS reporté : aucune carte SIM active.");
                return Result.retry();
            }

            long now = System.currentTimeMillis();
            int delayHours = Math.max(0, settings.optInt("delayHours", 24));
            int cooldownDays = Math.max(0, settings.optInt("cooldownDays", 7));
            int batchLimit = Math.max(1, settings.optInt("batchLimit", 20));
            List<JSONObject> eligible = new ArrayList<>();

            for (int index = 0; index < customers.length(); index++) {
                JSONObject customer = customers.optJSONObject(index);
                if (customer == null || customer.optBoolean("excluded", false)) {
                    continue;
                }
                String phoneNumber = customer.optString("phoneNumber", "").trim();
                long lastCallAt = parseTimestamp(customer.optString("lastCallAt", ""));
                long lastSmsAt = Math.max(
                    parseTimestamp(customer.optString("lastSmsAt", "")),
                    latestSuccessfulSms(logs, phoneNumber)
                );
                if (phoneNumber.isEmpty() || lastCallAt <= 0L) {
                    continue;
                }
                if (now - lastCallAt < delayHours * 60L * 60L * 1000L) {
                    continue;
                }
                if (lastSmsAt > 0L && now - lastSmsAt < cooldownDays * 24L * 60L * 60L * 1000L) {
                    continue;
                }
                eligible.add(customer);
            }

            Collections.sort(eligible, new Comparator<JSONObject>() {
                @Override
                public int compare(JSONObject left, JSONObject right) {
                    long leftSms = Math.max(
                        parseTimestamp(left.optString("lastSmsAt", "")),
                        latestSuccessfulSms(logs, left.optString("phoneNumber", ""))
                    );
                    long rightSms = Math.max(
                        parseTimestamp(right.optString("lastSmsAt", "")),
                        latestSuccessfulSms(logs, right.optString("phoneNumber", ""))
                    );
                    if ((leftSms == 0L) != (rightSms == 0L)) {
                        return leftSms == 0L ? -1 : 1;
                    }
                    return Integer.compare(right.optInt("callCount", 0), left.optInt("callCount", 0));
                }
            });

            SmsManager smsManager = SmsManager.getSmsManagerForSubscriptionId(sim.getSubscriptionId());
            int count = Math.min(batchLimit, eligible.size());
            for (int index = 0; index < count; index++) {
                JSONObject customer = eligible.get(index);
                String phoneNumber = customer.optString("phoneNumber", "");
                String customerName = customer.optString("name", "").trim();
                String message = buildMessage(settings, customerName);
                String status = "Sent";
                String error = "";
                if (message.isEmpty()) {
                    status = "Failed";
                    error = "Le modèle SMS est vide.";
                } else {
                    try {
                        ArrayList<String> parts = smsManager.divideMessage(message);
                        if (parts != null && parts.size() > 1) {
                            smsManager.sendMultipartTextMessage(phoneNumber, null, parts, null, null);
                        } else {
                            smsManager.sendTextMessage(phoneNumber, null, message, null, null);
                        }
                    } catch (Exception exception) {
                        status = "Failed";
                        error = exception.getMessage() == null ? "Échec de l'envoi SMS." : exception.getMessage();
                    }
                }

                JSONObject log = new JSONObject();
                log.put("id", "native-sms-" + UUID.randomUUID());
                log.put("customerId", customer.optString("id", ""));
                log.put("phoneNumber", phoneNumber);
                log.put("customerName", customerName);
                log.put("messageText", message);
                log.put("simSlotLabel", "SIM " + (sim.getSimSlotIndex() + 1));
                log.put("simCarrier", sim.getCarrierName() == null ? "" : sim.getCarrierName().toString());
                log.put("sentAt", Instant.ofEpochMilli(System.currentTimeMillis()).toString());
                log.put("status", status);
                log.put("errorDetail", error);
                logs.put(log);
                preferences.edit().putString(KEY_SMS_LOGS, logs.toString()).commit();
            }
            return Result.success();
        } catch (JSONException exception) {
            Log.e(TAG, "Les données d'automatisation SMS sont illisibles.", exception);
            return Result.failure();
        } catch (SecurityException exception) {
            Log.e(TAG, "Une autorisation Android nécessaire à l'automatisation a été révoquée.", exception);
            return Result.failure();
        } catch (Exception exception) {
            Log.e(TAG, "Échec transitoire du cycle d'automatisation SMS.", exception);
            return Result.retry();
        }
    }

    private SubscriptionInfo findSelectedSim(Context context, int selectedSubscriptionId) {
        SubscriptionManager manager = context.getSystemService(SubscriptionManager.class);
        if (manager == null) {
            return null;
        }
        List<SubscriptionInfo> subscriptions;
        try {
            subscriptions = manager.getActiveSubscriptionInfoList();
        } catch (SecurityException exception) {
            return null;
        }
        if (subscriptions == null || subscriptions.isEmpty()) {
            return null;
        }
        for (SubscriptionInfo subscription : subscriptions) {
            if (subscription.getSubscriptionId() == selectedSubscriptionId) {
                return subscription;
            }
        }
        return subscriptions.get(0);
    }

    private long latestSuccessfulSms(JSONArray logs, String phoneNumber) {
        long latest = 0L;
        for (int index = 0; index < logs.length(); index++) {
            JSONObject log = logs.optJSONObject(index);
            if (log == null
                || !phoneNumber.equals(log.optString("phoneNumber", ""))
                || !"Sent".equals(log.optString("status", ""))) {
                continue;
            }
            latest = Math.max(latest, parseTimestamp(log.optString("sentAt", "")));
        }
        return latest;
    }

    private long parseTimestamp(String value) {
        if (value == null || value.isEmpty()) {
            return 0L;
        }
        try {
            return Instant.parse(value).toEpochMilli();
        } catch (Exception ignored) {
            return 0L;
        }
    }

    private String buildMessage(JSONObject settings, String customerName) {
        String template = settings.optString("messageTemplate", "").trim();
        if (template.isEmpty()) {
            return "";
        }
        boolean appendName = settings.optBoolean("appendNameEnabled", true) && !customerName.isEmpty();
        if (template.contains("{nom}")) {
            if (appendName) {
                return template.replace("{nom}", customerName).replaceAll("\\s{2,}", " ").trim();
            }
            return template.replaceAll("\\s*\\{nom\\}\\s*", " ").replaceAll("\\s+([!?.,])", "$1")
                .replaceAll("\\s{2,}", " ").trim();
        }
        return appendName ? template + " " + customerName : template;
    }
}
