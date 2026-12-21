package com.engineerburger.callmanager;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.lang.ref.WeakReference;

public class IncomingCallActivity extends Activity {
    static final String EXTRA_PHONE_NUMBER = "phone_number";
    static final String EXTRA_SIM_LABEL = "sim_label";
    static final String EXTRA_INITIAL_STATE = "initial_state";

    private static WeakReference<IncomingCallActivity> currentActivity = new WeakReference<>(null);
    private static WeakReference<EngineerBurgerInCallService> currentService = new WeakReference<>(null);

    private final Handler handler = new Handler(Looper.getMainLooper());
    private TextView simLabel;
    private TextView statusLabel;
    private Button answerButton;
    private Button rejectButton;
    private boolean connected;
    private long connectedAt;
    private Runnable timer;

    static void setInCallService(EngineerBurgerInCallService service) {
        currentService = new WeakReference<>(service);
    }

    static EngineerBurgerInCallService getInCallService() {
        return currentService.get();
    }

    static void updateCallState(int state) {
        IncomingCallActivity activity = currentActivity.get();
        if (activity != null) {
            activity.runOnUiThread(() -> activity.renderCallState(state));
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        currentActivity = new WeakReference<>(this);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        } else {
            getWindow().addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                    | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
                    | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
            );
        }
        buildScreen();
        bindIntent(getIntent());
    }

    @Override
    protected void onNewIntent(android.content.Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        bindIntent(intent);
    }

    @Override
    protected void onDestroy() {
        if (currentActivity.get() == this) {
            currentActivity.clear();
        }
        if (timer != null) {
            handler.removeCallbacks(timer);
        }
        super.onDestroy();
    }

    private void buildScreen() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER_HORIZONTAL);
        root.setPadding(dp(24), dp(40), dp(24), dp(32));
        root.setBackgroundColor(Color.rgb(249, 246, 240));

        simLabel = new TextView(this);
        simLabel.setText("SIM 1");
        simLabel.setTextColor(Color.rgb(140, 94, 0));
        simLabel.setTextSize(13);
        simLabel.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        simLabel.setPadding(dp(14), dp(7), dp(14), dp(7));
        simLabel.setBackground(rounded(0xFFFFF6DC, 0xFFFFB800));
        root.addView(simLabel, wrapParams(0, 0, 0, dp(32)));

        TextView brand = new TextView(this);
        brand.setText("Engineer Burger | المهندس برغر");
        brand.setTextColor(Color.rgb(30, 27, 24));
        brand.setTextSize(16);
        brand.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        brand.setGravity(Gravity.CENTER);
        root.addView(brand, wrapParams(0, 0, 0, dp(22)));

        statusLabel = new TextView(this);
        statusLabel.setTextColor(Color.rgb(140, 94, 0));
        statusLabel.setTextSize(15);
        statusLabel.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        statusLabel.setGravity(Gravity.CENTER);
        root.addView(statusLabel, wrapParams(0, 0, 0, dp(18)));

        TextView phone = new TextView(this);
        phone.setText(getIntent().getStringExtra(EXTRA_PHONE_NUMBER));
        phone.setTextColor(Color.rgb(30, 27, 24));
        phone.setTextSize(28);
        phone.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        phone.setGravity(Gravity.CENTER);
        root.addView(phone, wrapParams(0, 0, 0, dp(24)));

        answerButton = actionButton("Répondre | رد", 0xFF16A34A, Color.WHITE);
        answerButton.setOnClickListener(view -> EngineerBurgerInCallService.answerCurrentCall());
        root.addView(answerButton, fullWidthParams(dp(58), 0, 0, dp(12)));

        rejectButton = actionButton("Refuser | رفض", 0xFFDC2626, Color.WHITE);
        rejectButton.setOnClickListener(view -> EngineerBurgerInCallService.rejectOrHangupCurrentCall());
        root.addView(rejectButton, fullWidthParams(dp(58), 0, 0, dp(18)));

        Button muteButton = actionButton("Muet | كتم", 0xFFFFFFFF, 0xFF1E1B18);
        muteButton.setOnClickListener(view -> {
            muteButton.setSelected(!muteButton.isSelected());
            EngineerBurgerInCallService.applyMute(muteButton.isSelected());
        });
        root.addView(muteButton, fullWidthParams(dp(48), 0, 0, dp(10)));

        Button speakerButton = actionButton("Haut-parleur | مكبر", 0xFFFFFFFF, 0xFF1E1B18);
        speakerButton.setOnClickListener(view -> {
            speakerButton.setSelected(!speakerButton.isSelected());
            EngineerBurgerInCallService.setSpeakerEnabled(speakerButton.isSelected());
        });
        root.addView(speakerButton, fullWidthParams(dp(48), 0, 0, 0));

        setContentView(root);
    }

    private void bindIntent(android.content.Intent intent) {
        if (intent == null) {
            return;
        }
        simLabel.setText(intent.getStringExtra(EXTRA_SIM_LABEL) == null ? "SIM 1" : intent.getStringExtra(EXTRA_SIM_LABEL));
        renderCallState(intent.getIntExtra(EXTRA_INITIAL_STATE, android.telecom.Call.STATE_RINGING));
    }

    private void renderCallState(int state) {
        if (statusLabel == null || answerButton == null || rejectButton == null) {
            return;
        }
        if (state == android.telecom.Call.STATE_RINGING) {
            statusLabel.setText("Appel entrant… | مكالمة واردة…");
            answerButton.setVisibility(View.VISIBLE);
            rejectButton.setText("Refuser | رفض");
            return;
        }
        if (state == android.telecom.Call.STATE_DIALING || state == android.telecom.Call.STATE_CONNECTING) {
            statusLabel.setText("Appel en cours… | جارٍ الاتصال…");
            answerButton.setVisibility(View.GONE);
            rejectButton.setText("Raccrocher | إنهاء");
            return;
        }
        if (state == android.telecom.Call.STATE_ACTIVE) {
            statusLabel.setText("Communication active | مكالمة جارية");
            answerButton.setVisibility(View.GONE);
            rejectButton.setText("Raccrocher | إنهاء");
            if (!connected) {
                connected = true;
                connectedAt = System.currentTimeMillis();
                startTimer();
            }
            return;
        }
        if (state == android.telecom.Call.STATE_DISCONNECTED) {
            statusLabel.setText("Appel terminé | انتهت المكالمة");
            answerButton.setVisibility(View.GONE);
            handler.postDelayed(() -> {
                if (!isFinishing()) {
                    finish();
                }
            }, 900);
        }
    }

    private void startTimer() {
        timer = new Runnable() {
            @Override
            public void run() {
                if (connected && statusLabel != null) {
                    long elapsed = (System.currentTimeMillis() - connectedAt) / 1000L;
                    statusLabel.setText(String.format("Communication active | %02d:%02d", elapsed / 60L, elapsed % 60L));
                    handler.postDelayed(this, 1000L);
                }
            }
        };
        handler.post(timer);
    }

    private Button actionButton(String text, int backgroundColor, int textColor) {
        Button button = new Button(this);
        button.setText(text);
        button.setTextSize(14);
        button.setAllCaps(false);
        button.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        button.setTextColor(textColor);
        button.setBackground(rounded(backgroundColor, backgroundColor));
        return button;
    }

    private GradientDrawable rounded(int fillColor, int strokeColor) {
        GradientDrawable drawable = new GradientDrawable();
        drawable.setColor(fillColor);
        drawable.setCornerRadius(dp(28));
        drawable.setStroke(dp(1), strokeColor);
        return drawable;
    }

    private LinearLayout.LayoutParams wrapParams(int left, int top, int right, int bottom) {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        params.setMargins(left, top, right, bottom);
        return params;
    }

    private LinearLayout.LayoutParams fullWidthParams(int height, int left, int right, int bottom) {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            height
        );
        params.setMargins(left, 0, right, bottom);
        return params;
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
