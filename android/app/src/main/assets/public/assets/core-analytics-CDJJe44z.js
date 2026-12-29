const C=()=>window._mainstayRtdb||{},_=(...t)=>{var r,l;return(l=(r=C()).ref)==null?void 0:l.call(r,...t)},E=(...t)=>{var r,l;return(l=(r=C()).get)==null?void 0:l.call(r,...t)},I=(...t)=>{var r,l;return(l=(r=C()).update)==null?void 0:l.call(r,...t)};window._analyticsFilterRange=window._analyticsFilterRange||"hari-ini";window._analyticsFilterMode=window._analyticsFilterMode||"all";window._cachedAnalyticsDaily=window._cachedAnalyticsDaily||{};window._cachedAnalyticsRecentVisitors=window._cachedAnalyticsRecentVisitors||{};window._analyticsTrackedRoles=window._analyticsTrackedRoles||new Set;window.getLocalAnalyticsDateKey=(t=new Date)=>{const r=t instanceof Date?t:new Date(t),l=r.getFullYear(),d=String(r.getMonth()+1).padStart(2,"0"),o=String(r.getDate()).padStart(2,"0");return`${l}-${d}-${o}`};window.getOrCreateAppVisitorId=()=>{try{let t=localStorage.getItem("mainstay_visitor_id");return t||(t="v_"+Math.random().toString(36).slice(2,10)+"_"+Date.now().toString(36),localStorage.setItem("mainstay_visitor_id",t)),t}catch{return"v_anon_"+Date.now().toString(36)}};window.detectVisitorDeviceDetails=async()=>{var O;const t=String(navigator.userAgent||""),r=Number(navigator.maxTouchPoints||0),l=Math.min(((O=window.screen)==null?void 0:O.width)||window.innerWidth||0,window.innerWidth||9999);let d="",o="",g="";try{if(navigator.userAgentData&&typeof navigator.userAgentData.getHighEntropyValues=="function"){const M=await Promise.race([navigator.userAgentData.getHighEntropyValues(["model","platform","platformVersion"]),new Promise(n=>setTimeout(()=>n(null),600))]);M&&typeof M=="object"&&(d=String(M.model||"").trim(),o=String(M.platform||"").trim(),g=String(M.platformVersion||"").trim())}}catch{}const a=/iPad/i.test(t)||/Macintosh/i.test(t)&&r>1,w=/Android/i.test(t)&&!/Mobile/i.test(t),m=/Tablet|PlayBook|Silk/i.test(t),k=/iPhone|iPod|Android.*Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(t);let h="desktop",y="PC / Laptop";a||w||m?(h="tablet",y="Tablet"):(k||r>1&&l>0&&l<768)&&(h="mobile",y="HP");let v="Lainnya";const f=t.match(/Android\s+([\d.]+)/i),P=t.match(/OS\s+([\d_]+)\s+like Mac OS X/i);a?v=P?`iPadOS ${P[1].replace(/_/g,".")}`:"iPadOS":/iPhone|iPod/i.test(t)?v=P?`iOS ${P[1].replace(/_/g,".")}`:"iOS":f?v=`Android ${f[1]}`:/Windows NT 10\.0/i.test(t)?v=g&&Number(g.split(".")[0])>=13?"Windows 11":"Windows 10/11":/Windows NT/i.test(t)?v="Windows":/CrOS/i.test(t)?v="ChromeOS":/Mac OS X/i.test(t)?v="macOS":/Linux/i.test(t)?v="Linux":o&&(v=o);let L="Browser";/EdgA?|Edge/i.test(t)?L="Edge":/SamsungBrowser/i.test(t)?L="Samsung Internet":/OPR|Opera/i.test(t)?L="Opera":/Firefox|FxiOS/i.test(t)?L="Firefox":/Chrome|CriOS/i.test(t)?L="Chrome":/Safari/i.test(t)?L="Safari":/wv\)|WebView/i.test(t)&&(L="WebView");const s=(d||(()=>{const M=t.match(/Android\s+[\d.]+;\s*(?:[^;]*;\s*)?([^;)]+?)(?:\s+Build\/|;|\))/i);return M?String(M[1]||"").trim():""})()).replace(/^(wv|K)$/i,"").trim(),p=`${s} ${t}`;let u="Lainnya";a||/iPhone|iPod|Macintosh|Mac OS X/i.test(t)?u="Apple":/Samsung|SM-[A-Z0-9]+|GT-[A-Z0-9]+|SCH-/i.test(p)?u="Samsung":/POCO|2312|2210|M2102J20/i.test(p)?u="POCO":/Redmi|\b2[2-5]\d{2}[0-9A-Z]{2,}/i.test(p)?u="Redmi / Xiaomi":/Xiaomi|Mi\s?\d|MIX/i.test(p)?u="Xiaomi":/OPPO|CPH\d{4}|P[A-Z]{2}[A-Z0-9]{2,}/i.test(p)?u="OPPO":/realme|RMX\d{4}/i.test(p)?u="Realme":/vivo|V\d{4}[A-Z]?|iQOO/i.test(p)?u="Vivo":/Infinix|X6\d{2,3}/i.test(p)?u="Infinix":/TECNO| TECNO|KG\d|KL\d|CK\d|LH\d/i.test(p)?u="Tecno":/itel/i.test(p)?u="Itel":/HUAWEI|HARMONY|ELS-|ANA-|VOG-|JNY-/i.test(p)?u="Huawei":/HONOR/i.test(p)?u="Honor":/Pixel/i.test(p)?u="Google Pixel":/OnePlus|IN20|KB20|LE21|CPH2449/i.test(p)?u="OnePlus":/ASUS|ZS\d+|AI\d{4}|Zenfone|ROG/i.test(p)?u="ASUS":/Nokia/i.test(p)?u="Nokia":/Moto|Motorola/i.test(p)?u="Motorola":/Sony|XQ-|SO-/i.test(p)?u="Sony":/Lenovo|TB-/i.test(p)?u="Lenovo":/Windows/i.test(t)?u="PC Windows":/CrOS/i.test(t)&&(u="Chromebook");let x=s;a?x="iPad":/iPhone/i.test(t)?x="iPhone":/iPod/i.test(t)?x="iPod Touch":x?u!=="Lainnya"&&!x.toLowerCase().includes(u.toLowerCase().split(" ")[0])&&(x=`${u.split(" ")[0]} ${x}`):/Macintosh|Mac OS X/i.test(t)?x="MacBook / Mac":/Windows/i.test(t)?x="PC / Laptop Windows":h==="tablet"?x=`Tablet ${u!=="Lainnya"?u:"Android"}`:h==="mobile"?x=`HP ${u!=="Lainnya"?u:"Android"}`:x="Desktop";const b=u.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,40)||"lainnya",N=x.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,48)||"lainnya";return{deviceType:h,deviceCategory:y,deviceBrand:u,brandKey:b,deviceModel:x,modelKey:N,osLabel:v,browserLabel:L,platformLabel:`${x} · ${v}`}};window.detectAppDeviceLabel=()=>{try{const t=navigator.userAgent||"",r=Number(navigator.maxTouchPoints||0);return/iPad/i.test(t)||/Macintosh/i.test(t)&&r>1||/Android/i.test(t)&&!/Mobile/i.test(t)?"tablet":/Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(t)||window.innerWidth>0&&window.innerWidth<768?"mobile":"desktop"}catch{return"desktop"}};window.detectVisitorLocationMeta=async(t=!1)=>{var L;const r="mainstay_visitor_geo_cache_v1";try{if(!t){const c=localStorage.getItem(r);if(c){const s=JSON.parse(c);if(s&&s.locationLabel&&Date.now()-Number(s.ts||0)<216e5)return s}}}catch{}let d=null,o=null,g="",a="",w="",m="ip";const k=async(c,s=3e3)=>{const p=typeof AbortController<"u"?new AbortController:null,u=p?setTimeout(()=>p.abort(),s):null;try{const x=await fetch(c,p?{signal:p.signal}:{});return!x||!x.ok?null:await x.json()}catch{return null}finally{u&&clearTimeout(u)}};let h=t;if(!h&&navigator.permissions&&typeof navigator.permissions.query=="function")try{const c=await navigator.permissions.query({name:"geolocation"});c&&c.state==="granted"&&(h=!0)}catch{}if(h&&navigator.geolocation)try{const c=await new Promise((s,p)=>{navigator.geolocation.getCurrentPosition(s,p,{enableHighAccuracy:!!t,timeout:4500,maximumAge:t?0:6e5})});c&&c.coords&&(d=c.coords.latitude,o=c.coords.longitude,m="gps")}catch{}if(d===null||o===null){const c=await k("https://ipwho.is/",3e3);if(c&&c.success!==!1)d=Number.isFinite(Number(c.latitude))?Number(c.latitude):null,o=Number.isFinite(Number(c.longitude))?Number(c.longitude):null,g=String(c.city||"").trim(),w=String(c.region||"").trim();else{const s=await k("https://get.geojs.io/v1/ip/geo.json",3e3);s&&(d=Number.isFinite(Number(s.latitude))?Number(s.latitude):null,o=Number.isFinite(Number(s.longitude))?Number(s.longitude):null,g=String(s.city||"").trim(),w=String(s.region||"").trim())}}if(d!==null&&o!==null){const c=await k(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(d)}&longitude=${encodeURIComponent(o)}&localityLanguage=id`,3200);if(c&&typeof c=="object"){const p=(Array.isArray((L=c.localityInfo)==null?void 0:L.administrative)?c.localityInfo.administrative:[]).slice().sort((n,D)=>Number((n==null?void 0:n.adminLevel)||99)-Number((D==null?void 0:D.adminLevel)||99)),u=p.find(n=>Number(n==null?void 0:n.adminLevel)===6||Number(n==null?void 0:n.adminLevel)===7||/kec\.|kecamatan/i.test(String((n==null?void 0:n.description)||(n==null?void 0:n.name)||""))),x=p.find(n=>Number(n==null?void 0:n.adminLevel)===5||/kota|kabupaten|regency|city/i.test(String((n==null?void 0:n.description)||""))),b=p.find(n=>Number(n==null?void 0:n.adminLevel)===4),N=String((u==null?void 0:u.name)||c.locality||"").replace(/^Kecamatan\s+/i,"").trim(),O=String((x==null?void 0:x.name)||c.city||g||"").trim(),M=String((b==null?void 0:b.name)||c.principalSubdivision||w||"").trim();N&&(a=N),O&&(g=O),M&&(w=M)}}const y=[];a&&y.push(`Kec. ${a.replace(/^Kec\.?\s*/i,"")}`),g&&g.toLowerCase()!==a.toLowerCase()&&y.push(g);const v=y.join(", ")||w||"Tidak terdeteksi",f=v.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,64)||"tidak_terdeteksi",P={district:a||"",city:g||"",region:w||"",locationLabel:v,locationKey:f,source:m,ts:Date.now()};try{v!=="Tidak terdeteksi"&&localStorage.setItem(r,JSON.stringify(P))}catch{}return P};window.refreshMyAnalyticsLocation=async()=>{var t,r;try{const l=await window.detectVisitorLocationMeta(!0),d=window.getOrCreateAppVisitorId(),o=window.getLocalAnalyticsDateKey(new Date);if((r=(t=C()).getDb)!=null&&r.call(t)&&typeof I=="function"&&typeof _=="function"){await I(_(C().getDb(),`app_analytics/recent_visitors/${d}`),{district:l.district||"",city:l.city||"",region:l.region||"",locationLabel:l.locationLabel||"Tidak terdeteksi",locationSource:l.source||"gps",lastSeen:Date.now()}).catch(()=>{});const g=_(C().getDb(),`app_analytics/daily/${o}/locations/${l.locationKey}`),a=await E(g).catch(()=>null),w=a&&a.exists()?a.val()||{}:{};await I(g,{label:l.locationLabel,district:l.district||"",city:l.city||"",count:Math.max(1,Number(w.count||0))}).catch(()=>{})}await window.fetchAppAnalyticsData(!0),typeof window.renderPanelAnalitik=="function"&&window.renderPanelAnalitik(!1),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Lokasi terdeteksi: ${l.locationLabel}`,"success")}catch{}};window.trackAppUsageVisit=async(t=null)=>{var r,l,d,o,g,a,w,m;try{const k=String(t||localStorage.getItem("mainstay_session_role")||"customer").toLowerCase(),h=k==="kasir"||k==="owner"?k:"customer",y=window.getLocalAnalyticsDateKey(new Date),v=`${y}__${h}`;let f={};try{f=JSON.parse(sessionStorage.getItem("mainstay_analytics_session_roles")||"{}")||{}}catch{f={}}const P=Date.now(),L=Number(f[v]||0);if(L&&P-L<18e4)return;f[v]=P;try{sessionStorage.setItem("mainstay_analytics_session_roles",JSON.stringify(f))}catch{}const c=window.getOrCreateAppVisitorId(),s=typeof window.detectVisitorDeviceDetails=="function"?await window.detectVisitorDeviceDetails().catch(()=>({deviceType:window.detectAppDeviceLabel(),deviceCategory:"PC / Laptop",deviceBrand:"Lainnya",brandKey:"lainnya",deviceModel:"Browser",modelKey:"browser",osLabel:"-",browserLabel:"Browser",platformLabel:"Browser"})):{deviceType:window.detectAppDeviceLabel(),deviceCategory:"PC / Laptop",deviceBrand:"Lainnya",brandKey:"lainnya",deviceModel:"Browser",modelKey:"browser",osLabel:"-",browserLabel:"Browser",platformLabel:"Browser"},p=s.deviceType==="tablet"?"tablet":s.deviceType==="mobile"?"mobile":"desktop",u=String(new Date().getHours()).padStart(2,"0"),x=localStorage.getItem("mainstay_visitor_last_day")!==y;if(x)try{localStorage.setItem("mainstay_visitor_last_day",y)}catch{}const b=window._cachedAnalyticsDaily[y]||{totalVisits:0,uniqueCount:0,mobileVisits:0,tabletVisits:0,desktopVisits:0,customerViews:0,kasirViews:0,ownerViews:0,hourly:{},locations:{},deviceBrands:{},deviceModels:{}};if(b.totalVisits=Number(b.totalVisits||0)+1,x&&(b.uniqueCount=Number(b.uniqueCount||0)+1),p==="mobile"?b.mobileVisits=Number(b.mobileVisits||0)+1:p==="tablet"?b.tabletVisits=Number(b.tabletVisits||0)+1:b.desktopVisits=Number(b.desktopVisits||0)+1,h==="customer"?b.customerViews=Number(b.customerViews||0)+1:h==="kasir"?b.kasirViews=Number(b.kasirViews||0)+1:b.ownerViews=Number(b.ownerViews||0)+1,b.hourly=b.hourly||{},b.hourly[u]=Number(b.hourly[u]||0)+1,b.deviceBrands=b.deviceBrands||{},b.deviceBrands[s.brandKey]={label:s.deviceBrand,count:Number(((r=b.deviceBrands[s.brandKey])==null?void 0:r.count)||0)+1},b.deviceModels=b.deviceModels||{},b.deviceModels[s.modelKey]={label:s.deviceModel,brand:s.deviceBrand,os:s.osLabel,category:s.deviceCategory,count:Number(((l=b.deviceModels[s.modelKey])==null?void 0:l.count)||0)+1},window._cachedAnalyticsDaily[y]=b,!((o=(d=C()).getDb)!=null&&o.call(d))||typeof E!="function"||typeof I!="function"||typeof _!="function")return;const N=window.detectVisitorLocationMeta(!1).catch(()=>null),O=_(C().getDb(),`app_analytics/daily/${y}`),M=await E(O).catch(()=>null),n=M&&M.exists()?M.val()||{}:{},D=n.hourly&&typeof n.hourly=="object"?n.hourly:{},H=n.visitors&&typeof n.visitors=="object"?n.visitors:{},Q=n.deviceBrands&&typeof n.deviceBrands=="object"?n.deviceBrands:{},ne=n.deviceModels&&typeof n.deviceModels=="object"?n.deviceModels:{},z=!!H[c],R={date:y,totalVisits:Number(n.totalVisits||0)+1,uniqueCount:Number(n.uniqueCount||Object.keys(H).length||0)+(z?0:1),mobileVisits:Number(n.mobileVisits||0)+(p==="mobile"?1:0),tabletVisits:Number(n.tabletVisits||0)+(p==="tablet"?1:0),desktopVisits:Number(n.desktopVisits||0)+(p==="desktop"?1:0),customerViews:Number(n.customerViews||0)+(h==="customer"?1:0),kasirViews:Number(n.kasirViews||0)+(h==="kasir"?1:0),ownerViews:Number(n.ownerViews||0)+(h==="owner"?1:0),lastUpdatedAt:P};R[`hourly/${u}`]=Number(D[u]||0)+1,R[`visitors/${c}`]=P,R[`deviceBrands/${s.brandKey}`]={label:s.deviceBrand,count:Number(((g=Q[s.brandKey])==null?void 0:g.count)||0)+1},R[`deviceModels/${s.modelKey}`]={label:s.deviceModel,brand:s.deviceBrand,os:s.osLabel,category:s.deviceCategory,count:Number(((a=ne[s.modelKey])==null?void 0:a.count)||0)+1},await I(O,R).catch(()=>{});const A=await Promise.race([N,new Promise(B=>setTimeout(()=>B(null),2400))])||{district:"",city:"",region:"",locationLabel:"Tidak terdeteksi",locationKey:"tidak_terdeteksi",source:"none"};if(A.locationLabel&&A.locationLabel!=="Tidak terdeteksi"){const F=(n.locations&&typeof n.locations=="object"?n.locations:{})[A.locationKey]||{};await I(_(C().getDb(),`app_analytics/daily/${y}/locations/${A.locationKey}`),{label:A.locationLabel,district:A.district||"",city:A.city||"",count:Number(F.count||0)+1}).catch(()=>{}),b.locations=b.locations||{},b.locations[A.locationKey]={label:A.locationLabel,district:A.district||"",city:A.city||"",count:Number(((w=b.locations[A.locationKey])==null?void 0:w.count)||F.count||0)+1}}const X={visitorId:c,lastSeen:P,lastDate:y,lastRole:h,device:p,deviceCategory:s.deviceCategory,deviceBrand:s.deviceBrand,deviceModel:s.deviceModel,osLabel:s.osLabel,browserLabel:s.browserLabel,platformLabel:s.platformLabel,district:A.district||"",city:A.city||"",region:A.region||"",locationLabel:A.locationLabel||"Tidak terdeteksi",locationSource:A.source||"none",visitCount:Number(H[c]?((m=window._cachedAnalyticsRecentVisitors[c])==null?void 0:m.visitCount)||1:0)+1};window._cachedAnalyticsRecentVisitors[c]=X,await I(_(C().getDb(),`app_analytics/recent_visitors/${c}`),X).catch(()=>{})}catch(k){console.warn("[Analytics Track]",k)}};window.fetchAppAnalyticsData=async(t=!1)=>{var l,d;if(!(!((d=(l=C()).getDb)!=null&&d.call(l))||typeof E!="function"||typeof _!="function")&&!(window._analyticsFetching&&!t)){window._analyticsFetching=!0;try{const[o,g]=await Promise.all([E(_(C().getDb(),"app_analytics/daily")).catch(()=>null),E(_(C().getDb(),"app_analytics/recent_visitors")).catch(()=>null)]);o&&o.exists()&&(window._cachedAnalyticsDaily=o.val()||{}),g&&g.exists()&&(window._cachedAnalyticsRecentVisitors=g.val()||{})}catch(o){console.warn("[Analytics Fetch]",o)}finally{window._analyticsFetching=!1}}};window.buildAnalyticsRangeDateKeys=t=>{const r=new Date,l=Object.keys(window._cachedAnalyticsDaily||{}).filter(Boolean).sort();if(t==="hari-ini")return[window.getLocalAnalyticsDateKey(r)];if(t==="kemarin"){const d=new Date(r.getFullYear(),r.getMonth(),r.getDate()-1);return[window.getLocalAnalyticsDateKey(d)]}if(t==="7-hari"){const d=[];for(let o=6;o>=0;o--)d.push(window.getLocalAnalyticsDateKey(new Date(r.getFullYear(),r.getMonth(),r.getDate()-o)));return d}if(t==="30-hari"){const d=[];for(let o=29;o>=0;o--)d.push(window.getLocalAnalyticsDateKey(new Date(r.getFullYear(),r.getMonth(),r.getDate()-o)));return d}return l.length>0?l:[window.getLocalAnalyticsDateKey(r)]};window.renderPanelAnalitik=async(t=!0)=>{const r=document.getElementById("owner-inner-panels-container");if(!r)return;t&&window.fetchAppAnalyticsData(!1).then(()=>{(localStorage.getItem("mainstay_active_panel")==="panel-analitik"||localStorage.getItem("mainstay_active_panel")==="panel-ojol")&&window.renderPanelAnalitik(!1)});const l=window._analyticsFilterRange||"hari-ini",d=window._analyticsFilterMode||"all",o=window.buildAnalyticsRangeDateKeys(l),g=window._cachedAnalyticsDaily||{},a=window._cachedAnalyticsRecentVisitors||{};let w=0,m=0,k=0,h=0,y=0,v=0,f=0;const P=new Set,L={},c={},s={},p={},u=[];o.forEach(e=>{const i=g[e]||{},$=Number(i.totalVisits||0),T=Number(i.mobileVisits||0),ae=Number(i.tabletVisits||0),se=Number(i.desktopVisits||0),q=Number(i.customerViews||0),G=Number(i.kasirViews||0),Z=Number(i.ownerViews||0);w+=$,m+=T,k+=ae,h+=se,y+=q,v+=G,f+=Z;const oe=i.visitors&&typeof i.visitors=="object"?Object.keys(i.visitors):[];oe.forEach(j=>P.add(j));const be=oe.length>0?oe.length:Number(i.uniqueCount||0),me=i.hourly&&typeof i.hourly=="object"?i.hourly:{};Object.entries(me).forEach(([j,S])=>{L[j]=(L[j]||0)+Number(S||0)});const ge=i.locations&&typeof i.locations=="object"?i.locations:{};Object.entries(ge).forEach(([j,S])=>{if(!S||typeof S!="object")return;const V=String(S.label||"").trim();!V||V==="Tidak terdeteksi"||(c[j]||(c[j]={label:V,district:S.district||"",city:S.city||"",count:0}),c[j].count+=Number(S.count||0))});const fe=i.deviceBrands&&typeof i.deviceBrands=="object"?i.deviceBrands:{};Object.entries(fe).forEach(([j,S])=>{if(!S||typeof S!="object")return;const V=String(S.label||"").trim();V&&(s[j]||(s[j]={label:V,count:0}),s[j].count+=Number(S.count||0))});const we=i.deviceModels&&typeof i.deviceModels=="object"?i.deviceModels:{};Object.entries(we).forEach(([j,S])=>{if(!S||typeof S!="object")return;const V=String(S.label||"").trim();V&&(p[j]||(p[j]={label:V,brand:S.brand||"",os:S.os||"",category:S.category||"",count:0}),p[j].count+=Number(S.count||0))});let Y=$;d==="customer"?Y=q:d==="kasir"?Y=G:d==="owner"&&(Y=Z),u.push({dateKey:e,label:e.slice(5).split("-").reverse().join("/"),visits:Y,totalVisits:$,unique:be})}),Object.keys(s).length===0&&Object.values(a).forEach(e=>{if(!e)return;const i=String(e.deviceBrand||e.platformLabel||"").trim();if(!i)return;const $=i.toLowerCase().replace(/[^a-z0-9]+/g,"_");s[$]||(s[$]={label:i,count:0}),s[$].count+=1}),Object.keys(p).length===0&&Object.values(a).forEach(e=>{if(!e)return;const i=String(e.deviceModel||e.platformLabel||"").trim();if(!i)return;const $=i.toLowerCase().replace(/[^a-z0-9]+/g,"_");p[$]||(p[$]={label:i,brand:e.deviceBrand||"",os:e.osLabel||"",category:e.deviceCategory||(e.device==="tablet"?"Tablet":e.device==="mobile"?"HP":"PC / Laptop"),count:0}),p[$].count+=1});const x=Object.values(s).filter(e=>e.count>0).sort((e,i)=>i.count-e.count).slice(0,6),b=Math.max(1,x.reduce((e,i)=>e+i.count,0)),N=Object.values(p).filter(e=>e.count>0).sort((e,i)=>i.count-e.count).slice(0,6),O=Math.max(1,N.reduce((e,i)=>e+i.count,0));Object.keys(c).length===0&&Object.values(a).forEach(e=>{if(!e||!e.locationLabel||e.locationLabel==="Tidak terdeteksi")return;const i=String(e.locationLabel).toLowerCase().replace(/[^a-z0-9]+/g,"_");c[i]||(c[i]={label:e.locationLabel,district:e.district||"",city:e.city||"",count:0}),c[i].count+=1});const M=Object.values(c).filter(e=>e.count>0).sort((e,i)=>i.count-e.count).slice(0,8),n=Math.max(1,M.reduce((e,i)=>e+i.count,0)),D=P.size>0?P.size:o.reduce((e,i)=>e+Number((g[i]||{}).uniqueCount||0),0),H=window.getOjolAllOrders(),Q=new Set(o),z=H.filter(e=>{const i=String(e.status||"").toLowerCase();if(i==="batal"||i==="cancelled"||i==="dibatalkan")return!1;let $=Number(e.timestamp||e.originalTimestamp||0);if(!$&&e.createdAt&&($=new Date(e.createdAt).getTime()),!$&&e.tanggal){const T=String(e.tanggal).split(/[-/]/);T.length>=3&&($=new Date(Number(T[2]),Number(T[1])-1,Number(T[0])).getTime())}return $?Q.has(window.getLocalAnalyticsDateKey(new Date($))):!1}).length,R=Math.max(y,D,1),le=w>0?Math.min(100,Math.round(z/R*100)):0,A=Date.now(),X=Object.values(a).filter(e=>e&&A-Number(e.lastSeen||0)<=15*60*1e3).length;let B="-",F=0;Object.entries(L).forEach(([e,i])=>{i>F&&(F=i,B=`${e}:00 - ${e}:59`)});const re=Math.max(1,m+k+h),W=Math.round(m/re*100),U=Math.round(k/re*100),J=Math.max(0,100-W-U),ue=W>=J&&W>=U?`HP ${W}%`:U>=J?`Tablet ${U}%`:`PC ${J}%`,ce=Math.max(1,y+v+f),ee=Math.round(y/ce*100),te=Math.round(v/ce*100),de=Math.max(0,100-ee-te),pe=Math.max(1,...u.map(e=>e.visits)),ie=Object.values(a).filter(e=>e&&e.lastSeen&&(d==="all"||e.lastRole===d)).sort((e,i)=>Number(i.lastSeen||0)-Number(e.lastSeen||0)).slice(0,30),K=e=>String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");r.innerHTML=`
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
                        <button onclick="window.filterAnalyticsMode('all')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${d==="all"?"bg-slate-900 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">
                            Semua Mode (${w})
                        </button>
                        <button onclick="window.filterAnalyticsMode('customer')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${d==="customer"?"bg-purple-600 text-white shadow-xs":"bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100"}">
                            Self-Order Pelanggan (${y})
                        </button>
                        <button onclick="window.filterAnalyticsMode('kasir')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${d==="kasir"?"bg-blue-600 text-white shadow-xs":"bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100"}">
                            Kasir / POS (${v})
                        </button>
                        <button onclick="window.filterAnalyticsMode('owner')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${d==="owner"?"bg-amber-600 text-white shadow-xs":"bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"}">
                            Master Owner (${f})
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
                        <h3 class="text-xl sm:text-2xl font-black text-slate-900 leading-tight">${D.toLocaleString("id-ID")}</h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">Perangkat berbeda yang membuka web</p>
                    </div>

                    <div class="p-4 sm:p-5 bg-white rounded-2xl border border-indigo-200/80 shadow-xs bg-gradient-to-br from-indigo-50/60 to-white min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <span class="text-[10px] font-black uppercase tracking-wider text-indigo-800 leading-tight">Total Kunjungan</span>
                            <span class="w-8 h-8 shrink-0 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs"><i class="fa-solid fa-arrow-pointer"></i></span>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-black text-indigo-700 leading-tight">${w.toLocaleString("id-ID")}</h3>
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
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">HP: ${m} &middot; Tablet: ${k} &middot; PC: ${h}</p>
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
                                <p class="text-[11px] text-slate-500 mt-0.5">Grafik jumlah buka aplikasi (${o.length} hari terpilih)</p>
                            </div>
                        </div>
                        <div class="overflow-x-auto pb-1">
                            <div class="flex items-end gap-2 min-h-[155px] pt-6 px-1" style="min-width: ${Math.max(280,u.slice(-14).length*36)}px;">
                                ${u.slice(-14).map(e=>{const i=Math.max(6,Math.round(e.visits/pe*110));return`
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
                                    <span class="tabular-nums">${y} (${ee}%)</span>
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
                                    <span class="tabular-nums">${f} (${de}%)</span>
                                </div>
                                <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-amber-500 rounded-full" style="width:${de}%"></div></div>
                            </div>
                        </div>
                        <div class="pt-3 border-t border-slate-100 space-y-1.5 text-[11px]">
                            <div class="flex justify-between font-bold text-slate-600">
                                <span>HP / Mobile</span>
                                <span class="font-black text-slate-900 tabular-nums">${W}% (${m})</span>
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
                        ${x.length===0?'<p class="text-xs text-slate-400 font-medium py-3 text-center">Belum ada data merk perangkat tercatat.</p>':`
                            <div class="space-y-2.5 tabular-nums">
                                ${x.map(e=>{const i=Math.max(4,Math.round(e.count/b*100));return`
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
                        ${N.length===0?'<p class="text-xs text-slate-400 font-medium py-3 text-center">Belum ada data model perangkat tercatat.</p>':`
                            <div class="space-y-2.5 tabular-nums">
                                ${N.map(e=>{const i=Math.max(4,Math.round(e.count/O*100)),$=[e.category,e.os].filter(Boolean).join(" · ");return`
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
                    ${M.length===0?`
                        <p class="text-xs text-slate-400 font-medium py-3 text-center">Belum ada data lokasi kecamatan/kota tercatat pada rentang waktu ini.</p>
                    `:`
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 tabular-nums">
                            ${M.map(e=>{const i=Math.max(4,Math.round(e.count/n*100));return`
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
                            <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 tabular-nums">${ie.length} Perangkat</span>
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
                                ${ie.length===0?`
                                    <tr>
                                        <td colspan="7" class="py-8 text-center text-slate-400">
                                            <i class="fa-solid fa-users-viewfinder text-3xl mb-2 text-slate-300"></i>
                                            <p class="font-bold text-xs">Belum ada log pengunjung tercatat pada filter ini.</p>
                                        </td>
                                    </tr>
                                `:ie.map((e,i)=>{const $=e.lastRole==="kasir"?'<span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-black">Kasir POS</span>':e.lastRole==="owner"?'<span class="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-black">Owner</span>':'<span class="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-black">Pelanggan</span>',T=A-Number(e.lastSeen||0)<=15*60*1e3,ae=e.lastSeen?new Date(e.lastSeen).toLocaleString("id-ID",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}):"-",se=e.locationLabel||[e.district?`Kec. ${e.district}`:"",e.city||""].filter(Boolean).join(", ")||"Belum terdeteksi",q=e.deviceCategory||(e.device==="tablet"?"Tablet":e.device==="mobile"?"HP":"PC / Laptop"),G=e.deviceModel||e.platformLabel||q,Z=[q,e.deviceBrand,e.osLabel,e.browserLabel].filter(Boolean).join(" · ");return`
                                        <tr class="hover:bg-slate-50 transition">
                                            <td class="py-3 px-3.5 text-center font-bold text-slate-400">${i+1}</td>
                                            <td class="py-3 px-3.5 font-mono text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                                                <span class="w-2 h-2 rounded-full ${T?"bg-emerald-500":"bg-slate-300"}"></span>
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
                                            <td class="py-3 px-3.5 text-right text-slate-500 font-bold">${ae}</td>
                                        </tr>
                                    `}).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
                </div>
            </div>
        </div>
    `};window.renderPanelOjol=window.renderPanelAnalitik;window.setAnalyticsRange=t=>{window._analyticsFilterRange=t||"hari-ini",window.renderPanelAnalitik(!1)};window.filterAnalyticsMode=t=>{window._analyticsFilterMode=t||"all",window.renderPanelAnalitik(!1)};window.exportAppAnalyticsCSV=()=>{const t=window._analyticsFilterRange||"hari-ini",r=window.buildAnalyticsRangeDateKeys(t),l=window._cachedAnalyticsDaily||{};let d=`Tanggal,Total Kunjungan,Pengunjung Unik,Self-Order Pelanggan,Kasir POS,Master Owner,HP/Mobile,Tablet,PC/Desktop,Merk Perangkat,Tipe/Model,Sebaran Lokasi (Kecamatan & Kota)
`;r.forEach(w=>{const m=l[w]||{},k=m.visitors&&typeof m.visitors=="object"?Object.keys(m.visitors).length:Number(m.uniqueCount||0),h=m.deviceBrands&&typeof m.deviceBrands=="object"?Object.values(m.deviceBrands).map(f=>`${(f==null?void 0:f.label)||"-"} (${(f==null?void 0:f.count)||0})`).join("; "):"-",y=m.deviceModels&&typeof m.deviceModels=="object"?Object.values(m.deviceModels).map(f=>`${(f==null?void 0:f.label)||"-"} (${(f==null?void 0:f.count)||0})`).join("; "):"-",v=m.locations&&typeof m.locations=="object"?Object.values(m.locations).map(f=>`${(f==null?void 0:f.label)||"-"} (${(f==null?void 0:f.count)||0})`).join("; "):"-";d+=`"${w}",${Number(m.totalVisits||0)},${k},${Number(m.customerViews||0)},${Number(m.kasirViews||0)},${Number(m.ownerViews||0)},${Number(m.mobileVisits||0)},${Number(m.tabletVisits||0)},${Number(m.desktopVisits||0)},"${String(h).replace(/"/g,'""')}","${String(y).replace(/"/g,'""')}","${String(v).replace(/"/g,'""')}"
`});const o=new Blob([d],{type:"text/csv;charset=utf-8;"}),g=URL.createObjectURL(o),a=document.createElement("a");a.href=g,a.download=`Analitik_Aplikasi_Mainstay_${new Date().toISOString().slice(0,10)}.csv`,document.body.appendChild(a),a.click(),document.body.removeChild(a),URL.revokeObjectURL(g)};window.onChangeOjolCommMode=t=>{var o;const r=((o=document.getElementById(`comm-mode-${t}`))==null?void 0:o.value)||"persen",l=document.getElementById(`comm-pct-wrap-${t}`),d=document.getElementById(`comm-nom-wrap-${t}`);l&&l.classList.toggle("hidden",r==="nominal"),d&&d.classList.toggle("hidden",r==="persen"),window.updateOjolCommPreview(t)};window.updateOjolCommPreview=t=>{var g,a,w;const r=((g=document.getElementById(`comm-mode-${t}`))==null?void 0:g.value)||"persen",l=Number(((a=document.getElementById(`comm-pct-${t}`))==null?void 0:a.value)||0),d=Number(((w=document.getElementById(`comm-nom-${t}`))==null?void 0:w.value)||0),o=document.getElementById(`label-comm-${t}`);o&&(o.innerText=window.formatOjolCommissionLabel({mode:r,percent:l,nominal:d}))};window.bukaModalKomisiOjol=()=>{var g;(g=document.getElementById("modal-ojol-komisi"))==null||g.remove();const t=window.getOjolCommissions(),r=typeof window.getCustomOrderSources=="function"?window.getCustomOrderSources():[],o=`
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
                    ${[{key:"grabfood",name:"GrabFood",icon:"fa-motorcycle",textCls:"text-emerald-700",iconCls:"text-emerald-600"},{key:"gofood",name:"GoFood",icon:"fa-bag-shopping",textCls:"text-rose-700",iconCls:"text-rose-600"},{key:"shopeefood",name:"ShopeeFood",icon:"fa-bowl-food",textCls:"text-orange-700",iconCls:"text-orange-600"},...r.filter(a=>a&&a.id).map(a=>({key:String(a.id),name:`${String(a.name||a.id)} (${String(a.code||"KST").toUpperCase()})`,icon:a.isOjol?"fa-motorcycle":"fa-tag",textCls:"text-slate-700",iconCls:"text-slate-600"})),{key:"biasa",name:"Kasir & Self-Order",icon:"fa-cash-register",textCls:"text-blue-700",iconCls:"text-blue-600"}].map(a=>{const w=window.normalizeOjolCommissionRule(t[a.key],a.key==="grabfood"||a.key==="gofood"||a.key==="shopeefood"?20:0),m=window.formatOjolCommissionLabel(w);return`
            <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div class="flex items-center justify-between gap-2">
                    <span class="font-black text-slate-800 text-xs flex items-center gap-1.5">
                        <i class="fa-solid ${a.icon} ${a.iconCls}"></i>
                        <span>${a.name.replace(/[<>&"']/g,k=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;","'":"&#39;"})[k])}</span>
                    </span>
                    <span id="label-comm-${a.key}" class="${a.textCls} font-black text-[11px] bg-white px-2 py-0.5 rounded-lg border border-slate-200 tabular-nums">${m}</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                        <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Kategori Komisi</label>
                        <select id="comm-mode-${a.key}" onchange="window.onChangeOjolCommMode('${a.key}')" class="w-full px-2.5 py-2 rounded-xl bg-white border border-slate-200 text-[11px] font-black text-slate-800 outline-none focus:border-orange-500">
                            <option value="persen" ${w.mode==="persen"?"selected":""}>Persen (%)</option>
                            <option value="nominal" ${w.mode==="nominal"?"selected":""}>Nominal (Rp)</option>
                            <option value="keduanya" ${w.mode==="keduanya"?"selected":""}>Keduanya (% + Rp)</option>
                        </select>
                    </div>
                    <div id="comm-pct-wrap-${a.key}" class="${w.mode==="nominal"?"hidden":""}">
                        <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Persentase (%)</label>
                        <div class="relative">
                            <input type="number" id="comm-pct-${a.key}" min="0" max="60" step="0.5" value="${w.percent}" oninput="window.updateOjolCommPreview('${a.key}')" class="w-full pl-2.5 pr-7 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black text-slate-800 outline-none focus:border-orange-500 tabular-nums">
                            <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">%</span>
                        </div>
                    </div>
                    <div id="comm-nom-wrap-${a.key}" class="${w.mode==="persen"?"hidden":""}">
                        <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Nominal / Order</label>
                        <div class="relative">
                            <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">Rp</span>
                            <input type="number" id="comm-nom-${a.key}" min="0" step="100" value="${w.nominal}" oninput="window.updateOjolCommPreview('${a.key}')" class="w-full pl-8 pr-2.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black text-slate-800 outline-none focus:border-orange-500 tabular-nums">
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
    `;document.body.insertAdjacentHTML("beforeend",o)};window.simpanKomisiOjolDariModal=()=>{var d;const t=(o,g)=>{var k,h,y;const a=((k=document.getElementById(`comm-mode-${o}`))==null?void 0:k.value)||"persen",w=Math.max(0,Number(((h=document.getElementById(`comm-pct-${o}`))==null?void 0:h.value)??g)||0),m=Math.max(0,Math.round(Number(((y=document.getElementById(`comm-nom-${o}`))==null?void 0:y.value)||0)||0));return window.normalizeOjolCommissionRule({mode:a,percent:w,nominal:m},g)},r=typeof window.getCustomOrderSources=="function"?window.getCustomOrderSources():[],l={grabfood:t("grabfood",20),gofood:t("gofood",20),shopeefood:t("shopeefood",20),biasa:t("biasa",0)};r.forEach(o=>{o&&o.id&&(l[String(o.id)]=t(String(o.id),0))}),localStorage.setItem("mainstay_ojol_commissions",JSON.stringify(l)),(d=document.getElementById("modal-ojol-komisi"))==null||d.remove(),localStorage.getItem("mainstay_active_panel")==="panel-menu"&&typeof window.renderPanelMenu=="function"&&window.renderPanelMenu(),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Pengaturan skema komisi platform berhasil diperbarui.","success")};
