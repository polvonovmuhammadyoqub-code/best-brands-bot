{
const ITEMS=PRODUCTS.filter(p=>!p.yashir);
for(const p of ITEMS)if(/^img\/p\d+\.webp$/.test(p.surat)){p.asl=1;p.surat+='?v=5'}   // yangilangan suratlar eski keshdan chiqmasin
const $=i=>document.getElementById(i), html=document.documentElement;
const byId=Object.fromEntries(ITEMS.map(p=>[p.id,p]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
let til='uz';   // sahifa avval o'zbekcha chiziladi, tanlangan til oxirida qo'yiladi
const t=(s,...a)=>{let o=til==='uz'?s:TIL[s]?.[til==='ru'?0:1]??s;for(const v of a)o=o.replace('{}',()=>v);return o};
const somU=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' ')+' so‘m', som=n=>somU(n).replace('so‘m',{uz:'so‘m',ru:'сум',en:'UZS'}[til]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TG=window.Telegram?.WebApp?.initData?window.Telegram.WebApp:null;   // Telegram ichida ochilganmi
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tg=m=>`https://t.me/${SHOP.telegram}`+(m?`?text=${encodeURIComponent(m)}`:'');
const bori=p=>p.tugagan?[]:p.olchamlar.filter(s=>!(p.yoq||[]).includes(s));   // sotuvda bor o'lchamlar
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ease=t=>t*t*(3-2*t), step=(p,a,b)=>ease(clamp((p-a)/(b-a)));
let tt;const toast=m=>{$('toast').textContent=m;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),2200)};

$('tgHero').href=tg();$('tgFoot').href=tg();$('tgFoot').textContent='@'+SHOP.telegram;
$('telFoot').href='tel:'+SHOP.telefon;$('telFoot').textContent=SHOP.telefon.replace(/^(\+998)(\d\d)(\d{3})(\d\d)(\d\d)$/,'$1 $2 $3 $4 $5');

/* ---------- savat ---------- */
let cart=load('bb-cart',[]);cart=Array.isArray(cart)?cart:[];const eskiN=cart.length;
cart=cart.filter(l=>byId[l?.id]&&l.n>0&&bori(byId[l.id]).includes(l.size)&&byId[l.id].ranglar.some(r=>r[0]===l.color));
let oxirgi=load('bb-oxirgi',null);if(!(Date.now()-oxirgi?.vaqt<12096e5))oxirgi=null;   // oxirgi buyurtma 14 kun ko'rinadi
const count=()=>cart.reduce((s,l)=>s+l.n,0), total=()=>cart.reduce((s,l)=>s+l.n*byId[l.id].narx,0);
function add(id,size,color,n=1){
  const l=cart.find(l=>l.id===id&&l.size===size&&l.color===color);
  if(l)l.n=Math.min(99,l.n+n);else cart.push({id,size,color,n});drawCart();
}
function drawCart(){
  save('bb-cart',cart);const n=count();
  $('cartN').textContent=n;$('tabCart').textContent=n;$('tabCart').hidden=!n;$('cartBtn').setAttribute('aria-label',t('Savatni ochish, {} ta mahsulot',n));
  $('mini').textContent=t('Savat: {} ta, {}',n,som(total()));
  $('lines').innerHTML=cart.map((l,i)=>{const p=byId[l.id];return `<div class="ln"><img src="${p.surat}" alt=""><div><h3>${esc(t(p.nom))}</h3><p>${esc(t(l.size))}, ${esc(t(l.color))}</p><p>${som(p.narx*l.n)}</p><div class="row"><div class="qty"><button data-q="-1" data-i="${i}" aria-label="${t('Kamaytirish')}">−</button><output>${l.n}</output><button data-q="1" data-i="${i}" aria-label="${t('Ko‘paytirish')}">+</button></div><button class="link" data-del="${i}">${t('O‘chirish')}</button></div></div></div>`}).join('')||(oxirgi?`<div class="tayyor"><h3>${t('Buyurtma №{} qabul qilindi.',+oxirgi.id)}</h3><p>${t(TG?'Hozircha pul o‘tkazmang. Admin mahsulot borligini tasdiqlagach, to‘lov ma’lumoti bot chatiga keladi.':'Hozircha pul o‘tkazmang. Sotuvchi mahsulot borligini tekshirib, telefon yoki Telegram orqali bog‘lanadi.')}</p>${oxirgi.bot&&!TG?`<a class="btn dark" target="_blank" rel="noopener" href="${esc(oxirgi.bot)}">${t('Holatini Telegram botda kuzatish')}</a><p class="hint">${t('Botda «Start»ni bosing: tasdiq, to‘lov ma’lumoti va yetkazish xabari shu yerga keladi.')}</p>`:''}</div>`:`<p class="empty">${t('Savat hozircha bo‘sh. Katalogdan kiyim tanlang.')}</p>`);
  const s=`<span>${t('Jami')}</span><b>${som(total())}</b>`;$('cSum').innerHTML=s;$('fSum').innerHTML=s;$('cSum').hidden=!n;
  $('go').hidden=!n;if(!n)form(false);miniShow();order();
}
const go=document.createElement('button');go.id='go';go.className='btn dark';go.textContent='Buyurtma berish va to‘lash';$('cView').append(go);
$('lines').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.del)cart.splice(b.dataset.del,1);else{const l=cart[b.dataset.i];l.n=Math.min(99,l.n+ +b.dataset.q);if(l.n<1)cart.splice(b.dataset.i,1)}drawCart()};
const form=on=>{$('of').hidden=!on;$('cView').hidden=on;$('cd').scrollTop=0};
const openCart=()=>{form(false);show($('cd'))};
$('cartBtn').onclick=$('mini').onclick=openCart;go.onclick=()=>{form(true);order()};$('back').onclick=()=>form(false);
let inCat=false;const miniShow=()=>{$('mini').hidden=!(inCat&&count())};

