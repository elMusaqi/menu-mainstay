import fs from 'node:fs';
import path from 'node:path';

const manifestPath = path.resolve(process.cwd(), 'android/app/src/main/AndroidManifest.xml');

if (!fs.existsSync(manifestPath)) {
  console.error(`[patch-android-manifest] File tidak ditemukan: ${manifestPath}`);
  process.exit(1);
}

let xml = fs.readFileSync(manifestPath, 'utf8');

// Pastikan hardwareAccelerated aktif agar animasi kasir & struk mulus
if (!xml.includes('android:hardwareAccelerated=')) {
  xml = xml.replace('<application', '<application\n        android:hardwareAccelerated="true"');
}

const permissionsToAdd = [
  { name: 'android.permission.ACCESS_NETWORK_STATE', xml: '    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />' },
  { name: 'android.permission.ACCESS_WIFI_STATE', xml: '    <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />' },
  { name: 'android.permission.CHANGE_WIFI_STATE', xml: '    <uses-permission android:name="android.permission.CHANGE_WIFI_STATE" />' },
  { name: 'android.permission.CAMERA', xml: '    <uses-permission android:name="android.permission.CAMERA" />' },
  { name: 'android.permission.ACCESS_FINE_LOCATION', xml: '    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />' },
  { name: 'android.permission.ACCESS_COARSE_LOCATION', xml: '    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />' },
  { name: 'android.permission.POST_NOTIFICATIONS', xml: '    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />' },
  { name: 'android.permission.VIBRATE', xml: '    <uses-permission android:name="android.permission.VIBRATE" />' },
  { name: 'android.permission.WAKE_LOCK', xml: '    <uses-permission android:name="android.permission.WAKE_LOCK" />' },
  { name: 'android.permission.FOREGROUND_SERVICE', xml: '    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />' },
  { name: 'android.permission.FOREGROUND_SERVICE_DATA_SYNC', xml: '    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_DATA_SYNC" />' },
  { name: 'android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS', xml: '    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />' },
  { name: 'android.permission.BLUETOOTH', xml: '    <uses-permission android:name="android.permission.BLUETOOTH" android:maxSdkVersion="30" />' },
  { name: 'android.permission.BLUETOOTH_ADMIN', xml: '    <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" android:maxSdkVersion="30" />' },
  { name: 'android.permission.BLUETOOTH_SCAN', xml: '    <uses-permission android:name="android.permission.BLUETOOTH_SCAN" />' },
  { name: 'android.permission.BLUETOOTH_CONNECT', xml: '    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />' }
];

const missingPerms = permissionsToAdd
  .filter((p) => !xml.includes(`android:name="${p.name}"`))
  .map((p) => p.xml);

if (missingPerms.length > 0) {
  xml = xml.replace('</manifest>', `${missingPerms.join('\n')}\n</manifest>`);
}

// Daftarkan PosBackgroundService (Android 14+ wajib foregroundServiceType="dataSync")
const serviceBlock = [
  '        <service',
  '            android:name=".PosBackgroundService"',
  '            android:enabled="true"',
  '            android:exported="false"',
  '            android:foregroundServiceType="dataSync" />'
].join('\n');

if (!xml.includes('android:name=".PosBackgroundService"')) {
  xml = xml.replace('    </application>', `${serviceBlock}\n    </application>`);
}

// Izinkan Android 11+ membuka WhatsApp & WhatsApp Business langsung (whatsapp://send)
const queriesBlock = [
  '    <queries>',
  '        <package android:name="com.whatsapp" />',
  '        <package android:name="com.whatsapp.w4b" />',
  '        <intent>',
  '            <action android:name="android.intent.action.VIEW" />',
  '            <data android:scheme="whatsapp" />',
  '        </intent>',
  '    </queries>'
].join('\n');

if (!xml.includes('com.whatsapp')) {
  if (xml.includes('</queries>')) {
    xml = xml.replace(
      '</queries>',
      '        <package android:name="com.whatsapp" />\n        <package android:name="com.whatsapp.w4b" />\n        <intent>\n            <action android:name="android.intent.action.VIEW" />\n            <data android:scheme="whatsapp" />\n        </intent>\n    </queries>'
    );
  } else {
    xml = xml.replace('</manifest>', `${queriesBlock}\n</manifest>`);
  }
}

// Fitur hardware opsional agar APK tetap bisa di-install di tablet tanpa GPS/kamera tertentu
const optionalFeatures = [
  { name: 'android.hardware.camera', xml: '    <uses-feature android:name="android.hardware.camera" android:required="false" />' },
  { name: 'android.hardware.location.gps', xml: '    <uses-feature android:name="android.hardware.location.gps" android:required="false" />' },
  { name: 'android.hardware.bluetooth', xml: '    <uses-feature android:name="android.hardware.bluetooth" android:required="false" />' }
];

const missingFeatures = optionalFeatures
  .filter((f) => !xml.includes(`android:name="${f.name}"`))
  .map((f) => f.xml);

if (missingFeatures.length > 0) {
  xml = xml.replace('</manifest>', `${missingFeatures.join('\n')}\n</manifest>`);
}

fs.writeFileSync(manifestPath, xml, 'utf8');
console.log('[patch-android-manifest] AndroidManifest.xml siap untuk POS Mainstay APK (Background Service + Bluetooth + Print).');
