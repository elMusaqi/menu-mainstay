package com.mainstaydrink.pos;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothSocket;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

public class PosBridge {
    private static final UUID SPP_UUID = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
    private final MainActivity activity;
    private final WebView mainWebView;
    private final ExecutorService ioExecutor = Executors.newSingleThreadExecutor();
    private final AtomicBoolean apkDownloadInProgress = new AtomicBoolean(false);
    private WebView offscreenPrintWebView;

    public PosBridge(MainActivity activity, WebView mainWebView) {
        this.activity = activity;
        this.mainWebView = mainWebView;
    }

    @JavascriptInterface
    public String getAppInfo() {
        JSONObject info = new JSONObject();
        try {
            PackageInfo pi = activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0);
            info.put("isAndroidApk", true);
            info.put("packageName", activity.getPackageName());
            info.put("versionName", pi.versionName != null ? pi.versionName : "1.0");
            info.put("versionCode", Build.VERSION.SDK_INT >= Build.VERSION_CODES.P ? pi.getLongVersionCode() : pi.versionCode);
            info.put("sdkInt", Build.VERSION.SDK_INT);
            info.put("backgroundRunning", PosBackgroundService.isRunning);
            info.put("ignoringBatteryOptimizations", isIgnoringBatteryOptimizations());
            info.put("online", isNetworkConnected());
            info.put("bluetoothEnabled", isBluetoothEnabled());
            info.put("keepScreenOn", isKeepScreenOn());
        } catch (Exception ignored) {
        }
        return info.toString();
    }

    @JavascriptInterface
    public void printCurrentPage(String jobName) {
        final String safeJob = (jobName != null && !jobName.trim().isEmpty()) ? jobName.trim() : "Mainstay POS Struk";
        activity.runOnUiThread(() -> {
            try {
                PrintManager printManager = (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
                if (printManager == null || mainWebView == null) {
                    toast("Layanan cetak Android tidak tersedia.");
                    return;
                }
                PrintDocumentAdapter adapter = mainWebView.createPrintDocumentAdapter(safeJob);
                PrintAttributes attrs = new PrintAttributes.Builder()
                        .setColorMode(PrintAttributes.COLOR_MODE_MONOCHROME)
                        .build();
                printManager.print(safeJob, adapter, attrs);
            } catch (Exception e) {
                toast("Gagal membuka cetak: " + e.getMessage());
            }
        });
    }

    @JavascriptInterface
    public void printHtml(String htmlContent, String jobName, String mode) {
        final String safeJob = (jobName != null && !jobName.trim().isEmpty()) ? jobName.trim() : "Mainstay POS Struk";
        final String safeHtml = htmlContent != null ? htmlContent : "";
        final boolean isA4 = "a4".equalsIgnoreCase(mode);
        activity.runOnUiThread(() -> {
            try {
                WebView printView = new WebView(activity);
                WebSettings ws = printView.getSettings();
                ws.setJavaScriptEnabled(false);
                ws.setAllowFileAccess(true);
                ws.setLoadsImagesAutomatically(true);
                ws.setUseWideViewPort(true);
                ws.setLoadWithOverviewMode(true);
                printView.setWebViewClient(new WebViewClient() {
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                        return false;
                    }

                    @Override
                    public void onPageFinished(WebView view, String url) {
                        try {
                            PrintManager printManager = (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
                            if (printManager == null) {
                                toast("Layanan cetak Android tidak tersedia.");
                                return;
                            }
                            PrintDocumentAdapter adapter = view.createPrintDocumentAdapter(safeJob);
                            PrintAttributes.Builder builder = new PrintAttributes.Builder();
                            if (isA4) {
                                builder.setMediaSize(PrintAttributes.MediaSize.ISO_A4);
                            } else {
                                // Roll 58mm/80mm default friendly thermal media size
                                builder.setMediaSize(new PrintAttributes.MediaSize("THERMAL_ROLL", "Thermal 58/80mm", 2283, 11811));
                                builder.setMinMargins(PrintAttributes.Margins.NO_MARGINS);
                            }
                            printManager.print(safeJob, adapter, builder.build());
                        } catch (Exception e) {
                            toast("Gagal mencetak dokumen: " + e.getMessage());
                        } finally {
                            offscreenPrintWebView = view;
                        }
                    }
                });
                offscreenPrintWebView = printView;
                printView.loadDataWithBaseURL("https://localhost/", safeHtml, "text/html", "UTF-8", null);
            } catch (Exception e) {
                toast("Gagal menyiapkan halaman cetak: " + e.getMessage());
            }
        });
    }

    @SuppressLint("MissingPermission")
    @JavascriptInterface
    public String listPairedBluetoothPrinters() {
        JSONArray result = new JSONArray();
        try {
            if (!hasBluetoothConnectPermission()) {
                activity.runOnUiThread(activity::requestAllPosPermissions);
                return result.toString();
            }
            BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
            if (adapter == null || !adapter.isEnabled()) {
                return result.toString();
            }
            Set<BluetoothDevice> bonded = adapter.getBondedDevices();
            if (bonded != null) {
                for (BluetoothDevice dev : bonded) {
                    String name = dev.getName() != null ? dev.getName() : "Perangkat Bluetooth";
                    String lower = name.toLowerCase();
                    boolean likely = lower.contains("print") || lower.contains("pos") || lower.contains("rpp")
                            || lower.contains("mpt") || lower.contains("mtp") || lower.contains("thermal")
                            || lower.contains("58") || lower.contains("80") || lower.contains("xprinter")
                            || lower.contains("epson") || lower.contains("panda") || lower.contains("vsc")
                            || lower.contains("zj") || lower.contains("eppos") || lower.contains("bluetooth");
                    JSONObject item = new JSONObject();
                    item.put("name", name);
                    item.put("address", dev.getAddress());
                    item.put("likelyPrinter", likely);
                    result.put(item);
                }
            }
        } catch (Exception ignored) {
        }
        return result.toString();
    }

    @SuppressLint("MissingPermission")
    @JavascriptInterface
    public String printEscPosBluetooth(String macAddress, String base64Bytes) {
        JSONObject resp = new JSONObject();
        try {
            if (!hasBluetoothConnectPermission()) {
                activity.runOnUiThread(activity::requestAllPosPermissions);
                resp.put("ok", false);
                resp.put("error", "Izin Bluetooth belum diberikan. Silakan izinkan lalu coba cetak lagi.");
                return resp.toString();
            }
            if (macAddress == null || macAddress.trim().isEmpty()) {
                resp.put("ok", false);
                resp.put("error", "Alamat printer Bluetooth belum dipilih.");
                return resp.toString();
            }
            final byte[] data = Base64.decode(base64Bytes != null ? base64Bytes : "", Base64.DEFAULT);
            if (data.length == 0) {
                resp.put("ok", false);
                resp.put("error", "Data struk kosong.");
                return resp.toString();
            }

            ioExecutor.execute(() -> {
                BluetoothSocket socket = null;
                try {
                    BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
                    if (adapter == null || !adapter.isEnabled()) {
                        toast("Aktifkan Bluetooth terlebih dahulu.");
                        return;
                    }
                    BluetoothDevice device = adapter.getRemoteDevice(macAddress.trim());
                    try {
                        adapter.cancelDiscovery();
                    } catch (Exception ignored) {
                    }
                    try {
                        socket = device.createRfcommSocketToServiceRecord(SPP_UUID);
                        socket.connect();
                    } catch (Exception secureErr) {
                        if (socket != null) {
                            try { socket.close(); } catch (Exception ignored) {}
                        }
                        socket = device.createInsecureRfcommSocketToServiceRecord(SPP_UUID);
                        socket.connect();
                    }
                    OutputStream os = socket.getOutputStream();
                    int offset = 0;
                    int chunk = 512;
                    while (offset < data.length) {
                        int len = Math.min(chunk, data.length - offset);
                        os.write(data, offset, len);
                        os.flush();
                        offset += len;
                        try { Thread.sleep(15); } catch (InterruptedException ignored) {}
                    }
                    try { Thread.sleep(180); } catch (InterruptedException ignored) {}
                    toast("Struk terkirim ke printer Bluetooth!");
                } catch (Exception e) {
                    toast("Gagal cetak Bluetooth: " + (e.getMessage() != null ? e.getMessage() : "Cek daya printer"));
                } finally {
                    if (socket != null) {
                        try { socket.close(); } catch (Exception ignored) {}
                    }
                }
            });

            resp.put("ok", true);
            resp.put("queued", true);
        } catch (Exception e) {
            try {
                resp.put("ok", false);
                resp.put("error", e.getMessage() != null ? e.getMessage() : "Kesalahan cetak Bluetooth");
            } catch (Exception ignored) {
            }
        }
        return resp.toString();
    }

    @JavascriptInterface
    public void startBackgroundMode(String title, String body) {
        activity.runOnUiThread(() -> {
            activity.setBackgroundPreference(true);
            Intent intent = new Intent(activity, PosBackgroundService.class);
            intent.setAction(PosBackgroundService.ACTION_START);
            if (title != null && !title.trim().isEmpty()) intent.putExtra(PosBackgroundService.EXTRA_TITLE, title.trim());
            if (body != null && !body.trim().isEmpty()) intent.putExtra(PosBackgroundService.EXTRA_BODY, body.trim());
            try {
                ContextCompat.startForegroundService(activity, intent);
            } catch (Exception e) {
                toast("Gagal mengaktifkan mode latar belakang: " + e.getMessage());
            }
        });
    }

    @JavascriptInterface
    public void stopBackgroundMode() {
        activity.runOnUiThread(() -> {
            activity.setBackgroundPreference(false);
            Intent intent = new Intent(activity, PosBackgroundService.class);
            intent.setAction(PosBackgroundService.ACTION_STOP);
            try {
                activity.startService(intent);
            } catch (Exception ignored) {
                try { activity.stopService(new Intent(activity, PosBackgroundService.class)); } catch (Exception ignored2) {}
            }
        });
    }

    @JavascriptInterface
    public boolean isBackgroundModeRunning() {
        return PosBackgroundService.isRunning;
    }

    @JavascriptInterface
    public boolean isIgnoringBatteryOptimizations() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PowerManager pm = (PowerManager) activity.getSystemService(Context.POWER_SERVICE);
            return pm != null && pm.isIgnoringBatteryOptimizations(activity.getPackageName());
        }
        return true;
    }

    @JavascriptInterface
    public void requestBatteryOptimizationExemption() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            activity.runOnUiThread(() -> {
                try {
                    if (!isIgnoringBatteryOptimizations()) {
                        Intent intent = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
                        intent.setData(Uri.parse("package:" + activity.getPackageName()));
                        activity.startActivity(intent);
                    } else {
                        toast("Baterai Mainstay POS sudah bebas pembatasan.");
                    }
                } catch (Exception e) {
                    try {
                        Intent fallback = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
                        activity.startActivity(fallback);
                    } catch (Exception ignored) {
                    }
                }
            });
        }
    }

    @JavascriptInterface
    public void requestPosPermissions() {
        activity.runOnUiThread(activity::requestAllPosPermissions);
    }

    @JavascriptInterface
    public void setKeepScreenOn(boolean enabled) {
        activity.runOnUiThread(() -> {
            activity.setKeepScreenOnPreference(enabled);
            if (enabled) {
                activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } else {
                activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
        });
    }

    @JavascriptInterface
    public boolean isKeepScreenOn() {
        return activity.isKeepScreenOnPreferenceEnabled();
    }

    @JavascriptInterface
    public boolean isBluetoothEnabled() {
        try {
            BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
            return adapter != null && adapter.isEnabled();
        } catch (Exception ignored) {
            return false;
        }
    }

    @JavascriptInterface
    public void openBluetoothSettings() {
        activity.runOnUiThread(() -> {
            try {
                Intent intent = new Intent(Settings.ACTION_BLUETOOTH_SETTINGS);
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(intent);
            } catch (Exception e) {
                toast("Gagal membuka Pengaturan Bluetooth.");
            }
        });
    }

    @JavascriptInterface
    public void openAppDetailsSettings() {
        activity.runOnUiThread(() -> {
            try {
                Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                intent.setData(Uri.parse("package:" + activity.getPackageName()));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(intent);
            } catch (Exception e) {
                toast("Gagal membuka Pengaturan Aplikasi.");
            }
        });
    }

    @JavascriptInterface
    public void updateBackgroundNotification(String title, String body) {
        if (!PosBackgroundService.isRunning) return;
        activity.runOnUiThread(() -> {
            try {
                Intent intent = new Intent(activity, PosBackgroundService.class);
                intent.setAction(PosBackgroundService.ACTION_UPDATE);
                if (title != null && !title.trim().isEmpty()) intent.putExtra(PosBackgroundService.EXTRA_TITLE, title.trim());
                if (body != null && !body.trim().isEmpty()) intent.putExtra(PosBackgroundService.EXTRA_BODY, body.trim());
                activity.startService(intent);
            } catch (Exception ignored) {
            }
        });
    }

    @JavascriptInterface
    public void showNativeOrderNotification(String title, String body, int notificationId) {
        showNativeOrderAlertWithKey(title, body, notificationId, "");
    }

    @JavascriptInterface
    public void showNativeOrderAlertWithKey(String title, String body, int notificationId, String orderKey) {
        activity.runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                        && ContextCompat.checkSelfPermission(activity, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    return;
                }
                final String chId = "mainstay_pos_orders_channel_v3";
                NotificationManager manager = (NotificationManager) activity.getSystemService(Context.NOTIFICATION_SERVICE);
                if (manager == null) return;

                Uri orderSoundUri = Uri.parse(
                        ContentResolver.SCHEME_ANDROID_RESOURCE
                                + "://" + activity.getPackageName()
                                + "/" + R.raw.notif_mainstay
                );

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    NotificationChannel ch = new NotificationChannel(
                            chId,
                            "Pop-Up Pesanan Masuk",
                            NotificationManager.IMPORTANCE_HIGH
                    );
                    ch.setDescription("Muncul di atas layar dengan suara Alhamdulillah Pesanan Masuk & getaran tegas.");
                    AudioAttributes audioAttrs = new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build();
                    ch.setSound(orderSoundUri, audioAttrs);
                    ch.enableVibration(true);
                    ch.setVibrationPattern(new long[]{0, 260, 110, 260, 110, 380});
                    ch.setShowBadge(true);
                    ch.enableLights(true);
                    ch.setLightColor(0xFFF59E0B);
                    ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                    manager.createNotificationChannel(ch);
                }

                String safeTitle = (title != null && !title.trim().isEmpty()) ? title.trim() : "Pesanan Masuk!";
                String safeBody = (body != null && !body.trim().isEmpty()) ? body.trim() : "Ada pesanan baru menunggu di Kasir.";
                String safeOrderKey = (orderKey != null) ? orderKey.trim() : "";
                int nid;
                if (notificationId > 0) {
                    nid = notificationId;
                } else if (!safeOrderKey.isEmpty()) {
                    int hashed = (safeOrderKey.toUpperCase().hashCode() & 0x7FFFFFFF);
                    if (hashed == 0 || hashed == 41001) hashed = 42002;
                    nid = hashed;
                } else {
                    nid = (int) ((System.currentTimeMillis() & 0x7FFFFFFF) | 1);
                    if (nid == 41001) nid = 42002;
                }

                Intent openIntent = new Intent(activity, MainActivity.class);
                openIntent.setAction("com.mainstaydrink.pos.OPEN_ORDER_" + nid);
                openIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
                if (!safeOrderKey.isEmpty()) {
                    openIntent.putExtra(MainActivity.EXTRA_OPEN_ORDER_KEY, safeOrderKey);
                }
                int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    piFlags |= PendingIntent.FLAG_IMMUTABLE;
                }
                PendingIntent openPending = PendingIntent.getActivity(activity, nid, openIntent, piFlags);

                NotificationCompat.Builder builder = new NotificationCompat.Builder(activity, chId)
                        .setSmallIcon(R.drawable.ic_stat_mainstay)
                        .setColor(0xFFF59E0B)
                        .setContentTitle(safeTitle)
                        .setContentText(safeBody)
                        .setStyle(new NotificationCompat.BigTextStyle().bigText(safeBody))
                        .setPriority(NotificationCompat.PRIORITY_MAX)
                        .setCategory(NotificationCompat.CATEGORY_CALL)
                        .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                        .setDefaults(NotificationCompat.DEFAULT_VIBRATE | NotificationCompat.DEFAULT_LIGHTS)
                        .setSound(orderSoundUri)
                        .setVibrate(new long[]{0, 260, 110, 260, 110, 380})
                        .setAutoCancel(true)
                        .setContentIntent(openPending)
                        .addAction(R.drawable.ic_stat_mainstay, "Buka Pesanan", openPending);

                boolean allowFullScreen = true;
                if (Build.VERSION.SDK_INT >= 34) {
                    try {
                        allowFullScreen = manager.canUseFullScreenIntent();
                    } catch (Exception ignored) {
                        allowFullScreen = false;
                    }
                }
                if (allowFullScreen) {
                    builder.setFullScreenIntent(openPending, true);
                }

                manager.notify(nid, builder.build());
            } catch (Exception ignored) {
            }
        });
    }

    @JavascriptInterface
    public String consumePendingOrderKey() {
        try {
            return activity.consumePendingOrderKey();
        } catch (Exception ignored) {
            return "";
        }
    }

    @JavascriptInterface
    public boolean canUseFullScreenIntent() {
        if (Build.VERSION.SDK_INT < 34) return true;
        try {
            NotificationManager manager = (NotificationManager) activity.getSystemService(Context.NOTIFICATION_SERVICE);
            return manager != null && manager.canUseFullScreenIntent();
        } catch (Exception ignored) {
            return false;
        }
    }

    @JavascriptInterface
    public void openFullScreenIntentSettings() {
        activity.runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= 34) {
                    Intent intent = new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT);
                    intent.setData(Uri.parse("package:" + activity.getPackageName()));
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(intent);
                } else {
                    openAppDetailsSettings();
                }
            } catch (Exception ignored) {
                openAppDetailsSettings();
            }
        });
    }

    @SuppressLint("MissingPermission")
    @JavascriptInterface
    public void hapticFeedback(String style) {
        try {
            Vibrator vibrator = null;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                VibratorManager vm = (VibratorManager) activity.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                if (vm != null) vibrator = vm.getDefaultVibrator();
            } else {
                vibrator = (Vibrator) activity.getSystemService(Context.VIBRATOR_SERVICE);
            }
            if (vibrator == null || !vibrator.hasVibrator()) return;

            String s = (style != null ? style.trim().toLowerCase() : "light");
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                switch (s) {
                    case "success":
                        vibrator.vibrate(VibrationEffect.createWaveform(new long[]{0, 28, 45, 42}, new int[]{0, 140, 0, 210}, -1));
                        break;
                    case "warning":
                        vibrator.vibrate(VibrationEffect.createWaveform(new long[]{0, 55, 60, 55}, new int[]{0, 180, 0, 180}, -1));
                        break;
                    case "error":
                        vibrator.vibrate(VibrationEffect.createWaveform(new long[]{0, 70, 55, 70, 55, 90}, new int[]{0, 220, 0, 220, 0, 255}, -1));
                        break;
                    case "heavy":
                        vibrator.vibrate(VibrationEffect.createOneShot(55, 220));
                        break;
                    case "medium":
                        vibrator.vibrate(VibrationEffect.createOneShot(32, 160));
                        break;
                    default:
                        vibrator.vibrate(VibrationEffect.createOneShot(18, 95));
                        break;
                }
            } else {
                long ms = "heavy".equals(s) ? 55 : ("medium".equals(s) ? 32 : 18);
                vibrator.vibrate(ms);
            }
        } catch (Exception ignored) {
        }
    }

    @JavascriptInterface
    public void setStatusBarStyle(String colorHex, boolean lightIcons) {
        activity.runOnUiThread(() -> {
            try {
                Window window = activity.getWindow();
                if (window == null) return;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                    window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
                    if (colorHex != null && !colorHex.trim().isEmpty()) {
                        int parsed = Color.parseColor(colorHex.trim());
                        window.setStatusBarColor(parsed);
                        window.setNavigationBarColor(parsed);
                    }
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    View decor = window.getDecorView();
                    int flags = decor.getSystemUiVisibility();
                    if (lightIcons) {
                        flags &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    } else {
                        flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    }
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        if (lightIcons) {
                            flags &= ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                        } else {
                            flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                        }
                    }
                    decor.setSystemUiVisibility(flags);
                }
            } catch (Exception ignored) {
            }
        });
    }

    @JavascriptInterface
    public void minimizeToBackground() {
        activity.runOnUiThread(() -> activity.moveTaskToBack(true));
    }

    @JavascriptInterface
    public void exitApp() {
        activity.runOnUiThread(activity::exitAppCompletely);
    }

    @JavascriptInterface
    public boolean isNetworkConnected() {
        try {
            ConnectivityManager cm = (ConnectivityManager) activity.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return false;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                Network network = cm.getActiveNetwork();
                if (network == null) return false;
                NetworkCapabilities caps = cm.getNetworkCapabilities(network);
                return caps != null && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
            } else {
                @SuppressWarnings("deprecation")
                NetworkInfo ni = cm.getActiveNetworkInfo();
                return ni != null && ni.isConnected();
            }
        } catch (Exception ignored) {
            return false;
        }
    }

    @JavascriptInterface
    public void openExternalUrl(String url) {
        if (url == null || url.trim().isEmpty()) return;
        activity.runOnUiThread(() -> {
            try {
                Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url.trim()));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(intent);
            } catch (Exception e) {
                toast("Aplikasi tujuan belum terpasang.");
            }
        });
    }

    @JavascriptInterface
    public boolean canInstallUnknownPackages() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return true;
        try {
            return activity.getPackageManager().canRequestPackageInstalls();
        } catch (Exception ignored) {
            return false;
        }
    }

    @JavascriptInterface
    public void openInstallUnknownAppsSettings() {
        activity.runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    Intent intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                    intent.setData(Uri.parse("package:" + activity.getPackageName()));
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(intent);
                } else {
                    openAppDetailsSettings();
                }
            } catch (Exception ignored) {
                openAppDetailsSettings();
            }
        });
    }

    private boolean isAllowedApkDownloadUrl(String rawUrl) {
        try {
            Uri uri = Uri.parse(rawUrl);
            if (!"https".equalsIgnoreCase(uri.getScheme())) return false;
            String host = uri.getHost() != null ? uri.getHost().toLowerCase() : "";
            return host.equals("github.com")
                    || host.endsWith(".github.com")
                    || host.equals("githubusercontent.com")
                    || host.endsWith(".githubusercontent.com");
        } catch (Exception ignored) {
            return false;
        }
    }

    private void emitApkDownloadProgress(int pct, String status, String message) {
        final String jsStatus = JSONObject.quote(status != null ? status : "downloading");
        final String jsMsg = JSONObject.quote(message != null ? message : "");
        activity.runOnUiThread(() -> {
            try {
                if (mainWebView != null) {
                    mainWebView.evaluateJavascript(
                            "if (typeof window.__onAndroidApkDownloadProgress === 'function') { window.__onAndroidApkDownloadProgress(" + pct + "," + jsStatus + "," + jsMsg + "); }",
                            null
                    );
                }
            } catch (Exception ignored) {
            }
        });
    }

    private boolean isValidApkZipFile(File file) {
        if (file == null || !file.exists() || file.length() < 100 * 1024) {
            return false;
        }
        try (FileInputStream fis = new FileInputStream(file)) {
            byte[] header = new byte[4];
            int n = fis.read(header);
            return n >= 2 && header[0] == 0x50 && header[1] == 0x4B; // 'P', 'K' (ZIP/APK signature)
        } catch (Exception ignored) {
            return false;
        }
    }

    private String formatGithubHttpError(int code) {
        if (code == 401 || code == 403) {
            return "Akses GitHub ditolak (kode " + code + "). Pastikan repo bersifat publik atau batas akses belum tercapai.";
        }
        if (code == 404) {
            return "File APK pada GitHub Release tidak ditemukan (404).";
        }
        if (code == 429) {
            return "Terlalu banyak permintaan ke GitHub (429). Coba lagi beberapa saat.";
        }
        if (code >= 500) {
            return "Server GitHub sedang bermasalah (kode " + code + "). Coba lagi nanti.";
        }
        return "Server GitHub mengembalikan kode HTTP " + code + ".";
    }

    private void launchApkInstaller(File apkFile) {
        activity.runOnUiThread(() -> {
            try {
                if (apkFile == null || !apkFile.exists()) {
                    emitApkDownloadProgress(0, "error", "File APK hasil unduhan tidak ditemukan.");
                    return;
                }
                Uri contentUri = FileProvider.getUriForFile(
                        activity,
                        activity.getPackageName() + ".fileprovider",
                        apkFile
                );
                Intent installIntent = new Intent(Intent.ACTION_VIEW);
                installIntent.setDataAndType(contentUri, "application/vnd.android.package-archive");
                installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(installIntent);
            } catch (android.content.ActivityNotFoundException e) {
                emitApkDownloadProgress(0, "error", "Tidak ditemukan aplikasi installer paket Android di perangkat ini.");
                toast("Installer APK tidak ditemukan.");
            } catch (Exception e) {
                emitApkDownloadProgress(0, "error", "Gagal membuka installer: " + e.getMessage());
                toast("Gagal membuka installer APK.");
            }
        });
    }

    @JavascriptInterface
    public void downloadAndInstallApk(String apkUrl, String versionLabel) {
        final String cleanUrl = apkUrl != null ? apkUrl.trim() : "";
        if (!isAllowedApkDownloadUrl(cleanUrl)) {
            emitApkDownloadProgress(0, "error", "URL unduhan APK tidak diizinkan (wajib HTTPS GitHub).");
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !canInstallUnknownPackages()) {
            emitApkDownloadProgress(0, "need_permission", "Aktifkan 'Izinkan dari sumber ini' di Pengaturan, lalu kembali dan ketuk Coba Lagi.");
            openInstallUnknownAppsSettings();
            return;
        }
        if (!apkDownloadInProgress.compareAndSet(false, true)) {
            emitApkDownloadProgress(5, "downloading", "Unduhan APK sedang berjalan...");
            return;
        }

        ioExecutor.execute(() -> {
            HttpURLConnection conn = null;
            InputStream in = null;
            FileOutputStream fos = null;
            File tmpFile = null;
            try {
                emitApkDownloadProgress(2, "downloading", "Menghubungkan ke GitHub...");
                String currentUrl = cleanUrl;
                int redirects = 0;
                boolean connected = false;
                while (redirects < 6) {
                    URL url = new URL(currentUrl);
                    if (!"https".equalsIgnoreCase(url.getProtocol())) {
                        throw new Exception("Redirect non-HTTPS ditolak.");
                    }
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(30000);
                    conn.setUseCaches(false);
                    conn.setRequestProperty("User-Agent", "MainstayPOS-Android-Updater");
                    conn.setRequestProperty("Accept", "application/octet-stream, */*");
                    conn.setRequestProperty("Cache-Control", "no-cache");
                    int code = conn.getResponseCode();
                    if (code == HttpURLConnection.HTTP_MOVED_PERM
                            || code == HttpURLConnection.HTTP_MOVED_TEMP
                            || code == HttpURLConnection.HTTP_SEE_OTHER
                            || code == 307 || code == 308) {
                        String next = conn.getHeaderField("Location");
                        conn.disconnect();
                        conn = null;
                        if (next == null || next.trim().isEmpty()) {
                            throw new Exception("Redirect GitHub tanpa alamat tujuan.");
                        }
                        currentUrl = new URL(url, next.trim()).toString();
                        redirects++;
                        continue;
                    }
                    if (code < 200 || code >= 300) {
                        throw new Exception(formatGithubHttpError(code));
                    }
                    connected = true;
                    break;
                }
                if (!connected || conn == null) {
                    throw new Exception("Terlalu banyak pengalihan (redirect) dari server GitHub.");
                }

                String contentType = conn.getContentType();
                if (contentType != null) {
                    String lowerType = contentType.toLowerCase(Locale.US);
                    if (lowerType.contains("text/html") || lowerType.contains("application/json")) {
                        throw new Exception("Server GitHub mengembalikan halaman/respons non-APK (" + contentType + ").");
                    }
                }

                long totalBytes = Build.VERSION.SDK_INT >= Build.VERSION_CODES.N
                        ? conn.getContentLengthLong()
                        : conn.getContentLength();

                File updateDir = new File(activity.getCacheDir(), "updates");
                if (!updateDir.exists()) updateDir.mkdirs();
                File apkFile = new File(updateDir, "mainstay-pos-update.apk");
                tmpFile = new File(updateDir, "mainstay-pos-update.tmp");
                if (tmpFile.exists()) tmpFile.delete();

                in = conn.getInputStream();
                fos = new FileOutputStream(tmpFile);
                byte[] buffer = new byte[16384];
                long downloaded = 0;
                long lastUnknownReportBytes = 0;
                int read;
                int lastPct = 2;
                while ((read = in.read(buffer)) != -1) {
                    fos.write(buffer, 0, read);
                    downloaded += read;
                    if (totalBytes > 0) {
                        int pct = (int) Math.min(99, (downloaded * 100L) / totalBytes);
                        if (pct >= lastPct + 2 || pct == 99) {
                            lastPct = pct;
                            String mbDone = String.format(Locale.US, "%.1f", downloaded / (1024.0 * 1024.0));
                            String mbAll = String.format(Locale.US, "%.1f", totalBytes / (1024.0 * 1024.0));
                            emitApkDownloadProgress(pct, "downloading", "Mengunduh " + mbDone + " / " + mbAll + " MB");
                        }
                    } else if (downloaded - lastUnknownReportBytes >= 256 * 1024) {
                        lastUnknownReportBytes = downloaded;
                        String mbDone = String.format(Locale.US, "%.1f", downloaded / (1024.0 * 1024.0));
                        emitApkDownloadProgress(50, "downloading", "Mengunduh " + mbDone + " MB...");
                    }
                }
                fos.flush();
                fos.close();
                fos = null;

                if (totalBytes > 0 && downloaded < totalBytes) {
                    throw new Exception("Unduhan terputus sebelum selesai (" + downloaded + "/" + totalBytes + " byte).");
                }
                if (!isValidApkZipFile(tmpFile)) {
                    throw new Exception("File unduhan bukan APK yang valid atau terlalu kecil.");
                }
                if (apkFile.exists()) apkFile.delete();
                if (!tmpFile.renameTo(apkFile)) {
                    throw new Exception("Gagal menyiapkan file APK di penyimpanan sementara.");
                }
                tmpFile = null;

                String label = (versionLabel != null && !versionLabel.trim().isEmpty()) ? versionLabel.trim() : "baru";
                emitApkDownloadProgress(100, "ready", "Unduhan v" + label + " selesai. Membuka installer...");
                launchApkInstaller(apkFile);
            } catch (Exception e) {
                if (tmpFile != null && tmpFile.exists()) {
                    tmpFile.delete();
                }
                String detail = (e.getMessage() != null && !e.getMessage().trim().isEmpty())
                        ? e.getMessage().trim()
                        : e.getClass().getSimpleName();
                emitApkDownloadProgress(0, "error", "Gagal mengunduh APK: " + detail);
            } finally {
                try { if (fos != null) fos.close(); } catch (Exception ignored) {}
                try { if (in != null) in.close(); } catch (Exception ignored) {}
                if (conn != null) conn.disconnect();
                apkDownloadInProgress.set(false);
            }
        });
    }

    @JavascriptInterface
    public boolean saveBase64File(String base64OrDataUrl, String filename, String mimeType) {
        try {
            byte[] bytes = decodeBase64Payload(base64OrDataUrl);
            String safeName = sanitizeFilename(filename, "mainstay-file");
            String safeMime = (mimeType != null && !mimeType.trim().isEmpty()) ? mimeType.trim() : "application/octet-stream";

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentResolver resolver = activity.getContentResolver();
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                values.put(MediaStore.Downloads.MIME_TYPE, safeMime);
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/MainstayPOS");
                Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri != null) {
                    try (OutputStream os = resolver.openOutputStream(uri)) {
                        if (os != null) {
                            os.write(bytes);
                            os.flush();
                        }
                    }
                    toast("Tersimpan di Unduhan/MainstayPOS: " + safeName);
                    return true;
                }
            }

            File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "MainstayPOS");
            if (!dir.exists()) dir.mkdirs();
            File out = new File(dir, safeName);
            try (FileOutputStream fos = new FileOutputStream(out)) {
                fos.write(bytes);
                fos.flush();
            }
            toast("Tersimpan di Unduhan/MainstayPOS: " + safeName);
            return true;
        } catch (Exception e) {
            toast("Gagal menyimpan file: " + e.getMessage());
            return false;
        }
    }

    @JavascriptInterface
    public boolean shareBase64File(String base64OrDataUrl, String filename, String mimeType, String title, String text) {
        try {
            byte[] bytes = decodeBase64Payload(base64OrDataUrl);
            String safeName = sanitizeFilename(filename, "mainstay-struk.png");
            String safeMime = (mimeType != null && !mimeType.trim().isEmpty()) ? mimeType.trim() : "image/png";

            File cacheDir = new File(activity.getCacheDir(), "shared");
            if (!cacheDir.exists()) cacheDir.mkdirs();
            File outFile = new File(cacheDir, safeName);
            try (FileOutputStream fos = new FileOutputStream(outFile)) {
                fos.write(bytes);
                fos.flush();
            }

            Uri contentUri = FileProvider.getUriForFile(
                    activity,
                    activity.getPackageName() + ".fileprovider",
                    outFile
            );

            Intent shareIntent = new Intent(Intent.ACTION_SEND);
            shareIntent.setType(safeMime);
            shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
            if (text != null && !text.trim().isEmpty()) {
                shareIntent.putExtra(Intent.EXTRA_TEXT, text);
            }
            shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

            Intent chooser = Intent.createChooser(shareIntent, (title != null && !title.trim().isEmpty()) ? title : "Bagikan Struk Mainstay POS");
            chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            activity.runOnUiThread(() -> activity.startActivity(chooser));
            return true;
        } catch (Exception e) {
            toast("Gagal membagikan file: " + e.getMessage());
            return false;
        }
    }

    private boolean hasBluetoothConnectPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            return ContextCompat.checkSelfPermission(activity, Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED;
        }
        return true;
    }

    private byte[] decodeBase64Payload(String input) {
        String raw = input != null ? input.trim() : "";
        int comma = raw.indexOf(',');
        if (raw.startsWith("data:") && comma >= 0) {
            raw = raw.substring(comma + 1);
        }
        return Base64.decode(raw, Base64.DEFAULT);
    }

    private String sanitizeFilename(String name, String fallback) {
        String s = (name != null && !name.trim().isEmpty()) ? name.trim() : fallback;
        return s.replaceAll("[\\\\/:*?\"<>|]", "_");
    }

    private void toast(String msg) {
        activity.runOnUiThread(() -> Toast.makeText(activity, msg, Toast.LENGTH_SHORT).show());
    }
}