/* ---------- oynalar ---------- */
/* telefondagi "orqaga" tugmasi saytdan chiqarmaydi, ochiq oynani yopadi */
const OY=[$('pd'),$('cd'),$('sd'),$('jd')],ochiq=()=>OY.filter(d=>d.open);let ozi=0,orqa=0;
function show(d){if(d.open)return;d.showModal();d.scrollTop=0;document.body.style.overflow='hidden';if(TG)TG.BackButton?.show();else history.pushState({oyna:1},'')}
const yop=()=>{const d=ochiq().pop();if(d){orqa=1;d.close()}};
addEventListener('popstate',()=>{if(ozi)ozi--;else yop()});TG?.BackButton?.onClick(()=>ochiq().pop()?.close());
for(const d of OY){d.addEventListener('close',()=>{if(!ochiq().length){document.body.style.overflow='';TG?.BackButton?.hide()}if(!TG){if(orqa)orqa=0;else if(history.state?.oyna){ozi++;history.back()}}});d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()})}

/* ---------- mahsulot oynasi ---------- */
let cur,sel;
function openP(id){cur=byId[id];const B=bori(cur);sel={size:cur.olchamlar.length===1&&B.length?B[0]:null,color:cur.ranglar[0][0],n:1};
  $('pKat').textContent=t(TUR[cur.turi]||'');$('pImg').src=cur.surat;$('pImg').alt=t(cur.nom);$('pName').textContent=t(cur.nom);drawStar($('pStar'),id);$('pPrice').textContent=som(cur.narx);$('pDesc').textContent=t(cur.tavsif);$('pErr').textContent='';drawP();p360Show(id===hero.id);seenAdd(id);drawMos();show($('pd'))}
