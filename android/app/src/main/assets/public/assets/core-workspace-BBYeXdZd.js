const ee="atthoriqi-154406",te="1:365815858196:web:e2404cb1d94774913dd301",ae="AIzaSyANxkal3Ox-IZVI4EqmvX3qaR3Ou9uytxo",ne="atthoriqi-154406.firebaseapp.com",ie="ai-studio-menumainstay-926dbea2-042d-427d-b108-00e51292d1d3",oe="atthoriqi-154406.firebasestorage.app",se="365815858196",re="",le="365815858196-4p2ub7q0vocb42lidnrmefrlh2uhbgkn.apps.googleusercontent.com",ce="",Y={projectId:ee,appId:te,apiKey:ae,authDomain:ne,firestoreDatabaseId:ie,storageBucket:oe,messagingSenderId:se,measurementId:re,oAuthClientId:le,recaptchaSiteKey:ce};let D=[],O=!1,E="",V=!1;window.mainstaySheets={async _apiFetch(e,r={},{interactive:a=!1}={}){const i=await window.googleDriveAuth.ensureValidToken({interactive:a});if(!i)throw new Error('Akun Google belum terhubung. Silakan klik "Sign in with Google" terlebih dahulu.');const o={...r.headers||{},Authorization:`Bearer ${i}`},n=await fetch(e,{...r,headers:o});if(n.status===401)throw window.googleDriveAuth.clearToken(),E="Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.",typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection(),new Error(E);return n},_buildLaporanValuesPayload(){const e=window._currentLaporanState;if(!e)return null;const r=e.scopeLabel||"Pusat Utama",a=e.startDate||"-",i=e.endDate||"-",o=Number(e.grandTotalOmzet||0),n=Number(e.totalHpp??e.totalHppMenuTerjual??0),t=Number(e.grossProfit??e.labaKotorMenu??o-n),s=Number(e.totalBebanOperasional??0),d=Number(e.totalStockPurchaseCost??e.totalKulakanStok??0),l=Number(e.totalSalaryBudget??e.totalGajiPeriode??0),u=Number(e.totalWasteLoss??0),p=Number(e.totalJamuanHpp??0),m=Number(e.totalPriveHpp??0),g=Number(e.labaUsahaSebelumPrive??t-s-l-u-p),f=Number(e.netProfit??e.labaBersihHpp??g-m),w=Number(e.cashflowSurplus??e.surplusKasRiil??o-d-s-l),b=Number(e.totalInventoryAssetVal??e.totalNilaiAsetStok??0),x=new Date().toLocaleString("id-ID")+" WIB",k=[["MAINSTAY DRINK POS — LAPORAN KEUANGAN",""],["Outlet / Cakupan",r],["Periode",`${a} s/d ${i}`],["Waktu Ekspor",x],["",""],["Komponen Keuangan","Nominal (Rp)"],["Omzet Kotor",o],["HPP Menu Terjual",n],["Laba Kotor Menu",t],["Beban Operasional",s],["Belanja Kulakan Stok",d],["Estimasi Gaji Staff",l],["Beban Waste (Stok Rusak)",u],["Jamuan Bisnis (Complimentary HPP)",p],["Laba Usaha (Sebelum Prive Owner)",g],["Pengambilan Prive Owner (HPP)",m],["Laba Bersih (Net Profit)",f],["Surplus Arus Kas Riil",w],["Nilai Aset Stok Gudang",b],["Tunai (Cash)",Number(e.totalCash||0)],["Non-Tunai (QRIS)",Number(e.totalQris||0)],["Total Transaksi Selesai",Number(e.totalTrx??(e.qtyCash||0)+(e.qtyQris||0))]],y=Array.isArray(e.menuBreakdown)&&e.menuBreakdown.length>0?e.menuBreakdown:Array.isArray(e.menuProfitList)?e.menuProfitList:[],v=[["Nama Menu","Kategori","Qty Terjual","Omzet (Rp)","HPP (Rp)","Laba Kotor (Rp)","Margin (%)"]];y.forEach(c=>{v.push([(c==null?void 0:c.name)||"Menu",(c==null?void 0:c.category)||"-",Number((c==null?void 0:c.qty)||0),Number((c==null?void 0:c.revenue)||0),Number((c==null?void 0:c.hpp)??(c==null?void 0:c.totalHpp)??0),Number((c==null?void 0:c.profit)??Number((c==null?void 0:c.revenue)||0)-Number((c==null?void 0:c.hpp)??(c==null?void 0:c.totalHpp)??0)),Number((c==null?void 0:c.marginPct)||0)])});const S=Array.isArray(e.completedOrdersList)?e.completedOrdersList:[],$=[["Kode Order","Waktu","Pelanggan","Metode","Kanal","Total (Rp)","Kasir"]];return S.slice(0,500).forEach(c=>{$.push([(c==null?void 0:c.orderId)||(c==null?void 0:c.id)||"-",(c==null?void 0:c.waktu)||(c!=null&&c.timestamp?new Date(c.timestamp).toLocaleString("id-ID"):"-"),(c==null?void 0:c.customerName)||(c==null?void 0:c.namaPelanggan)||"Umum",(c==null?void 0:c.paymentMethod)||(c==null?void 0:c.metode)||"-",(c==null?void 0:c.tipePesanan)||(c==null?void 0:c.channel)||"-",Number((c==null?void 0:c.totalAmount)??(c==null?void 0:c.total)??0),(c==null?void 0:c.kasir)||(c==null?void 0:c.cashier)||"-"])}),{title:`Mainstay_Laporan_${String(r).replace(/[^a-zA-Z0-9_-]+/g,"_")}_${a}_${i}`.slice(0,95),summaryRows:k,menuRows:v,trxRows:$}},async listSpreadsheets({interactive:e=!1,force:r=!1}={}){var a;if(!((a=window.googleDriveAuth)!=null&&a.isConnected())&&!e)return D=[],typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection(),[];if(O&&!r)return D;O=!0,E="",typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection();try{const o=`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false")}&pageSize=15&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,webViewLink)`,n=await this._apiFetch(o,{method:"GET"},{interactive:e});if(!n.ok){const s=await n.text().catch(()=>"");throw new Error(`Gagal memuat daftar Google Sheets (${n.status}): ${s.slice(0,120)}`)}const t=await n.json();return D=Array.isArray(t==null?void 0:t.files)?t.files:[],D}catch(i){return E=(i==null?void 0:i.message)||"Gagal memuat Google Sheets.",[]}finally{O=!1,typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection()}},async getSpreadsheetMeta(e){const r=await this._apiFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(e)}?fields=spreadsheetId,properties.title,sheets(properties(sheetId,title))`,{method:"GET"},{interactive:!0});if(!r.ok)throw new Error(`Gagal membaca struktur spreadsheet (${r.status}).`);return await r.json()},async readSheetValues(e,r,a="A1:Z100"){const i=encodeURIComponent(`'${String(r).replace(/'/g,"''")}'!${a}`),o=await this._apiFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(e)}/values/${i}`,{method:"GET"},{interactive:!0});if(!o.ok)throw new Error(`Gagal membaca data tab "${r}" (${o.status}).`);const n=await o.json();return Array.isArray(n==null?void 0:n.values)?n.values:[]},async exportCurrentLaporanToSheets(){const e=this._buildLaporanValuesPayload();if(!e){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Data laporan belum ditarik. Buka menu Keuangan & Laporan lalu klik Tarik & Sync terlebih dahulu.","warning",3800);return}V=!0,typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection();try{if(!await window.googleDriveAuth.ensureValidToken({interactive:!0}))throw new Error("Login Google diperlukan untuk membuat Google Sheets.");const a=await this._apiFetch("https://sheets.googleapis.com/v4/spreadsheets",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({properties:{title:e.title},sheets:[{properties:{title:"Ringkasan Keuangan",index:0}},{properties:{title:"Performa Menu",index:1}},{properties:{title:"Transaksi",index:2}}]})},{interactive:!0});if(!a.ok){const s=await a.text().catch(()=>"");throw new Error(`Gagal membuat spreadsheet baru (${a.status}): ${s.slice(0,140)}`)}const i=await a.json(),o=i.spreadsheetId,n=i.spreadsheetUrl||`https://docs.google.com/spreadsheets/d/${o}`,t=await this._apiFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(o)}/values:batchUpdate`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({valueInputOption:"USER_ENTERED",data:[{range:"'Ringkasan Keuangan'!A1",values:e.summaryRows},{range:"'Performa Menu'!A1",values:e.menuRows},{range:"'Transaksi'!A1",values:e.trxRows}]})},{interactive:!1});if(!t.ok)throw new Error(`Spreadsheet dibuat, tetapi gagal menulis data (${t.status}).`);return typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Laporan berhasil dikirim ke Google Sheets: ${e.title}`,"success",4200),await this.listSpreadsheets({force:!0}).catch(()=>{}),typeof window.tampilkanKonfirmasiGlobal=="function"&&window.tampilkanKonfirmasiGlobal({title:"Google Sheets Berhasil Dibuat",message:`Spreadsheet "${e.title}" sudah berisi Ringkasan Keuangan, Performa Menu, dan daftar Transaksi.`,subtext:"Anda dapat membukanya di browser atau melihat pratinjaunya langsung di panel Google Sheets.",icon:"fa-table",confirmText:"Tutup",cancelText:null,isDanger:!1}),{spreadsheetId:o,spreadsheetUrl:n}}catch(r){E=(r==null?void 0:r.message)||"Gagal mengekspor laporan ke Google Sheets.",typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(E,"error",4200)}finally{V=!1,typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection()}},syncLaporanIntoExistingSheet(e,r){const a=this._buildLaporanValuesPayload();if(!a){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Data laporan belum siap. Buka Laporan Keuangan dan klik Tarik & Sync terlebih dahulu.","warning",3500);return}window.tampilkanKonfirmasiGlobal({title:"Perbarui Isi Google Sheets?",message:`Data pada tab pertama di spreadsheet "${r}" akan diganti dengan Ringkasan Keuangan periode terbaru.`,subtext:"Tindakan ini menimpa isi sel pada tab pertama di spreadsheet tersebut.",icon:"fa-rotate",confirmText:"Ya, Perbarui",cancelText:"Batal",isDanger:!0,onConfirm:async()=>{var i,o,n;try{const t=await this.getSpreadsheetMeta(e),s=(n=(o=(i=t==null?void 0:t.sheets)==null?void 0:i[0])==null?void 0:o.properties)==null?void 0:n.title;if(!s)throw new Error("Tidak menemukan tab aktif pada spreadsheet.");const d=`'${String(s).replace(/'/g,"''")}'!A1:Z200`,l=await this._apiFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(e)}/values/${encodeURIComponent(d)}:clear`,{method:"POST"},{interactive:!0});if(!l.ok)throw new Error(`Gagal membersihkan tab "${s}" (${l.status}).`);const u=await this._apiFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(e)}/values/${encodeURIComponent(`'${String(s).replace(/'/g,"''")}'!A1`)}?valueInputOption=USER_ENTERED`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({values:a.summaryRows})},{interactive:!1});if(!u.ok)throw new Error(`Gagal menulis data ke tab "${s}" (${u.status}).`);typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Tab "${s}" pada "${r}" berhasil diperbarui.`,"success",3600),this.listSpreadsheets({force:!0}).catch(()=>{})}catch(t){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi((t==null?void 0:t.message)||"Gagal memperbarui Google Sheets.","error",4e3)}}})},deleteSpreadsheet(e,r){window.tampilkanKonfirmasiGlobal({title:"Hapus Google Sheets?",message:`Spreadsheet "${r}" akan dipindahkan ke Sampah (Trash) Google Drive Anda.`,subtext:"Anda masih bisa memulihkannya dari Sampah Google Drive selama 30 hari.",icon:"fa-trash-can",confirmText:"Ya, Hapus",cancelText:"Batal",isDanger:!0,onConfirm:async()=>{try{const a=await this._apiFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(e)}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({trashed:!0})},{interactive:!0});if(!a.ok)throw new Error(`Gagal menghapus spreadsheet (${a.status}).`);D=D.filter(i=>i.id!==e),typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection(),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`"${r}" dipindahkan ke Sampah Drive.`,"success")}catch(a){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi((a==null?void 0:a.message)||"Gagal menghapus spreadsheet.","error")}}})},async openPreviewModal(e,r,a=""){const i=document.getElementById("modal-sheets-preview");i&&i.remove();const o=document.createElement("div");o.id="modal-sheets-preview",o.className="fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in",o.innerHTML=`
            <div class="bg-white w-full max-w-4xl max-h-[88vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
                <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
                    <div class="min-w-0">
                        <h3 class="text-sm font-black truncate flex items-center gap-2">
                            <i class="fa-solid fa-table text-emerald-400"></i> ${String(r||"Google Sheets").replace(/</g,"&lt;")}
                        </h3>
                        <p id="sheets-preview-subtitle" class="text-[10px] text-slate-300 font-bold">Memuat tab dan isi spreadsheet...</p>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <select id="sheets-preview-tab-select" class="hidden bg-slate-800 border border-slate-600 text-white text-[11px] font-bold rounded-lg px-2.5 py-1.5 outline-none cursor-pointer"></select>
                        <button type="button" onclick="document.getElementById('modal-sheets-preview')?.remove()" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black flex items-center justify-center cursor-pointer">✕</button>
                    </div>
                </div>
                <div id="sheets-preview-body" class="flex-1 overflow-auto p-4 text-xs text-slate-700">
                    <div class="py-12 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin text-lg mr-2"></i>Membaca data langsung dari Google Sheets...</div>
                </div>
            </div>
        `,document.body.appendChild(o);const n=(t,s)=>{const d=document.getElementById("sheets-preview-body"),l=document.getElementById("sheets-preview-subtitle");if(!d)return;if(l&&(l.textContent=`Tab: ${s} • ${t.length} baris`),!t||t.length===0){d.innerHTML=`<div class="py-12 text-center text-slate-400 italic font-bold">Tab "${String(s).replace(/</g,"&lt;")}" belum memiliki data.</div>`;return}const u=f=>String(f??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),p=t.reduce((f,w)=>Math.max(f,Array.isArray(w)?w.length:0),0),m=t[0]||[],g=t.slice(1);d.innerHTML=`
                <div class="overflow-x-auto border border-slate-200 rounded-xl">
                    <table class="min-w-full border-collapse text-[11px]">
                        <thead class="bg-slate-100 text-slate-800 font-black">
                            <tr>${Array.from({length:p},(f,w)=>`<th class="px-3 py-2 text-left border-b border-r border-slate-200 whitespace-nowrap">${u(m[w]??"")}</th>`).join("")}</tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${g.map(f=>`<tr class="hover:bg-slate-50">${Array.from({length:p},(w,b)=>`<td class="px-3 py-1.5 border-r border-slate-100 whitespace-nowrap">${u((f==null?void 0:f[b])??"")}</td>`).join("")}</tr>`).join("")}
                        </tbody>
                    </table>
                </div>
            `};try{const t=await this.getSpreadsheetMeta(e),s=Array.isArray(t==null?void 0:t.sheets)?t.sheets.map(p=>{var m;return(m=p==null?void 0:p.properties)==null?void 0:m.title}).filter(Boolean):[];if(s.length===0)throw new Error("Spreadsheet tidak memiliki tab.");const d=a&&s.includes(a)?a:s[0],l=document.getElementById("sheets-preview-tab-select");l&&(l.innerHTML=s.map(p=>`<option value="${String(p).replace(/"/g,"&quot;")}" ${p===d?"selected":""}>${String(p).replace(/</g,"&lt;")}</option>`).join(""),l.classList.remove("hidden"),l.onchange=async()=>{const p=l.value,m=document.getElementById("sheets-preview-body");m&&(m.innerHTML='<div class="py-10 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat tab...</div>');try{const g=await this.readSheetValues(e,p);n(g,p)}catch(g){m&&(m.innerHTML=`<div class="py-10 text-center text-rose-600 font-bold">${String((g==null?void 0:g.message)||g).replace(/</g,"&lt;")}</div>`)}});const u=await this.readSheetValues(e,d);n(u,d)}catch(t){const s=document.getElementById("sheets-preview-body");s&&(s.innerHTML=`<div class="py-10 text-center text-rose-600 font-bold">${String((t==null?void 0:t.message)||t).replace(/</g,"&lt;")}</div>`)}}};window.renderGoogleSheetsSection=()=>{var n,t,s,d;const e=document.getElementById("db-sheets-status-card");if(!e)return;const r=!!((t=(n=window.googleDriveAuth)==null?void 0:n.isConnected)!=null&&t.call(n)),a=(d=(s=window.googleDriveAuth)==null?void 0:s.getUser)==null?void 0:d.call(s);if(!r){e.innerHTML=`
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid fa-table"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">Google Sheets Laporan</h3>
                        <p class="text-[10px] font-medium text-slate-500 mt-0.5 leading-snug">Hubungkan akun Google untuk mengekspor laporan keuangan (termasuk Waste &amp; Suguhan) ke Google Sheets, melihat isi tab, dan memperbarui spreadsheet.</p>
                    </div>
                </div>
                <button type="button" onclick="window.googleDriveAuth.connect().then(() => window.mainstaySheets?.listSpreadsheets({ force: true })).catch(e => window.tampilkanNotifikasi?.(e.message, 'error'))" class="shrink-0 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 border border-slate-300 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign in with Google</span>
                </button>
            </div>
        `;return}const i=l=>String(l||"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"),o=O?'<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat daftar Google Sheets...</div>':D.length===0?'<p class="text-[10px] text-slate-400 text-center py-3 italic">Belum ada file Google Sheets di akun ini. Klik <strong>Buat Sheet Laporan</strong> untuk mengekspor laporan pertama.</p>':D.map(l=>{const u=l.modifiedTime?new Date(l.modifiedTime).toLocaleString("id-ID"):"-",p=i(l.id),m=i(l.name||"Spreadsheet"),g=l.webViewLink?String(l.webViewLink).replace(/"/g,"&quot;"):`https://docs.google.com/spreadsheets/d/${encodeURIComponent(l.id)}`;return`
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] font-black text-slate-800 truncate">${String(l.name||"Spreadsheet").replace(/</g,"&lt;")}</p>
                            <p class="text-[10px] font-bold text-slate-500">Diubah: ${u}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
                            <button type="button" onclick="window.mainstaySheets.openPreviewModal('${p}', '${m}')" class="px-2 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black transition cursor-pointer" title="Lihat isi tab">
                                <i class="fa-solid fa-eye mr-1"></i>Lihat
                            </button>
                            <button type="button" onclick="window.mainstaySheets.syncLaporanIntoExistingSheet('${p}', '${m}')" class="px-2 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black transition cursor-pointer" title="Perbarui tab pertama dari laporan terbaru">
                                <i class="fa-solid fa-rotate mr-1"></i>Perbarui
                            </button>
                            <a href="${g}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-black transition" title="Buka di Google Sheets">
                                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                            </a>
                            <button type="button" onclick="window.mainstaySheets.deleteSpreadsheet('${p}', '${m}')" class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-black transition cursor-pointer" title="Pindahkan ke Sampah">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </div>
                    </div>
                `}).join("");e.innerHTML=`
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-green-100 text-green-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-table"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 truncate">Google Sheets Laporan</h4>
                        <p class="text-[10px] font-bold text-slate-500 truncate">${(a==null?void 0:a.email)||"Terhubung"} • Ringkasan, Menu &amp; Transaksi</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" onclick="window.mainstayPicker?.openDrivePicker({ viewMode: 'sheets' })" class="px-2.5 py-1.5 bg-sky-600 hover:bg-sky-700 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1" title="Pilih spreadsheet lewat Google Picker">
                        <i class="fa-solid fa-folder-open"></i> Pilih
                    </button>
                    <button type="button" ${V?"disabled":""} onclick="window.mainstaySheets.exportCurrentLaporanToSheets()" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid ${V?"fa-circle-notch fa-spin":"fa-plus"}"></i> Buat Sheet Laporan
                    </button>
                    <button type="button" onclick="window.mainstaySheets.listSpreadsheets({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black transition cursor-pointer" title="Segarkan daftar Google Sheets">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${E?`<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${String(E).replace(/</g,"&lt;")}</p>`:""}
            <div class="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                ${o}
            </div>
        </div>
    `};let _=null,q=[],j="",L=!1;window.mainstayPicker={async _ensureGapiPickerLoaded(){var e,r;return(r=(e=window.google)==null?void 0:e.picker)!=null&&r.PickerBuilder?window.google.picker:(_||(_=new Promise((a,i)=>{const o=()=>{if(!window.gapi||typeof window.gapi.load!="function"){i(new Error("Google API loader (gapi) tidak tersedia."));return}window.gapi.load("picker",{callback:()=>{var s,d;(d=(s=window.google)==null?void 0:s.picker)!=null&&d.PickerBuilder?a(window.google.picker):i(new Error("Modul Google Picker gagal dimuat."))},onerror:()=>i(new Error("Gagal mengunduh modul Google Picker."))})};if(window.gapi&&typeof window.gapi.load=="function"){o();return}const n=document.querySelector('script[data-mainstay-gapi="1"]');if(n){n.addEventListener("load",o,{once:!0}),n.addEventListener("error",()=>i(new Error("Gagal memuat skrip Google API.")),{once:!0});return}const t=document.createElement("script");t.src="https://apis.google.com/js/api.js",t.async=!0,t.defer=!0,t.dataset.mainstayGapi="1",t.onload=o,t.onerror=()=>i(new Error("Gagal memuat skrip https://apis.google.com/js/api.js. Periksa koneksi internet Anda.")),document.head.appendChild(t)}).catch(a=>{throw _=null,a})),_)},async openDrivePicker({viewMode:e="all",onPicked:r=null}={}){L=!0,j="",typeof window.renderGooglePickerSection=="function"&&window.renderGooglePickerSection();try{const a=await window.googleDriveAuth.ensureValidToken({interactive:!0});if(!a)throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');await this._ensureGapiPickerLoaded();const i=window.location.ancestorOrigins&&window.location.ancestorOrigins.length>0?window.location.ancestorOrigins[window.location.ancestorOrigins.length-1]:window.location.origin,o=new window.google.picker.PickerBuilder().setOAuthToken(a).setOrigin(i).setCallback(t=>{if((t==null?void 0:t.action)===window.google.picker.Action.PICKED&&Array.isArray(t==null?void 0:t.docs)&&t.docs.length>0){const s=t.docs[0],d={id:s.id||"",name:s.name||"File Google Drive",mimeType:s.mimeType||"",url:s.url||(s.id?`https://drive.google.com/file/d/${encodeURIComponent(s.id)}/view`:""),pickedAt:new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"})};q=[d,...q.filter(l=>l.id!==d.id)].slice(0,8),typeof window.renderGooglePickerSection=="function"&&window.renderGooglePickerSection(),typeof r=="function"?r(s):this._handleDefaultPickedFile(d)}});if(e==="sheets"){const t=new window.google.picker.DocsView(window.google.picker.ViewId.SPREADSHEETS);o.addView(t)}else o.addView(window.google.picker.ViewId.DOCS),o.addView(new window.google.picker.DocsView(window.google.picker.ViewId.SPREADSHEETS)),window.google.picker.DocsUploadView&&o.addView(new window.google.picker.DocsUploadView);o.build().setVisible(!0)}catch(a){j=(a==null?void 0:a.message)||"Gagal membuka Google Picker.",typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(j,"error",4200)}finally{L=!1,typeof window.renderGooglePickerSection=="function"&&window.renderGooglePickerSection()}},_handleDefaultPickedFile(e){var i,o;if(!(e!=null&&e.id))return;const r=e.mimeType==="application/vnd.google-apps.spreadsheet",a=/\.(json|gz)$/i.test(e.name||"");if(r&&typeof((i=window.mainstaySheets)==null?void 0:i.openPreviewModal)=="function"){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Membuka pratinjau Google Sheets: ${e.name}`,"success"),window.mainstaySheets.openPreviewModal(e.id,e.name);return}if(a&&typeof((o=window.mainstayDriveBackup)==null?void 0:o.downloadBackupFile)=="function"){window.tampilkanKonfirmasiGlobal({title:"Unduh File Backup dari Drive?",message:`Anda memilih file backup "${e.name}". Ingin mengunduhnya ke perangkat sekarang?`,subtext:"Setelah terunduh, Anda dapat memulihkannya melalui tombol Restore dari File Backup.",icon:"fa-download",confirmText:"Ya, Unduh",cancelText:"Nanti",isDanger:!1,onConfirm:()=>{window.mainstayDriveBackup.downloadBackupFile(e.id,e.name)}});return}typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`File dipilih: ${e.name}`,"success")}};window.renderGooglePickerSection=()=>{var n,t,s,d;const e=document.getElementById("db-picker-status-card");if(!e)return;const r=!!((t=(n=window.googleDriveAuth)==null?void 0:n.isConnected)!=null&&t.call(n)),a=(d=(s=window.googleDriveAuth)==null?void 0:s.getUser)==null?void 0:d.call(s);if(!r){e.innerHTML=`
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid fa-folder-open"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">Google Picker (Pilih File Drive)</h3>
                        <p class="text-[10px] font-medium text-slate-500 mt-0.5 leading-snug">Hubungkan akun Google untuk mencari, memilih, dan mengunggah file Google Drive atau Google Sheets langsung dari jendela pemilih resmi Google.</p>
                    </div>
                </div>
                <button type="button" onclick="window.googleDriveAuth.connect().then(() => window.renderGooglePickerSection?.()).catch(e => window.tampilkanNotifikasi?.(e.message, 'error'))" class="shrink-0 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 border border-slate-300 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign in with Google</span>
                </button>
            </div>
        `;return}const i=l=>String(l||"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"),o=q.length===0?'<p class="text-[10px] text-slate-400 text-center py-2.5 italic">Belum ada file yang dipilih di sesi ini. Klik <strong>Pilih File Drive</strong> untuk membuka Google Picker.</p>':q.map(l=>{const u=l.mimeType==="application/vnd.google-apps.spreadsheet",p=h(l.name),m=l.url?h(l.url):`https://drive.google.com/file/d/${encodeURIComponent(l.id)}/view`;return`
                <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                    <div class="min-w-0 flex-1">
                        <p class="text-[11px] font-black text-slate-800 truncate">${p}</p>
                        <p class="text-[10px] font-bold text-slate-500">Dipilih pukul ${h(l.pickedAt||"-")}</p>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        ${u?`<button type="button" onclick="window.mainstaySheets?.openPreviewModal('${i(l.id)}', '${i(l.name)}')" class="px-2 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black cursor-pointer" title="Lihat isi spreadsheet"><i class="fa-solid fa-eye"></i></button>`:""}
                        <a href="${m}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-black" title="Buka di Google Drive"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
                    </div>
                </div>
            `}).join("");e.innerHTML=`
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-folder-open"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 truncate">Google Picker (Pilih File Drive)</h4>
                        <p class="text-[10px] font-bold text-slate-500 truncate">${h((a==null?void 0:a.email)||"Terhubung")} • Pilih &amp; Unggah File</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" ${L?"disabled":""} onclick="window.mainstayPicker.openDrivePicker({ viewMode: 'all' })" class="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid ${L?"fa-circle-notch fa-spin":"fa-folder-open"}"></i> Pilih File Drive
                    </button>
                    <button type="button" ${L?"disabled":""} onclick="window.mainstayPicker.openDrivePicker({ viewMode: 'sheets' })" class="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-[10px] font-black transition cursor-pointer">
                        <i class="fa-solid fa-table mr-1"></i>Sheets
                    </button>
                </div>
            </div>
            ${j?`<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${h(j)}</p>`:""}
            <div class="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
                ${o}
            </div>
        </div>
    `};let P=[],K=!1,T="",J=!1;const de=e=>{var i,o,n;const r=(i=e==null?void 0:e.body)==null?void 0:i.content;if(!Array.isArray(r))return"";const a=[];for(const t of r)if((o=t==null?void 0:t.paragraph)!=null&&o.elements){const s=t.paragraph.elements.map(d=>{var l;return((l=d==null?void 0:d.textRun)==null?void 0:l.content)||""}).join("");a.push(s)}else if((n=t==null?void 0:t.table)!=null&&n.tableRows)for(const s of t.table.tableRows){const d=(s.tableCells||[]).map(l=>(l.content||[]).map(u=>{var p;return(((p=u==null?void 0:u.paragraph)==null?void 0:p.elements)||[]).map(m=>{var g;return((g=m==null?void 0:m.textRun)==null?void 0:g.content)||""}).join("").trim()}).filter(Boolean).join(" "));a.push(d.join(" | ")+`
`)}return a.join("").trim()};window.mainstayDocs={async _apiFetch(e,r={},{interactive:a=!1}={}){const i=await window.googleDriveAuth.ensureValidToken({interactive:a});if(!i)throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');const o={...r.headers||{},Authorization:`Bearer ${i}`},n=await fetch(e,{...r,headers:o});if(n.status===401)throw window.googleDriveAuth.clearToken(),T="Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.",typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection(),new Error(T);return n},_buildReportDocContent(){const e=window._currentLaporanState;if(!e)return null;const a=(window.storeSettings||JSON.parse(localStorage.getItem("mainstay_store_settings")||"{}")).store_title||"Mainstay Drink",i=e.scopeLabel||"Pusat Utama",o=e.startDate||"-",n=e.endDate||"-",t=c=>typeof formatUang=="function"?formatUang(Number(c||0)):`Rp ${Number(c||0).toLocaleString("id-ID")}`,s=new Date().toLocaleString("id-ID")+" WIB",d=Number(e.grandTotalOmzet||0),l=Number(e.totalHpp??e.totalHppMenuTerjual??0),u=Number(e.grossProfit??d-l),p=Number(e.totalExpenses??e.totalBebanOperasional??0),m=Number(e.totalStockPurchaseCost??0),g=Number(e.totalSalaryBudget??0),f=Number(e.totalWasteLoss??0),w=Number(e.totalJamuanHpp??0),b=Number(e.totalPriveHpp??0),x=Number(e.labaUsahaSebelumPrive??u-p-g-f-w),k=Number(e.netProfit??x-b),y=Number(e.cashflowSurplus??0),v=Number(e.totalInventoryAssetVal??0),S=Array.isArray(e.menuBreakdown)&&e.menuBreakdown.length>0?e.menuBreakdown.slice(0,10):[],$=[`${a.toUpperCase()} — MEMO LAPORAN KEUANGAN`,`Outlet / Cakupan : ${i}`,`Periode          : ${o} s/d ${n}`,`Waktu Ekspor     : ${s}`,"","RINGKASAN LABA RUGI & ARUS KAS",`- Omzet Kotor                     : ${t(d)} (${Number(e.totalTrx||0)} Trx)`,`- HPP Menu Terjual                : ${t(l)}`,`- Laba Kotor Menu                 : ${t(u)}`,`- Beban Operasional               : ${t(p)}`,`- Belanja Kulakan Stok            : ${t(m)}`,`- Estimasi Gaji Staff             : ${t(g)}`,`- Beban Waste (Stok Rusak)        : ${t(f)}`,`- Jamuan Bisnis (Complimentary)   : ${t(w)}`,`- Laba Usaha Sebelum Prive Owner  : ${t(x)}`,`- Pengambilan Prive Owner (HPP)   : ${t(b)}`,`- Laba Bersih (Net Profit)        : ${t(k)}`,`- Surplus Arus Kas Riil           : ${t(y)}`,`- Nilai Aset Stok Gudang          : ${t(v)}`,`- Tunai: ${t(e.totalCash||0)} | QRIS: ${t(e.totalQris||0)}`];return S.length>0&&($.push("","TOP PERFORMA MENU"),S.forEach((c,I)=>{$.push(`${I+1}. ${(c==null?void 0:c.name)||"Menu"} — ${Number((c==null?void 0:c.qty)||0)} pcs | Omzet ${t((c==null?void 0:c.revenue)||0)}`)})),$.push("","Dibuat otomatis dari Mainstay Drink POS."),{title:`Mainstay_Memo_${String(i).replace(/[^a-zA-Z0-9_-]+/g,"_")}_${o}_${n}`.slice(0,95),text:$.join(`
`)+`
`}},async listDocs({interactive:e=!1,force:r=!1}={}){var a,i;if(!((i=(a=window.googleDriveAuth)==null?void 0:a.isConnected)!=null&&i.call(a))&&!e)return P=[],typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection(),[];if(K&&!r)return P;K=!0,T="",typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection();try{const n=`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent("mimeType='application/vnd.google-apps.document' and trashed=false")}&pageSize=12&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,webViewLink)`,t=await this._apiFetch(n,{method:"GET"},{interactive:e});if(!t.ok){const d=await t.text().catch(()=>"");throw new Error(`Gagal memuat daftar Google Docs (${t.status}): ${d.slice(0,120)}`)}const s=await t.json();return P=Array.isArray(s==null?void 0:s.files)?s.files:[],P}catch(o){return T=(o==null?void 0:o.message)||"Gagal memuat Google Docs.",[]}finally{K=!1,typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection()}},async exportCurrentLaporanToDoc(){const e=this._buildReportDocContent();if(!e)return typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Data laporan belum siap. Buka Keuangan & Laporan lalu klik Tarik & Sync terlebih dahulu.","warning",3800),null;J=!0,T="",typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection();try{const r=await this._apiFetch("https://docs.googleapis.com/v1/documents",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:e.title})},{interactive:!0});if(!r.ok){const n=await r.text().catch(()=>"");throw new Error(`Gagal membuat Google Docs (${r.status}): ${n.slice(0,140)}`)}const i=(await r.json()).documentId,o=await this._apiFetch(`https://docs.googleapis.com/v1/documents/${encodeURIComponent(i)}:batchUpdate`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requests:[{insertText:{location:{index:1},text:e.text}}]})},{interactive:!1});if(!o.ok)throw new Error(`Dokumen dibuat, tetapi gagal menulis isi (${o.status}).`);return typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Memo laporan berhasil dibuat di Google Docs: ${e.title}`,"success",4e3),await this.listDocs({force:!0}).catch(()=>{}),i}catch(r){return T=(r==null?void 0:r.message)||"Gagal mengekspor laporan ke Google Docs.",typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(T,"error",4200),null}finally{J=!1,typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection()}},appendReportToDoc(e,r){const a=this._buildReportDocContent();if(!a){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Data laporan belum siap. Buka Keuangan & Laporan lalu klik Tarik & Sync terlebih dahulu.","warning");return}window.tampilkanKonfirmasiGlobal({title:"Tambahkan Laporan ke Dokumen?",message:`Ringkasan keuangan terbaru akan ditambahkan ke bagian akhir dokumen "${r}".`,subtext:"Isi dokumen sebelumnya tetap dipertahankan.",icon:"fa-file-circle-plus",confirmText:"Ya, Tambahkan",cancelText:"Batal",isDanger:!1,onConfirm:async()=>{var i;try{const o=await this._apiFetch(`https://docs.googleapis.com/v1/documents/${encodeURIComponent(e)}`,{method:"GET"},{interactive:!0});if(!o.ok)throw new Error(`Gagal membaca dokumen (${o.status}).`);const n=await o.json(),t=((i=n==null?void 0:n.body)==null?void 0:i.content)||[],s=t.length>0?Number(t[t.length-1].endIndex||2):2,d=Math.max(1,s-1),l=await this._apiFetch(`https://docs.googleapis.com/v1/documents/${encodeURIComponent(e)}:batchUpdate`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requests:[{insertText:{location:{index:d},text:`

${a.text}`}}]})},{interactive:!1});if(!l.ok)throw new Error(`Gagal memperbarui dokumen (${l.status}).`);typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Laporan ditambahkan ke "${r}".`,"success"),this.listDocs({force:!0}).catch(()=>{})}catch(o){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi((o==null?void 0:o.message)||"Gagal menambahkan isi ke dokumen.","error")}}})},async openPreviewModal(e,r){const a=document.getElementById("modal-docs-preview");a&&a.remove();const i=document.createElement("div");i.id="modal-docs-preview",i.className="fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in",i.innerHTML=`
            <div class="bg-white w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
                <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
                    <div class="min-w-0">
                        <h3 class="text-sm font-black truncate flex items-center gap-2"><i class="fa-solid fa-file-lines text-blue-400"></i> ${h(r||"Google Docs")}</h3>
                        <p class="text-[10px] text-slate-300 font-bold">Pratinjau langsung dari Google Docs API</p>
                    </div>
                    <button type="button" onclick="document.getElementById('modal-docs-preview')?.remove()" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black flex items-center justify-center cursor-pointer shrink-0">✕</button>
                </div>
                <div id="docs-preview-body" class="flex-1 overflow-auto p-5 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-medium">
                    <div class="py-10 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat isi dokumen...</div>
                </div>
            </div>
        `,document.body.appendChild(i);try{const o=await this._apiFetch(`https://docs.googleapis.com/v1/documents/${encodeURIComponent(e)}`,{method:"GET"},{interactive:!0});if(!o.ok)throw new Error(`Gagal membaca dokumen (${o.status}).`);const n=await o.json(),t=de(n)||"(Dokumen kosong)",s=document.getElementById("docs-preview-body");s&&(s.textContent=t)}catch(o){const n=document.getElementById("docs-preview-body");n&&(n.innerHTML=`<div class="py-10 text-center text-rose-600 font-bold">${h((o==null?void 0:o.message)||o)}</div>`)}},deleteDoc(e,r){window.tampilkanKonfirmasiGlobal({title:"Hapus Google Docs?",message:`Dokumen "${r}" akan dipindahkan ke Sampah (Trash) Google Drive Anda.`,subtext:"Anda masih bisa memulihkannya dari Sampah Google Drive selama 30 hari.",icon:"fa-trash-can",confirmText:"Ya, Hapus",cancelText:"Batal",isDanger:!0,onConfirm:async()=>{try{const a=await this._apiFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(e)}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({trashed:!0})},{interactive:!0});if(!a.ok)throw new Error(`Gagal menghapus dokumen (${a.status}).`);P=P.filter(i=>i.id!==e),typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection(),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`"${r}" dipindahkan ke Sampah Drive.`,"success")}catch(a){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi((a==null?void 0:a.message)||"Gagal menghapus dokumen.","error")}}})}};window.renderGoogleDocsSection=()=>{var n,t,s,d;const e=document.getElementById("db-docs-status-card");if(!e)return;const r=!!((t=(n=window.googleDriveAuth)==null?void 0:n.isConnected)!=null&&t.call(n)),a=(d=(s=window.googleDriveAuth)==null?void 0:s.getUser)==null?void 0:d.call(s);if(!r){e.innerHTML=`
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid fa-file-lines"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">Google Docs Memo Laporan</h3>
                        <p class="text-[10px] font-medium text-slate-500 mt-0.5 leading-snug">Hubungkan akun Google untuk membuat memo ringkasan keuangan (termasuk Waste &amp; Suguhan), membaca isi dokumen, dan menambahkan catatan ke Google Docs.</p>
                    </div>
                </div>
                <button type="button" onclick="window.googleDriveAuth.connect().then(() => window.mainstayDocs?.listDocs({ force: true })).catch(e => window.tampilkanNotifikasi?.(e.message, 'error'))" class="shrink-0 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 border border-slate-300 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign in with Google</span>
                </button>
            </div>
        `;return}const i=l=>String(l||"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"),o=K?'<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat daftar Google Docs...</div>':P.length===0?'<p class="text-[10px] text-slate-400 text-center py-3 italic">Belum ada dokumen Google Docs. Klik <strong>Buat Memo Docs</strong> untuk menyimpan ringkasan laporan.</p>':P.map(l=>{const u=l.modifiedTime?new Date(l.modifiedTime).toLocaleString("id-ID"):"-",p=i(l.id),m=i(l.name||"Dokumen"),g=l.webViewLink?h(l.webViewLink):`https://docs.google.com/document/d/${encodeURIComponent(l.id)}/edit`;return`
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] font-black text-slate-800 truncate">${h(l.name||"Dokumen")}</p>
                            <p class="text-[10px] font-bold text-slate-500">Diubah: ${h(u)}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
                            <button type="button" onclick="window.mainstayDocs.openPreviewModal('${p}', '${m}')" class="px-2 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black cursor-pointer" title="Lihat isi dokumen"><i class="fa-solid fa-eye mr-1"></i>Lihat</button>
                            <button type="button" onclick="window.mainstayDocs.appendReportToDoc('${p}', '${m}')" class="px-2 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-black cursor-pointer" title="Tambahkan ringkasan terbaru"><i class="fa-solid fa-plus mr-1"></i>Tambah</button>
                            <a href="${g}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-lg text-[10px] font-black" title="Buka di Google Docs"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
                            <button type="button" onclick="window.mainstayDocs.deleteDoc('${p}', '${m}')" class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-black cursor-pointer" title="Pindahkan ke Sampah"><i class="fa-solid fa-trash-can"></i></button>
                        </div>
                    </div>
                `}).join("");e.innerHTML=`
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-file-lines"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 truncate">Google Docs Memo Laporan</h4>
                        <p class="text-[10px] font-bold text-slate-500 truncate">${h((a==null?void 0:a.email)||"Terhubung")} • Memo Eksekutif &amp; Catatan</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" ${J?"disabled":""} onclick="window.mainstayDocs.exportCurrentLaporanToDoc()" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid ${J?"fa-circle-notch fa-spin":"fa-plus"}"></i> Buat Memo Docs
                    </button>
                    <button type="button" onclick="window.mainstayDocs.listDocs({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black transition cursor-pointer" title="Segarkan daftar Google Docs">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${T?`<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${h(T)}</p>`:""}
            <div class="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                ${o}
            </div>
        </div>
    `};let M=[],U=!1,G="",Q=!1;window.mainstayChat={getConsoleConfigUrl(){const e=(Y==null?void 0:Y.projectId)||"atthoriqi-154406";return`https://console.cloud.google.com/apis/api/chat.googleapis.com/hangouts-chat?project=${encodeURIComponent(e)}`},async _apiFetch(e,r={},{interactive:a=!1}={}){const i=await window.googleDriveAuth.ensureValidToken({interactive:a});if(!i)throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');const o={...r.headers||{},Authorization:`Bearer ${i}`},n=await fetch(e,{...r,headers:o});if(n.status===401)throw window.googleDriveAuth.clearToken(),G="Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.",typeof window.renderGoogleChatSection=="function"&&window.renderGoogleChatSection(),new Error(G);return n},async listSpaces({interactive:e=!1,force:r=!1}={}){var a,i,o;if(!((i=(a=window.googleDriveAuth)==null?void 0:a.isConnected)!=null&&i.call(a))&&!e)return M=[],typeof window.renderGoogleChatSection=="function"&&window.renderGoogleChatSection(),[];if(U&&!r)return M;U=!0,G="",Q=!1,typeof window.renderGoogleChatSection=="function"&&window.renderGoogleChatSection();try{const n=await this._apiFetch("https://chat.googleapis.com/v1/spaces?pageSize=20",{method:"GET"},{interactive:e});if(!n.ok){const s=await n.json().catch(()=>null),d=((o=s==null?void 0:s.error)==null?void 0:o.message)||`HTTP ${n.status}`;return n.status===404||/chat app not found|configure the app/i.test(d)?(Q=!0,G="Google Chat app not found. To create a Chat app, you must turn on the Chat API and configure the app in the Google Cloud console."):n.status===403?G=`Akses Google Chat ditolak (403). Fitur Google Chat API hanya mendukung akun Google Workspace Business/Enterprise (bukan @gmail.com biasa). Detail: ${d}`:G=`Gagal memuat ruang Google Chat (${n.status}): ${d}`,[]}const t=await n.json();return M=Array.isArray(t==null?void 0:t.spaces)?t.spaces:[],M}catch(n){return G=(n==null?void 0:n.message)||"Gagal memuat ruang Google Chat.",[]}finally{U=!1,typeof window.renderGoogleChatSection=="function"&&window.renderGoogleChatSection()}},async openSpaceMessagesModal(e,r){var o;const a=document.getElementById("modal-chat-preview");a&&a.remove();const i=document.createElement("div");i.id="modal-chat-preview",i.className="fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in",i.innerHTML=`
            <div class="bg-white w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
                <div class="px-5 py-3.5 bg-teal-800 text-white flex items-center justify-between gap-3 shrink-0">
                    <div class="min-w-0">
                        <h3 class="text-sm font-black truncate flex items-center gap-2"><i class="fa-solid fa-comments text-teal-200"></i> ${h(r||"Ruang Google Chat")}</h3>
                        <p class="text-[10px] text-teal-100 font-bold">Pesan terbaru langsung dari Google Chat API</p>
                    </div>
                    <button type="button" onclick="document.getElementById('modal-chat-preview')?.remove()" class="w-8 h-8 rounded-full bg-teal-900 hover:bg-teal-950 text-white text-xs font-black flex items-center justify-center cursor-pointer shrink-0">✕</button>
                </div>
                <div id="chat-preview-body" class="flex-1 overflow-auto p-4 space-y-2.5 text-xs text-slate-700">
                    <div class="py-10 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat pesan...</div>
                </div>
            </div>
        `,document.body.appendChild(i);try{const n=await this._apiFetch(`https://chat.googleapis.com/v1/${e}/messages?pageSize=20&orderBy=createTime%20desc`,{method:"GET"},{interactive:!0}),t=document.getElementById("chat-preview-body");if(!t)return;if(!n.ok){const l=await n.json().catch(()=>null);throw new Error(((o=l==null?void 0:l.error)==null?void 0:o.message)||`Gagal memuat pesan (${n.status}).`)}const s=await n.json(),d=Array.isArray(s==null?void 0:s.messages)?s.messages:[];if(d.length===0){t.innerHTML='<div class="py-10 text-center text-slate-400 italic font-bold">Belum ada pesan di ruang ini.</div>';return}t.innerHTML=d.map(l=>{var u;return`
                <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <div class="flex items-center justify-between gap-2 mb-1">
                        <span class="text-[10px] font-black text-teal-800">${h(((u=l==null?void 0:l.sender)==null?void 0:u.displayName)||"Pengguna")}</span>
                        <span class="text-[9px] font-bold text-slate-400">${h(l!=null&&l.createTime?new Date(l.createTime).toLocaleString("id-ID"):"")}</span>
                    </div>
                    <p class="text-[11px] font-medium text-slate-700 whitespace-pre-wrap">${h((l==null?void 0:l.text)||(l==null?void 0:l.formattedText)||"(Pesan non-teks)")}</p>
                </div>
            `}).join("")}catch(n){const t=document.getElementById("chat-preview-body");t&&(t.innerHTML=`<div class="py-10 text-center text-rose-600 font-bold">${h((n==null?void 0:n.message)||n)}</div>`)}},sendReportToSpace(e,r){const a=window._currentLaporanState;if(!a){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Data laporan belum siap. Buka Keuangan & Laporan lalu klik Tarik & Sync terlebih dahulu.","warning");return}const i=n=>typeof formatUang=="function"?formatUang(Number(n||0)):`Rp ${Number(n||0).toLocaleString("id-ID")}`,o=[`*Ringkasan Laporan Mainstay POS (${a.scopeLabel||"Pusat Utama"})*`,`Periode: ${a.startDate||"-"} s/d ${a.endDate||"-"}`,`• Omzet Kotor: ${i(a.grandTotalOmzet)} (${Number(a.totalTrx||0)} Trx)`,`• HPP: ${i(a.totalHpp)} | Laba Kotor: ${i(a.grossProfit)}`,`• Beban Ops: ${i(a.totalExpenses??a.totalBebanOperasional)} | Waste: ${i(a.totalWasteLoss)}`,`• Jamuan Bisnis (HPP): ${i(a.totalJamuanHpp)} | Prive Owner (HPP): ${i(a.totalPriveHpp)}`,`• Laba Bersih: ${i(a.netProfit)}`,`• Surplus Kas Riil: ${i(a.cashflowSurplus)}`].join(`
`);window.tampilkanKonfirmasiGlobal({title:"Kirim Laporan ke Google Chat?",message:`Ringkasan keuangan periode terbaru akan dikirim ke ruang "${r}".`,subtext:"Semua anggota di ruang Chat tersebut akan dapat melihat pesan ini.",icon:"fa-paper-plane",confirmText:"Ya, Kirim",cancelText:"Batal",isDanger:!1,onConfirm:async()=>{var n;try{const t=await this._apiFetch(`https://chat.googleapis.com/v1/${e}/messages`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:o})},{interactive:!0});if(!t.ok){const s=await t.json().catch(()=>null);throw new Error(((n=s==null?void 0:s.error)==null?void 0:n.message)||`Gagal mengirim pesan (${t.status}).`)}typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Laporan berhasil dikirim ke "${r}"!`,"success")}catch(t){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi((t==null?void 0:t.message)||"Gagal mengirim pesan Google Chat.","error",4200)}}})}};window.renderGoogleChatSection=()=>{var s,d,l,u;const e=document.getElementById("db-chat-status-card");if(!e)return;const r=!!((d=(s=window.googleDriveAuth)==null?void 0:s.isConnected)!=null&&d.call(s)),a=(u=(l=window.googleDriveAuth)==null?void 0:l.getUser)==null?void 0:u.call(l),i=window.mainstayChat.getConsoleConfigUrl();if(!r){e.innerHTML=`
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid fa-comments"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">Google Chat Tim Workspace</h3>
                        <p class="text-[10px] font-medium text-slate-500 mt-0.5 leading-snug">Hubungkan akun <strong>Google Workspace Business/Enterprise</strong> untuk membaca ruang chat dan mengirim ringkasan laporan ke tim (memerlukan konfigurasi satu kali di Cloud Console).</p>
                    </div>
                </div>
                <button type="button" onclick="window.googleDriveAuth.connect().then(() => window.mainstayChat?.listSpaces({ force: true })).catch(e => window.tampilkanNotifikasi?.(e.message, 'error'))" class="shrink-0 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 border border-slate-300 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign in with Google</span>
                </button>
            </div>
        `;return}const o=p=>String(p||"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"),n=G?`<div class="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-2 space-y-1">
            <p>${h(G)}</p>
            ${Q?`<a href="${h(i)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 underline text-rose-900 font-black">Buka Halaman Konfigurasi Google Chat API <i class="fa-solid fa-arrow-up-right-from-square"></i></a>`:""}
          </div>`:"",t=U?'<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat ruang Google Chat...</div>':M.length===0?`<p class="text-[10px] text-slate-400 text-center py-2.5 italic">${G?"Silakan selesaikan prasyarat di atas lalu klik segarkan.":"Tidak ada ruang Google Chat yang ditemukan pada akun ini."}</p>`:M.map(p=>{const m=o(p.name||""),g=p.displayName||p.type||p.name||"Ruang Chat",f=o(g);return`
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] font-black text-slate-800 truncate">${h(g)}</p>
                            <p class="text-[10px] font-bold text-slate-500">${h(p.spaceType||p.type||"SPACE")}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="window.mainstayChat.openSpaceMessagesModal('${m}', '${f}')" class="px-2 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black cursor-pointer" title="Baca pesan"><i class="fa-solid fa-eye mr-1"></i>Baca</button>
                            <button type="button" onclick="window.mainstayChat.sendReportToSpace('${m}', '${f}')" class="px-2 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-[10px] font-black cursor-pointer" title="Kirim ringkasan laporan"><i class="fa-solid fa-paper-plane mr-1"></i>Kirim</button>
                        </div>
                    </div>
                `}).join("");e.innerHTML=`
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-comments"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 truncate">Google Chat Tim Workspace</h4>
                        <p class="text-[10px] font-bold text-slate-500 truncate">${h((a==null?void 0:a.email)||"Terhubung")} • Khusus Workspace Business/Enterprise</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5">
                    <a href="${h(i)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-xl text-[10px] font-black" title="Pengaturan Chat App di Cloud Console">
                        <i class="fa-solid fa-gear mr-1"></i>Console
                    </a>
                    <button type="button" onclick="window.mainstayChat.listSpaces({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black cursor-pointer" title="Segarkan ruang Google Chat">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${n}
            <div class="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                ${t}
            </div>
        </div>
    `};let A=[],F=!1,N="";window.mainstayCalendar={async _apiFetch(e,r={},{interactive:a=!1}={}){const i=await window.googleDriveAuth.ensureValidToken({interactive:a});if(!i)throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');const o={...r.headers||{},Authorization:`Bearer ${i}`},n=await fetch(e,{...r,headers:o});if(n.status===401)throw window.googleDriveAuth.clearToken(),N="Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.",typeof window.renderGoogleCalendarSection=="function"&&window.renderGoogleCalendarSection(),new Error(N);return n},async listEvents({interactive:e=!1,force:r=!1}={}){var a,i;if(!((i=(a=window.googleDriveAuth)==null?void 0:a.isConnected)!=null&&i.call(a))&&!e)return A=[],typeof window.renderGoogleCalendarSection=="function"&&window.renderGoogleCalendarSection(),[];if(F&&!r)return A;F=!0,N="",typeof window.renderGoogleCalendarSection=="function"&&window.renderGoogleCalendarSection();try{const o=new URLSearchParams({timeMin:new Date().toISOString(),singleEvents:"true",orderBy:"startTime",maxResults:"12"}),n=await this._apiFetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${o.toString()}`,{method:"GET"},{interactive:e});if(!n.ok){const s=await n.text().catch(()=>"");throw new Error(`Gagal memuat agenda Google Calendar (${n.status}): ${s.slice(0,120)}`)}const t=await n.json();return A=Array.isArray(t==null?void 0:t.items)?t.items:[],A}catch(o){return N=(o==null?void 0:o.message)||"Gagal memuat Google Calendar.",[]}finally{F=!1,typeof window.renderGoogleCalendarSection=="function"&&window.renderGoogleCalendarSection()}},openCreateEventModal(){const e=new Date,r=d=>String(d).padStart(2,"0"),a=`${e.getFullYear()}-${r(e.getMonth()+1)}-${r(e.getDate())}`,i=r(Math.min(22,e.getHours()+1)),o=r(Math.min(23,e.getHours()+2)),n=document.getElementById("modal-cal-create");n&&n.remove();const t=document.createElement("div");t.id="modal-cal-create",t.className="fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in",t.innerHTML=`
            <div class="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
                <div class="px-5 py-3.5 bg-cyan-700 text-white flex items-center justify-between">
                    <h3 class="text-sm font-black flex items-center gap-2"><i class="fa-solid fa-calendar-plus"></i> Tambah Jadwal POS</h3>
                    <button type="button" onclick="document.getElementById('modal-cal-create')?.remove()" class="w-8 h-8 rounded-full bg-cyan-800 hover:bg-cyan-900 text-white text-xs font-black cursor-pointer">✕</button>
                </div>
                <div class="p-4 space-y-3 text-xs">
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Judul Agenda</label>
                        <input id="cal-ev-title" type="text" value="Jadwal Kulakan & Stok Mainstay POS" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-cyan-500">
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Tanggal</label>
                        <input id="cal-ev-date" type="date" value="${a}" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-cyan-500">
                    </div>
                    <div class="grid grid-cols-2 gap-2.5">
                        <div>
                            <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Jam Mulai</label>
                            <input id="cal-ev-start" type="time" value="${i}:00" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-cyan-500">
                        </div>
                        <div>
                            <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Jam Selesai</label>
                            <input id="cal-ev-end" type="time" value="${o}:00" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-cyan-500">
                        </div>
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Catatan (Opsional)</label>
                        <textarea id="cal-ev-desc" rows="3" placeholder="Daftar bahan baku, jadwal tutup buku, atau catatan shift..." class="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium outline-none focus:border-cyan-500"></textarea>
                    </div>
                    <div class="flex items-center justify-end gap-2 pt-1">
                        <button type="button" onclick="document.getElementById('modal-cal-create')?.remove()" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-black cursor-pointer">Batal</button>
                        <button type="button" id="cal-ev-submit" class="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl font-black cursor-pointer flex items-center gap-1.5">
                            <i class="fa-solid fa-check"></i> Lanjut Konfirmasi
                        </button>
                    </div>
                </div>
            </div>
        `,document.body.appendChild(t);const s=document.getElementById("cal-ev-submit");s&&(s.onclick=()=>{var w,b,x,k,y,v,S;const d=((b=(w=document.getElementById("cal-ev-title"))==null?void 0:w.value)==null?void 0:b.trim())||"Jadwal POS",l=((x=document.getElementById("cal-ev-date"))==null?void 0:x.value)||a,u=((k=document.getElementById("cal-ev-start"))==null?void 0:k.value)||"09:00",p=((y=document.getElementById("cal-ev-end"))==null?void 0:y.value)||"10:00",m=((S=(v=document.getElementById("cal-ev-desc"))==null?void 0:v.value)==null?void 0:S.trim())||"",g=new Date(`${l}T${u}:00`),f=new Date(`${l}T${p}:00`);if(!Number.isFinite(g.getTime())||!Number.isFinite(f.getTime())||f<=g){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Jam selesai harus lebih akhir dari jam mulai.","warning");return}t.remove(),this.createEventWithConfirmation({summary:d,description:m,startIso:g.toISOString(),endIso:f.toISOString(),displayWhen:`${l} • ${u}–${p}`})})},createEventWithConfirmation({summary:e,description:r,startIso:a,endIso:i,displayWhen:o}){window.tampilkanKonfirmasiGlobal({title:"Tambah Agenda ke Google Calendar?",message:`Simpan jadwal "${e}" (${o}) ke kalender utama Anda?`,subtext:"Pengingat ini akan muncul di Google Calendar pada semua perangkat Anda.",icon:"fa-calendar-plus",confirmText:"Ya, Simpan",cancelText:"Batal",isDanger:!1,onConfirm:async()=>{try{const n=Intl.DateTimeFormat().resolvedOptions().timeZone||"Asia/Jakarta",t=await this._apiFetch("https://www.googleapis.com/calendar/v3/calendars/primary/events",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({summary:e,description:r,start:{dateTime:a,timeZone:n},end:{dateTime:i,timeZone:n}})},{interactive:!0});if(!t.ok){const s=await t.text().catch(()=>"");throw new Error(`Gagal menyimpan jadwal (${t.status}): ${s.slice(0,120)}`)}typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Jadwal "${e}" ditambahkan ke Google Calendar!`,"success"),this.listEvents({force:!0}).catch(()=>{})}catch(n){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi((n==null?void 0:n.message)||"Gagal menambah jadwal.","error",4e3)}}})},deleteEvent(e,r){window.tampilkanKonfirmasiGlobal({title:"Hapus Agenda Google Calendar?",message:`Agenda "${r}" akan dihapus dari kalender utama Anda.`,subtext:"Tindakan ini tidak dapat dibatalkan.",icon:"fa-trash-can",confirmText:"Ya, Hapus",cancelText:"Batal",isDanger:!0,onConfirm:async()=>{try{const a=await this._apiFetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(e)}`,{method:"DELETE"},{interactive:!0});if(!a.ok&&a.status!==204)throw new Error(`Gagal menghapus agenda (${a.status}).`);A=A.filter(i=>i.id!==e),typeof window.renderGoogleCalendarSection=="function"&&window.renderGoogleCalendarSection(),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Agenda "${r}" dihapus dari Google Calendar.`,"success")}catch(a){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi((a==null?void 0:a.message)||"Gagal menghapus agenda.","error")}}})}};window.renderGoogleCalendarSection=()=>{var t,s,d,l;const e=document.getElementById("db-calendar-status-card");if(!e)return;const r=!!((s=(t=window.googleDriveAuth)==null?void 0:t.isConnected)!=null&&s.call(t)),a=(l=(d=window.googleDriveAuth)==null?void 0:d.getUser)==null?void 0:l.call(d);if(!r){e.innerHTML=`
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid fa-calendar-days"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">Google Calendar &amp; Pengingat</h3>
                        <p class="text-[10px] font-medium text-slate-500 mt-0.5 leading-snug">Hubungkan akun Google untuk melihat agenda mendatang dan menjadwalkan pengingat kulakan, tutup buku, atau shift langsung di Google Calendar.</p>
                    </div>
                </div>
                <button type="button" onclick="window.googleDriveAuth.connect().then(() => window.mainstayCalendar?.listEvents({ force: true })).catch(e => window.tampilkanNotifikasi?.(e.message, 'error'))" class="shrink-0 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 border border-slate-300 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign in with Google</span>
                </button>
            </div>
        `;return}const i=u=>String(u||"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"),o=u=>{var g,f;const p=(g=u==null?void 0:u.start)==null?void 0:g.dateTime,m=(f=u==null?void 0:u.start)==null?void 0:f.date;return p?new Date(p).toLocaleString("id-ID",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}):m||"-"},n=F?'<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat agenda Google Calendar...</div>':A.length===0?'<p class="text-[10px] text-slate-400 text-center py-2.5 italic">Belum ada agenda mendatang. Klik <strong>+ Jadwal</strong> untuk membuat pengingat baru.</p>':A.map(u=>{const p=i(u.id||""),m=u.summary||"(Tanpa Judul)",g=i(m),f=u.htmlLink?h(u.htmlLink):"https://calendar.google.com";return`
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] font-black text-slate-800 truncate">${h(m)}</p>
                            <p class="text-[10px] font-bold text-slate-500">${h(o(u))}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <a href="${f}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 rounded-lg text-[10px] font-black" title="Buka di Google Calendar"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
                            <button type="button" onclick="window.mainstayCalendar.deleteEvent('${p}', '${g}')" class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-black cursor-pointer" title="Hapus agenda"><i class="fa-solid fa-trash-can"></i></button>
                        </div>
                    </div>
                `}).join("");e.innerHTML=`
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-calendar-days"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 truncate">Google Calendar &amp; Pengingat</h4>
                        <p class="text-[10px] font-bold text-slate-500 truncate">${h((a==null?void 0:a.email)||"Terhubung")} • Agenda Kulakan &amp; Tutup Buku</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5">
                    <button type="button" onclick="window.mainstayCalendar.openCreateEventModal()" class="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 active:scale-95 text-white rounded-xl text-[10px] font-black cursor-pointer flex items-center gap-1">
                        <i class="fa-solid fa-plus"></i> Jadwal
                    </button>
                    <button type="button" onclick="window.mainstayCalendar.listEvents({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black cursor-pointer" title="Segarkan agenda Google Calendar">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${N?`<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${h(N)}</p>`:""}
            <div class="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                ${n}
            </div>
        </div>
    `};let C=[],z=!1,B="",W=!1;const h=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),R=e=>{const r=new TextEncoder().encode(String(e||""));let a="";for(let i=0;i<r.length;i++)a+=String.fromCharCode(r[i]);return btoa(a)},pe=e=>{let r="";for(let i=0;i<e.length;i+=32768)r+=String.fromCharCode(...e.subarray(i,i+32768));return btoa(r)},ue=e=>String(e||"").replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""),Z=e=>{try{const r=String(e||"").replace(/-/g,"+").replace(/_/g,"/"),a=r+"=".repeat((4-r.length%4)%4),i=atob(a),o=new Uint8Array(i.length);for(let n=0;n<i.length;n++)o[n]=i.charCodeAt(n);return new TextDecoder("utf-8",{fatal:!1}).decode(o)}catch{return""}},X=e=>{var r,a,i,o,n;if(!e)return"";if(e.mimeType==="text/plain"&&((r=e.body)!=null&&r.data))return Z(e.body.data);if(Array.isArray(e.parts)){for(const t of e.parts){const s=X(t);if(s)return s}for(const t of e.parts)if(t.mimeType==="text/html"&&((a=t.body)!=null&&a.data)){const s=Z(t.body.data);return(((i=new DOMParser().parseFromString(s,"text/html").body)==null?void 0:i.textContent)||"").trim()}}if((o=e.body)!=null&&o.data){const t=Z(e.body.data);return e.mimeType==="text/html"?(((n=new DOMParser().parseFromString(t,"text/html").body)==null?void 0:n.textContent)||"").trim():t}return""},H=e=>String(e||"").replace(/[\r\n]+/g," ").trim();window.mainstayGmail={async _apiFetch(e,r={},{interactive:a=!1}={}){const i=await window.googleDriveAuth.ensureValidToken({interactive:a});if(!i)throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');const o={...r.headers||{},Authorization:`Bearer ${i}`},n=await fetch(e,{...r,headers:o});if(n.status===401)throw window.googleDriveAuth.clearToken(),B="Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.",typeof window.renderGmailSection=="function"&&window.renderGmailSection(),new Error(B);return n},async listMessages({interactive:e=!1,force:r=!1,maxResults:a=10,q:i=""}={}){var o,n;if(!((n=(o=window.googleDriveAuth)==null?void 0:o.isConnected)!=null&&n.call(o))&&!e)return C=[],typeof window.renderGmailSection=="function"&&window.renderGmailSection(),[];if(z&&!r)return C;z=!0,B="",typeof window.renderGmailSection=="function"&&window.renderGmailSection();try{const t=new URLSearchParams({maxResults:String(Math.min(20,Math.max(1,a)))});i&&i.trim()&&t.set("q",i.trim());const s=await this._apiFetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?${t.toString()}`,{method:"GET"},{interactive:e});if(!s.ok){const p=await s.text().catch(()=>"");throw new Error(`Gagal memuat kotak masuk Gmail (${s.status}): ${p.slice(0,120)}`)}const d=await s.json(),l=Array.isArray(d==null?void 0:d.messages)?d.messages:[];return l.length===0?(C=[],[]):(C=(await Promise.all(l.slice(0,10).map(async p=>{var m;try{const g=await this._apiFetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(p.id)}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`,{method:"GET"},{interactive:!1});if(!g.ok)return null;const f=await g.json(),w=Array.isArray((m=f==null?void 0:f.payload)==null?void 0:m.headers)?f.payload.headers:[],b=x=>{var k;return((k=w.find(y=>String(y.name||"").toLowerCase()===x.toLowerCase()))==null?void 0:k.value)||""};return{id:f.id,threadId:f.threadId||"",subject:b("Subject")||"(Tanpa Subjek)",from:b("From")||"-",date:b("Date")||"",snippet:f.snippet||"",isUnread:Array.isArray(f.labelIds)&&f.labelIds.includes("UNREAD")}}catch{return null}}))).filter(Boolean),C)}catch(t){return B=(t==null?void 0:t.message)||"Gagal memuat pesan Gmail.",[]}finally{z=!1,typeof window.renderGmailSection=="function"&&window.renderGmailSection()}},async openMessageModal(e){var i;const r=document.getElementById("modal-gmail-preview");r&&r.remove();const a=document.createElement("div");a.id="modal-gmail-preview",a.className="fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in",a.innerHTML=`
            <div class="bg-white w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
                <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
                    <div class="min-w-0">
                        <h3 id="gmail-preview-subject" class="text-sm font-black truncate">Memuat Email...</h3>
                        <p id="gmail-preview-meta" class="text-[10px] text-slate-300 font-bold truncate">Mengambil pesan langsung dari Gmail API</p>
                    </div>
                    <button type="button" onclick="document.getElementById('modal-gmail-preview')?.remove()" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black flex items-center justify-center cursor-pointer shrink-0">✕</button>
                </div>
                <div id="gmail-preview-body" class="flex-1 overflow-auto p-5 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-medium">
                    <div class="py-10 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat isi pesan...</div>
                </div>
            </div>
        `,document.body.appendChild(a);try{const o=await this._apiFetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(e)}?format=full`,{method:"GET"},{interactive:!0});if(!o.ok)throw new Error(`Gagal membaca email (${o.status}).`);const n=await o.json(),t=Array.isArray((i=n==null?void 0:n.payload)==null?void 0:i.headers)?n.payload.headers:[],s=m=>{var g;return((g=t.find(f=>String(f.name||"").toLowerCase()===m.toLowerCase()))==null?void 0:g.value)||""},d=document.getElementById("gmail-preview-subject"),l=document.getElementById("gmail-preview-meta"),u=document.getElementById("gmail-preview-body");d&&(d.textContent=s("Subject")||"(Tanpa Subjek)"),l&&(l.textContent=`${s("From")||"-"} • ${s("Date")||""}`);const p=X(n==null?void 0:n.payload)||(n==null?void 0:n.snippet)||"(Isi pesan kosong)";u&&(u.textContent=p)}catch(o){const n=document.getElementById("gmail-preview-body");n&&(n.innerHTML=`<div class="py-10 text-center text-rose-600 font-bold">${h((o==null?void 0:o.message)||o)}</div>`)}},async _sendRawMime({to:e,subject:r,bodyText:a,attachmentBlob:i=null,attachmentName:o="",attachmentMime:n="application/pdf"}){const t=H(e),s=H(r),d=`=?UTF-8?B?${R(s)}?=`;let l="";if(i&&o){const m=`mainstay_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,g=await i.arrayBuffer(),f=pe(new Uint8Array(g)).replace(/.{76}/g,`$&\r
`),w=H(o).replace(/"/g,"");l=[`To: ${t}`,`Subject: ${d}`,"MIME-Version: 1.0",`Content-Type: multipart/mixed; boundary="${m}"`,"",`--${m}`,'Content-Type: text/plain; charset="UTF-8"',"Content-Transfer-Encoding: base64","",R(a).replace(/.{76}/g,`$&\r
`),"",`--${m}`,`Content-Type: ${n}; name="${w}"`,"Content-Transfer-Encoding: base64",`Content-Disposition: attachment; filename="${w}"`,"",f,"",`--${m}--`].join(`\r
`)}else l=[`To: ${t}`,`Subject: ${d}`,"MIME-Version: 1.0",'Content-Type: text/plain; charset="UTF-8"',"Content-Transfer-Encoding: base64","",R(a).replace(/.{76}/g,`$&\r
`)].join(`\r
`);const u=ue(R(l)),p=await this._apiFetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({raw:u})},{interactive:!0});if(!p.ok){const m=await p.text().catch(()=>"");throw new Error(`Gagal mengirim email lewat Gmail (${p.status}): ${m.slice(0,140)}`)}return await p.json()},sendEmailWithConfirmation({to:e,subject:r,bodyText:a,attachmentBlob:i=null,attachmentName:o="",attachmentMime:n="application/pdf"}){const t=H(e);if(!t||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Alamat email tujuan tidak valid.","warning");return}const s=o?` dengan lampiran "${o}"`:"";window.tampilkanKonfirmasiGlobal({title:"Kirim Email via Gmail?",message:`Kirim email "${r}" ke ${t}${s}?`,subtext:"Email akan dikirim langsung melalui akun Gmail yang sedang terhubung.",icon:"fa-paper-plane",confirmText:"Ya, Kirim",cancelText:"Batal",isDanger:!1,onConfirm:async()=>{W=!0,typeof window.renderGmailSection=="function"&&window.renderGmailSection();try{await this._sendRawMime({to:t,subject:r,bodyText:a,attachmentBlob:i,attachmentName:o,attachmentMime:n}),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Email berhasil dikirim ke ${t} lewat Gmail!`,"success",4e3),this.listMessages({force:!0}).catch(()=>{})}catch(d){B=(d==null?void 0:d.message)||"Gagal mengirim email.",typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(B,"error",4200)}finally{W=!1,typeof window.renderGmailSection=="function"&&window.renderGmailSection()}}})},openSendLaporanModal(){var g,f,w,b;const e=window._currentLaporanState,r=window.storeSettings||JSON.parse(localStorage.getItem("mainstay_store_settings")||"{}"),a=(((g=document.getElementById("fset-owner-email"))==null?void 0:g.value)||r.owner_email||((b=(w=(f=window.googleDriveAuth)==null?void 0:f.getUser)==null?void 0:w.call(f))==null?void 0:b.email)||"").trim(),i=r.store_title||"Mainstay Drink",o=(e==null?void 0:e.scopeLabel)||"Pusat Utama",n=(e==null?void 0:e.startDate)||"-",t=(e==null?void 0:e.endDate)||"-",s=x=>typeof formatUang=="function"?formatUang(Number(x||0)):`Rp ${Number(x||0).toLocaleString("id-ID")}`,d=e?`[${i}] Ringkasan Laporan (${o}: ${n} s/d ${t})`:`[${i}] Pesan Laporan POS`,l=e?[`Halo Owner ${i},`,"",`Berikut ringkasan laporan keuangan (${o}) periode ${n} s/d ${t}:`,`- Omzet Kotor: ${s(e.grandTotalOmzet)} (${Number(e.totalTrx||0)} Trx)`,`- HPP Modal Menu: ${s(e.totalHpp)} | Laba Kotor: ${s(e.grossProfit)}`,`- Beban Operasional: ${s(e.totalExpenses??e.totalBebanOperasional)}`,`- Kulakan Stok: ${s(e.totalStockPurchaseCost)}`,`- Estimasi Gaji Staff: ${s(e.totalSalaryBudget)}`,`- Beban Waste: ${s(e.totalWasteLoss)}`,`- Jamuan Bisnis (HPP): ${s(e.totalJamuanHpp)}`,`- Laba Usaha Sebelum Prive: ${s(e.labaUsahaSebelumPrive)}`,`- Prive Owner (HPP): ${s(e.totalPriveHpp)}`,`- Laba Bersih (Net Profit): ${s(e.netProfit)}`,`- Surplus Arus Kas Riil: ${s(e.cashflowSurplus)}`,"","Dikirim langsung melalui Mainstay POS (Gmail API)."].join(`
`):`Halo Owner ${i},

Tuliskan catatan laporan Anda di sini.

Dikirim dari Mainstay POS.`,u=document.getElementById("modal-gmail-compose");u&&u.remove();const p=document.createElement("div");p.id="modal-gmail-compose",p.className="fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in",p.innerHTML=`
            <div class="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
                <div class="px-5 py-3.5 bg-indigo-700 text-white flex items-center justify-between">
                    <h3 class="text-sm font-black flex items-center gap-2"><i class="fa-solid fa-envelope"></i> Kirim Ringkasan via Gmail</h3>
                    <button type="button" onclick="document.getElementById('modal-gmail-compose')?.remove()" class="w-8 h-8 rounded-full bg-indigo-800 hover:bg-indigo-900 text-white text-xs font-black cursor-pointer">✕</button>
                </div>
                <div class="p-4 space-y-3 text-xs">
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Kepada (Email Tujuan)</label>
                        <input id="gmail-compose-to" type="email" value="${h(a)}" placeholder="owner@toko.com" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-indigo-500">
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Subjek</label>
                        <input id="gmail-compose-subject" type="text" value="${h(d)}" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-indigo-500">
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Isi Pesan</label>
                        <textarea id="gmail-compose-body" rows="8" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium outline-none focus:border-indigo-500">${h(l)}</textarea>
                    </div>
                    <div class="flex items-center justify-end gap-2 pt-1">
                        <button type="button" onclick="document.getElementById('modal-gmail-compose')?.remove()" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-black cursor-pointer">Batal</button>
                        <button type="button" id="gmail-compose-submit" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black cursor-pointer flex items-center gap-1.5">
                            <i class="fa-solid fa-paper-plane"></i> Lanjut Konfirmasi
                        </button>
                    </div>
                </div>
            </div>
        `,document.body.appendChild(p);const m=document.getElementById("gmail-compose-submit");m&&(m.onclick=()=>{var v,S,$,c,I;const x=((S=(v=document.getElementById("gmail-compose-to"))==null?void 0:v.value)==null?void 0:S.trim())||"",k=((c=($=document.getElementById("gmail-compose-subject"))==null?void 0:$.value)==null?void 0:c.trim())||"",y=((I=document.getElementById("gmail-compose-body"))==null?void 0:I.value)||"";p.remove(),this.sendEmailWithConfirmation({to:x,subject:k,bodyText:y})})},trashMessage(e,r){window.tampilkanKonfirmasiGlobal({title:"Pindahkan Email ke Sampah?",message:`Email "${r}" akan dipindahkan ke Sampah (Trash) Gmail Anda.`,subtext:"Anda masih bisa memulihkannya dari folder Trash Gmail.",icon:"fa-trash-can",confirmText:"Ya, Pindahkan",cancelText:"Batal",isDanger:!0,onConfirm:async()=>{try{const a=await this._apiFetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(e)}/trash`,{method:"POST"},{interactive:!0});if(!a.ok)throw new Error(`Gagal memindahkan email (${a.status}).`);C=C.filter(i=>i.id!==e),typeof window.renderGmailSection=="function"&&window.renderGmailSection(),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Email dipindahkan ke Sampah Gmail.","success")}catch(a){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi((a==null?void 0:a.message)||"Gagal memindahkan email.","error")}}})}};window.renderGmailSection=()=>{var n,t,s,d;const e=document.getElementById("db-gmail-status-card");if(!e)return;const r=!!((t=(n=window.googleDriveAuth)==null?void 0:n.isConnected)!=null&&t.call(n)),a=(d=(s=window.googleDriveAuth)==null?void 0:s.getUser)==null?void 0:d.call(s);if(!r){e.innerHTML=`
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid fa-envelope"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">Gmail Laporan &amp; Kotak Masuk</h3>
                        <p class="text-[10px] font-medium text-slate-500 mt-0.5 leading-snug">Hubungkan akun Google untuk mengirim laporan PDF/ringkasan langsung via Gmail dan melihat pesan terbaru di kotak masuk.</p>
                    </div>
                </div>
                <button type="button" onclick="window.googleDriveAuth.connect().then(() => window.mainstayGmail?.listMessages({ force: true })).catch(e => window.tampilkanNotifikasi?.(e.message, 'error'))" class="shrink-0 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 border border-slate-300 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign in with Google</span>
                </button>
            </div>
        `;return}const i=l=>String(l||"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"),o=z?'<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat kotak masuk Gmail...</div>':C.length===0?'<p class="text-[10px] text-slate-400 text-center py-3 italic">Tidak ada pesan ditemukan atau belum dimuat. Klik ikon segarkan untuk memuat email terbaru.</p>':C.map(l=>{const u=i(l.id),p=i(l.subject);return`
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] ${l.isUnread?"font-black text-slate-900":"font-bold text-slate-700"} truncate">${h(l.subject)}</p>
                            <p class="text-[10px] text-slate-500 truncate">${h(l.from)}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="window.mainstayGmail.openMessageModal('${u}')" class="px-2 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black cursor-pointer" title="Baca pesan">
                                <i class="fa-solid fa-eye"></i>
                            </button>
                            <button type="button" onclick="window.mainstayGmail.trashMessage('${u}', '${p}')" class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-black cursor-pointer" title="Pindahkan ke Sampah">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </div>
                    </div>
                `}).join("");e.innerHTML=`
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-envelope"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 truncate">Gmail Laporan &amp; Kotak Masuk</h4>
                        <p class="text-[10px] font-bold text-slate-500 truncate">${h((a==null?void 0:a.email)||"Terhubung")} • Kirim Laporan Langsung</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" ${W?"disabled":""} onclick="window.mainstayGmail.openSendLaporanModal()" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid ${W?"fa-circle-notch fa-spin":"fa-paper-plane"}"></i> Kirim Ringkasan
                    </button>
                    <button type="button" onclick="window.mainstayGmail.listMessages({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black transition cursor-pointer" title="Segarkan kotak masuk Gmail">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${B?`<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${h(B)}</p>`:""}
            <div class="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                ${o}
            </div>
        </div>
    `};const me=Object.freeze(Object.defineProperty({__proto__:null},Symbol.toStringTag,{value:"Module"}));export{me as g,Y as o};
