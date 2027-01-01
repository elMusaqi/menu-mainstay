package com.mainstaydrink.pos;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.Settings;
import android.view.View;
import android.view.WindowManager;
import android.webkit.DownloadListener;
import android.webkit.WebSettings;
import android.webkit.WebView;

import androidx.annotation.NonNull;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.splashscreen.SplashScreen;

import com.getcapacitor.BridgeActivity;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

public class MainActivity extends BridgeActivity {
    public static final String EXTRA_OPEN_ORDER_KEY = "open_order_key";
    private static final String PREFS_NAME = "mainstay_pos_prefs";
    private static final String KEY_BG_ENABLED = "pos_bg_enabled";
    private static final String KEY_KEEP_SCREEN_ON = "pos_keep_screen_on";
    private static final String KEY_BATTERY_OPT_PROMPTED = "pos_battery_opt_prompted_v1";
    private static final int REQ_POS_PERMISSIONS = 4201;

    private PosBridge posBridge;
    private boolean bridgeAttached = false;
    private ConnectivityManager connectivityManager;
    private ConnectivityManager.NetworkCallback networkCallback;
    private String pendingOrderKey = null;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    public void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        super.onCreate(savedInstanceState);
        if (isKeepScreenOnPreferenceEnabled()) {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }
        handleOrderDeepLinkIntent(getIntent(), false);
        attachPosBridgeIfReady();
        requestNotificationPermissionIfNeeded();
        if (isBackgroundPreferenceEnabled()) {
            startPosBackgroundService();
            requestBatteryOptimizationOnceIfNeeded();
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleOrderDeepLinkIntent(intent, true);
    }

    @Override
    public void onStart() {
        super.onStart();
        attachPosBridgeIfReady();
        registerNetworkMonitor();
    }

    @Override
    public void onResume() {
        super.onResume();
        attachPosBridgeIfReady();
        notifyWebNetworkState(isCurrentlyOnline());
        final String keyToDispatch;
        synchronized (this) {
            keyToDispatch = pendingOrderKey;
        }
        runOnUiThread(() -> {
            try {
                if (this.bridge != null && this.bridge.getWebView() != null) {
                    this.bridge.getWebView().evaluateJavascript(
                            "if (typeof window.__onAndroidResume === 'function') window.__onAndroidResume();",
                            null
                    );
                    if (keyToDispatch != null && !keyToDispatch.isEmpty()) {
                        dispatchOrderKeyToWeb(keyToDispatch);
                    }
                }
            } catch (Exception ignored) {
            }
        });
    }

