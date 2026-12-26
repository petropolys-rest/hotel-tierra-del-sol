{
const $=i=>document.getElementById(i),g=$('cv').getContext('2d'),ESC=PROYECTO.escala,FPS=PROYECTO.fps,{estado,val}=MO;
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,ic=n=>`<svg class="i"><use href="#s-${n}"/></svg>`;
const TP=PROYECTO.tipos,K=Object.fromEntries(Object.entries(TP).map(([k,v])=>[k,v.k])),NP={tiempo:'Tiempo',escala:'Escala',posy:'Posición Y',sub:'Subida',abre:'Apertura',vol:'Volumen'},UN={tiempo:' %',escala:' %',posy:' px',sub:' %',abre:' %',vol:' %'},DE={video:['tiempo','escala','posy'],luz:[],ajuste:[],texto:['sub'],forma:['abre'],audio:['vol']},NF=Object.fromEntries(PROYECTO.efectos.flatMap(g=>g[1]));
const DS=PROYECTO.cortos,A0=.12,EX=ESC+A0,X=t=>(t+A0)/EX*100;
const num=(p,v)=>(p=='escala'?v.toFixed(1):Math.round(v))+UN[p];
$('nom').textContent=PROYECTO.nombre;$('comp').textContent=PROYECTO.comp;
const mini={},ICO={audio:ic('son'),texto:'T',forma:'—',ajuste:ic('ajus')};document.querySelector('.dat').textContent=PROYECTO.datos;
function lista(){for(const[n,q]of[['n1',90],['n2',90],['n3',200],['luces',60],['destellos',60],['cierre',130],['comida',24],['viento',22]])mini[n]='data:image/webp;base64,'+TIRAS[n][q];
$('lista').innerHTML=PROYECTO.material.map(([u,n,t,d])=>`<div class="fila" data-u="${u}">${mini[u]?`<img alt="" src="${mini[u]}">`:`<span class="ico" style="color:${K[t]}">${ICO[t]}</span>`}<span>${n}<br><small>${TP[t].t}</small></span><small class="num">${d}</small></div>`).join('')}
$('efs').innerHTML=PROYECTO.efectos.map(([g,l])=>`<p class="gr">${g}</p>`+l.map(([u,n])=>`<div class="ef" data-u="${u}">${n}</div>`).join('')).join('');
$('regla').innerHTML=Array.from({length:Math.ceil(ESC)},(_,i)=>`<i class="num" style="left:${X(i)}%">${i}s</i>`).join('');
const onda=n=>`<svg viewBox="0 0 320 20" preserveAspectRatio="none">${ONDAS[n].map((h,i)=>`<rect x="${i}" y="${(10-h*9).toFixed(1)}" width=".7" height="${(h*18).toFixed(1)}" fill="#12301a"/>`).join('')}</svg>`;
const auds={};for(const p of PASOS)if(p.op=='capa'&&p.tipo=='audio'){const a=auds[p.src]=new Audio(p.src+'.mp3');a.preload='auto'}const AU=Object.values(auds);
let k=0,extra=null,S=estado(0),T=0,sel=null,sucio=true,rep=null,arm=0,vel=.8,turno=0,mudo=false;const oc=new Set,els=new Map;
const tc=t=>{const f=Math.round(t*FPS),z=n=>String(n).padStart(2,'0');return`00:00:${z(Math.floor(f/FPS))}:${z(f%FPS)}`};
// ---- linea de tiempo
function filas(nueva){const F=$('filas'),orden=[...S.capas.filter(c=>c.tipo!='audio').reverse(),...S.capas.filter(c=>c.tipo=='audio')],vivos=new Set(orden.map(c=>c.id));
 for(const[id,e]of els)if(!vivos.has(id)){e.r.remove();els.delete(id);oc.delete(id)}
 orden.forEach((c,i)=>{let e=els.get(c.id);if(!e){const r=document.createElement('div');r.className='capa'+(nueva==c.id&&!quieto?' nueva':'');r.style.setProperty('--k',K[c.tipo]);r.innerHTML=`<div class="cab"><div class="iz"><button class="oj" aria-pressed="true">${ic(c.tipo=='audio'?'son':'ojo')}</button><span class="no num"></span><span class="co"></span><button class="nm"></button><span class="ds"></span></div><div class="ca"><button class="ba"></button></div></div>`;const q=s=>r.querySelector(s);e={r,no:q('.no'),nm:q('.nm'),ds:q('.ds'),ba:q('.ba'),oj:q('.oj'),subs:new Map};e.nm.textContent=c.nombre;if(c.tipo=='audio'){e.ba.innerHTML=onda(c.src);const v=e.ba.firstChild;v.style.width=PROYECTO.dura/(c.b-c.a)*100+'%';v.style.marginLeft=-c.a/(c.b-c.a)*100+'%'}
   e.nm.onclick=e.ba.onclick=()=>{para();alto();elige(c.id);const d=S.de(c.id);if(T<d.a||T>=d.b)ir(d.a+.05)};
   e.oj.onclick=()=>{const v=oc.has(c.id);v?oc.delete(c.id):oc.add(c.id);e.oj.setAttribute('aria-pressed',v);e.oj.innerHTML=ic(v?(c.tipo=='audio'?'son':'ojo'):(c.tipo=='audio'?'mud':'noojo'));r.classList.toggle('oc',!v);sucio=true;suena()};els.set(c.id,e)}
  if(F.children[i]!==e.r)F.insertBefore(e.r,F.children[i]||null);e.no.textContent=i+1;e.oj.setAttribute('aria-label',(c.tipo=='audio'?'Sonido de ':'Ver ')+c.nombre);e.ds.textContent=c.fx.map(f=>DS[f]).join(', ');e.ba.setAttribute('aria-label',`${c.nombre}, de ${c.a.toFixed(1)} a ${c.b.toFixed(1)} segundos`);e.ba.style.left=X(c.a)+'%';e.ba.style.width=(c.b-c.a)/EX*100+'%';e.r.classList.toggle('sel',sel==c.id);
  for(const[p,s]of e.subs)if(!c.props[p]){s.r.remove();e.subs.delete(p)}
  for(const p of DE[c.tipo])if(c.props[p]){let s=e.subs.get(p);if(!s){const r=document.createElement('div');r.className='sub';r.innerHTML=`<div class="iz"><span></span><b class="num"></b></div><div class="ca"></div>`;r.querySelector('span').textContent=NP[p];e.r.append(r);s={r,v:r.querySelector('b'),ca:r.querySelector('.ca'),n:0};e.subs.set(p,s)}
   const f=c.props[p];s.ca.innerHTML=`<span class="un" style="left:${X(f[0][0])}%;width:${(f.at(-1)[0]-f[0][0])/EX*100}%"></span>`+f.map((q,j)=>`<span class="lla${j>=s.n&&!quieto?' nv':''}" style="left:${X(q[0])}%"><svg><use href="#s-rom"/></svg></span>`).join('');s.n=f.length}})}
// ---- panel de controles
let ctl=null;
function controles(){const c=S.de(sel),P=$('props');$('csel').textContent=c?c.nombre:'ninguna capa';ctl=null;if(!c){P.innerHTML='<p class="gr">Elige una capa para ver sus valores.</p>';return}
 const an=DE[c.tipo].filter(p=>c.props[p]);P.innerHTML=`<p class="gr">${{video:'Transformar',luz:'Se suma a lo de abajo',ajuste:'Cambia el color de todo lo de abajo',texto:'Animación',forma:'Animación',audio:'Audio'}[c.tipo]}</p>`+DE[c.tipo].map(p=>`<div class="pr${c.props[p]?' an':p in c.vals?' fijo':''}" data-c="${p}"><span class="cr">${ic('cro')}</span><span>${NP[p]}</span><b class="num"></b></div>`).join('')+(c.fx.length?'<p class="gr">Efectos</p>'+c.fx.map(f=>`<div class="ef">${NF[f]}</div>`).join(''):'')+(an.length?`<p class="gr" id="gnom"></p><svg id="curva" viewBox="0 0 300 92" preserveAspectRatio="none" aria-hidden="true"><path id="cur" fill="none" stroke="#ffa726" stroke-width="2" vector-effect="non-scaling-stroke"/><line id="cl" y1="0" y2="92" stroke="#fff" stroke-width="1" vector-effect="non-scaling-stroke" opacity=".6"/></svg>`:'');
 ctl={c,v:DE[c.tipo].map(p=>[p,P.querySelector(`[data-c=${p}] b`)])};if(an.length){const p=an.includes(ctlProp)?ctlProp:an[0],f=c.props[p],vs=f.map(q=>q[1]),lo=Math.min(...vs),hi=Math.max(...vs)+(Math.max(...vs)==lo?1:0);$('gnom').textContent='Curva: '+NP[p];
  let d='';for(let i=0;i<=120;i++){const t=c.a+(c.b-c.a)*i/120,y=80-(val(c,p,t)-lo)/(hi-lo)*68;d+=(i?'L':'M')+(i*2.5).toFixed(1)+' '+y.toFixed(1)}$('cur').setAttribute('d',d);ctl.l=$('cl')}vivo()}
let ctlProp=null;
function vivo(){if(ctl){for(const[p,e]of ctl.v)e.textContent=num(p,val(ctl.c,p,T));if(ctl.l){const x=Math.max(0,Math.min(300,(T-ctl.c.a)/(ctl.c.b-ctl.c.a)*300));ctl.l.setAttribute('x1',x);ctl.l.setAttribute('x2',x)}}for(const[id,e]of els)for(const[p,s]of e.subs)s.v.textContent=num(p,val(S.de(id),p,T))}
function elige(id,p){sel=id;if(p)ctlProp=p;for(const[i,e]of els)e.r.classList.toggle('sel',i==id);controles()}
function calcula(nueva){S=estado(k,extra);if(sel&&!S.de(sel))sel=S.capas.at(-1)?.id??null;filas(nueva);controles();sucio=true}
function todo(nueva){calcula(nueva);const L=$('log');while(L.children.length>k)L.lastChild.remove();while(L.children.length<k){const p=PASOS[L.children.length],c=PASOS.find(q=>q.op=='capa'&&q.id==p.id),li=document.createElement('li');li.textContent=p.h;li.style.setProperty('--k',p.op=='fx'?'var(--fx)':p.op!='capa'?'var(--go)':K[c.tipo]);L.append(li)}$('hcu').scrollTop=1e6;
 $('cuenta').textContent=`Historial: ${k} de ${PASOS.length}`;$('ncap').textContent=S.capas.length==1?'1 capa':S.capas.length+' capas';$('vacio').hidden=k>0;$('atras').disabled=!k;$('sig').disabled=k>=PASOS.length;$('play').disabled=!k;$('regla').setAttribute('aria-valuemax',S.total.toFixed(1));boton();ir(T);try{localStorage.setItem('estudio-'+PROYECTO.clave,k)}catch{}}
function boton(){$('armar').textContent=arm?'Pausar':k==0?'Armar':k<PASOS.length?'Seguir':'Repetir armado'}
// ---- tiempo y sonido
function ir(t){T=Math.max(0,Math.min(t,S.total));sucio=true;const r=$('regla'),b=$('lt').getBoundingClientRect(),q=r.getBoundingClientRect();$('aguja').style.left=q.left-b.left+q.width*X(T)/100+'px';$('reloj').textContent=$('reloj2').textContent=tc(T);r.setAttribute('aria-valuenow',T.toFixed(1));vivo()}
function icono(){$('play').innerHTML=ic(rep?'paus':'play');$('play').setAttribute('aria-label',rep?'Pausar':'Reproducir')}
const vivasA=()=>S.capas.filter(c=>c.tipo=='audio');
function suena(){for(const n in auds){const c=vivasA().find(c=>c.src==n);auds[n].muted=mudo||!c||oc.has(c.id);if(c)auds[n].volume=Math.max(0,Math.min(1,val(c,'vol',T)/100))}}
function para(){rep=null;AU.forEach(a=>a.pause());icono()}
function toca(a,b,v=1,con=false){AU.forEach(x=>x.pause());rep={a,b,v,t0:performance.now(),con};if(con)for(const c of vivasA()){const x=auds[c.src];try{x.currentTime=a}catch{}suena();x.play().catch(()=>{})}icono();ir(a)}
function cuadro(n){requestAnimationFrame(cuadro);if(rep){const t=rep.a+Math.max(0,n-rep.t0)/1000*rep.v;if(rep.con){suena();for(const x of AU)if(!x.paused&&Math.abs(x.currentTime-t)>.18&&t<PROYECTO.dura-.2)try{x.currentTime=t}catch{}}if(t>=rep.b){const f=rep.b;para();ir(f)}else ir(t)}if(sucio){sucio=false;const t=Math.max(0,Math.min(T,S.total-.001));MO.dibuja(g,S,t,oc);if(rep)MO.adelanta(S,t)}}
// ---- armado
const M=$('mano'),espera=ms=>new Promise(r=>setTimeout(r,ms)),angosto=matchMedia('(max-width:999px)');
function muestra(p){document.querySelectorAll('.app>.pn:not(#ver)').forEach(e=>e.classList.toggle('on',e.id==p));document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p==p))}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>muestra(b.dataset.p));muestra('proy');
const mueve=(x,y,ms)=>{x=Math.max(4,Math.min(innerWidth-64,x));y=Math.max(4,Math.min(innerHeight-40,y));M.style.transitionDuration=ms+'ms,200ms';M.style.transform=`translate(${x}px,${y}px)`};
const cen=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
function clic(){M.classList.remove('clic');void M.offsetWidth;M.classList.add('clic')}
function limpia(){M.classList.remove('agarra','clic');$('carga').hidden=true;$('cae').hidden=true;document.querySelectorAll('.usa,.toca').forEach(e=>e.classList.remove('usa','toca'))}
function alto(){const h=extra;arm=0;M.style.opacity=0;limpia();boton();if(h){extra=null;todo()}}
function aVista(e){const F=$('filas'),a=e.offsetTop,b=a+e.offsetHeight;if(a<F.scrollTop)F.scrollTop=a;else if(b>F.scrollTop+F.clientHeight)F.scrollTop=b-F.clientHeight}
const equis=t=>{const r=$('regla').getBoundingClientRect();return r.left+r.width*X(t)/100};
async function paso(yo,v){const p=PASOS[k];if(!p)return;const viva=()=>arm===yo,cor=async ms=>{await espera(ms*v);return viva()};
 if(quieto){sel=p.id;k++;todo()}
 else{M.style.opacity=1;const cg=$('carga'),arrastra=async(u,txt,col,img)=>{const o=document.querySelector(`[data-u="${u}"]`),pl=o.closest('.cu'),ro=o.getBoundingClientRect(),rp=pl.getBoundingClientRect();if(ro.top<rp.top||ro.bottom>rp.bottom)pl.scrollTop+=ro.top-rp.top-rp.height/2+ro.height/2;mueve(...cen(o),210*v);if(!await cor(225))return false;o.classList.add('usa');M.classList.add('agarra');cg.style.setProperty('--k',col);if(img){const i=new Image;i.src=img;i.alt='';cg.replaceChildren(i)}else cg.textContent=txt;cg.hidden=false;return cor(40)};
  if(p.op=='capa'){muestra('proy');if(!await arrastra(p.src||p.tipo,p.nombre,K[p.tipo],mini[p.src]))return;const F=$('filas'),r=F.getBoundingClientRect(),L=$('lt').getBoundingClientRect(),fin=p.tipo=='audio'?Math.min(r.bottom-8,F.lastElementChild?F.lastElementChild.getBoundingClientRect().bottom:r.top):r.top;if(p.tipo=='audio')F.scrollTop=1e6;else F.scrollTop=0;$('cae').style.top=fin-L.top+'px';$('cae').hidden=false;mueve(equis(p.a+.4),fin,270*v);if(!await cor(285))return;limpia();k++;sel=p.id;todo(p.id);aVista(els.get(p.id).r)}
  else{const e=els.get(p.id);aVista(e.r);
   if(p.op=='fx'){muestra('fx');if(!await arrastra(p.tipo,NF[p.tipo],'var(--fx)'))return;mueve(equis((S.de(p.id).a+S.de(p.id).b)/2),cen(e.ba)[1],260*v);if(!await cor(275))return;limpia();k++;ctlProp=p.prop;sel=p.id;todo()}
   if(p.op=='tiempo'){elige(p.id,'tiempo');muestra('ctrl');const c=document.querySelector('[data-c=tiempo] .cr');mueve(...cen(c),240*v);if(!await cor(260))return;clic();k++;todo();mueve(...cen($('curva')),220*v);if(!await cor(240))return}
   if(p.op=='valor'){if(sel!=p.id)elige(p.id);muestra('ctrl');ir(p.en);const q=Object.keys(p.vals)[0],b=()=>document.querySelector(`[data-c=${q}]`);mueve(...cen(b().querySelector('b')),220*v);if(!await cor(235))return;M.classList.add('agarra');const t0=performance.now(),D=420*v;let u=0;while(u<1){u=Math.min(1,(performance.now()-t0)/D);const vs={};for(const n in p.vals)vs[n]=[0,p.vals[n][0]+(p.vals[n][1]-p.vals[n][0])*u];extra={op:'valor',id:p.id,vals:vs};calcula();for(const n in p.vals)document.querySelector(`[data-c=${n}]`).classList.add('toca');ir(p.en);await espera(16);if(!viva())return}extra=null;k++;todo();limpia()}
   if(p.op=='llave'){if(sel!=p.id){mueve(cen(e.nm)[0]-20,cen(e.nm)[1],200*v);if(!await cor(215))return;clic();elige(p.id)}muestra('ctrl');ctlProp=p.prop;const f=p.kf,fi=()=>document.querySelector(`[data-c=${p.prop}]`);ir(f[0][0]);const cr=fi().querySelector('.cr');cr.scrollIntoView({block:'nearest'});mueve(...cen(cr),200*v);if(!await cor(215))return;clic();
     extra={op:'llave',id:p.id,prop:p.prop,kf:[f[0]]};calcula();fi().classList.add('toca');mueve(...cen(fi().querySelector('b')),160*v);if(!await cor(170))return;M.classList.add('agarra');const t0=performance.now(),D=300*v;let u=0;while(u<1){u=Math.min(1,(performance.now()-t0)/D);const t=f[0][0]+(f[1][0]-f[0][0])*u;extra={op:'llave',id:p.id,prop:p.prop,kf:[f[0],[Math.max(f[0][0]+.001,t),f[0][1]+(f[1][1]-f[0][1])*u]]};calcula();fi().classList.add('toca');ir(t);await espera(16);if(!viva())return}
     extra=null;k++;todo();limpia()}}}
 const[a,b]=p.ver,ult=k>=PASOS.length;toca(a,b,1/Math.max(.42,v));await espera((ult?(b-a)*1000:p.op=='capa'?230:p.op=='tiempo'||p.op=='fx'?470:270)*v)}
