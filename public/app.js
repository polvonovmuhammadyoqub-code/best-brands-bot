{
const ITEMS=PRODUCTS.filter(p=>!p.yashir);
const $=i=>document.getElementById(i), html=document.documentElement;
const byId=Object.fromEntries(ITEMS.map(p=>[p.id,p]));
const som=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' ')+' so‘m';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TG=window.Telegram?.WebApp?.initData?window.Telegram.WebApp:null;   // Telegram ichida ochilganmi
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tg=t=>`https://t.me/${SHOP.telegram}`+(t?`?text=${encodeURIComponent(t)}`:'');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ease=t=>t*t*(3-2*t), step=(p,a,b)=>ease(clamp((p-a)/(b-a)));
let tt;const toast=m=>{$('toast').textContent=m;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),2200)};

$('tgHero').href=tg();$('tgFoot').href=tg();$('tgFoot').textContent='@'+SHOP.telegram;
$('telFoot').href='tel:'+SHOP.telefon;$('telFoot').textContent=SHOP.telefon.replace(/^(\+998)(\d\d)(\d{3})(\d\d)(\d\d)$/,'$1 $2 $3 $4 $5');

/* ---------- savat ---------- */
let cart=load('bb-cart',[]);cart=Array.isArray(cart)?cart.filter(l=>byId[l.id]&&l.n>0):[];
const count=()=>cart.reduce((s,l)=>s+l.n,0), total=()=>cart.reduce((s,l)=>s+l.n*byId[l.id].narx,0);
function add(id,size,color,n=1){
  const l=cart.find(l=>l.id===id&&l.size===size&&l.color===color);
  if(l)l.n=Math.min(99,l.n+n);else cart.push({id,size,color,n});drawCart();
}
function drawCart(){
  save('bb-cart',cart);const n=count();
  $('cartN').textContent=n;$('cartBtn').setAttribute('aria-label',`Savatni ochish, ${n} ta mahsulot`);
  $('mini').textContent=`Savat: ${n} ta, ${som(total())}`;
  $('lines').innerHTML=cart.map((l,i)=>{const p=byId[l.id];return `<div class="ln"><img src="${p.surat}" alt=""><div><h3>${esc(p.nom)}</h3><p>${esc(l.size)}, ${esc(l.color)}</p><p>${som(p.narx*l.n)}</p><div class="row"><div class="qty"><button data-q="-1" data-i="${i}" aria-label="Kamaytirish">−</button><output>${l.n}</output><button data-q="1" data-i="${i}" aria-label="Ko‘paytirish">+</button></div><button class="link" data-del="${i}">O‘chirish</button></div></div></div>`}).join('')||'<p class="empty">Savat hozircha bo‘sh. Katalogdan kiyim tanlang.</p>';
  const s=`<span>Jami</span><b>${som(total())}</b>`;$('cSum').innerHTML=s;$('fSum').innerHTML=s;$('cSum').hidden=!n;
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
function show(d){if(!d.open){d.showModal();d.scrollTop=0;document.body.style.overflow='hidden'}}
for(const d of [$('pd'),$('cd')]){d.addEventListener('close',()=>document.body.style.overflow='');d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()})}

/* ---------- mahsulot oynasi ---------- */
let cur,sel;
function openP(id){cur=byId[id];sel={size:cur.olchamlar.length===1?cur.olchamlar[0]:null,color:cur.ranglar[0][0],n:1};
  $('pImg').src=cur.surat;$('pImg').alt=cur.nom;$('pName').textContent=cur.nom;$('pPrice').textContent=som(cur.narx);$('pDesc').textContent=cur.tavsif;$('pErr').textContent='';drawP();show($('pd'))}