function drawP(){
  const B=bori(cur),yoq=!B.length;$('pAdd').disabled=yoq;$('pAdd').textContent=t(yoq?'Sotuvda yo‘q':'Savatga qo‘shish');$('pJad').hidden=!jadval(cur);$('pQty').parentNode.hidden=yoq;
  $('pSizes').innerHTML=cur.olchamlar.map(s=>`<button class="sz" ${B.includes(s)?'':`disabled title="${t('Sotuvda yo‘q')}" `}aria-pressed="${s===sel.size}" data-s="${esc(s)}">${esc(t(s))}</button>`).join('');
  $('pColors').innerHTML=cur.ranglar.map(([n,c])=>`<button class="sw" style="background:${c}" aria-pressed="${n===sel.color}" aria-label="${esc(t(n))}" data-c="${esc(n)}"></button>`).join('');
  $('pColor').textContent=t(sel.color);$('pHint').textContent=sel.color!==cur.ranglar[0][0]?t('Suratda ko‘rsatilgan rang: {}',t(cur.ranglar[0][0]).toLowerCase()):'';$('pQty').textContent=sel.n;
  $('pAsk').href=tg(t('Assalomu alaykum! «{}» haqida so‘ramoqchiman.\nO‘lcham: {}\nRang: {}\nNarx: {}',t(cur.nom),t(sel.size||'tanlanmagan'),t(sel.color),som(cur.narx)));
}
$('pSizes').onclick=e=>{const b=e.target.closest('[data-s]');if(b){sel.size=b.dataset.s;$('pErr').textContent='';drawP()}};
$('pColors').onclick=e=>{const b=e.target.closest('[data-c]');if(b){sel.color=b.dataset.c;drawP()}};
$('pMinus').onclick=()=>{sel.n=Math.max(1,sel.n-1);drawP()};$('pPlus').onclick=()=>{sel.n=Math.min(99,sel.n+1);drawP()};
/* ulashish: havola ochilganda shu kiyim chiqadi */
$('pUl').onclick=async()=>{const u=`${location.origin}/k/${cur.id}`,m=t(cur.nom);
  if(TG)return TG.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(`https://t.me/${SHOP.bot}?start=p_${cur.id}`)}&text=${encodeURIComponent(m)}`);
  if(navigator.share)try{return await navigator.share({title:m,url:u})}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(u);toast(t('Havola nusxalandi'))}catch{prompt(t('Havolani nusxalang:'),u)}};
/* o'lcham jadvali: faqat shu kiyimda bor o'lchamlar */
const HARF={XS:['82-87','66-71'],S:['88-93','72-77'],M:['94-99','78-83'],L:['100-106','84-90'],XL:['107-113','91-97'],XXL:['114-120','98-104']};
function jadval(p){const o=p.olchamlar,k=o.map(Number),ora=(a,b)=>k.every(x=>x>=a&&x<=b);
  if(o.every(x=>HARF[x]))return {h:['Ko‘krak, sm','Bel, sm'],r:o.map(x=>HARF[x]),i:'Ko‘krak va belni kiyimsiz, lentani siqmasdan o‘lchang.',top:1};
  if(p.turi==='poyabzal'&&ora(33,49))return {h:['Oyoq uzunligi, sm'],r:k.map(x=>[Math.round((x*2/3-1.5)*2)/2]),i:'Qog‘ozga turib, tovondan eng uzun barmoqqacha o‘lchang.'};
  if(p.turi==='shim'&&ora(23,42))return {h:['Bel, sm'],r:k.map(x=>[Math.round(x*2.54)]),i:'Belni shim turadigan joydan o‘lchang.'};
  if(p.turi==='shim'&&ora(43,64))return {h:['Bel, sm'],r:k.map(x=>[x*2-12]),i:'Belni shim turadigan joydan o‘lchang.'};
  if((p.turi==='ustki'||p.turi==='yengil')&&ora(43,64))return {h:['Ko‘krak, sm','Bel, sm'],r:k.map(x=>[x*2,x*2-12]),i:'Ko‘krak va belni kiyimsiz, lentani siqmasdan o‘lchang.'};
  if(p.turi==='aksessuar'&&ora(60,140))return {h:['Bel, sm'],r:k.map(x=>[`${x-5}-${x+4}`]),i:'Belni shim turadigan joydan o‘lchang.'}}
$('pJad').onclick=()=>{const j=jadval(cur),B=bori(cur);$('sJ').innerHTML=`<table><thead><tr><th>${t('O‘lcham')}</th>${j.h.map(x=>`<th>${t(x)}</th>`).join('')}</tr></thead><tbody>${cur.olchamlar.map((s,i)=>`<tr${B.includes(s)?'':' class="yq"'}><th>${esc(t(s))}</th>${j.r[i].map(x=>`<td>${til==='en'?x:String(x).replace('.',',')}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="hint">${t(j.i)}</p>`;$('sF').hidden=!j.top;$('sR').textContent='';$('sO').hidden=true;show($('sd'))};
$('sF').onsubmit=e=>{e.preventDefault();const b=+$('sB').value,w=+$('sV').value;$('sO').hidden=true;
  if(!(b>=130&&b<=220&&w>=30&&w<=200))return $('sR').textContent=t('Bo‘yni sm da, vaznni kg da yozing.');
  let i=w<50?0:w<60?1:w<70?2:w<80?3:w<91?4:5;if(b>=185&&i<3)i++;const s=Object.keys(HARF)[i],bor=bori(cur).includes(s);
  $('sR').textContent=t(bor?'Sizga taxminan {} mos keladi.':'Sizga taxminan {} mos keladi, lekin bu kiyimda hozir u yo‘q.',s);if(bor){$('sO').hidden=false;$('sO').textContent=t('{} o‘lchamni tanlash',s);$('sO').onclick=()=>{sel.size=s;$('pErr').textContent='';drawP();$('sd').close()}}};
$('pAdd').onclick=()=>{if(!sel.size){$('pErr').textContent=t('Avval o‘lchamni tanlang, shundan keyin savatga qo‘shiladi.');$('pSizes').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});return}
  add(cur.id,sel.size,sel.color,sel.n);const r=$('pImg').getBoundingClientRect();$('pd').close();fly(cur.surat,r);toast(t('Savatga qo‘shildi'))};

function fly(src,r){const bump=()=>{const c=$('cartBtn');c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit')};
  if(calm)return bump();
  const im=new Image,t=$('cartN').getBoundingClientRect(),w=Math.min(r.width,260),h=w*1.3,x=r.left+(r.width-w)/2,y=clamp(r.top,60,innerHeight-h);
  im.src=src;im.className='fly';im.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;document.body.append(im);
  const dx=t.left+t.width/2-x-w/2,dy=t.top+t.height/2-y-h/2;
  im.animate([{transform:'none',opacity:1},{transform:`translate(${dx*.45}px,${dy*.72-30}px) scale(.5)`,opacity:1,offset:.6},{transform:`translate(${dx}px,${dy}px) scale(.06)`,opacity:.5}],{duration:950,easing:'cubic-bezier(.45,.05,.3,1)'}).finished.catch(()=>{}).then(()=>{im.remove();bump()})}

/* ---------- katalog ---------- */
const TUR={'':'Hammasi',ustki:'Ustki kiyim',yengil:'Futbolka va sviter',shim:'Shim',poyabzal:'Poyabzal',aksessuar:'Aksessuar'};
let tur='';
/* yoqtirganlar shu qurilmada saqlanadi */
let fav=load('bb-fav',[]);fav=Array.isArray(fav)?fav.filter(i=>byId[i]):[];
const YULDUZ='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1L3.2 9.6l6.1-.8z"/></svg>';
const drawStar=(b,id)=>{const o=fav.includes(id);b.setAttribute('aria-pressed',o);b.setAttribute('aria-label',t('Yoqtirganlarga qo‘shish')+': '+t(byId[id].nom))};
function star(id){const o=fav.includes(id);fav=o?fav.filter(i=>i!==id):[id,...fav];save('bb-fav',fav);TG?.HapticFeedback?.selectionChanged?.();
  drawChips();if(tur==='fav')drawGrid();else{const b=document.querySelector(`.card[data-id="${CSS.escape(id)}"] .star`);if(b){drawStar(b,id);b.classList.toggle('pop',!o)}}
  toast(t(o?'Yoqtirganlardan olindi':'Yoqtirganlarga qo‘shildi'))}
$('pStar').innerHTML=YULDUZ;$('pStar').onclick=()=>{star(cur.id);drawStar($('pStar'),cur.id)};
function drawChips(){$('tabFav').textContent=$('favN').textContent=fav.length;$('tabFav').hidden=$('favN').hidden=!fav.length;const c=$('chips'),x=c.scrollLeft;c.innerHTML=[['',TUR['']],['fav','Yoqtirganlar'],...Object.entries(TUR).filter(([k])=>k&&ITEMS.some(p=>p.turi===k))].map(([k,v])=>`<button data-t="${k}" aria-pressed="${k===tur}">${k==='fav'?YULDUZ:''}${t(v)}${k==='fav'&&fav.length?` <b>${fav.length}</b>`:''}</button>`).join('');c.scrollLeft=x}
drawChips();
const norm=s=>s.toLowerCase().replace(/[‘’'`ʻʼ]/g,'');
function drawGrid(){
  const q=norm($('q').value.trim()),s=$('sort').value;
  let L=ITEMS.filter(p=>(!tur||(tur==='fav'?fav.includes(p.id):p.turi===tur))&&(!q||norm([p.nom,TUR[p.turi],p.tavsif,...p.ranglar.map(r=>r[0])].flatMap(s=>[s,t(s)]).join(' ')).includes(q)));
  if(s)L=[...L].sort((a,b)=>s==='up'?a.narx-b.narx:b.narx-a.narx);
  const mag=!tur&&!q&&!s;
  $('grid').innerHTML=L.map(p=>[p,bori(p)]).map(([p,B])=>`<article class="card${mag&&p.katta?' big':''}${B.length?'':' tugadi'}" data-id="${p.id}"><div class="pic"><button data-open aria-label="${esc(t('{}, batafsil',t(p.nom)))}"><img src="${p.surat}" alt="" loading="lazy" decoding="async" width="900" height="1200"></button><button class="star" data-star aria-pressed="${fav.includes(p.id)}" aria-label="${esc(t('Yoqtirganlarga qo‘shish')+': '+t(p.nom))}">${YULDUZ}</button>${B.length?(p.katta?`<span class="bdg">${t('Tavsiya')}</span>`:''):`<span class="yorliq">${t('Sotuvda yo‘q')}</span>`}<div class="sizes"><p>${t('O‘lchamni tanlang')}</p><div>${B.map(z=>`<button data-size="${esc(z)}">${esc(t(z))}</button>`).join('')}</div></div></div><div class="meta"><div><span class="kat">${esc(t(TUR[p.turi]||''))}</span><h3>${esc(t(p.nom))}</h3><p>${som(p.narx)}</p></div>${B.length?`<button class="plusb" aria-expanded="false" aria-label="${esc(t('{}: o‘lcham tanlash',t(p.nom)))}"></button>`:''}</div></article>`).join('');
  for(const i of $('grid').querySelectorAll('.pic img')){const ok=()=>i.classList.add('ok');if(i.complete)ok();else{i.onload=ok;i.onerror=ok}}
  $('kCount').textContent=t('{} ta mahsulot',L.length);const e=tur==='fav'&&!fav.length;$('noneT').textContent=t(e?'Hali yoqtirgan kiyimingiz yo‘q. Kiyim ustidagi yulduzchani bosing.':'Bunday mahsulot topilmadi.');$('none').hidden=!!L.length;
}
const shut=()=>document.querySelectorAll('.card.open').forEach(c=>{c.classList.remove('open');c.querySelector('.plusb').setAttribute('aria-expanded','false')});
$('grid').onclick=e=>{const c=e.target.closest('.card'),b=e.target.closest('button');if(!c||!b)return;const p=byId[c.dataset.id];
  if('star' in b.dataset)star(p.id);
  else if(b.dataset.size){add(p.id,b.dataset.size,p.ranglar[0][0]);fly(p.surat,c.querySelector('img').getBoundingClientRect());shut();toast(t('{}, {}: savatda',t(p.nom),t(b.dataset.size)))}
  else if(b.matches('.plusb')){const o=c.classList.contains('open');shut();if(!o){c.classList.add('open');b.setAttribute('aria-expanded','true')}}
  else openP(p.id)};
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;tur=b.dataset.t;for(const x of $('chips').children)x.setAttribute('aria-pressed',x===b);$('chips').scrollTo({left:b.offsetLeft-($('chips').clientWidth-b.offsetWidth)/2,behavior:calm?'auto':'smooth'});drawGrid();
  if($('grid').getBoundingClientRect().top<60)$('katalog').scrollIntoView()};