async function armar(){if(arm){para();alto();return}para();if(k>=PASOS.length){k=0;T=0;sel=null;ctlProp=null;todo()}desbloquea();if(vel==0){k=PASOS.length;todo();toca(0,S.total,1,true);return}const yo=arm=++turno;boton();while(arm===yo&&k<PASOS.length)await paso(yo,vel);if(arm!==yo)return;alto();muestra('his');toca(0,S.total,1,true)}
// el navegador solo deja sonar despues de un clic: se prepara en silencio
function desbloquea(){for(const x of AU)if(x.paused){x.muted=true;x.play().then(()=>{if(!rep?.con)x.pause();suena()}).catch(()=>{})}}
$('armar').onclick=armar;
$('sig').onclick=async()=>{if(arm){para();alto();return}para();const yo=arm=++turno;boton();await paso(yo,vel||.5);if(arm===yo)alto()};
$('atras').onclick=()=>{para();alto();if(k){k--;todo()}};
$('play').onclick=()=>{if(rep){para();return}alto();toca(T>=S.total-.05?0:T,S.total,1,true)};
$('alini').onclick=()=>{para();alto();ir(0)};
$('mudo').onclick=()=>{mudo=!mudo;$('mudo').innerHTML=ic(mudo?'mud':'son');$('mudo').setAttribute('aria-pressed',mudo);suena()};
$('gu').onclick=()=>{const v=$('guias').toggleAttribute('hidden');$('gu').setAttribute('aria-pressed',!v)};
document.querySelectorAll('.vel button').forEach(b=>b.onclick=()=>{vel=+b.dataset.v;document.querySelectorAll('.vel button').forEach(o=>o.setAttribute('aria-pressed',o==b));if(!vel&&arm){alto();k=PASOS.length;todo();toca(0,S.total,1,true)}});
const R=$('regla'),pos=e=>{const r=R.getBoundingClientRect();para();if(arm)alto();ir((e.clientX-r.left)/r.width*EX-A0)};R.onpointerdown=e=>{try{R.setPointerCapture(e.pointerId)}catch{}pos(e)};R.onpointermove=e=>{if(e.buttons)pos(e)};
R.onkeydown=e=>{const d={ArrowLeft:-1/FPS,ArrowRight:1/FPS}[e.key];if(d){e.preventDefault();para();alto();ir(T+d)}};
new ResizeObserver(()=>{ir(T);$('zoom').textContent=Math.round($('pan').clientHeight/19.2)+' %'}).observe($('pan'));new ResizeObserver(()=>ir(T)).observe($('lt'));
const NT=['n1','n2','n3','luces','destellos','cierre','comida','viento'];let ya=0;const trae=n=>new Promise((r,x)=>{const s=document.createElement('script');s.src=`c_${n}.js`;s.onload=()=>{ya++;$('vacio').textContent=`Cargando las capas del video: ${ya} de ${NT.length}`;r()};s.onerror=()=>x(n);document.head.append(s)});
Promise.all([...NT.map(trae),Promise.race([Promise.all(['italic 500 58px Gelasio','italic 600 112px Gelasio','800 86px Bitter'].map(f=>document.fonts.load(f))).catch(()=>{}),espera(5000)])]).then(()=>{lista();MO.ini();MO.avisa(()=>sucio=true);$('vacio').textContent='Composición vacía. Dale a Armar.';$('armar').disabled=false;try{k=Math.max(0,Math.min(PASOS.length,+localStorage.getItem('estudio-'+PROYECTO.clave)||0))}catch{}todo();requestAnimationFrame(cuadro);window.listo=1},n=>{$('vacio').textContent='No se pudo cargar una parte del video. Recarga la página.'});
}
