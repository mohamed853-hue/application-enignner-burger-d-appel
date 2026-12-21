package com.engineerburger.callmanager;

import android.content.Intent;
import android.telecom.Call;
import android.telecom.CallAudioState;
import android.telecom.InCallService;
import android.telecom.VideoProfile;

public class EngineerBurgerInCallService extends InCallService {
    private static Call currentCall;
    private Call.Callback callCallback;

    @Override
    public void onCreate() {
        super.onCreate();
        IncomingCallActivity.setInCallService(this);
    }

    @Override
    public void onCallAdded(Call call) {
        super.onCallAdded(call);
        currentCall = call;
        callCallback = new Call.Callback() {
            @Override
            public void onStateChanged(Call changedCall, int state) {
                super.onStateChanged(changedCall, state);
                IncomingCallActivity.updateCallState(state);
            }
        };
        call.registerCallback(callCallback);

        String number = "Numéro inconnu";
        String simLabel = "SIM 1";
        if (call.getDetails() != null) {
            if (call.getDetails().getHandle() != null
                && call.getDetails().getHandle().getSchemeSpecificPart() != null) {
                number = call.getDetails().getHandle().getSchemeSpecificPart();
            }
            if (call.getDetails().getAccountHandle() != null) {
                simLabel = EngineerBurgerPlugin.resolveSimLabel(
                    this,
                    call.getDetails().getAccountHandle().getId()
                );
            }
        }

        Intent intent = new Intent(this, IncomingCallActivity.class);
        intent.putExtra(IncomingCallActivity.EXTRA_PHONE_NUMBER, number);
        intent.putExtra(IncomingCallActivity.EXTRA_SIM_LABEL, simLabel);
        intent.putExtra(IncomingCallActivity.EXTRA_INITIAL_STATE, call.getState());
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        startActivity(intent);
    }

    @Override
    public void onCallRemoved(Call call) {
        super.onCallRemoved(call);
        if (callCallback != null) {
            try {
                call.unregisterCallback(callCallback);
            } catch (RuntimeException ignored) {
                // The system can remove a call while its callback is being dispatched.
            }
            callCallback = null;
        }
        if (currentCall == call) {
            currentCall = null;
        }
        IncomingCallActivity.updateCallState(Call.STATE_DISCONNECTED);
    }

    @Override
    public void onDestroy() {
        if (IncomingCallActivity.getInCallService() == this) {
            IncomingCallActivity.setInCallService(null);
        }
        super.onDestroy();
    }

    static void answerCurrentCall() {
        if (currentCall != null) {
            currentCall.answer(VideoProfile.STATE_AUDIO_ONLY);
        }
    }

    static void rejectOrHangupCurrentCall() {
        if (currentCall == null) {
            return;
        }
        if (currentCall.getState() == Call.STATE_RINGING) {
            currentCall.reject(false, null);
        } else {
            currentCall.disconnect();
        }
    }

    static void applyMute(boolean muted) {
        if (currentCall != null) {
            EngineerBurgerInCallService service = IncomingCallActivity.getInCallService();
            if (service != null) {
                service.setMuted(muted);
            }
        }
    }

    static void setSpeakerEnabled(boolean enabled) {
        EngineerBurgerInCallService service = IncomingCallActivity.getInCallService();
        if (service != null) {
            service.setAudioRoute(enabled ? CallAudioState.ROUTE_SPEAKER : CallAudioState.ROUTE_EARPIECE);
        }
    }
}