$('q').oninput=$('sort').onchange=drawGrid;$('reset').onclick=()=>{$('q').value='';$('sort').value='';$('chips').children[0].click()};

/* ---------- buyurtma ---------- */
const F=['fIsm','fFam','fTel','fTg','fMan','fIz'], v=i=>$(i).value.trim();
const d0=load('bb-form',{});for(const i of F)if(typeof d0[i]==='string')$(i).value=d0[i];if(d0.usul==='o')$('uO').checked=true;
const digits=s=>{let d=s.replace(/\D/g,'');return d.startsWith('998')?d.slice(3):d};
const telOk=()=>digits(v('fTel')).length===9;
const fmtTel=d=>('+998 '+[d.slice(0,2),d.slice(2,5),d.slice(5,7),d.slice(7,9)].filter(Boolean).join(' ')).trim();
$('fTel').onfocus=()=>{if(!$('fTel').value)$('fTel').value='+998 '};
$('fTel').onblur=()=>{const d=digits(v('fTel'));$('fTel').value=d?(d.length===9?fmtTel(d):$('fTel').value):''};
$('fKar').oninput=()=>$('fKar').value=$('fKar').value.replace(/\D/g,'').slice(0,4);
function drawForm(){$('shopCard').textContent=SHOP.karta?t('Do‘kon kartasi: {}',SHOP.karta+(SHOP.kartaEgasi?', '+SHOP.kartaEgasi:'')):t('Do‘kon karta raqamini sotuvchi buyurtmani tasdiqlagach Telegramda yuboradi.');
  $('pick').textContent=SHOP.manzil?t('Olib ketish manzili: {}',SHOP.manzil):t('Olib ketish shahri: {}. Aniq manzilni sotuvchi Telegramda yuboradi.',t(SHOP.shahar))}
drawForm();
/* buyurtma matni sotuvchi uchun doim o'zbekcha */
function text(){const y=$('uY').checked;return [`Yangi buyurtma: ${SHOP.nom}`,'',...cart.map((l,i)=>`${i+1}. ${byId[l.id].nom}, ${l.size}, ${l.color}, ${l.n} ta: ${somU(byId[l.id].narx*l.n)}`),'',`Jami: ${somU(total())}`,'',`Ism: ${v('fIsm')} ${v('fFam')}`,`Telefon: ${fmtTel(digits(v('fTel')))}`,...(v('fTg')?[`Telegram: @${v('fTg').replace(/^(https?:\/\/)?(t\.me\/)?@?/,'')}`]:[]),y?`Yetkazish: ${v('fMan')}`:'Olib ketish',`To‘lov: kartaga o‘tkazma, mijoz kartasi oxiri ${v('fKar')}`,...(v('fIz')?[`Izoh: ${v('fIz')}`]:[]),...(til==='uz'?[]:[`Mijoz tili: ${til==='ru'?'ruscha':'inglizcha'}`])].join('\n')}
function order(){const y=$('uY').checked;$('lMan').hidden=!y;$('pick').hidden=y;$('tgSend').href=tg(text());if(!$('done').hidden)$('raw').value=text()}
function check(){const bad=[];
  const T=(i,ok,m)=>{$(i).setAttribute('aria-invalid',!ok);if(!ok)bad.push([i,m])};
  T('fIsm',v('fIsm').length>1,'Ismingizni yozing.');T('fFam',v('fFam').length>1,'Familiyangizni yozing.');
  T('fTel',telOk(),'Telefon raqamni to‘liq yozing: +998 va 9 ta raqam.');
  T('fTg',!v('fTg')||/^(https?:\/\/)?(t\.me\/)?@?[a-z]\w{4,31}$/i.test(v('fTg')),'Telegram username kamida 5 belgi bo‘ladi, masalan @username.');
  T('fMan',!$('uY').checked||v('fMan').length>4,'Yetkazish manzilini yozing.');T('fKar',/^\d{4}$/.test(v('fKar')),'Kartangizning oxirgi 4 raqamini yozing.');
  $('fErr').textContent=bad.length?t(bad[0][1]):'';if(bad.length)$(bad[0][0]).focus();return !bad.length&&count()>0}
