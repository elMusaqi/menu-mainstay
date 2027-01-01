package com.mainstaydrink.pos;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.SystemClock;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;

public class PosBackgroundService extends Service {
    public static final String CHANNEL_ID = "mainstay_pos_bg_priority_v2";
    private static final String LEGACY_CHANNEL_ID = "mainstay_pos_bg_channel";
    public static final String ACTION_START = "com.mainstaydrink.pos.START_BG";
    public static final String ACTION_UPDATE = "com.mainstaydrink.pos.UPDATE_BG";
    public static final String ACTION_STOP = "com.mainstaydrink.pos.STOP_BG";
    public static final String EXTRA_TITLE = "extra_title";
    public static final String EXTRA_BODY = "extra_body";
    private static final int NOTIFICATION_ID = 41001;
    private static final int RESTART_REQ_CODE = 41099;
    private static final String PREFS_NAME = "mainstay_pos_prefs";
    private static final String KEY_BG_ENABLED = "pos_bg_enabled";

    public static volatile boolean isRunning = false;

    private PowerManager.WakeLock wakeLock;
    private WifiManager.WifiLock wifiLock;
    private boolean manualStop = false;

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannel();
        acquireLocks();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            manualStop = true;
            cancelScheduledRestart();
            stopSelfSafely();
            return START_NOT_STICKY;
        }

        manualStop = false;
        acquireLocks();

        String title = (intent != null && intent.getStringExtra(EXTRA_TITLE) != null)
                ? intent.getStringExtra(EXTRA_TITLE)
                : "Mainstay POS Siaga";
        String body = (intent != null && intent.getStringExtra(EXTRA_BODY) != null)
                ? intent.getStringExtra(EXTRA_BODY)
                : "Siap menerima notifikasi pesanan masuk di belakang layar";

        Notification notification = buildNotification(title, body);
        if (intent != null && ACTION_UPDATE.equals(intent.getAction()) && isRunning) {
            try {
                NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (manager != null) {
                    manager.notify(NOTIFICATION_ID, notification);
                }
            } catch (Exception ignored) {
            }
            return START_STICKY;
        }

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ServiceCompat.startForeground(
                        this,
                        NOTIFICATION_ID,
                        notification,
                        ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
                );
            } else {
                startForeground(NOTIFICATION_ID, notification);
            }
            isRunning = true;
        } catch (Exception e) {
            isRunning = false;
            stopSelf();
            return START_NOT_STICKY;
        }

        return START_STICKY;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        super.onTaskRemoved(rootIntent);
        if (!manualStop && isBgEnabledInPrefs()) {
            scheduleRestart(2500L);
        }
    }

    // Sengaja tanpa @Override agar tetap lolos compile pada compileSdkVersion 34 sekaligus tetap terpanggil di Android 15+ (API 35)
    public void onTimeout(int startId, int fgsType) {
        // Android 15+ membatasi durasi dataSync; hentikan dengan rapi dan jadwalkan restart singkat.
        isRunning = false;
        releaseLocks();
        if (!manualStop && isBgEnabledInPrefs()) {
            scheduleRestart(3000L);
        }
        try {
            stopSelf(startId);
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onDestroy() {
        isRunning = false;
        releaseLocks();
        if (!manualStop && isBgEnabledInPrefs()) {
            scheduleRestart(3500L);
        }
        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private boolean isBgEnabledInPrefs() {
        try {
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
            return prefs.getBoolean(KEY_BG_ENABLED, true);
        } catch (Exception ignored) {
            return true;
        }
    }

    private void scheduleRestart(long delayMs) {
        try {
            AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            Intent restartIntent = new Intent(this, PosServiceRestartReceiver.class);
            restartIntent.setAction(PosServiceRestartReceiver.ACTION_RESTART_BG);
            int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                piFlags |= PendingIntent.FLAG_IMMUTABLE;
            }
            PendingIntent pi = PendingIntent.getBroadcast(this, RESTART_REQ_CODE, restartIntent, piFlags);
            long triggerAt = SystemClock.elapsedRealtime() + Math.max(1000L, delayMs);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAt, pi);
            } else {
                am.set(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAt, pi);
            }
        } catch (Exception ignored) {
        }
    }

    private void cancelScheduledRestart() {
        try {
            AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            Intent restartIntent = new Intent(this, PosServiceRestartReceiver.class);
            restartIntent.setAction(PosServiceRestartReceiver.ACTION_RESTART_BG);
            int piFlags = PendingIntent.FLAG_NO_CREATE;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                piFlags |= PendingIntent.FLAG_IMMUTABLE;
            }
            PendingIntent pi = PendingIntent.getBroadcast(this, RESTART_REQ_CODE, restartIntent, piFlags);
            if (pi != null) {
                am.cancel(pi);
                pi.cancel();
            }
        } catch (Exception ignored) {
        }
    }

    private void stopSelfSafely() {
        isRunning = false;
        releaseLocks();
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                stopForeground(STOP_FOREGROUND_REMOVE);
            } else {
                stopForeground(true);
            }
        } catch (Exception ignored) {
        }
        stopSelf();
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager == null) return;
            try {
                manager.deleteNotificationChannel(LEGACY_CHANNEL_ID);
            } catch (Exception ignored) {
            }
            // Prioritas DEFAULT tanpa suara/getar agar tetap tahan lama di belakang layar pada perangkat Android OEM
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "Layanan Siaga Pesanan POS",
                    NotificationManager.IMPORTANCE_DEFAULT
            );
            channel.setDescription("Menjaga aplikasi Mainstay POS tetap siaga menerima notifikasi pesanan saat membuka aplikasi lain.");
            channel.setSound(null, null);
            channel.enableVibration(false);
            channel.setShowBadge(false);
            channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            manager.createNotificationChannel(channel);
        }
    }

    private Notification buildNotification(String title, String body) {
        Intent openIntent = new Intent(this, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            piFlags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent openPendingIntent = PendingIntent.getActivity(this, 0, openIntent, piFlags);

        Intent stopIntent = new Intent(this, PosBackgroundService.class);
        stopIntent.setAction(ACTION_STOP);
        PendingIntent stopPendingIntent = PendingIntent.getService(this, 1, stopIntent, piFlags);

        return new NotificationCompat.Builder(this, CHANNEL_ID)
                .setContentTitle(title)
                .setContentText(body)
                .setSmallIcon(R.drawable.ic_stat_mainstay)
                .setColor(0xFFF59E0B)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setSilent(true)
                .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setCategory(NotificationCompat.CATEGORY_SERVICE)
                .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
                .setContentIntent(openPendingIntent)
                .addAction(0, "Hentikan", stopPendingIntent)
                .build();
    }

    private void acquireLocks() {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null && wakeLock == null) {
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "MainstayPOS::KeepAlive");
                wakeLock.setReferenceCounted(false);
            }
            if (wakeLock != null && !wakeLock.isHeld()) {
                wakeLock.acquire();
            }
        } catch (Exception ignored) {
        }

        try {
            WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (wm != null && wifiLock == null) {
                int mode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
                        ? WifiManager.WIFI_MODE_FULL_LOW_LATENCY
                        : WifiManager.WIFI_MODE_FULL_HIGH_PERF;
                wifiLock = wm.createWifiLock(mode, "MainstayPOS::WifiLock");
                wifiLock.setReferenceCounted(false);
            }
            if (wifiLock != null && !wifiLock.isHeld()) {
                wifiLock.acquire();
            }
        } catch (Exception ignored) {
        }
    }

    private void releaseLocks() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) {
                wakeLock.release();
            }
        } catch (Exception ignored) {
        }
        wakeLock = null;

        try {
            if (wifiLock != null && wifiLock.isHeld()) {
                wifiLock.release();
            }
        } catch (Exception ignored) {
        }
        wifiLock = null;
    }
}