function drawP(){
  $('pSizes').innerHTML=cur.olchamlar.map(s=>`<button class="sz" aria-pressed="${s===sel.size}" data-s="${esc(s)}">${esc(s)}</button>`).join('');
  $('pColors').innerHTML=cur.ranglar.map(([n,c])=>`<button class="sw" style="background:${c}" aria-pressed="${n===sel.color}" aria-label="${esc(n)}" data-c="${esc(n)}"></button>`).join('');
  $('pColor').textContent=sel.color;$('pHint').textContent=sel.color!==cur.ranglar[0][0]?`Suratda ${cur.ranglar[0][0].toLowerCase()} ko‘rsatilgan.`:'';$('pQty').textContent=sel.n;
  $('pAsk').href=tg(`Assalomu alaykum! «${cur.nom}» haqida so‘ramoqchiman.\nO‘lcham: ${sel.size||'tanlanmagan'}\nRang: ${sel.color}\nNarx: ${som(cur.narx)}`);
}
$('pSizes').onclick=e=>{const b=e.target.closest('[data-s]');if(b){sel.size=b.dataset.s;$('pErr').textContent='';drawP()}};
$('pColors').onclick=e=>{const b=e.target.closest('[data-c]');if(b){sel.color=b.dataset.c;drawP()}};
$('pMinus').onclick=()=>{sel.n=Math.max(1,sel.n-1);drawP()};$('pPlus').onclick=()=>{sel.n=Math.min(99,sel.n+1);drawP()};
$('pAdd').onclick=()=>{if(!sel.size){$('pErr').textContent='Avval o‘lchamni tanlang, shundan keyin savatga qo‘shiladi.';$('pSizes').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});return}
  add(cur.id,sel.size,sel.color,sel.n);const r=$('pImg').getBoundingClientRect();$('pd').close();fly(cur.surat,r);toast('Savatga qo‘shildi')};