const done=m=>{$('done').hidden=false;$('doneT').textContent=m;$('raw').value=text();$('done').scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})};
$('of').addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');$('fErr').textContent='';save('bb-form',{...Object.fromEntries(F.map(i=>[i,$(i).value])),usul:$('uO').checked?'o':'y'});order()});
$('of').onsubmit=e=>{e.preventDefault();yubor()};
$('copy').onclick=async()=>{if(!check())return;try{await navigator.clipboard.writeText(text());done(t('Matn nusxalandi. Uni @{} ga yuboring.',SHOP.telegram))}catch{done(t('Nusxalab bo‘lmadi. Quyidagi matnni belgilab, qo‘lda nusxalang.'));$('raw').focus();$('raw').select()}};
/* Buyurtma admin panelga tushadi. Internet uzilsa, o'sha buyurtma qayta yuborilganda ikkilanmaydi (kalit).
   Server ishlamasa, tayyor matnni Telegramda yuborish yo'li ochiladi. */
let yub,kalit={};const zaxira=()=>{done(t('Buyurtma yuborilmadi. Internetni tekshirib, qayta bosing yoki tayyor matnni Telegramda @{} ga yuboring.',SHOP.telegram))};
async function yubor(){if(yub||!check())return;
  const b={items:cart,ism:v('fIsm')+' '+v('fFam'),tel:v('fTel'),tg:v('fTg'),usul:$('uY').checked?'y':'o',manzil:v('fMan'),karta4:v('fKar'),izoh:v('fIz'),til:{ru:'ruscha',en:'inglizcha'}[til],veb:$('fVeb').value},m=JSON.stringify(b);
  if(kalit.m!==m)kalit={m,k:crypto.randomUUID?.()||[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('')};
  yub=1;$('send').disabled=true;$('send').textContent=t('Yuborilmoqda…');$('fErr').textContent='';
  try{const r=await fetch('api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...b,kalit:kalit.k,...(TG?{initData:TG.initData}:{})}),signal:AbortSignal.timeout?.(25000)}),j=await r.json();
    if(!j.ok){$('fErr').textContent=t(j.xato||'Buyurtma yuborilmadi.');if(!TG&&(r.status===429||r.status>=500))zaxira()}
    else{oxirgi={id:j.id,bot:j.bot,vaqt:Date.now()};save('bb-oxirgi',oxirgi);cart=[];kalit={};$('fKar').value='';$('done').hidden=true;drawCart();TG?.HapticFeedback?.notificationOccurred('success')}}
  catch{if(TG)$('fErr').textContent=t('Internet uzildi, buyurtma yuborilganini botdagi «Buyurtmalarim»dan tekshiring.');else zaxira()}
  yub=0;$('send').disabled=false;$('send').textContent=t('Buyurtma berish')}
if(TG){TG.ready();TG.expand();try{TG.disableVerticalSwipes();TG.setHeaderColor('#2b2e18');TG.setBackgroundColor('#f1eadc')}catch{}
  const u=TG.initDataUnsafe.user||{};if(!$('fIsm').value)$('fIsm').value=u.first_name||'';if(!$('fFam').value)$('fFam').value=u.last_name||'';if(!$('fTg').value&&u.username)$('fTg').value='@'+u.username;
  $('qadam3').textContent='Buyurtma botga boradi. Admin tasdiqlagach, to‘lov ma’lumoti chatga keladi.';
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="https://t.me/"]');if(a){e.preventDefault();TG.openTelegramLink(a.href)}})}
$('clear').onclick=()=>{cart=[];$('done').hidden=true;$('fKar').value='';drawCart();$('cd').close();toast(t('Rahmat!'))};

/* ---------- krossovka ---------- */
/* Aylanish 4 ta yengil varaqda (har birida 14 kadr): birinchisi kelishi bilan aylanadi, qolganlari silliqlaydi.
   Barmoq to'xtaganda shu kadrning tiniq nusxasi qo'yiladi. */
const N=56,ctx=$('cv').getContext('2d'),sh=[],hq={};let drawn='',at=0,st;
const hero=byId['krossovka-gum']||ITEMS[0];const drawHero=()=>$('shoeOpen').textContent=t('Ko‘rish, {}',som(hero.narx));drawHero();$('shoePlus').onclick=$('shoeOpen').onclick=()=>openP(hero.id);
const pic=src=>{const im=new Image;im.src=src;return im.decode().then(()=>im)};
function paint(k,im,...r){if(k===drawn)return;drawn=k;ctx.clearRect(0,0,840,756);ctx.drawImage(im,...r)}
const PH=[0,2,1,3];   // varaqlar tartibi: 0,4,8… keyin 2,6,10… keyin toqlar
/* i-kadr uchun eng yaxshi rasm: tiniq nusxa bo'lsa o'shani, bo'lmasa varaqdagi eng yaqin kadrni beradi */
function fr(i){if(hq[i]?.width)return ['h'+i,hq[i],0,0,840,756];
  let best,d=99;for(let k=0;k<N;k++){const s=PH.indexOf(k%4);if(!sh[s])continue;const e=Math.min(Math.abs(k-i),N-Math.abs(k-i));if(e<d){d=e;best=[s,k>>2,k]}}
  if(!best)return null;const [s,c,k]=best,w=sh[s].width/7,h=sh[s].height/2;return ['s'+k,sh[s],c%7*w,(c/7|0)*h,w,h]}
const hqLoad=(i,cb)=>{if(sh.filter(Boolean).length===4&&!hq[i])hq[i]=pic(`img/s/${String(i).padStart(2,'0')}.webp`).then(im=>{hq[i]=im;cb()}).catch(()=>delete hq[i])};
function frame(i){at=i;clearTimeout(st);const f=fr(i);if(f){const [k,im,...r]=f;paint(k,im,...r,...(k[0]==='s'?[0,0,840,756]:[]))}
  if(!hq[i]?.width)st=setTimeout(()=>hqLoad(i,()=>{if(at===i)frame(i)}),140)}
hq[0]=pic('img/s/00.webp').then(im=>{hq[0]=im;if(at===0)frame(0)}).catch(()=>delete hq[0]);
(async()=>{
  for(let s=0;s<4;s++){try{sh[s]=await pic(`img/s/q${s}.webp`)}catch{}if(at)frame(at)}rackLoad()})();


/* ---------- mahsulot oynasida 360°: barmoq, sichqoncha yoki pastdagi surgich bilan aylanadi ---------- */
const pCtx=$('pCv').getContext('2d');let pi=0,pk='',pst,pAnim=0;
function pFrame(i){pi=((Math.round(i)%N)+N)%N;$('r360').value=pi;clearTimeout(pst);const f=fr(pi);
  if(f&&f[0]!==pk){pk=f[0];const [,im,...r]=f;pCtx.clearRect(0,0,840,756);pCtx.drawImage(im,...r,...(r.length>4?[0,0,840,756]:[]))}
  if(!hq[pi]?.width)pst=setTimeout(()=>hqLoad(pi,()=>pFrame(pi)),140)}
const p360=$('p360');let dragX=null,dragI=0;
p360.addEventListener('pointerdown',e=>{if(e.target===$('r360'))return;cancelAnimationFrame(pAnim);dragX=e.clientX;dragI=pi;p360.setPointerCapture(e.pointerId);p360.classList.add('tut')});
p360.addEventListener('pointermove',e=>{if(dragX===null)return;pFrame(dragI-(e.clientX-dragX)/(p360.clientWidth/N*1.6));if(Math.abs(e.clientX-dragX)>12)$('h360').classList.add('off')});
const pUp=()=>{dragX=null;p360.classList.remove('tut')};p360.addEventListener('pointerup',pUp);p360.addEventListener('pointercancel',pUp);
$('r360').oninput=e=>{cancelAnimationFrame(pAnim);pFrame(+e.target.value);$('h360').classList.add('off')};
function p360Show(on){p360.hidden=!on;$('pImg').hidden=on;if(!on)return;pk='';$('h360').classList.remove('off');pFrame(0);
  if(calm)return;const t0=performance.now();const go=n=>{const k=clamp((n-t0-450)/1500);pFrame(ease(k)*N*.5);if(k<1)pAnim=requestAnimationFrame(go)};pAnim=requestAnimationFrame(go)}   // ochilganda bir marta yarim aylanib, aylanishini ko'rsatadi

/* ---------- veshalka: yonga suriladi, pastga suringanda sahifa davom etadi ---------- */
/* [mahsulot, rasm, eni, bo'yi, ilgak o'rni, tagidagi poyabzal] ; o'lchamlar bitta masshtabda */
const RACK=[['palto-tuya','palto',326,914,.509],['bomber-zaytun','bomber',323,672,.539,['krossovka-oq','kros',233,159]],['sviter-orma','sviter',290,690,.533,['lofer-zamsh','lofer',233,147]],['kosuxa-qora','kos2',385,580,.506,['chelsi-qora','chelsi',233,197]],['trench-bej','trench',425,721,.495],['futbolka-oq','tee',425,556,.492,['tufli-bej','tufli',225,165]],['vodolazka-jigar','vodo',400,618,.494],['blazer-kok','blazer',415,620,.497,['sumka-konyak','sumka',310,344]],['shim-kulrang','shimk',330,797,.505],['svitshot-kulrang','svit',430,563,.5]];
const ok=r=>r&&byId[r[0]]?.asl;   // admin suratini almashtirgan yoki yashirgan kiyim veshalkaga chiqmaydi
const W=RACK.filter(ok),wall=$('wall'),rack=$('rack');
const sp=(r,c,x)=>`<button class="${c}" data-id="${r[0]}" aria-label="${esc(byId[r[0]].nom)}, ${som(byId[r[0]].narx)}" style="--w:${r[2]};--h:${r[3]};--x:${x}"><img data-src="img/v/${r[1]}.webp?v=4" alt="" width="${r[2]}" height="${r[3]}" decoding="async" draggable="false"></button>`;
wall.innerHTML=W.map(r=>`<div class="slot">${sp(r,'hang',r[4])}${ok(r[5])?sp(r[5],'shoeb',.5):''}</div>`).join('');
$('garderob').hidden=!W.length;
function rackLoad(){if(wall.classList.contains('bor'))return;wall.classList.add('bor');wall.querySelectorAll('img').forEach(i=>i.src=i.dataset.src)}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();rackLoad()}},{rootMargin:'60% 0px'}).observe(rack);
const slots=[...wall.children],hang=slots.map(s=>s.firstChild);
let wi=-1,sx=0,sv=0,ang=0,av=0,rr=0;
const mid=()=>{const c=rack.scrollLeft+rack.clientWidth/2;let b=0,d=1e9;slots.forEach((s,i)=>{const e=Math.abs(s.offsetLeft+s.offsetWidth/2-c);if(e<d){d=e;b=i}});return b};
const toS=i=>{const s=slots[clamp(i,0,slots.length-1)];rack.scrollTo({left:s.offsetLeft+s.offsetWidth/2-rack.clientWidth/2,behavior:calm?'auto':'smooth'})};
function pick(){const i=mid();if(i===wi)return;wi=i;const p=byId[W[i][0]];slots.forEach((s,k)=>s.classList.toggle('on',k===i));
  $('wName').textContent=t(p.nom);$('wPrice').textContent=bori(p).length?som(p.narx):t('Sotuvda yo‘q');$('wNum').textContent=`${i+1} / ${W.length}`;const q=W[i][5],qp=ok(q)&&byId[q[0]];$('wPair').hidden=!qp;if(qp){$('wPair').dataset.id=q[0];$('wPair').textContent=t('+ {}: birga {}',t(qp.nom),som(p.narx+qp.narx))}$('wL').disabled=!i;$('wR').disabled=i===W.length-1}
