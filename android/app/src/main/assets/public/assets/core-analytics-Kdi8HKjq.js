const N=()=>window._mainstayRtdb||{},V=(...t)=>{var c,l;return(l=(c=N()).ref)==null?void 0:l.call(c,...t)},H=(...t)=>{var c,l;return(l=(c=N()).get)==null?void 0:l.call(c,...t)},E=(...t)=>{var c,l;return(l=(c=N()).update)==null?void 0:l.call(c,...t)};window._analyticsFilterRange=window._analyticsFilterRange||"hari-ini";window._analyticsFilterMode=window._analyticsFilterMode||"all";window._cachedAnalyticsDaily=window._cachedAnalyticsDaily||{};window._cachedAnalyticsRecentVisitors=window._cachedAnalyticsRecentVisitors||{};window._analyticsTrackedRoles=window._analyticsTrackedRoles||new Set;window.getLocalAnalyticsDateKey=(t=new Date)=>{const c=t instanceof Date?t:new Date(t),l=c.getFullYear(),u=String(c.getMonth()+1).padStart(2,"0"),n=String(c.getDate()).padStart(2,"0");return`${l}-${u}-${n}`};window.getOrCreateAppVisitorId=()=>{try{let t=localStorage.getItem("mainstay_visitor_id");return t||(t="v_"+Math.random().toString(36).slice(2,10)+"_"+Date.now().toString(36),localStorage.setItem("mainstay_visitor_id",t)),t}catch{return"v_anon_"+Date.now().toString(36)}};window.detectVisitorDeviceDetails=async()=>{var _;const t=String(navigator.userAgent||""),c=Number(navigator.maxTouchPoints||0),l=Math.min(((_=window.screen)==null?void 0:_.width)||window.innerWidth||0,window.innerWidth||9999);let u="",n="",m="";try{if(navigator.userAgentData&&typeof navigator.userAgentData.getHighEntropyValues=="function"){const L=await Promise.race([navigator.userAgentData.getHighEntropyValues(["model","platform","platformVersion"]),new Promise(w=>setTimeout(()=>w(null),600))]);L&&typeof L=="object"&&(u=String(L.model||"").trim(),n=String(L.platform||"").trim(),m=String(L.platformVersion||"").trim())}}catch{}const s=/iPad/i.test(t)||/Macintosh/i.test(t)&&c>1,g=/Android/i.test(t)&&!/Mobile/i.test(t),p=/Tablet|PlayBook|Silk/i.test(t),k=/iPhone|iPod|Android.*Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(t);let h="desktop",x="PC / Laptop";s||g||p?(h="tablet",x="Tablet"):(k||c>1&&l>0&&l<768)&&(h="mobile",x="HP");let v="Lainnya";const b=t.match(/Android\s+([\d.]+)/i),j=t.match(/OS\s+([\d_]+)\s+like Mac OS X/i);s?v=j?`iPadOS ${j[1].replace(/_/g,".")}`:"iPadOS":/iPhone|iPod/i.test(t)?v=j?`iOS ${j[1].replace(/_/g,".")}`:"iOS":b?v=`Android ${b[1]}`:/Windows NT 10\.0/i.test(t)?v=m&&Number(m.split(".")[0])>=13?"Windows 11":"Windows 10/11":/Windows NT/i.test(t)?v="Windows":/CrOS/i.test(t)?v="ChromeOS":/Mac OS X/i.test(t)?v="macOS":/Linux/i.test(t)?v="Linux":n&&(v=n);let P="Browser";/EdgA?|Edge/i.test(t)?P="Edge":/SamsungBrowser/i.test(t)?P="Samsung Internet":/OPR|Opera/i.test(t)?P="Opera":/Firefox|FxiOS/i.test(t)?P="Firefox":/Chrome|CriOS/i.test(t)?P="Chrome":/Safari/i.test(t)?P="Safari":/wv\)|WebView/i.test(t)&&(P="WebView");const a=(u||(()=>{const L=t.match(/Android\s+[\d.]+;\s*(?:[^;]*;\s*)?([^;)]+?)(?:\s+Build\/|;|\))/i);return L?String(L[1]||"").trim():""})()).replace(/^(wv|K)$/i,"").trim(),o=`${a} ${t}`;let r="Lainnya";s||/iPhone|iPod|Macintosh|Mac OS X/i.test(t)?r="Apple":/Samsung|SM-[A-Z0-9]+|GT-[A-Z0-9]+|SCH-/i.test(o)?r="Samsung":/POCO|2312|2210|M2102J20/i.test(o)?r="POCO":/Redmi|\b2[2-5]\d{2}[0-9A-Z]{2,}/i.test(o)?r="Redmi / Xiaomi":/Xiaomi|Mi\s?\d|MIX/i.test(o)?r="Xiaomi":/OPPO|CPH\d{4}|P[A-Z]{2}[A-Z0-9]{2,}/i.test(o)?r="OPPO":/realme|RMX\d{4}/i.test(o)?r="Realme":/vivo|V\d{4}[A-Z]?|iQOO/i.test(o)?r="Vivo":/Infinix|X6\d{2,3}/i.test(o)?r="Infinix":/TECNO| TECNO|KG\d|KL\d|CK\d|LH\d/i.test(o)?r="Tecno":/itel/i.test(o)?r="Itel":/HUAWEI|HARMONY|ELS-|ANA-|VOG-|JNY-/i.test(o)?r="Huawei":/HONOR/i.test(o)?r="Honor":/Pixel/i.test(o)?r="Google Pixel":/OnePlus|IN20|KB20|LE21|CPH2449/i.test(o)?r="OnePlus":/ASUS|ZS\d+|AI\d{4}|Zenfone|ROG/i.test(o)?r="ASUS":/Nokia/i.test(o)?r="Nokia":/Moto|Motorola/i.test(o)?r="Motorola":/Sony|XQ-|SO-/i.test(o)?r="Sony":/Lenovo|TB-/i.test(o)?r="Lenovo":/Windows/i.test(t)?r="PC Windows":/CrOS/i.test(t)&&(r="Chromebook");let y=a;s?y="iPad":/iPhone/i.test(t)?y="iPhone":/iPod/i.test(t)?y="iPod Touch":y?r!=="Lainnya"&&!y.toLowerCase().includes(r.toLowerCase().split(" ")[0])&&(y=`${r.split(" ")[0]} ${y}`):/Macintosh|Mac OS X/i.test(t)?y="MacBook / Mac":/Windows/i.test(t)?y="PC / Laptop Windows":h==="tablet"?y=`Tablet ${r!=="Lainnya"?r:"Android"}`:h==="mobile"?y=`HP ${r!=="Lainnya"?r:"Android"}`:y="Desktop";const d=r.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,40)||"lainnya",O=y.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,48)||"lainnya";return{deviceType:h,deviceCategory:x,deviceBrand:r,brandKey:d,deviceModel:y,modelKey:O,osLabel:v,browserLabel:P,platformLabel:`${y} · ${v}`}};window.detectAppDeviceLabel=()=>{try{const t=navigator.userAgent||"",c=Number(navigator.maxTouchPoints||0);return/iPad/i.test(t)||/Macintosh/i.test(t)&&c>1||/Android/i.test(t)&&!/Mobile/i.test(t)?"tablet":/Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(t)||window.innerWidth>0&&window.innerWidth<768?"mobile":"desktop"}catch{return"desktop"}};window.detectVisitorLocationMeta=async(t=!1)=>{var M;const c="mainstay_visitor_geo_cache_v1";try{if(!t){const a=localStorage.getItem(c);if(a){const o=JSON.parse(a),r=o&&o.locationLabel&&o.locationLabel!=="Tidak terdeteksi"?216e5:18e5;if(o&&o.locationLabel&&Date.now()-Number(o.ts||0)<r)return o}}}catch{}let n=null,m=null,s="",g="",p="",k="ip";const h=async(a,o=3e3)=>{const r=typeof AbortController<"u"?new AbortController:null,y=r?setTimeout(()=>r.abort(),o):null;try{const d=await fetch(a,r?{signal:r.signal}:{});return!d||!d.ok?null:await d.json()}catch{return null}finally{y&&clearTimeout(y)}};let x=t;if(!x&&navigator.permissions&&typeof navigator.permissions.query=="function")try{const a=await navigator.permissions.query({name:"geolocation"});a&&a.state==="granted"&&(x=!0)}catch{}if(x&&navigator.geolocation)try{const a=await new Promise((o,r)=>{navigator.geolocation.getCurrentPosition(o,r,{enableHighAccuracy:!!t,timeout:4500,maximumAge:t?0:6e5})});a&&a.coords&&(n=a.coords.latitude,m=a.coords.longitude,k="gps")}catch{}if(n===null||m===null){const a=await h("https://ipwho.is/",3e3);if(a&&a.success!==!1)n=Number.isFinite(Number(a.latitude))?Number(a.latitude):null,m=Number.isFinite(Number(a.longitude))?Number(a.longitude):null,s=String(a.city||"").trim(),p=String(a.region||"").trim();else{const o=await h("https://get.geojs.io/v1/ip/geo.json",3e3);o&&(n=Number.isFinite(Number(o.latitude))?Number(o.latitude):null,m=Number.isFinite(Number(o.longitude))?Number(o.longitude):null,s=String(o.city||"").trim(),p=String(o.region||"").trim())}}if(n!==null&&m!==null){const a=await h(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(n)}&longitude=${encodeURIComponent(m)}&localityLanguage=id`,3200);if(a&&typeof a=="object"){const r=(Array.isArray((M=a.localityInfo)==null?void 0:M.administrative)?a.localityInfo.administrative:[]).slice().sort((f,D)=>Number((f==null?void 0:f.adminLevel)||99)-Number((D==null?void 0:D.adminLevel)||99)),y=r.find(f=>Number(f==null?void 0:f.adminLevel)===6||Number(f==null?void 0:f.adminLevel)===7||/kec\.|kecamatan/i.test(String((f==null?void 0:f.description)||(f==null?void 0:f.name)||""))),d=r.find(f=>Number(f==null?void 0:f.adminLevel)===5||/kota|kabupaten|regency|city/i.test(String((f==null?void 0:f.description)||""))),O=r.find(f=>Number(f==null?void 0:f.adminLevel)===4),_=String((y==null?void 0:y.name)||a.locality||"").replace(/^Kecamatan\s+/i,"").trim(),L=String((d==null?void 0:d.name)||a.city||s||"").trim(),w=String((O==null?void 0:O.name)||a.principalSubdivision||p||"").trim();_&&(g=_),L&&(s=L),w&&(p=w)}}const v=[];g&&v.push(`Kec. ${g.replace(/^Kec\.?\s*/i,"")}`),s&&s.toLowerCase()!==g.toLowerCase()&&v.push(s);const b=v.join(", ")||p||"Tidak terdeteksi",j=b.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,64)||"tidak_terdeteksi",P={district:g||"",city:s||"",region:p||"",locationLabel:b,locationKey:j,source:k,ts:Date.now()};try{localStorage.setItem(c,JSON.stringify(P))}catch{}return P};window.refreshMyAnalyticsLocation=async()=>{var t,c;try{const l=await window.detectVisitorLocationMeta(!0),u=window.getOrCreateAppVisitorId(),n=window.getLocalAnalyticsDateKey(new Date);if((c=(t=N()).getDb)!=null&&c.call(t)&&typeof E=="function"&&typeof V=="function"){await E(V(N().getDb(),`app_analytics/recent_visitors/${u}`),{district:l.district||"",city:l.city||"",region:l.region||"",locationLabel:l.locationLabel||"Tidak terdeteksi",locationSource:l.source||"gps",lastSeen:Date.now()}).catch(()=>{});const m=V(N().getDb(),`app_analytics/daily/${n}/locations/${l.locationKey}`),s=await H(m).catch(()=>null),g=s&&s.exists()?s.val()||{}:{};await E(m,{label:l.locationLabel,district:l.district||"",city:l.city||"",count:Math.max(1,Number(g.count||0))}).catch(()=>{})}await window.fetchAppAnalyticsData(!0),typeof window.renderPanelAnalitik=="function"&&window.renderPanelAnalitik(!1),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Lokasi terdeteksi: ${l.locationLabel}`,"success")}catch{}};window.trackAppUsageVisit=async(t=null)=>{var c,l,u,n,m,s,g,p;try{const k=String(t||localStorage.getItem("mainstay_session_role")||"customer").toLowerCase(),h=k==="kasir"||k==="owner"?k:"customer",x=window.getLocalAnalyticsDateKey(new Date),v=`${x}__${h}`;let b={};try{b=JSON.parse(sessionStorage.getItem("mainstay_analytics_session_roles")||"{}")||{}}catch{b={}}const j=Date.now(),P=Number(b[v]||0);if(P&&j-P<18e4)return;b[v]=j;try{sessionStorage.setItem("mainstay_analytics_session_roles",JSON.stringify(b))}catch{}const M=window.getOrCreateAppVisitorId(),a=typeof window.detectVisitorDeviceDetails=="function"?await window.detectVisitorDeviceDetails().catch(()=>({deviceType:window.detectAppDeviceLabel(),deviceCategory:"PC / Laptop",deviceBrand:"Lainnya",brandKey:"lainnya",deviceModel:"Browser",modelKey:"browser",osLabel:"-",browserLabel:"Browser",platformLabel:"Browser"})):{deviceType:window.detectAppDeviceLabel(),deviceCategory:"PC / Laptop",deviceBrand:"Lainnya",brandKey:"lainnya",deviceModel:"Browser",modelKey:"browser",osLabel:"-",browserLabel:"Browser",platformLabel:"Browser"},o=a.deviceType==="tablet"?"tablet":a.deviceType==="mobile"?"mobile":"desktop",r=String(new Date().getHours()).padStart(2,"0"),y=localStorage.getItem("mainstay_visitor_last_day")!==x;if(y)try{localStorage.setItem("mainstay_visitor_last_day",x)}catch{}const d=window._cachedAnalyticsDaily[x]||{totalVisits:0,uniqueCount:0,mobileVisits:0,tabletVisits:0,desktopVisits:0,customerViews:0,kasirViews:0,ownerViews:0,hourly:{},locations:{},deviceBrands:{},deviceModels:{}};if(d.totalVisits=Number(d.totalVisits||0)+1,y&&(d.uniqueCount=Number(d.uniqueCount||0)+1),o==="mobile"?d.mobileVisits=Number(d.mobileVisits||0)+1:o==="tablet"?d.tabletVisits=Number(d.tabletVisits||0)+1:d.desktopVisits=Number(d.desktopVisits||0)+1,h==="customer"?d.customerViews=Number(d.customerViews||0)+1:h==="kasir"?d.kasirViews=Number(d.kasirViews||0)+1:d.ownerViews=Number(d.ownerViews||0)+1,d.hourly=d.hourly||{},d.hourly[r]=Number(d.hourly[r]||0)+1,d.deviceBrands=d.deviceBrands||{},d.deviceBrands[a.brandKey]={label:a.deviceBrand,count:Number(((c=d.deviceBrands[a.brandKey])==null?void 0:c.count)||0)+1},d.deviceModels=d.deviceModels||{},d.deviceModels[a.modelKey]={label:a.deviceModel,brand:a.deviceBrand,os:a.osLabel,category:a.deviceCategory,count:Number(((l=d.deviceModels[a.modelKey])==null?void 0:l.count)||0)+1},window._cachedAnalyticsDaily[x]=d,!((n=(u=N()).getDb)!=null&&n.call(u))||typeof H!="function"||typeof E!="function"||typeof V!="function")return;const O=window.detectVisitorLocationMeta(!1).catch(()=>null),_=V(N().getDb(),`app_analytics/daily/${x}`),L=await H(_).catch(()=>null),w=L&&L.exists()?L.val()||{}:{},f=w.hourly&&typeof w.hourly=="object"?w.hourly:{},D=w.visitors&&typeof w.visitors=="object"?w.visitors:{},Q=w.deviceBrands&&typeof w.deviceBrands=="object"?w.deviceBrands:{},ne=w.deviceModels&&typeof w.deviceModels=="object"?w.deviceModels:{},z=!!D[M],I={date:x,totalVisits:Number(w.totalVisits||0)+1,uniqueCount:Number(w.uniqueCount||Object.keys(D).length||0)+(z?0:1),mobileVisits:Number(w.mobileVisits||0)+(o==="mobile"?1:0),tabletVisits:Number(w.tabletVisits||0)+(o==="tablet"?1:0),desktopVisits:Number(w.desktopVisits||0)+(o==="desktop"?1:0),customerViews:Number(w.customerViews||0)+(h==="customer"?1:0),kasirViews:Number(w.kasirViews||0)+(h==="kasir"?1:0),ownerViews:Number(w.ownerViews||0)+(h==="owner"?1:0),lastUpdatedAt:j};I[`hourly/${r}`]=Number(f[r]||0)+1,I[`visitors/${M}`]=j,I[`deviceBrands/${a.brandKey}`]={label:a.deviceBrand,count:Number(((m=Q[a.brandKey])==null?void 0:m.count)||0)+1},I[`deviceModels/${a.modelKey}`]={label:a.deviceModel,brand:a.deviceBrand,os:a.osLabel,category:a.deviceCategory,count:Number(((s=ne[a.modelKey])==null?void 0:s.count)||0)+1},await E(_,I).catch(()=>{});const A=await Promise.race([O,new Promise(B=>setTimeout(()=>B(null),2400))])||{district:"",city:"",region:"",locationLabel:"Tidak terdeteksi",locationKey:"tidak_terdeteksi",source:"none"};if(A.locationLabel&&A.locationLabel!=="Tidak terdeteksi"){const F=(w.locations&&typeof w.locations=="object"?w.locations:{})[A.locationKey]||{};await E(V(N().getDb(),`app_analytics/daily/${x}/locations/${A.locationKey}`),{label:A.locationLabel,district:A.district||"",city:A.city||"",count:Number(F.count||0)+1}).catch(()=>{}),d.locations=d.locations||{},d.locations[A.locationKey]={label:A.locationLabel,district:A.district||"",city:A.city||"",count:Number(((g=d.locations[A.locationKey])==null?void 0:g.count)||F.count||0)+1}}const X={visitorId:M,lastSeen:j,lastDate:x,lastRole:h,device:o,deviceCategory:a.deviceCategory,deviceBrand:a.deviceBrand,deviceModel:a.deviceModel,osLabel:a.osLabel,browserLabel:a.browserLabel,platformLabel:a.platformLabel,district:A.district||"",city:A.city||"",region:A.region||"",locationLabel:A.locationLabel||"Tidak terdeteksi",locationSource:A.source||"none",visitCount:Number(D[M]?((p=window._cachedAnalyticsRecentVisitors[M])==null?void 0:p.visitCount)||1:0)+1};window._cachedAnalyticsRecentVisitors[M]=X,await E(V(N().getDb(),`app_analytics/recent_visitors/${M}`),X).catch(()=>{})}catch(k){console.warn("[Analytics Track]",k)}};window.fetchAppAnalyticsData=async(t=!1)=>{var l,u;if(!(!((u=(l=N()).getDb)!=null&&u.call(l))||typeof H!="function"||typeof V!="function")&&!(window._analyticsFetching&&!t)){window._analyticsFetching=!0;try{const[n,m]=await Promise.all([H(V(N().getDb(),"app_analytics/daily")).catch(()=>null),H(V(N().getDb(),"app_analytics/recent_visitors")).catch(()=>null)]);n&&n.exists()&&(window._cachedAnalyticsDaily=n.val()||{}),m&&m.exists()&&(window._cachedAnalyticsRecentVisitors=m.val()||{})}catch(n){console.warn("[Analytics Fetch]",n)}finally{window._analyticsFetching=!1}}};window.buildAnalyticsRangeDateKeys=t=>{const c=new Date,l=Object.keys(window._cachedAnalyticsDaily||{}).filter(Boolean).sort();if(t==="hari-ini")return[window.getLocalAnalyticsDateKey(c)];if(t==="kemarin"){const u=new Date(c.getFullYear(),c.getMonth(),c.getDate()-1);return[window.getLocalAnalyticsDateKey(u)]}if(t==="7-hari"){const u=[];for(let n=6;n>=0;n--)u.push(window.getLocalAnalyticsDateKey(new Date(c.getFullYear(),c.getMonth(),c.getDate()-n)));return u}if(t==="30-hari"){const u=[];for(let n=29;n>=0;n--)u.push(window.getLocalAnalyticsDateKey(new Date(c.getFullYear(),c.getMonth(),c.getDate()-n)));return u}return l.length>0?l:[window.getLocalAnalyticsDateKey(c)]};window.renderPanelAnalitik=async(t=!0)=>{const c=document.getElementById("owner-inner-panels-container");if(!c)return;t&&window.fetchAppAnalyticsData(!1).then(()=>{(localStorage.getItem("mainstay_active_panel")==="panel-analitik"||localStorage.getItem("mainstay_active_panel")==="panel-ojol")&&window.renderPanelAnalitik(!1)});const l=window._analyticsFilterRange||"hari-ini",u=window._analyticsFilterMode||"all",n=window.buildAnalyticsRangeDateKeys(l),m=window._cachedAnalyticsDaily||{},s=window._cachedAnalyticsRecentVisitors||{};let g=0,p=0,k=0,h=0,x=0,v=0,b=0;const j=new Set,P={},M={},a={},o={},r=[];n.forEach(e=>{const i=m[e]||{},$=Number(i.totalVisits||0),R=Number(i.mobileVisits||0),ie=Number(i.tabletVisits||0),se=Number(i.desktopVisits||0),q=Number(i.customerViews||0),G=Number(i.kasirViews||0),Z=Number(i.ownerViews||0);g+=$,p+=R,k+=ie,h+=se,x+=q,v+=G,b+=Z;const oe=i.visitors&&typeof i.visitors=="object"?Object.keys(i.visitors):[];oe.forEach(C=>j.add(C));const be=oe.length>0?oe.length:Number(i.uniqueCount||0),me=i.hourly&&typeof i.hourly=="object"?i.hourly:{};Object.entries(me).forEach(([C,S])=>{P[C]=(P[C]||0)+Number(S||0)});const ge=i.locations&&typeof i.locations=="object"?i.locations:{};Object.entries(ge).forEach(([C,S])=>{if(!S||typeof S!="object")return;const T=String(S.label||"").trim();!T||T==="Tidak terdeteksi"||(M[C]||(M[C]={label:T,district:S.district||"",city:S.city||"",count:0}),M[C].count+=Number(S.count||0))});const fe=i.deviceBrands&&typeof i.deviceBrands=="object"?i.deviceBrands:{};Object.entries(fe).forEach(([C,S])=>{if(!S||typeof S!="object")return;const T=String(S.label||"").trim();T&&(a[C]||(a[C]={label:T,count:0}),a[C].count+=Number(S.count||0))});const we=i.deviceModels&&typeof i.deviceModels=="object"?i.deviceModels:{};Object.entries(we).forEach(([C,S])=>{if(!S||typeof S!="object")return;const T=String(S.label||"").trim();T&&(o[C]||(o[C]={label:T,brand:S.brand||"",os:S.os||"",category:S.category||"",count:0}),o[C].count+=Number(S.count||0))});let Y=$;u==="customer"?Y=q:u==="kasir"?Y=G:u==="owner"&&(Y=Z),r.push({dateKey:e,label:e.slice(5).split("-").reverse().join("/"),visits:Y,totalVisits:$,unique:be})}),Object.keys(a).length===0&&Object.values(s).forEach(e=>{if(!e)return;const i=String(e.deviceBrand||e.platformLabel||"").trim();if(!i)return;const $=i.toLowerCase().replace(/[^a-z0-9]+/g,"_");a[$]||(a[$]={label:i,count:0}),a[$].count+=1}),Object.keys(o).length===0&&Object.values(s).forEach(e=>{if(!e)return;const i=String(e.deviceModel||e.platformLabel||"").trim();if(!i)return;const $=i.toLowerCase().replace(/[^a-z0-9]+/g,"_");o[$]||(o[$]={label:i,brand:e.deviceBrand||"",os:e.osLabel||"",category:e.deviceCategory||(e.device==="tablet"?"Tablet":e.device==="mobile"?"HP":"PC / Laptop"),count:0}),o[$].count+=1});const y=Object.values(a).filter(e=>e.count>0).sort((e,i)=>i.count-e.count).slice(0,6),d=Math.max(1,y.reduce((e,i)=>e+i.count,0)),O=Object.values(o).filter(e=>e.count>0).sort((e,i)=>i.count-e.count).slice(0,6),_=Math.max(1,O.reduce((e,i)=>e+i.count,0));Object.keys(M).length===0&&Object.values(s).forEach(e=>{if(!e||!e.locationLabel||e.locationLabel==="Tidak terdeteksi")return;const i=String(e.locationLabel).toLowerCase().replace(/[^a-z0-9]+/g,"_");M[i]||(M[i]={label:e.locationLabel,district:e.district||"",city:e.city||"",count:0}),M[i].count+=1});const L=Object.values(M).filter(e=>e.count>0).sort((e,i)=>i.count-e.count).slice(0,8),w=Math.max(1,L.reduce((e,i)=>e+i.count,0)),f=j.size>0?j.size:n.reduce((e,i)=>e+Number((m[i]||{}).uniqueCount||0),0),D=window.getOjolAllOrders(),Q=new Set(n),z=D.filter(e=>{const i=String(e.status||"").toLowerCase();if(i==="batal"||i==="cancelled"||i==="dibatalkan")return!1;let $=Number(e.timestamp||e.originalTimestamp||0);if(!$&&e.createdAt&&($=new Date(e.createdAt).getTime()),!$&&e.tanggal){const R=String(e.tanggal).split(/[-/]/);R.length>=3&&($=new Date(Number(R[2]),Number(R[1])-1,Number(R[0])).getTime())}return $?Q.has(window.getLocalAnalyticsDateKey(new Date($))):!1}).length,I=Math.max(x,f,1),le=g>0?Math.min(100,Math.round(z/I*100)):0,A=Date.now(),X=Object.values(s).filter(e=>e&&A-Number(e.lastSeen||0)<=15*60*1e3).length;let B="-",F=0;Object.entries(P).forEach(([e,i])=>{i>F&&(F=i,B=`${e}:00 - ${e}:59`)});const re=Math.max(1,p+k+h),W=Math.round(p/re*100),U=Math.round(k/re*100),J=Math.max(0,100-W-U),ue=W>=J&&W>=U?`HP ${W}%`:U>=J?`Tablet ${U}%`:`PC ${J}%`,ce=Math.max(1,x+v+b),ee=Math.round(x/ce*100),te=Math.round(v/ce*100),de=Math.max(0,100-ee-te),pe=Math.max(1,...r.map(e=>e.visits)),ae=Object.values(s).filter(e=>e&&e.lastSeen&&(u==="all"||e.lastRole===u)).sort((e,i)=>Number(i.lastSeen||0)-Number(e.lastSeen||0)).slice(0,30),K=e=>String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");c.innerHTML=`
        <div class="fixed inset-0 bg-slate-100 z-[300] flex flex-col fade-in pb-safe overflow-hidden">
            <!-- Header Panel Analitik Aplikasi -->
            <header class="bg-gradient-to-r from-slate-950 via-slate-900 to-violet-950 text-white shrink-0 z-10 shadow-md border-b border-white/10">
                <div class="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0 flex-1">
                        <button onclick="closePanel()" aria-label="Kembali" class="w-9 h-9 bg-white/10 hover:bg-white/20 text-white active:scale-95 rounded-xl flex items-center justify-center transition shrink-0 cursor-pointer border border-white/10">
                            <i class="fa-solid fa-arrow-left text-sm"></i>
                        </button>
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2 flex-wrap">
                                <h2 class="text-sm sm:text-base font-black text-white leading-snug truncate">Analitik Penggunaan Aplikasi</h2>
                                <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-500/20 text-sky-200 border border-sky-400/30 shrink-0">
                                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> ${X} Aktif (15 mnt)
                                </span>
                            </div>
                            <p class="text-[11px] text-slate-300 mt-0.5 leading-snug truncate">Pantau pengunjung unik, frekuensi buka aplikasi, perangkat &amp; konversi order</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <button type="button" onclick="window.fetchAppAnalyticsData(true).then(() => window.renderPanelAnalitik(false))" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-200 text-xs font-black transition inline-flex items-center gap-1.5 border border-white/15 active:scale-95 cursor-pointer whitespace-nowrap" title="Refresh Data Analitik">
                            <i class="fa-solid fa-rotate text-[11px]"></i>
                            <span class="hidden sm:inline">Refresh</span>
                        </button>
                        <button type="button" onclick="window.exportAppAnalyticsCSV()" class="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition inline-flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer whitespace-nowrap" title="Unduh CSV Analitik">
                            <i class="fa-solid fa-file-csv text-[11px]"></i>
                            <span class="hidden sm:inline">Export CSV</span>
                        </button>
                    </div>
                </div>
            </header>

            <!-- Kontrol Filter Waktu & Mode -->
            <div class="bg-white border-b border-slate-200 shrink-0 z-10 shadow-xs">
                <div class="max-w-6xl mx-auto px-4 sm:px-6 py-3 space-y-2.5">
                    <div class="flex items-center justify-between flex-wrap gap-2">
                        <div class="flex items-center gap-1.5 flex-wrap">
                            <button onclick="window.setAnalyticsRange('hari-ini')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${l==="hari-ini"?"bg-sky-600 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">Hari Ini</button>
                            <button onclick="window.setAnalyticsRange('kemarin')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${l==="kemarin"?"bg-sky-600 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">Kemarin</button>
                            <button onclick="window.setAnalyticsRange('7-hari')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${l==="7-hari"?"bg-sky-600 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">7 Hari</button>
                            <button onclick="window.setAnalyticsRange('30-hari')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${l==="30-hari"?"bg-sky-600 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">30 Hari</button>
                            <button onclick="window.setAnalyticsRange('semua')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${l==="semua"?"bg-sky-600 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">Semua</button>
                        </div>
                        <span class="text-[11px] font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl shrink-0">
                            Jam Ramai: <strong class="text-slate-900">${B}</strong>
                        </span>
                    </div>

                    <div class="flex items-center gap-2 overflow-x-auto hide-scrollbar pt-0.5">
                        <button onclick="window.filterAnalyticsMode('all')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${u==="all"?"bg-slate-900 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">
                            Semua Mode (${g})
                        </button>
                        <button onclick="window.filterAnalyticsMode('customer')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${u==="customer"?"bg-purple-600 text-white shadow-xs":"bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100"}">
                            Self-Order Pelanggan (${x})
                        </button>
                        <button onclick="window.filterAnalyticsMode('kasir')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${u==="kasir"?"bg-blue-600 text-white shadow-xs":"bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100"}">
                            Kasir / POS (${v})
                        </button>
                        <button onclick="window.filterAnalyticsMode('owner')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${u==="owner"?"bg-amber-600 text-white shadow-xs":"bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"}">
                            Master Owner (${b})
                        </button>
                    </div>
                </div>
            </div>

            <!-- Isi Panel Scrollable -->
            <div class="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-5 hide-scrollbar">
                <div class="max-w-6xl mx-auto space-y-5">
                <!-- 4 KPI Utama -->
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 tabular-nums">
                    <div class="p-4 sm:p-5 bg-white rounded-2xl border border-sky-200/80 shadow-xs bg-gradient-to-br from-sky-50/60 to-white min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <span class="text-[10px] font-black uppercase tracking-wider text-sky-800 leading-tight">Pengunjung Unik</span>
                            <span class="w-8 h-8 shrink-0 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center text-xs"><i class="fa-solid fa-users"></i></span>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-black text-slate-900 leading-tight">${f.toLocaleString("id-ID")}</h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">Perangkat berbeda yang membuka web</p>
                    </div>

                    <div class="p-4 sm:p-5 bg-white rounded-2xl border border-indigo-200/80 shadow-xs bg-gradient-to-br from-indigo-50/60 to-white min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <span class="text-[10px] font-black uppercase tracking-wider text-indigo-800 leading-tight">Total Kunjungan</span>
                            <span class="w-8 h-8 shrink-0 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs"><i class="fa-solid fa-arrow-pointer"></i></span>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-black text-indigo-700 leading-tight">${g.toLocaleString("id-ID")}</h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">Total sesi buka aplikasi</p>
                    </div>

                    <div class="p-4 sm:p-5 bg-white rounded-2xl border border-emerald-200/80 shadow-xs bg-gradient-to-br from-emerald-50/60 to-white min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <span class="text-[10px] font-black uppercase tracking-wider text-emerald-800 leading-tight">Konversi Order</span>
                            <span class="w-8 h-8 shrink-0 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs"><i class="fa-solid fa-bag-shopping"></i></span>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-black text-emerald-700 leading-tight">${le}% <span class="text-xs font-bold text-slate-500 whitespace-nowrap">(${z} order)</span></h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">Rasio transaksi dibanding kunjungan</p>
                    </div>

                    <div class="p-4 sm:p-5 bg-white rounded-2xl border border-amber-200/80 shadow-xs bg-gradient-to-br from-amber-50/60 to-white min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <span class="text-[10px] font-black uppercase tracking-wider text-amber-800 leading-tight">Perangkat Dominan</span>
                            <span class="w-8 h-8 shrink-0 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-xs"><i class="fa-solid fa-mobile-screen-button"></i></span>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-black text-slate-900 leading-tight">${ue}</h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">HP: ${p} &middot; Tablet: ${k} &middot; PC: ${h}</p>
                    </div>
                </div>

                <!-- Grafik Tren Harian + Distribusi Mode & Perangkat -->
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div class="lg:col-span-2 bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
                        <div class="flex items-center justify-between gap-2">
                            <div>
                                <h4 class="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                    <i class="fa-solid fa-chart-column text-sky-600"></i> Tren Kunjungan Harian
                                </h4>
                                <p class="text-[11px] text-slate-500 mt-0.5">Grafik jumlah buka aplikasi (${n.length} hari terpilih)</p>
                            </div>
                        </div>
                        <div class="overflow-x-auto pb-1">
                            <div class="flex items-end gap-2 min-h-[155px] pt-6 px-1" style="min-width: ${Math.max(280,r.slice(-14).length*36)}px;">
                                ${r.slice(-14).map(e=>{const i=Math.max(6,Math.round(e.visits/pe*110));return`
                                        <div class="flex-1 flex flex-col items-center gap-1 min-w-[28px]">
                                            <span class="text-[9px] font-black text-slate-700 tabular-nums">${e.visits}</span>
                                            <div class="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-sky-600 to-cyan-400 transition-all" style="height: ${i}px;" title="${e.dateKey}: ${e.visits} kunjungan, ${e.unique} pengunjung unik"></div>
                                            <span class="text-[9px] font-bold text-slate-400 tabular-nums whitespace-nowrap">${e.label}</span>
                                        </div>
                                    `}).join("")}
                            </div>
                        </div>
                    </div>

                    <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3.5">
                        <h4 class="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                            <i class="fa-solid fa-layer-group text-purple-600"></i> Penggunaan Per Mode
                        </h4>
                        <div class="space-y-3 text-xs">
                            <div class="space-y-1">
                                <div class="flex justify-between font-bold text-slate-700">
                                    <span>Self-Order Pelanggan</span>
                                    <span class="tabular-nums">${x} (${ee}%)</span>
                                </div>
                                <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-purple-600 rounded-full" style="width:${ee}%"></div></div>
                            </div>
                            <div class="space-y-1">
                                <div class="flex justify-between font-bold text-slate-700">
                                    <span>Kasir / POS</span>
                                    <span class="tabular-nums">${v} (${te}%)</span>
                                </div>
                                <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-blue-600 rounded-full" style="width:${te}%"></div></div>
                            </div>
                            <div class="space-y-1">
                                <div class="flex justify-between font-bold text-slate-700">
                                    <span>Master Owner</span>
                                    <span class="tabular-nums">${b} (${de}%)</span>
                                </div>
                                <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-amber-500 rounded-full" style="width:${de}%"></div></div>
                            </div>
                        </div>
                        <div class="pt-3 border-t border-slate-100 space-y-1.5 text-[11px]">
                            <div class="flex justify-between font-bold text-slate-600">
                                <span>HP / Mobile</span>
                                <span class="font-black text-slate-900 tabular-nums">${W}% (${p})</span>
                            </div>
                            <div class="flex justify-between font-bold text-slate-600">
                                <span>Tablet / iPad</span>
                                <span class="font-black text-slate-900 tabular-nums">${U}% (${k})</span>
                            </div>
                            <div class="flex justify-between font-bold text-slate-600">
                                <span>PC / Laptop</span>
                                <span class="font-black text-slate-900 tabular-nums">${J}% (${h})</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Rincian Perangkat Pengunjung (Merk, Tipe / Model & OS) -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
                        <div>
                            <h4 class="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <i class="fa-solid fa-mobile-screen-button text-indigo-600"></i> Merk Perangkat Pengunjung
                            </h4>
                            <p class="text-[10px] text-slate-500">Distribusi brand (Apple, Samsung, Xiaomi, OPPO, Vivo, PC, dll.)</p>
                        </div>
                        ${y.length===0?'<p class="text-xs text-slate-400 font-medium py-3 text-center">Belum ada data merk perangkat tercatat.</p>':`
                            <div class="space-y-2.5 tabular-nums">
                                ${y.map(e=>{const i=Math.max(4,Math.round(e.count/d*100));return`
                                        <div class="space-y-1">
                                            <div class="flex items-center justify-between text-xs">
                                                <span class="font-bold text-slate-900 truncate">${K(e.label)}</span>
                                                <span class="font-black text-indigo-700 whitespace-nowrap">${e.count}x (${i}%)</span>
                                            </div>
                                            <div class="h-1.5 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-indigo-600 rounded-full" style="width:${i}%"></div></div>
                                        </div>
                                    `}).join("")}
                            </div>
                        `}
                    </div>

                    <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
                        <div>
                            <h4 class="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <i class="fa-solid fa-microchip text-sky-600"></i> Tipe / Model &amp; OS
                            </h4>
                            <p class="text-[10px] text-slate-500">Chrome/Android mengirim seri model; Safari/iOS menyembunyikan seri detail iPhone demi privasi browser.</p>
                        </div>
                        ${O.length===0?'<p class="text-xs text-slate-400 font-medium py-3 text-center">Belum ada data model perangkat tercatat.</p>':`
                            <div class="space-y-2.5 tabular-nums">
                                ${O.map(e=>{const i=Math.max(4,Math.round(e.count/_*100)),$=[e.category,e.os].filter(Boolean).join(" · ");return`
                                        <div class="space-y-1">
                                            <div class="flex items-center justify-between gap-2 text-xs">
                                                <span class="font-bold text-slate-900 truncate">${K(e.label)} ${$?`<span class="font-medium text-slate-400">&middot; ${K($)}</span>`:""}</span>
                                                <span class="font-black text-sky-700 whitespace-nowrap shrink-0">${e.count}x (${i}%)</span>
                                            </div>
                                            <div class="h-1.5 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-sky-600 rounded-full" style="width:${i}%"></div></div>
                                        </div>
                                    `}).join("")}
                            </div>
                        `}
                    </div>
                </div>

                <!-- Sebaran Lokasi Pengunjung (Kecamatan & Kota) -->
                <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
                    <div class="flex items-center justify-between gap-2 flex-wrap">
                        <div>
                            <h4 class="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <i class="fa-solid fa-location-dot text-rose-500"></i> Sebaran Lokasi Pengunjung (Kecamatan &amp; Kota)
                            </h4>
                            <p class="text-[10px] text-slate-500">Deteksi wilayah asal pengunjung berdasarkan kecamatan &amp; kota/kabupaten</p>
                        </div>
                        <button type="button" onclick="window.refreshMyAnalyticsLocation && window.refreshMyAnalyticsLocation()" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-black flex items-center gap-1.5 transition active:scale-95 cursor-pointer">
                            <i class="fa-solid fa-location-crosshairs"></i> Deteksi Lokasi Saya
                        </button>
                    </div>
                    ${L.length===0?`
                        <p class="text-xs text-slate-400 font-medium py-3 text-center">Belum ada data lokasi kecamatan/kota tercatat pada rentang waktu ini.</p>
                    `:`
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 tabular-nums">
                            ${L.map(e=>{const i=Math.max(4,Math.round(e.count/w*100));return`
                                    <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                                        <div class="flex items-center justify-between gap-2 text-xs">
                                            <span class="font-black text-slate-900 truncate">${K(e.label)}</span>
                                            <span class="font-black text-rose-700 whitespace-nowrap shrink-0">${e.count}x (${i}%)</span>
                                        </div>
                                        <div class="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                                            <div class="h-full bg-rose-500 rounded-full" style="width:${i}%"></div>
                                        </div>
                                    </div>
                                `}).join("")}
                        </div>
                    `}
                </div>

                <!-- Tabel Pengunjung & Aktivitas Terbaru -->
                <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div class="p-3.5 sm:p-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2">
                        <div class="flex items-center gap-2">
                            <h4 class="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <i class="fa-solid fa-clock-rotate-left text-sky-600"></i> Aktivitas Pengunjung Terbaru
                            </h4>
                            <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 tabular-nums">${ae.length} Perangkat</span>
                        </div>
                    </div>
                    <div class="overflow-x-auto hide-scrollbar">
                        <table class="w-full min-w-[700px] text-left text-xs tabular-nums">
                            <thead class="bg-slate-100/80 text-[10px] font-black text-slate-500 uppercase tracking-wider border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-3.5 text-center">No</th>
                                    <th class="py-3 px-3.5">ID Pengunjung</th>
                                    <th class="py-3 px-3.5">Lokasi (Kecamatan / Kota)</th>
                                    <th class="py-3 px-3.5">Jenis, Merk &amp; Tipe Perangkat</th>
                                    <th class="py-3 px-3.5">Mode Terakhir</th>
                                    <th class="py-3 px-3.5 text-center">Total Kunjungan</th>
                                    <th class="py-3 px-3.5 text-right">Terakhir Aktif</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100">
                                ${ae.length===0?`
                                    <tr>
                                        <td colspan="7" class="py-8 text-center text-slate-400">
                                            <i class="fa-solid fa-users-viewfinder text-3xl mb-2 text-slate-300"></i>
                                            <p class="font-bold text-xs">Belum ada log pengunjung tercatat pada filter ini.</p>
                                        </td>
                                    </tr>
                                `:ae.map((e,i)=>{const $=e.lastRole==="kasir"?'<span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-black">Kasir POS</span>':e.lastRole==="owner"?'<span class="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-black">Owner</span>':'<span class="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-black">Pelanggan</span>',R=A-Number(e.lastSeen||0)<=15*60*1e3,ie=e.lastSeen?new Date(e.lastSeen).toLocaleString("id-ID",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}):"-",se=e.locationLabel||[e.district?`Kec. ${e.district}`:"",e.city||""].filter(Boolean).join(", ")||"Belum terdeteksi",q=e.deviceCategory||(e.device==="tablet"?"Tablet":e.device==="mobile"?"HP":"PC / Laptop"),G=e.deviceModel||e.platformLabel||q,Z=[q,e.deviceBrand,e.osLabel,e.browserLabel].filter(Boolean).join(" · ");return`
                                        <tr class="hover:bg-slate-50 transition">
                                            <td class="py-3 px-3.5 text-center font-bold text-slate-400">${i+1}</td>
                                            <td class="py-3 px-3.5 font-mono text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                                                <span class="w-2 h-2 rounded-full ${R?"bg-emerald-500":"bg-slate-300"}"></span>
                                                <span>${K(String(e.visitorId||"").slice(0,14))}</span>
                                            </td>
                                            <td class="py-3 px-3.5 font-bold text-slate-800">
                                                <span class="inline-flex items-center gap-1.5">
                                                    <i class="fa-solid fa-location-dot text-rose-500 text-[10px]"></i>
                                                    <span>${K(se)}</span>
                                                </span>
                                            </td>
                                            <td class="py-3 px-3.5">
                                                <p class="font-bold text-slate-900 leading-tight">${K(G)}</p>
                                                <p class="text-[10px] text-slate-500 font-medium mt-0.5">${K(Z)}</p>
                                            </td>
                                            <td class="py-3 px-3.5">${$}</td>
                                            <td class="py-3 px-3.5 text-center font-black text-slate-900">${Number(e.visitCount||1)}x</td>
                                            <td class="py-3 px-3.5 text-right text-slate-500 font-bold">${ie}</td>
                                        </tr>
                                    `}).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
                </div>
            </div>
        </div>
    `};window.renderPanelOjol=window.renderPanelAnalitik;window.setAnalyticsRange=t=>{window._analyticsFilterRange=t||"hari-ini",window.renderPanelAnalitik(!1)};window.filterAnalyticsMode=t=>{window._analyticsFilterMode=t||"all",window.renderPanelAnalitik(!1)};window.exportAppAnalyticsCSV=()=>{const t=window._analyticsFilterRange||"hari-ini",c=window.buildAnalyticsRangeDateKeys(t),l=window._cachedAnalyticsDaily||{};let u=`Tanggal,Total Kunjungan,Pengunjung Unik,Self-Order Pelanggan,Kasir POS,Master Owner,HP/Mobile,Tablet,PC/Desktop,Merk Perangkat,Tipe/Model,Sebaran Lokasi (Kecamatan & Kota)
`;c.forEach(g=>{const p=l[g]||{},k=p.visitors&&typeof p.visitors=="object"?Object.keys(p.visitors).length:Number(p.uniqueCount||0),h=p.deviceBrands&&typeof p.deviceBrands=="object"?Object.values(p.deviceBrands).map(b=>`${(b==null?void 0:b.label)||"-"} (${(b==null?void 0:b.count)||0})`).join("; "):"-",x=p.deviceModels&&typeof p.deviceModels=="object"?Object.values(p.deviceModels).map(b=>`${(b==null?void 0:b.label)||"-"} (${(b==null?void 0:b.count)||0})`).join("; "):"-",v=p.locations&&typeof p.locations=="object"?Object.values(p.locations).map(b=>`${(b==null?void 0:b.label)||"-"} (${(b==null?void 0:b.count)||0})`).join("; "):"-";u+=`"${g}",${Number(p.totalVisits||0)},${k},${Number(p.customerViews||0)},${Number(p.kasirViews||0)},${Number(p.ownerViews||0)},${Number(p.mobileVisits||0)},${Number(p.tabletVisits||0)},${Number(p.desktopVisits||0)},"${String(h).replace(/"/g,'""')}","${String(x).replace(/"/g,'""')}","${String(v).replace(/"/g,'""')}"
`});const n=new Blob([u],{type:"text/csv;charset=utf-8;"}),m=URL.createObjectURL(n),s=document.createElement("a");s.href=m,s.download=`Analitik_Aplikasi_Mainstay_${new Date().toISOString().slice(0,10)}.csv`,document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(m)};window.onChangeOjolCommMode=t=>{var n;const c=((n=document.getElementById(`comm-mode-${t}`))==null?void 0:n.value)||"persen",l=document.getElementById(`comm-pct-wrap-${t}`),u=document.getElementById(`comm-nom-wrap-${t}`);l&&l.classList.toggle("hidden",c==="nominal"),u&&u.classList.toggle("hidden",c==="persen"),window.updateOjolCommPreview(t)};window.updateOjolCommPreview=t=>{var m,s,g;const c=((m=document.getElementById(`comm-mode-${t}`))==null?void 0:m.value)||"persen",l=Number(((s=document.getElementById(`comm-pct-${t}`))==null?void 0:s.value)||0),u=Number(((g=document.getElementById(`comm-nom-${t}`))==null?void 0:g.value)||0),n=document.getElementById(`label-comm-${t}`);n&&(n.innerText=window.formatOjolCommissionLabel({mode:c,percent:l,nominal:u}))};window.bukaModalKomisiOjol=()=>{var m;(m=document.getElementById("modal-ojol-komisi"))==null||m.remove();const t=window.getOjolCommissions(),c=typeof window.getCustomOrderSources=="function"?window.getCustomOrderSources():[],n=`
        <div id="modal-ojol-komisi" class="fixed inset-0 bg-black/60 backdrop-blur-xs z-[400] flex items-center justify-center p-3 sm:p-4 fade-in">
            <div class="bg-white rounded-3xl max-w-lg w-full max-h-[88dvh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden">
                <div class="flex items-center justify-between border-b border-slate-100 p-4 sm:p-5 shrink-0">
                    <div class="flex items-center gap-2.5">
                        <div class="w-9 h-9 shrink-0 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center text-sm">
                            <i class="fa-solid fa-sliders"></i>
                        </div>
                        <div>
                            <h4 class="font-black text-sm text-slate-900 leading-tight">Pengaturan Komisi Platform</h4>
                            <p class="text-[10px] text-slate-500">Pilih skema Persen (%), Nominal (Rp), atau Gabungan (% + Rp, mis. 20% + Rp 1.000)</p>
                        </div>
                    </div>
                    <button onclick="document.getElementById('modal-ojol-komisi').remove()" class="w-8 h-8 shrink-0 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-xs cursor-pointer">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <div class="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5 hide-scrollbar">
                    ${[{key:"grabfood",name:"GrabFood",icon:"fa-motorcycle",textCls:"text-emerald-700",iconCls:"text-emerald-600"},{key:"gofood",name:"GoFood",icon:"fa-bag-shopping",textCls:"text-rose-700",iconCls:"text-rose-600"},{key:"shopeefood",name:"ShopeeFood",icon:"fa-bowl-food",textCls:"text-orange-700",iconCls:"text-orange-600"},...c.filter(s=>s&&s.id).map(s=>({key:String(s.id),name:`${String(s.name||s.id)} (${String(s.code||"KST").toUpperCase()})`,icon:s.isOjol?"fa-motorcycle":"fa-tag",textCls:"text-slate-700",iconCls:"text-slate-600"})),{key:"biasa",name:"Kasir & Self-Order",icon:"fa-cash-register",textCls:"text-blue-700",iconCls:"text-blue-600"}].map(s=>{const g=window.normalizeOjolCommissionRule(t[s.key],s.key==="grabfood"||s.key==="gofood"||s.key==="shopeefood"?20:0),p=window.formatOjolCommissionLabel(g);return`
            <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div class="flex items-center justify-between gap-2">
                    <span class="font-black text-slate-800 text-xs flex items-center gap-1.5">
                        <i class="fa-solid ${s.icon} ${s.iconCls}"></i>
                        <span>${s.name.replace(/[<>&"']/g,k=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;","'":"&#39;"})[k])}</span>
                    </span>
                    <span id="label-comm-${s.key}" class="${s.textCls} font-black text-[11px] bg-white px-2 py-0.5 rounded-lg border border-slate-200 tabular-nums">${p}</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                        <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Kategori Komisi</label>
                        <select id="comm-mode-${s.key}" onchange="window.onChangeOjolCommMode('${s.key}')" class="w-full px-2.5 py-2 rounded-xl bg-white border border-slate-200 text-[11px] font-black text-slate-800 outline-none focus:border-orange-500">
                            <option value="persen" ${g.mode==="persen"?"selected":""}>Persen (%)</option>
                            <option value="nominal" ${g.mode==="nominal"?"selected":""}>Nominal (Rp)</option>
                            <option value="keduanya" ${g.mode==="keduanya"?"selected":""}>Keduanya (% + Rp)</option>
                        </select>
                    </div>
                    <div id="comm-pct-wrap-${s.key}" class="${g.mode==="nominal"?"hidden":""}">
                        <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Persentase (%)</label>
                        <div class="relative">
                            <input type="number" id="comm-pct-${s.key}" min="0" max="60" step="0.5" value="${g.percent}" oninput="window.updateOjolCommPreview('${s.key}')" class="w-full pl-2.5 pr-7 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black text-slate-800 outline-none focus:border-orange-500 tabular-nums">
                            <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">%</span>
                        </div>
                    </div>
                    <div id="comm-nom-wrap-${s.key}" class="${g.mode==="persen"?"hidden":""}">
                        <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Nominal / Order</label>
                        <div class="relative">
                            <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">Rp</span>
                            <input type="number" id="comm-nom-${s.key}" min="0" step="100" value="${g.nominal}" oninput="window.updateOjolCommPreview('${s.key}')" class="w-full pl-8 pr-2.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black text-slate-800 outline-none focus:border-orange-500 tabular-nums">
                        </div>
                    </div>
                </div>
            </div>
        `}).join("")}
                </div>

                <div class="p-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2 shrink-0">
                    <button onclick="document.getElementById('modal-ojol-komisi').remove()" class="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-200 transition cursor-pointer">Batal</button>
                    <button onclick="window.simpanKomisiOjolDariModal()" class="px-4 py-2 rounded-xl text-xs font-black bg-orange-500 hover:bg-orange-600 text-white shadow-xs transition cursor-pointer">Simpan &amp; Terapkan</button>
                </div>
            </div>
        </div>
    `;document.body.insertAdjacentHTML("beforeend",n)};window.simpanKomisiOjolDariModal=()=>{var u;const t=(n,m)=>{var k,h,x;const s=((k=document.getElementById(`comm-mode-${n}`))==null?void 0:k.value)||"persen",g=Math.max(0,Number(((h=document.getElementById(`comm-pct-${n}`))==null?void 0:h.value)??m)||0),p=Math.max(0,Math.round(Number(((x=document.getElementById(`comm-nom-${n}`))==null?void 0:x.value)||0)||0));return window.normalizeOjolCommissionRule({mode:s,percent:g,nominal:p},m)},c=typeof window.getCustomOrderSources=="function"?window.getCustomOrderSources():[],l={grabfood:t("grabfood",20),gofood:t("gofood",20),shopeefood:t("shopeefood",20),biasa:t("biasa",0)};c.forEach(n=>{n&&n.id&&(l[String(n.id)]=t(String(n.id),0))}),localStorage.setItem("mainstay_ojol_commissions",JSON.stringify(l)),(u=document.getElementById("modal-ojol-komisi"))==null||u.remove(),localStorage.getItem("mainstay_active_panel")==="panel-menu"&&typeof window.renderPanelMenu=="function"&&window.renderPanelMenu(),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Pengaturan skema komisi platform berhasil diperbarui.","success")};
