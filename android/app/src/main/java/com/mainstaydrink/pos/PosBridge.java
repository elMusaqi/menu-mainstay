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
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class PosBridge {
    private static final UUID SPP_UUID = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
    private final MainActivity activity;
    private final WebView mainWebView;
    private final ExecutorService ioExecutor = Executors.newSingleThreadExecutor();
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
        activity.runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                        && ContextCompat.checkSelfPermission(activity, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    return;
                }
                final String chId = "mainstay_pos_orders_channel";
                NotificationManager manager = (NotificationManager) activity.getSystemService(Context.NOTIFICATION_SERVICE);
                if (manager == null) return;

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    NotificationChannel ch = new NotificationChannel(
                            chId,
                            "Notifikasi Pesanan Masuk",
                            NotificationManager.IMPORTANCE_HIGH
                    );
                    ch.setDescription("Memberitahu kasir secara instan saat ada pesanan baru atau status pesanan berubah.");
                    ch.enableVibration(true);
                    ch.setVibrationPattern(new long[]{0, 180, 100, 180});
                    ch.setShowBadge(true);
                    ch.enableLights(true);
                    ch.setLightColor(0xFFF59E0B);
                    manager.createNotificationChannel(ch);
                }

                Intent openIntent = new Intent(activity, MainActivity.class);
                openIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    piFlags |= PendingIntent.FLAG_IMMUTABLE;
                }
                PendingIntent openPending = PendingIntent.getActivity(activity, 100, openIntent, piFlags);

                String safeTitle = (title != null && !title.trim().isEmpty()) ? title.trim() : "Mainstay POS";
                String safeBody = (body != null && !body.trim().isEmpty()) ? body.trim() : "Ada pembaruan pesanan.";
                int nid = notificationId > 0 ? notificationId : (int) (System.currentTimeMillis() & 0x7FFFFFFF);

                Notification notification = new NotificationCompat.Builder(activity, chId)
                        .setSmallIcon(R.drawable.ic_stat_mainstay)
                        .setColor(0xFFF59E0B)
                        .setContentTitle(safeTitle)
                        .setContentText(safeBody)
                        .setStyle(new NotificationCompat.BigTextStyle().bigText(safeBody))
                        .setPriority(NotificationCompat.PRIORITY_HIGH)
                        .setCategory(NotificationCompat.CATEGORY_MESSAGE)
                        .setDefaults(NotificationCompat.DEFAULT_ALL)
                        .setAutoCancel(true)
                        .setContentIntent(openPending)
                        .build();

                manager.notify(nid, notification);
            } catch (Exception ignored) {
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