/* surilganda kiyimlar ilgakda yengil tebranadi */
function sway(){rr=0;const x=rack.scrollLeft;sv=x-sx;sx=x;av+=(clamp(sv*.16,-5,5)-ang)*.09;av*=.9;ang+=av;
  hang.forEach((h,i)=>h.style.transform=`rotate(${(ang*(1+(i%3)*.18)).toFixed(2)}deg)`);
  if(Math.abs(ang)>.03||Math.abs(av)>.03||sv)rr=requestAnimationFrame(sway);else{ang=av=0;hang.forEach(h=>h.style.transform='')}}
if(W.length){pick();rack.addEventListener('scroll',()=>{pick();if(rack.scrollLeft>30)$('wHint').classList.add('off');if(!rr&&!calm)rr=requestAnimationFrame(sway)},{passive:true});
  wall.onclick=e=>{const b=e.target.closest('button');if(b)openP(b.dataset.id)};$('wPlus').onclick=()=>openP(W[wi][0]);$('wPair').onclick=()=>openP($('wPair').dataset.id);$('wL').onclick=()=>toS(wi-1);$('wR').onclick=()=>toS(wi+1);
  /* birinchi ko'rinishda veshalka o'zi ozgina surilib, yonga surish mumkinligini bildiradi */
  if(!calm)new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();if(rack.scrollLeft<5){rack.style.scrollSnapType='none';rack.scrollTo({left:90,behavior:'smooth'});setTimeout(()=>{if(rack.scrollLeft<130)rack.scrollTo({left:0,behavior:'smooth'});setTimeout(()=>{rack.style.scrollSnapType='';$('wHint').classList.remove('off')},600)},650)}},{threshold:.7}).observe(rack)}

