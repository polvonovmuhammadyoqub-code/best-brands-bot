/* Kiyinish xonasi: 3D maneken. Kiyim tanlansa maneken kiyib ko'rsatadi, barmoq bilan 360° aylanadi.
   Kiyim shakli mahsulot turidan va nomidan olinadi, rangi mahsulot rangidan. Admin yangi kiyim qo'shsa, u ham ko'rinadi. */
import {TANA,prof,QOL,OYOQ,odam} from './odam.js?v=3';
const BB=window.BB, $=i=>document.getElementById(i);
if(BB&&$('kiyin'))kiyin();

function kiyin(){
const {t,som,esc,byId,bori,add,toast,fly}=BB, ITEMS=BB.ITEMS;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sahna=null;

/* ---------- qaysi kiyim qanday ko'rinadi ---------- */
function uslub(p){const s=(p.id+' '+p.nom).toLowerCase().replace(/[‘’'`ʻʼ]/g,'');
  if(p.turi==='ustki'){const k=/trench/.test(s)?'trench':/palto|coat|plash/.test(s)?'coat':/bomber/.test(s)?'bomber':/blazer|pidjak|kostyum|jaket/.test(s)?'blazer':'jacket';
    return {slot:'ustki',k,mat:k==='jacket'&&/charm|kosuxa|kozha/.test(s)?'leather':k==='bomber'?'nylon':k==='trench'?'gabardine':'wool'}}
  if(p.turi==='yengil'){const k=/vodolazka|gorlo/.test(s)?'turtle':/polo/.test(s)?'polo':/futbolka|tee|mayka/.test(s)?'tee':/svitshot|hudi|hoodie/.test(s)?'sweat':/sviter|kardigan|jemper/.test(s)?'knit':'sweat';
    return {slot:'ichki',k,mat:k==='knit'||k==='turtle'||k==='polo'?'knit':'cotton'}}
  if(p.turi==='shim'){const k=/jinsi|jeans|denim/.test(s)?'jeans':/keng|wide|palazzo/.test(s)?'wide':'trousers';return {slot:'shim',k,mat:k==='jeans'?'denim':'wool'}}
  if(p.turi==='poyabzal'){const k=/lofer|loafer|mokasin/.test(s)?'loafer':/chelsi|botinka|boot|etik/.test(s)?'boot':/tufli|oxford|derbi/.test(s)?'derby':'sneaker';
    return {slot:'poyabzal',k,mat:k==='sneaker'?'sneaker':/zamsh/.test(s)?'suede':'leather'}}
  if(p.turi==='aksessuar'){const k=/sharf|scarf/.test(s)?'scarf':/kamar|belt|remen/.test(s)?'belt':/zoynak|glass|ochki/.test(s)?'glasses':/sumka|bag|portfel/.test(s)?'bag':null;
    return k&&{slot:'aks',k,mat:k==='scarf'?'knit':'leather'}}
  return null}
const U=Object.fromEntries(ITEMS.map(p=>[p.id,uslub(p)]).filter(x=>x[1]));
const SLOTS=[['ustki','Ustki kiyim'],['ichki','Ichki kiyim'],['shim','Shim'],['poyabzal','Poyabzal'],['aks','Aksessuar']].filter(([s])=>ITEMS.some(p=>U[p.id]?.slot===s));
const OBRAZ=[['Kuzgi klassika',['palto-tuya','vodolazka-jigar','shim-kulrang','chelsi-qora','sharf-jun']],
  ['Ofis',['blazer-kok','futbolka-oq','shim-keng-bej','lofer-zamsh','kamar-charm']],
  ['Kundalik',['bomber-zaytun','futbolka-oq','jinsi-kok','krossovka-oq','kozoynak']],
  ['Kechki shahar',['kosuxa-qora',['futbolka-oq','Qora'],'shim-qora','chelsi-qora','kozoynak']],
  ['Bahor',['trench-bej','sviter-orma','jinsi-kok','krossovka-gum','sumka-konyak']]]
  .map(([n,L])=>[n,L.map(x=>Array.isArray(x)?x:[x]).filter(([i])=>U[i])]).filter(([,L])=>L.length>=3);

/* ---------- tanlov ---------- */
let look={ustki:null,ichki:null,shim:null,poyabzal:null,aks:[]},rang={},olcham={},slot=SLOTS[0]?.[0];
const on=id=>{const s=U[id]?.slot;return s==='aks'?look.aks.includes(id):look[s]===id};
const tanlangan=()=>[look.ustki,look.ichki,look.shim,look.poyabzal,...look.aks].filter(Boolean);
const rangi=id=>{const p=byId[id];return p.ranglar.find(r=>r[0]===rang[id])||p.ranglar[0]};
function kiy(id,force){const s=U[id].slot;
  if(s==='aks'){const i=look.aks.indexOf(id);if(i>=0&&!force)look.aks.splice(i,1);else if(i<0){look.aks=look.aks.filter(x=>U[x].k!==U[id].k);look.aks.push(id)}}
  else look[s]=look[s]===id&&!force?null:id;
  qayta()}
function obraz(L){look={ustki:null,ichki:null,shim:null,poyabzal:null,aks:[]};for(const [id,c] of L){if(c)rang[id]=c;const s=U[id].slot;if(s==='aks'){if(!look.aks.includes(id))look.aks.push(id)}else look[s]=id}qayta()}
obraz(OBRAZ[0]?.[1]||[]);

/* ---------- panel ---------- */
function drawTabs(){$('kTabs').innerHTML=SLOTS.map(([s,n])=>{const bor=s==='aks'?look.aks.length:look[s];return `<button role="tab" data-s="${s}" aria-selected="${s===slot}">${t(n)}${bor?'<i aria-hidden="true"></i>':''}</button>`}).join('')}
function drawOpts(){$('kOpts').innerHTML=ITEMS.filter(p=>U[p.id]?.slot===slot).map(p=>{const yoq=!bori(p).length;
  return `<button class="kop" data-id="${p.id}" aria-pressed="${on(p.id)}"${yoq?' disabled':''} aria-label="${esc(t(p.nom)+', '+som(p.narx)+(yoq?', '+t('Sotuvda yo‘q'):''))}"><img src="${p.surat}" alt="" loading="lazy" decoding="async"><span>${esc(t(p.nom))}</span><b>${yoq?t('Sotuvda yo‘q'):som(p.narx)}</b></button>`}).join('')}
function drawLooks(){$('kLooks').innerHTML=OBRAZ.map(([n,L],i)=>`<button data-o="${i}" aria-pressed="${L.every(([id,c])=>on(id)&&(!c||rangi(id)[0]===c))&&tanlangan().length===L.length}">${t(n)}</button>`).join('');$('kLooksW').hidden=!OBRAZ.length}
function drawSum(){const L=tanlangan(),jami=L.reduce((s,id)=>s+byId[id].narx,0);
  $('kLines').innerHTML=L.map(id=>{const p=byId[id],B=bori(p);if(B.length===1)olcham[id]=B[0];if(!B.includes(olcham[id]))delete olcham[id];
    return `<div class="kln" data-id="${id}"><img src="${p.surat}" alt=""><div class="kli"><h3>${esc(t(p.nom))}</h3><p>${som(p.narx)}</p>
    ${p.ranglar.length>1?`<div class="ksw">${p.ranglar.map(([n,c])=>`<button style="background:${c}" data-c="${esc(n)}" aria-pressed="${rangi(id)[0]===n}" aria-label="${esc(t(n))}"></button>`).join('')}</div>`:''}</div>
    <label class="ksz"><span class="sr">${t('O‘lcham')}</span><select data-z aria-label="${esc(t('O‘lcham')+': '+t(p.nom))}"><option value="">${t('O‘lcham')}</option>${B.map(z=>`<option${olcham[id]===z?' selected':''}>${esc(z)}</option>`).join('')}</select></label>
    <button class="kx" data-x aria-label="${esc(t('Olib tashlash')+': '+t(p.nom))}">×</button></div>`}).join('')||`<p class="kbo">${t('Hali hech narsa kiyilmagan')}</p>`;
  $('kJami').textContent=som(jami);$('kAdd').disabled=!L.length;$('kErr').textContent=''}
function qayta(){drawTabs();drawOpts();drawLooks();drawSum();sahna?.kiyintir(look,rangi)}
drawTabs();drawOpts();drawLooks();drawSum();

$('kTabs').onclick=e=>{const b=e.target.closest('[data-s]');if(b){slot=b.dataset.s;drawTabs();drawOpts();$('kOpts').scrollLeft=0}};
$('kOpts').onclick=e=>{const b=e.target.closest('[data-id]');if(b)kiy(b.dataset.id)};
$('kLooks').onclick=e=>{const b=e.target.closest('[data-o]');if(b){obraz(OBRAZ[b.dataset.o][1]);sahna?.burilish(.5)}};
$('kLines').onclick=e=>{const l=e.target.closest('.kln');if(!l)return;const id=l.dataset.id;
  if(e.target.closest('[data-x]'))kiy(id);else{const c=e.target.closest('[data-c]');if(c){rang[id]=c.dataset.c;qayta()}}};
$('kLines').onchange=e=>{const l=e.target.closest('.kln');if(l&&e.target.matches('[data-z]')){olcham[l.dataset.id]=e.target.value;e.target.removeAttribute('aria-invalid');$('kErr').textContent=''}};
$('kAdd').onclick=()=>{const L=tanlangan(),yoq=L.filter(id=>!olcham[id]);
  if(yoq.length){$('kErr').textContent=t('Har bir kiyimga o‘lcham tanlang.');for(const id of yoq)$('kLines').querySelector(`.kln[data-id="${CSS.escape(id)}"] select`)?.setAttribute('aria-invalid','true');$('kLines').querySelector('[aria-invalid] ')?.focus();return}
  for(const id of L)add(id,olcham[id],rangi(id)[0]);fly(byId[L[0]].surat,$('kStage').getBoundingClientRect());toast(t('Obraz savatga qo‘shildi: {} ta kiyim',L.length))};
/* mahsulot oynasidan: "Manekenda ko'rish" */
const mb=document.createElement('button');mb.className='btn outline';mb.id='pMan';mb.textContent=t('Manekenda ko‘rish');$('pAsk').after(mb);
BB.onP=id=>{mb.hidden=!U[id];mb.textContent=t('Manekenda ko‘rish')};
mb.onclick=()=>{const id=BB.cur().id;$('pd').close();if(!on(id))kiy(id);slot=U[id].slot;drawTabs();drawOpts();$('kiyin').scrollIntoView({behavior:calm?'auto':'smooth'})};
BB.hook.push(()=>{drawTabs();drawOpts();drawLooks();drawSum();sahna?.matn()});

/* ---------- 3D sahna: sahifada ko'ringanda yuklanadi ---------- */
new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();
  import('three').then(T=>{sahna=Sahna(T);sahna.kiyintir(look,rangi)}).catch(err=>{console.warn(err);zaxira()})},{rootMargin:'700px'}).observe($('kiyin'));
function zaxira(){$('kStage').classList.add('flat');$('kLoad').textContent=t('3D ko‘rinish bu qurilmada ochilmadi. Tanlangan kiyimlar suratda.');
  const d=()=>{$('kFlat').innerHTML=tanlangan().map(id=>`<img src="${byId[id].surat}" alt="${esc(t(byId[id].nom))}">`).join('')};d();sahna={kiyintir:d,burilish(){},matn(){}}}

function Sahna(THREE){
const V=THREE.Vector3, stage=$('kStage'), cv=$('kCv');
let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){zaxira();throw e}
R.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.75:2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.outputColorSpace=THREE.SRGBColorSpace;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.1,30);
/* yorug'lik: studiyadagidek, iliq asosiy chiroq va orqadan sovuq chiziq */
S.add(new THREE.HemisphereLight(0xfff4e2,0x2e2a1a,.8));
const key=new THREE.DirectionalLight(0xffe7c8,3.1);key.position.set(2.2,3.6,3.2);S.add(key);
key.castShadow=true;key.shadow.mapSize.set(innerWidth<700?1024:2048,innerWidth<700?1024:2048);Object.assign(key.shadow.camera,{left:-.75,right:.75,top:1.05,bottom:-1.05,near:1,far:9});key.shadow.bias=-.0004;key.shadow.normalBias=.012;key.shadow.radius=4;key.target.position.set(0,.9,0);S.add(key.target);
const soyala=g=>g.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=o.receiveShadow=true}});   // o'z-o'ziga soya: yeng tanaga, palto shimga
const rim=new THREE.DirectionalLight(0xcfe0ff,1.6);rim.position.set(-2.6,2.4,-2.8);S.add(rim);
const fill=new THREE.DirectionalLight(0xfff1dc,.7);fill.position.set(-3,1.2,2);S.add(fill);
const env=(()=>{const pm=new THREE.PMREMGenerator(R),e=new THREE.Scene(),g=new THREE.BoxGeometry(1,1,1);
  const box=(c,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,side:THREE.BackSide}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);e.add(m)};
  box(0x4a4632,0,0,0,12,8,12);
  for(const [x,y,z,sx,sy,sz,c] of [[0,3.9,0,5,.1,5,0xfff3df],[4,1,3,.1,3,3,0xffe9cc],[-4,1.5,-2,.1,2.5,4,0xdfe8ff]]){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);e.add(m)}
  const t=pm.fromScene(e,.04).texture;pm.dispose();return t})();
