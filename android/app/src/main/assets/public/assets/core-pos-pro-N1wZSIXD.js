const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/vendor-jspdf-COQ2vwAx.js","assets/vite-preload-CLcXU_4U.js"])))=>i.map(i=>d[i]);
import{_ as se}from"./vite-preload-CLcXU_4U.js";const Ct="mainstay_pos_held_bills_v1",Et="mainstay_payroll_config_v1",Rt="mainstay_branch_transfers_v1",Nt="mainstay_ojol_channel_config_v1",l=t=>String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),d=t=>"Rp "+Math.round(Number(t)||0).toLocaleString("id-ID"),g=(t,e="info")=>{typeof window.tampilkanNotifikasi=="function"?window.tampilkanNotifikasi(t,e):typeof window.showNotification=="function"&&window.showNotification(t,e)},O=(t,e)=>{try{return JSON.parse(t)??e}catch{return e}};function _t(t){let e=document.getElementById("pos-pro-print-iframe");e||(e=document.createElement("iframe"),e.id="pos-pro-print-iframe",e.style.position="fixed",e.style.right="0",e.style.bottom="0",e.style.width="0",e.style.height="0",e.style.border="0",e.style.opacity="0",e.style.pointerEvents="none",document.body.appendChild(e));const a=e.contentWindow?.document;if(!a){g("Browser tidak mendukung pratinjau cetak internal.","warning");return}a.open(),a.write(t),a.close(),setTimeout(()=>{try{e.contentWindow.focus(),e.contentWindow.print()}catch(n){g("Gagal membuka dialog cetak: "+(n?.message||n),"error")}},140)}function ie(t){let e=document.getElementById(t);return e||(e=document.createElement("div"),e.id=t,e.className="hidden fixed inset-0 z-[5200] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5",e.addEventListener("click",a=>{a.target===e&&(e.classList.add("hidden"),e.classList.remove("flex"))}),document.body.appendChild(e)),e}function E(t,e){const a=ie(t);return a.innerHTML=e,a.classList.remove("hidden"),a.classList.add("flex"),a}function Ft(t){const e=document.getElementById(t);e&&(e.classList.add("hidden"),e.classList.remove("flex"))}function D(){const t=O(localStorage.getItem(Ct)||"[]",[]);return Array.isArray(t)?t:[]}function ot(t){try{localStorage.setItem(Ct,JSON.stringify(t.slice(0,30)))}catch{}Ot()}function Ot(){const t=D().length,e=document.getElementById("pos-held-badge");e&&(e.textContent=String(t),e.classList.toggle("hidden",t<=0),e.classList.toggle("inline-flex",t>0))}function Ht(){const t=typeof window.getPosKeranjangRef=="function"?window.getPosKeranjangRef():[];if(!Array.isArray(t)||t.length===0){g("Keranjang kosong — belum ada pesanan untuk ditahan.","warning");return}const e=String(document.getElementById("pos-nama")?.value||"").trim(),a=String(document.getElementById("pos-wa")?.value||"").trim(),n=String(document.getElementById("pos-meja-input")?.value||window.posActiveTable||"").trim().toUpperCase(),s=String(document.getElementById("pos-tipe-pesanan")?.value||"biasa"),o=String(document.getElementById("pos-catatan-pesanan")?.value||"").trim(),i=Number(window.posTotalTagihan||0)||t.reduce((u,f)=>u+Number(f.harga||f.price||0)*Number(f.qty||1),0),r=e||(n?`Meja ${n}`:`Bill #${D().length+1}`),p={id:"hold_"+Date.now()+"_"+Math.random().toString(36).slice(2,5),label:r,nama:e,wa:a,meja:n,tipe:s,catatan:o,total:i,createdAt:Date.now(),items:JSON.parse(JSON.stringify(t))},c=D();c.unshift(p),ot(c),typeof window.setPosKeranjangRef=="function"&&window.setPosKeranjangRef([]),document.getElementById("pos-nama")&&(document.getElementById("pos-nama").value=""),document.getElementById("pos-wa")&&(document.getElementById("pos-wa").value=""),document.getElementById("pos-catatan-pesanan")&&(document.getElementById("pos-catatan-pesanan").value=""),typeof window.renderKeranjangPOS=="function"&&window.renderKeranjangPOS(),g(`Pesanan "${r}" disimpan sementara.`,"success")}function re(t){const e=D(),a=e.findIndex(i=>i.id===t);if(a===-1)return;const n=e[a],s=typeof window.getPosKeranjangRef=="function"?window.getPosKeranjangRef():[];Array.isArray(s)&&s.length>0&&Ht();const o=D().filter(i=>i.id!==t);ot(o),typeof window.setPosKeranjangRef=="function"&&window.setPosKeranjangRef(Array.isArray(n.items)?n.items:[]),document.getElementById("pos-nama")&&(document.getElementById("pos-nama").value=n.nama||""),document.getElementById("pos-wa")&&(document.getElementById("pos-wa").value=n.wa||""),document.getElementById("pos-meja-input")&&(document.getElementById("pos-meja-input").value=n.meja||""),typeof window.setPosActiveTable=="function"&&window.setPosActiveTable(n.meja||"",!0),document.getElementById("pos-tipe-pesanan")&&n.tipe&&(document.getElementById("pos-tipe-pesanan").value=n.tipe),document.getElementById("pos-catatan-pesanan")&&(document.getElementById("pos-catatan-pesanan").value=n.catatan||""),typeof window.renderKeranjangPOS=="function"&&window.renderKeranjangPOS(),Ft("modal-pos-held-bills"),g(`Pesanan "${n.label}" dipanggil kembali ke keranjang.`,"success")}function le(t){const a=D().find(o=>o.id===t),n=a?`"${a.label}"`:"item ini",s=()=>{const o=D().filter(i=>i.id!==t);ot(o),zt(),g("Pesanan tertahan dihapus.","info")};if(typeof window.tampilkanKonfirmasiGlobal=="function"){window.tampilkanKonfirmasiGlobal({title:"Hapus Item dari Daftar?",message:`Apakah Anda yakin ingin menghapus ${n} dari daftar pesanan tertahan?`,subtext:"Item yang dihapus tidak dapat dipulihkan.",icon:"fa-trash-can",confirmText:"Ya, Hapus",cancelText:"Batal",isDanger:!0,onConfirm:s});return}s()}function zt(){const t=D(),e=t.length===0?`<div class="py-10 text-center space-y-2">
                <div class="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl"><i class="fa-solid fa-pause"></i></div>
                <p class="text-xs font-bold text-slate-600">Belum ada pesanan yang ditahan.</p>
                <p class="text-[11px] text-slate-400">Klik tombol <b>Tahan</b> di header keranjang untuk menyimpan sementara pesanan pelanggan.</p>
           </div>`:t.map(a=>{const n=(a.items||[]).reduce((i,r)=>i+Number(r.qty||1),0),s=new Date(a.createdAt||Date.now()).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}),o=(a.items||[]).slice(0,3).map(i=>`${i.qty||1}x ${i.nama||i.name||"Menu"}`).join(", ");return`
                <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 flex items-center justify-between gap-3">
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-2 flex-wrap">
                            <span class="text-xs font-black text-slate-900 truncate">${l(a.label)}</span>
                            ${a.meja?`<span class="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-md">Meja ${l(a.meja)}</span>`:""}
                            <span class="text-[10px] text-slate-400 font-semibold tabular-nums">${s} WIB</span>
                        </div>
                        <p class="text-[11px] text-slate-600 truncate mt-0.5">${l(o)}${(a.items||[]).length>3?` +${a.items.length-3} lainnya`:""}</p>
                        <p class="text-xs font-black text-indigo-700 mt-1 tabular-nums">${d(a.total)} · ${n} cup</p>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" onclick="window.posProFeatures.recallHeldBill('${l(a.id)}')" class="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-[11px] font-black cursor-pointer transition">Panggil</button>
                        <button type="button" onclick="window.posProFeatures.deleteHeldBill('${l(a.id)}')" class="w-8 h-8 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-200 flex items-center justify-center text-xs cursor-pointer transition" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </div>
            `}).join("");E("modal-pos-held-bills",`
        <div class="bg-white rounded-3xl w-full max-w-lg max-h-[88dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-4 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-white flex items-center gap-2"><i class="fa-solid fa-pause text-amber-400"></i> Pesanan Tertahan (Hold Bill)</h3>
                    <p class="text-[11px] text-slate-300 font-medium">${t.length} pesanan siap dipanggil kembali</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-pos-held-bills')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="p-4 overflow-y-auto space-y-2.5 flex-1">${e}</div>
            <div class="px-4 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-2 shrink-0">
                <button type="button" onclick="window.posProFeatures.holdCurrentBill(); window.posProFeatures.openHeldBillsModal();" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer transition active:scale-95 flex items-center gap-1.5">
                    <i class="fa-solid fa-plus text-[10px]"></i> Tahan Keranjang Saat Ini
                </button>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-pos-held-bills')" class="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer hover:bg-slate-100">Tutup</button>
            </div>
        </div>
    `)}let B="metode",y=[{name:"Orang 1",method:"Tunai",amount:0},{name:"Orang 2",method:"QRIS",amount:0}];function de(){typeof window.bukaQrisFull=="function"?window.bukaQrisFull():g("Gambar QRIS belum tersedia.","warning")}function Dt(t){const e=document.getElementById("pos-split-qris-hint"),a=document.getElementById("pos-split-qris-btn");e&&e.classList.toggle("hidden",!t),a&&(a.className=t?"px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 border border-blue-600 text-white text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer transition active:scale-95 shrink-0 shadow-xs":"px-2.5 py-1 rounded-lg bg-white hover:bg-blue-50 border border-blue-200 text-blue-700 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer transition active:scale-95 shrink-0")}function q(t=!1){const e=Math.max(0,Math.round(Number(window.posTotalTagihan||0))),a=y.every(n=>!Number(n.amount||0));if(t||e>0&&a){const n=Math.max(2,y.length),s=Math.floor(e/n),o=e-s*n;y=y.map((i,r)=>({...i,amount:r===0?s+o:s}))}}function K(){const t=document.getElementById("pos-split-patungan-rows"),e=document.getElementById("pos-split-patungan-count");e&&(e.textContent=String(y.length)),t&&(t.innerHTML=y.map((a,n)=>`
        <div class="bg-white border border-indigo-200/80 rounded-lg p-2 space-y-1.5">
            <div class="flex items-center gap-1.5">
                <input type="text" value="${l(a.name)}" placeholder="Orang ${n+1}" oninput="window.posProFeatures && window.posProFeatures.updatePatunganRow(${n}, 'name', this.value)" class="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-[11px] font-bold text-slate-800 outline-none focus:border-indigo-500">
                <select onchange="window.posProFeatures && window.posProFeatures.updatePatunganRow(${n}, 'method', this.value)" class="bg-slate-50 border border-slate-200 rounded-md px-1.5 py-1 text-[11px] font-bold text-slate-800 outline-none shrink-0">
                    <option value="Tunai" ${a.method==="Tunai"?"selected":""}>Tunai</option>
                    <option value="QRIS" ${a.method==="QRIS"?"selected":""}>QRIS</option>
                    <option value="Transfer" ${a.method==="Transfer"?"selected":""}>Transfer</option>
                </select>
                ${a.method==="QRIS"?'<button type="button" onclick="window.posProFeatures && window.posProFeatures.openSplitQris()" title="Tampilkan QRIS" class="w-6 h-6 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[10px] flex items-center justify-center shrink-0 cursor-pointer"><i class="fa-solid fa-qrcode"></i></button>':""}
            </div>
            <div class="relative">
                <span class="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">Rp</span>
                <input type="number" min="0" value="${Number(a.amount||0)}" placeholder="0" oninput="window.posProFeatures && window.posProFeatures.updatePatunganRow(${n}, 'amount', this.value)" class="w-full bg-indigo-50/40 border border-indigo-200 rounded-md pl-7 pr-2 py-1 text-xs font-black text-slate-900 tabular-nums outline-none focus:border-indigo-500">
            </div>
        </div>
    `).join(""))}function ce(t){B=t==="patungan"?"patungan":"metode";const e=document.getElementById("pos-split-mode-metode"),a=document.getElementById("pos-split-mode-patungan"),n=document.getElementById("pos-split-tab-metode"),s=document.getElementById("pos-split-tab-patungan");e&&e.classList.toggle("hidden",B!=="metode"),a&&a.classList.toggle("hidden",B!=="patungan"),n&&(n.className=B==="metode"?"py-1.5 px-2 rounded-md text-[10.5px] font-black bg-indigo-600 text-white cursor-pointer transition":"py-1.5 px-2 rounded-md text-[10.5px] font-bold text-indigo-800 hover:bg-indigo-100/70 cursor-pointer transition"),s&&(s.className=B==="patungan"?"py-1.5 px-2 rounded-md text-[10.5px] font-black bg-indigo-600 text-white cursor-pointer transition":"py-1.5 px-2 rounded-md text-[10.5px] font-bold text-indigo-800 hover:bg-indigo-100/70 cursor-pointer transition"),B==="patungan"&&(q(!1),K()),A(!1)}function pe(t){const e=Math.min(8,Math.max(2,y.length+Number(t||0)));if(e!==y.length){for(;y.length<e;){const a=y.length+1;y.push({name:`Orang ${a}`,method:a%2===0?"QRIS":"Tunai",amount:0})}y.length>e&&(y=y.slice(0,e)),q(!0),K(),A(!1)}}function ue(){q(!0),K(),A(!1)}function me(t,e,a){if(y[t]){if(e==="name"){y[t].name=String(a||"");return}if(e==="method"){y[t].method=String(a||"Tunai"),K(),A(!1);return}e==="amount"&&(y[t].amount=Math.max(0,parseInt(a||"0",10)||0),A(!1))}}function fe(){B==="patungan"?(q(!1),K(),A(!1)):A(!0)}function A(t=!0){const e=Math.max(0,Number(window.posTotalTagihan||0)),a=document.getElementById("pos-split-status"),n=document.getElementById("pos-teks-kembalian");if(B==="patungan"){const h=y.reduce((w,j)=>w+Math.max(0,parseInt(j.amount||0,10)||0),0),m=h-e,P=y.some(w=>w.method==="QRIS");Dt(P);const $={};y.forEach(w=>{const j=Math.max(0,parseInt(w.amount||0,10)||0);j>0&&($[w.method]=($[w.method]||0)+j)});const z=Object.entries($).map(([w,j])=>`${w} ${d(j)}`).join(" + ");a&&(e<=0?(a.className="text-[11px] font-bold text-slate-500",a.textContent="Tambahkan menu terlebih dahulu."):m===0?(a.className="text-[11px] font-black text-emerald-700",a.textContent=`✓ Pas (${y.length} org): ${z||d(h)}`):m<0?(a.className="text-[11px] font-black text-rose-600",a.textContent=`Kurang ${d(Math.abs(m))} lagi dari total ${d(e)}`):(a.className="text-[11px] font-black text-amber-700",a.textContent=`Lebih ${d(m)} (kembalian dari total patungan ${d(h)})`)),n&&(n.textContent=d(Math.max(0,m)));return}const s=document.getElementById("pos-split-m1")?.value||"Tunai",o=document.getElementById("pos-split-m2")?.value||"QRIS",i=document.getElementById("pos-split-a1"),r=document.getElementById("pos-split-a2");let p=Math.max(0,parseInt(i?.value||"0",10)||0);if(t&&r){const h=Math.max(0,e-p);r.value=h>0?String(h):"0"}const c=Math.max(0,parseInt(r?.value||"0",10)||0),f=p+c-e;Dt(s==="QRIS"||o==="QRIS"),a&&(e<=0?(a.className="text-[11px] font-bold text-slate-500",a.textContent="Tambahkan menu terlebih dahulu."):f===0?(a.className="text-[11px] font-black text-emerald-700",a.textContent=`✓ Pas: ${s} ${d(p)} + ${o} ${d(c)}`):f<0?(a.className="text-[11px] font-black text-rose-600",a.textContent=`Kurang ${d(Math.abs(f))} lagi dari total ${d(e)}`):(a.className="text-[11px] font-black text-amber-700",a.textContent=`Lebih ${d(f)} (kembalian dari ${s==="Tunai"||o==="Tunai"?"Tunai":"kelebihan bayar"})`)),n&&(n.textContent=d(Math.max(0,f)))}function be(t){if(B==="patungan"){const r=y.map((h,m)=>({name:String(h.name||"").trim()||`Orang ${m+1}`,method:String(h.method||"Tunai"),amount:Math.max(0,parseInt(h.amount||0,10)||0)}));if(r.some(h=>h.amount<=0))return{ok:!1,error:"Untuk Patungan, setiap orang wajib diisi nominal lebih dari Rp 0."};const p=r.reduce((h,m)=>h+m.amount,0);if(p<t)return{ok:!1,error:`Total patungan (${d(p)}) masih kurang ${d(t-p)} dari tagihan (${d(t)}).`};const c={};r.forEach(h=>{c[h.method]=(c[h.method]||0)+h.amount});const u=Object.keys(c),f=Math.max(0,p-t);return{ok:!0,label:`PATUNGAN ${r.length} ORANG (${u.join(" + ")})`,paidTotal:p,change:f,splitPayment:{mode:"patungan",count:r.length,participants:r,methodBreakdown:c,primaryMethod:r[0]?.method||"Tunai",primaryAmount:r[0]?.amount||0,secondaryMethod:r[1]?.method||u[1]||u[0]||"QRIS",secondaryAmount:r.slice(1).reduce((h,m)=>h+m.amount,0),change:f}}}const e=document.getElementById("pos-split-m1")?.value||"Tunai",a=document.getElementById("pos-split-m2")?.value||"QRIS",n=Math.max(0,parseInt(document.getElementById("pos-split-a1")?.value||"0",10)||0),s=Math.max(0,parseInt(document.getElementById("pos-split-a2")?.value||"0",10)||0),o=n+s;if(n<=0||s<=0)return{ok:!1,error:"Untuk Split Payment, kedua metode bayar wajib diisi nominal lebih dari Rp 0."};if(o<t)return{ok:!1,error:`Total bayar kombinasi (${d(o)}) masih kurang ${d(t-o)} dari tagihan (${d(t)}).`};if(e===a)return{ok:!1,error:"Pilih 2 metode bayar yang berbeda (atau gunakan tab Patungan untuk beda orang)."};const i=Math.max(0,o-t);return{ok:!0,label:`SPLIT (${e} + ${a})`,paidTotal:o,change:i,splitPayment:{mode:"metode",primaryMethod:e,primaryAmount:n,secondaryMethod:a,secondaryAmount:s,methodBreakdown:{[e]:n,[a]:s},change:i}}}let M={orderKey:"",size:"50x30",selected:{}};function st(t){const e=window.globalOrders||{};if(e[t])return e[t];const a=Object.values(e).find(s=>s&&String(s.orderId||s.id)===String(t));return a||O(localStorage.getItem("mainstay_offline_orders")||"[]",[]).find(s=>s&&String(s.orderId||s.id)===String(t))||null}function Kt(t){const e=Array.isArray(t?.items)?t.items:[],a=[];let n=0;e.forEach(o=>{n+=Math.max(1,Number(o.qty||1))});let s=0;return e.forEach((o,i)=>{const r=Math.max(1,Number(o.qty||1)),p=String(o.nama||o.name||"Menu").trim(),c=String(o.varian||o.notes||"").trim(),u=Array.isArray(o.toppings)?o.toppings.map(f=>typeof f=="string"?f:f?.name||f?.nama||"").filter(Boolean):[];for(let f=0;f<r;f++)s++,a.push({id:`${i}_${f}`,seq:s,totalCups:n,name:p,varian:c,toppings:u,itemNote:String(o.catatan||o.note||"").trim()})}),a}function xe(t){const a=String(t?.orderId||t?.id||"").trim().toUpperCase().match(/^([A-Z]{2,4})-/);if(a&&a[1]!=="ORD")return a[1];const n=String(t?.tipePesanan||t?.channel||t?.source||t?.sourceLabel||"").toLowerCase().trim();if(n.includes("self")||n==="csh"||n.includes("customer")||n.includes("meja"))return"CSH";if(n.includes("grab")||n==="grb")return"GRB";if(n.includes("go")||n==="gfd")return"GFD";if(n.includes("shop")||n==="shp")return"SHP";if(n.includes("suguhan")||n.includes("comp")||n==="sgh")return"SGH";if(n.includes("pre")||n==="po")return"PO";if(n.includes("kasir")||n==="ksr"||n==="biasa"||n==="manual")return"KSR";if(typeof window.getOrderSourceMeta=="function"&&t?.tipePesanan){const s=window.getOrderSourceMeta(t.tipePesanan);if(s&&s.code)return String(s.code).toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,4)}return"KSR"}function Gt(t){const e=String(t?.orderId||t?.id||t?.queueNo||"").trim().replace(/^#+/,"").replace(/^ORD-/i,"");return e?/^[A-Z]{2,4}-/i.test(e)?e.toUpperCase():`${xe(t)}-${e}`:"KSR-000"}function it(){const t=st(M.orderKey);if(!t){g("Data pesanan tidak ditemukan.","warning");return}const e=Kt(t),a=Gt(t),n=String(t.namaPelanggan||t.customerName||"Pelanggan").trim()||"Pelanggan",s=String(t.nomorMeja||t.table||"").trim(),o=String(t.sourceLabel||t.tipePesanan||t.channel||"Kasir").trim(),i=String(t.catatan||t.notes||"").trim(),r=String(t.waktu||"").trim()||new Date(t.timestamp||Date.now()).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}),p=M.size,c={"50x30":{label:"50×30 mm (Standar)",w:"210px",h:"126px"},"40x30":{label:"40×30 mm (Ringkas)",w:"180px",h:"132px"},"58mm":{label:"58 mm Roll (Potong)",w:"220px",h:"auto"}},u=c[p]||c["50x30"],f=e.map(m=>{const P=M.selected[m.id]!==!1;return`
            <div class="rounded-2xl border ${P?"border-slate-900 bg-white shadow-sm":"border-dashed border-slate-300 bg-slate-50 opacity-55"} p-2.5 flex flex-col items-center gap-2 transition">
                <label class="w-full flex items-center justify-between text-[10px] font-bold text-slate-500 cursor-pointer">
                    <span class="inline-flex items-center gap-1.5"><input type="checkbox" ${P?"checked":""} onchange="window.posProFeatures.toggleLabelCupItem('${l(m.id)}', this.checked)" class="accent-slate-900"> Cup ${m.seq}/${m.totalCups}</span>
                    <span class="tabular-nums">${l(r)}</span>
                </label>
                <div style="width:${u.w}; min-height:${u.h==="auto"?"110px":u.h};" class="border border-slate-800 rounded-lg p-2 bg-white text-slate-950 font-mono flex flex-col justify-between text-left leading-tight">
                    <div class="flex items-center justify-between gap-1 border-b border-dashed border-slate-400 pb-1 mb-1">
                        <span class="text-[11px] font-black whitespace-nowrap">#${l(a)}</span>
                        <span class="text-[10px] font-black shrink-0">${m.seq}/${m.totalCups}</span>
                    </div>
                    <div class="flex-1 min-w-0 space-y-0.5">
                        <p class="text-[11px] font-black uppercase truncate">${l(m.name)}</p>
                        ${m.varian?`<p class="text-[10px] font-bold text-slate-700">${l(m.varian)}</p>`:""}
                        ${m.toppings.length?`<p class="text-[9.5px] font-semibold text-slate-600">+ ${l(m.toppings.join(", "))}</p>`:""}
                        ${m.itemNote||i?`<p class="text-[9px] italic text-slate-700 truncate">* ${l(m.itemNote||i)}</p>`:""}
                    </div>
                    <div class="border-t border-dashed border-slate-400 pt-1 mt-1 flex items-center justify-between text-[9px] font-bold">
                        <span class="truncate max-w-[115px]">${l(n)}${s?` (M-${l(s)})`:""}</span>
                        <span class="uppercase shrink-0">${l(o)}</span>
                    </div>
                </div>
            </div>
        `}).join(""),h=e.filter(m=>M.selected[m.id]!==!1).length;E("modal-label-cup",`
        <div class="bg-white rounded-3xl w-full max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-4 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-white flex items-center gap-2"><i class="fa-solid fa-tag text-amber-400"></i> Cetak Label Stiker Cup</h3>
                    <p class="text-[11px] text-slate-300 font-medium truncate">#${l(a)} · ${l(n)} · ${e.length} gelas</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-label-cup')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between flex-wrap gap-2 shrink-0">
                <div class="flex items-center gap-2">
                    <span class="text-[11px] font-bold text-slate-600">Ukuran Label:</span>
                    <select onchange="window.posProFeatures.setLabelCupSize(this.value)" class="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-slate-900">
                        <option value="50x30" ${p==="50x30"?"selected":""}>50 × 30 mm (Standar Cup)</option>
                        <option value="40x30" ${p==="40x30"?"selected":""}>40 × 30 mm (Ringkas)</option>
                        <option value="58mm" ${p==="58mm"?"selected":""}>58 mm Roll Thermal</option>
                    </select>
                </div>
                <span class="text-[11px] font-bold text-slate-500">${h} dari ${e.length} label dipilih</span>
            </div>
            <div class="p-4 overflow-y-auto flex-1 bg-slate-100/70">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${f}</div>
            </div>
            <div class="px-4 py-3 border-t border-slate-100 bg-white flex items-center justify-end gap-2 shrink-0">
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-label-cup')" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">Tutup</button>
                <button type="button" onclick="window.posProFeatures.printLabelCup()" ${h===0?"disabled":""} class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-black cursor-pointer flex items-center gap-1.5 transition active:scale-95">
                    <i class="fa-solid fa-print text-amber-400"></i> Cetak ${h} Label
                </button>
            </div>
        </div>
    `)}function ge(t){if(!st(t)){g("Pesanan tidak ditemukan.","warning");return}M={orderKey:t,size:M.size||"50x30",selected:{}},it()}function he(t){M.size=t,it()}function ye(t,e){M.selected[t]=!!e,it()}function ve(){const t=st(M.orderKey);if(!t)return;const e=Kt(t).filter(u=>M.selected[u.id]!==!1);if(e.length===0){g("Pilih minimal 1 label cup untuk dicetak.","warning");return}const a=Gt(t),n=String(t.namaPelanggan||t.customerName||"Pelanggan").trim()||"Pelanggan",s=String(t.nomorMeja||t.table||"").trim(),o=String(t.sourceLabel||t.tipePesanan||t.channel||"Kasir").trim(),i=String(t.catatan||t.notes||"").trim(),r=String(t.waktu||"").trim()||new Date(t.timestamp||Date.now()).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}),p=M.size==="40x30"?"@page { size: 40mm 30mm; margin: 1.5mm; }":M.size==="58mm"?"@page { size: 58mm auto; margin: 2mm; }":"@page { size: 50mm 30mm; margin: 1.5mm; }",c=e.map((u,f)=>`
        <div class="label-card ${f<e.length-1?"page-break":""}">
            <div class="row border-b">
                <strong>#${l(a)}</strong>
                <strong>${u.seq}/${u.totalCups} · ${l(r)}</strong>
            </div>
            <div class="menu-name">${l(u.name)}</div>
            ${u.varian?`<div class="meta">${l(u.varian)}</div>`:""}
            ${u.toppings.length?`<div class="meta">+ ${l(u.toppings.join(", "))}</div>`:""}
            ${u.itemNote||i?`<div class="note">* ${l(u.itemNote||i)}</div>`:""}
            <div class="row border-t footer">
                <span>${l(n)}${s?` (M-${l(s)})`:""}</span>
                <span>${l(o.toUpperCase())}</span>
            </div>
        </div>
    `).join("");_t(`<!doctype html><html lang="id"><head><meta charset="utf-8"><style>
        ${p}
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Courier New', monospace; color: #000; background: #fff; }
        .label-card { padding: 1.5mm 2mm; display: flex; flex-direction: column; justify-content: space-between; min-height: 26mm; }
        .page-break { page-break-after: always; break-after: page; }
        .row { display: flex; justify-content: space-between; align-items: center; font-size: 8px; gap: 4px; }
        .border-b { border-bottom: 1px dashed #000; padding-bottom: 1mm; margin-bottom: 1mm; }
        .border-t { border-top: 1px dashed #000; padding-top: 1mm; margin-top: 1mm; }
        .menu-name { font-size: 10.5px; font-weight: 900; text-transform: uppercase; line-height: 1.15; margin-bottom: 0.5mm; }
        .meta { font-size: 8.5px; font-weight: 700; line-height: 1.15; }
        .note { font-size: 7.5px; font-style: italic; line-height: 1.1; margin-top: 0.5mm; }
        .footer { font-size: 7.5px; font-weight: 700; }
    </style></head><body>${c}</body></html>`)}function x(t,e=0){const a=Number(t);return Number.isFinite(a)?Math.max(0,a):e}function R(){const t={dailyWage:8e4,normalHoursPerDay:8,overtimeRatePerHour:12e3,lateDeductionPerEvent:1e4,earlyLeaveDeduction:0,targetWorkDays:26,absentDeductionPerDay:0,staffOverrides:{}},e=O(localStorage.getItem(Et)||"{}",{}),a=window.storeSettings?.payroll_config||{};return{...t,...a,...e,staffOverrides:{...a.staffOverrides||{},...e.staffOverrides||{}}}}function J(t){try{localStorage.setItem(Et,JSON.stringify(t))}catch{}try{window.storeSettings&&(window.storeSettings.payroll_config=t),typeof window.syncStoreSettingsPatch=="function"&&window.syncStoreSettingsPatch({payroll_config:t})}catch{}}let v=(()=>{const t=new Date;return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}`})(),I=[],F="rekap";function N(t){if(!/^\d{4}-\d{2}$/.test(String(t||"")))return String(t||"-");const[e,a]=t.split("-").map(Number);try{return new Date(e,a-1,1).toLocaleDateString("id-ID",{month:"long",year:"numeric"})}catch{return t}}function W(t){const e=String(t||"").trim();if(!e)return"";if(/^\d{4}-\d{2}-\d{2}/.test(e))return e.slice(0,10);const a=e.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);if(a)return`${a[3]}-${String(a[2]).padStart(2,"0")}-${String(a[1]).padStart(2,"0")}`;const n=new Date(e);return isNaN(n.getTime())?"":`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`}function At(t){const e=String(t||"").match(/(\d{1,2})[:.](\d{2})/);if(!e)return null;const a=Number(e[1]),n=Number(e[2]);return a<0||a>23||n<0||n>59?null:a*60+n}function Ut(){const t=[],e=new Set,a=String(window.ACTIVE_BRANCH_ID||"pusat").trim().toLowerCase(),n=o=>{if(!o||typeof o!="object")return;const i=String(o.branchId||o.cabangId||"").trim().toLowerCase();if(i&&a&&i!==a)return;const r=W(o.tanggal||o.date||o.timestamp),p=String(o.nama||o.name||"").trim().toLowerCase(),c=String(o.tipe||o.type||"").trim().toLowerCase(),u=String(o.jam||o.waktu||o.time||"").trim();if(!r||!p)return;const f=`${r}|${p}|${c}|${u}`;e.has(f)||(e.add(f),t.push({...o,_dateKey:r}))};Array.isArray(window._attendanceRawLogs)&&window._attendanceRawLogs.forEach(n);const s=O(localStorage.getItem("mainstay_attendance_local_logs")||"[]",[]);return Array.isArray(s)&&s.forEach(n),{merged:t,pushRec:n}}async function we(){const{merged:t,pushRec:e}=Ut();I=t;try{if(typeof window.fetchAttendanceLogsForPayroll=="function"){const a=await window.fetchAttendanceLogsForPayroll();Array.isArray(a)&&a.forEach(e)}}catch(a){console.warn("[Payroll] Gagal memuat absensi cloud, memakai cache lokal:",a?.message||a)}return I=t,t}function ke(){const t=(typeof window.getEffectiveBranchStaffMap=="function"?window.getEffectiveBranchStaffMap():null)||window.globalStaff||{},e={};return Object.values(t).forEach(a=>{a&&a.name&&(e[String(a.name).trim().toLowerCase()]=a)}),e}function G(t,e){return`${t}__${e}`}function Wt(t,e,a){const n=t.staffOverrides?.[e]||{},s=t.staffOverrides?.[G(e,a)]||{};return{...n,...s}}function $e(t){return Array.isArray(t)?t.map(e=>({label:String(e?.label||"").trim(),amount:Math.round(x(e?.amount,0))})).filter(e=>e.label.length>0&&e.amount>=0):[]}function Pe(t){return Array.isArray(t)?t.map(e=>{const a=e?.type==="percent"?"percent":"nominal",n=x(e?.value,0),s=a==="percent"?Math.min(100,Math.round(n*100)/100):Math.round(n);return{label:String(e?.label||"").trim(),type:a,value:s}}).filter(e=>e.label.length>0&&e.value>=0):[]}function _(t,e){const a=R(),n=/^\d{4}-\d{2}$/.test(String(t||""))?t:v,s=ke(),o=new Set;Object.values(s).forEach(m=>{m&&m.name&&o.add(String(m.name).trim())}),(Array.isArray(e)?e:[]).forEach(m=>{const P=m?._dateKey||W(m?.tanggal||m?.date||m?.timestamp);m&&m.nama&&P.startsWith(n)&&o.add(String(m.nama).trim())});const i=Array.from(o).filter(Boolean).sort((m,P)=>m.localeCompare(P,"id")),r=Math.max(1,x(a.normalHoursPerDay,8)),p=x(a.overtimeRatePerHour,0),c=x(a.lateDeductionPerEvent,0),u=x(a.earlyLeaveDeduction,0),f=Math.max(1,Math.round(x(a.targetWorkDays,26))),h=x(a.absentDeductionPerDay,0);return i.map(m=>{const P=m.toLowerCase(),$=s[P]||{},z=(Array.isArray(e)?e:[]).filter(b=>{if(!b)return!1;const k=b._dateKey||W(b.tanggal||b.date||b.timestamp);return String(b.nama||b.name||"").trim().toLowerCase()===P&&k.startsWith(n)}),w={};z.forEach(b=>{const k=b._dateKey||W(b.tanggal||b.date||b.timestamp);if(!k)return;w[k]||(w[k]={inRec:null,outRec:null,late:!1,earlyLeave:!1});const T=String(b.tipe||b.type||"").toLowerCase();T.includes("masuk")||T==="in"?(w[k].inRec||(w[k].inRec=b),/terlambat|telat|late/i.test(String(b.status||""))&&(w[k].late=!0)):(T.includes("pulang")||T==="out")&&(w[k].outRec=b,(b.isPulangAwal||/pulang\s*awal|early/i.test(String(b.status||"")))&&(w[k].earlyLeave=!0))});let j=0,V=0,Z=0,X=0;Object.values(w).forEach(b=>{if((b.inRec||b.outRec)&&j++,b.late&&V++,b.earlyLeave&&Z++,b.inRec&&b.outRec){const k=At(b.inRec.jam||b.inRec.waktu||b.inRec.time),T=At(b.outRec.jam||b.outRec.waktu||b.outRec.time);if(k!==null&&T!==null&&T>k){const Tt=(T-k)/60-r;Tt>=.5&&(X+=Math.round(Tt*2)/2)}}});const S=Wt(a,m,n),pt=String($.payType||"").toLowerCase(),U=x($.salary,0),Zt=pt.includes("bulan")&&U>0,ut=!pt.includes("bulan")&&U>0?U:x(a.dailyWage,8e4),mt=S.dailyWage!==void 0&&S.dailyWage!==""?x(S.dailyWage,ut):ut,tt=S.monthlyFixed!==void 0&&S.monthlyFixed!==""?x(S.monthlyFixed,0):Zt?U:0,ft=S.uangMakanHarian!==void 0&&S.uangMakanHarian!==""?x(S.uangMakanHarian,0):x($.uangMakanHarian??$.uangMakan,0),bt=x(S.bonus,0),xt=x(S.extraDeduction,0),gt=$e(S.customAllowances),ht=Pe(S.customTaxes),Xt=S.paymentStatus==="lunas",te=String(S.note||"").trim(),ee=String($.role||$.jabatan||"").trim(),ae=String($.wa||$.phone||$.hp||"").trim(),et=a.staffOverrides?.[G(m,n)]||{},ne=et.paymentProof&&et.paymentProof.dataUrl?et.paymentProof:null,at=tt>0,yt=Math.round(at?tt:j*mt),vt=Math.round(j*ft),wt=Math.round(X*p),kt=gt.reduce((b,k)=>b+k.amount,0),$t=Math.round(V*c),Pt=Math.round(Z*u),St=Math.max(0,f-j),jt=at?Math.round(St*h):0,nt=yt+vt+wt+bt+kt,Mt=ht.map(b=>({...b,computed:b.type==="percent"?Math.round(nt*Math.min(100,b.value)/100):Math.round(b.value)})),It=Mt.reduce((b,k)=>b+k.computed,0),Bt=$t+Pt+jt+xt+It,oe=Math.max(0,nt-Bt);return{name:m,roleLabel:ee,isMonthlyMode:at,hadirDays:j,absentDays:St,lateCount:V,earlyCount:Z,overtimeHours:X,dailyWage:mt,monthlyFixed:tt,uangMakanHarian:ft,mealAllowance:vt,bonus:bt,extraDeduction:xt,customAllowances:gt,customAllowanceTotal:kt,customTaxes:ht,taxItems:Mt,customTaxTotal:It,baseSalary:yt,overtimePay:wt,latePenalty:$t,earlyPenalty:Pt,absentPenalty:jt,grossPay:nt,totalDeduction:Bt,netPay:oe,isPaid:Xt,note:te,staffWa:ae,paymentProof:ne}})}function L(){const t=R(),e=_(v,I),a=e.reduce((r,p)=>r+p.netPay,0),n=e.reduce((r,p)=>r+p.overtimePay,0),s=e.reduce((r,p)=>r+p.totalDeduction,0),o=N(v),i=F==="aturan"?`
            <div class="space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Gaji Pokok Harian (Default)</label>
                        <input type="number" min="0" id="pr-daily-wage" value="${x(t.dailyWage,8e4)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Jam Kerja Normal / Hari</label>
                        <input type="number" min="1" max="24" id="pr-normal-hours" step="0.5" value="${x(t.normalHoursPerDay,8)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Tarif Lembur / Jam</label>
                        <input type="number" min="0" id="pr-ot-rate" value="${x(t.overtimeRatePerHour,0)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Potongan Terlambat / Kejadian</label>
                        <input type="number" min="0" id="pr-late-ded" value="${x(t.lateDeductionPerEvent,0)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Potongan Pulang Awal / Kejadian</label>
                        <input type="number" min="0" id="pr-early-ded" value="${x(t.earlyLeaveDeduction,0)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Potongan Tidak Hadir / Hari (Gaji Tetap)</label>
                        <input type="number" min="0" id="pr-absent-ded" value="${x(t.absentDeductionPerDay,0)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div class="sm:col-span-2">
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Target Hari Kerja / Bulan</label>
                        <input type="number" min="1" max="31" id="pr-target-days" value="${x(t.targetWorkDays,26)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                </div>
                <div class="flex justify-end">
                    <button type="button" onclick="window.posProFeatures.savePayrollRules()" class="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black cursor-pointer transition active:scale-95">
                        <i class="fa-solid fa-floppy-disk mr-1.5"></i> Simpan Aturan Gaji
                    </button>
                </div>
            </div>
        `:`
            <div class="grid grid-cols-3 gap-2.5 mb-4">
                <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
                    <p class="text-[10px] font-black uppercase text-emerald-700">Total Gaji Bersih</p>
                    <p class="text-sm sm:text-base font-black text-emerald-800 mt-0.5 tabular-nums">${d(a)}</p>
                </div>
                <div class="bg-indigo-50 border border-indigo-200 rounded-2xl p-3">
                    <p class="text-[10px] font-black uppercase text-indigo-700">Total Lembur</p>
                    <p class="text-sm sm:text-base font-black text-indigo-800 mt-0.5 tabular-nums">${d(n)}</p>
                </div>
                <div class="bg-rose-50 border border-rose-200 rounded-2xl p-3">
                    <p class="text-[10px] font-black uppercase text-rose-700">Total Potongan</p>
                    <p class="text-sm sm:text-base font-black text-rose-800 mt-0.5 tabular-nums">${d(s)}</p>
                </div>
            </div>
            ${e.length===0?`<div class="py-10 text-center text-xs font-bold text-slate-500">Belum ada data karyawan atau absensi di bulan ${l(o)}.</div>`:`<div class="space-y-2.5">
                    ${e.map(r=>`
                        <div class="rounded-2xl border ${r.isPaid?"border-emerald-200 bg-emerald-50/30":"border-slate-200 bg-white"} p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div class="min-w-0 flex-1">
                                <div class="flex items-center gap-1.5 flex-wrap">
                                    <span class="text-xs sm:text-sm font-black text-slate-900">${l(r.name)}</span>
                                    <span class="text-[9.5px] font-black uppercase ${r.isMonthlyMode?"text-blue-700 bg-blue-50 border border-blue-200":"text-amber-700 bg-amber-50 border border-amber-200"} px-1.5 py-0.5 rounded-md">${r.isMonthlyMode?"Bulanan":"Harian"}</span>
                                    ${r.isPaid?'<span class="text-[9.5px] font-black uppercase text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md">Lunas</span>':""}
                                    ${r.paymentProof?'<span class="text-[9.5px] font-black uppercase text-teal-800 bg-teal-100 border border-teal-200 px-1.5 py-0.5 rounded-md"><i class="fa-solid fa-paperclip mr-0.5"></i>Bukti</span>':""}
                                    <span class="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full tabular-nums">${r.hadirDays} hr hadir</span>
                                    ${r.lateCount>0?`<span class="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full tabular-nums">${r.lateCount}x telat</span>`:""}
                                    ${r.overtimeHours>0?`<span class="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full tabular-nums">+${r.overtimeHours}j lembur</span>`:""}
                                </div>
                                <p class="text-[11px] text-slate-500 mt-1 tabular-nums">Pokok ${d(r.baseSalary)}${r.mealAllowance>0?` · Makan ${d(r.mealAllowance)}`:""}${r.customAllowanceTotal>0?` · Tunjangan ${d(r.customAllowanceTotal)}`:""} · Lembur ${d(r.overtimePay)} · Bonus ${d(r.bonus)} · Potongan <span class="text-rose-600 font-bold">-${d(r.totalDeduction)}</span>${r.customTaxTotal>0?` (pajak ${d(r.customTaxTotal)})`:""}</p>
                            </div>
                            <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                                <div class="text-left sm:text-right">
                                    <p class="text-[9.5px] font-bold uppercase text-slate-400">Diterima</p>
                                    <p class="text-sm font-black text-emerald-700 tabular-nums">${d(r.netPay)}</p>
                                </div>
                                <button type="button" data-staff="${l(r.name)}" onclick="window.posProFeatures.openSlipGajiModal(this.dataset.staff)" class="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black cursor-pointer transition active:scale-95">Slip Gaji</button>
                            </div>
                        </div>
                    `).join("")}
                   </div>`}
        `;E("modal-payroll-hrd",`
        <div class="bg-white rounded-3xl w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-4 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-white flex items-center gap-2"><i class="fa-solid fa-money-check-dollar text-teal-400"></i> Rekap Gaji, Lembur &amp; Potongan</h3>
                    <p class="text-[11px] text-slate-300 font-medium">Dihitung otomatis dari data HRD &amp; absensi cabang aktif</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-payroll-hrd')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between flex-wrap gap-2 shrink-0">
                <div class="flex items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-xl">
                    <button type="button" onclick="window.posProFeatures.setPayrollTab('rekap')" class="px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition ${F==="rekap"?"bg-slate-900 text-white":"text-slate-600 hover:bg-slate-100"}">Rekap Bulanan</button>
                    <button type="button" onclick="window.posProFeatures.setPayrollTab('aturan')" class="px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition ${F==="aturan"?"bg-slate-900 text-white":"text-slate-600 hover:bg-slate-100"}">Aturan Tarif</button>
                </div>
                <input type="month" value="${l(v)}" onchange="window.posProFeatures.setPayrollMonth(this.value)" class="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-slate-900">
            </div>
            <div class="p-4 overflow-y-auto flex-1">${i}</div>
        </div>
    `)}async function Se(){F="rekap";const{merged:t}=Ut();I=t,L();const e=t.length;await we();const a=document.getElementById("modal-payroll-hrd");a&&!a.classList.contains("hidden")&&I.length!==e&&L()}function je(t){F=t,L()}function Me(t){t&&/^\d{4}-\d{2}$/.test(t)&&(v=t,L())}function Ie(){const t=R();t.dailyWage=Math.round(x(document.getElementById("pr-daily-wage")?.value,0)),t.normalHoursPerDay=Math.min(24,Math.max(1,x(document.getElementById("pr-normal-hours")?.value,8))),t.overtimeRatePerHour=Math.round(x(document.getElementById("pr-ot-rate")?.value,0)),t.lateDeductionPerEvent=Math.round(x(document.getElementById("pr-late-ded")?.value,0)),t.earlyLeaveDeduction=Math.round(x(document.getElementById("pr-early-ded")?.value,0)),t.absentDeductionPerDay=Math.round(x(document.getElementById("pr-absent-ded")?.value,0)),t.targetWorkDays=Math.min(31,Math.max(1,Math.round(x(document.getElementById("pr-target-days")?.value,26)))),J(t),F="rekap",L(),g("Aturan tarif gaji & lembur berhasil disimpan.","success")}function qt(t={label:"",amount:""}){return`<div data-allow-row class="flex items-center gap-1.5">
        <input type="text" data-allow-label value="${l(t.label||"")}" placeholder="Cth: Transport / Jabatan" class="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-800">
        <input type="number" min="0" data-allow-amount value="${t.amount!==""&&t.amount!==void 0?x(t.amount,0):""}" placeholder="Nominal" class="w-28 bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 tabular-nums">
        <button type="button" onclick="window.posProFeatures.removeSlipCustomRow(this)" title="Hapus baris" class="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 cursor-pointer transition"><i class="fa-solid fa-trash-can text-[11px]"></i></button>
    </div>`}function Jt(t={label:"",type:"percent",value:""}){const e=t.type==="nominal"?"nominal":"percent";return`<div data-tax-row class="flex items-center gap-1.5">
        <input type="text" data-tax-label value="${l(t.label||"")}" placeholder="Cth: PPh 21 / BPJS" class="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-800">
        <select data-tax-type class="bg-white border border-slate-200 rounded-xl px-2 py-2 text-xs font-bold text-slate-800 shrink-0">
            <option value="percent" ${e==="percent"?"selected":""}>%</option>
            <option value="nominal" ${e==="nominal"?"selected":""}>Rp</option>
        </select>
        <input type="number" min="0" step="0.1" data-tax-value value="${t.value!==""&&t.value!==void 0?x(t.value,0):""}" placeholder="Nilai" class="w-20 bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 tabular-nums">
        <button type="button" onclick="window.posProFeatures.removeSlipCustomRow(this)" title="Hapus baris" class="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 cursor-pointer transition"><i class="fa-solid fa-trash-can text-[11px]"></i></button>
    </div>`}function Be(){const t=document.getElementById("slip-allowances-list");if(!t)return;const e=t.querySelector("[data-empty-hint]");e&&e.remove(),t.insertAdjacentHTML("beforeend",qt())}function Te(){const t=document.getElementById("slip-taxes-list");if(!t)return;const e=t.querySelector("[data-empty-hint]");e&&e.remove(),t.insertAdjacentHTML("beforeend",Jt())}function De(t){const e=t?.closest("[data-allow-row], [data-tax-row]");if(!e)return;const a=e.parentElement;if(e.remove(),a&&a.children.length===0){const n=a.id==="slip-taxes-list"?"Belum ada potongan pajak/wajib khusus.":"Belum ada tunjangan tambahan khusus.";a.innerHTML=`<p data-empty-hint class="text-[11px] text-slate-400 italic">${n}</p>`}}function Q(t){const e=String(t||"").trim(),a=_(v,I).find(p=>p.name===e);if(!a){g(`Data gaji untuk "${e||"karyawan"}" tidak ditemukan.`,"warning");return}const n=R(),s=Wt(n,e,v),o=N(v),i=a.customAllowances.length>0?a.customAllowances.map(p=>qt(p)).join(""):'<p data-empty-hint class="text-[11px] text-slate-400 italic">Belum ada tunjangan tambahan khusus.</p>',r=a.customTaxes.length>0?a.customTaxes.map(p=>Jt(p)).join(""):'<p data-empty-hint class="text-[11px] text-slate-400 italic">Belum ada potongan pajak/wajib khusus.</p>';E("modal-slip-gaji",`
        <div class="bg-white rounded-3xl w-full max-w-lg max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-4 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-white truncate">Slip Gaji · ${l(a.name)}</h3>
                    <p class="text-[11px] text-slate-300 font-medium">${l(o)}${a.roleLabel?` · ${l(a.roleLabel)}`:""} · ${a.isMonthlyMode?"Gaji Tetap":"Harian"}</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-slip-gaji')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="p-4 overflow-y-auto space-y-4 flex-1">
                <div class="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5 text-xs">
                    <div class="flex items-center justify-between mb-1">
                        <span class="text-[10px] font-black uppercase tracking-wider text-slate-500">Rincian Pendapatan</span>
                        <span class="text-[9.5px] font-black uppercase px-2 py-0.5 rounded-full ${a.isPaid?"bg-emerald-100 text-emerald-700":"bg-amber-100 text-amber-800"}">${a.isPaid?"LUNAS":"BELUM DIBAYAR"}</span>
                    </div>
                    <div class="flex justify-between gap-2"><span class="text-slate-600">${a.isMonthlyMode?"Gaji Pokok Bulanan":`Gaji Harian (${a.hadirDays} hr × ${d(a.dailyWage)})`}</span><span class="font-bold tabular-nums shrink-0">${d(a.baseSalary)}</span></div>
                    ${a.mealAllowance>0||a.uangMakanHarian>0?`<div class="flex justify-between gap-2"><span class="text-slate-600">Uang Makan (${a.hadirDays} hr × ${d(a.uangMakanHarian)})</span><span class="font-bold text-indigo-700 tabular-nums shrink-0">+${d(a.mealAllowance)}</span></div>`:""}
                    <div class="flex justify-between gap-2"><span class="text-slate-600">Lembur (${a.overtimeHours} jam)</span><span class="font-bold text-indigo-700 tabular-nums shrink-0">+${d(a.overtimePay)}</span></div>
                    <div class="flex justify-between gap-2"><span class="text-slate-600">Bonus / Insentif</span><span class="font-bold text-indigo-700 tabular-nums shrink-0">+${d(a.bonus)}</span></div>
                    ${a.customAllowances.map(p=>`<div class="flex justify-between gap-2"><span class="text-slate-600">Tunjangan: ${l(p.label)}</span><span class="font-bold text-indigo-700 tabular-nums shrink-0">+${d(p.amount)}</span></div>`).join("")}
                    <div class="border-t border-slate-200/80 pt-1.5 mt-1.5">
                        <span class="text-[10px] font-black uppercase tracking-wider text-slate-500">Potongan</span>
                    </div>
                    <div class="flex justify-between gap-2"><span class="text-slate-600">Potongan Telat (${a.lateCount}x)</span><span class="font-bold text-rose-600 tabular-nums shrink-0">-${d(a.latePenalty)}</span></div>
                    <div class="flex justify-between gap-2"><span class="text-slate-600">Potongan Pulang Awal (${a.earlyCount}x)</span><span class="font-bold text-rose-600 tabular-nums shrink-0">-${d(a.earlyPenalty)}</span></div>
                    ${a.absentPenalty>0?`<div class="flex justify-between gap-2"><span class="text-slate-600">Potongan Tidak Hadir (${a.absentDays} hr)</span><span class="font-bold text-rose-600 tabular-nums shrink-0">-${d(a.absentPenalty)}</span></div>`:""}
                    <div class="flex justify-between gap-2"><span class="text-slate-600">Kasbon / Pot. Lain</span><span class="font-bold text-rose-600 tabular-nums shrink-0">-${d(a.extraDeduction)}</span></div>
                    ${a.taxItems.map(p=>`<div class="flex justify-between gap-2"><span class="text-slate-600">${l(p.label)}${p.type==="percent"?` (${p.value}%)`:""}</span><span class="font-bold text-rose-600 tabular-nums shrink-0">-${d(p.computed)}</span></div>`).join("")}
                    <div class="border-t border-slate-300 pt-2 mt-2 flex justify-between items-center text-sm font-black text-emerald-700"><span>TOTAL DITERIMA</span><span class="tabular-nums">${d(a.netPay)}</span></div>
                    ${a.note?`<p class="text-[11px] italic text-slate-600 pt-1 border-t border-dashed border-slate-200">Catatan: ${l(a.note)}</p>`:""}
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Bonus / Insentif (Rp)</label>
                        <input type="number" min="0" id="slip-bonus" value="${x(s.bonus,0)}" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Kasbon / Pot. Lain (Rp)</label>
                        <input type="number" min="0" id="slip-extra-ded" value="${x(s.extraDeduction,0)}" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Uang Makan / Hari (Rp)</label>
                        <input type="number" min="0" id="slip-uang-makan" value="${a.uangMakanHarian}" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Status Pembayaran</label>
                        <select id="slip-pay-status" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold">
                            <option value="belum" ${a.isPaid?"":"selected"}>Belum Dibayar</option>
                            <option value="lunas" ${a.isPaid?"selected":""}>Lunas</option>
                        </select>
                    </div>
                    <div class="col-span-2">
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Gaji Bulanan Tetap (Opsional, 0 = ikut harian/HRD)</label>
                        <input type="number" min="0" id="slip-monthly-fixed" value="${s.monthlyFixed!==void 0?x(s.monthlyFixed,0):a.monthlyFixed}" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    </div>
                </div>

                <div class="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-3 space-y-2">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[10.5px] font-black uppercase tracking-wider text-indigo-800"><i class="fa-solid fa-plus-circle mr-1"></i> Tunjangan Kustom</span>
                        <button type="button" onclick="window.posProFeatures.addSlipAllowanceRow()" class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black cursor-pointer transition">+ Tambah</button>
                    </div>
                    <div id="slip-allowances-list" class="space-y-2">${i}</div>
                </div>

                <div class="rounded-2xl border border-rose-100 bg-rose-50/40 p-3 space-y-2">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[10.5px] font-black uppercase tracking-wider text-rose-800"><i class="fa-solid fa-percent mr-1"></i> Potongan Pajak / Wajib</span>
                        <button type="button" onclick="window.posProFeatures.addSlipTaxRow()" class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black cursor-pointer transition">+ Tambah</button>
                    </div>
                    <p class="text-[10px] text-rose-700/80 leading-snug">Pilih <strong>%</strong> (dihitung dari total pendapatan kotor) atau <strong>Rp</strong> (nominal tetap).</p>
                    <div id="slip-taxes-list" class="space-y-2">${r}</div>
                </div>

                <div>
                    <label class="block text-[10px] font-bold text-slate-500 mb-1">Catatan Slip (Opsional)</label>
                    <input type="text" id="slip-note" value="${l(a.note)}" placeholder="Cth: Transfer BCA / dibayar tunai" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-medium">
                </div>

                <div class="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-3 space-y-2.5">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[10.5px] font-black uppercase tracking-wider text-emerald-900"><i class="fa-solid fa-receipt mr-1"></i> Bukti Sudah Bayar</span>
                        ${a.paymentProof?'<span class="text-[9.5px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-600 text-white">Terlampir</span>':'<span class="text-[9.5px] font-bold text-slate-500">Opsional</span>'}
                    </div>
                    ${a.paymentProof?`
                        <div class="flex items-center gap-3 bg-white border border-emerald-200 rounded-xl p-2">
                            <button type="button" data-staff="${l(a.name)}" onclick="window.posProFeatures.previewSlipPaymentProof(this.dataset.staff)" class="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100 cursor-pointer relative group" title="Klik untuk perbesar bukti">
                                <img src="${l(a.paymentProof.dataUrl)}" alt="Bukti bayar" class="w-full h-full object-cover">
                            </button>
                            <div class="min-w-0 flex-1">
                                <p class="text-[11px] font-black text-slate-800 truncate">${l(a.paymentProof.fileName||"Bukti Transfer")}</p>
                                <p class="text-[10px] text-slate-500 mt-0.5">${a.paymentProof.uploadedAt?new Date(a.paymentProof.uploadedAt).toLocaleString("id-ID",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):""}</p>
                                <div class="flex items-center gap-1.5 mt-1.5">
                                    <button type="button" data-staff="${l(a.name)}" onclick="window.posProFeatures.previewSlipPaymentProof(this.dataset.staff)" class="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold cursor-pointer">Lihat</button>
                                    <label class="px-2 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold cursor-pointer">
                                        Ganti
                                        <input type="file" accept="image/*" class="hidden" data-staff="${l(a.name)}" onchange="window.posProFeatures.uploadSlipPaymentProof(this.dataset.staff, this.files?.[0])">
                                    </label>
                                    <button type="button" data-staff="${l(a.name)}" onclick="window.posProFeatures.deleteSlipPaymentProof(this.dataset.staff)" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold cursor-pointer">Hapus</button>
                                </div>
                            </div>
                        </div>
                    `:`
                        <label class="flex flex-col items-center justify-center gap-1 border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-white/80 rounded-xl py-3 px-3 cursor-pointer transition text-center">
                            <i class="fa-solid fa-cloud-arrow-up text-emerald-600 text-lg"></i>
                            <span class="text-[11px] font-black text-emerald-900">Upload Bukti Transfer / Struk</span>
                            <span class="text-[10px] text-slate-500">JPG / PNG · otomatis dikompres &amp; set status Lunas</span>
                            <input type="file" accept="image/*" class="hidden" data-staff="${l(a.name)}" onchange="window.posProFeatures.uploadSlipPaymentProof(this.dataset.staff, this.files?.[0])">
                        </label>
                    `}
                </div>

                <button type="button" data-staff="${l(a.name)}" onclick="window.posProFeatures.saveStaffPayrollOverride(this.dataset.staff)" class="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black cursor-pointer transition active:scale-95"><i class="fa-solid fa-floppy-disk mr-1.5"></i> Simpan Penyesuaian Slip</button>
            </div>
            <div class="px-4 py-3 border-t border-slate-100 bg-slate-50 grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
                <button type="button" data-staff="${l(a.name)}" onclick="window.posProFeatures.downloadSlipGajiPdf(this.dataset.staff)" title="Unduh dokumen slip gaji format PDF A4" class="py-2.5 px-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black cursor-pointer flex items-center justify-center gap-1.5 transition active:scale-95"><i class="fa-solid fa-download"></i> Unduh PDF</button>
                <button type="button" data-staff="${l(a.name)}" onclick="window.posProFeatures.downloadSlipGajiImage(this.dataset.staff)" title="Unduh gambar slip gaji format struk" class="py-2.5 px-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-black cursor-pointer flex items-center justify-center gap-1.5 transition active:scale-95"><i class="fa-solid fa-download"></i> Unduh Struk</button>
                <button type="button" data-staff="${l(a.name)}" onclick="window.posProFeatures.printSlipGaji(this.dataset.staff)" title="Lihat preview lalu cetak struk thermal" class="py-2.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black cursor-pointer flex items-center justify-center gap-1.5 transition active:scale-95"><i class="fa-solid fa-receipt text-amber-400"></i> Cetak Struk</button>
                <button type="button" data-staff="${l(a.name)}" onclick="window.posProFeatures.shareSlipGaji(this.dataset.staff)" title="Kirim draft &amp; gambar struk ke WhatsApp" class="py-2.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black cursor-pointer flex items-center justify-center gap-1.5 transition active:scale-95"><i class="fa-brands fa-whatsapp"></i> Kirim WA</button>
            </div>
        </div>
    `)}function Ae(t){const e=String(t||"").trim();if(!e){g("Nama karyawan tidak valid.","error");return}const a=[];document.querySelectorAll("#slip-allowances-list [data-allow-row]").forEach(i=>{const r=String(i.querySelector("[data-allow-label]")?.value||"").trim(),p=Math.round(x(i.querySelector("[data-allow-amount]")?.value,0));r&&a.push({label:r,amount:p})});const n=[];document.querySelectorAll("#slip-taxes-list [data-tax-row]").forEach(i=>{const r=String(i.querySelector("[data-tax-label]")?.value||"").trim(),p=i.querySelector("[data-tax-type]")?.value==="nominal"?"nominal":"percent",c=x(i.querySelector("[data-tax-value]")?.value,0),u=p==="percent"?Math.min(100,Math.round(c*100)/100):Math.round(c);r&&n.push({label:r,type:p,value:u})});const s=R();s.staffOverrides||(s.staffOverrides={});const o=G(e,v);s.staffOverrides[o]={...s.staffOverrides[o]||{},bonus:Math.round(x(document.getElementById("slip-bonus")?.value,0)),extraDeduction:Math.round(x(document.getElementById("slip-extra-ded")?.value,0)),uangMakanHarian:Math.round(x(document.getElementById("slip-uang-makan")?.value,0)),monthlyFixed:Math.round(x(document.getElementById("slip-monthly-fixed")?.value,0)),customAllowances:a,customTaxes:n,paymentStatus:document.getElementById("slip-pay-status")?.value==="lunas"?"lunas":"belum",note:String(document.getElementById("slip-note")?.value||"").trim(),updatedAt:Date.now()},J(s),L(),Q(e),g(`Penyesuaian slip gaji ${e} disimpan.`,"success")}function Le(t){const e=window.storeSettings?.store_title||"Mainstay Drink",a=window.storeSettings?.branch_name||window.ACTIVE_BRANCH_ID||"Pusat",n=N(v),s=[`*SLIP GAJI — ${String(e).toUpperCase()}*`,`Cabang: ${a}`,`Nama: ${t.name}${t.roleLabel?` (${t.roleLabel})`:""}`,`Periode: ${n}`,`Status: ${t.isPaid?"LUNAS":"BELUM DIBAYAR"}`,"------------------------",t.isMonthlyMode?`Gaji Pokok Bulanan: ${d(t.baseSalary)}`:`Gaji Harian (${t.hadirDays} hr × ${d(t.dailyWage)}): ${d(t.baseSalary)}`];return t.mealAllowance>0&&s.push(`Uang Makan (${t.hadirDays} hr × ${d(t.uangMakanHarian)}): +${d(t.mealAllowance)}`),s.push(`Lembur (${t.overtimeHours} jam): +${d(t.overtimePay)}`),t.bonus>0&&s.push(`Bonus/Insentif: +${d(t.bonus)}`),t.customAllowances.forEach(o=>s.push(`Tunjangan ${o.label}: +${d(o.amount)}`)),s.push(`Potongan Telat (${t.lateCount}x): -${d(t.latePenalty)}`),t.earlyPenalty>0&&s.push(`Potongan Pulang Awal (${t.earlyCount}x): -${d(t.earlyPenalty)}`),t.absentPenalty>0&&s.push(`Potongan Tidak Hadir (${t.absentDays} hr): -${d(t.absentPenalty)}`),t.extraDeduction>0&&s.push(`Kasbon/Potongan Lain: -${d(t.extraDeduction)}`),t.taxItems.forEach(o=>s.push(`${o.label}${o.type==="percent"?` (${o.value}%)`:""}: -${d(o.computed)}`)),s.push("------------------------"),s.push(`*TOTAL DITERIMA: ${d(t.netPay)}*`),t.note&&s.push(`Catatan: ${t.note}`),s.join(`
`)}function Lt(t){try{const e=document.createElement("textarea");e.value=t,e.style.cssText="position:fixed;left:-9999px;top:0;opacity:0;",document.body.appendChild(e),e.focus(),e.select();const a=document.execCommand("copy");return document.body.removeChild(e),a}catch{return!1}}function Ce(t,e=900,a=.72){return new Promise((n,s)=>{if(!t||!String(t.type||"").startsWith("image/")){s(new Error("Pilih file gambar (JPG/PNG/WebP)."));return}const o=new FileReader;o.onerror=()=>s(new Error("Gagal membaca file gambar.")),o.onload=()=>{const i=new Image;i.onerror=()=>s(new Error("Format gambar tidak didukung.")),i.onload=()=>{let r=i.naturalWidth||i.width,p=i.naturalHeight||i.height;if(r>e||p>e){const f=Math.min(e/r,e/p);r=Math.max(1,Math.round(r*f)),p=Math.max(1,Math.round(p*f))}const c=document.createElement("canvas");c.width=r,c.height=p;const u=c.getContext("2d");u.fillStyle="#ffffff",u.fillRect(0,0,r,p),u.drawImage(i,0,0,r,p),n(c.toDataURL("image/jpeg",a))},i.src=o.result},o.readAsDataURL(t)})}async function Ee(t,e){const a=String(t||"").trim();if(!(!a||!e)){g("Mengompres & menyimpan bukti pembayaran...","info");try{const n=await Ce(e,900,.72),s=R();s.staffOverrides||(s.staffOverrides={});const o=G(a,v);s.staffOverrides[o]={...s.staffOverrides[o]||{},paymentStatus:"lunas",paymentProof:{dataUrl:n,fileName:String(e.name||"bukti_transfer.jpg").slice(0,80),uploadedAt:Date.now()},updatedAt:Date.now()},J(s),L(),Q(a),g(`Bukti bayar ${a} tersimpan & status otomatis Lunas.`,"success")}catch(n){g(n?.message||"Gagal mengunggah bukti pembayaran.","error")}}}function Re(t){const e=String(t||"").trim();if(!e)return;const a=R(),n=G(e,v);a.staffOverrides?.[n]&&(delete a.staffOverrides[n].paymentProof,a.staffOverrides[n].updatedAt=Date.now(),J(a)),L(),Q(e),g(`Bukti pembayaran ${e} dihapus.`,"info")}function Ne(t){const e=String(t||"").trim(),a=_(v,I).find(s=>s.name===e);if(!a?.paymentProof?.dataUrl)return;const n=a.paymentProof.uploadedAt?new Date(a.paymentProof.uploadedAt).toLocaleString("id-ID",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"-";E("modal-slip-proof-preview",`
        <div class="bg-white rounded-3xl w-full max-w-md max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-white truncate">Bukti Pembayaran · ${l(a.name)}</h3>
                    <p class="text-[10.5px] text-slate-300 truncate">${l(a.paymentProof.fileName||"Bukti Transfer")} · ${l(n)}</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-slip-proof-preview')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="p-3 bg-slate-950/90 flex-1 overflow-auto flex items-center justify-center">
                <img src="${l(a.paymentProof.dataUrl)}" alt="Bukti pembayaran" class="max-w-full max-h-[65dvh] object-contain rounded-xl">
            </div>
            <div class="px-4 py-3 border-t border-slate-200 bg-white flex items-center justify-between gap-2 shrink-0">
                <a href="${l(a.paymentProof.dataUrl)}" download="Bukti_Bayar_${l(Y(a.name))}.jpg" class="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black text-center cursor-pointer flex items-center justify-center gap-1.5"><i class="fa-solid fa-download"></i> Unduh Bukti</a>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-slip-proof-preview')" class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">Tutup</button>
            </div>
        </div>
    `)}async function _e(t){const e=String(t||"").trim(),a=_(v,I).find(c=>c.name===e);if(!a){g("Data slip gaji tidak ditemukan.","warning");return}const n=Le(a);g("Menyiapkan draft & gambar struk slip gaji...","info");let s=null,o=null,i="",r=`Struk_${Y(a.name)}.png`;try{const c=await lt(e,"receipt");c?.canvas&&(i=c.canvas.toDataURL("image/png",1),o=await new Promise(u=>c.canvas.toBlob(u,"image/png")),o&&(s=new File([o],r,{type:"image/png"})))}catch{}if(s&&navigator.share)try{if(!navigator.canShare||navigator.canShare({files:[s]})){await navigator.share({title:`Slip Gaji ${a.name} (${N(v)})`,text:n,files:[s]});return}}catch(c){if(c&&c.name==="AbortError")return}if(i)try{const c=document.createElement("a");c.href=i,c.download=r,document.body.appendChild(c),c.click(),c.remove()}catch{}if(o&&navigator.clipboard&&window.ClipboardItem)try{await navigator.clipboard.write([new ClipboardItem({"image/png":o})])}catch{}try{navigator.clipboard&&typeof navigator.clipboard.writeText=="function"?await navigator.clipboard.writeText(n):Lt(n)}catch{Lt(n)}const p=typeof window.formatNomorWAInternasional=="function"?window.formatNomorWAInternasional(a.staffWa||""):String(a.staffWa||"").replace(/\D/g,"");if(typeof window.openWhatsAppDirect=="function")window.openWhatsAppDirect(p,n);else{const u=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||"")?p?`whatsapp://send?phone=${p}&text=${encodeURIComponent(n)}`:`whatsapp://send?text=${encodeURIComponent(n)}`:p?`https://wa.me/${p}?text=${encodeURIComponent(n)}`:`https://wa.me/?text=${encodeURIComponent(n)}`;window.open(u,"_blank")}g("Gambar struk diunduh & draft WA dibuka. Lampirkan gambar struk di chat!","success")}function Fe(t){const e=window.storeSettings?.store_title||"Mainstay Drink",a=window.storeSettings?.branch_name||window.ACTIVE_BRANCH_ID||"Pusat",n=window.storeSettings?.store_address||"",s=N(v),o=new Date().toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"}),i=(c,u,f="#0f172a")=>`
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:7px 0;border-bottom:1px dashed #e2e8f0;font-size:13px;">
            <span style="color:#334155;font-weight:500;">${c}</span>
            <span style="color:${f};font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums;">${u}</span>
        </div>`,r=[i(t.isMonthlyMode?"Gaji Pokok Bulanan":`Gaji Harian (${t.hadirDays} hr × ${d(t.dailyWage)})`,d(t.baseSalary)),t.mealAllowance>0||t.uangMakanHarian>0?i(`Uang Makan (${t.hadirDays} hr × ${d(t.uangMakanHarian)})`,`+${d(t.mealAllowance)}`,"#3730a3"):"",t.overtimePay>0||t.overtimeHours>0?i(`Lembur (${t.overtimeHours} jam)`,`+${d(t.overtimePay)}`,"#3730a3"):"",t.bonus>0?i("Bonus / Insentif",`+${d(t.bonus)}`,"#3730a3"):"",...t.customAllowances.map(c=>i(`Tunjangan: ${l(c.label)}`,`+${d(c.amount)}`,"#3730a3"))].filter(Boolean).join(""),p=[t.latePenalty>0||t.lateCount>0?i(`Potongan Telat (${t.lateCount}×)`,`-${d(t.latePenalty)}`,"#be123c"):"",t.earlyPenalty>0||t.earlyCount>0?i(`Pulang Awal (${t.earlyCount}×)`,`-${d(t.earlyPenalty)}`,"#be123c"):"",t.absentPenalty>0?i(`Tidak Hadir (${t.absentDays} hr)`,`-${d(t.absentPenalty)}`,"#be123c"):"",t.extraDeduction>0?i("Kasbon / Potongan Lain",`-${d(t.extraDeduction)}`,"#be123c"):"",...t.taxItems.map(c=>i(`${l(c.label)}${c.type==="percent"?` (${c.value}%)`:""}`,`-${d(c.computed)}`,"#be123c"))].filter(Boolean).join("")||'<div style="padding:10px 0;font-size:12.5px;color:#94a3b8;font-style:italic;">Tidak ada potongan</div>';return`
    <div style="width:760px;background:#ffffff;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;border:1px solid #cbd5e1;border-radius:20px;overflow:hidden;box-sizing:border-box;">
        <div style="background:#0f172a;color:#ffffff;padding:26px 32px;display:flex;justify-content:space-between;align-items:flex-start;gap:20px;">
            <div>
                <div style="font-size:11px;font-weight:800;letter-spacing:0.14em;color:#5eead4;text-transform:uppercase;margin-bottom:4px;">Slip Gaji Karyawan</div>
                <div style="font-size:24px;font-weight:900;letter-spacing:-0.02em;line-height:1.15;">${l(e)}</div>
                <div style="font-size:12.5px;color:#cbd5e1;margin-top:4px;">Cabang ${l(a)}${n?` · ${l(n)}`:""}</div>
            </div>
            <div style="text-align:right;flex-shrink:0;">
                <div style="display:inline-block;padding:6px 14px;border-radius:999px;font-size:11px;font-weight:900;letter-spacing:0.08em;background:${t.isPaid?"#10b981":"#f59e0b"};color:${t.isPaid?"#ffffff":"#0f172a"};">${t.isPaid?"LUNAS":"BELUM DIBAYAR"}</div>
                <div style="font-size:12.5px;color:#e2e8f0;margin-top:8px;font-weight:600;">Periode: ${l(s)}</div>
            </div>
        </div>

        <div style="padding:24px 32px 28px;">
            <div style="display:flex;justify-content:space-between;gap:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:14px 18px;margin-bottom:22px;">
                <div>
                    <div style="font-size:10px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.08em;">Nama Karyawan</div>
                    <div style="font-size:16px;font-weight:900;color:#0f172a;margin-top:2px;">${l(t.name)}</div>
                    ${t.roleLabel?`<div style="font-size:12px;color:#475569;margin-top:1px;">${l(t.roleLabel)}</div>`:""}
                </div>
                <div style="display:flex;gap:22px;text-align:right;">
                    <div>
                        <div style="font-size:10px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.08em;">Sistem Gaji</div>
                        <div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:3px;">${t.isMonthlyMode?"Bulanan Tetap":"Harian"}</div>
                    </div>
                    <div>
                        <div style="font-size:10px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.08em;">Kehadiran</div>
                        <div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:3px;">${t.hadirDays} hari</div>
                    </div>
                    <div>
                        <div style="font-size:10px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.08em;">Lembur</div>
                        <div style="font-size:13px;font-weight:800;color:#3730a3;margin-top:3px;">${t.overtimeHours} jam</div>
                    </div>
                </div>
            </div>

            <div style="display:flex;gap:24px;margin-bottom:20px;">
                <div style="flex:1;min-width:0;border:1px solid #e2e8f0;border-radius:14px;padding:16px 18px;">
                    <div style="font-size:11px;font-weight:900;color:#0f766e;text-transform:uppercase;letter-spacing:0.08em;padding-bottom:8px;border-bottom:2px solid #0d9488;margin-bottom:4px;">Pendapatan</div>
                    ${r}
                    <div style="display:flex;justify-content:space-between;padding-top:10px;margin-top:4px;font-size:13px;font-weight:900;color:#0f766e;">
                        <span>Total Pendapatan</span>
                        <span style="font-variant-numeric:tabular-nums;">${d(t.grossPay)}</span>
                    </div>
                </div>
                <div style="flex:1;min-width:0;border:1px solid #e2e8f0;border-radius:14px;padding:16px 18px;">
                    <div style="font-size:11px;font-weight:900;color:#be123c;text-transform:uppercase;letter-spacing:0.08em;padding-bottom:8px;border-bottom:2px solid #e11d48;margin-bottom:4px;">Potongan</div>
                    ${p}
                    <div style="display:flex;justify-content:space-between;padding-top:10px;margin-top:4px;font-size:13px;font-weight:900;color:#be123c;">
                        <span>Total Potongan</span>
                        <span style="font-variant-numeric:tabular-nums;">-${d(t.totalDeduction)}</span>
                    </div>
                </div>
            </div>

            <div style="background:#ecfdf5;border:2px solid #10b981;border-radius:16px;padding:18px 22px;display:flex;justify-content:space-between;align-items:center;gap:12px;">
                <div>
                    <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#047857;">Total Gaji Bersih Diterima (Take Home Pay)</div>
                    ${t.note?`<div style="font-size:12px;color:#065f46;margin-top:3px;font-style:italic;">Catatan: ${l(t.note)}</div>`:""}
                </div>
                <div style="font-size:26px;font-weight:900;color:#065f46;white-space:nowrap;font-variant-numeric:tabular-nums;">${d(t.netPay)}</div>
            </div>

            <div style="display:flex;justify-content:space-between;margin-top:36px;padding:0 18px;font-size:12px;color:#334155;text-align:center;">
                <div style="width:200px;">
                    <div style="font-weight:700;margin-bottom:54px;">Diterima Oleh,</div>
                    <div style="border-top:1px solid #334155;padding-top:6px;font-weight:800;color:#0f172a;">${l(t.name)}</div>
                </div>
                <div style="width:200px;">
                    <div style="font-weight:700;margin-bottom:54px;">Disetujui Oleh (Owner / HRD),</div>
                    <div style="border-top:1px solid #334155;padding-top:6px;font-weight:800;color:#0f172a;">${l(e)}</div>
                </div>
            </div>

            <div style="margin-top:24px;padding-top:12px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-size:10.5px;color:#94a3b8;">
                <span>Dokumen ini dicetak otomatis oleh sistem ${l(e)}.</span>
                <span>Dicetak: ${l(o)}</span>
            </div>
        </div>
    </div>`}function rt(t){const e=window.storeSettings?.store_title||"Mainstay Drink",a=window.storeSettings?.branch_name||window.ACTIVE_BRANCH_ID||"Pusat",n=N(v),s=new Date().toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}),o=(i,r,p="")=>`
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin:3px 0;font-size:11.5px;${p}">
            <span style="min-width:0;word-break:break-word;">${i}</span>
            <span style="white-space:nowrap;font-variant-numeric:tabular-nums;">${r}</span>
        </div>`;return`
        <div style="width:320px;max-width:100%;margin:0 auto;background:#ffffff;color:#111827;font-family:'Courier New',Courier,monospace;font-size:11.5px;line-height:1.4;padding:18px 16px;box-sizing:border-box;">
            <div style="text-align:center;border-bottom:1px dashed #111827;padding-bottom:10px;margin-bottom:10px;">
                <div style="font-size:15px;font-weight:900;text-transform:uppercase;letter-spacing:0.05em;">${l(e)}</div>
                <div style="font-size:10.5px;font-weight:700;margin-top:2px;">STRUK SLIP GAJI KARYAWAN</div>
                <div style="font-size:10px;color:#374151;margin-top:2px;">Cabang: ${l(a)}</div>
                <div style="font-size:10px;color:#374151;">Periode: ${l(n)}</div>
            </div>

            <div style="border-bottom:1px dashed #111827;padding-bottom:8px;margin-bottom:8px;">
                ${o("Nama",`<strong>${l(t.name)}</strong>`)}
                ${t.roleLabel?o("Jabatan",l(t.roleLabel)):""}
                ${o("Sistem",t.isMonthlyMode?"Bulanan Tetap":"Harian")}
                ${o("Hadir",`${t.hadirDays} hari`)}
            </div>

            <div style="font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.06em;border-bottom:1px dotted #6b7280;padding-bottom:2px;margin:8px 0 4px;">Pendapatan</div>
            ${o(t.isMonthlyMode?"Gaji Pokok Bulanan":`Gaji (${t.hadirDays} hr x ${d(t.dailyWage)})`,d(t.baseSalary))}
            ${t.mealAllowance>0||t.uangMakanHarian>0?o(`Uang Makan (${t.hadirDays} hr)`,`+${d(t.mealAllowance)}`):""}
            ${o(`Lembur (${t.overtimeHours} jam)`,`+${d(t.overtimePay)}`)}
            ${o("Bonus / Insentif",`+${d(t.bonus)}`)}
            ${t.customAllowances.map(i=>o(l(i.label),`+${d(i.amount)}`)).join("")}
            ${o("Subtotal Pendapatan",d(t.grossPay),"border-top:1px dotted #111827;margin-top:5px;padding-top:4px;font-weight:700;")}

            <div style="font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.06em;border-bottom:1px dotted #6b7280;padding-bottom:2px;margin:10px 0 4px;">Potongan</div>
            ${o(`Pot. Telat (${t.lateCount}x)`,`-${d(t.latePenalty)}`)}
            ${o(`Pulang Awal (${t.earlyCount}x)`,`-${d(t.earlyPenalty)}`)}
            ${t.absentPenalty>0?o(`Tdk Hadir (${t.absentDays} hr)`,`-${d(t.absentPenalty)}`):""}
            ${o("Kasbon / Lain",`-${d(t.extraDeduction)}`)}
            ${t.taxItems.map(i=>o(`${l(i.label)}${i.type==="percent"?` (${i.value}%)`:""}`,`-${d(i.computed)}`)).join("")}
            ${o("Subtotal Potongan",`-${d(t.totalDeduction)}`,"border-top:1px dotted #111827;margin-top:5px;padding-top:4px;font-weight:700;")}

            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px dashed #111827;border-bottom:1px dashed #111827;margin:10px 0 8px;padding:8px 0;font-size:13.5px;font-weight:900;">
                <span>TOTAL DITERIMA</span>
                <span style="white-space:nowrap;font-variant-numeric:tabular-nums;">${d(t.netPay)}</span>
            </div>

            <div style="text-align:center;font-size:10.5px;font-weight:900;letter-spacing:0.08em;margin:6px 0 10px;">
                ${t.isPaid?"[ LUNAS ]":"[ BELUM DIBAYAR ]"}
            </div>

            ${t.note?`<div style="font-size:10px;font-style:italic;border-bottom:1px dashed #111827;padding-bottom:8px;margin-bottom:10px;">Catatan: ${l(t.note)}</div>`:""}

            <div style="display:flex;justify-content:space-between;gap:12px;margin-top:16px;font-size:10px;text-align:center;">
                <div style="flex:1;">
                    <div>Penerima</div>
                    <div style="margin-top:30px;border-top:1px solid #111827;padding-top:3px;font-weight:700;">${l(t.name)}</div>
                </div>
                <div style="flex:1;">
                    <div>Owner / HRD</div>
                    <div style="margin-top:30px;border-top:1px solid #111827;padding-top:3px;font-weight:700;">${l(e)}</div>
                </div>
            </div>

            <div style="text-align:center;font-size:9.5px;color:#4b5563;margin-top:14px;border-top:1px dotted #9ca3af;padding-top:6px;">
                Dicetak: ${l(s)}
            </div>
        </div>
    `}async function lt(t,e="pdf"){const a=String(t||"").trim(),n=_(v,I).find(i=>i.name===a);if(!n)return g("Data slip gaji tidak ditemukan.","warning"),null;if(typeof window.html2canvas!="function")return g("Fitur ekspor gambar sedang dimuat. Silakan coba beberapa saat lagi.","warning"),null;const s=e==="receipt",o=document.createElement("div");o.style.cssText=s?"position:fixed;left:-10000px;top:0;z-index:-1;background:#f1f5f9;padding:20px;":"position:fixed;left:-10000px;top:0;z-index:-1;background:#ffffff;padding:24px;",o.innerHTML=s?`<div style="display:inline-block;background:#ffffff;border:1px solid #e2e8f0;box-shadow:0 4px 12px rgba(15,23,42,0.08);border-radius:4px;overflow:hidden;">${rt(n)}</div>`:Fe(n),document.body.appendChild(o);try{const i=o.firstElementChild;return{canvas:await window.html2canvas(i,{scale:s?3:2.5,backgroundColor:"#ffffff",useCORS:!0,logging:!1}),row:n}}finally{o.remove()}}function Y(t){return`Slip_Gaji_${String(t||"karyawan").replace(/[^a-zA-Z0-9_-]+/g,"_").replace(/^_+|_+$/g,"")||"karyawan"}_${v}`}async function Oe(t){g("Menyiapkan gambar struk slip gaji...","info");try{const e=await lt(t,"receipt");if(!e)return;const a=e.canvas.toDataURL("image/png",1),n=document.createElement("a");n.href=a,n.download=`Struk_${Y(e.row.name)}.png`,document.body.appendChild(n),n.click(),n.remove(),g(`Struk slip gaji ${e.row.name} berhasil diunduh (PNG).`,"success")}catch(e){console.error("[Payroll Receipt PNG]",e),g("Gagal mengunduh gambar struk slip gaji. Silakan coba lagi.","error")}}async function He(t){g("Menyiapkan dokumen PDF slip gaji...","info");try{const e=await lt(t,"pdf");if(!e)return;const{jsPDF:a}=await se(async()=>{const{jsPDF:P}=await import("./vendor-jspdf-COQ2vwAx.js").then($=>$.j);return{jsPDF:P}},__vite__mapDeps([0,1])),n=new a({orientation:"portrait",unit:"mm",format:"a4"}),s=n.internal.pageSize.getWidth(),o=n.internal.pageSize.getHeight(),i=12,r=s-i*2,p=o-i*2,c=e.canvas.toDataURL("image/png",1);let u=r,f=e.canvas.height*u/e.canvas.width;f>p&&(f=p,u=e.canvas.width*f/e.canvas.height);const h=(s-u)/2,m=i;n.addImage(c,"PNG",h,m,u,f,void 0,"FAST"),n.save(`${Y(e.row.name)}.pdf`),g(`Dokumen PDF slip gaji ${e.row.name} berhasil diunduh.`,"success")}catch(e){console.error("[Payroll PDF]",e),g("Gagal membuat file PDF slip gaji. Silakan coba lagi.","error")}}function ze(t){const e=String(t||"").trim(),a=_(v,I).find(n=>n.name===e);if(!a){g("Data slip gaji tidak ditemukan.","warning");return}_t(`<!doctype html><html lang="id"><head><meta charset="utf-8"><style>
        @page { size: 80mm auto; margin: 2mm; }
        * { box-sizing: border-box; }
        body { margin: 0; padding: 0; background: #fff; color: #111827; }
    </style></head><body>${rt(a)}</body></html>`)}function Ke(t){const e=String(t||"").trim(),a=_(v,I).find(s=>s.name===e);if(!a){g("Data slip gaji tidak ditemukan.","warning");return}const n=N(v);E("modal-slip-struk-preview",`
        <div class="bg-white rounded-3xl w-full max-w-md max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-white flex items-center gap-2 truncate"><i class="fa-solid fa-receipt text-amber-400"></i> Preview Struk Slip Gaji</h3>
                    <p class="text-[11px] text-slate-300 font-medium truncate">${l(a.name)} · ${l(n)} · Format Thermal 80mm</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-slip-struk-preview')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="p-4 sm:p-5 overflow-y-auto flex-1 bg-slate-100 flex justify-center items-start">
                <div class="bg-white rounded-md shadow-lg border border-slate-200/90 overflow-hidden w-full max-w-[340px]">
                    <div class="h-1.5 bg-[repeating-linear-gradient(90deg,#e2e8f0_0,#e2e8f0_6px,transparent_6px,transparent_12px)] opacity-70"></div>
                    ${rt(a)}
                    <div class="h-1.5 bg-[repeating-linear-gradient(90deg,#e2e8f0_0,#e2e8f0_6px,transparent_6px,transparent_12px)] opacity-70"></div>
                </div>
            </div>
            <div class="px-4 py-3 border-t border-slate-200 bg-white flex items-center gap-2 shrink-0">
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-slip-struk-preview')" class="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition">Tutup</button>
                <button type="button" data-staff="${l(a.name)}" onclick="window.posProFeatures.downloadSlipGajiImage(this.dataset.staff)" class="flex-1 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 transition active:scale-95"><i class="fa-solid fa-download"></i> Unduh Struk</button>
                <button type="button" data-staff="${l(a.name)}" onclick="window.posProFeatures.executePrintSlipGaji(this.dataset.staff)" class="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 transition active:scale-95"><i class="fa-solid fa-print text-amber-400"></i> Cetak Sekarang</button>
            </div>
        </div>
    `)}let C="profit";function dt(){const t={estMarginPct:45,gofoodFeePct:20,grabfoodFeePct:20,shopeefoodFeePct:20,simBasePrice:15e3},e=O(localStorage.getItem(Nt)||"{}",{}),a=window.storeSettings?.ojol_channel_config||{},n=typeof window.getOjolMarkupConfig=="function"?window.getOjolMarkupConfig():null;return{...t,...a,...e,...n?{gofoodFeePct:Number(n.gofood??t.gofoodFeePct),grabfoodFeePct:Number(n.grabfood??t.grabfoodFeePct),shopeefoodFeePct:Number(n.shopeefood??t.shopeefoodFeePct)}:{}}}function Qt(t){try{localStorage.setItem(Nt,JSON.stringify({estMarginPct:t.estMarginPct,simBasePrice:t.simBasePrice}))}catch{}const e={...typeof window.getOjolMarkupConfig=="function"?window.getOjolMarkupConfig():{lainnya:0,biasa:0},grabfood:Math.max(0,Number(t.grabfoodFeePct??20)),gofood:Math.max(0,Number(t.gofoodFeePct??20)),shopeefood:Math.max(0,Number(t.shopeefoodFeePct??20))};try{localStorage.setItem("mainstay_ojol_markups",JSON.stringify(e))}catch{}try{window.storeSettings&&(window.storeSettings.ojol_markups=e,window.storeSettings.ojol_channel_config={estMarginPct:t.estMarginPct,simBasePrice:t.simBasePrice}),typeof window.syncStoreSettingsPatch=="function"&&window.syncStoreSettingsPatch({ojol_markups:e,ojol_channel_config:{estMarginPct:t.estMarginPct,simBasePrice:t.simBasePrice}}),typeof window.previewOjolMarkupKatalog=="function"&&(window.previewOjolMarkupKatalog("grabfood",e.grabfood),window.previewOjolMarkupKatalog("gofood",e.gofood),window.previewOjolMarkupKatalog("shopeefood",e.shopeefood))}catch{}}function ct(){const t=O(localStorage.getItem(Rt)||"[]",[]);return Array.isArray(t)?t:[]}function Yt(t){try{localStorage.setItem(Rt,JSON.stringify(t.slice(0,100)))}catch{}}function Vt(){const t=window.globalBranches||{},e=[{id:"pusat",name:window.pusatStoreSettings?.banner_location_label||"Pusat Utama"}];return Object.keys(t).forEach(a=>{e.push({id:a,name:t[a]?.name||a})}),e}function H(){const t=Vt(),e=dt(),a=ct(),n=window._branchMetricsCache||{};let s="";if(C==="profit"){const o=t.map(c=>{const u=n[c.id]||{},f=Number(u.todayOmzet||0),h=Number(u.todayOrders||0),m=Number(u.targetOmzet||0),P=Math.round(f*(Number(e.estMarginPct||45)/100)),$=h>0?Math.round(f/h):0,z=m>0?Math.min(100,Math.round(f/m*100)):0;return{...c,omzet:f,orders:h,target:m,estProfit:P,aov:$,pctTarget:z}}).sort((c,u)=>u.omzet-c.omzet),i=Math.max(1,...o.map(c=>c.omzet)),r=o.reduce((c,u)=>c+u.omzet,0),p=o.reduce((c,u)=>c+u.estProfit,0);s=`
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-4">
                <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3">
                    <p class="text-[10px] font-black uppercase text-slate-400">Omzet Hari Ini</p>
                    <p class="text-sm sm:text-base font-black text-slate-900 mt-0.5 tabular-nums">${d(r)}</p>
                </div>
                <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
                    <p class="text-[10px] font-black uppercase text-emerald-700">Est. Laba (${e.estMarginPct}%)</p>
                    <p class="text-sm sm:text-base font-black text-emerald-800 mt-0.5 tabular-nums">${d(p)}</p>
                </div>
                <div class="col-span-2 sm:col-span-1 bg-indigo-50 border border-indigo-200 rounded-2xl p-3 flex items-center justify-between gap-2">
                    <div>
                        <p class="text-[10px] font-black uppercase text-indigo-700">Asumsi Margin</p>
                        <p class="text-xs font-bold text-indigo-900">${e.estMarginPct}% bersih</p>
                    </div>
                    <input type="number" min="5" max="95" value="${e.estMarginPct}" onchange="window.posProFeatures.updateEstMargin(this.value)" class="w-14 bg-white border border-indigo-200 rounded-lg px-2 py-1 text-xs font-black text-center tabular-nums">
                </div>
            </div>
            <div class="space-y-2.5">
                ${o.map((c,u)=>`
                    <div class="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2">
                        <div class="flex items-center justify-between gap-2">
                            <div class="flex items-center gap-2 min-w-0">
                                <span class="w-6 h-6 rounded-lg ${u===0?"bg-amber-100 text-amber-700":"bg-slate-100 text-slate-600"} text-[11px] font-black flex items-center justify-center shrink-0">#${u+1}</span>
                                <span class="text-xs sm:text-sm font-black text-slate-900 truncate">${l(c.name)}</span>
                            </div>
                            <span class="text-xs sm:text-sm font-black text-emerald-700 tabular-nums shrink-0">${d(c.omzet)}</span>
                        </div>
                        <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div class="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500" style="width:${Math.max(c.omzet>0?4:0,Math.round(c.omzet/i*100))}%"></div>
                        </div>
                        <div class="flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-500 font-semibold tabular-nums">
                            <span>${c.orders} transaksi · Rata-rata ${d(c.aov)}</span>
                            <span>Est. Laba: <strong class="text-emerald-700">${d(c.estProfit)}</strong>${c.target>0?` · ${c.pctTarget}% target`:""}</span>
                        </div>
                    </div>
                `).join("")}
            </div>
        `}else if(C==="transfer"){const o=t.map(i=>`<option value="${l(i.id)}">${l(i.name)}</option>`).join("");s=`
            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5 mb-4">
                <p class="text-[11px] font-black text-slate-800 uppercase tracking-wide">Catat Kirim / Transfer Stok</p>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <select id="trf-from" class="bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold">${o}</select>
                    <select id="trf-to" class="bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold">${o}</select>
                    <input type="text" id="trf-item" placeholder="Nama bahan (mis: Susu UHT)" class="col-span-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold">
                </div>
                <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    <input type="number" id="trf-qty" placeholder="Jumlah" min="1" value="1" class="bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    <input type="text" id="trf-unit" placeholder="Satuan (pack/ltr)" value="pcs" class="bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold">
                    <button type="button" onclick="window.posProFeatures.addBranchTransfer()" class="col-span-1 sm:col-span-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2 text-xs font-black cursor-pointer transition active:scale-95">
                        <i class="fa-solid fa-paper-plane mr-1"></i> Catat Transfer
                    </button>
                </div>
            </div>
            <div class="space-y-2">
                ${a.length===0?'<p class="py-8 text-center text-xs font-bold text-slate-400">Belum ada riwayat transfer stok antar cabang.</p>':a.map(i=>{const r=i.status==="Diterima"?"bg-emerald-100 text-emerald-700":i.status==="Dibatalkan"?"bg-rose-100 text-rose-700":"bg-amber-100 text-amber-800";return`
                            <div class="rounded-2xl border border-slate-200 bg-white p-3 flex items-center justify-between gap-2 flex-wrap">
                                <div class="min-w-0">
                                    <p class="text-xs font-black text-slate-900">${l(i.item)} <span class="text-indigo-600 tabular-nums">(${l(i.qty)} ${l(i.unit)})</span></p>
                                    <p class="text-[11px] text-slate-500 font-semibold">${l(i.fromName)} → ${l(i.toName)} · ${l(i.date)}</p>
                                </div>
                                <div class="flex items-center gap-1.5">
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${r}">${l(i.status)}</span>
                                    ${i.status==="Dikirim"?`
                                        <button type="button" onclick="window.posProFeatures.setTransferStatus('${l(i.id)}', 'Diterima')" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-black cursor-pointer">Terima</button>
                                        <button type="button" onclick="window.posProFeatures.setTransferStatus('${l(i.id)}', 'Dibatalkan')" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 text-[10px] font-black cursor-pointer">Batal</button>
                                    `:""}
                                </div>
                            </div>
                        `}).join("")}
            </div>
        `}else{const o=Math.max(1e3,Number(e.simBasePrice||15e3)),i=p=>{const c=Math.min(80,Math.max(0,Number(p||0)))/100,u=Math.ceil(o/(1-c)/500)*500,f=Math.round(u*(1-c));return{rec:u,net:f,diff:f-o}},r=[{id:"gofood",label:"GoFood",fee:e.gofoodFeePct,color:"text-emerald-700"},{id:"grabfood",label:"GrabFood",fee:e.grabfoodFeePct,color:"text-green-700"},{id:"shopeefood",label:"ShopeeFood",fee:e.shopeefoodFeePct,color:"text-orange-600"}];s=`
            <div class="space-y-3">
                <div class="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 flex items-center justify-between gap-3 flex-wrap">
                    <div>
                        <p class="text-xs font-black text-slate-900">Simulator Harga Menu Offline → Ojol</p>
                        <p class="text-[11px] text-slate-500">Hitung harga jual ideal agar uang diterima tetap sama dengan offline.</p>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <span class="text-xs font-bold text-slate-500">Rp</span>
                        <input type="number" id="ojol-sim-base" value="${o}" step="500" class="w-24 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-black tabular-nums">
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    ${r.map(p=>{const c=i(p.fee);return`
                            <div class="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2">
                                <div class="flex items-center justify-between">
                                    <span class="text-xs font-black ${p.color}">${p.label}</span>
                                    <div class="flex items-center gap-1">
                                        <input type="number" id="ojol-fee-${p.id}" min="0" max="70" value="${p.fee}" class="w-12 bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-1 text-xs font-black text-center tabular-nums">
                                        <span class="text-[10px] font-bold text-slate-400">%</span>
                                    </div>
                                </div>
                                <div class="pt-1 border-t border-slate-100 text-[11px] space-y-0.5 tabular-nums">
                                    <p class="text-slate-500">Harga Rekomendasi:</p>
                                    <p class="text-sm font-black text-slate-900">${d(c.rec)}</p>
                                    <p class="text-[10.5px] text-emerald-700 font-bold">Bersih diterima: ${d(c.net)}</p>
                                </div>
                            </div>
                        `}).join("")}
                </div>
                <div class="flex justify-end">
                    <button type="button" onclick="window.posProFeatures.saveOjolMarkup()" class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer transition active:scale-95">
                        <i class="fa-solid fa-floppy-disk mr-1.5 text-amber-400"></i> Simpan &amp; Hitung Ulang
                    </button>
                </div>
            </div>
        `}E("modal-multi-branch-pro",`
        <div class="bg-white rounded-3xl w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-4 flex items-center justify-between gap-3 shrink-0">
                <div>
                    <h3 class="text-sm font-black text-white flex items-center gap-2"><i class="fa-solid fa-scale-balanced text-indigo-400"></i> Profit Multi-Cabang &amp; Transfer Stok</h3>
                    <p class="text-[11px] text-slate-300 font-medium">Pantau performa outlet, mutasi stok &amp; kalkulator harga Ojol</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-multi-branch-pro')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center gap-1.5 overflow-x-auto shrink-0">
                <button type="button" onclick="window.posProFeatures.setMultiBranchTab('profit')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer transition ${C==="profit"?"bg-slate-900 text-white":"bg-white border border-slate-200 text-slate-600"}">Profit Cabang</button>
                <button type="button" onclick="window.posProFeatures.setMultiBranchTab('transfer')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer transition ${C==="transfer"?"bg-slate-900 text-white":"bg-white border border-slate-200 text-slate-600"}">Transfer Stok (${a.length})</button>
                <button type="button" onclick="window.posProFeatures.setMultiBranchTab('ojol')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer transition ${C==="ojol"?"bg-slate-900 text-white":"bg-white border border-slate-200 text-slate-600"}">Markup Ojol</button>
            </div>
            <div class="p-4 overflow-y-auto flex-1">${s}</div>
        </div>
    `)}function Ge(){C="profit",H()}function Ue(t){C=t,H()}function We(t){const e=dt();e.estMarginPct=Math.max(5,Math.min(95,Number(t||45))),Qt(e),H()}function qe(){const t=document.getElementById("trf-from")?.value||"pusat",e=document.getElementById("trf-to")?.value||"pusat",a=String(document.getElementById("trf-item")?.value||"").trim(),n=Math.max(1,Number(document.getElementById("trf-qty")?.value||1)),s=String(document.getElementById("trf-unit")?.value||"pcs").trim();if(!a){g("Masukkan nama bahan/stok yang ditransfer.","warning");return}if(t===e){g("Cabang asal dan tujuan harus berbeda.","warning");return}const o=Vt(),i=o.find(u=>u.id===t)?.name||t,r=o.find(u=>u.id===e)?.name||e,p={id:"trf_"+Date.now(),fromId:t,fromName:i,toId:e,toName:r,item:a,qty:n,unit:s,date:new Date().toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}),status:"Dikirim"},c=ct();c.unshift(p),Yt(c),H(),g(`Transfer ${a} ke ${r} dicatat.`,"success")}function Je(t,e){const a=ct().map(n=>n.id===t?{...n,status:e}:n);Yt(a),H(),g(`Status transfer diperbarui: ${e}.`,"success")}function Qe(){const t=dt();t.simBasePrice=Math.max(1e3,Number(document.getElementById("ojol-sim-base")?.value||15e3)),t.gofoodFeePct=Math.max(0,Math.min(70,Number(document.getElementById("ojol-fee-gofood")?.value||20))),t.grabfoodFeePct=Math.max(0,Math.min(70,Number(document.getElementById("ojol-fee-grabfood")?.value||20))),t.shopeefoodFeePct=Math.max(0,Math.min(70,Number(document.getElementById("ojol-fee-shopeefood")?.value||20))),Qt(t),H(),g("Konfigurasi markup Ojol berhasil disimpan.","success")}const Ze={closeOverlay:Ft,syncHeldBillsBadge:Ot,holdCurrentBill:Ht,recallHeldBill:re,deleteHeldBill:le,openHeldBillsModal:zt,updateSplitUI:A,syncSplitPanel:fe,setSplitMode:ce,changePatunganCount:pe,splitPatunganEvenly:ue,updatePatunganRow:me,openSplitQris:de,getSplitPaymentData:be,openLabelCupModal:ge,setLabelCupSize:he,toggleLabelCupItem:ye,printLabelCup:ve,openPayrollModal:Se,setPayrollTab:je,setPayrollMonth:Me,savePayrollRules:Ie,openSlipGajiModal:Q,addSlipAllowanceRow:Be,addSlipTaxRow:Te,removeSlipCustomRow:De,saveStaffPayrollOverride:Ae,uploadSlipPaymentProof:Ee,deleteSlipPaymentProof:Re,previewSlipPaymentProof:Ne,shareSlipGaji:_e,downloadSlipGajiPdf:He,downloadSlipGajiImage:Oe,executePrintSlipGaji:ze,printSlipGaji:Ke,openMultiBranchModal:Ge,setMultiBranchTab:Ue,updateEstMargin:We,addBranchTransfer:qe,setTransferStatus:Je,saveOjolMarkup:Qe};export{Ze as p};