let vw,vh,hTop,hLen,kTop,lTop;
function measure(){vw=html.clientWidth;vh=document.querySelector('.stage').clientHeight;const a=$('kirish');hTop=a.offsetTop;hLen=a.offsetHeight-vh;kTop=$('katalog').offsetTop;lTop=$('lookbook').offsetTop;wake()}

/* ---------- scroll ---------- */
let y=scrollY,raf=0;const wake=()=>{if(!raf)raf=requestAnimationFrame(tick)};
function tick(){raf=0;const t=scrollY,far=Math.abs(t-y)>vh*2.5;y=calm||far?t:y+(t-y)*.14;if(Math.abs(t-y)<.4)y=t;draw();if(y!==t)wake()}
function draw(){
  const hd=document.getElementById('top');hd.classList.toggle('day',scrollY>lTop-50);hd.classList.toggle('solid',scrollY>40);   // tepadagi qator ostidan matn ko'rinmasin
  const c=scrollY>kTop-vh*.5&&scrollY<($('savollar').hidden?$('aloqa'):$('savollar')).offsetTop-vh*.7;if(c!==inCat){inCat=c;miniShow()}
  tabSet();
  if(!calm&&y<vh*1.2)$('heroImg').style.transform=`translate3d(0,${(y*.22).toFixed(1)}px,0)`;
  if(y<hTop+hLen+vh){
    const p=clamp((y-hTop)/hLen),wide=vw>=900,m=step(p,.04,.42),dx=wide?vw*(.175*(1-m)-.05*m):-vw*.095*(1-m);
    frame(Math.round(clamp((p-.03)/.9)*N)%N);
    $('shoe').style.transform=`translate(calc(-50% + ${dx}px),0) scale(${1+(wide?.0:.06)*m})`;
    const o=1-step(p,.06,.26),n=step(p,.36,.56);
    for(const [e,a,d] of [[$('sayA'),o,-(1-o)*50],[$('sayB'),n,(1-n)*60]]){e.style.opacity=a;e.style.visibility=a<.02?'hidden':'visible';e.style.transform=`translateX(${d}px)`}
  }
}
addEventListener('scroll',wake,{passive:true});
/* ---------- pastki menyu (telefonda) ---------- */
function tabSet(){const k=$('cd').open?'savat':scrollY<kTop-vh*.45?'bosh':tur==='fav'?'fav':'kat';for(const b of $('tab').children)b.toggleAttribute('aria-current',b.dataset.tab===k)}
$('tab').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;const k=b.dataset.tab,sm=calm?'auto':'smooth';TG?.HapticFeedback?.selectionChanged?.();
  if(k==='savat'){openCart();tabSet();return}for(const d of ochiq())d.close();
  if(k==='bosh')scrollTo({top:0,behavior:sm});
  else{const want=k==='fav'?'fav':'';if(tur!==want)$('chips').querySelector(`[data-t="${want}"]`)?.click();$('katalog').scrollIntoView({behavior:sm})}
  setTimeout(tabSet,50)};
$('cd').addEventListener('close',()=>setTimeout(tabSet,0));
/* ---------- savollar ---------- */
function drawFaq(){const L=SHOP.faq||[],o=[...$('faq').children].map(d=>d.open);$('savollar').hidden=!L.length;$('faq').innerHTML=L.map(([q,a],i)=>`<details${o[i]?' open':''}><summary>${esc(t(q))}</summary><p>${esc(t(a))}</p></details>`).join('')}
$('faq').addEventListener('toggle',measure,true);
/* ---------- lookbook: bir-biriga mos kiyimlar ---------- */
const LOOKS=[['Sokin hashamat','Jun palto, yupqa vodolazka va zamsh lofer.',['palto-tuya','vodolazka-jigar','shim-keng-bej','lofer-zamsh','sumka-konyak']],
 ['Kuzgi shahar','Trench, kulrang jun shim va chelsi botinka.',['trench-bej','futbolka-oq','shim-kulrang','chelsi-qora','kamar-charm']],
 ['Har kungi','Zaytun bomber, oq futbolka va oq krossovka.',['bomber-zaytun','futbolka-oq','shim-qora','krossovka-oq','kozoynak']],
 ['Yozgi soddalik','To‘qima polo, keng shim va krem krossovka.',['polo-zaytun','shim-keng-bej','krossovka-gum','kamar-charm','hamyon']]]
 .map(([n,d,L])=>[n,d,L.filter(i=>byId[i])]).filter(l=>l[2].length>2);
