package com.mainstaydrink.pos;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import androidx.core.content.ContextCompat;

public class PosServiceRestartReceiver extends BroadcastReceiver {
    public static final String ACTION_RESTART_BG = "com.mainstaydrink.pos.RESTART_BG";
    private static final String PREFS_NAME = "mainstay_pos_prefs";
    private static final String KEY_BG_ENABLED = "pos_bg_enabled";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null) return;
        String action = intent != null ? intent.getAction() : null;
        if (!Intent.ACTION_BOOT_COMPLETED.equals(action)
                && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
                && !ACTION_RESTART_BG.equals(action)) {
            return;
        }
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        if (!prefs.getBoolean(KEY_BG_ENABLED, true)) {
            return;
        }
        try {
            Intent svc = new Intent(context, PosBackgroundService.class);
            svc.setAction(PosBackgroundService.ACTION_START);
            ContextCompat.startForegroundService(context, svc);
        } catch (Exception ignored) {
            // Android 12+ dapat membatasi startForegroundService dari background dalam kondisi tertentu.
        }
    }
}