function fly(src,r){const bump=()=>{const c=$('cartBtn');c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit')};
  if(calm)return bump();
  const im=new Image,t=$('cartN').getBoundingClientRect(),w=Math.min(r.width,260),h=w*1.3,x=r.left+(r.width-w)/2,y=clamp(r.top,60,innerHeight-h);
  im.src=src;im.className='fly';im.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;document.body.append(im);
  const dx=t.left+t.width/2-x-w/2,dy=t.top+t.height/2-y-h/2;
  im.animate([{transform:'none',opacity:1},{transform:`translate(${dx*.45}px,${dy*.72-30}px) scale(.5)`,opacity:1,offset:.6},{transform:`translate(${dx}px,${dy}px) scale(.06)`,opacity:.5}],{duration:950,easing:'cubic-bezier(.45,.05,.3,1)'}).finished.catch(()=>{}).then(()=>{im.remove();bump()})}

/* ---------- katalog ---------- */
const TUR={'':'Hammasi',ustki:'Ustki kiyim',yengil:'Futbolka va sviter',shim:'Shim',poyabzal:'Poyabzal',aksessuar:'Aksessuar'};
let tur='';
$('chips').innerHTML=Object.entries(TUR).filter(([k])=>!k||ITEMS.some(p=>p.turi===k)).map(([k,v])=>`<button data-t="${k}" aria-pressed="${!k}">${v}</button>`).join('');
const norm=s=>s.toLowerCase().replace(/[‘’'`ʻʼ]/g,'');
function drawGrid(){
  const q=norm($('q').value.trim()),s=$('sort').value;
  let L=ITEMS.filter(p=>(!tur||p.turi===tur)&&(!q||norm([p.nom,TUR[p.turi],p.tavsif,...p.ranglar.map(r=>r[0])].join(' ')).includes(q)));
  if(s)L=[...L].sort((a,b)=>s==='up'?a.narx-b.narx:b.narx-a.narx);
  const mag=!tur&&!q&&!s;
  $('grid').innerHTML=L.map(p=>`<article class="card${mag&&p.katta?' big':''}" data-id="${p.id}"><div class="pic"><button data-open aria-label="${esc(p.nom)}, batafsil"><img src="${p.surat}" alt="" loading="lazy" decoding="async" width="900" height="1200"></button><div class="sizes"><p>O‘lchamni tanlang</p><div>${p.olchamlar.map(z=>`<button data-size="${esc(z)}">${esc(z)}</button>`).join('')}</div></div></div><div class="meta"><div><h3>${esc(p.nom)}</h3><p>${som(p.narx)}</p></div><button class="plusb" aria-expanded="false" aria-label="${esc(p.nom)}: o‘lcham tanlash"></button></div></article>`).join('');
  $('kCount').textContent=L.length+' ta mahsulot';$('none').hidden=!!L.length;
}
const shut=()=>document.querySelectorAll('.card.open').forEach(c=>{c.classList.remove('open');c.querySelector('.plusb').setAttribute('aria-expanded','false')});
$('grid').onclick=e=>{const c=e.target.closest('.card'),b=e.target.closest('button');if(!c||!b)return;const p=byId[c.dataset.id];
  if(b.dataset.size){add(p.id,b.dataset.size,p.ranglar[0][0]);fly(p.surat,c.querySelector('img').getBoundingClientRect());shut();toast(`${p.nom}, ${b.dataset.size}: savatda`)}
  else if(b.matches('.plusb')){const o=c.classList.contains('open');shut();if(!o){c.classList.add('open');b.setAttribute('aria-expanded','true')}}
  else openP(p.id)};
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;tur=b.dataset.t;for(const x of $('chips').children)x.setAttribute('aria-pressed',x===b);b.scrollIntoView({inline:'center',block:'nearest'});drawGrid();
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
$('shopCard').textContent=SHOP.karta?`Do‘kon kartasi: ${SHOP.karta}${SHOP.kartaEgasi?', '+SHOP.kartaEgasi:''}`:'Do‘kon karta raqamini sotuvchi buyurtmani tasdiqlagach Telegramda yuboradi.';
$('pick').textContent=SHOP.manzil?`Olib ketish manzili: ${SHOP.manzil}`:`Olib ketish shahri: ${SHOP.shahar}. Aniq manzilni sotuvchi Telegramda yuboradi.`;
function text(){const y=$('uY').checked;return [`Yangi buyurtma: ${SHOP.nom}`,'',...cart.map((l,i)=>`${i+1}. ${byId[l.id].nom}, ${l.size}, ${l.color}, ${l.n} ta: ${som(byId[l.id].narx*l.n)}`),'',`Jami: ${som(total())}`,'',`Ism: ${v('fIsm')} ${v('fFam')}`,`Telefon: ${fmtTel(digits(v('fTel')))}`,`Telegram: @${v('fTg').replace(/^(https?:\/\/)?(t\.me\/)?@?/,'')}`,y?`Yetkazish: ${v('fMan')}`:'Olib ketish',`To‘lov: kartaga o‘tkazma, mijoz kartasi oxiri ${v('fKar')}`,...(v('fIz')?[`Izoh: ${v('fIz')}`]:[])].join('\n')}
function order(){const y=$('uY').checked;$('lMan').hidden=!y;$('pick').hidden=y;$('send').href=tg(text());if(!$('done').hidden)$('raw').value=text()}
function check(){const bad=[];
  const T=(i,ok,m)=>{$(i).setAttribute('aria-invalid',!ok);if(!ok)bad.push([i,m])};
  T('fIsm',v('fIsm').length>1,'Ismingizni yozing.');T('fFam',v('fFam').length>1,'Familiyangizni yozing.');
  T('fTel',telOk(),'Telefon raqamni to‘liq yozing: +998 va 9 ta raqam.');
  T('fTg',(TG&&!v('fTg'))||/^(https?:\/\/)?(t\.me\/)?@?[a-z]\w{4,31}$/i.test(v('fTg')),'Telegram username kamida 5 belgi bo‘ladi, masalan @username.');
  T('fMan',!$('uY').checked||v('fMan').length>4,'Yetkazish manzilini yozing.');T('fKar',/^\d{4}$/.test(v('fKar')),'Kartangizning oxirgi 4 raqamini yozing.');
  $('fErr').textContent=bad.length?bad[0][1]:'';if(bad.length)$(bad[0][0]).focus();return !bad.length&&count()>0}
const done=m=>{$('done').hidden=false;$('doneT').textContent=m;$('raw').value=text();$('done').scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})};
$('of').addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');$('fErr').textContent='';save('bb-form',{...Object.fromEntries(F.map(i=>[i,$(i).value])),usul:$('uO').checked?'o':'y'});order()});
$('of').onsubmit=e=>{e.preventDefault();$('send').click()};
$('send').onclick=e=>{if(TG){e.preventDefault();return botga()}order();if(!check())return e.preventDefault();done('Telegram ochiladi. Tayyor matnni yuborsangiz, buyurtma do‘konga yetib boradi. Ochilmasa, matnni nusxalab @'+SHOP.telegram+' ga yuboring.')};
$('copy').onclick=async()=>{if(!check())return;try{await navigator.clipboard.writeText(text());done('Matn nusxalandi. Uni @'+SHOP.telegram+' ga yuboring.')}catch{done('Nusxalab bo‘lmadi. Quyidagi matnni belgilab, qo‘lda nusxalang.');$('raw').focus();$('raw').select()}};
/* Telegram ichida buyurtma to'g'ridan-to'g'ri botga boradi */
let yub;async function botga(){if(yub||!check())return;yub=1;$('send').textContent='Yuborilmoqda…';
  try{const j=await(await fetch('api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({initData:TG.initData,items:cart,ism:v('fIsm')+' '+v('fFam'),tel:v('fTel'),usul:$('uY').checked?'y':'o',manzil:v('fMan'),karta4:v('fKar'),izoh:v('fIz')})})).json();
    if(!j.ok)throw new Error(j.xato);
    cart=[];$('fKar').value='';drawCart();$('lines').innerHTML=`<p class="empty"><b>Buyurtma №${j.id} qabul qilindi.</b><br>Hozircha pul o‘tkazmang. Admin mahsulot borligini tasdiqlagach, to‘lov ma’lumoti bot chatiga keladi.</p>`;TG.HapticFeedback?.notificationOccurred('success')}
  catch(e){$('fErr').textContent=e instanceof TypeError||e instanceof SyntaxError?'Internet uzildi, buyurtma yuborilganini botdagi «Buyurtmalarim»dan tekshiring.':e.message}
  yub=0;$('send').textContent='Buyurtma berish'}
if(TG){TG.ready();TG.expand();try{TG.disableVerticalSwipes();TG.setHeaderColor('#2b2e18');TG.setBackgroundColor('#f1eadc')}catch{}
  const u=TG.initDataUnsafe.user||{};if(!$('fIsm').value)$('fIsm').value=u.first_name||'';if(!$('fFam').value)$('fFam').value=u.last_name||'';if(!$('fTg').value&&u.username)$('fTg').value='@'+u.username;
  $('copy').hidden=true;$('fTg').placeholder='@username (bo‘lsa)';$('qadam3').textContent='Buyurtma botga boradi. Admin tasdiqlagach, to‘lov ma’lumoti chatga keladi.';
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="https://t.me/"]');if(a&&a.id!=='send'){e.preventDefault();TG.openTelegramLink(a.href)}})}
$('clear').onclick=()=>{cart=[];$('done').hidden=true;$('fKar').value='';drawCart();$('cd').close();toast('Rahmat!')};

/* ---------- krossovka ---------- */
const N=SHOP.kadrlar,ctx=$('cv').getContext('2d'),fr=[];let drawn=-1;
const hero=byId['krossovka-gum']||ITEMS[0];$('shoeOpen').textContent=`Ko‘rish, ${som(hero.narx)}`;$('shoePlus').onclick=$('shoeOpen').onclick=()=>openP(hero.id);
function frame(i){let k=i;while(k>0&&!(fr[k]&&fr[k].ok))k--;const im=fr[k];if(!im||!im.ok||k===drawn)return;drawn=k;ctx.clearRect(0,0,840,756);ctx.drawImage(im,0,0)}
const get=i=>new Promise(r=>{const im=fr[i]=new Image;im.onload=()=>{im.ok=true;r()};im.onerror=r;im.src=`img/s/${String(i).padStart(2,'0')}.webp`});
/* avval 1-kadr, keyin qolgan kadrlar, keyin garderob */
get(0).then(async()=>{frame(0);const o=[];for(const s of [8,4,2,1])for(let i=0;i<N;i+=s)if(!o.includes(i)&&i)o.push(i);
  const run=async()=>{while(o.length)await get(o.shift())};await Promise.all([run(),run(),run(),run()]);drawn=-1;wake();wLoad()});
let wStarted;const wLoad=()=>{if(!wStarted){wStarted=1;$('wImg').src='img/garderob.webp'}};

/* ---------- garderob kamerasi ---------- */
const order2=['palto-tuya','bomber-zaytun','sviter-orma','kosuxa-qora','futbolka-oq','vodolazka-jigar','blazer-kok','trench-bej','sumka-konyak','tufli-bej','chelsi-qora','lofer-zamsh','krossovka-oq'];
const W=order2.map(i=>byId[i]).filter(p=>p&&p.garderob),AR=2720/1536;
$('spots').innerHTML=W.map((p,i)=>`<button class="spot" data-i="${i}" style="left:${p.garderob.x}%;top:${p.garderob.y}%" aria-label="${esc(p.nom)}, ${som(p.narx)}"><i></i></button>`).join('');
$('spots').onclick=e=>{const b=e.target.closest('.spot');if(b)openP(W[b.dataset.i].id)};$('wPlus').onclick=()=>openP(W[wi<0?0:wi].id);
const spots=[...$('spots').children];
let vw,vh,base,cams,wi=-2,hTop,hLen,wTop,wLen,kTop;
function measure(){vw=html.clientWidth;vh=document.querySelector('.stage').clientHeight;const wide=vw>=900;
  const z=wide?Math.max(vw*2.5,vh*2.1*AR):Math.max(vw*4.6,vh*1.45*AR);base=z;$('cam').style.width=z+'px';$('cam').style.height=z/AR+'px';
  const cover=wide?Math.max(vw,vh*AR):vw;
  const fit=(x,y,s)=>{const w=z*s,h=w/AR;return{s,x:w<=vw?(vw-w)/2:clamp(vw/2-x*w,vw-w,0),y:h<=vh?(vh-h)/2:clamp(vh*.47-y*h,vh-h-(y>.7?vh*.1:0),0)}};
  cams=[fit(.5,.5,cover/z),...W.map(p=>{const g=p.garderob;return fit(g.x/100,g.y/100,g.y>70?.94:1)})];
  const a=$('kirish'),b=$('garderob');hTop=a.offsetTop;hLen=a.offsetHeight-vh;wTop=b.offsetTop;wLen=b.offsetHeight-vh;kTop=$('katalog').offsetTop;wi=-2;wake()}

/* ---------- scroll ---------- */
let y=scrollY,raf=0;const wake=()=>{if(!raf)raf=requestAnimationFrame(tick)};
function tick(){raf=0;const t=scrollY,far=Math.abs(t-y)>vh*2.5;y=calm||far?t:y+(t-y)*.14;if(Math.abs(t-y)<.4)y=t;draw();if(y!==t)wake()}
function draw(){
  document.getElementById('top').classList.toggle('day',scrollY>kTop-50);
  const c=scrollY>kTop-vh*.5&&scrollY<$('aloqa').offsetTop-vh*.7;if(c!==inCat){inCat=c;miniShow()}
  if(y<hTop+hLen+vh){
    const p=clamp((y-hTop)/hLen),wide=vw>=900,m=step(p,.04,.42),dx=wide?vw*(.175*(1-m)-.05*m):-vw*.04*(1-m);
    frame(Math.round(clamp((p-.03)/.9)*N)%N);
    $('shoe').style.transform=`translate(calc(-50% + ${dx}px),0) scale(${1+(wide?.0:.06)*m})`;
    const o=1-step(p,.06,.26),n=step(p,.36,.56);
    for(const [e,a,d] of [[$('sayA'),o,-(1-o)*50],[$('sayB'),n,(1-n)*60]]){e.style.opacity=a;e.style.visibility=a<.02?'hidden':'visible';e.style.transform=`translateX(${d}px)`}
  }
  if(y>wTop-vh*2.5)wLoad();
  if(W.length&&y>wTop-vh&&y<wTop+wLen+vh){
    const p=clamp((y-wTop)/wLen)*(W.length+.9)-.35,q=clamp(p,0,W.length),i=Math.min(Math.floor(q),W.length-1),f=q-i,k=i===0?ease(f):ease(clamp((f-.22)/.6));
    const a=cams[i],b=cams[i+1],s=a.s*Math.pow(b.s/a.s,k),r=Math.abs(b.s-a.s)<1e-4?k:(s-a.s)/(b.s-a.s),X=a.x+(b.x-a.x)*r,Y=a.y+(b.y-a.y)*r;
    $('cam').style.transform=`translate3d(${X}px,${Y}px,0) scale(${s})`;
    $('cam').style.setProperty('--k',(vw<900&&s<.4?.82:1)/s);
    const h=step(q,.12,.4),now=k>.5?i:i-1;$('whead').style.opacity=1-h;$('wbar').style.opacity=step(q,.5,.8);$('wbar').style.visibility=q>.5?'visible':'hidden';
    if(now!==wi){wi=now;spots.forEach((e,j)=>e.classList.toggle('on',j===now));const w=W[Math.max(0,now)];$('wName').textContent=w.nom;$('wPrice').textContent=som(w.narx);$('wNum').textContent=`${Math.max(0,now)+1} / ${W.length}`}
  }
}
addEventListener('scroll',wake,{passive:true});
let lw=0;addEventListener('resize',()=>{if(html.clientWidth!==lw||innerWidth>=900){lw=html.clientWidth;measure()}});lw=html.clientWidth;
drawGrid();drawCart();measure();document.fonts?.ready.then(measure);addEventListener('load',measure);
const pid=new URLSearchParams(location.search).get('p');if(byId[pid]){$('katalog').scrollIntoView({behavior:'instant'});openP(pid)}
}
