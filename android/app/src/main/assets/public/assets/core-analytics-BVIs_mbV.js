const A=()=>window._mainstayRtdb||{},C=(...t)=>A().ref?.(...t),R=(...t)=>A().get?.(...t),K=(...t)=>A().update?.(...t);window._analyticsFilterRange=window._analyticsFilterRange||"hari-ini";window._analyticsFilterMode=window._analyticsFilterMode||"all";window._cachedAnalyticsDaily=window._cachedAnalyticsDaily||{};window._cachedAnalyticsRecentVisitors=window._cachedAnalyticsRecentVisitors||{};window._analyticsTrackedRoles=window._analyticsTrackedRoles||new Set;window.getLocalAnalyticsDateKey=(t=new Date)=>{const r=t instanceof Date?t:new Date(t),u=r.getFullYear(),i=String(r.getMonth()+1).padStart(2,"0"),b=String(r.getDate()).padStart(2,"0");return`${u}-${i}-${b}`};window.getOrCreateAppVisitorId=()=>{try{let t=localStorage.getItem("mainstay_visitor_id");return t||(t="v_"+Math.random().toString(36).slice(2,10)+"_"+Date.now().toString(36),localStorage.setItem("mainstay_visitor_id",t)),t}catch{return"v_anon_"+Date.now().toString(36)}};window.detectVisitorDeviceDetails=async()=>{const t=String(navigator.userAgent||""),r=Number(navigator.maxTouchPoints||0),u=Math.min(window.screen?.width||window.innerWidth||0,window.innerWidth||9999);let i="",b="",o="";try{if(navigator.userAgentData&&typeof navigator.userAgentData.getHighEntropyValues=="function"){const S=await Promise.race([navigator.userAgentData.getHighEntropyValues(["model","platform","platformVersion"]),new Promise(N=>setTimeout(()=>N(null),600))]);S&&typeof S=="object"&&(i=String(S.model||"").trim(),b=String(S.platform||"").trim(),o=String(S.platformVersion||"").trim())}}catch{}const m=/iPad/i.test(t)||/Macintosh/i.test(t)&&r>1,v=/Android/i.test(t)&&!/Mobile/i.test(t),c=/Tablet|PlayBook|Silk/i.test(t),g=/iPhone|iPod|Android.*Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(t);let y="desktop",k="PC / Laptop";m||v||c?(y="tablet",k="Tablet"):(g||r>1&&u>0&&u<768)&&(y="mobile",k="HP");let x="Lainnya";const n=t.match(/Android\s+([\d.]+)/i),P=t.match(/OS\s+([\d_]+)\s+like Mac OS X/i);m?x=P?`iPadOS ${P[1].replace(/_/g,".")}`:"iPadOS":/iPhone|iPod/i.test(t)?x=P?`iOS ${P[1].replace(/_/g,".")}`:"iOS":n?x=`Android ${n[1]}`:/Windows NT 10\.0/i.test(t)?x=o&&Number(o.split(".")[0])>=13?"Windows 11":"Windows 10/11":/Windows NT/i.test(t)?x="Windows":/CrOS/i.test(t)?x="ChromeOS":/Mac OS X/i.test(t)?x="macOS":/Linux/i.test(t)?x="Linux":b&&(x=b);let M="Browser";/EdgA?|Edge/i.test(t)?M="Edge":/SamsungBrowser/i.test(t)?M="Samsung Internet":/OPR|Opera/i.test(t)?M="Opera":/Firefox|FxiOS/i.test(t)?M="Firefox":/Chrome|CriOS/i.test(t)?M="Chrome":/Safari/i.test(t)?M="Safari":/wv\)|WebView/i.test(t)&&(M="WebView");const s=(i||(()=>{const S=t.match(/Android\s+[\d.]+;\s*(?:[^;]*;\s*)?([^;)]+?)(?:\s+Build\/|;|\))/i);return S?String(S[1]||"").trim():""})()).replace(/^(wv|K)$/i,"").trim(),p=`${s} ${t}`;let d="Lainnya";m||/iPhone|iPod|Macintosh|Mac OS X/i.test(t)?d="Apple":/Samsung|SM-[A-Z0-9]+|GT-[A-Z0-9]+|SCH-/i.test(p)?d="Samsung":/POCO|2312|2210|M2102J20/i.test(p)?d="POCO":/Redmi|\b2[2-5]\d{2}[0-9A-Z]{2,}/i.test(p)?d="Redmi / Xiaomi":/Xiaomi|Mi\s?\d|MIX/i.test(p)?d="Xiaomi":/OPPO|CPH\d{4}|P[A-Z]{2}[A-Z0-9]{2,}/i.test(p)?d="OPPO":/realme|RMX\d{4}/i.test(p)?d="Realme":/vivo|V\d{4}[A-Z]?|iQOO/i.test(p)?d="Vivo":/Infinix|X6\d{2,3}/i.test(p)?d="Infinix":/TECNO| TECNO|KG\d|KL\d|CK\d|LH\d/i.test(p)?d="Tecno":/itel/i.test(p)?d="Itel":/HUAWEI|HARMONY|ELS-|ANA-|VOG-|JNY-/i.test(p)?d="Huawei":/HONOR/i.test(p)?d="Honor":/Pixel/i.test(p)?d="Google Pixel":/OnePlus|IN20|KB20|LE21|CPH2449/i.test(p)?d="OnePlus":/ASUS|ZS\d+|AI\d{4}|Zenfone|ROG/i.test(p)?d="ASUS":/Nokia/i.test(p)?d="Nokia":/Moto|Motorola/i.test(p)?d="Motorola":/Sony|XQ-|SO-/i.test(p)?d="Sony":/Lenovo|TB-/i.test(p)?d="Lenovo":/Windows/i.test(t)?d="PC Windows":/CrOS/i.test(t)&&(d="Chromebook");let w=s;m?w="iPad":/iPhone/i.test(t)?w="iPhone":/iPod/i.test(t)?w="iPod Touch":w?d!=="Lainnya"&&!w.toLowerCase().includes(d.toLowerCase().split(" ")[0])&&(w=`${d.split(" ")[0]} ${w}`):/Macintosh|Mac OS X/i.test(t)?w="MacBook / Mac":/Windows/i.test(t)?w="PC / Laptop Windows":y==="tablet"?w=`Tablet ${d!=="Lainnya"?d:"Android"}`:y==="mobile"?w=`HP ${d!=="Lainnya"?d:"Android"}`:w="Desktop";const V=d.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,40)||"lainnya",j=w.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,48)||"lainnya";return{deviceType:y,deviceCategory:k,deviceBrand:d,brandKey:V,deviceModel:w,modelKey:j,osLabel:x,browserLabel:M,platformLabel:`${w} · ${x}`}};window.detectAppDeviceLabel=()=>{try{const t=navigator.userAgent||"",r=Number(navigator.maxTouchPoints||0);return/iPad/i.test(t)||/Macintosh/i.test(t)&&r>1||/Android/i.test(t)&&!/Mobile/i.test(t)?"tablet":/Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(t)||window.innerWidth>0&&window.innerWidth<768?"mobile":"desktop"}catch{return"desktop"}};window.detectVisitorLocationMeta=async(t=!1)=>{const r="mainstay_visitor_geo_cache_v1";try{if(!t){const l=localStorage.getItem(r);if(l){const s=JSON.parse(l),p=s&&s.locationLabel&&s.locationLabel!=="Tidak terdeteksi"?216e5:18e5;if(s&&s.locationLabel&&Date.now()-Number(s.ts||0)<p)return s}}}catch{}let b=null,o=null,m="",v="",c="",g="ip";const y=async(l,s=3e3)=>{const p=typeof AbortController<"u"?new AbortController:null,d=p?setTimeout(()=>p.abort(),s):null;try{const w=await fetch(l,p?{signal:p.signal}:{});return!w||!w.ok?null:await w.json()}catch{return null}finally{d&&clearTimeout(d)}};let k=t;if(!k&&navigator.permissions&&typeof navigator.permissions.query=="function")try{const l=await navigator.permissions.query({name:"geolocation"});l&&l.state==="granted"&&(k=!0)}catch{}if(k&&navigator.geolocation)try{const l=await new Promise((s,p)=>{navigator.geolocation.getCurrentPosition(s,p,{enableHighAccuracy:!!t,timeout:4500,maximumAge:t?0:6e5})});l&&l.coords&&(b=l.coords.latitude,o=l.coords.longitude,g="gps")}catch{}if(b===null||o===null){const l=await y("https://ipwho.is/",3e3);if(l&&l.success!==!1)b=Number.isFinite(Number(l.latitude))?Number(l.latitude):null,o=Number.isFinite(Number(l.longitude))?Number(l.longitude):null,m=String(l.city||"").trim(),c=String(l.region||"").trim();else{const s=await y("https://get.geojs.io/v1/ip/geo.json",3e3);s&&(b=Number.isFinite(Number(s.latitude))?Number(s.latitude):null,o=Number.isFinite(Number(s.longitude))?Number(s.longitude):null,m=String(s.city||"").trim(),c=String(s.region||"").trim())}}if(b!==null&&o!==null){const l=await y(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(b)}&longitude=${encodeURIComponent(o)}&localityLanguage=id`,3200);if(l&&typeof l=="object"){const p=(Array.isArray(l.localityInfo?.administrative)?l.localityInfo.administrative:[]).slice().sort((f,T)=>Number(f?.adminLevel||99)-Number(T?.adminLevel||99)),d=p.find(f=>Number(f?.adminLevel)===6||Number(f?.adminLevel)===7||/kec\.|kecamatan/i.test(String(f?.description||f?.name||""))),w=p.find(f=>Number(f?.adminLevel)===5||/kota|kabupaten|regency|city/i.test(String(f?.description||""))),V=p.find(f=>Number(f?.adminLevel)===4),j=String(d?.name||l.locality||"").replace(/^Kecamatan\s+/i,"").trim(),S=String(w?.name||l.city||m||"").trim(),N=String(V?.name||l.principalSubdivision||c||"").trim();j&&(v=j),S&&(m=S),N&&(c=N)}}const x=[];v&&x.push(`Kec. ${v.replace(/^Kec\.?\s*/i,"")}`),m&&m.toLowerCase()!==v.toLowerCase()&&x.push(m);const n=x.join(", ")||c||"Tidak terdeteksi",P=n.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,64)||"tidak_terdeteksi",M={district:v||"",city:m||"",region:c||"",locationLabel:n,locationKey:P,source:g,ts:Date.now()};try{localStorage.setItem(r,JSON.stringify(M))}catch{}return M};window.refreshMyAnalyticsLocation=async()=>{try{const t=await window.detectVisitorLocationMeta(!0),r=window.getOrCreateAppVisitorId(),u=window.getLocalAnalyticsDateKey(new Date);if(A().getDb?.()&&typeof K=="function"&&typeof C=="function"){await K(C(A().getDb(),`app_analytics/recent_visitors/${r}`),{district:t.district||"",city:t.city||"",region:t.region||"",locationLabel:t.locationLabel||"Tidak terdeteksi",locationSource:t.source||"gps",lastSeen:Date.now()}).catch(()=>{});const i=C(A().getDb(),`app_analytics/daily/${u}/locations/${t.locationKey}`),b=await R(i).catch(()=>null),o=b&&b.exists()?b.val()||{}:{};await K(i,{label:t.locationLabel,district:t.district||"",city:t.city||"",count:Math.max(1,Number(o.count||0))}).catch(()=>{})}await window.fetchAppAnalyticsData(!0),typeof window.renderPanelAnalitik=="function"&&window.renderPanelAnalitik(!1),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi(`Lokasi terdeteksi: ${t.locationLabel}`,"success")}catch{}};window.trackAppUsageVisit=async(t=null)=>{try{const r=String(t||localStorage.getItem("mainstay_session_role")||"customer").toLowerCase(),u=r==="kasir"||r==="owner"?r:"customer",i=window.getLocalAnalyticsDateKey(new Date),b=`${i}__${u}`;let o={};try{o=JSON.parse(sessionStorage.getItem("mainstay_analytics_session_roles")||"{}")||{}}catch{o={}}const m=Date.now(),v=Number(o[b]||0);if(v&&m-v<18e4)return;o[b]=m;try{sessionStorage.setItem("mainstay_analytics_session_roles",JSON.stringify(o))}catch{}const c=window.getOrCreateAppVisitorId(),g=typeof window.detectVisitorDeviceDetails=="function"?await window.detectVisitorDeviceDetails().catch(()=>({deviceType:window.detectAppDeviceLabel(),deviceCategory:"PC / Laptop",deviceBrand:"Lainnya",brandKey:"lainnya",deviceModel:"Browser",modelKey:"browser",osLabel:"-",browserLabel:"Browser",platformLabel:"Browser"})):{deviceType:window.detectAppDeviceLabel(),deviceCategory:"PC / Laptop",deviceBrand:"Lainnya",brandKey:"lainnya",deviceModel:"Browser",modelKey:"browser",osLabel:"-",browserLabel:"Browser",platformLabel:"Browser"},y=g.deviceType==="tablet"?"tablet":g.deviceType==="mobile"?"mobile":"desktop",k=String(new Date().getHours()).padStart(2,"0"),x=localStorage.getItem("mainstay_visitor_last_day")!==i;if(x)try{localStorage.setItem("mainstay_visitor_last_day",i)}catch{}const n=window._cachedAnalyticsDaily[i]||{totalVisits:0,uniqueCount:0,mobileVisits:0,tabletVisits:0,desktopVisits:0,customerViews:0,kasirViews:0,ownerViews:0,hourly:{},locations:{},deviceBrands:{},deviceModels:{}};if(n.totalVisits=Number(n.totalVisits||0)+1,x&&(n.uniqueCount=Number(n.uniqueCount||0)+1),y==="mobile"?n.mobileVisits=Number(n.mobileVisits||0)+1:y==="tablet"?n.tabletVisits=Number(n.tabletVisits||0)+1:n.desktopVisits=Number(n.desktopVisits||0)+1,u==="customer"?n.customerViews=Number(n.customerViews||0)+1:u==="kasir"?n.kasirViews=Number(n.kasirViews||0)+1:n.ownerViews=Number(n.ownerViews||0)+1,n.hourly=n.hourly||{},n.hourly[k]=Number(n.hourly[k]||0)+1,n.deviceBrands=n.deviceBrands||{},n.deviceBrands[g.brandKey]={label:g.deviceBrand,count:Number(n.deviceBrands[g.brandKey]?.count||0)+1},n.deviceModels=n.deviceModels||{},n.deviceModels[g.modelKey]={label:g.deviceModel,brand:g.deviceBrand,os:g.osLabel,category:g.deviceCategory,count:Number(n.deviceModels[g.modelKey]?.count||0)+1},window._cachedAnalyticsDaily[i]=n,!A().getDb?.()||typeof R!="function"||typeof K!="function"||typeof C!="function")return;const P=window.detectVisitorLocationMeta(!1).catch(()=>null),M=C(A().getDb(),`app_analytics/daily/${i}`),l=await R(M).catch(()=>null),s=l&&l.exists()?l.val()||{}:{},p=s.hourly&&typeof s.hourly=="object"?s.hourly:{},d=s.visitors&&typeof s.visitors=="object"?s.visitors:{},w=s.deviceBrands&&typeof s.deviceBrands=="object"?s.deviceBrands:{},V=s.deviceModels&&typeof s.deviceModels=="object"?s.deviceModels:{},j=!!d[c],S={date:i,totalVisits:Number(s.totalVisits||0)+1,uniqueCount:Number(s.uniqueCount||Object.keys(d).length||0)+(j?0:1),mobileVisits:Number(s.mobileVisits||0)+(y==="mobile"?1:0),tabletVisits:Number(s.tabletVisits||0)+(y==="tablet"?1:0),desktopVisits:Number(s.desktopVisits||0)+(y==="desktop"?1:0),customerViews:Number(s.customerViews||0)+(u==="customer"?1:0),kasirViews:Number(s.kasirViews||0)+(u==="kasir"?1:0),ownerViews:Number(s.ownerViews||0)+(u==="owner"?1:0),lastUpdatedAt:m};S[`hourly/${k}`]=Number(p[k]||0)+1,S[`visitors/${c}`]=m,S[`deviceBrands/${g.brandKey}`]={label:g.deviceBrand,count:Number(w[g.brandKey]?.count||0)+1},S[`deviceModels/${g.modelKey}`]={label:g.deviceModel,brand:g.deviceBrand,os:g.osLabel,category:g.deviceCategory,count:Number(V[g.modelKey]?.count||0)+1},await K(M,S).catch(()=>{});const f=await Promise.race([P,new Promise(B=>setTimeout(()=>B(null),2400))])||{district:"",city:"",region:"",locationLabel:"Tidak terdeteksi",locationKey:"tidak_terdeteksi",source:"none"};if(f.locationLabel&&f.locationLabel!=="Tidak terdeteksi"){const F=(s.locations&&typeof s.locations=="object"?s.locations:{})[f.locationKey]||{};await K(C(A().getDb(),`app_analytics/daily/${i}/locations/${f.locationKey}`),{label:f.locationLabel,district:f.district||"",city:f.city||"",count:Number(F.count||0)+1}).catch(()=>{}),n.locations=n.locations||{},n.locations[f.locationKey]={label:f.locationLabel,district:f.district||"",city:f.city||"",count:Number(n.locations[f.locationKey]?.count||F.count||0)+1}}const T={visitorId:c,lastSeen:m,lastDate:i,lastRole:u,device:y,deviceCategory:g.deviceCategory,deviceBrand:g.deviceBrand,deviceModel:g.deviceModel,osLabel:g.osLabel,browserLabel:g.browserLabel,platformLabel:g.platformLabel,district:f.district||"",city:f.city||"",region:f.region||"",locationLabel:f.locationLabel||"Tidak terdeteksi",locationSource:f.source||"none",visitCount:Number(d[c]?window._cachedAnalyticsRecentVisitors[c]?.visitCount||1:0)+1};window._cachedAnalyticsRecentVisitors[c]=T,await K(C(A().getDb(),`app_analytics/recent_visitors/${c}`),T).catch(()=>{})}catch(r){console.warn("[Analytics Track]",r)}};window.fetchAppAnalyticsData=async(t=!1)=>{if(!(!A().getDb?.()||typeof R!="function"||typeof C!="function")&&!(window._analyticsFetching&&!t)){window._analyticsFetching=!0;try{const[u,i]=await Promise.all([R(C(A().getDb(),"app_analytics/daily")).catch(()=>null),R(C(A().getDb(),"app_analytics/recent_visitors")).catch(()=>null)]);u&&u.exists()&&(window._cachedAnalyticsDaily=u.val()||{}),i&&i.exists()&&(window._cachedAnalyticsRecentVisitors=i.val()||{})}catch(u){console.warn("[Analytics Fetch]",u)}finally{window._analyticsFetching=!1}}};window.buildAnalyticsRangeDateKeys=t=>{const r=new Date,u=Object.keys(window._cachedAnalyticsDaily||{}).filter(Boolean).sort();if(t==="hari-ini")return[window.getLocalAnalyticsDateKey(r)];if(t==="kemarin"){const i=new Date(r.getFullYear(),r.getMonth(),r.getDate()-1);return[window.getLocalAnalyticsDateKey(i)]}if(t==="7-hari"){const i=[];for(let b=6;b>=0;b--)i.push(window.getLocalAnalyticsDateKey(new Date(r.getFullYear(),r.getMonth(),r.getDate()-b)));return i}if(t==="30-hari"){const i=[];for(let b=29;b>=0;b--)i.push(window.getLocalAnalyticsDateKey(new Date(r.getFullYear(),r.getMonth(),r.getDate()-b)));return i}return u.length>0?u:[window.getLocalAnalyticsDateKey(r)]};window.renderPanelAnalitik=async(t=!0)=>{const r=document.getElementById("owner-inner-panels-container");if(!r)return;t&&window.fetchAppAnalyticsData(!1).then(()=>{(localStorage.getItem("mainstay_active_panel")==="panel-analitik"||localStorage.getItem("mainstay_active_panel")==="panel-ojol")&&window.renderPanelAnalitik(!1)});const u=window._analyticsFilterRange||"hari-ini",i=window._analyticsFilterMode||"all",b=window.buildAnalyticsRangeDateKeys(u),o=window._cachedAnalyticsDaily||{},m=window._cachedAnalyticsRecentVisitors||{};let v=0,c=0,g=0,y=0,k=0,x=0,n=0;const P=new Set,M={},l={},s={},p={},d=[];b.forEach(e=>{const a=o[e]||{},h=Number(a.totalVisits||0),D=Number(a.mobileVisits||0),Z=Number(a.tabletVisits||0),Y=Number(a.desktopVisits||0),H=Number(a.customerViews||0),U=Number(a.kasirViews||0),q=Number(a.ownerViews||0);v+=h,c+=D,g+=Z,y+=Y,k+=H,x+=U,n+=q;const Q=a.visitors&&typeof a.visitors=="object"?Object.keys(a.visitors):[];Q.forEach(L=>P.add(L));const pe=Q.length>0?Q.length:Number(a.uniqueCount||0),be=a.hourly&&typeof a.hourly=="object"?a.hourly:{};Object.entries(be).forEach(([L,$])=>{M[L]=(M[L]||0)+Number($||0)});const me=a.locations&&typeof a.locations=="object"?a.locations:{};Object.entries(me).forEach(([L,$])=>{if(!$||typeof $!="object")return;const O=String($.label||"").trim();!O||O==="Tidak terdeteksi"||(l[L]||(l[L]={label:O,district:$.district||"",city:$.city||"",count:0}),l[L].count+=Number($.count||0))});const ge=a.deviceBrands&&typeof a.deviceBrands=="object"?a.deviceBrands:{};Object.entries(ge).forEach(([L,$])=>{if(!$||typeof $!="object")return;const O=String($.label||"").trim();O&&(s[L]||(s[L]={label:O,count:0}),s[L].count+=Number($.count||0))});const fe=a.deviceModels&&typeof a.deviceModels=="object"?a.deviceModels:{};Object.entries(fe).forEach(([L,$])=>{if(!$||typeof $!="object")return;const O=String($.label||"").trim();O&&(p[L]||(p[L]={label:O,brand:$.brand||"",os:$.os||"",category:$.category||"",count:0}),p[L].count+=Number($.count||0))});let z=h;i==="customer"?z=H:i==="kasir"?z=U:i==="owner"&&(z=q),d.push({dateKey:e,label:e.slice(5).split("-").reverse().join("/"),visits:z,totalVisits:h,unique:pe})}),Object.keys(s).length===0&&Object.values(m).forEach(e=>{if(!e)return;const a=String(e.deviceBrand||e.platformLabel||"").trim();if(!a)return;const h=a.toLowerCase().replace(/[^a-z0-9]+/g,"_");s[h]||(s[h]={label:a,count:0}),s[h].count+=1}),Object.keys(p).length===0&&Object.values(m).forEach(e=>{if(!e)return;const a=String(e.deviceModel||e.platformLabel||"").trim();if(!a)return;const h=a.toLowerCase().replace(/[^a-z0-9]+/g,"_");p[h]||(p[h]={label:a,brand:e.deviceBrand||"",os:e.osLabel||"",category:e.deviceCategory||(e.device==="tablet"?"Tablet":e.device==="mobile"?"HP":"PC / Laptop"),count:0}),p[h].count+=1});const w=Object.values(s).filter(e=>e.count>0).sort((e,a)=>a.count-e.count).slice(0,6),V=Math.max(1,w.reduce((e,a)=>e+a.count,0)),j=Object.values(p).filter(e=>e.count>0).sort((e,a)=>a.count-e.count).slice(0,6),S=Math.max(1,j.reduce((e,a)=>e+a.count,0));Object.keys(l).length===0&&Object.values(m).forEach(e=>{if(!e||!e.locationLabel||e.locationLabel==="Tidak terdeteksi")return;const a=String(e.locationLabel).toLowerCase().replace(/[^a-z0-9]+/g,"_");l[a]||(l[a]={label:e.locationLabel,district:e.district||"",city:e.city||"",count:0}),l[a].count+=1});const N=Object.values(l).filter(e=>e.count>0).sort((e,a)=>a.count-e.count).slice(0,8),f=Math.max(1,N.reduce((e,a)=>e+a.count,0)),T=P.size>0?P.size:b.reduce((e,a)=>e+Number((o[a]||{}).uniqueCount||0),0),B=window.getOjolAllOrders(),F=new Set(b),ee=B.filter(e=>{const a=String(e.status||"").toLowerCase();if(a==="batal"||a==="cancelled"||a==="dibatalkan")return!1;let h=Number(e.timestamp||e.originalTimestamp||0);if(!h&&e.createdAt&&(h=new Date(e.createdAt).getTime()),!h&&e.tanggal){const D=String(e.tanggal).split(/[-/]/);D.length>=3&&(h=new Date(Number(D[2]),Number(D[1])-1,Number(D[0])).getTime())}return h?F.has(window.getLocalAnalyticsDateKey(new Date(h))):!1}).length,le=Math.max(k,T,1),re=v>0?Math.min(100,Math.round(ee/le*100)):0,te=Date.now(),ce=Object.values(m).filter(e=>e&&te-Number(e.lastSeen||0)<=15*60*1e3).length;let ae="-",ie=0;Object.entries(M).forEach(([e,a])=>{a>ie&&(ie=a,ae=`${e}:00 - ${e}:59`)});const se=Math.max(1,c+g+y),I=Math.round(c/se*100),E=Math.round(g/se*100),W=Math.max(0,100-I-E),de=I>=W&&I>=E?`HP ${I}%`:E>=W?`Tablet ${E}%`:`PC ${W}%`,oe=Math.max(1,k+x+n),X=Math.round(k/oe*100),J=Math.round(x/oe*100),ne=Math.max(0,100-X-J),ue=Math.max(1,...d.map(e=>e.visits)),G=Object.values(m).filter(e=>e&&e.lastSeen&&(i==="all"||e.lastRole===i)).sort((e,a)=>Number(a.lastSeen||0)-Number(e.lastSeen||0)).slice(0,30),_=e=>String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");r.innerHTML=`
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
                                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> ${ce} Aktif (15 mnt)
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
                            <button onclick="window.setAnalyticsRange('hari-ini')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${u==="hari-ini"?"bg-sky-600 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">Hari Ini</button>
                            <button onclick="window.setAnalyticsRange('kemarin')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${u==="kemarin"?"bg-sky-600 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">Kemarin</button>
                            <button onclick="window.setAnalyticsRange('7-hari')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${u==="7-hari"?"bg-sky-600 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">7 Hari</button>
                            <button onclick="window.setAnalyticsRange('30-hari')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${u==="30-hari"?"bg-sky-600 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">30 Hari</button>
                            <button onclick="window.setAnalyticsRange('semua')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${u==="semua"?"bg-sky-600 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">Semua</button>
                        </div>
                        <span class="text-[11px] font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl shrink-0">
                            Jam Ramai: <strong class="text-slate-900">${ae}</strong>
                        </span>
                    </div>

                    <div class="flex items-center gap-2 overflow-x-auto hide-scrollbar pt-0.5">
                        <button onclick="window.filterAnalyticsMode('all')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${i==="all"?"bg-slate-900 text-white shadow-xs":"bg-slate-100 text-slate-600 hover:bg-slate-200"}">
                            Semua Mode (${v})
                        </button>
                        <button onclick="window.filterAnalyticsMode('customer')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${i==="customer"?"bg-purple-600 text-white shadow-xs":"bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100"}">
                            Self-Order Pelanggan (${k})
                        </button>
                        <button onclick="window.filterAnalyticsMode('kasir')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${i==="kasir"?"bg-blue-600 text-white shadow-xs":"bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100"}">
                            Kasir / POS (${x})
                        </button>
                        <button onclick="window.filterAnalyticsMode('owner')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${i==="owner"?"bg-amber-600 text-white shadow-xs":"bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"}">
                            Master Owner (${n})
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
                        <h3 class="text-xl sm:text-2xl font-black text-slate-900 leading-tight">${T.toLocaleString("id-ID")}</h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">Perangkat berbeda yang membuka web</p>
                    </div>

                    <div class="p-4 sm:p-5 bg-white rounded-2xl border border-indigo-200/80 shadow-xs bg-gradient-to-br from-indigo-50/60 to-white min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <span class="text-[10px] font-black uppercase tracking-wider text-indigo-800 leading-tight">Total Kunjungan</span>
                            <span class="w-8 h-8 shrink-0 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs"><i class="fa-solid fa-arrow-pointer"></i></span>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-black text-indigo-700 leading-tight">${v.toLocaleString("id-ID")}</h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">Total sesi buka aplikasi</p>
                    </div>

                    <div class="p-4 sm:p-5 bg-white rounded-2xl border border-emerald-200/80 shadow-xs bg-gradient-to-br from-emerald-50/60 to-white min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <span class="text-[10px] font-black uppercase tracking-wider text-emerald-800 leading-tight">Konversi Order</span>
                            <span class="w-8 h-8 shrink-0 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs"><i class="fa-solid fa-bag-shopping"></i></span>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-black text-emerald-700 leading-tight">${re}% <span class="text-xs font-bold text-slate-500 whitespace-nowrap">(${ee} order)</span></h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">Rasio transaksi dibanding kunjungan</p>
                    </div>

                    <div class="p-4 sm:p-5 bg-white rounded-2xl border border-amber-200/80 shadow-xs bg-gradient-to-br from-amber-50/60 to-white min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <span class="text-[10px] font-black uppercase tracking-wider text-amber-800 leading-tight">Perangkat Dominan</span>
                            <span class="w-8 h-8 shrink-0 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-xs"><i class="fa-solid fa-mobile-screen-button"></i></span>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-black text-slate-900 leading-tight">${de}</h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">HP: ${c} &middot; Tablet: ${g} &middot; PC: ${y}</p>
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
                                <p class="text-[11px] text-slate-500 mt-0.5">Grafik jumlah buka aplikasi (${b.length} hari terpilih)</p>
                            </div>
                        </div>
                        <div class="overflow-x-auto pb-1">
                            <div class="flex items-end gap-2 min-h-[155px] pt-6 px-1" style="min-width: ${Math.max(280,d.slice(-14).length*36)}px;">
                                ${d.slice(-14).map(e=>{const a=Math.max(6,Math.round(e.visits/ue*110));return`
                                        <div class="flex-1 flex flex-col items-center gap-1 min-w-[28px]">
                                            <span class="text-[9px] font-black text-slate-700 tabular-nums">${e.visits}</span>
                                            <div class="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-sky-600 to-cyan-400 transition-all" style="height: ${a}px;" title="${e.dateKey}: ${e.visits} kunjungan, ${e.unique} pengunjung unik"></div>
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
                                    <span class="tabular-nums">${k} (${X}%)</span>
                                </div>
                                <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-purple-600 rounded-full" style="width:${X}%"></div></div>
                            </div>
                            <div class="space-y-1">
                                <div class="flex justify-between font-bold text-slate-700">
                                    <span>Kasir / POS</span>
                                    <span class="tabular-nums">${x} (${J}%)</span>
                                </div>
                                <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-blue-600 rounded-full" style="width:${J}%"></div></div>
                            </div>
                            <div class="space-y-1">
                                <div class="flex justify-between font-bold text-slate-700">
                                    <span>Master Owner</span>
                                    <span class="tabular-nums">${n} (${ne}%)</span>
                                </div>
                                <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-amber-500 rounded-full" style="width:${ne}%"></div></div>
                            </div>
                        </div>
                        <div class="pt-3 border-t border-slate-100 space-y-1.5 text-[11px]">
                            <div class="flex justify-between font-bold text-slate-600">
                                <span>HP / Mobile</span>
                                <span class="font-black text-slate-900 tabular-nums">${I}% (${c})</span>
                            </div>
                            <div class="flex justify-between font-bold text-slate-600">
                                <span>Tablet / iPad</span>
                                <span class="font-black text-slate-900 tabular-nums">${E}% (${g})</span>
                            </div>
                            <div class="flex justify-between font-bold text-slate-600">
                                <span>PC / Laptop</span>
                                <span class="font-black text-slate-900 tabular-nums">${W}% (${y})</span>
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
                        ${w.length===0?'<p class="text-xs text-slate-400 font-medium py-3 text-center">Belum ada data merk perangkat tercatat.</p>':`
                            <div class="space-y-2.5 tabular-nums">
                                ${w.map(e=>{const a=Math.max(4,Math.round(e.count/V*100));return`
                                        <div class="space-y-1">
                                            <div class="flex items-center justify-between text-xs">
                                                <span class="font-bold text-slate-900 truncate">${_(e.label)}</span>
                                                <span class="font-black text-indigo-700 whitespace-nowrap">${e.count}x (${a}%)</span>
                                            </div>
                                            <div class="h-1.5 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-indigo-600 rounded-full" style="width:${a}%"></div></div>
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
                        ${j.length===0?'<p class="text-xs text-slate-400 font-medium py-3 text-center">Belum ada data model perangkat tercatat.</p>':`
                            <div class="space-y-2.5 tabular-nums">
                                ${j.map(e=>{const a=Math.max(4,Math.round(e.count/S*100)),h=[e.category,e.os].filter(Boolean).join(" · ");return`
                                        <div class="space-y-1">
                                            <div class="flex items-center justify-between gap-2 text-xs">
                                                <span class="font-bold text-slate-900 truncate">${_(e.label)} ${h?`<span class="font-medium text-slate-400">&middot; ${_(h)}</span>`:""}</span>
                                                <span class="font-black text-sky-700 whitespace-nowrap shrink-0">${e.count}x (${a}%)</span>
                                            </div>
                                            <div class="h-1.5 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-sky-600 rounded-full" style="width:${a}%"></div></div>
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
                    ${N.length===0?`
                        <p class="text-xs text-slate-400 font-medium py-3 text-center">Belum ada data lokasi kecamatan/kota tercatat pada rentang waktu ini.</p>
                    `:`
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 tabular-nums">
                            ${N.map(e=>{const a=Math.max(4,Math.round(e.count/f*100));return`
                                    <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                                        <div class="flex items-center justify-between gap-2 text-xs">
                                            <span class="font-black text-slate-900 truncate">${_(e.label)}</span>
                                            <span class="font-black text-rose-700 whitespace-nowrap shrink-0">${e.count}x (${a}%)</span>
                                        </div>
                                        <div class="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                                            <div class="h-full bg-rose-500 rounded-full" style="width:${a}%"></div>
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
                            <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 tabular-nums">${G.length} Perangkat</span>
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
                                ${G.length===0?`
                                    <tr>
                                        <td colspan="7" class="py-8 text-center text-slate-400">
                                            <i class="fa-solid fa-users-viewfinder text-3xl mb-2 text-slate-300"></i>
                                            <p class="font-bold text-xs">Belum ada log pengunjung tercatat pada filter ini.</p>
                                        </td>
                                    </tr>
                                `:G.map((e,a)=>{const h=e.lastRole==="kasir"?'<span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-black">Kasir POS</span>':e.lastRole==="owner"?'<span class="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-black">Owner</span>':'<span class="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-black">Pelanggan</span>',D=te-Number(e.lastSeen||0)<=15*60*1e3,Z=e.lastSeen?new Date(e.lastSeen).toLocaleString("id-ID",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}):"-",Y=e.locationLabel||[e.district?`Kec. ${e.district}`:"",e.city||""].filter(Boolean).join(", ")||"Belum terdeteksi",H=e.deviceCategory||(e.device==="tablet"?"Tablet":e.device==="mobile"?"HP":"PC / Laptop"),U=e.deviceModel||e.platformLabel||H,q=[H,e.deviceBrand,e.osLabel,e.browserLabel].filter(Boolean).join(" · ");return`
                                        <tr class="hover:bg-slate-50 transition">
                                            <td class="py-3 px-3.5 text-center font-bold text-slate-400">${a+1}</td>
                                            <td class="py-3 px-3.5 font-mono text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                                                <span class="w-2 h-2 rounded-full ${D?"bg-emerald-500":"bg-slate-300"}"></span>
                                                <span>${_(String(e.visitorId||"").slice(0,14))}</span>
                                            </td>
                                            <td class="py-3 px-3.5 font-bold text-slate-800">
                                                <span class="inline-flex items-center gap-1.5">
                                                    <i class="fa-solid fa-location-dot text-rose-500 text-[10px]"></i>
                                                    <span>${_(Y)}</span>
                                                </span>
                                            </td>
                                            <td class="py-3 px-3.5">
                                                <p class="font-bold text-slate-900 leading-tight">${_(U)}</p>
                                                <p class="text-[10px] text-slate-500 font-medium mt-0.5">${_(q)}</p>
                                            </td>
                                            <td class="py-3 px-3.5">${h}</td>
                                            <td class="py-3 px-3.5 text-center font-black text-slate-900">${Number(e.visitCount||1)}x</td>
                                            <td class="py-3 px-3.5 text-right text-slate-500 font-bold">${Z}</td>
                                        </tr>
                                    `}).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
                </div>
            </div>
        </div>
    `};window.renderPanelOjol=window.renderPanelAnalitik;window.setAnalyticsRange=t=>{window._analyticsFilterRange=t||"hari-ini",window.renderPanelAnalitik(!1)};window.filterAnalyticsMode=t=>{window._analyticsFilterMode=t||"all",window.renderPanelAnalitik(!1)};window.exportAppAnalyticsCSV=()=>{const t=window._analyticsFilterRange||"hari-ini",r=window.buildAnalyticsRangeDateKeys(t),u=window._cachedAnalyticsDaily||{};let i=`Tanggal,Total Kunjungan,Pengunjung Unik,Self-Order Pelanggan,Kasir POS,Master Owner,HP/Mobile,Tablet,PC/Desktop,Merk Perangkat,Tipe/Model,Sebaran Lokasi (Kecamatan & Kota)
`;r.forEach(v=>{const c=u[v]||{},g=c.visitors&&typeof c.visitors=="object"?Object.keys(c.visitors).length:Number(c.uniqueCount||0),y=c.deviceBrands&&typeof c.deviceBrands=="object"?Object.values(c.deviceBrands).map(n=>`${n?.label||"-"} (${n?.count||0})`).join("; "):"-",k=c.deviceModels&&typeof c.deviceModels=="object"?Object.values(c.deviceModels).map(n=>`${n?.label||"-"} (${n?.count||0})`).join("; "):"-",x=c.locations&&typeof c.locations=="object"?Object.values(c.locations).map(n=>`${n?.label||"-"} (${n?.count||0})`).join("; "):"-";i+=`"${v}",${Number(c.totalVisits||0)},${g},${Number(c.customerViews||0)},${Number(c.kasirViews||0)},${Number(c.ownerViews||0)},${Number(c.mobileVisits||0)},${Number(c.tabletVisits||0)},${Number(c.desktopVisits||0)},"${String(y).replace(/"/g,'""')}","${String(k).replace(/"/g,'""')}","${String(x).replace(/"/g,'""')}"
`});const b=new Blob([i],{type:"text/csv;charset=utf-8;"}),o=URL.createObjectURL(b),m=document.createElement("a");m.href=o,m.download=`Analitik_Aplikasi_Mainstay_${new Date().toISOString().slice(0,10)}.csv`,document.body.appendChild(m),m.click(),document.body.removeChild(m),URL.revokeObjectURL(o)};window.onChangeOjolCommMode=t=>{const r=document.getElementById(`comm-mode-${t}`)?.value||"persen",u=document.getElementById(`comm-pct-wrap-${t}`),i=document.getElementById(`comm-nom-wrap-${t}`);u&&u.classList.toggle("hidden",r==="nominal"),i&&i.classList.toggle("hidden",r==="persen"),window.updateOjolCommPreview(t)};window.updateOjolCommPreview=t=>{const r=document.getElementById(`comm-mode-${t}`)?.value||"persen",u=Number(document.getElementById(`comm-pct-${t}`)?.value||0),i=Number(document.getElementById(`comm-nom-${t}`)?.value||0),b=document.getElementById(`label-comm-${t}`);b&&(b.innerText=window.formatOjolCommissionLabel({mode:r,percent:u,nominal:i}))};window.bukaModalKomisiOjol=()=>{document.getElementById("modal-ojol-komisi")?.remove();const t=window.getOjolCommissions(),r=typeof window.getCustomOrderSources=="function"?window.getCustomOrderSources():[],b=`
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
                    ${[{key:"grabfood",name:"GrabFood",icon:"fa-motorcycle",textCls:"text-emerald-700",iconCls:"text-emerald-600"},{key:"gofood",name:"GoFood",icon:"fa-bag-shopping",textCls:"text-rose-700",iconCls:"text-rose-600"},{key:"shopeefood",name:"ShopeeFood",icon:"fa-bowl-food",textCls:"text-orange-700",iconCls:"text-orange-600"},...r.filter(o=>o&&o.id).map(o=>({key:String(o.id),name:`${String(o.name||o.id)} (${String(o.code||"KST").toUpperCase()})`,icon:o.isOjol?"fa-motorcycle":"fa-tag",textCls:"text-slate-700",iconCls:"text-slate-600"})),{key:"biasa",name:"Kasir & Self-Order",icon:"fa-cash-register",textCls:"text-blue-700",iconCls:"text-blue-600"}].map(o=>{const m=window.normalizeOjolCommissionRule(t[o.key],o.key==="grabfood"||o.key==="gofood"||o.key==="shopeefood"?20:0),v=window.formatOjolCommissionLabel(m);return`
            <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div class="flex items-center justify-between gap-2">
                    <span class="font-black text-slate-800 text-xs flex items-center gap-1.5">
                        <i class="fa-solid ${o.icon} ${o.iconCls}"></i>
                        <span>${o.name.replace(/[<>&"']/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;","'":"&#39;"})[c])}</span>
                    </span>
                    <span id="label-comm-${o.key}" class="${o.textCls} font-black text-[11px] bg-white px-2 py-0.5 rounded-lg border border-slate-200 tabular-nums">${v}</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                        <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Kategori Komisi</label>
                        <select id="comm-mode-${o.key}" onchange="window.onChangeOjolCommMode('${o.key}')" class="w-full px-2.5 py-2 rounded-xl bg-white border border-slate-200 text-[11px] font-black text-slate-800 outline-none focus:border-orange-500">
                            <option value="persen" ${m.mode==="persen"?"selected":""}>Persen (%)</option>
                            <option value="nominal" ${m.mode==="nominal"?"selected":""}>Nominal (Rp)</option>
                            <option value="keduanya" ${m.mode==="keduanya"?"selected":""}>Keduanya (% + Rp)</option>
                        </select>
                    </div>
                    <div id="comm-pct-wrap-${o.key}" class="${m.mode==="nominal"?"hidden":""}">
                        <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Persentase (%)</label>
                        <div class="relative">
                            <input type="number" id="comm-pct-${o.key}" min="0" max="60" step="0.5" value="${m.percent}" oninput="window.updateOjolCommPreview('${o.key}')" class="w-full pl-2.5 pr-7 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black text-slate-800 outline-none focus:border-orange-500 tabular-nums">
                            <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">%</span>
                        </div>
                    </div>
                    <div id="comm-nom-wrap-${o.key}" class="${m.mode==="persen"?"hidden":""}">
                        <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Nominal / Order</label>
                        <div class="relative">
                            <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">Rp</span>
                            <input type="number" id="comm-nom-${o.key}" min="0" step="100" value="${m.nominal}" oninput="window.updateOjolCommPreview('${o.key}')" class="w-full pl-8 pr-2.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black text-slate-800 outline-none focus:border-orange-500 tabular-nums">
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
    `;document.body.insertAdjacentHTML("beforeend",b)};window.simpanKomisiOjolDariModal=()=>{const t=(i,b)=>{const o=document.getElementById(`comm-mode-${i}`)?.value||"persen",m=Math.max(0,Number(document.getElementById(`comm-pct-${i}`)?.value??b)||0),v=Math.max(0,Math.round(Number(document.getElementById(`comm-nom-${i}`)?.value||0)||0));return window.normalizeOjolCommissionRule({mode:o,percent:m,nominal:v},b)},r=typeof window.getCustomOrderSources=="function"?window.getCustomOrderSources():[],u={grabfood:t("grabfood",20),gofood:t("gofood",20),shopeefood:t("shopeefood",20),biasa:t("biasa",0)};r.forEach(i=>{i&&i.id&&(u[String(i.id)]=t(String(i.id),0))}),localStorage.setItem("mainstay_ojol_commissions",JSON.stringify(u)),document.getElementById("modal-ojol-komisi")?.remove(),localStorage.getItem("mainstay_active_panel")==="panel-menu"&&typeof window.renderPanelMenu=="function"&&window.renderPanelMenu(),typeof window.tampilkanNotifikasi=="function"&&window.tampilkanNotifikasi("Pengaturan skema komisi platform berhasil diperbarui.","success")};
