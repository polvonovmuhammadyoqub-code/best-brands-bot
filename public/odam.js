/* Maneken tanasi: odam shakli bir necha sodda shakldan (ellipsoid, konus) silliq qo'shib chiziladi
   (masofa maydoni), keyin brauzerning o'zida sirt to'riga aylantiriladi. Rasm yoki model yuklanmaydi. */

/* tana o'lchamlari (metr), oyoq tagi y=0. Kiyimlar ham shu o'lchamlardan yasaladi */
export const TANA=[[.86,.12,.095],[.9,.158,.112],[.95,.17,.117],[1.0,.172,.118],[1.06,.157,.112],[1.13,.153,.11],[1.21,.161,.116],[1.29,.178,.126],[1.36,.188,.13],[1.41,.191,.124],[1.45,.176,.108],[1.485,.135,.09],[1.515,.08,.07],[1.54,.058,.058]];
const lerp=(a,b,k)=>a+(b-a)*k,clamp01=v=>Math.max(0,Math.min(1,v));
export const prof=y=>{for(let i=1;i<TANA.length;i++)if(y<=TANA[i][0]){const a=TANA[i-1],b=TANA[i],k=clamp01((y-a[0])/(b[0]-a[0]));return [lerp(a[1],b[1],k),lerp(a[2],b[2],k)]}return TANA.at(-1).slice(1)};
export const QOL=s=>({S:[.198*s,1.428,0],E:[.243*s,1.158,-.012],W:[.263*s,.918,.028],H:[.268*s,.8,.042]});
export const OYOQ=s=>[[.95,.088*s,0,.088],[.86,.089*s,.003,.082],[.74,.09*s,.006,.072],[.6,.091*s,.01,.062],[.52,.092*s,.012,.055],[.44,.093*s,.008,.057],[.36,.094*s,.002,.057],[.25,.095*s,-.004,.047],[.15,.096*s,-.004,.039],[.09,.096*s,-.002,.036]];

/* ---------- masofa funksiyalari ---------- */
const len3=(x,y,z)=>Math.sqrt(x*x+y*y+z*z);
function ell(px,py,pz,c,r){const x=(px-c[0])/r[0],y=(py-c[1])/r[1],z=(pz-c[2])/r[2],k0=len3(x,y,z),k1=len3(x/r[0],y/r[1],z/r[2]);return k1?k0*(k0-1)/k1:-Math.min(...r)}
function sph(px,py,pz,c,r){return len3(px-c[0],py-c[1],pz-c[2])-r}
/* iki nuqta orasidagi silliq konus (uchlari yumaloq) */
function cone(px,py,pz,a,b,r1,r2){const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],l2=bx*bx+by*by+bz*bz,rr=r1-r2,a2=l2-rr*rr,il2=1/l2;
  const qx=px-a[0],qy=py-a[1],qz=pz-a[2],y=qx*bx+qy*by+qz*bz,z=y-l2;
  const cx=qx*l2-bx*y,cy=qy*l2-by*y,cz=qz*l2-bz*y,x2=cx*cx+cy*cy+cz*cz,y2=y*y*l2,z2=z*z*l2,k=Math.sign(rr)*rr*rr*x2;
  if(Math.sign(z)*a2*z2>k)return Math.sqrt(x2+z2)*il2-r2;if(Math.sign(y)*a2*y2<k)return Math.sqrt(x2+y2)*il2-r1;return (Math.sqrt(x2*a2*il2)+y*rr)*il2-r1}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const smax=(a,b,k)=>-smin(-a,-b,k);
const L3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);

