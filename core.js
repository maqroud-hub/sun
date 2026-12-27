/* الحسابات الفلكية ومواقيت الصلاة (بدون واجهة) */
(function(g){
const R=Math.PI/180,DAY=864e5,wrap=x=>((x+180)%360+360)%360-180;
const sin=d=>Math.sin(d*R),cos=d=>Math.cos(d*R),clamp=x=>Math.max(-1,Math.min(1,x));
/* موقع الشمس السريع (معادلات NOAA) */
function sun(t){
 const j=(t/DAY+2440587.5-2451545)/36525,L=280.46646+j*(36000.76983+j*.0003032),M=357.52911+j*(35999.05029-.0001537*j);
 const e=.016708634-j*(.000042037+.0000001267*j);
 const C=sin(M)*(1.914602-j*(.004817+.000014*j))+sin(2*M)*(.019993-.000101*j)+sin(3*M)*.000289;
 const om=125.04-1934.136*j,lam=L+C-.00569-.00478*sin(om),ep=23+(26+(21.448-j*46.815)/60)/60+.00256*cos(om);
 const dec=Math.asin(sin(ep)*sin(lam))/R,y=Math.tan(ep/2*R)**2;
 const eot=4/R*(y*sin(2*L)-2*e*sin(M)+4*e*y*sin(M)*cos(2*L)-.5*y*y*sin(4*L)-1.25*e*e*sin(2*M));
 return{lat:dec,lon:wrap(180-((t%DAY)/6e4+eot)/4)}}
const dist=(a,b,c,d)=>Math.acos(clamp(sin(a)*sin(c)+cos(a)*cos(c)*cos(b-d)))/R;
const alt=(p,la,lo)=>90-dist(p.lat,p.lon,la,lo);
/* طرق الحساب: [الاسم، زاوية الفجر، زاوية المغرب، دقائق تضاف للمغرب] */
const Q=['أم القرى',18.5],K=['جامعة كراتشي',18],N=['أمريكا الشمالية ISNA',15];
const METHOD={EG:['الهيئة المصرية للمساحة',19.5],KW:['الكويت',18],QA:['قطر',18],AE:['الإمارات',18.2],JO:['الأردن',18],MA:['المغرب',19,0,5],DZ:['الجزائر',18,0,3],TN:['تونس',18],TR:['رئاسة الشؤون الدينية التركية',18,0,7],IR:['جامعة طهران',17.7,4.5],PK:K,IN:K,BD:K,AF:K,ID:['وزارة الشؤون الدينية الإندونيسية',20],SG:['مجلس سنغافورة الإسلامي',20],MY:['جاكيم الماليزية',18],RU:['روسيا',16],FR:['مسلمو فرنسا',12],US:N,CA:N,PT:['لشبونة',18,0,3]};
const method=c=>METHOD[c]||Q;
const F={},O={};
/* المغرب على غرينتش دائمًا منذ 20 سبتمبر 2026 (قد لا تعرفه الأجهزة القديمة) */
const GMT=Date.UTC(2026,8,20,1);
function off(z,t){if(t>=GMT&&(z==='Africa/Casablanca'||z==='Africa/El_Aaiun'))return 0;const h=Math.floor(t/9e5),k=z+h;if(k in O)return O[k];
 const f=F[z]||(F[z]=new Intl.DateTimeFormat('en-US',{timeZone:z,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}));
 const p={};for(const q of f.formatToParts(h*9e5))p[q.type]=+q.value;
 return O[k]=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-h*9e5}
/* مواقيت يوم محلي (d: إزاحة بالأيام) */
function times(c,t,d=0){
 const la=c[3],lo=c[4],z=c[5],m=method(c[0]),o=off(z,t),day=Math.floor((t+o)/DAY)+d;
 let n=day*DAY+DAY/2-off(z,day*DAY+DAY/2-o);
 for(let i=0;i<3;i++)n-=wrap(lo-sun(n).lon)*240e3;
 const ev=(a,s)=>{let x=n;for(let i=0;i<5;i++){const p=sun(x),h=(sin(a)-sin(la)*sin(p.lat))/(cos(la)*cos(p.lat));
   if(Math.abs(h)>1)return NaN;x+=wrap(s*Math.acos(h)/R-wrap(lo-p.lon))*240e3}return x};
 const rise=ev(-.833,-1),set=ev(-.833,1);let est=false,fajr=ev(-m[1],-1);
 if(isNaN(fajr)||fajr>rise){est=true;fajr=rise-(DAY-(set-rise))*m[1]/60}
 let mag=m[2]?ev(-m[2],1):set;if(isNaN(mag))mag=set;
 return{fajr,rise,noon:n,set,mag:mag+(m[3]||0)*6e4,est}}
function next(c,t,k,g=0){for(let d=-1;d<3;d++){const x=times(c,t,d);if(x[k]>=t-g)return x[k]}return NaN}
/* النجوم: [الاسم، المطلع المستقيم بالساعات، الميل، اللمعان، اللون] إحداثيات J2000 */
const STARS=[['الشعرى اليمانية',6.75248,-16.7161,-1.46,'#cfe2ff'],['سهيل',6.39920,-52.6957,-.74,'#fff6e0'],['رجل القنطور',14.66014,-60.8340,-.27,'#ffefc4'],['السماك الرامح',14.26102,19.1824,-.05,'#ffc98a'],['النسر الواقع',18.61565,38.7837,.03,'#d6e6ff'],['العيوق',5.27816,45.9980,.08,'#ffeeb8'],['رجل الجبار',5.24230,-8.2016,.13,'#bcd6ff'],['الشعرى الشامية',7.65503,5.2250,.34,'#fff8e8'],['منكب الجوزاء',5.91953,7.4071,.5,'#ff9e6b'],['آخر النهر',1.62857,-57.2368,.46,'#bcd6ff'],['النسر الطائر',19.84639,8.8683,.77,'#f2f6ff'],['نير الصليب',12.44331,-63.0991,.76,'#bcd6ff'],['الدبران',4.59868,16.5093,.86,'#ffb37a'],['السماك الأعزل',13.41988,-11.1613,.97,'#bcd6ff'],['قلب العقرب',16.49013,-26.4320,1.06,'#ff8658'],['رأس التوأم المؤخر',7.75526,28.0262,1.14,'#ffd09a'],['فم الحوت',22.96085,-29.6222,1.16,'#e6f0ff'],['ذنب الدجاجة',20.69053,45.2803,1.25,'#e6f0ff'],['قلب الأسد',10.13953,11.9672,1.39,'#cfe0ff'],['الثريا',3.79,24.1167,1.6,'#cfe0ff'],['نجم القطب (الجدي)',2.53030,89.2641,1.98,'#fff3d0']];
const PLANETS=[['الزهرة','Venus','#fff0b8'],['المشتري','Jupiter','#f3c08a'],['المريخ','Mars','#ff6a4a'],['زحل','Saturn','#ecd58f'],['عطارد','Mercury','#c9c4bb']];
function sky(t){const A=g.Astronomy,T=A.MakeTime(new Date(t)),st=A.SiderealTime(T),rot=A.Rotation_EQJ_EQD(T);
 const sub=v=>{const e=A.EquatorFromVector(A.RotateVector(rot,v));return{lat:e.dec,lon:wrap(15*(e.ra-st))}};
 const body=b=>sub(A.GeoVector(b,T,true));
 return{sun:body('Sun'),moon:{...body('Moon'),phase:A.MoonPhase(T),lit:A.Illumination('Moon',T).phase_fraction},
  planets:PLANETS.map(p=>({name:p[0],col:p[2],mag:A.Illumination(p[1],T).mag,...body(p[1])})),
  stars:STARS.map(s=>({name:s[0],col:s[4],mag:s[3],...sub(A.VectorFromSphere(new A.Spherical(s[2],s[1]*15,1),T))}))}}
g.Core={sun,alt,dist,wrap,times,next,off,method,sky};
})(typeof window==='undefined'?globalThis:window);