    private void enableLockScreenWakeForAlert() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                setShowWhenLocked(true);
                setTurnScreenOn(true);
            } else {
                getWindow().addFlags(
                        WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                                | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
                );
            }
        } catch (Exception ignored) {
        }
    }

    private void handleOrderDeepLinkIntent(Intent intent, boolean dispatchImmediately) {
        if (intent == null) return;
        String orderKey = intent.getStringExtra(EXTRA_OPEN_ORDER_KEY);
        if (orderKey == null || orderKey.trim().isEmpty()) return;
        final String cleanKey = orderKey.trim();
        enableLockScreenWakeForAlert();
        synchronized (this) {
            pendingOrderKey = cleanKey;
        }
        // Hindari replay intent lama ketika layar dirotasi atau app di-resume ulang
        intent.removeExtra(EXTRA_OPEN_ORDER_KEY);
        if (dispatchImmediately) {
            dispatchOrderKeyToWeb(cleanKey);
        }
    }

    public synchronized String consumePendingOrderKey() {
        String key = pendingOrderKey;
        pendingOrderKey = null;
        return key != null ? key : "";
    }

    public void dispatchOrderKeyToWeb(String orderKey) {
        if (orderKey == null || orderKey.trim().isEmpty()) return;
        final String quotedKey = JSONObject.quote(orderKey.trim());
        runOnUiThread(() -> {
            try {
                if (this.bridge != null && this.bridge.getWebView() != null) {
                    this.bridge.getWebView().evaluateJavascript(
                            "if (typeof window.__handleAndroidOrderTap === 'function') { window.__handleAndroidOrderTap(" + quotedKey + "); }",
                            null
                    );
                }
            } catch (Exception ignored) {
            }
        });
    }

    @Override
    public void onPause() {
        if (isBackgroundPreferenceEnabled() && !PosBackgroundService.isRunning) {
            startPosBackgroundService();
        }
        super.onPause();
    }

    @Override
    public void onStop() {
        if (isBackgroundPreferenceEnabled() && !PosBackgroundService.isRunning) {
            startPosBackgroundService();
        }
        super.onStop();
    }

    @Override
    public void onDestroy() {
        unregisterNetworkMonitor();
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        WebView webView = (this.bridge != null) ? this.bridge.getWebView() : null;
        if (webView != null) {
            webView.evaluateJavascript(
                    "(function(){ if (typeof window.__handleAndroidBackPress === 'function') { window.__handleAndroidBackPress(); return true; } return false; })()",
                    value -> {
                        if (!"true".equals(value)) {
                            if (webView.canGoBack()) {
                                webView.goBack();
                            } else {
                                showNativeExitDialog();
                            }
                        }
                    }
            );
            return;
        }
        showNativeExitDialog();
    }

    private void showNativeExitDialog() {
        runOnUiThread(() -> {
            if (isFinishing()) return;
            new AlertDialog.Builder(this)
                    .setTitle("Keluar dari Aplikasi?")
                    .setMessage("Pastikan semua pesanan sudah tersimpan. Aplikasi akan ditutup.")
                    .setNegativeButton("Batal", null)
                    .setPositiveButton("Keluar", (dialog, which) -> exitAppCompletely())
                    .show();
        });
    }

    public void exitAppCompletely() {
        try {
            stopService(new Intent(this, PosBackgroundService.class));
        } catch (Exception ignored) {
        }
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                finishAndRemoveTask();
            } else {
                finishAffinity();
            }
        } catch (Exception ignored) {
            finish();
        }
    }

    private boolean isCurrentlyOnline() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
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

    private void applyWebViewCacheMode(boolean online) {
        runOnUiThread(() -> {
            try {
                if (this.bridge != null && this.bridge.getWebView() != null) {
                    WebSettings ws = this.bridge.getWebView().getSettings();
                    ws.setCacheMode(online ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);
                }
            } catch (Exception ignored) {
            }
        });
    }

    private void notifyWebNetworkState(boolean online) {
        applyWebViewCacheMode(online);
        runOnUiThread(() -> {
            try {
                if (this.bridge != null && this.bridge.getWebView() != null) {
                    this.bridge.getWebView().evaluateJavascript(
                            "if (typeof window.__onAndroidNetworkChange === 'function') window.__onAndroidNetworkChange(" + (online ? "true" : "false") + ");",
                            null
                    );
                }
            } catch (Exception ignored) {
            }
        });
    }

    private void registerNetworkMonitor() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.N || networkCallback != null) return;
        try {
            connectivityManager = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (connectivityManager == null) return;
            networkCallback = new ConnectivityManager.NetworkCallback() {
                @Override
                public void onAvailable(@NonNull Network network) {
                    notifyWebNetworkState(true);
                }

                @Override
                public void onLost(@NonNull Network network) {
                    notifyWebNetworkState(isCurrentlyOnline());
                }
            };
            connectivityManager.registerDefaultNetworkCallback(networkCallback);
        } catch (Exception ignored) {
            networkCallback = null;
        }
    }

    private void unregisterNetworkMonitor() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && connectivityManager != null && networkCallback != null) {
            try {
                connectivityManager.unregisterNetworkCallback(networkCallback);
            } catch (Exception ignored) {
            }
            networkCallback = null;
        }
    }

    public boolean isBackgroundPreferenceEnabled() {
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        return prefs.getBoolean(KEY_BG_ENABLED, true);
    }

    public void setBackgroundPreference(boolean enabled) {
        getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
                .edit()
                .putBoolean(KEY_BG_ENABLED, enabled)
                .apply();
    }

    public boolean isKeepScreenOnPreferenceEnabled() {
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        return prefs.getBoolean(KEY_KEEP_SCREEN_ON, true);
    }

    public void setKeepScreenOnPreference(boolean enabled) {
        getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
                .edit()
                .putBoolean(KEY_KEEP_SCREEN_ON, enabled)
                .apply();
    }

    public void requestAllPosPermissions() {
        List<String> needed = new ArrayList<>();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                needed.add(Manifest.permission.POST_NOTIFICATIONS);
            }
        }
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            needed.add(Manifest.permission.CAMERA);
        }
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            needed.add(Manifest.permission.ACCESS_FINE_LOCATION);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) {
                needed.add(Manifest.permission.BLUETOOTH_CONNECT);
            }
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.BLUETOOTH_SCAN) != PackageManager.PERMISSION_GRANTED) {
                needed.add(Manifest.permission.BLUETOOTH_SCAN);
            }
        }
        if (!needed.isEmpty()) {
            ActivityCompat.requestPermissions(this, needed.toArray(new String[0]), REQ_POS_PERMISSIONS);
        }
    }

    private void requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_POS_PERMISSIONS);
            }
        }
    }

    private void requestBatteryOptimizationOnceIfNeeded() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return;
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm == null || pm.isIgnoringBatteryOptimizations(getPackageName())) return;
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
            if (prefs.getBoolean(KEY_BATTERY_OPT_PROMPTED, false)) return;
            prefs.edit().putBoolean(KEY_BATTERY_OPT_PROMPTED, true).apply();
            Intent intent = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
            intent.setData(Uri.parse("package:" + getPackageName()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        } catch (Exception ignored) {
        }
    }

    private void startPosBackgroundService() {
        try {
            Intent intent = new Intent(this, PosBackgroundService.class);
            intent.setAction(PosBackgroundService.ACTION_START);
            ContextCompat.startForegroundService(this, intent);
        } catch (Exception ignored) {
        }
    }

    private void attachPosBridgeIfReady() {
        if (bridgeAttached || this.bridge == null) return;
        WebView webView = this.bridge.getWebView();
        if (webView == null) return;

        bridgeAttached = true;
        WebSettings settings = webView.getSettings();
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setTextZoom(100);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setCacheMode(isCurrentlyOnline() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setScrollBarStyle(View.SCROLLBARS_INSIDE_OVERLAY);

        posBridge = new PosBridge(this, webView);
        webView.addJavascriptInterface(posBridge, "AndroidPOS");

        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimeType, long contentLength) {
                if (url == null) return;
                if (url.startsWith("data:")) {
                    String ext = ".bin";
                    if (mimeType != null) {
                        if (mimeType.contains("png")) ext = ".png";
                        else if (mimeType.contains("jpeg") || mimeType.contains("jpg")) ext = ".jpg";
                        else if (mimeType.contains("pdf")) ext = ".pdf";
                        else if (mimeType.contains("json")) ext = ".json";
                    }
                    String fname = "mainstay-" + System.currentTimeMillis() + ext;
                    posBridge.saveBase64File(url, fname, mimeType != null ? mimeType : "application/octet-stream");
                } else {
                    posBridge.openExternalUrl(url);
                }
            }
        });
    }
}