/* ---------- sirt to'ri (surface nets) ---------- */
const CORN=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
const EDGE=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
function nets(f,lo,hi,h){
  const nx=Math.ceil((hi[0]-lo[0])/h)+1,ny=Math.ceil((hi[1]-lo[1])/h)+1,nz=Math.ceil((hi[2]-lo[2])/h)+1,F=new Float32Array(nx*ny*nz);
  /* avval siyrak to'r: sirtdan uzoq nuqtalar aniq hisoblanmaydi (tezlik uchun) */
  const Q=4,H=h*Q,mx=Math.ceil((nx-1)/Q)+1,my=Math.ceil((ny-1)/Q)+1,mz=Math.ceil((nz-1)/Q)+1,D=new Float32Array(mx*my*mz),band=H*1.9;
  let n=0;for(let k=0;k<mz;k++)for(let j=0;j<my;j++)for(let i=0;i<mx;i++)D[n++]=f(lo[0]+i*H,lo[1]+j*H,lo[2]+k*H);
  n=0;for(let k=0;k<nz;k++){const kk=Math.round(k/Q);for(let j=0;j<ny;j++){const jj=Math.round(j/Q);for(let i=0;i<nx;i++){
    const c0=D[Math.round(i/Q)+mx*(jj+my*kk)];F[n++]=Math.abs(c0)>band?c0:f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h)}}}
  const G=(i,j,k)=>F[i+nx*(j+ny*k)],cx=nx-1,cy=ny-1,V=new Int32Array(cx*cy*(nz-1)).fill(-1),pos=[],ind=[],c=new Float32Array(8);
  for(let k=0;k<nz-1;k++)for(let j=0;j<cy;j++)for(let i=0;i<cx;i++){let m=0;
    for(let q=0;q<8;q++){const o=CORN[q];c[q]=G(i+o[0],j+o[1],k+o[2]);if(c[q]<0)m|=1<<q}
    if(m===0||m===255)continue;let sx=0,sy=0,sz=0,cnt=0;
    for(const [a,b] of EDGE){if((c[a]<0)===(c[b]<0))continue;const t=c[a]/(c[a]-c[b]),A=CORN[a],B=CORN[b];sx+=A[0]+(B[0]-A[0])*t;sy+=A[1]+(B[1]-A[1])*t;sz+=A[2]+(B[2]-A[2])*t;cnt++}
    V[i+cx*(j+cy*k)]=pos.length/3;pos.push(lo[0]+(i+sx/cnt)*h,lo[1]+(j+sy/cnt)*h,lo[2]+(k+sz/cnt)*h)}
  const C=(i,j,k)=>V[i+cx*(j+cy*k)],quad=(a,b,c2,d,flip)=>{if(a<0||b<0||c2<0||d<0)return;flip?ind.push(a,d,c2,a,c2,b):ind.push(a,b,c2,a,c2,d)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=G(i,j,k)<0;
    if(i<cx&&s!==(G(i+1,j,k)<0))quad(C(i,j-1,k-1),C(i,j,k-1),C(i,j,k),C(i,j-1,k),s);
    if(j<cy&&s!==(G(i,j+1,k)<0))quad(C(i-1,j,k-1),C(i-1,j,k),C(i,j,k),C(i,j,k-1),s);
    if(k<nz-1&&s!==(G(i,j,k+1)<0))quad(C(i-1,j-1,k),C(i,j-1,k),C(i,j,k),C(i-1,j,k),s)}
  /* tashqariga qarasin: uchburchak normali masofa funksiyasi o'sadigan tomonga */
  const P=new Float32Array(pos),I=new Uint32Array(ind);let dot=0;
  for(let q=0;q<I.length;q+=3*Math.max(1,Math.floor(I.length/3/300))){const a=I[q]*3,b=I[q+1]*3,c2=I[q+2]*3;
    const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c2]-P[a],vy=P[c2+1]-P[a+1],vz=P[c2+2]-P[a+2];
    const nx2=uy*vz-uz*vy,ny2=uz*vx-ux*vz,nz2=ux*vy-uy*vx,x=(P[a]+P[b]+P[c2])/3,y=(P[a+1]+P[b+1]+P[c2+1])/3,z=(P[a+2]+P[b+2]+P[c2+2])/3,e=h*.5;
    dot+=nx2*(f(x+e,y,z)-f(x-e,y,z))+ny2*(f(x,y+e,z)-f(x,y-e,z))+nz2*(f(x,y,z+e)-f(x,y,z-e))}
  if(dot<0)for(let q=0;q<I.length;q+=3){const t=I[q+1];I[q+1]=I[q+2];I[q+2]=t}
  return {pos:P,ind:I}}

