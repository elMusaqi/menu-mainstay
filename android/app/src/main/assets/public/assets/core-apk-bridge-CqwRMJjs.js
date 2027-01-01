const k="mainstay_last_bt_mac",S="mainstay_last_bt_printer",T="elmusaqi/menu-mainstay",_="mainstay_gh_apk_update_cache_v1";let x=null;function b(){return typeof window<"u"&&window.AndroidPOS?window.AndroidPOS:null}function F(t){let e="";for(let r=0;r<t.length;r+=32768){const a=t.subarray(r,Math.min(r+32768,t.length));e+=String.fromCharCode.apply(null,a)}return btoa(e)}function v(t,e){try{return JSON.parse(t)}catch{return e}}function f(t,e="info"){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(t,e)}function z(t,e){const n=document.getElementById("modal-android-bt-picker");n&&n.remove();const r=b(),a=r&&typeof r.isBluetoothEnabled=="function"?!!r.isBluetoothEnabled():!0,i=[...t].sort((o,u)=>(u.likelyPrinter?1:0)-(o.likelyPrinter?1:0)),s=localStorage.getItem(k)||"",d=document.createElement("div");d.id="modal-android-bt-picker",d.className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4",d.innerHTML=`
        <div class="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div class="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
                <div>
                    <h3 class="text-sm font-black tracking-tight">Pilih Printer Thermal Bluetooth</h3>
                    <p class="text-[11px] text-slate-300 mt-0.5">Perangkat yang sudah di-pair di Pengaturan HP</p>
                </div>
                <button type="button" id="btn-close-bt-picker" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-bold flex items-center justify-center">✕</button>
            </div>
            <div class="p-4 max-h-72 overflow-y-auto space-y-2">
                ${a?"":`
                    <div class="p-3.5 rounded-2xl border border-amber-300 bg-amber-50 text-amber-900 text-xs space-y-2 mb-2">
                        <p class="font-black">Bluetooth HP Belum Aktif</p>
                        <p class="text-[11px] text-amber-800 leading-snug">Aktifkan Bluetooth di Pengaturan HP lalu pasangkan printer thermal Anda.</p>
                        <button type="button" id="btn-bt-open-settings-top" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px]">Buka Pengaturan Bluetooth</button>
                    </div>
                `}
                ${i.length===0?`
                    <div class="text-center py-5 px-3">
                        <p class="text-sm font-bold text-slate-800">Belum Ada Printer Ter-pair</p>
                        <p class="text-xs text-slate-500 mt-1">Pasangkan printer thermal (RPP/Xprinter/Panda/Epson) di <b>Pengaturan Bluetooth HP</b> terlebih dahulu, lalu coba lagi.</p>
                    </div>
                `:i.map(o=>{const u=o.address===s;return`
                        <button type="button" data-mac="${String(o.address).replace(/"/g,"&quot;")}" data-name="${String(o.name).replace(/"/g,"&quot;")}"
                            class="bt-pick-row w-full text-left px-4 py-3 rounded-2xl border transition flex items-center justify-between gap-3 ${u?"border-emerald-400 bg-emerald-50":"border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-300"}">
                            <div class="min-w-0">
                                <p class="text-xs font-black text-slate-900 truncate">${String(o.name||"Printer Bluetooth")}</p>
                                <p class="text-[11px] text-slate-500 font-mono truncate">${String(o.address)}</p>
                            </div>
                            <span class="text-[10px] font-extrabold px-2 py-1 rounded-full shrink-0 ${o.likelyPrinter?"bg-amber-200 text-amber-900":"bg-slate-200 text-slate-700"}">
                                ${u?"Terpilih":o.likelyPrinter?"Printer":"Pilih"}
                            </span>
                        </button>
                    `}).join("")}
            </div>
            <div class="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                <div class="flex items-center gap-1.5">
                    ${r&&typeof r.openBluetoothSettings=="function"?`
                        <button type="button" id="btn-bt-open-settings" class="px-3 py-2 rounded-xl text-[11px] font-extrabold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200">Pengaturan BT</button>
                    `:""}
                    ${s?`
                        <button type="button" id="btn-bt-disconnect" class="px-3 py-2 rounded-xl text-[11px] font-extrabold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200">Putuskan</button>
                    `:""}
                </div>
                <button type="button" id="btn-cancel-bt-picker" class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-200/80 hover:bg-slate-200">Tutup</button>
            </div>
        </div>
    `,document.body.appendChild(d);const l=()=>d.remove();d.querySelector("#btn-close-bt-picker")?.addEventListener("click",l),d.querySelector("#btn-cancel-bt-picker")?.addEventListener("click",l),d.addEventListener("click",o=>{o.target===d&&l()});const c=()=>{r&&typeof r.openBluetoothSettings=="function"&&r.openBluetoothSettings()};d.querySelector("#btn-bt-open-settings")?.addEventListener("click",c),d.querySelector("#btn-bt-open-settings-top")?.addEventListener("click",c),d.querySelector("#btn-bt-disconnect")?.addEventListener("click",()=>{localStorage.removeItem(k),localStorage.removeItem(S),window.btThermalPrinter&&typeof window.btThermalPrinter.updateUI=="function"&&window.btThermalPrinter.updateUI("Printer Bluetooth Belum Tersambung",'Klik "Pindai" untuk memilih printer thermal Bluetooth Anda',!1),f("Koneksi printer Bluetooth diputus.","info"),l()}),d.querySelectorAll(".bt-pick-row").forEach(o=>{o.addEventListener("click",()=>{const u=o.getAttribute("data-mac"),p=o.getAttribute("data-name")||"Printer Thermal";l(),typeof e=="function"&&e({address:u,name:p})})})}function B(){const t=b();if(!t)return;const e=document.getElementById("modal-android-apk-settings");e&&e.remove();const n=v(t.getAppInfo(),{}),r=!!t.isBackgroundModeRunning(),a=!!t.isIgnoringBatteryOptimizations(),i=typeof t.canUseFullScreenIntent=="function"?!!t.canUseFullScreenIntent():!0,s=typeof t.isKeepScreenOn=="function"?!!t.isKeepScreenOn():!!n.keepScreenOn,d=typeof t.isBluetoothEnabled=="function"?!!t.isBluetoothEnabled():!!n.bluetoothEnabled,l=!!n.online,c=localStorage.getItem(S)||"Belum dipilih",o=document.createElement("div");o.id="modal-android-apk-settings",o.className="fixed inset-0 z-[9998] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4",o.innerHTML=`
        <div class="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90dvh] flex flex-col">
            <div class="px-5 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
                <div>
                    <h3 class="text-sm font-black tracking-tight">Pengaturan APK Mainstay POS</h3>
                    <p class="text-[11px] text-amber-300 font-bold mt-0.5">v${n.versionName||"1.0"} • Android API ${n.sdkInt||"-"}</p>
                </div>
                <button type="button" id="btn-close-apk-cfg" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-bold flex items-center justify-center">✕</button>
            </div>
            <div class="p-4 space-y-2.5 text-xs overflow-y-auto">
                <div class="grid grid-cols-2 gap-2">
                    <div class="px-3 py-2 rounded-2xl border ${l?"border-emerald-200 bg-emerald-50/80 text-emerald-800":"border-rose-200 bg-rose-50 text-rose-800"} flex items-center gap-2 font-black text-[11px]">
                        <span class="w-2 h-2 rounded-full ${l?"bg-emerald-500":"bg-rose-500"}"></span>
                        <span>${l?"Jaringan Online":"Mode Offline"}</span>
                    </div>
                    <div class="px-3 py-2 rounded-2xl border ${d?"border-indigo-200 bg-indigo-50/80 text-indigo-800":"border-amber-200 bg-amber-50 text-amber-800"} flex items-center gap-2 font-black text-[11px]">
                        <span class="w-2 h-2 rounded-full ${d?"bg-indigo-500":"bg-amber-500"}"></span>
                        <span>${d?"Bluetooth Aktif":"Bluetooth Mati"}</span>
                    </div>
                </div>

                <div class="p-3.5 rounded-2xl border ${r?"border-emerald-200 bg-emerald-50/70":"border-slate-200 bg-slate-50"} flex items-center justify-between gap-3">
                    <div>
                        <p class="font-black text-slate-900">Mode Belakang Layar</p>
                        <p class="text-[11px] text-slate-600 mt-0.5">${r?"Aktif — kasir & pesanan tetap dipantau":"Nonaktif — bisa dimatikan Android"}</p>
                    </div>
                    <button type="button" id="btn-apk-toggle-bg" class="px-3 py-1.5 rounded-xl font-extrabold text-[11px] shrink-0 ${r?"bg-rose-500 text-white":"bg-emerald-600 text-white"}">
                        ${r?"Matikan":"Aktifkan"}
                    </button>
                </div>

                <div class="p-3.5 rounded-2xl border ${s?"border-emerald-200 bg-emerald-50/70":"border-slate-200 bg-slate-50"} flex items-center justify-between gap-3">
                    <div>
                        <p class="font-black text-slate-900">Layar Tetap Menyala</p>
                        <p class="text-[11px] text-slate-600 mt-0.5">${s?"Aktif — cocok untuk kasir stand-by":"Ikuti waktu layar mati HP"}</p>
                    </div>
                    <button type="button" id="btn-apk-toggle-screen" class="px-3 py-1.5 rounded-xl font-extrabold text-[11px] shrink-0 ${s?"bg-slate-900 text-white":"bg-slate-200 text-slate-700"}">
                        ${s?"Aktif":"Mati"}
                    </button>
                </div>

                <div class="p-3.5 rounded-2xl border ${a?"border-emerald-200 bg-emerald-50/70":"border-amber-200 bg-amber-50/80"} flex items-center justify-between gap-3">
                    <div>
                        <p class="font-black text-slate-900">Baterai Tanpa Pembatasan</p>
                        <p class="text-[11px] text-slate-600 mt-0.5">${a?"Sudah diizinkan (aman)":"Wajib agar APK tidak tertidur"}</p>
                    </div>
                    <button type="button" id="btn-apk-battery" class="px-3 py-1.5 rounded-xl font-extrabold text-[11px] shrink-0 bg-amber-500 text-slate-950">
                        Atur
                    </button>
                </div>

                <div class="p-3.5 rounded-2xl border ${i?"border-emerald-200 bg-emerald-50/70":"border-amber-200 bg-amber-50/80"} flex items-center justify-between gap-3">
                    <div>
                        <p class="font-black text-slate-900">Pop-Up Order Layar Penuh</p>
                        <p class="text-[11px] text-slate-600 mt-0.5">${i?"Aktif — notif muncul menonjol saat layar terkunci":"Izinkan agar pop-up mirip orderan driver"}</p>
                    </div>
                    <button type="button" id="btn-apk-fullscreen-alert" class="px-3 py-1.5 rounded-xl font-extrabold text-[11px] shrink-0 ${i?"bg-emerald-600 text-white":"bg-amber-500 text-slate-950"}">
                        ${i?"Cek":"Izinkan"}
                    </button>
                </div>

                <div class="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                    <div class="min-w-0">
                        <p class="font-black text-slate-900">Printer Thermal Bluetooth</p>
                        <p class="text-[11px] text-slate-600 truncate mt-0.5">${c}</p>
                    </div>
                    <button type="button" id="btn-apk-bt" class="px-3 py-1.5 rounded-xl font-extrabold text-[11px] shrink-0 bg-slate-900 text-white">
                        Pilih
                    </button>
                </div>

                <div class="grid grid-cols-2 gap-2 pt-1">
                    <button type="button" id="btn-apk-perms" class="px-3 py-2.5 rounded-2xl border border-slate-200 bg-white font-extrabold text-slate-700 hover:bg-slate-50">
                        Izinkan Akses POS
                    </button>
                    <button type="button" id="btn-apk-app-settings" class="px-3 py-2.5 rounded-2xl border border-slate-200 bg-white font-extrabold text-slate-700 hover:bg-slate-50">
                        Izin Aplikasi
                    </button>
                    <button type="button" id="btn-apk-test-notif" class="px-3 py-2.5 rounded-2xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 font-extrabold text-indigo-800">
                        Tes Notifikasi
                    </button>
                    <button type="button" id="btn-apk-min" class="px-3 py-2.5 rounded-2xl border border-slate-200 bg-white font-extrabold text-slate-700 hover:bg-slate-50">
                        Minimalkan APK
                    </button>
                </div>
                <button type="button" id="btn-apk-check-update" class="w-full px-3 py-2.5 rounded-2xl border border-amber-200 bg-amber-50 hover:bg-amber-100 font-extrabold text-amber-800">
                    Cek Update APK Terbaru
                </button>
            </div>
        </div>
    `,document.body.appendChild(o);const u=()=>o.remove();o.querySelector("#btn-close-apk-cfg")?.addEventListener("click",u),o.addEventListener("click",p=>{p.target===o&&u()}),o.querySelector("#btn-apk-toggle-bg")?.addEventListener("click",()=>{t.isBackgroundModeRunning()?(t.stopBackgroundMode(),f("Mode belakang layar dimatikan.","info")):(t.startBackgroundMode("Mainstay POS Aktif","Memantau pesanan & sinkronisasi kasir di belakang layar"),f("Mode belakang layar diaktifkan.","success")),setTimeout(()=>B(),250)}),o.querySelector("#btn-apk-toggle-screen")?.addEventListener("click",()=>{const p=!s;t.setKeepScreenOn(p),t.hapticFeedback?.("light"),f(p?"Layar akan tetap menyala selama kasir aktif.":"Layar mengikuti pengaturan tidur HP.","info"),setTimeout(()=>B(),160)}),o.querySelector("#btn-apk-battery")?.addEventListener("click",()=>{t.requestBatteryOptimizationExemption()}),o.querySelector("#btn-apk-fullscreen-alert")?.addEventListener("click",()=>{typeof t.openFullScreenIntentSettings=="function"?t.openFullScreenIntentSettings():typeof t.openAppDetailsSettings=="function"&&t.openAppDetailsSettings()}),o.querySelector("#btn-apk-bt")?.addEventListener("click",()=>{u(),window.btThermalPrinter&&typeof window.btThermalPrinter.scanAndConnect=="function"&&window.btThermalPrinter.scanAndConnect(!0)}),o.querySelector("#btn-apk-perms")?.addEventListener("click",()=>{t.requestPosPermissions(),f("Meminta izin Notifikasi, Kamera, GPS & Bluetooth...","info")}),o.querySelector("#btn-apk-app-settings")?.addEventListener("click",()=>{typeof t.openAppDetailsSettings=="function"&&t.openAppDetailsSettings()}),o.querySelector("#btn-apk-test-notif")?.addEventListener("click",()=>{t.hapticFeedback?.("success"),typeof t.showNativeOrderNotification=="function"&&t.showNativeOrderNotification("Tes Notifikasi Mainstay POS","Notifikasi pesanan & getaran aktif dan siap digunakan!",99001),f("Notifikasi tes dikirim ke panel notifikasi HP.","success")}),o.querySelector("#btn-apk-min")?.addEventListener("click",()=>{u(),t.minimizeToBackground()}),o.querySelector("#btn-apk-check-update")?.addEventListener("click",()=>{M(!0)})}function D(t){const e=window.btThermalPrinter;if(!e||e._androidNativePatched)return;e._androidNativePatched=!0;const n=e.isConnected?.bind(e),r=e._writeBytes?.bind(e),a=e.autoDetectKnown?.bind(e),i=e.scanAndConnect?.bind(e);e.isConnected=function(){return localStorage.getItem(k)?!0:n?n():!1},e.autoDetectKnown=async function(){const s=v(t.listPairedBluetoothPrinters(),[]),d=localStorage.getItem(k)||"",l=s.find(c=>c.address===d)||s.find(c=>c.likelyPrinter);return l?(localStorage.setItem(k,l.address),localStorage.setItem(S,l.name),typeof this.updateUI=="function"&&this.updateUI(`Tersambung: ${l.name}`,`Mode Native APK (${window._thermalPaperWidth||"58mm"})`,!0),!0):a?a():!1},e.scanAndConnect=async function(s=!0){const d=v(t.listPairedBluetoothPrinters(),[]);return d.length===0&&!s?i?i(!1):!1:new Promise(l=>{z(d,c=>{localStorage.setItem(k,c.address),localStorage.setItem(S,c.name),typeof this.updateUI=="function"&&this.updateUI(`Tersambung: ${c.name}`,`Mode Native APK (${window._thermalPaperWidth||"58mm"})`,!0),f(`Printer dipilih: ${c.name}`,"success"),l(!0)})})},e._writeBytes=async function(s){const d=localStorage.getItem(k);if(d){const l=F(s instanceof Uint8Array?s:new Uint8Array(s)),c=t.printEscPosBluetooth(d,l),o=v(c,{ok:!1,error:"Gagal mengirim data printer."});if(!o.ok)throw new Error(o.error||"Gagal cetak Bluetooth.");return!0}if(r)return r(s);throw new Error("Printer Bluetooth belum dipilih.")}}function W(t){if(window.print=function(){const e=document.title||"Struk Mainstay POS";t.printCurrentPage(e)},typeof window._printHtmlViaHiddenIframe=="function"&&!window._printHtmlViaHiddenIframe._androidPatched){const e=(n,r)=>{const a=/size\s*:\s*A4/i.test(String(n||""))?"a4":"thermal";t.printHtml(String(n||""),r||document.title||"Struk Mainstay POS",a)};e._androidPatched=!0,window._printHtmlViaHiddenIframe=e}if(typeof window.cetakLangsungAtauPindaiBluetooth=="function"&&!window.cetakLangsungAtauPindaiBluetooth._androidPatched){const e=window.cetakLangsungAtauPindaiBluetooth,n=async(r={})=>{const{title:a="Struk Mainstay POS",htmlContent:i=""}=r,s=window._thermalPaperWidth||"58mm";D(t);const d=window.btThermalPrinter;if(d&&localStorage.getItem(k))try{const l=await d.buildEscPosBytesFromHtml(i,s);return await d._writeBytes(l),f(`Mencetak ke ${localStorage.getItem(S)||"Printer Bluetooth"}...`,"success"),!0}catch(l){f("Gagal Bluetooth, membuka cetak Android: "+(l.message||l),"warning")}if(typeof window._buildUniversalStandaloneDoc=="function"){const l=window._buildUniversalStandaloneDoc({title:a,htmlContent:i,mode:"thermal",widthMode:s});return t.printHtml(l,a,"thermal"),!0}return e(r)};n._androidPatched=!0,window.cetakLangsungAtauPindaiBluetooth=n}if(typeof window.eksekusiPrintThermalUniversal=="function"&&!window.eksekusiPrintThermalUniversal._androidPatched){const e=(n={})=>{const{title:r="Struk Mainstay POS",htmlContent:a=""}=n,i=window._thermalPaperWidth||"58mm";if(typeof window._buildUniversalStandaloneDoc=="function"){const s=window._buildUniversalStandaloneDoc({title:r,htmlContent:a,mode:"thermal",widthMode:i});t.printHtml(s,r,"thermal");return}t.printCurrentPage(r)};e._androidPatched=!0,window.eksekusiPrintThermalUniversal=e}if(typeof window.openWhatsAppDirect=="function"&&!window.openWhatsAppDirect._androidPatched){const e=(n,r="")=>{const a=String(n||"").replace(/\D/g,""),i=a.startsWith("0")?"62"+a.slice(1):a,s=encodeURIComponent(String(r||"")),d=i?`whatsapp://send?phone=${i}&text=${s}`:`whatsapp://send?text=${s}`;t.openExternalUrl(d)};e._androidPatched=!0,window.openWhatsAppDirect=e}if(typeof window._openExternalLinkSafe=="function"&&!window._openExternalLinkSafe._androidPatched){const e=n=>{n&&typeof t.openExternalUrl=="function"&&t.openExternalUrl(String(n))};e._androidPatched=!0,window._openExternalLinkSafe=e}if(typeof window.shareElementLangsungNative=="function"&&!window.shareElementLangsungNative._androidPatched&&typeof t.shareBase64File=="function"){const e=window.shareElementLangsungNative,n=async(r={})=>{const{title:a="Bagikan Struk",elementId:i="",filename:s="Mainstay_Struk",textSummary:d="",triggerBtnId:l=""}=r,c=i?document.getElementById(i):null;if(!c||typeof window.html2canvas!="function")return e(r);const o=l?document.getElementById(l):null,u=o?o.innerHTML:"";o&&(o.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i>',o.disabled=!0);try{const p=String(s||"Mainstay_Struk").replace(/[^a-zA-Z0-9_-]+/g,"_"),w=(await window.html2canvas(c,{scale:2,backgroundColor:"#ffffff",useCORS:!0,logging:!1})).toDataURL("image/png");if(!t.shareBase64File(w,`${p}.png`,"image/png",a||"Bagikan Struk Mainstay POS",d||""))return e(r)}catch{return e(r)}finally{o&&(o.innerHTML=u,o.disabled=!1)}};n._androidPatched=!0,window.shareElementLangsungNative=n}if(typeof window.shareUniversalPrintPng=="function"&&!window.shareUniversalPrintPng._androidPatched&&typeof t.shareBase64File=="function"){const e=window.shareUniversalPrintPng,n=async()=>{const r=document.getElementById("btn-universal-share"),a=r?r.innerHTML:"";r&&(r.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> <span>Menyiapkan...</span>',r.disabled=!0);try{const i=typeof window._captureUniversalPrintCanvas=="function"?await window._captureUniversalPrintCanvas():null;if(!i)return e();const s=String(window._activeUniversalPrintState?.title||"Struk_Mainstay").replace(/[^a-zA-Z0-9_-]+/g,"_"),d=i.toDataURL("image/png");if(!t.shareBase64File(d,`${s}.png`,"image/png","Bagikan Struk Mainstay POS",window._activeUniversalPrintState?.title||"Mainstay POS"))return e()}catch{return e()}finally{r&&(r.innerHTML=a,r.disabled=!1)}};n._androidPatched=!0,window.shareUniversalPrintPng=n}if(typeof window.playOrderSentSound=="function"&&!window.playOrderSentSound._androidHapticPatched&&typeof t.hapticFeedback=="function"){const e=window.playOrderSentSound,n=(...r)=>{try{t.hapticFeedback("success")}catch{}return e(...r)};n._androidHapticPatched=!0,window.playOrderSentSound=n}}function J(t){document.addEventListener("click",e=>{const n=e.target?.closest?.("a[download]");if(!n)return;const r=n.getAttribute("href")||"";if(!r.startsWith("data:"))return;e.preventDefault();const a=n.getAttribute("download")||`mainstay-${Date.now()}.png`,i=r.match(/^data:([^;,]+)/i),s=i?i[1]:"application/octet-stream";t.saveBase64File(r,a,s)},!0)}const E="mainstay_apk_popup_dismiss_date_v2",L="mainstay_apk_popup_shown_session_v2",Y="com.mainstaydrink.pos",V="mainstaypos",Z="open";function O(){const t=new Date,e=t.getFullYear(),n=String(t.getMonth()+1).padStart(2,"0"),r=String(t.getDate()).padStart(2,"0");return`${e}-${n}-${r}`}function P(){return`https://github.com/${A()}/releases/latest/download/mainstay-pos.apk`}function U(){try{const t=A(),e=JSON.parse(localStorage.getItem(_)||"null");if(e&&e.repo===t&&e.release&&e.release.url)return e.release}catch{}return null}function K(){const t=U();if(t&&/^https?:\/\//i.test(String(t.url||"")))return String(t.url).trim();const e=window.storeSettings||window.safeStorageGetJson?.("mainstay_store_settings",{})||{},n=String(e.apk_download_url||window.MAINSTAY_APK_DOWNLOAD_URL||"").trim();return/^https?:\/\//i.test(n)?n:P()}function R(){return(window.storeSettings||window.safeStorageGetJson?.("mainstay_store_settings",{})||{}).apk_promo_popup_enabled!==!1}function X(){try{return/\bAndroid\b/i.test(String(navigator.userAgent||""))}catch{return!1}}function Q(t){const e=encodeURIComponent(String(t||"").trim());return`intent://${Z}#Intent;scheme=${V};package=${Y};S.browser_fallback_url=${e};end`}function ee(t){const e=/^https?:\/\//i.test(String(t||""))?String(t).trim():P();if(X()){const r=Q(e);f("Membuka Mainstay POS APK (otomatis install jika belum terpasang)...","info"),window.location.href=r;return}const n=document.createElement("a");n.href=e,n.target="_blank",n.rel="noopener noreferrer",document.body.appendChild(n),n.click(),n.remove(),f("Mengunduh APK terbaru dari GitHub Releases untuk di-install...","success")}function y(t=!1){const e=document.getElementById("modal-apk-download-promo");if(e&&!e.dataset.closing){e.dataset.closing="1",e.classList.remove("apk-promo-backdrop-in"),e.classList.add("apk-promo-backdrop-out");const n=e.querySelector("#apk-promo-card");n&&(n.classList.remove("apk-promo-card-in"),n.classList.add("apk-promo-card-out")),e._escHandler&&document.removeEventListener("keydown",e._escHandler),setTimeout(()=>e.remove(),210)}try{sessionStorage.setItem(L,"1"),t&&localStorage.setItem(E,O())}catch{}}function j(t=!1){if(b()||!t&&!R()||document.getElementById("modal-apk-download-promo"))return;const e=window.storeSettings||window.safeStorageGetJson?.("mainstay_store_settings",{})||{},n=String(e.store_title||"Mainstay Drink").trim(),r=String(e.store_logo||"logo-192.png").trim(),a=A(),i=U(),s=i?.url||P(),d=u=>{if(!u||!u.remoteName)return`GitHub Releases · ${a}`;const p=u.assetSize>0?` · ${(u.assetSize/(1024*1024)).toFixed(1)} MB`:"";return`GitHub Releases · v${u.remoteName}${p}`},l=document.createElement("div");l.id="modal-apk-download-promo",l.className="apk-promo-backdrop-in fixed inset-0 z-[9990] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4",l.setAttribute("role","dialog"),l.setAttribute("aria-modal","true"),l.setAttribute("aria-labelledby","apk-promo-title"),l.innerHTML=`
        <div id="apk-promo-card" class="apk-promo-card-in relative w-full max-w-[360px] bg-white rounded-[28px] shadow-[0_24px_60px_rgba(15,23,42,0.28)] border border-slate-100 overflow-hidden px-6 pt-7 pb-6 text-center">
            <button type="button" id="btn-apk-promo-exit" aria-label="Tutup"
                class="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 hover:rotate-90 active:scale-95 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-all duration-200 cursor-pointer">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                    <path d="M6 6l12 12M18 6L6 18"/>
                </svg>
            </button>

            <div class="apk-promo-logo-float mx-auto w-20 h-20 rounded-3xl bg-white ring-4 ring-amber-50 border border-amber-100/80 flex items-center justify-center p-2.5 mb-3.5">
                <img src="${r.replace(/"/g,"&quot;")}" alt="${n.replace(/"/g,"&quot;")}" class="w-full h-full object-contain rounded-xl" onerror="this.src='logo-192.png'" />
            </div>

            <div class="apk-promo-item-stagger inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold mb-2" style="animation-delay: 30ms;">
                <i class="fa-brands fa-github text-[11px]"></i>
                <span id="apk-promo-source-label">${d(i).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}</span>
            </div>

            <h3 id="apk-promo-title" class="apk-promo-item-stagger text-[19px] font-black text-slate-900 tracking-tight leading-snug" style="animation-delay: 60ms;">
                Install Aplikasi Android
            </h3>
            <p class="apk-promo-item-stagger text-[12.5px] font-medium text-slate-500 leading-relaxed mt-1.5 px-1" style="animation-delay: 110ms;">
                Pasang atau buka aplikasi <strong>${n}</strong>. Jika sudah terpasang otomatis diarahkan ke aplikasi, jika belum akan otomatis install dari GitHub resmi.
            </p>

            <div class="mt-4 rounded-2xl bg-slate-50/90 border border-slate-100 px-4 py-3 text-left space-y-2">
                <div class="apk-promo-item-stagger flex items-center gap-2.5 text-[12px] font-semibold text-slate-700" style="animation-delay: 150ms;">
                    <span class="w-5 h-5 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 text-[10px]">
                        <i class="fa-solid fa-bolt"></i>
                    </span>
                    <span>Akses cepat langsung dari layar utama</span>
                </div>
                <div class="apk-promo-item-stagger flex items-center gap-2.5 text-[12px] font-semibold text-slate-700" style="animation-delay: 220ms;">
                    <span class="w-5 h-5 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 text-[10px]">
                        <i class="fa-solid fa-print"></i>
                    </span>
                    <span>Dukung cetak thermal Bluetooth &amp; notifikasi</span>
                </div>
                <div class="apk-promo-item-stagger flex items-center gap-2.5 text-[12px] font-semibold text-slate-700" style="animation-delay: 290ms;">
                    <span class="w-5 h-5 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 text-[10px]">
                        <i class="fa-solid fa-arrows-rotate"></i>
                    </span>
                    <span>Update otomatis langsung dari GitHub Releases</span>
                </div>
            </div>

            <div class="apk-promo-item-stagger mt-5 flex items-center gap-2.5" style="animation-delay: 340ms;">
                <button type="button" id="btn-apk-promo-later"
                    class="flex-1 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-700 text-[13px] font-extrabold transition cursor-pointer">
                    Nanti Saja
                </button>
                <button type="button" id="btn-apk-promo-download"
                    class="apk-promo-btn-sheen flex-[1.5] h-11 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-[0.98] text-white text-[13px] font-black shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition cursor-pointer">
                    <i class="fa-brands fa-android text-base"></i>
                    <span>Install</span>
                </button>
            </div>

            <label class="apk-promo-item-stagger mt-4 inline-flex items-center justify-center gap-2 text-[11px] font-semibold text-slate-400 cursor-pointer select-none" style="animation-delay: 390ms;">
                <input type="checkbox" id="chk-apk-promo-hide-today" class="w-3.5 h-3.5 rounded border-slate-300 text-amber-500 focus:ring-amber-400" />
                <span>Jangan tampilkan lagi hari ini</span>
            </label>
        </div>
    `,document.body.appendChild(l);const c=()=>!!l.querySelector("#chk-apk-promo-hide-today")?.checked;l.querySelector("#btn-apk-promo-exit")?.addEventListener("click",()=>y(c())),l.querySelector("#btn-apk-promo-later")?.addEventListener("click",()=>y(c())),l.addEventListener("click",u=>{u.target===l&&y(c())});const o=u=>{u.key==="Escape"&&y(c())};l._escHandler=o,document.addEventListener("keydown",o),l.querySelector("#btn-apk-promo-download")?.addEventListener("click",()=>{const u=s||K()||P();ee(u),y(c())})}function te(){if(b())return;try{if(sessionStorage.getItem(L)==="1"||localStorage.getItem(E)===O())return}catch{}const t=()=>{setTimeout(()=>{if(!b()&&R()){try{if(sessionStorage.getItem(L)==="1"||localStorage.getItem(E)===O())return}catch{}j(!1)}},900)};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",t,{once:!0}):t()}function ne(t){if(!t||typeof t!="object")return 0;const n=String(t.body||"").match(/versionCode\s*[:=]\s*(\d+)/i);if(n)return Number(n[1])||0;const r=String(t.tag_name||"").trim(),a=r.match(/(\d+)\.(\d+)\.(\d+)/);if(a)return Number(a[3])||0;const i=r.match(/(\d+)/);return i&&Number(i[1])||0}function A(){const t=window.storeSettings||window.safeStorageGetJson?.("mainstay_store_settings",{})||{},n=String(t.apk_github_repo||T).trim().replace(/^https?:\/\/github\.com\//i,"").replace(/\/+$/,"").replace(/\.git$/i,"");return/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(n)?n:T}function ae(t){const n=(Array.isArray(t?.assets)?t.assets:[]).filter(a=>a&&typeof a.browser_download_url=="string"&&/\.apk(\?|$)/i.test(a.name||a.browser_download_url));return n.length===0?null:n.find(a=>/^mainstay-pos\.apk$/i.test(String(a.name||"").trim()))||n.find(a=>/mainstay/i.test(String(a.name||"")))||n[0]}function $(t){const e=document.getElementById("modal-apk-update-available");e&&e.remove();const n=m=>String(m??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),r=t.source==="github"?'<span class="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 mb-2"><i class="fa-brands fa-github"></i> Update Otomatis GitHub</span>':"",a=document.createElement("div");a.id="modal-apk-update-available",a.className="fixed inset-0 z-[9997] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4",a.innerHTML=`
        <div class="relative w-full max-w-xs bg-white rounded-[26px] shadow-2xl border border-slate-100 px-6 pt-6 pb-5 text-center">
            <div class="mx-auto w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center text-xl mb-3">
                <i class="fa-solid fa-arrow-up-from-bracket"></i>
            </div>
            ${r}
            <h3 class="text-base font-black text-slate-900">Pembaruan APK Tersedia</h3>
            <p class="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                Versi baru <strong>v${n(t.remoteName||t.remoteCode)}</strong> siap dipasang (versi Anda saat ini: v${n(t.installedName||t.installedCode)}).
            </p>
            <div id="apk-upd-progress-wrap" class="hidden mt-3 text-left">
                <div class="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div id="apk-upd-progress-bar" class="h-full bg-amber-500 rounded-full transition-all duration-150" style="width:0%"></div>
                </div>
                <p id="apk-upd-progress-text" class="text-[11px] font-semibold text-slate-600 mt-1.5 text-center leading-snug">Menyiapkan unduhan...</p>
                <button type="button" id="btn-apk-upd-browser" class="hidden mt-2 w-full h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-extrabold cursor-pointer">
                    <i class="fa-solid fa-up-right-from-square mr-1"></i> Unduh via Browser
                </button>
            </div>
            <div id="apk-upd-actions" class="mt-4 flex items-center gap-2">
                <button type="button" id="btn-apk-upd-later" class="flex-1 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold cursor-pointer">
                    Nanti Saja
                </button>
                <button type="button" id="btn-apk-upd-now" class="flex-[1.4] h-10 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-sm cursor-pointer">
                    Update Sekarang
                </button>
            </div>
            <p class="mt-3 text-[10px] text-slate-400 leading-snug">
                Jika muncul pesan <em>paket bentrok</em>, hapus versi lama lalu pasang APK terbaru sekali saja.
            </p>
        </div>
    `,document.body.appendChild(a);const i=()=>{window.__onAndroidApkDownloadProgress===w&&(window.__onAndroidApkDownloadProgress=null),a.remove()},s=a.querySelector("#apk-upd-progress-wrap"),d=a.querySelector("#apk-upd-progress-bar"),l=a.querySelector("#apk-upd-progress-text"),c=a.querySelector("#btn-apk-upd-browser"),o=a.querySelector("#btn-apk-upd-now"),u=a.querySelector("#btn-apk-upd-later"),p=()=>{const m=b();m&&typeof m.openExternalUrl=="function"?m.openExternalUrl(t.url):window.open(t.url,"_blank","noopener,noreferrer"),i()},g=m=>{d&&(d.classList.remove("bg-amber-500","bg-emerald-500","bg-rose-500"),d.classList.add(m))},w=(m,h,G)=>{if(!a.isConnected)return;const I=Math.max(0,Math.min(100,Number(m)||0));s&&s.classList.remove("hidden"),d&&(d.style.width=`${h==="error"?100:I}%`),l&&(l.textContent=String(G||(h==="ready"?"Selesai! Membuka installer...":`Mengunduh ${I}%...`))),h==="ready"?(g("bg-emerald-500"),c&&c.classList.add("hidden"),o&&(o.disabled=!1,o.textContent="Pasang Lagi"),u&&(u.textContent="Tutup")):h==="error"||h==="need_permission"?(g(h==="error"?"bg-rose-500":"bg-amber-500"),c&&h==="error"&&c.classList.remove("hidden"),o&&(o.disabled=!1,o.textContent="Coba Lagi"),u&&(u.textContent="Tutup")):(g("bg-amber-500"),c&&c.classList.add("hidden"))};c?.addEventListener("click",p),a.querySelector("#btn-apk-upd-later")?.addEventListener("click",i),a.addEventListener("click",m=>{m.target===a&&(!o||!o.disabled)&&i()}),a.querySelector("#btn-apk-upd-now")?.addEventListener("click",()=>{const m=b(),h=/^https:\/\/([a-z0-9-]+\.)*(github\.com|githubusercontent\.com)\//i.test(String(t.url||""));if(m&&h&&typeof m.downloadAndInstallApk=="function"){window.__onAndroidApkDownloadProgress=w,g("bg-amber-500"),c&&c.classList.add("hidden"),s&&s.classList.remove("hidden"),d&&(d.style.width="4%"),l&&(l.textContent="Memulai unduhan dari GitHub..."),o&&(o.disabled=!0,o.textContent="Mengunduh..."),m.downloadAndInstallApk(t.url,String(t.remoteName||t.remoteCode||""));return}p()})}async function re(t=!1){const e=A();try{const n=JSON.parse(localStorage.getItem(_)||"null");if(n&&n.repo===e){const r=Date.now(),a=r-Number(n.ts||0),i=Number(n.retryAfterTs||0);if(n.errorResult&&n.errorResult.reason==="rate_limit"&&i>r){const s=Math.max(1,Math.ceil((i-r)/6e4));return{...n.errorResult,message:`Batas akses GitHub API sementara penuh. Coba lagi sekitar ${s} menit.`,repo:e,cached:!0}}if(!t){if(n.release&&a<216e5)return{ok:!0,release:n.release,repo:e,cached:!0};if(n.errorResult&&a<18e5)return{...n.errorResult,repo:e,cached:!0}}}}catch{}return x||(x=(async()=>{const n=typeof AbortController=="function"?new AbortController:null,r=n?setTimeout(()=>n.abort(),12e3):null;try{const a=await fetch(`https://api.github.com/repos/${e}/releases/latest`,{headers:{Accept:"application/vnd.github+json"},cache:"no-store",signal:n?n.signal:void 0});if(!a.ok){let c="http_error",o=`Gagal cek update dari GitHub (kode HTTP ${a.status}).`,u=0;if(a.status===404)c="not_found",o=`Belum ada GitHub Release publik di ${e} (atau repo masih privat).`;else if(a.status===403||a.status===429){c="rate_limit";const g=Number(a.headers.get("Retry-After")||0),w=Number(a.headers.get("X-RateLimit-Reset")||0);g>0?u=Date.now()+Math.min(g,3600)*1e3:w>0&&w*1e3>Date.now()?u=Math.min(w*1e3,Date.now()+60*60*1e3):u=Date.now()+18e5,o=`Batas akses GitHub API sementara penuh. Coba lagi sekitar ${Math.max(1,Math.ceil((u-Date.now())/6e4))} menit.`}else a.status>=500&&(c="server_error",o=`Server GitHub sedang bermasalah (kode ${a.status}).`);const p={ok:!1,reason:c,status:a.status,message:o,repo:e};if(a.status===404||a.status===403||a.status===429)try{localStorage.setItem(_,JSON.stringify({repo:e,ts:Date.now(),retryAfterTs:u,release:null,errorResult:p}))}catch{}return p}const i=await a.json(),s=ae(i);if(!s||!s.browser_download_url)return{ok:!1,reason:"no_apk_asset",status:200,message:`Release ${String(i.tag_name||"terbaru")} ditemukan di GitHub, tetapi file .apk belum terlampir.`,repo:e};const l={remoteCode:ne(i),remoteName:String(i.tag_name||"").replace(/^v/i,"").trim(),url:s.browser_download_url,assetSize:Number(s.size||0)||0,source:"github",repo:e};try{localStorage.setItem(_,JSON.stringify({repo:e,ts:Date.now(),retryAfterTs:0,release:l}))}catch{}return{ok:!0,release:l,repo:e}}catch(a){const i=a&&a.name==="AbortError";return{ok:!1,reason:i?"timeout":"network_error",status:0,message:i?"Waktu koneksi ke GitHub habis. Periksa jaringan internet Anda.":"Gagal terhubung ke GitHub. Periksa koneksi internet Anda.",repo:e}}finally{r&&clearTimeout(r),x=null}})(),x)}async function M(t=!1){const e=b();if(!e)return!1;const n=v(e.getAppInfo(),{}),r=Number(n.versionCode||0)||0,a=String(n.versionName||"1.0").trim();t&&f("Memeriksa pembaruan APK dari GitHub...","info");const i=await re(!!t),s=i&&i.ok?i.release:null;if(s&&s.url&&s.remoteCode>r)return $({...s,installedCode:r,installedName:a}),!0;const d=window.storeSettings||window.safeStorageGetJson?.("mainstay_store_settings",{})||{},l=Number(d.apk_version_code||0)||0,c=String(d.apk_version_name||"").trim(),o=K();return l>r&&o?($({remoteCode:l,remoteName:c||`1.0.${l}`,installedCode:r,installedName:a,url:o,source:"settings"}),!0):(t&&(i&&!i.ok?f(i.message||"Gagal memeriksa pembaruan dari GitHub.",i.reason==="network_error"||i.reason==="timeout"?"error":"warning"):s&&s.remoteCode===0?f(`Release GitHub v${s.remoteName||"?"} tidak memiliki nomor versionCode yang valid.`,"warning"):f(`APK sudah versi terbaru (v${a}, build ${r}).`,"success")),!1)}function oe(){const t=b();if(!t)return;const e=document.getElementById("modal-android-exit-confirm");if(e){e.remove();return}const n=document.createElement("div");n.id="modal-android-exit-confirm",n.className="confirm-modal-backdrop-in fixed inset-0 z-[9999] bg-slate-950/55 backdrop-blur-[3px] flex items-center justify-center p-4",n.setAttribute("role","dialog"),n.setAttribute("aria-modal","true"),n.setAttribute("aria-labelledby","android-exit-title"),n.innerHTML=`
        <div id="android-exit-card" class="confirm-modal-card-in w-full max-w-[330px] bg-white rounded-[28px] shadow-[0_24px_56px_rgba(15,23,42,0.28)] border border-slate-100 px-6 pt-6 pb-5 text-center">
            <div class="mx-auto w-14 h-14 rounded-full bg-rose-50 text-rose-600 ring-8 ring-rose-50/70 flex items-center justify-center mb-4">
                <i class="fa-solid fa-right-from-bracket text-xl"></i>
            </div>
            <h3 id="android-exit-title" class="text-[17px] font-black text-slate-900 tracking-tight leading-snug">
                Keluar dari Aplikasi?
            </h3>
            <p class="mt-2 text-[12.5px] font-medium text-slate-500 leading-relaxed">
                Pastikan semua pesanan sudah tersimpan. Aplikasi Mainstay POS akan ditutup.
            </p>
            <div class="mt-5 flex items-center gap-2.5">
                <button type="button" id="btn-android-exit-cancel"
                    class="flex-1 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-700 text-[13px] font-extrabold transition cursor-pointer">
                    Batal
                </button>
                <button type="button" id="btn-android-exit-yes"
                    class="flex-[1.2] h-11 rounded-2xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white text-[13px] font-black shadow-lg shadow-rose-600/25 flex items-center justify-center gap-1.5 transition cursor-pointer">
                    <i class="fa-solid fa-power-off text-xs"></i>
                    <span>Keluar</span>
                </button>
            </div>
        </div>
    `,document.body.appendChild(n);const r=()=>{if(n.dataset.closing)return;n.dataset.closing="1",n.classList.remove("confirm-modal-backdrop-in"),n.classList.add("confirm-modal-backdrop-out");const a=n.querySelector("#android-exit-card");a&&(a.classList.remove("confirm-modal-card-in"),a.classList.add("confirm-modal-card-out")),setTimeout(()=>n.remove(),170)};n.querySelector("#btn-android-exit-cancel")?.addEventListener("click",r),n.querySelector("#btn-android-exit-yes")?.addEventListener("click",()=>{n.remove(),typeof t.exitApp=="function"?t.exitApp():t.minimizeToBackground?.()}),n.addEventListener("click",a=>{a.target===n&&r()})}function ie(){const t=["modal-confirm-order-proses","modal-confirm-order-selesai","modal-apk-update-available","modal-android-apk-settings","modal-android-bt-picker"];for(const s of t){const d=document.getElementById(s);if(d&&!d.classList.contains("hidden"))return s==="modal-confirm-order-proses"?(d.classList.add("hidden"),d.classList.remove("flex")):d.remove(),!0}const e=document.getElementById("modal-android-exit-confirm");if(e)return e.remove(),!0;if(typeof window.dismissTopOpenModal=="function"&&window.dismissTopOpenModal())return!0;const n=document.getElementById("owner-inner-panels-container");if(n&&n.children.length>0&&n.innerHTML.trim()!==""&&typeof window.closePanel=="function")return window.closePanel(),!0;const r=document.getElementById("ruang-kerja-kasir");if(r&&!r.classList.contains("hidden")&&r.style.display!=="none"&&typeof window.tutupRuangKerja=="function")return window.tutupRuangKerja(),!0;const a=localStorage.getItem("mainstay_session_role")||"customer",i=localStorage.getItem("mainstay_is_kasir_open")==="true";return(a!=="customer"||i)&&typeof window.prosesLogout=="function"?(window.prosesLogout(a),!0):(oe(),!0)}function se(t){const e=!!t;if(window._lastDeviceOnlineStatus=e,typeof window.perbaruiIndikatorKoneksi=="function"&&window.perbaruiIndikatorKoneksi(e),e)typeof window.pwaTriggerSync=="function"&&window.pwaTriggerSync("android-network-callback");else if(window.posSyncEngine&&typeof window.posSyncEngine.showProactiveBanner=="function"){window.posSyncEngine.updateSyncUI?.();const n=localStorage.getItem("mainstay_session_role")||"customer";(n==="kasir"||n==="owner")&&window.posSyncEngine.showProactiveBanner("⚠️ Mode Offline Aktif","Koneksi terputus. Seluruh fitur POS kasir tetap beroperasi secara offline.","warning")}}let C="",H=0;function N(t,e=0){const n=String(t||"").trim();if(!n)return!1;const r=Date.now();return e===0&&n===C&&r-H<1500?!0:typeof window.focusKasirOrderCard=="function"?(C=n,H=r,window.focusKasirOrderCard(n),!0):(e<10&&setTimeout(()=>N(n,e+1),250),!1)}function q(t){if(!(!t||typeof t.consumePendingOrderKey!="function"))try{const e=String(t.consumePendingOrderKey()||"").trim();e&&N(e,0)}catch{}}function de(){const t=b();if(t){if(typeof t.isNetworkConnected=="function")try{const e=!!t.isNetworkConnected();window._lastDeviceOnlineStatus=e,typeof window.perbaruiIndikatorKoneksi=="function"&&window.perbaruiIndikatorKoneksi(e),e&&typeof window.pwaTriggerSync=="function"&&window.pwaTriggerSync("android-resume")}catch{}q(t)}}function le(){window.openApkDownloadPopup=j,window.openAndroidApkSettingsModal=B,window.checkApkUpdateAvailable=M,window.__handleAndroidBackPress=ie,window.__onAndroidNetworkChange=se,window.__onAndroidResume=de,window.__handleAndroidOrderTap=r=>{const a=b();try{a&&typeof a.consumePendingOrderKey=="function"&&a.consumePendingOrderKey()}catch{}return N(r,0)};const t=document.getElementById("btn-android-apk-settings");t&&t.remove();const e=b();if(!e){window.isAndroidApk=()=>!1,window.nativeHaptic=()=>{},window.showNativeOrderAlert=()=>{},window.updateNativeBgStatus=()=>{},te();return}if(document.documentElement.classList.add("is-android-apk"),window.isAndroidApk=()=>!0,window.nativeHaptic=(r="light")=>{try{typeof e.hapticFeedback=="function"&&e.hapticFeedback(String(r))}catch{}},window.showNativeOrderAlert=(r,a,i=0,s="")=>{try{const d=localStorage.getItem("mainstay_session_role")||"customer";if(d!=="kasir"&&d!=="owner")return;const l=String(r||"Mainstay POS"),c=String(a||""),o=Number(i)||0,u=String(s||"");typeof e.showNativeOrderAlertWithKey=="function"?e.showNativeOrderAlertWithKey(l,c,o,u):typeof e.showNativeOrderNotification=="function"&&e.showNativeOrderNotification(l,c,o)}catch{}},window.updateNativeBgStatus=(r,a)=>{try{typeof e.updateBackgroundNotification=="function"&&e.updateBackgroundNotification(String(r||"Mainstay POS Aktif"),String(a||""))}catch{}},typeof e.isNetworkConnected=="function")try{const r=!!e.isNetworkConnected();window._lastDeviceOnlineStatus=r,typeof window.perbaruiIndikatorKoneksi=="function"&&window.perbaruiIndikatorKoneksi(r)}catch{}const n=()=>{D(e),W(e)};n(),J(e),setTimeout(()=>{n(),q(e)},600),setTimeout(n,2e3),setTimeout(()=>M(!1),3500)}export{le as i};