const mini=(id,c='')=>{const p=byId[id];return `<button class="mk${c}" data-id="${id}" aria-label="${esc(t(p.nom)+', '+som(p.narx))}"><img src="${p.surat}" alt="" loading="lazy" decoding="async" width="900" height="1200"><span>${esc(t(p.nom))}</span><b>${som(p.narx)}</b></button>`};
function drawLooks(){$('lookbook').hidden=!LOOKS.length;$('lbRow').innerHTML=LOOKS.map(([n,d,L],k)=>{const m=byId[L[0]],jami=L.reduce((s,i)=>s+byId[i].narx,0);
  return `<article class="look${lbIn?' in':''}"><button class="limg" data-id="${L[0]}" aria-label="${esc(t(m.nom))}"><img src="${m.surat}" alt="" loading="lazy" decoding="async" width="900" height="1200"><span class="lno">0${k+1}</span></button>
  <div class="ltx"><h3>${esc(t(n))}</h3><p>${esc(t(d))}</p></div><div class="lth">${L.map(i=>mini(i)).join('')}</div><p class="ltot">${t('{} ta kiyim, jami {}',L.length,som(jami))}</p></article>`}).join('')}
let lbIn=calm;drawLooks();
$('lbRow').onclick=e=>{const b=e.target.closest('[data-id]');if(b)openP(b.dataset.id)};
/* yaqinda ko'rilganlar: shu qurilmada saqlanadi */
let seen=load('bb-korilgan',[]);seen=Array.isArray(seen)?seen.filter(i=>byId[i]):[];
function seenAdd(id){seen=[id,...seen.filter(i=>i!==id)].slice(0,8);save('bb-korilgan',seen);drawSeen()}
function drawSeen(){$('seen').hidden=seen.length<2;$('seenRow').innerHTML=seen.map(i=>mini(i)).join('')}drawSeen();
$('seenRow').onclick=e=>{const b=e.target.closest('[data-id]');if(b)openP(b.dataset.id)};
/* mahsulot oynasida: shu kiyim bilan kiyiladiganlar (lookbookdan, bo'lmasa boshqa turdagilar) */
function drawMos(){const l=LOOKS.find(l=>l[2].includes(cur.id));let L=l?l[2].filter(i=>i!==cur.id):ITEMS.filter(p=>p.turi!==cur.turi&&bori(p).length).map(p=>p.id).filter((_,k)=>k%5===ITEMS.indexOf(cur)%5);
  L=L.slice(0,4);$('mos').hidden=!L.length;$('mosRow').innerHTML=L.map(i=>mini(i)).join('')}
$('mosRow').onclick=e=>{const b=e.target.closest('[data-id]');if(b){$('pd').scrollTop=0;openP(b.dataset.id)}};
$('favBtn').onclick=()=>$('tab').querySelector('[data-tab="fav"]').click();
/* sahifa pastga surilganda bo'limlar yumshoq paydo bo'ladi */
if(!calm&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);if(e.target.id==='lbRow'){lbIn=true;e.target.querySelectorAll('.look').forEach((x,k)=>setTimeout(()=>x.classList.add('in'),k*120))}}},{rootMargin:'0px 0px -10% 0px'});
  for(const e of document.querySelectorAll('[data-rv],#katalog .khead,footer>div,footer ol'))e.classList.add('rv'),io.observe(e);io.observe($('lbRow'))}

/* ---------- jurnal: maqola o'qish oynasida ochiladi ---------- */
document.querySelectorAll('.jc').forEach(c=>{c.querySelector('.jimg').setAttribute('role','presentation');c.addEventListener('click',e=>{if(!e.target.closest('.jgo,.jimg,h3'))return;
  $('jdImg').src=c.querySelector('img').src;$('jdK').textContent=c.querySelector('.jk').textContent;$('jdT').textContent=c.querySelector('h3').textContent;
  $('jdB').innerHTML=[c.querySelector('h3+p'),...c.querySelectorAll('.jmore p')].map(p=>`<p>${esc(p.textContent)}</p>`).join('');show($('jd'))})});
/* sneaker: ko'rinishga kelganda ipda tushib keladi */
if('IntersectionObserver' in window)new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();document.querySelector('.stage').classList.add('go')}},{threshold:.15}).observe($('kirish'));else document.querySelector('.stage').classList.add('go');

/* ---------- til ---------- */
const ST=[],bor=s=>Object.hasOwn(TIL,s);
{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const s=n.data.trim();if(bor(s))ST.push([n,n.data,s])}
 for(const e of document.querySelectorAll('[placeholder],[aria-label]'))for(const k of ['placeholder','aria-label']){const s=e.getAttribute(k);if(s&&bor(s))ST.push([e,k,s])}}
function setTil(l){til=l;html.lang=l;$('til').value=l;save('bb-til',l);
  for(const [n,a,s] of ST)if(n.nodeType===3)n.data=a.replace(s,()=>t(s));else n.setAttribute(a,t(s));
  drawFaq();drawChips();drawGrid();drawForm();drawCart();drawHero();drawLooks();drawSeen();if($('pd').open)drawMos();for(const f of BB.hook)f();if(W.length){wi=-1;pick();wall.querySelectorAll('button').forEach(b=>{const p=byId[b.dataset.id];b.setAttribute('aria-label',t(p.nom)+', '+som(p.narx))})}measure()}
$('til').onchange=e=>setTil(e.target.value);

let lw=0;addEventListener('resize',()=>{if(html.clientWidth!==lw||innerWidth>=900){lw=html.clientWidth;measure()}});lw=html.clientWidth;
window.BB={add,t,som,esc,ITEMS,byId,bori,toast,fly,openP,cur:()=>cur,hook:[]};const BB=window.BB;
drawFaq();drawGrid();drawCart();measure();{const l=load('bb-til','uz');if(l==='ru'||l==='en')setTil(l)}document.fonts?.ready.then(measure);addEventListener('load',measure);
const pid=new URLSearchParams(location.search).get('p');if(eskiN>cart.length)setTimeout(()=>toast(t('Savatdagi ba’zi kiyimlar sotuvdan olingan')),900);
if(byId[pid]){history.replaceState(null,'',location.pathname+location.hash);$('katalog').scrollIntoView({behavior:'instant'});openP(pid)}
}
