const X="atthoriqi-154406",ee="1:365815858196:web:e2404cb1d94774913dd301",te="AIzaSyANxkal3Ox-IZVI4EqmvX3qaR3Ou9uytxo",ae="atthoriqi-154406.firebaseapp.com",ne="ai-studio-menumainstay-926dbea2-042d-427d-b108-00e51292d1d3",ie="atthoriqi-154406.firebasestorage.app",oe="365815858196",se="",re="365815858196-4p2ub7q0vocb42lidnrmefrlh2uhbgkn.apps.googleusercontent.com",le="",ce={projectId:X,appId:ee,apiKey:te,authDomain:ae,firestoreDatabaseId:ne,storageBucket:ie,messagingSenderId:oe,measurementId:se,oAuthClientId:re,recaptchaSiteKey:le};let y=[],_=!1,v="",U=!1;window.mainstaySheets={async _apiFetch(e,i={},{interactive:t=!1}={}){const a=await window.googleDriveAuth.ensureValidToken({interactive:t});if(!a)throw new Error('Akun Google belum terhubung. Silakan klik "Sign in with Google" terlebih dahulu.');const o={...i.headers||{},Authorization:`Bearer ${a}`},n=await fetch(e,{...i,headers:o});if(n.status===401)throw window.googleDriveAuth.clearToken(),v="Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.",typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection(),new Error(v);return n},_buildLaporanValuesPayload(){const e=window._currentLaporanState;if(!e)return null;const i=e.scopeLabel||"Pusat Utama",t=e.startDate||"-",a=e.endDate||"-",o=Number(e.grandTotalOmzet||0),n=Number(e.totalHpp??e.totalHppMenuTerjual??0),s=Number(e.grossProfit??e.labaKotorMenu??o-n),r=Number(e.totalBebanOperasional??0),l=Number(e.totalStockPurchaseCost??e.totalKulakanStok??0),c=Number(e.totalSalaryBudget??e.totalGajiPeriode??0),m=Number(e.totalWasteLoss??0),d=Number(e.totalJamuanHpp??0),g=Number(e.totalPriveHpp??0),f=Number(e.labaUsahaSebelumPrive??s-r-c-m-d),h=Number(e.netProfit??e.labaBersihHpp??f-g),w=Number(e.cashflowSurplus??e.surplusKasRiil??o-l-r-c),C=Number(e.totalInventoryAssetVal??e.totalNilaiAsetStok??0),B=new Date().toLocaleString("id-ID")+" WIB",V=[["MAINSTAY DRINK POS — LAPORAN KEUANGAN",""],["Outlet / Cakupan",i],["Periode",`${t} s/d ${a}`],["Waktu Ekspor",B],["",""],["Komponen Keuangan","Nominal (Rp)"],["Omzet Kotor",o],["HPP Menu Terjual",n],["Laba Kotor Menu",s],["Beban Operasional",r],["Belanja Kulakan Stok",l],["Estimasi Gaji Staff",c],["Beban Waste (Stok Rusak)",m],["Jamuan Bisnis (Complimentary HPP)",d],["Laba Usaha (Sebelum Prive Owner)",f],["Pengambilan Prive Owner (HPP)",g],["Laba Bersih (Net Profit)",h],["Surplus Arus Kas Riil",w],["Nilai Aset Stok Gudang",C],["Tunai (Cash)",Number(e.totalCash||0)],["Non-Tunai (QRIS)",Number(e.totalQris||0)],["Total Transaksi Selesai",Number(e.totalTrx??(e.qtyCash||0)+(e.qtyQris||0))]],q=Array.isArray(e.menuBreakdown)&&e.menuBreakdown.length>0?e.menuBreakdown:Array.isArray(e.menuProfitList)?e.menuProfitList:[],M=[["Nama Menu","Kategori","Qty Terjual","Omzet (Rp)","HPP (Rp)","Laba Kotor (Rp)","Margin (%)"]];q.forEach(u=>{M.push([u?.name||"Menu",u?.category||"-",Number(u?.qty||0),Number(u?.revenue||0),Number(u?.hpp??u?.totalHpp??0),Number(u?.profit??Number(u?.revenue||0)-Number(u?.hpp??u?.totalHpp??0)),Number(u?.marginPct||0)])});const N=Array.isArray(e.completedOrdersList)?e.completedOrdersList:[],T=[["Kode Order","Waktu","Pelanggan","Metode","Kanal","Total (Rp)","Kasir"]];return N.slice(0,500).forEach(u=>{T.push([u?.orderId||u?.id||"-",u?.waktu||(u?.timestamp?new Date(u.timestamp).toLocaleString("id-ID"):"-"),u?.customerName||u?.namaPelanggan||"Umum",u?.paymentMethod||u?.metode||"-",u?.tipePesanan||u?.channel||"-",Number(u?.totalAmount??u?.total??0),u?.kasir||u?.cashier||"-"])}),{title:`Mainstay_Laporan_${String(i).replace(/[^a-zA-Z0-9_-]+/g,"_")}_${t}_${a}`.slice(0,95),summaryRows:V,menuRows:M,trxRows:T}},async listSpreadsheets({interactive:e=!1,force:i=!1}={}){if(!window.googleDriveAuth?.isConnected()&&!e)return y=[],typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection(),[];if(_&&!i)return y;_=!0,v="",typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection();try{const a=`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false")}&pageSize=15&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,webViewLink)`,o=await this._apiFetch(a,{method:"GET"},{interactive:e});if(!o.ok){const s=await o.text().catch(()=>"");throw new Error(`Gagal memuat daftar Google Sheets (${o.status}): ${s.slice(0,120)}`)}const n=await o.json();return y=Array.isArray(n?.files)?n.files:[],y}catch(t){return v=t?.message||"Gagal memuat Google Sheets.",[]}finally{_=!1,typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection()}},async getSpreadsheetMeta(e){const i=await this._apiFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(e)}?fields=spreadsheetId,properties.title,sheets(properties(sheetId,title))`,{method:"GET"},{interactive:!0});if(!i.ok)throw new Error(`Gagal membaca struktur spreadsheet (${i.status}).`);return await i.json()},async readSheetValues(e,i,t="A1:Z100"){const a=encodeURIComponent(`'${String(i).replace(/'/g,"''")}'!${t}`),o=await this._apiFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(e)}/values/${a}`,{method:"GET"},{interactive:!0});if(!o.ok)throw new Error(`Gagal membaca data tab "${i}" (${o.status}).`);const n=await o.json();return Array.isArray(n?.values)?n.values:[]},async exportCurrentLaporanToSheets(){const e=this._buildLaporanValuesPayload();if(!e){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Data laporan belum ditarik. Buka menu Keuangan & Laporan lalu klik Tarik & Sync terlebih dahulu.","warning",3800);return}U=!0,typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection();try{if(!await window.googleDriveAuth.ensureValidToken({interactive:!0}))throw new Error("Login Google diperlukan untuk membuat Google Sheets.");const t=await this._apiFetch("https://sheets.googleapis.com/v4/spreadsheets",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({properties:{title:e.title},sheets:[{properties:{title:"Ringkasan Keuangan",index:0}},{properties:{title:"Performa Menu",index:1}},{properties:{title:"Transaksi",index:2}}]})},{interactive:!0});if(!t.ok){const r=await t.text().catch(()=>"");throw new Error(`Gagal membuat spreadsheet baru (${t.status}): ${r.slice(0,140)}`)}const a=await t.json(),o=a.spreadsheetId,n=a.spreadsheetUrl||`https://docs.google.com/spreadsheets/d/${o}`,s=await this._apiFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(o)}/values:batchUpdate`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({valueInputOption:"USER_ENTERED",data:[{range:"'Ringkasan Keuangan'!A1",values:e.summaryRows},{range:"'Performa Menu'!A1",values:e.menuRows},{range:"'Transaksi'!A1",values:e.trxRows}]})},{interactive:!1});if(!s.ok)throw new Error(`Spreadsheet dibuat, tetapi gagal menulis data (${s.status}).`);return typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Laporan berhasil dikirim ke Google Sheets: ${e.title}`,"success",4200),await this.listSpreadsheets({force:!0}).catch(()=>{}),typeof window.tampilkanKonfirmasiGlobal=="function"&&window.tampilkanKonfirmasiGlobal({title:"Google Sheets Berhasil Dibuat",message:`Spreadsheet "${e.title}" sudah berisi Ringkasan Keuangan, Performa Menu, dan daftar Transaksi.`,subtext:"Anda dapat membukanya di browser atau melihat pratinjaunya langsung di panel Google Sheets.",icon:"fa-table",confirmText:"Tutup",cancelText:null,isDanger:!1}),{spreadsheetId:o,spreadsheetUrl:n}}catch(i){v=i?.message||"Gagal mengekspor laporan ke Google Sheets.",typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(v,"error",4200)}finally{U=!1,typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection()}},syncLaporanIntoExistingSheet(e,i){const t=this._buildLaporanValuesPayload();if(!t){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Data laporan belum siap. Buka Laporan Keuangan dan klik Tarik & Sync terlebih dahulu.","warning",3500);return}window.tampilkanKonfirmasiGlobal({title:"Perbarui Isi Google Sheets?",message:`Data pada tab pertama di spreadsheet "${i}" akan diganti dengan Ringkasan Keuangan periode terbaru.`,subtext:"Tindakan ini menimpa isi sel pada tab pertama di spreadsheet tersebut.",icon:"fa-rotate",confirmText:"Ya, Perbarui",cancelText:"Batal",isDanger:!0,onConfirm:async()=>{try{const o=(await this.getSpreadsheetMeta(e))?.sheets?.[0]?.properties?.title;if(!o)throw new Error("Tidak menemukan tab aktif pada spreadsheet.");const n=`'${String(o).replace(/'/g,"''")}'!A1:Z200`,s=await this._apiFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(e)}/values/${encodeURIComponent(n)}:clear`,{method:"POST"},{interactive:!0});if(!s.ok)throw new Error(`Gagal membersihkan tab "${o}" (${s.status}).`);const r=await this._apiFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(e)}/values/${encodeURIComponent(`'${String(o).replace(/'/g,"''")}'!A1`)}?valueInputOption=USER_ENTERED`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({values:t.summaryRows})},{interactive:!1});if(!r.ok)throw new Error(`Gagal menulis data ke tab "${o}" (${r.status}).`);typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Tab "${o}" pada "${i}" berhasil diperbarui.`,"success",3600),this.listSpreadsheets({force:!0}).catch(()=>{})}catch(a){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(a?.message||"Gagal memperbarui Google Sheets.","error",4e3)}}})},deleteSpreadsheet(e,i){window.tampilkanKonfirmasiGlobal({title:"Hapus Google Sheets?",message:`Spreadsheet "${i}" akan dipindahkan ke Sampah (Trash) Google Drive Anda.`,subtext:"Anda masih bisa memulihkannya dari Sampah Google Drive selama 30 hari.",icon:"fa-trash-can",confirmText:"Ya, Hapus",cancelText:"Batal",isDanger:!0,onConfirm:async()=>{try{const t=await this._apiFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(e)}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({trashed:!0})},{interactive:!0});if(!t.ok)throw new Error(`Gagal menghapus spreadsheet (${t.status}).`);y=y.filter(a=>a.id!==e),typeof window.renderGoogleSheetsSection=="function"&&window.renderGoogleSheetsSection(),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`"${i}" dipindahkan ke Sampah Drive.`,"success")}catch(t){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(t?.message||"Gagal menghapus spreadsheet.","error")}}})},async openPreviewModal(e,i,t=""){const a=document.getElementById("modal-sheets-preview");a&&a.remove();const o=document.createElement("div");o.id="modal-sheets-preview",o.className="fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in",o.innerHTML=`
            <div class="bg-white w-full max-w-4xl max-h-[88vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
                <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
                    <div class="min-w-0">
                        <h3 class="text-sm font-black truncate flex items-center gap-2">
                            <i class="fa-solid fa-table text-emerald-400"></i> ${String(i||"Google Sheets").replace(/</g,"&lt;")}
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
        `,document.body.appendChild(o);const n=(s,r)=>{const l=document.getElementById("sheets-preview-body"),c=document.getElementById("sheets-preview-subtitle");if(!l)return;if(c&&(c.textContent=`Tab: ${r} • ${s.length} baris`),!s||s.length===0){l.innerHTML=`<div class="py-12 text-center text-slate-400 italic font-bold">Tab "${String(r).replace(/</g,"&lt;")}" belum memiliki data.</div>`;return}const m=h=>String(h??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),d=s.reduce((h,w)=>Math.max(h,Array.isArray(w)?w.length:0),0),g=s[0]||[],f=s.slice(1);l.innerHTML=`
                <div class="overflow-x-auto border border-slate-200 rounded-xl">
                    <table class="min-w-full border-collapse text-[11px]">
                        <thead class="bg-slate-100 text-slate-800 font-black">
                            <tr>${Array.from({length:d},(h,w)=>`<th class="px-3 py-2 text-left border-b border-r border-slate-200 whitespace-nowrap">${m(g[w]??"")}</th>`).join("")}</tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${f.map(h=>`<tr class="hover:bg-slate-50">${Array.from({length:d},(w,C)=>`<td class="px-3 py-1.5 border-r border-slate-100 whitespace-nowrap">${m(h?.[C]??"")}</td>`).join("")}</tr>`).join("")}
                        </tbody>
                    </table>
                </div>
            `};try{const s=await this.getSpreadsheetMeta(e),r=Array.isArray(s?.sheets)?s.sheets.map(d=>d?.properties?.title).filter(Boolean):[];if(r.length===0)throw new Error("Spreadsheet tidak memiliki tab.");const l=t&&r.includes(t)?t:r[0],c=document.getElementById("sheets-preview-tab-select");c&&(c.innerHTML=r.map(d=>`<option value="${String(d).replace(/"/g,"&quot;")}" ${d===l?"selected":""}>${String(d).replace(/</g,"&lt;")}</option>`).join(""),c.classList.remove("hidden"),c.onchange=async()=>{const d=c.value,g=document.getElementById("sheets-preview-body");g&&(g.innerHTML='<div class="py-10 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat tab...</div>');try{const f=await this.readSheetValues(e,d);n(f,d)}catch(f){g&&(g.innerHTML=`<div class="py-10 text-center text-rose-600 font-bold">${String(f?.message||f).replace(/</g,"&lt;")}</div>`)}});const m=await this.readSheetValues(e,l);n(m,l)}catch(s){const r=document.getElementById("sheets-preview-body");r&&(r.innerHTML=`<div class="py-10 text-center text-rose-600 font-bold">${String(s?.message||s).replace(/</g,"&lt;")}</div>`)}}};window.renderGoogleSheetsSection=()=>{const e=document.getElementById("db-sheets-status-card");if(!e)return;const i=!!window.googleDriveAuth?.isConnected?.(),t=window.googleDriveAuth?.getUser?.();if(!i){e.innerHTML=`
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
        `;return}const a=n=>String(n||"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"),o=_?'<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat daftar Google Sheets...</div>':y.length===0?'<p class="text-[10px] text-slate-400 text-center py-3 italic">Belum ada file Google Sheets di akun ini. Klik <strong>Buat Sheet Laporan</strong> untuk mengekspor laporan pertama.</p>':y.map(n=>{const s=n.modifiedTime?new Date(n.modifiedTime).toLocaleString("id-ID"):"-",r=a(n.id),l=a(n.name||"Spreadsheet"),c=n.webViewLink?String(n.webViewLink).replace(/"/g,"&quot;"):`https://docs.google.com/spreadsheets/d/${encodeURIComponent(n.id)}`;return`
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] font-black text-slate-800 truncate">${String(n.name||"Spreadsheet").replace(/</g,"&lt;")}</p>
                            <p class="text-[10px] font-bold text-slate-500">Diubah: ${s}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
                            <button type="button" onclick="window.mainstaySheets.openPreviewModal('${r}', '${l}')" class="px-2 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black transition cursor-pointer" title="Lihat isi tab">
                                <i class="fa-solid fa-eye mr-1"></i>Lihat
                            </button>
                            <button type="button" onclick="window.mainstaySheets.syncLaporanIntoExistingSheet('${r}', '${l}')" class="px-2 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black transition cursor-pointer" title="Perbarui tab pertama dari laporan terbaru">
                                <i class="fa-solid fa-rotate mr-1"></i>Perbarui
                            </button>
                            <a href="${c}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-black transition" title="Buka di Google Sheets">
                                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                            </a>
                            <button type="button" onclick="window.mainstaySheets.deleteSpreadsheet('${r}', '${l}')" class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-black transition cursor-pointer" title="Pindahkan ke Sampah">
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
                        <p class="text-[10px] font-bold text-slate-500 truncate">${t?.email||"Terhubung"} • Ringkasan, Menu &amp; Transaksi</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" onclick="window.mainstayPicker?.openDrivePicker({ viewMode: 'sheets' })" class="px-2.5 py-1.5 bg-sky-600 hover:bg-sky-700 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1" title="Pilih spreadsheet lewat Google Picker">
                        <i class="fa-solid fa-folder-open"></i> Pilih
                    </button>
                    <button type="button" ${U?"disabled":""} onclick="window.mainstaySheets.exportCurrentLaporanToSheets()" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid ${U?"fa-circle-notch fa-spin":"fa-plus"}"></i> Buat Sheet Laporan
                    </button>
                    <button type="button" onclick="window.mainstaySheets.listSpreadsheets({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black transition cursor-pointer" title="Segarkan daftar Google Sheets">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${v?`<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${String(v).replace(/</g,"&lt;")}</p>`:""}
            <div class="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                ${o}
            </div>
        </div>
    `};let j=null,F=[],P="",A=!1;window.mainstayPicker={async _ensureGapiPickerLoaded(){return window.google?.picker?.PickerBuilder?window.google.picker:(j||(j=new Promise((e,i)=>{const t=()=>{if(!window.gapi||typeof window.gapi.load!="function"){i(new Error("Google API loader (gapi) tidak tersedia."));return}window.gapi.load("picker",{callback:()=>{window.google?.picker?.PickerBuilder?e(window.google.picker):i(new Error("Modul Google Picker gagal dimuat."))},onerror:()=>i(new Error("Gagal mengunduh modul Google Picker."))})};if(window.gapi&&typeof window.gapi.load=="function"){t();return}const a=document.querySelector('script[data-mainstay-gapi="1"]');if(a){a.addEventListener("load",t,{once:!0}),a.addEventListener("error",()=>i(new Error("Gagal memuat skrip Google API.")),{once:!0});return}const o=document.createElement("script");o.src="https://apis.google.com/js/api.js",o.async=!0,o.defer=!0,o.dataset.mainstayGapi="1",o.onload=t,o.onerror=()=>i(new Error("Gagal memuat skrip https://apis.google.com/js/api.js. Periksa koneksi internet Anda.")),document.head.appendChild(o)}).catch(e=>{throw j=null,e})),j)},async openDrivePicker({viewMode:e="all",onPicked:i=null}={}){A=!0,P="",typeof window.renderGooglePickerSection=="function"&&window.renderGooglePickerSection();try{const t=await window.googleDriveAuth.ensureValidToken({interactive:!0});if(!t)throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');await this._ensureGapiPickerLoaded();const a=window.location.ancestorOrigins&&window.location.ancestorOrigins.length>0?window.location.ancestorOrigins[window.location.ancestorOrigins.length-1]:window.location.origin,o=new window.google.picker.PickerBuilder().setOAuthToken(t).setOrigin(a).setCallback(s=>{if(s?.action===window.google.picker.Action.PICKED&&Array.isArray(s?.docs)&&s.docs.length>0){const r=s.docs[0],l={id:r.id||"",name:r.name||"File Google Drive",mimeType:r.mimeType||"",url:r.url||(r.id?`https://drive.google.com/file/d/${encodeURIComponent(r.id)}/view`:""),pickedAt:new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"})};F=[l,...F.filter(c=>c.id!==l.id)].slice(0,8),typeof window.renderGooglePickerSection=="function"&&window.renderGooglePickerSection(),typeof i=="function"?i(r):this._handleDefaultPickedFile(l)}});if(e==="sheets"){const s=new window.google.picker.DocsView(window.google.picker.ViewId.SPREADSHEETS);o.addView(s)}else o.addView(window.google.picker.ViewId.DOCS),o.addView(new window.google.picker.DocsView(window.google.picker.ViewId.SPREADSHEETS)),window.google.picker.DocsUploadView&&o.addView(new window.google.picker.DocsUploadView);o.build().setVisible(!0)}catch(t){P=t?.message||"Gagal membuka Google Picker.",typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(P,"error",4200)}finally{A=!1,typeof window.renderGooglePickerSection=="function"&&window.renderGooglePickerSection()}},_handleDefaultPickedFile(e){if(!e?.id)return;const i=e.mimeType==="application/vnd.google-apps.spreadsheet",t=/\.(json|gz)$/i.test(e.name||"");if(i&&typeof window.mainstaySheets?.openPreviewModal=="function"){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Membuka pratinjau Google Sheets: ${e.name}`,"success"),window.mainstaySheets.openPreviewModal(e.id,e.name);return}if(t&&typeof window.mainstayDriveBackup?.downloadBackupFile=="function"){window.tampilkanKonfirmasiGlobal({title:"Unduh File Backup dari Drive?",message:`Anda memilih file backup "${e.name}". Ingin mengunduhnya ke perangkat sekarang?`,subtext:"Setelah terunduh, Anda dapat memulihkannya melalui tombol Restore dari File Backup.",icon:"fa-download",confirmText:"Ya, Unduh",cancelText:"Nanti",isDanger:!1,onConfirm:()=>{window.mainstayDriveBackup.downloadBackupFile(e.id,e.name)}});return}typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`File dipilih: ${e.name}`,"success")}};window.renderGooglePickerSection=()=>{const e=document.getElementById("db-picker-status-card");if(!e)return;const i=!!window.googleDriveAuth?.isConnected?.(),t=window.googleDriveAuth?.getUser?.();if(!i){e.innerHTML=`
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
        `;return}const a=n=>String(n||"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"),o=F.length===0?'<p class="text-[10px] text-slate-400 text-center py-2.5 italic">Belum ada file yang dipilih di sesi ini. Klik <strong>Pilih File Drive</strong> untuk membuka Google Picker.</p>':F.map(n=>{const s=n.mimeType==="application/vnd.google-apps.spreadsheet",r=p(n.name),l=n.url?p(n.url):`https://drive.google.com/file/d/${encodeURIComponent(n.id)}/view`;return`
                <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                    <div class="min-w-0 flex-1">
                        <p class="text-[11px] font-black text-slate-800 truncate">${r}</p>
                        <p class="text-[10px] font-bold text-slate-500">Dipilih pukul ${p(n.pickedAt||"-")}</p>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        ${s?`<button type="button" onclick="window.mainstaySheets?.openPreviewModal('${a(n.id)}', '${a(n.name)}')" class="px-2 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black cursor-pointer" title="Lihat isi spreadsheet"><i class="fa-solid fa-eye"></i></button>`:""}
                        <a href="${l}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-black" title="Buka di Google Drive"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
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
                        <p class="text-[10px] font-bold text-slate-500 truncate">${p(t?.email||"Terhubung")} • Pilih &amp; Unggah File</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" ${A?"disabled":""} onclick="window.mainstayPicker.openDrivePicker({ viewMode: 'all' })" class="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid ${A?"fa-circle-notch fa-spin":"fa-folder-open"}"></i> Pilih File Drive
                    </button>
                    <button type="button" ${A?"disabled":""} onclick="window.mainstayPicker.openDrivePicker({ viewMode: 'sheets' })" class="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-[10px] font-black transition cursor-pointer">
                        <i class="fa-solid fa-table mr-1"></i>Sheets
                    </button>
                </div>
            </div>
            ${P?`<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${p(P)}</p>`:""}
            <div class="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
                ${o}
            </div>
        </div>
    `};let S=[],R=!1,x="",z=!1;const de=e=>{const i=e?.body?.content;if(!Array.isArray(i))return"";const t=[];for(const a of i)if(a?.paragraph?.elements){const o=a.paragraph.elements.map(n=>n?.textRun?.content||"").join("");t.push(o)}else if(a?.table?.tableRows)for(const o of a.table.tableRows){const n=(o.tableCells||[]).map(s=>(s.content||[]).map(r=>(r?.paragraph?.elements||[]).map(l=>l?.textRun?.content||"").join("").trim()).filter(Boolean).join(" "));t.push(n.join(" | ")+`
`)}return t.join("").trim()};window.mainstayDocs={async _apiFetch(e,i={},{interactive:t=!1}={}){const a=await window.googleDriveAuth.ensureValidToken({interactive:t});if(!a)throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');const o={...i.headers||{},Authorization:`Bearer ${a}`},n=await fetch(e,{...i,headers:o});if(n.status===401)throw window.googleDriveAuth.clearToken(),x="Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.",typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection(),new Error(x);return n},_buildReportDocContent(){const e=window._currentLaporanState;if(!e)return null;const t=(window.storeSettings||JSON.parse(localStorage.getItem("mainstay_store_settings")||"{}")).store_title||"Mainstay Drink",a=e.scopeLabel||"Pusat Utama",o=e.startDate||"-",n=e.endDate||"-",s=u=>typeof formatUang=="function"?formatUang(Number(u||0)):`Rp ${Number(u||0).toLocaleString("id-ID")}`,r=new Date().toLocaleString("id-ID")+" WIB",l=Number(e.grandTotalOmzet||0),c=Number(e.totalHpp??e.totalHppMenuTerjual??0),m=Number(e.grossProfit??l-c),d=Number(e.totalExpenses??e.totalBebanOperasional??0),g=Number(e.totalStockPurchaseCost??0),f=Number(e.totalSalaryBudget??0),h=Number(e.totalWasteLoss??0),w=Number(e.totalJamuanHpp??0),C=Number(e.totalPriveHpp??0),B=Number(e.labaUsahaSebelumPrive??m-d-f-h-w),V=Number(e.netProfit??B-C),q=Number(e.cashflowSurplus??0),M=Number(e.totalInventoryAssetVal??0),N=Array.isArray(e.menuBreakdown)&&e.menuBreakdown.length>0?e.menuBreakdown.slice(0,10):[],T=[`${t.toUpperCase()} — MEMO LAPORAN KEUANGAN`,`Outlet / Cakupan : ${a}`,`Periode          : ${o} s/d ${n}`,`Waktu Ekspor     : ${r}`,"","RINGKASAN LABA RUGI & ARUS KAS",`- Omzet Kotor                     : ${s(l)} (${Number(e.totalTrx||0)} Trx)`,`- HPP Menu Terjual                : ${s(c)}`,`- Laba Kotor Menu                 : ${s(m)}`,`- Beban Operasional               : ${s(d)}`,`- Belanja Kulakan Stok            : ${s(g)}`,`- Estimasi Gaji Staff             : ${s(f)}`,`- Beban Waste (Stok Rusak)        : ${s(h)}`,`- Jamuan Bisnis (Complimentary)   : ${s(w)}`,`- Laba Usaha Sebelum Prive Owner  : ${s(B)}`,`- Pengambilan Prive Owner (HPP)   : ${s(C)}`,`- Laba Bersih (Net Profit)        : ${s(V)}`,`- Surplus Arus Kas Riil           : ${s(q)}`,`- Nilai Aset Stok Gudang          : ${s(M)}`,`- Tunai: ${s(e.totalCash||0)} | QRIS: ${s(e.totalQris||0)}`];return N.length>0&&(T.push("","TOP PERFORMA MENU"),N.forEach((u,Q)=>{T.push(`${Q+1}. ${u?.name||"Menu"} — ${Number(u?.qty||0)} pcs | Omzet ${s(u?.revenue||0)}`)})),T.push("","Dibuat otomatis dari Mainstay Drink POS."),{title:`Mainstay_Memo_${String(a).replace(/[^a-zA-Z0-9_-]+/g,"_")}_${o}_${n}`.slice(0,95),text:T.join(`
`)+`
`}},async listDocs({interactive:e=!1,force:i=!1}={}){if(!window.googleDriveAuth?.isConnected?.()&&!e)return S=[],typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection(),[];if(R&&!i)return S;R=!0,x="",typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection();try{const a=`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent("mimeType='application/vnd.google-apps.document' and trashed=false")}&pageSize=12&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,webViewLink)`,o=await this._apiFetch(a,{method:"GET"},{interactive:e});if(!o.ok){const s=await o.text().catch(()=>"");throw new Error(`Gagal memuat daftar Google Docs (${o.status}): ${s.slice(0,120)}`)}const n=await o.json();return S=Array.isArray(n?.files)?n.files:[],S}catch(t){return x=t?.message||"Gagal memuat Google Docs.",[]}finally{R=!1,typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection()}},async exportCurrentLaporanToDoc(){const e=this._buildReportDocContent();if(!e)return typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Data laporan belum siap. Buka Keuangan & Laporan lalu klik Tarik & Sync terlebih dahulu.","warning",3800),null;z=!0,x="",typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection();try{const i=await this._apiFetch("https://docs.googleapis.com/v1/documents",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:e.title})},{interactive:!0});if(!i.ok){const n=await i.text().catch(()=>"");throw new Error(`Gagal membuat Google Docs (${i.status}): ${n.slice(0,140)}`)}const a=(await i.json()).documentId,o=await this._apiFetch(`https://docs.googleapis.com/v1/documents/${encodeURIComponent(a)}:batchUpdate`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requests:[{insertText:{location:{index:1},text:e.text}}]})},{interactive:!1});if(!o.ok)throw new Error(`Dokumen dibuat, tetapi gagal menulis isi (${o.status}).`);return typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Memo laporan berhasil dibuat di Google Docs: ${e.title}`,"success",4e3),await this.listDocs({force:!0}).catch(()=>{}),a}catch(i){return x=i?.message||"Gagal mengekspor laporan ke Google Docs.",typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(x,"error",4200),null}finally{z=!1,typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection()}},appendReportToDoc(e,i){const t=this._buildReportDocContent();if(!t){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Data laporan belum siap. Buka Keuangan & Laporan lalu klik Tarik & Sync terlebih dahulu.","warning");return}window.tampilkanKonfirmasiGlobal({title:"Tambahkan Laporan ke Dokumen?",message:`Ringkasan keuangan terbaru akan ditambahkan ke bagian akhir dokumen "${i}".`,subtext:"Isi dokumen sebelumnya tetap dipertahankan.",icon:"fa-file-circle-plus",confirmText:"Ya, Tambahkan",cancelText:"Batal",isDanger:!1,onConfirm:async()=>{try{const a=await this._apiFetch(`https://docs.googleapis.com/v1/documents/${encodeURIComponent(e)}`,{method:"GET"},{interactive:!0});if(!a.ok)throw new Error(`Gagal membaca dokumen (${a.status}).`);const n=(await a.json())?.body?.content||[],s=n.length>0?Number(n[n.length-1].endIndex||2):2,r=Math.max(1,s-1),l=await this._apiFetch(`https://docs.googleapis.com/v1/documents/${encodeURIComponent(e)}:batchUpdate`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requests:[{insertText:{location:{index:r},text:`

${t.text}`}}]})},{interactive:!1});if(!l.ok)throw new Error(`Gagal memperbarui dokumen (${l.status}).`);typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Laporan ditambahkan ke "${i}".`,"success"),this.listDocs({force:!0}).catch(()=>{})}catch(a){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(a?.message||"Gagal menambahkan isi ke dokumen.","error")}}})},async openPreviewModal(e,i){const t=document.getElementById("modal-docs-preview");t&&t.remove();const a=document.createElement("div");a.id="modal-docs-preview",a.className="fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in",a.innerHTML=`
            <div class="bg-white w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
                <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
                    <div class="min-w-0">
                        <h3 class="text-sm font-black truncate flex items-center gap-2"><i class="fa-solid fa-file-lines text-blue-400"></i> ${p(i||"Google Docs")}</h3>
                        <p class="text-[10px] text-slate-300 font-bold">Pratinjau langsung dari Google Docs API</p>
                    </div>
                    <button type="button" onclick="document.getElementById('modal-docs-preview')?.remove()" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black flex items-center justify-center cursor-pointer shrink-0">✕</button>
                </div>
                <div id="docs-preview-body" class="flex-1 overflow-auto p-5 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-medium">
                    <div class="py-10 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat isi dokumen...</div>
                </div>
            </div>
        `,document.body.appendChild(a);try{const o=await this._apiFetch(`https://docs.googleapis.com/v1/documents/${encodeURIComponent(e)}`,{method:"GET"},{interactive:!0});if(!o.ok)throw new Error(`Gagal membaca dokumen (${o.status}).`);const n=await o.json(),s=de(n)||"(Dokumen kosong)",r=document.getElementById("docs-preview-body");r&&(r.textContent=s)}catch(o){const n=document.getElementById("docs-preview-body");n&&(n.innerHTML=`<div class="py-10 text-center text-rose-600 font-bold">${p(o?.message||o)}</div>`)}},deleteDoc(e,i){window.tampilkanKonfirmasiGlobal({title:"Hapus Google Docs?",message:`Dokumen "${i}" akan dipindahkan ke Sampah (Trash) Google Drive Anda.`,subtext:"Anda masih bisa memulihkannya dari Sampah Google Drive selama 30 hari.",icon:"fa-trash-can",confirmText:"Ya, Hapus",cancelText:"Batal",isDanger:!0,onConfirm:async()=>{try{const t=await this._apiFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(e)}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({trashed:!0})},{interactive:!0});if(!t.ok)throw new Error(`Gagal menghapus dokumen (${t.status}).`);S=S.filter(a=>a.id!==e),typeof window.renderGoogleDocsSection=="function"&&window.renderGoogleDocsSection(),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`"${i}" dipindahkan ke Sampah Drive.`,"success")}catch(t){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(t?.message||"Gagal menghapus dokumen.","error")}}})}};window.renderGoogleDocsSection=()=>{const e=document.getElementById("db-docs-status-card");if(!e)return;const i=!!window.googleDriveAuth?.isConnected?.(),t=window.googleDriveAuth?.getUser?.();if(!i){e.innerHTML=`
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
        `;return}const a=n=>String(n||"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"),o=R?'<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat daftar Google Docs...</div>':S.length===0?'<p class="text-[10px] text-slate-400 text-center py-3 italic">Belum ada dokumen Google Docs. Klik <strong>Buat Memo Docs</strong> untuk menyimpan ringkasan laporan.</p>':S.map(n=>{const s=n.modifiedTime?new Date(n.modifiedTime).toLocaleString("id-ID"):"-",r=a(n.id),l=a(n.name||"Dokumen"),c=n.webViewLink?p(n.webViewLink):`https://docs.google.com/document/d/${encodeURIComponent(n.id)}/edit`;return`
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] font-black text-slate-800 truncate">${p(n.name||"Dokumen")}</p>
                            <p class="text-[10px] font-bold text-slate-500">Diubah: ${p(s)}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
                            <button type="button" onclick="window.mainstayDocs.openPreviewModal('${r}', '${l}')" class="px-2 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black cursor-pointer" title="Lihat isi dokumen"><i class="fa-solid fa-eye mr-1"></i>Lihat</button>
                            <button type="button" onclick="window.mainstayDocs.appendReportToDoc('${r}', '${l}')" class="px-2 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-black cursor-pointer" title="Tambahkan ringkasan terbaru"><i class="fa-solid fa-plus mr-1"></i>Tambah</button>
                            <a href="${c}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-lg text-[10px] font-black" title="Buka di Google Docs"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
                            <button type="button" onclick="window.mainstayDocs.deleteDoc('${r}', '${l}')" class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-black cursor-pointer" title="Pindahkan ke Sampah"><i class="fa-solid fa-trash-can"></i></button>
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
                        <p class="text-[10px] font-bold text-slate-500 truncate">${p(t?.email||"Terhubung")} • Memo Eksekutif &amp; Catatan</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" ${z?"disabled":""} onclick="window.mainstayDocs.exportCurrentLaporanToDoc()" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid ${z?"fa-circle-notch fa-spin":"fa-plus"}"></i> Buat Memo Docs
                    </button>
                    <button type="button" onclick="window.mainstayDocs.listDocs({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black transition cursor-pointer" title="Segarkan daftar Google Docs">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${x?`<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${p(x)}</p>`:""}
            <div class="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                ${o}
            </div>
        </div>
    `};let D=[],H=!1,b="",Y=!1;window.mainstayChat={getConsoleConfigUrl(){const e=ce?.projectId||"atthoriqi-154406";return`https://console.cloud.google.com/apis/api/chat.googleapis.com/hangouts-chat?project=${encodeURIComponent(e)}`},async _apiFetch(e,i={},{interactive:t=!1}={}){const a=await window.googleDriveAuth.ensureValidToken({interactive:t});if(!a)throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');const o={...i.headers||{},Authorization:`Bearer ${a}`},n=await fetch(e,{...i,headers:o});if(n.status===401)throw window.googleDriveAuth.clearToken(),b="Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.",typeof window.renderGoogleChatSection=="function"&&window.renderGoogleChatSection(),new Error(b);return n},async listSpaces({interactive:e=!1,force:i=!1}={}){if(!window.googleDriveAuth?.isConnected?.()&&!e)return D=[],typeof window.renderGoogleChatSection=="function"&&window.renderGoogleChatSection(),[];if(H&&!i)return D;H=!0,b="",Y=!1,typeof window.renderGoogleChatSection=="function"&&window.renderGoogleChatSection();try{const t=await this._apiFetch("https://chat.googleapis.com/v1/spaces?pageSize=20",{method:"GET"},{interactive:e});if(!t.ok){const n=(await t.json().catch(()=>null))?.error?.message||`HTTP ${t.status}`;return t.status===404||/chat app not found|configure the app/i.test(n)?(Y=!0,b="Google Chat app not found. To create a Chat app, you must turn on the Chat API and configure the app in the Google Cloud console."):t.status===403?b=`Akses Google Chat ditolak (403). Fitur Google Chat API hanya mendukung akun Google Workspace Business/Enterprise (bukan @gmail.com biasa). Detail: ${n}`:b=`Gagal memuat ruang Google Chat (${t.status}): ${n}`,[]}const a=await t.json();return D=Array.isArray(a?.spaces)?a.spaces:[],D}catch(t){return b=t?.message||"Gagal memuat ruang Google Chat.",[]}finally{H=!1,typeof window.renderGoogleChatSection=="function"&&window.renderGoogleChatSection()}},async openSpaceMessagesModal(e,i){const t=document.getElementById("modal-chat-preview");t&&t.remove();const a=document.createElement("div");a.id="modal-chat-preview",a.className="fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in",a.innerHTML=`
            <div class="bg-white w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
                <div class="px-5 py-3.5 bg-teal-800 text-white flex items-center justify-between gap-3 shrink-0">
                    <div class="min-w-0">
                        <h3 class="text-sm font-black truncate flex items-center gap-2"><i class="fa-solid fa-comments text-teal-200"></i> ${p(i||"Ruang Google Chat")}</h3>
                        <p class="text-[10px] text-teal-100 font-bold">Pesan terbaru langsung dari Google Chat API</p>
                    </div>
                    <button type="button" onclick="document.getElementById('modal-chat-preview')?.remove()" class="w-8 h-8 rounded-full bg-teal-900 hover:bg-teal-950 text-white text-xs font-black flex items-center justify-center cursor-pointer shrink-0">✕</button>
                </div>
                <div id="chat-preview-body" class="flex-1 overflow-auto p-4 space-y-2.5 text-xs text-slate-700">
                    <div class="py-10 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat pesan...</div>
                </div>
            </div>
        `,document.body.appendChild(a);try{const o=await this._apiFetch(`https://chat.googleapis.com/v1/${e}/messages?pageSize=20&orderBy=createTime%20desc`,{method:"GET"},{interactive:!0}),n=document.getElementById("chat-preview-body");if(!n)return;if(!o.ok){const l=await o.json().catch(()=>null);throw new Error(l?.error?.message||`Gagal memuat pesan (${o.status}).`)}const s=await o.json(),r=Array.isArray(s?.messages)?s.messages:[];if(r.length===0){n.innerHTML='<div class="py-10 text-center text-slate-400 italic font-bold">Belum ada pesan di ruang ini.</div>';return}n.innerHTML=r.map(l=>`
                <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <div class="flex items-center justify-between gap-2 mb-1">
                        <span class="text-[10px] font-black text-teal-800">${p(l?.sender?.displayName||"Pengguna")}</span>
                        <span class="text-[9px] font-bold text-slate-400">${p(l?.createTime?new Date(l.createTime).toLocaleString("id-ID"):"")}</span>
                    </div>
                    <p class="text-[11px] font-medium text-slate-700 whitespace-pre-wrap">${p(l?.text||l?.formattedText||"(Pesan non-teks)")}</p>
                </div>
            `).join("")}catch(o){const n=document.getElementById("chat-preview-body");n&&(n.innerHTML=`<div class="py-10 text-center text-rose-600 font-bold">${p(o?.message||o)}</div>`)}},sendReportToSpace(e,i){const t=window._currentLaporanState;if(!t){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Data laporan belum siap. Buka Keuangan & Laporan lalu klik Tarik & Sync terlebih dahulu.","warning");return}const a=n=>typeof formatUang=="function"?formatUang(Number(n||0)):`Rp ${Number(n||0).toLocaleString("id-ID")}`,o=[`*Ringkasan Laporan Mainstay POS (${t.scopeLabel||"Pusat Utama"})*`,`Periode: ${t.startDate||"-"} s/d ${t.endDate||"-"}`,`• Omzet Kotor: ${a(t.grandTotalOmzet)} (${Number(t.totalTrx||0)} Trx)`,`• HPP: ${a(t.totalHpp)} | Laba Kotor: ${a(t.grossProfit)}`,`• Beban Ops: ${a(t.totalExpenses??t.totalBebanOperasional)} | Waste: ${a(t.totalWasteLoss)}`,`• Jamuan Bisnis (HPP): ${a(t.totalJamuanHpp)} | Prive Owner (HPP): ${a(t.totalPriveHpp)}`,`• Laba Bersih: ${a(t.netProfit)}`,`• Surplus Kas Riil: ${a(t.cashflowSurplus)}`].join(`
`);window.tampilkanKonfirmasiGlobal({title:"Kirim Laporan ke Google Chat?",message:`Ringkasan keuangan periode terbaru akan dikirim ke ruang "${i}".`,subtext:"Semua anggota di ruang Chat tersebut akan dapat melihat pesan ini.",icon:"fa-paper-plane",confirmText:"Ya, Kirim",cancelText:"Batal",isDanger:!1,onConfirm:async()=>{try{const n=await this._apiFetch(`https://chat.googleapis.com/v1/${e}/messages`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:o})},{interactive:!0});if(!n.ok){const s=await n.json().catch(()=>null);throw new Error(s?.error?.message||`Gagal mengirim pesan (${n.status}).`)}typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Laporan berhasil dikirim ke "${i}"!`,"success")}catch(n){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(n?.message||"Gagal mengirim pesan Google Chat.","error",4200)}}})}};window.renderGoogleChatSection=()=>{const e=document.getElementById("db-chat-status-card");if(!e)return;const i=!!window.googleDriveAuth?.isConnected?.(),t=window.googleDriveAuth?.getUser?.(),a=window.mainstayChat.getConsoleConfigUrl();if(!i){e.innerHTML=`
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
        `;return}const o=r=>String(r||"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"),n=b?`<div class="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-2 space-y-1">
            <p>${p(b)}</p>
            ${Y?`<a href="${p(a)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 underline text-rose-900 font-black">Buka Halaman Konfigurasi Google Chat API <i class="fa-solid fa-arrow-up-right-from-square"></i></a>`:""}
          </div>`:"",s=H?'<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat ruang Google Chat...</div>':D.length===0?`<p class="text-[10px] text-slate-400 text-center py-2.5 italic">${b?"Silakan selesaikan prasyarat di atas lalu klik segarkan.":"Tidak ada ruang Google Chat yang ditemukan pada akun ini."}</p>`:D.map(r=>{const l=o(r.name||""),c=r.displayName||r.type||r.name||"Ruang Chat",m=o(c);return`
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] font-black text-slate-800 truncate">${p(c)}</p>
                            <p class="text-[10px] font-bold text-slate-500">${p(r.spaceType||r.type||"SPACE")}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="window.mainstayChat.openSpaceMessagesModal('${l}', '${m}')" class="px-2 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black cursor-pointer" title="Baca pesan"><i class="fa-solid fa-eye mr-1"></i>Baca</button>
                            <button type="button" onclick="window.mainstayChat.sendReportToSpace('${l}', '${m}')" class="px-2 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-[10px] font-black cursor-pointer" title="Kirim ringkasan laporan"><i class="fa-solid fa-paper-plane mr-1"></i>Kirim</button>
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
                        <p class="text-[10px] font-bold text-slate-500 truncate">${p(t?.email||"Terhubung")} • Khusus Workspace Business/Enterprise</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5">
                    <a href="${p(a)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-xl text-[10px] font-black" title="Pengaturan Chat App di Cloud Console">
                        <i class="fa-solid fa-gear mr-1"></i>Console
                    </a>
                    <button type="button" onclick="window.mainstayChat.listSpaces({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black cursor-pointer" title="Segarkan ruang Google Chat">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${n}
            <div class="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                ${s}
            </div>
        </div>
    `};let $=[],O=!1,E="";window.mainstayCalendar={async _apiFetch(e,i={},{interactive:t=!1}={}){const a=await window.googleDriveAuth.ensureValidToken({interactive:t});if(!a)throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');const o={...i.headers||{},Authorization:`Bearer ${a}`},n=await fetch(e,{...i,headers:o});if(n.status===401)throw window.googleDriveAuth.clearToken(),E="Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.",typeof window.renderGoogleCalendarSection=="function"&&window.renderGoogleCalendarSection(),new Error(E);return n},async listEvents({interactive:e=!1,force:i=!1}={}){if(!window.googleDriveAuth?.isConnected?.()&&!e)return $=[],typeof window.renderGoogleCalendarSection=="function"&&window.renderGoogleCalendarSection(),[];if(O&&!i)return $;O=!0,E="",typeof window.renderGoogleCalendarSection=="function"&&window.renderGoogleCalendarSection();try{const t=new URLSearchParams({timeMin:new Date().toISOString(),singleEvents:"true",orderBy:"startTime",maxResults:"12"}),a=await this._apiFetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${t.toString()}`,{method:"GET"},{interactive:e});if(!a.ok){const n=await a.text().catch(()=>"");throw new Error(`Gagal memuat agenda Google Calendar (${a.status}): ${n.slice(0,120)}`)}const o=await a.json();return $=Array.isArray(o?.items)?o.items:[],$}catch(t){return E=t?.message||"Gagal memuat Google Calendar.",[]}finally{O=!1,typeof window.renderGoogleCalendarSection=="function"&&window.renderGoogleCalendarSection()}},openCreateEventModal(){const e=new Date,i=l=>String(l).padStart(2,"0"),t=`${e.getFullYear()}-${i(e.getMonth()+1)}-${i(e.getDate())}`,a=i(Math.min(22,e.getHours()+1)),o=i(Math.min(23,e.getHours()+2)),n=document.getElementById("modal-cal-create");n&&n.remove();const s=document.createElement("div");s.id="modal-cal-create",s.className="fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in",s.innerHTML=`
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
                        <input id="cal-ev-date" type="date" value="${t}" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-cyan-500">
                    </div>
                    <div class="grid grid-cols-2 gap-2.5">
                        <div>
                            <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Jam Mulai</label>
                            <input id="cal-ev-start" type="time" value="${a}:00" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-cyan-500">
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
        `,document.body.appendChild(s);const r=document.getElementById("cal-ev-submit");r&&(r.onclick=()=>{const l=document.getElementById("cal-ev-title")?.value?.trim()||"Jadwal POS",c=document.getElementById("cal-ev-date")?.value||t,m=document.getElementById("cal-ev-start")?.value||"09:00",d=document.getElementById("cal-ev-end")?.value||"10:00",g=document.getElementById("cal-ev-desc")?.value?.trim()||"",f=new Date(`${c}T${m}:00`),h=new Date(`${c}T${d}:00`);if(!Number.isFinite(f.getTime())||!Number.isFinite(h.getTime())||h<=f){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Jam selesai harus lebih akhir dari jam mulai.","warning");return}s.remove(),this.createEventWithConfirmation({summary:l,description:g,startIso:f.toISOString(),endIso:h.toISOString(),displayWhen:`${c} • ${m}–${d}`})})},createEventWithConfirmation({summary:e,description:i,startIso:t,endIso:a,displayWhen:o}){window.tampilkanKonfirmasiGlobal({title:"Tambah Agenda ke Google Calendar?",message:`Simpan jadwal "${e}" (${o}) ke kalender utama Anda?`,subtext:"Pengingat ini akan muncul di Google Calendar pada semua perangkat Anda.",icon:"fa-calendar-plus",confirmText:"Ya, Simpan",cancelText:"Batal",isDanger:!1,onConfirm:async()=>{try{const n=Intl.DateTimeFormat().resolvedOptions().timeZone||"Asia/Jakarta",s=await this._apiFetch("https://www.googleapis.com/calendar/v3/calendars/primary/events",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({summary:e,description:i,start:{dateTime:t,timeZone:n},end:{dateTime:a,timeZone:n}})},{interactive:!0});if(!s.ok){const r=await s.text().catch(()=>"");throw new Error(`Gagal menyimpan jadwal (${s.status}): ${r.slice(0,120)}`)}typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Jadwal "${e}" ditambahkan ke Google Calendar!`,"success"),this.listEvents({force:!0}).catch(()=>{})}catch(n){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(n?.message||"Gagal menambah jadwal.","error",4e3)}}})},deleteEvent(e,i){window.tampilkanKonfirmasiGlobal({title:"Hapus Agenda Google Calendar?",message:`Agenda "${i}" akan dihapus dari kalender utama Anda.`,subtext:"Tindakan ini tidak dapat dibatalkan.",icon:"fa-trash-can",confirmText:"Ya, Hapus",cancelText:"Batal",isDanger:!0,onConfirm:async()=>{try{const t=await this._apiFetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(e)}`,{method:"DELETE"},{interactive:!0});if(!t.ok&&t.status!==204)throw new Error(`Gagal menghapus agenda (${t.status}).`);$=$.filter(a=>a.id!==e),typeof window.renderGoogleCalendarSection=="function"&&window.renderGoogleCalendarSection(),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Agenda "${i}" dihapus dari Google Calendar.`,"success")}catch(t){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(t?.message||"Gagal menghapus agenda.","error")}}})}};window.renderGoogleCalendarSection=()=>{const e=document.getElementById("db-calendar-status-card");if(!e)return;const i=!!window.googleDriveAuth?.isConnected?.(),t=window.googleDriveAuth?.getUser?.();if(!i){e.innerHTML=`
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
        `;return}const a=s=>String(s||"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"),o=s=>{const r=s?.start?.dateTime,l=s?.start?.date;return r?new Date(r).toLocaleString("id-ID",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}):l||"-"},n=O?'<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat agenda Google Calendar...</div>':$.length===0?'<p class="text-[10px] text-slate-400 text-center py-2.5 italic">Belum ada agenda mendatang. Klik <strong>+ Jadwal</strong> untuk membuat pengingat baru.</p>':$.map(s=>{const r=a(s.id||""),l=s.summary||"(Tanpa Judul)",c=a(l),m=s.htmlLink?p(s.htmlLink):"https://calendar.google.com";return`
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] font-black text-slate-800 truncate">${p(l)}</p>
                            <p class="text-[10px] font-bold text-slate-500">${p(o(s))}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <a href="${m}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 rounded-lg text-[10px] font-black" title="Buka di Google Calendar"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
                            <button type="button" onclick="window.mainstayCalendar.deleteEvent('${r}', '${c}')" class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-black cursor-pointer" title="Hapus agenda"><i class="fa-solid fa-trash-can"></i></button>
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
                        <p class="text-[10px] font-bold text-slate-500 truncate">${p(t?.email||"Terhubung")} • Agenda Kulakan &amp; Tutup Buku</p>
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
            ${E?`<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${p(E)}</p>`:""}
            <div class="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                ${n}
            </div>
        </div>
    `};let k=[],K=!1,G="",J=!1;const p=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),L=e=>{const i=new TextEncoder().encode(String(e||""));let t="";for(let a=0;a<i.length;a++)t+=String.fromCharCode(i[a]);return btoa(t)},pe=e=>{let i="";for(let a=0;a<e.length;a+=32768)i+=String.fromCharCode(...e.subarray(a,a+32768));return btoa(i)},ue=e=>String(e||"").replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""),W=e=>{try{const i=String(e||"").replace(/-/g,"+").replace(/_/g,"/"),t=i+"=".repeat((4-i.length%4)%4),a=atob(t),o=new Uint8Array(a.length);for(let n=0;n<a.length;n++)o[n]=a.charCodeAt(n);return new TextDecoder("utf-8",{fatal:!1}).decode(o)}catch{return""}},Z=e=>{if(!e)return"";if(e.mimeType==="text/plain"&&e.body?.data)return W(e.body.data);if(Array.isArray(e.parts)){for(const i of e.parts){const t=Z(i);if(t)return t}for(const i of e.parts)if(i.mimeType==="text/html"&&i.body?.data){const t=W(i.body.data);return(new DOMParser().parseFromString(t,"text/html").body?.textContent||"").trim()}}if(e.body?.data){const i=W(e.body.data);return e.mimeType==="text/html"?(new DOMParser().parseFromString(i,"text/html").body?.textContent||"").trim():i}return""},I=e=>String(e||"").replace(/[\r\n]+/g," ").trim();window.mainstayGmail={async _apiFetch(e,i={},{interactive:t=!1}={}){const a=await window.googleDriveAuth.ensureValidToken({interactive:t});if(!a)throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');const o={...i.headers||{},Authorization:`Bearer ${a}`},n=await fetch(e,{...i,headers:o});if(n.status===401)throw window.googleDriveAuth.clearToken(),G="Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.",typeof window.renderGmailSection=="function"&&window.renderGmailSection(),new Error(G);return n},async listMessages({interactive:e=!1,force:i=!1,maxResults:t=10,q:a=""}={}){if(!window.googleDriveAuth?.isConnected?.()&&!e)return k=[],typeof window.renderGmailSection=="function"&&window.renderGmailSection(),[];if(K&&!i)return k;K=!0,G="",typeof window.renderGmailSection=="function"&&window.renderGmailSection();try{const o=new URLSearchParams({maxResults:String(Math.min(20,Math.max(1,t)))});a&&a.trim()&&o.set("q",a.trim());const n=await this._apiFetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?${o.toString()}`,{method:"GET"},{interactive:e});if(!n.ok){const c=await n.text().catch(()=>"");throw new Error(`Gagal memuat kotak masuk Gmail (${n.status}): ${c.slice(0,120)}`)}const s=await n.json(),r=Array.isArray(s?.messages)?s.messages:[];return r.length===0?(k=[],[]):(k=(await Promise.all(r.slice(0,10).map(async c=>{try{const m=await this._apiFetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(c.id)}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`,{method:"GET"},{interactive:!1});if(!m.ok)return null;const d=await m.json(),g=Array.isArray(d?.payload?.headers)?d.payload.headers:[],f=h=>g.find(w=>String(w.name||"").toLowerCase()===h.toLowerCase())?.value||"";return{id:d.id,threadId:d.threadId||"",subject:f("Subject")||"(Tanpa Subjek)",from:f("From")||"-",date:f("Date")||"",snippet:d.snippet||"",isUnread:Array.isArray(d.labelIds)&&d.labelIds.includes("UNREAD")}}catch{return null}}))).filter(Boolean),k)}catch(o){return G=o?.message||"Gagal memuat pesan Gmail.",[]}finally{K=!1,typeof window.renderGmailSection=="function"&&window.renderGmailSection()}},async openMessageModal(e){const i=document.getElementById("modal-gmail-preview");i&&i.remove();const t=document.createElement("div");t.id="modal-gmail-preview",t.className="fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in",t.innerHTML=`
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
        `,document.body.appendChild(t);try{const a=await this._apiFetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(e)}?format=full`,{method:"GET"},{interactive:!0});if(!a.ok)throw new Error(`Gagal membaca email (${a.status}).`);const o=await a.json(),n=Array.isArray(o?.payload?.headers)?o.payload.headers:[],s=d=>n.find(g=>String(g.name||"").toLowerCase()===d.toLowerCase())?.value||"",r=document.getElementById("gmail-preview-subject"),l=document.getElementById("gmail-preview-meta"),c=document.getElementById("gmail-preview-body");r&&(r.textContent=s("Subject")||"(Tanpa Subjek)"),l&&(l.textContent=`${s("From")||"-"} • ${s("Date")||""}`);const m=Z(o?.payload)||o?.snippet||"(Isi pesan kosong)";c&&(c.textContent=m)}catch(a){const o=document.getElementById("gmail-preview-body");o&&(o.innerHTML=`<div class="py-10 text-center text-rose-600 font-bold">${p(a?.message||a)}</div>`)}},async _sendRawMime({to:e,subject:i,bodyText:t,attachmentBlob:a=null,attachmentName:o="",attachmentMime:n="application/pdf"}){const s=I(e),r=I(i),l=`=?UTF-8?B?${L(r)}?=`;let c="";if(a&&o){const g=`mainstay_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,f=await a.arrayBuffer(),h=pe(new Uint8Array(f)).replace(/.{76}/g,`$&\r
`),w=I(o).replace(/"/g,"");c=[`To: ${s}`,`Subject: ${l}`,"MIME-Version: 1.0",`Content-Type: multipart/mixed; boundary="${g}"`,"",`--${g}`,'Content-Type: text/plain; charset="UTF-8"',"Content-Transfer-Encoding: base64","",L(t).replace(/.{76}/g,`$&\r
`),"",`--${g}`,`Content-Type: ${n}; name="${w}"`,"Content-Transfer-Encoding: base64",`Content-Disposition: attachment; filename="${w}"`,"",h,"",`--${g}--`].join(`\r
`)}else c=[`To: ${s}`,`Subject: ${l}`,"MIME-Version: 1.0",'Content-Type: text/plain; charset="UTF-8"',"Content-Transfer-Encoding: base64","",L(t).replace(/.{76}/g,`$&\r
`)].join(`\r
`);const m=ue(L(c)),d=await this._apiFetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({raw:m})},{interactive:!0});if(!d.ok){const g=await d.text().catch(()=>"");throw new Error(`Gagal mengirim email lewat Gmail (${d.status}): ${g.slice(0,140)}`)}return await d.json()},sendEmailWithConfirmation({to:e,subject:i,bodyText:t,attachmentBlob:a=null,attachmentName:o="",attachmentMime:n="application/pdf"}){const s=I(e);if(!s||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Alamat email tujuan tidak valid.","warning");return}const r=o?` dengan lampiran "${o}"`:"";window.tampilkanKonfirmasiGlobal({title:"Kirim Email via Gmail?",message:`Kirim email "${i}" ke ${s}${r}?`,subtext:"Email akan dikirim langsung melalui akun Gmail yang sedang terhubung.",icon:"fa-paper-plane",confirmText:"Ya, Kirim",cancelText:"Batal",isDanger:!1,onConfirm:async()=>{J=!0,typeof window.renderGmailSection=="function"&&window.renderGmailSection();try{await this._sendRawMime({to:s,subject:i,bodyText:t,attachmentBlob:a,attachmentName:o,attachmentMime:n}),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Email berhasil dikirim ke ${s} lewat Gmail!`,"success",4e3),this.listMessages({force:!0}).catch(()=>{})}catch(l){G=l?.message||"Gagal mengirim email.",typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(G,"error",4200)}finally{J=!1,typeof window.renderGmailSection=="function"&&window.renderGmailSection()}}})},openSendLaporanModal(){const e=window._currentLaporanState,i=window.storeSettings||JSON.parse(localStorage.getItem("mainstay_store_settings")||"{}"),t=(document.getElementById("fset-owner-email")?.value||i.owner_email||window.googleDriveAuth?.getUser?.()?.email||"").trim(),a=i.store_title||"Mainstay Drink",o=e?.scopeLabel||"Pusat Utama",n=e?.startDate||"-",s=e?.endDate||"-",r=f=>typeof formatUang=="function"?formatUang(Number(f||0)):`Rp ${Number(f||0).toLocaleString("id-ID")}`,l=e?`[${a}] Ringkasan Laporan (${o}: ${n} s/d ${s})`:`[${a}] Pesan Laporan POS`,c=e?[`Halo Owner ${a},`,"",`Berikut ringkasan laporan keuangan (${o}) periode ${n} s/d ${s}:`,`- Omzet Kotor: ${r(e.grandTotalOmzet)} (${Number(e.totalTrx||0)} Trx)`,`- HPP Modal Menu: ${r(e.totalHpp)} | Laba Kotor: ${r(e.grossProfit)}`,`- Beban Operasional: ${r(e.totalExpenses??e.totalBebanOperasional)}`,`- Kulakan Stok: ${r(e.totalStockPurchaseCost)}`,`- Estimasi Gaji Staff: ${r(e.totalSalaryBudget)}`,`- Beban Waste: ${r(e.totalWasteLoss)}`,`- Jamuan Bisnis (HPP): ${r(e.totalJamuanHpp)}`,`- Laba Usaha Sebelum Prive: ${r(e.labaUsahaSebelumPrive)}`,`- Prive Owner (HPP): ${r(e.totalPriveHpp)}`,`- Laba Bersih (Net Profit): ${r(e.netProfit)}`,`- Surplus Arus Kas Riil: ${r(e.cashflowSurplus)}`,"","Dikirim langsung melalui Mainstay POS (Gmail API)."].join(`
`):`Halo Owner ${a},

Tuliskan catatan laporan Anda di sini.

Dikirim dari Mainstay POS.`,m=document.getElementById("modal-gmail-compose");m&&m.remove();const d=document.createElement("div");d.id="modal-gmail-compose",d.className="fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in",d.innerHTML=`
            <div class="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
                <div class="px-5 py-3.5 bg-indigo-700 text-white flex items-center justify-between">
                    <h3 class="text-sm font-black flex items-center gap-2"><i class="fa-solid fa-envelope"></i> Kirim Ringkasan via Gmail</h3>
                    <button type="button" onclick="document.getElementById('modal-gmail-compose')?.remove()" class="w-8 h-8 rounded-full bg-indigo-800 hover:bg-indigo-900 text-white text-xs font-black cursor-pointer">✕</button>
                </div>
                <div class="p-4 space-y-3 text-xs">
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Kepada (Email Tujuan)</label>
                        <input id="gmail-compose-to" type="email" value="${p(t)}" placeholder="owner@toko.com" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-indigo-500">
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Subjek</label>
                        <input id="gmail-compose-subject" type="text" value="${p(l)}" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-indigo-500">
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Isi Pesan</label>
                        <textarea id="gmail-compose-body" rows="8" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium outline-none focus:border-indigo-500">${p(c)}</textarea>
                    </div>
                    <div class="flex items-center justify-end gap-2 pt-1">
                        <button type="button" onclick="document.getElementById('modal-gmail-compose')?.remove()" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-black cursor-pointer">Batal</button>
                        <button type="button" id="gmail-compose-submit" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black cursor-pointer flex items-center gap-1.5">
                            <i class="fa-solid fa-paper-plane"></i> Lanjut Konfirmasi
                        </button>
                    </div>
                </div>
            </div>
        `,document.body.appendChild(d);const g=document.getElementById("gmail-compose-submit");g&&(g.onclick=()=>{const f=document.getElementById("gmail-compose-to")?.value?.trim()||"",h=document.getElementById("gmail-compose-subject")?.value?.trim()||"",w=document.getElementById("gmail-compose-body")?.value||"";d.remove(),this.sendEmailWithConfirmation({to:f,subject:h,bodyText:w})})},trashMessage(e,i){window.tampilkanKonfirmasiGlobal({title:"Pindahkan Email ke Sampah?",message:`Email "${i}" akan dipindahkan ke Sampah (Trash) Gmail Anda.`,subtext:"Anda masih bisa memulihkannya dari folder Trash Gmail.",icon:"fa-trash-can",confirmText:"Ya, Pindahkan",cancelText:"Batal",isDanger:!0,onConfirm:async()=>{try{const t=await this._apiFetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(e)}/trash`,{method:"POST"},{interactive:!0});if(!t.ok)throw new Error(`Gagal memindahkan email (${t.status}).`);k=k.filter(a=>a.id!==e),typeof window.renderGmailSection=="function"&&window.renderGmailSection(),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Email dipindahkan ke Sampah Gmail.","success")}catch(t){typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(t?.message||"Gagal memindahkan email.","error")}}})}};window.renderGmailSection=()=>{const e=document.getElementById("db-gmail-status-card");if(!e)return;const i=!!window.googleDriveAuth?.isConnected?.(),t=window.googleDriveAuth?.getUser?.();if(!i){e.innerHTML=`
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
        `;return}const a=n=>String(n||"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"),o=K?'<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat kotak masuk Gmail...</div>':k.length===0?'<p class="text-[10px] text-slate-400 text-center py-3 italic">Tidak ada pesan ditemukan atau belum dimuat. Klik ikon segarkan untuk memuat email terbaru.</p>':k.map(n=>{const s=a(n.id),r=a(n.subject);return`
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] ${n.isUnread?"font-black text-slate-900":"font-bold text-slate-700"} truncate">${p(n.subject)}</p>
                            <p class="text-[10px] text-slate-500 truncate">${p(n.from)}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="window.mainstayGmail.openMessageModal('${s}')" class="px-2 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black cursor-pointer" title="Baca pesan">
                                <i class="fa-solid fa-eye"></i>
                            </button>
                            <button type="button" onclick="window.mainstayGmail.trashMessage('${s}', '${r}')" class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-black cursor-pointer" title="Pindahkan ke Sampah">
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
                        <p class="text-[10px] font-bold text-slate-500 truncate">${p(t?.email||"Terhubung")} • Kirim Laporan Langsung</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" ${J?"disabled":""} onclick="window.mainstayGmail.openSendLaporanModal()" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid ${J?"fa-circle-notch fa-spin":"fa-paper-plane"}"></i> Kirim Ringkasan
                    </button>
                    <button type="button" onclick="window.mainstayGmail.listMessages({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black transition cursor-pointer" title="Segarkan kotak masuk Gmail">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${G?`<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${p(G)}</p>`:""}
            <div class="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                ${o}
            </div>
        </div>
    `};const me=Object.freeze(Object.defineProperty({__proto__:null},Symbol.toStringTag,{value:"Module"}));export{me as g,ce as o};