S.environment=env;

/* ---------- mato teksturalari (rasm yuklanmaydi, chiziladi) ---------- */
const TX={};
function tex(kind){if(TX[kind])return TX[kind];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  x.fillStyle='#f4f4f4';x.fillRect(0,0,256,256);const rnd=(a,b)=>a+Math.random()*(b-a);
  const noise=(n,a)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${rnd(.02,a)})`;x.fillRect(rnd(0,256),rnd(0,256),rnd(1,3),rnd(1,3))}};
  if(kind==='knit'){for(let r=0;r<256;r+=10)for(let k=0;k<256;k+=12){x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=2;x.beginPath();x.moveTo(k,r);x.lineTo(k+6,r+9);x.lineTo(k+12,r);x.stroke()}
    for(let k=0;k<256;k+=64){x.fillStyle='rgba(0,0,0,.08)';x.fillRect(k+26,0,3,256);x.fillRect(k+35,0,3,256)}noise(900,.06)}
  else if(kind==='denim'){for(let i=-256;i<256;i+=4){x.strokeStyle=`rgba(255,255,255,${rnd(.05,.22)})`;x.lineWidth=1.4;x.beginPath();x.moveTo(i,256);x.lineTo(i+256,0);x.stroke()}noise(2500,.12)}
  else if(kind==='gabardine'){for(let i=-256;i<256;i+=3){x.strokeStyle=`rgba(0,0,0,${rnd(.02,.07)})`;x.beginPath();x.moveTo(i,256);x.lineTo(i+256,0);x.stroke()}noise(800,.05)}
  else if(kind==='leather'||kind==='suede'){noise(5000,kind==='suede'?.1:.06);for(let i=0;i<60;i++){x.strokeStyle='rgba(0,0,0,.05)';x.beginPath();x.moveTo(rnd(0,256),rnd(0,256));x.lineTo(rnd(0,256),rnd(0,256));x.stroke()}}
  else if(kind==='nylon'){for(let r=0;r<256;r+=64){const g=x.createLinearGradient(0,r,0,r+64);g.addColorStop(0,'rgba(0,0,0,.02)');g.addColorStop(.5,'rgba(255,255,255,.03)');g.addColorStop(1,'rgba(0,0,0,.02)');x.fillStyle=g;x.fillRect(0,r,256,32)}noise(600,.04)}
  else{for(let i=0;i<256;i+=2){x.fillStyle=`rgba(0,0,0,${rnd(0,.05)})`;x.fillRect(0,i,256,1);x.fillRect(i,0,1,256)}noise(3000,.07)}
  const T=new THREE.CanvasTexture(c);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;return TX[kind]=T}
const QISM={wool:[.86,.0,.7],cotton:[.82,0,.6],knit:[.95,0,.9],denim:[.8,0,.5],gabardine:[.7,0,.5],nylon:[.42,0,.3],leather:[.36,0,.12],suede:[.9,0,.8],sneaker:[.55,0,.2]};
function mat(kind,hex,o={}){const [rough,met,sheen]=QISM[kind]||QISM.cotton;
  const m=new THREE.MeshPhysicalMaterial({color:new THREE.Color(hex),roughness:o.rough??rough,metalness:o.metal??met,map:o.plain?null:tex(kind==='sneaker'?'leather':kind),bumpMap:o.plain?null:tex(kind==='sneaker'?'leather':kind),bumpScale:kind==='knit'?2.2:.9,
    sheen:sheen,sheenRoughness:.6,sheenColor:new THREE.Color(hex).lerp(new THREE.Color('#ffffff'),.35),clearcoat:kind==='leather'?.35:0,clearcoatRoughness:.4,envMapIntensity:.7,side:THREE.DoubleSide});
  return m}
const shade=(hex,k)=>'#'+new THREE.Color(hex).multiplyScalar(k).getHexString();

/* ---------- geometriya: halqalardan naycha ---------- */
function sweep(rings,{seg=30,tile=.07,cap0=false,cap1=false,fold=0,fw=null}={}){
  const n=rings.length,pos=[],nor=[],uv=[],idx=[];let len=0,prev=null;
  const mx=Math.max(...rings.map(r=>Math.max(r.rx,r.rz))),ur=Math.max(1,Math.round(Math.PI*2*mx/tile));
  const C=[];
  for(let i=0;i<n;i++){const r=rings[i],c=new V(...r.c),a=new V(...rings[Math.max(0,i-1)].c),b=new V(...rings[Math.min(n-1,i+1)].c);
    const tg=b.sub(a).normalize(),side=new V(...(r.s||[1,0,0]));side.sub(tg.clone().multiplyScalar(side.dot(tg))).normalize();const up=new V().crossVectors(tg,side);
    if(prev)len+=c.distanceTo(prev);prev=c;C.push([c,side,up,r]);
    for(let j=0;j<=seg;j++){const an=j/seg*Math.PI*2,ca=Math.cos(an),sa=Math.sin(an);
      pos.push(c.x+side.x*ca*r.rx+up.x*sa*r.rz,c.y+side.y*ca*r.rx+up.y*sa*r.rz,c.z+side.z*ca*r.rx+up.z*sa*r.rz);
      const nn=side.clone().multiplyScalar(ca/r.rx).add(up.clone().multiplyScalar(sa/r.rz)).normalize();nor.push(nn.x,nn.y,nn.z);uv.push(j/seg*ur,len/tile)}}
  for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const cap=(i,dir)=>{const [c,,,r]=C[i],o=pos.length/3,a=i===0?new V(...rings[1].c).sub(c):c.clone().sub(new V(...rings[n-2].c));a.normalize();
    pos.push(c.x,c.y,c.z);nor.push(-a.x*dir,-a.y*dir,-a.z*dir);uv.push(0,0);for(let j=0;j<seg;j++)idx.push(o,i*(seg+1)+j,i*(seg+1)+j+1)};
  if(cap0)cap(0,1);if(cap1)cap(n-1,-1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  /* uchburchak yo'nalishi normal bilan bir xil bo'lsin */
  const P=i=>new V(pos[i*3],pos[i*3+1],pos[i*3+2]),f=new V().crossVectors(P(idx[1]).sub(P(idx[0])),P(idx[2]).sub(P(idx[0])));
  if(f.dot(new V(nor[idx[0]*3],nor[idx[0]*3+1],nor[idx[0]*3+2]))<0){for(let i=0;i<idx.length;i+=3){const k=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=k}g.setIndex(idx)}
  /* mato burmalari: faqat tashqariga, pastga tomon sal chuqurroq (tekis naycha multikdek ko'rinmasin) */
  if(fold){const P=g.attributes.position;for(let i=0;i<n;i++){const r=rings[i],rr=(r.rx+r.rz)/2,ph=Math.sin(i*.55)*1.4,t=fw?fw(r,i/Math.max(1,n-1)):.55+.45*i/Math.max(1,n-1);if(t<=0)continue;
      for(let j=0;j<=seg;j++){const an=j/seg*Math.PI*2,v=.55*(.5+.5*Math.sin(6*an+ph))+.45*(.5+.5*Math.sin(11*an-ph*1.7+i*.4)),d=fold*rr*v*v*t,k=i*(seg+1)+j;
        P.setXYZ(k,P.getX(k)+nor[k*3]*d,P.getY(k)+nor[k*3+1]*d,P.getZ(k)+nor[k*3+2]*d)}}
    g.computeVertexNormals()}
  return g}
const lerp=(a,b,k)=>a+(b-a)*k, L3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
const mesh=(g,m,p)=>{const o=new THREE.Mesh(g,m);if(p)o.position.set(...p);return o};
const ball=(r,m,p,sc=[1,1,1])=>{const o=mesh(new THREE.SphereGeometry(r,28,20),m,p);o.scale.set(...sc);return o};

/* tana o'lchamlari (metr): oyoq tagi y=0 */
const clamp01=v=>Math.max(0,Math.min(1,v));
const c01=v=>Math.max(0,Math.min(1,v));
const FW={etak:r=>c01((1.16-r.c[1])/.28),yeng:(r,k)=>c01((k-.3)/.7),poch:r=>c01((.82-r.c[1])/.4)};   // burma qayerda: etakda, yeng uchida, tizzadan pastda
/* yelka ustida teri ko'rinmasin: 1.49 atrofida kiyim sal kengroq; ustki kiyim belda shim ustidan o'tsin */
const YELKA=[[1.38,0],[1.43,.02],[1.46,.05],[1.49,.068],[1.515,.05],[1.535,.014],[1.56,0]];
const yelka=y=>{for(let i=1;i<YELKA.length;i++)if(y<=YELKA[i][0]){const a=YELKA[i-1],b=YELKA[i];return y<a[0]?0:a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])}return 0};
const torso=(ys,d,ext=()=>0,hip=0)=>ys.map(y=>{const [rx,rz]=prof(hip?Math.max(y,.95):y),e=ext(y)+(hip?.014*c01((1.13-y)/.08):0),sh=yelka(y);return {c:[0,y,0],rx:rx+d+e+sh,rz:rz+d+e*.75+sh*.12}});
const qol=(s,d,to=1,fl=0)=>{const {S,E,W}=QOL(s),r=[];const pts=[[S,.054],[L3(S,E,.5),.047],[E,.04],[L3(E,W,.5),.036],[W,.029],[L3(W,QOL(s).H,.4),.031]];
  const tot=Math.min(5,4*to);for(let i=0;i<=Math.ceil(tot*2);i++){const u=Math.min(tot,i/2),k=Math.floor(u),f=u-k,a=pts[Math.min(5,k)],b=pts[Math.min(5,k+1)];
    const rr=lerp(a[1],b[1],f)+d+fl*(u/tot);r.push({c:L3(a[0],b[0],f),rx:rr,rz:rr,s:[0,0,1]})}
  if(!d)r.unshift({c:[.168*s,1.432,0],rx:.044,rz:.044,s:[0,0,1]});else{r[0].c=[r[0].c[0]-.006*s,r[0].c[1]-.012,0];r[0].rx=r[0].rz=.05+d*.8}return r};
const oyoq=(s,d,y1=.09,wide=0)=>{const L=OYOQ(s).filter(r=>r[0]>=y1-1e-6);const last=OYOQ(s).find(r=>r[0]<y1);
  if(L.at(-1)[0]>y1+1e-6){const a=L.at(-1);if(!last)L.push([y1,a[1],a[2],a[3]]);else{const k=(a[0]-y1)/(a[0]-last[0]);L.push([y1,lerp(a[1],last[1],k),lerp(a[2],last[2],k),lerp(a[3],last[3],k)])}}
  return L.map(([y,x,z,r])=>{const w=wide?Math.max(r+d,.068+(.95-y)*wide):r+d;return {c:[x+(w-r-d)*.25*Math.sign(s),y,z],rx:w,rz:w*.96}})};
const TOVON=s=>[[-.05,.026,.028,.034],[-.025,.034,.038,.042],[.025,.038,.034,.037],[.085,.04,.025,.027],[.135,.036,.018,.02],[.17,.022,.011,.014]].map(([z,rx,rz,cy])=>({c:[.1*s,cy,z],rx,rz}));
const oldi=(y,x,d)=>{const [rx,rz]=prof(y);return Math.sqrt(Math.max(0,1-(x/(rx+d))**2))*(rz+d)};

/* ---------- maneken: odam tanasi (alohida oqimda hisoblanadi) ---------- */
const turn=new THREE.Group();S.add(turn);
const teri=new THREE.MeshPhysicalMaterial({color:0xe7dccb,roughness:.42,sheen:.35,sheenColor:new THREE.Color(0xffffff),sheenRoughness:.5,clearcoat:.15,clearcoatRoughness:.5,envMapIntensity:.7});   // oddiy maneken rangi
const sochM=new THREE.MeshPhysicalMaterial({color:0x24170f,roughness:.72,sheen:1,sheenColor:new THREE.Color(0x7a5538),sheenRoughness:.35,envMapIntensity:.5});
const body=new THREE.Group();turn.add(body);const qism={'tovon-1':[],tovon1:[]};
const geo=d=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(d.pos,3));g.setIndex(new THREE.BufferAttribute(d.ind,1));g.computeVertexNormals();return g};
function tanaQoy(o){ich.add(new THREE.Mesh(geo(o.ich),ichM));body.add(new THREE.Mesh(geo(o.tana),teri),new THREE.Mesh(geo(o.bosh),teri));
  for(const q of o.qol)body.add(new THREE.Mesh(geo(q),teri));
  o.tovon.forEach((t,i)=>{const m=new THREE.Mesh(geo(t),teri);body.add(m);qism['tovon'+(i?1:-1)]=[m]});
  soyala(body);soyala(ich);korinish();$('kLoad').hidden=true;stage.classList.add('ready');wake()}
{const sifat=innerWidth<700?.85:1;let ok=false;const ozi=()=>{if(!ok){ok=true;setTimeout(()=>tanaQoy(odam(sifat)),30)}};
  try{const w=new Worker(new URL('./odam-ishchi.js?v=3',import.meta.url),{type:'module'});w.onmessage=e=>{if(!ok){ok=true;tanaQoy(e.data)}w.terminate()};w.onerror=ozi;w.postMessage({sifat});setTimeout(ozi,9000)}catch{ozi()}}
/* shim tanlanmasa: oddiy ichki shortik */
const ichM=mat('cotton','#3b3e42');
const ich=new THREE.Group();turn.add(ich);
/* aylanadigan taglik va soya */
const tag=mesh(new THREE.CylinderGeometry(.43,.45,.04,72),new THREE.MeshPhysicalMaterial({color:0x2a2412,roughness:.45,clearcoat:.5,clearcoatRoughness:.3}),[0,-.02,0]);tag.receiveShadow=true;turn.add(tag);
const halqa=mesh(new THREE.TorusGeometry(.432,.004,8,96),new THREE.MeshStandardMaterial({color:0xd0a550,metalness:.9,roughness:.3}),[0,0,0]);halqa.rotation.x=Math.PI/2;turn.add(halqa);
const soyaT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.6,'rgba(0,0,0,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const soya=mesh(new THREE.PlaneGeometry(.62,.5),new THREE.MeshBasicMaterial({map:soyaT,transparent:true,depthWrite:false}),[0,.002,.02]);soya.rotation.x=-Math.PI/2;turn.add(soya);
const pol=mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:soyaT,transparent:true,depthWrite:false,opacity:.8}),[0,-.041,0]);pol.rotation.x=-Math.PI/2;S.add(pol);

/* ---------- kiyimlar ---------- */
function yoqa(m,y,r,tube,tilt=.22){const o=mesh(new THREE.TorusGeometry(r,tube,12,48),m,[0,y,.012]);o.rotation.x=Math.PI/2-tilt;o.scale.set(1,.92,1);return o}
function tugma(g,m,y,x,d,r=.009){const z=oldi(y,x,d)+.004;g.add(ball(r,m,[x,y,z],[1,1,.45]))}
function chiziq(g,m,a,b,r=.003){const A=new V(...a),B=new V(...b),o=mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B),6),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new V(0,1,0),B.clone().sub(A).normalize());g.add(o);return o}
const oraliq=(a,b,n)=>Array.from({length:n},(_,i)=>lerp(a,b,i/(n-1)));
function yasa(id,hex){const u=U[id],g=new THREE.Group(),k=u.k,m=mat(u.mat,hex),q=mat(u.mat,shade(hex,.8));
  if(u.slot==='ichki'){const d={tee:.009,polo:.011,sweat:.016,knit:.022,turtle:.012}[k],hem={tee:.99,polo:.99,sweat:.955,knit:.95,turtle:.97}[k];g.userData.d=d;
    g.add(mesh(sweep(torso([hem,...TANA.map(r=>r[0]).filter(y=>y>hem&&y<1.52),1.52],d),{fold:.05,fw:FW.etak}),m));
    if(k==='turtle')g.add(mesh(sweep([{c:[0,1.49,.002],rx:.084,rz:.078},{c:[0,1.53,.002],rx:.074,rz:.072},{c:[0,1.6,.006],rx:.069,rz:.068},{c:[0,1.632,.008],rx:.068,rz:.067},{c:[0,1.642,.008],rx:.06,rz:.06}]),m));
    else g.add(mesh(sweep([{c:[0,1.505,.004],rx:.088+d,rz:.076+d},{c:[0,1.522,.002],rx:.076,rz:.072},{c:[0,1.532,.002],rx:.069,rz:.068}]),k==='tee'?m:q));
    if(k==='polo'){g.add(yoqa(q,1.53,.071,.013,.4));chiziq(g,q,[0,1.53,oldi(1.53,0,d)-.01],[0,1.36,oldi(1.36,0,d)+.002],.006);for(const y of [1.48,1.42])tugma(g,q,y,0,d+.004,.006)}
    if(k==='sweat'||k==='knit')g.add(mesh(sweep(torso([hem-.005,hem+.04],d+.005)),q));
    const long=k==='sweat'||k==='knit'||k==='turtle';
    for(const s of [-1,1]){const y1=ball(.054+d*.8,m,[.178*s,1.425,0],[1.12,.78,1]),y2=mesh(sweep(qol(s,d+.004,long?1.02:.42,long?0:.016),{fold:.1,fw:FW.yeng}),m);y1.userData.yeng=y2.userData.yeng=1;g.add(y1,y2);
      if(long&&k!=='turtle'){const {E,W}=QOL(s);g.add(Object.assign(mesh(sweep([{c:L3(E,W,.86),rx:.035+d,rz:.035+d,s:[0,0,1]},{c:W,rx:.033+d,rz:.033+d,s:[0,0,1]}]),q),{userData:{yeng:1}}))}}}
  if(u.slot==='ustki'){const d={jacket:.03,bomber:.032,blazer:.026,coat:.036,trench:.034}[k],hem={jacket:.985,bomber:.98,blazer:.84,coat:.56,trench:.52}[k];g.userData.d=d;
    const flare=y=>y<.93?(.93-y)*.12:0;
    const ys=[hem,...[.6,.7,.8,.88].filter(y=>y>hem),...TANA.map(r=>r[0]).filter(y=>y>Math.max(hem,.86)&&y<1.5),1.5];
    g.add(mesh(sweep(torso(ys,d,flare,1),{fold:.08,fw:FW.etak}),m));
    for(const s of [-1,1]){g.add(ball(.058+d*.8,m,[.176*s,1.428,0],[1.15,.84,1]));g.add(mesh(sweep(qol(s,d,1.08,.006),{fold:.11,fw:FW.yeng}),m))}
    if(k==='bomber'){g.add(mesh(sweep(torso([hem-.005,hem+.045],d+.006)),q));g.add(yoqa(q,1.505,.082,.018,.15));chiziq(g,new THREE.MeshStandardMaterial({color:0x9a9a94,metalness:.8,roughness:.35}),[0,hem+.04,oldi(hem+.04,0,d)+.003],[0,1.47,oldi(1.47,0,d)+.003],.0035);
      for(const s of [-1,1]){const {W}=QOL(s);g.add(mesh(sweep([{c:L3(QOL(s).E,W,.85),rx:.044+d,rz:.044+d,s:[0,0,1]},{c:L3(W,QOL(s).H,.12),rx:.04+d,rz:.04+d,s:[0,0,1]}]),q))}}
    if(k==='jacket'){g.add(yoqa(m,1.5,.09,.02,.3));const z=new THREE.MeshStandardMaterial({color:0xc8c8c2,metalness:.9,roughness:.25});
      chiziq(g,z,[-.075,1.43,oldi(1.43,-.075,d)+.003],[.045,1.0,oldi(1.0,.045,d)+.003],.0035);chiziq(g,z,[.12,1.25,oldi(1.25,.12,d)+.002],[.15,1.12,oldi(1.12,.15,d)+.002],.0025);
      g.add(mesh(sweep(torso([hem-.004,hem+.03],d+.005)),q))}
    if(k==='blazer'||k==='coat'||k==='trench'){const lp=k==='blazer'?1.17:1.22;
      for(const s of [-1,1]){const a=[.012*s,lp,0],b=[.105*s,1.46,0];a[2]=oldi(a[1],a[0],d)+.002;b[2]=oldi(b[1],b[0],d)+.004;
        const A=new V(...a),B=new V(...b),len=A.distanceTo(B),pl=mesh(new THREE.BoxGeometry(.055,len,.006),q);pl.position.copy(A).add(B).multiplyScalar(.5);
        pl.quaternion.setFromUnitVectors(new V(0,1,0),B.clone().sub(A).normalize());pl.rotateY(-.25*s);pl.translateX(.022*s);g.add(pl)}
      chiziq(g,q,[0,lp,oldi(lp,0,d)+.002],[0,hem+.01,oldi(Math.max(hem,.9),0,d)+flare(hem)+.003],.0028);
      g.add(yoqa(m,1.505,.088,.02,.35));
      const bm=new THREE.MeshPhysicalMaterial({color:new THREE.Color(shade(hex,.55)),roughness:.3,clearcoat:.6});
      if(k==='blazer')for(const y of [1.11,1.03])tugma(g,bm,y,0,d);
      if(k==='coat')for(const y of [1.17,1.06,.95])tugma(g,bm,y,0,d,.011);
      if(k==='trench'){for(const y of [1.2,1.12])for(const x of [-.06,.06])tugma(g,bm,y,x,d,.009);
        g.add(mesh(sweep(torso([1.045,1.085],d+.009)),q));const bk=mesh(new THREE.BoxGeometry(.05,.045,.012),q,[0,1.065,oldi(1.065,0,d+.009)+.004]);g.add(bk)}}}
  if(u.slot==='shim'){const d=k==='jeans'?.018:.02,y1=k==='wide'?.035:k==='jeans'?.07:.055;
    g.add(mesh(sweep(torso([.83,.88,.93,1.0,1.06],d+.008),{cap0:true}),m));g.add(mesh(sweep(torso([1.045,1.075],d+.005)),q));
    for(const s of [-1,1])g.add(mesh(sweep(oyoq(s,d,y1,k==='wide'?.03:0),{tile:k==='jeans'?.05:.07,fold:k==='wide'?.13:.09,fw:FW.poch}),m));
    if(k==='jeans'){const st=new THREE.MeshStandardMaterial({color:0xc9883a,roughness:.6});for(const s of [-1,1])chiziq(g,st,[.06*s,1.03,oldi(1.03,.06*s,d)+.002],[.13*s,.96,oldi(.96,.13*s,d)+.002],.0022)}
  }
  if(u.slot==='poyabzal'){const sole=k==='sneaker'?'#efeae0':k==='loafer'||k==='derby'?shade(hex,.55):'#1a1714';
    const sm=mat('leather',sole,{rough:k==='sneaker'?.7:.5,plain:true});
    for(const s of [-1,1]){const up=TOVON(s).map(r=>({c:[r.c[0],r.c[1]+.008,r.c[2]],rx:r.rx+.011,rz:r.rz+(k==='loafer'?.006:.01)}));
      g.add(mesh(sweep(up,{cap0:true,cap1:true}),m));
      const th=k==='sneaker'?.016:.009;g.add(mesh(sweep(TOVON(s).map(r=>({c:[r.c[0],th,r.c[2]],rx:r.rx+.015,rz:th})),{cap0:true,cap1:true}),sm));
      if(k==='boot')g.add(mesh(sweep([{c:[.096*s,.05,-.006],rx:.05,rz:.05},{c:[.096*s,.14,-.004],rx:.047,rz:.047},{c:[.096*s,.2,-.004],rx:.048,rz:.048}]),m));
      if(k==='boot'||k==='derby')g.add(mesh(new THREE.BoxGeometry(.05,.03,.04),sm,[.1*s,.015,-.035]));
      if(k==='sneaker'||k==='derby'){const lm=mat('cotton',k==='sneaker'?'#f6f2ea':shade(hex,.7),{plain:true});for(let i=0;i<4;i++){const z=.02+i*.022;g.add(mesh(new THREE.BoxGeometry(.04,.004,.006),lm,[.1*s,.072-i*.006,z]))}}
      if(k==='loafer')g.add(mesh(new THREE.BoxGeometry(.05,.008,.012),q,[.1*s,.058,.06]))}}
  if(u.slot==='aks'){
    if(k==='scarf'){g.add(yoqa(m,1.51,.074,.032,.18));const ud=(KIY.ustki||KIY.ichki)?.g.userData.d??0;for(const [x0,x1,y1] of [[-.045,-.06,1.17],[.035,.05,1.23]])g.add(mesh(sweep(oraliq(1.49,y1,7).map((y,i,A)=>{const x=lerp(x0,x1,i/(A.length-1));return {c:[x,y,oldi(y,x,ud)+.012],rx:.036,rz:.008,s:[1,0,0]}}),{cap1:true}),m))}
    if(k==='belt'){g.add(mesh(sweep(torso([1.046,1.076],.024)),m));g.add(mesh(new THREE.BoxGeometry(.055,.04,.008),new THREE.MeshStandardMaterial({color:0xc9a35a,metalness:.9,roughness:.25}),[0,1.061,oldi(1.061,0,.024)+.005]))}
    if(k==='glasses'){const lm=new THREE.MeshPhysicalMaterial({color:0x140c06,roughness:.05,metalness:.2,transmission:0,clearcoat:1,transparent:true,opacity:.88});
      for(const s of [-1,1]){const l=mesh(new THREE.CylinderGeometry(.025,.025,.004,32),lm,[.034*s,1.754,.116]);l.rotation.x=Math.PI/2;l.scale.set(1.15,1,.9);g.add(l);
        const f=mesh(new THREE.TorusGeometry(.027,.0032,8,32),m,[.034*s,1.754,.117]);f.scale.set(1.15,.9,1);g.add(f);chiziq(g,m,[.064*s,1.758,.106],[.09*s,1.757,.0],.0025)}
      chiziq(g,m,[-.008,1.758,.12],[.008,1.758,.12],.0028)}
    if(k==='bag'){const {H}=QOL(1);const b=mesh(new THREE.BoxGeometry(.07,.2,.26),m,[H[0]+.02,.6,H[2]]);g.add(b);
      const h=mesh(new THREE.TorusGeometry(.085,.006,8,32,Math.PI),q,[H[0]+.02,.7,H[2]]);h.rotation.y=Math.PI/2;g.add(h)}}
  return g}

/* ---------- kiyintirish ---------- */
const KIY={};
function kiyintir(lk,rangi){const xohish={};for(const s of ['ichki','ustki','shim','poyabzal'])if(lk[s])xohish[s]=lk[s];for(const id of lk.aks)xohish['a:'+U[id].k]=id;
  const kim=s=>xohish[s]?xohish[s]+rangi(xohish[s])[1]:'',del=s=>{turn.remove(KIY[s].g);KIY[s].g.traverse(o=>o.geometry?.dispose());delete KIY[s]};
  for(const s of Object.keys(KIY))if(KIY[s].kim!==kim(s)||s==='a:scarf'&&KIY[s].ost!==kim('ustki')+kim('ichki'))del(s);
  for(const s of Object.keys(xohish))if(!KIY[s]){const id=xohish[s],g=yasa(id,rangi(id)[1]);soyala(g);turn.add(g);KIY[s]={kim:kim(s),ost:kim('ustki')+kim('ichki'),g,t0:performance.now()}}
  korinish();
  matn();wake()}

function korinish(){const lk=look,uzun=lk.ustki&&['coat','trench','blazer'].includes(U[lk.ustki].k);
  for(const s of [-1,1])for(const o of qism['tovon'+s])o.visible=!KIY.poyabzal;
  if(KIY['a:belt'])KIY['a:belt'].g.visible=!uzun;ich.visible=!KIY.shim;
  if(KIY.ichki){KIY.ichki.g.traverse(o=>{if(o.userData.yeng)o.visible=!KIY.ustki});KIY.ichki.g.userData.sk=KIY.ustki?.955:1}}   // ichki kiyim ustkidan chiqib turmasin

/* ---------- aylantirish ---------- */
let rot=-.32,vel=0,auto=false,drag=null,goal=null,vis=false,raf=0,last=0;const btn={setAttribute(){}};
function burilish(a){auto=false;btn.setAttribute('aria-pressed','false');const tw=Math.PI*2,base=Math.round(rot/tw)*tw;let g=base+a*Math.PI;if(g-rot>Math.PI)g-=tw;if(rot-g>Math.PI)g+=tw;goal=g;wake()}
$('kViews').onclick=e=>{const b=e.target.closest('[data-v]');if(b)burilish(+b.dataset.v)};
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,r:rot,id:e.pointerId,lock:null,lx:e.clientX,lt:performance.now()};vel=0});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.lock){if(Math.abs(dx)>6&&Math.abs(dx)>Math.abs(dy)){drag.lock=1;cv.setPointerCapture(e.pointerId);auto=false;goal=null;btn.setAttribute('aria-pressed','false');stage.classList.add('drag');$('kHint').classList.add('off')}else if(Math.abs(dy)>10){drag=null;return}else return}
  const n=performance.now();rot=drag.r+dx*.011;vel=(e.clientX-drag.lx)*.011/Math.max(8,n-drag.lt)*16;drag.lx=e.clientX;drag.lt=n;wake()});
const up=e=>{if(drag&&e.pointerId===drag.id){drag=null;stage.classList.remove('drag');wake()}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();auto=false;btn.setAttribute('aria-pressed','false');goal=(goal??rot)+(e.key==='ArrowLeft'?-1:1)*Math.PI/6;wake()}});
new IntersectionObserver(e=>{vis=e[0].isIntersecting;wake()}).observe(stage);
function wake(){if(!raf&&vis)raf=requestAnimationFrame(tick)}
function tick(n){raf=0;const dt=Math.min(50,n-(last||n))/16.7;last=n;let more=false;
  if(drag)more=true;else if(goal!==null){rot+=(goal-rot)*Math.min(1,.12*dt);if(Math.abs(goal-rot)<.001){rot=goal;goal=null}else more=true}
  else if(Math.abs(vel)>.0005){rot+=vel*dt;vel*=Math.pow(.93,dt);more=true}else if(auto){rot+=.006*dt;more=true}
  turn.rotation.y=rot;
  for(const k of Object.values(KIY)){const p=Math.min(1,(n-k.t0)/380),b=k.g.userData.sk||1;if(p<1){const s=b*(1+.05*(1-p)**2);k.g.scale.set(s,1+.012*(1-p)**2,s);more=true}else if(k.g.scale.x!==b)k.g.scale.set(b,1,b)}
  R.render(S,cam);if(more)wake();else last=0}
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;
  const f=Math.tan(cam.fov*Math.PI/360),dh=1.02/f,dw=.58/(f*cam.aspect),d=Math.max(dh,dw);cam.position.set(0,1.02,d);cam.lookAt(0,.9,0);cam.updateProjectionMatrix();wake()}
new ResizeObserver(size).observe(stage);size();
function matn(){cv.setAttribute('aria-label',t('Maneken: {}',tanlangan().map(id=>t(byId[id].nom)).join(', ')||t('Hali hech narsa kiyilmagan')))}
return {kiyintir,burilish,matn}}
}
