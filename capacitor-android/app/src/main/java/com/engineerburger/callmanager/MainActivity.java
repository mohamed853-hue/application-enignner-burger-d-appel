package com.engineerburger.callmanager;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(EngineerBurgerPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        saveDialIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        saveDialIntent(intent);
        if (getBridge() != null) {
            getBridge().triggerWindowJSEvent("engineerBurgerIntent");
        }
    }

    private void saveDialIntent(Intent intent) {
        if (intent == null) {
            return;
        }
        String action = intent.getAction();
        Uri data = intent.getData();
        boolean openDialpad = Intent.ACTION_CALL_BUTTON.equals(action)
            || Intent.ACTION_DIAL.equals(action) && (data == null || data.getSchemeSpecificPart() == null);
        String phoneNumber = data == null ? "" : data.getSchemeSpecificPart();
        if (!openDialpad && (phoneNumber == null || phoneNumber.isEmpty())) {
            return;
        }
        getSharedPreferences("engineer_burger_native", MODE_PRIVATE)
            .edit()
            .putBoolean("pending_dialpad", true)
            .putString("pending_dial_number", phoneNumber == null ? "" : phoneNumber)
            .apply();
    }
}
