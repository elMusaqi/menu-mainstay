package com.mainstaydrink.pos;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.DownloadListener;
import android.webkit.WebSettings;
import android.webkit.WebView;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.BridgeActivity;

import java.util.ArrayList;
import java.util.List;

public class MainActivity extends BridgeActivity {
    private static final String PREFS_NAME = "mainstay_pos_prefs";
    private static final String KEY_BG_ENABLED = "pos_bg_enabled";
    private static final int REQ_POS_PERMISSIONS = 4201;

    private PosBridge posBridge;
    private boolean bridgeAttached = false;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        attachPosBridgeIfReady();
        requestNotificationPermissionIfNeeded();
        if (isBackgroundPreferenceEnabled()) {
            startPosBackgroundService();
        }
    }

    @Override
    public void onStart() {
        super.onStart();
        attachPosBridgeIfReady();
    }

    @Override
    public void onBackPressed() {
        if (this.bridge != null && this.bridge.getWebView() != null && this.bridge.getWebView().canGoBack()) {
            this.bridge.getWebView().goBack();
        } else {
            // Minimalkan ke belakang layar agar POS tetap berjalan & menerima pesanan
            moveTaskToBack(true);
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