/* ---------- tana qismlari ---------- */
export function odam(sifat=1){
  const h=(a)=>a/sifat;
  /* tana: belidan bo'yingacha ellipsli kesimlar, ustiga ko'krak, yelka, dumba */
  /* har bir shaklning chegara shari: uzoqdagi shakllar hisoblanmaydi */
  const shakl=[],K=.028;
  const E=(c,r)=>shakl.push({c,R:Math.max(...r),f:(x,y,z)=>ell(x,y,z,c,r)});
  const S2=(c,r)=>shakl.push({c,R:r,f:(x,y,z)=>sph(x,y,z,c,r)});
  const C2=(a,b,r1,r2)=>shakl.push({c:L3(a,b,.5),R:len3(b[0]-a[0],b[1]-a[1],b[2]-a[2])/2+Math.max(r1,r2),f:(x,y,z)=>cone(x,y,z,a,b,r1,r2)});
  C2([0,1.49,-.004],[0,1.66,.01],.066,.056);
  for(const s of [-1,1]){const q=QOL(s),O=OYOQ(s);
    E([.19*s,1.418,-.004],[.062,.064,.058]);                       // yelka
    C2([.035*s,1.53,-.016],[.16*s,1.458,-.01],.048,.036);          // bo'yin-yelka mushagi
    E([.066*s,1.315,.074],[.07,.052,.045]);                        // ko'krak
    E([.062*s,.93,-.044],[.07,.078,.06]);                          // dumba
    {const A=[q.S,q.E,q.W];shakl.push({c:q.E,R:.32,f:(x,y,z)=>Math.min(cone(x,y,z,A[0],A[1],.05,.04),cone(x,y,z,A[1],A[2],.04,.03))})}   // qo'l: bo'g'imlarda do'mbaymasin
    E(L3(q.S,q.E,.48).map((v,i)=>i===2?v+.01:v),[.04,.075,.041]); // bilak oldi
    E(L3(q.E,q.W,.28),[.037,.075,.036]);                           // tirsakdan pastki mushak
    {const P=O.map(r=>[r[1],r[0],r[2]]),R=O.map(r=>r[3]);shakl.push({c:[.09*s,.52,0],R:.55,f:(x,y,z)=>{let d=9;for(let i=0;i<P.length-1;i++)d=Math.min(d,cone(x,y,z,P[i],P[i+1],R[i],R[i+1]));return d}})}   // oyoq
    S2([.092*s,.52,.026],.04);                                     // tizza
    E([.094*s,.39,-.008],[.05,.09,.045]);                          // boldir
    E([.088*s,.76,.016],[.07,.13,.064])}                           // son
  const tana=(x,y,z)=>{const yy=Math.min(1.56,Math.max(.84,y)),[rx,rz]=prof(yy),k=Math.sqrt((x/rx)**2+(z/rz)**2);
    let d=(k-1)*Math.min(rx,rz)*.92;const dy=Math.max(.84-y,y-1.56,0);if(dy>0)d=Math.max(d,0)+dy;
    for(const g of shakl){const c=g.c;if(len3(x-c[0],y-c[1],z-c[2])-g.R>d+K)continue;d=smin(d,g.f(x,y,z),K)}return Math.max(d,.075-y)};
  /* bosh va yuz */
  const B=[0,1.752,-.004];
  const HS=1.06,bosh=(X,Y,Z)=>bosh0(X/HS,1.66+(Y-1.66)/HS,Z/HS)*HS,soch=(X,Y,Z)=>soch0(X/HS,1.66+(Y-1.66)/HS,Z/HS)*HS;
  const bosh0=(x,y,z)=>{let d=ell(x,y,z,B,[.079,.099,.097]);
    d=smin(d,ell(x,y,z,[0,1.69,.028],[.069,.057,.068]),.03);                    // jag'
    d=smin(d,sph(x,y,z,[0,1.658,.072],.022),.02);                               // iyak
    d=smin(d,ell(x,y,z,[0,1.768,.07],[.058,.014,.026]),.02);                    // qosh suyagi
    for(const s of [-1,1]){d=smin(d,ell(x,y,z,[.041*s,1.722,.064],[.026,.022,.023]),.02);     // yonoq
      d=smin(d,ell(x,y,z,[.08*s,1.737,.002],[.011,.03,.019]),.008);                         // quloq
      d=smax(d,-sph(x,y,z,[.031*s,1.748,.094],.0145),.01);                                 // ko'z o'yig'i
      d=smin(d,sph(x,y,z,[.031*s,1.747,.0795],.0112),.003);                                // ko'z
      d=smin(d,ell(x,y,z,[.031*s,1.7535,.0835],[.0155,.0055,.0115]),.004);                   // qovoq
      d=smin(d,sph(x,y,z,[.012*s,1.715,.096],.0088),.008)}                                 // burun qanoti
    d=smin(d,cone(x,y,z,[0,1.758,.088],[0,1.717,.106],.0085,.0125),.012);       // burun
    d=smin(d,ell(x,y,z,[0,1.684,.091],[.021,.0068,.01]),.006);                  // ustki lab
    d=smin(d,ell(x,y,z,[0,1.6725,.089],[.018,.0078,.0105]),.006);               // pastki lab
    d=smax(d,-ell(x,y,z,[0,1.6785,.1],[.019,.0014,.008]),.003);                 // og'iz chizig'i
    d=smin(d,cone(x,y,z,[0,1.49,-.004],[0,1.68,.012],.0635,.0535),.03);         // bo'yin (tanadagidan sal ingichka: chok ko'rinmasin)
    d=smin(d,sph(x,y,z,[0,1.6,.045],.009),.012);                                // kekirdak
    return Math.max(d,1.565-y)};
  /* soch: boshning ustki qismi, peshona va ensadan qirqilgan */
  const soch0=(x,y,z)=>{let d=ell(x,y,z,[B[0],B[1]+.012,B[2]-.004],[.087,.106,.105]);d=smin(d,ell(x,y,z,[0,1.83,.035],[.06,.03,.055]),.03);
    let chiz=z>.045?1.79:1.79-(.045-z)*.72;if(Math.abs(x)>.062&&z>-.035)chiz=Math.min(chiz,1.762-Math.max(0,.03-Math.abs(z-.01))*1.1);d=smax(d,chiz-y,.006);
    d=smax(d,-ell(x,y,z,[.082*Math.sign(x||1),1.737,.002],[.02,.036,.026]),.004);
    d=smax(d,-(ell(x,y,z,B,[.079,.099,.097])-.002),.002);
    for(const s of [-1,1]){d=Math.min(d,ell(x,y,z,[.024*s,1.7695,.091],[.012,.0052,.0065]));d=Math.min(d,ell(x,y,z,[.041*s,1.768,.087],[.012,.0045,.006]))}
    return d};
  /* kaft va barmoqlar: kaft tanaga qaraydi, bosh barmoq oldinda */
  const qol=s=>{const q=QOL(s),P=[.268*s,.865,.036];
    return (x,y,z)=>{let d=ell(x,y,z,P,[.0155,.046,.037]);d=smin(d,cone(x,y,z,q.W,P,.028,.024),.02);
      [[.018,.07,.0088],[.0305,.078,.0094],[.043,.074,.0092],[.0555,.06,.0082]].forEach(([oz,l,r])=>{const a=[.268*s,.832,oz],m=[.265*s,.832-l*.55,oz+.004],b=[.256*s,.832-l,oz+.012];d=smin(d,Math.min(cone(x,y,z,a,m,r,r*.94),cone(x,y,z,m,b,r*.94,r*.8)),.005)});
      d=smin(d,cone(x,y,z,[.262*s,.878,.068],[.254*s,.838,.082],.0105,.0085),.008);return d}};
  const tovon=s=>(x,y,z)=>{let d=sph(x,y,z,[.096*s,.088,-.002],.036);
    d=smin(d,sph(x,y,z,[.1*s,.034,-.038],.032),.03);d=smin(d,cone(x,y,z,[.1*s,.036,-.025],[.104*s,.024,.118],.033,.026),.03);
    d=smin(d,ell(x,y,z,[.104*s,.02,.147],[.036,.019,.03]),.02);return Math.max(d,-y)};
  const G=(f,lo,hi,c)=>nets(f,lo,hi,h(c));
  /* ichki shortik: tananing o'zidan 7 mm qalin qobiq */
  const ich=(x,y,z)=>smax(smax(smax(tana(x,y,z)-.007,y-1.035,.006),.775-y,.006),Math.abs(x)-.195,.004);
  return {
    ich:G(ich,[-.3,.74,-.17],[.3,1.06,.17],.0085),
    tana:G(tana,[-.32,.06,-.17],[.32,1.6,.18],.0085),
    bosh:G(bosh,[-.108,1.5,-.13],[.108,1.885,.14],.0033),
    soch:G(soch,[-.108,1.62,-.13],[.108,1.9,.13],.0033),
    qol:[-1,1].map(s=>G(qol(s),[s>0?.225:-.31,.72,-.02],[s>0?.31:-.225,.94,.1],.0026)),
    tovon:[-1,1].map(s=>G(tovon(s),[s>0?.045:-.155,-.005,-.08],[s>0?.155:-.045,.13,.19],.0036))}
}
