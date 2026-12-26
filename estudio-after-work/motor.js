// Calcula y dibuja el video con sus capas originales
const TIRAS={};
const MO=(()=>{
const W=540,H=960,cl=x=>Math.max(0,Math.min(1,x)),BASE={posy:0,escala:100,sub:100,abre:100,vol:100};
const duraSub=c=>.55+Math.max(...c.lin.map(l=>l[2]));
function estado(k,extra){const cs=[],de=i=>cs.find(c=>c.id==i);for(const p of [...PASOS.slice(0,k),...(extra?[extra]:[])]){const c=de(p.id);
 if(p.op=='capa')cs.push({...p,props:{},vals:{},fx:[],pot:1});if(p.op=='valor')for(const q in p.vals)c.vals[q]=p.vals[q][1];if(p.op=='llave')c.props[p.prop]=p.kf;
 if(p.op=='tiempo')p.ids.forEach(i=>{const q=de(i);if(q){q.pot=p.pot[i];q.props.tiempo=[[q.a,0],[q.b,100]]}});
 if(p.op=='fx')p.ids.forEach(i=>{const q=de(i);if(q){q.fx.push(p.tipo);if(p.prop)q.props[p.prop]=[[q.a,0],[q.a+duraSub(q),100]]}})}
 const v=cs.filter(c=>c.tipo!='audio');return{capas:cs,de,total:Math.max(0,...(v.length?v:cs).map(c=>c.b))}}
function val(c,prop,t){if(prop=='tiempo'){const d=c.src=='n3'?7.2:c.b-c.a;return 100*(1-(1-cl((t-c.a)/d))**c.pot)}
 const f=c.props[prop];if(!f)return c.vals[prop]??BASE[prop];if(t<=f[0][0])return f[0][1];for(let i=1;i<f.length;i++)if(t<f[i][0]){let u=(t-f[i-1][0])/(f[i][0]-f[i-1][0]);if(prop=='abre')u=1-(1-u)**3;return f[i-1][1]+(f[i][1]-f[i-1][1])*u}return f.at(-1)[1]}
// ---- cuadros guardados: se abren cuando hacen falta
const VIVOS=new Map;let alLlegar=()=>{};
const bytes=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
function abre(n,i){const L=TIRAS[n];if(!L||i<0||i>=L.length)return;const k=n+':'+i;let e=VIVOS.get(k);if(e){VIVOS.delete(k);VIVOS.set(k,e);return e}e={im:null};VIVOS.set(k,e);createImageBitmap(new Blob([bytes(L[i])],{type:'image/webp'})).then(b=>{e.im=b;alLlegar()}).catch(()=>{});
 if(VIVOS.size>150){const[v,x]=VIVOS.entries().next().value;x.im?.close?.();VIVOS.delete(v)}return e}
const ULT={};function toma(n,i){i=Math.max(0,Math.min(TIRAS[n].length-1,i));const e=abre(n,i);if(e?.im){ULT[n]=n+':'+i;return e.im}for(let d=1;d<12;d++)for(const j of[i-d,i+d]){const q=VIVOS.get(n+':'+j);if(q?.im)return q.im}return null}
// ---- numeros, luces, color y golpe
let gl=null,gc=null,uni={},tx=[];
function ini(){try{gc=document.createElement('canvas');gc.width=W;gc.height=H;gl=gc.getContext('webgl',{preserveDrawingBuffer:true,alpha:true,premultipliedAlpha:false});if(!gl)return;const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},p=gl.createProgram();
gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform sampler2D n0,n1,lu,de;uniform float hay,mz,v,cy,esc,py,hl,hd,gu,fl;
vec2 esp(vec2 u){return 1.-abs(1.-mod(u,2.));}
vec3 num(vec2 q){vec2 s=vec2(540.+(q.x-540.)/esc,960.+(q.y-960.-py)/esc);vec2 u=esp(s/vec2(1080.,1920.));return mix(texture2D(n0,u).rgb,texture2D(n1,u).rgb,mz);}
void main(){vec2 p=vec2(gl_FragCoord.x*2.,1920.-gl_FragCoord.y*2.);vec3 o=vec3(0.);
if(hay>.5){if(v<.004)o=num(p);else{vec2 c=vec2(540.,cy);for(int j=0;j<13;j++){float q=1.+v*(float(j)/12.-.5);o+=num(c+(p-c)/q);}o/=13.;}}
vec2 u=p/vec2(1080.,1920.);o=1.-(1.-o)*(1.-texture2D(lu,u).rgb*vec3(.26,.13,.10)*hl);o=1.-(1.-o)*(1.-texture2D(de,u).rgb*.45*hd);
float m=clamp((o.r-1.8*o.g)*255./42.,0.,1.)*gu;o*=1.-m*(1.-vec3(.60,.56,.74));o+=vec3(24.,16.,9.)/255.*fl;gl_FragColor=vec4(o,1.);}`));
gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('programa');gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
for(const n of['n0','n1','lu','de','hay','mz','v','cy','esc','py','hl','hd','gu','fl'])uni[n]=gl.getUniformLocation(p,n);
['n0','n1','lu','de'].forEach((n,i)=>{const x=gl.createTexture();tx.push({x,im:null});gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.uniform1i(uni[n],i)})}catch(e){gl=null}}
function pone(i,im){if(!im)return false;if(tx[i].im!==im){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx[i].x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);tx[i].im=im}return true}
function base(g,s,t,oc){const f=t*30,viva=q=>s.capas.find(c=>q(c)&&t>=c.a&&t<c.b&&!oc?.has(c.id)),n=viva(c=>/^n\d$/.test(c.src||'')),lu=viva(c=>c.src=='luces'),de=viva(c=>c.src=='destellos'),gu=viva(c=>c.tipo=='ajuste');
 let a=null,b=null,mz=0;if(n){const L=TIRAS[n.src].length,q=Math.min(L-1.001,val(n,'tiempo',t)/100*(L-1)),i=Math.floor(q);mz=q-i;a=toma(n.src,i);b=toma(n.src,i+1)}
 const il=lu&&toma('luces',Math.floor(f)%251),id=de&&toma('destellos',Math.floor(f));if(!n&&!lu&&!de)return;
 if(!gl){const x=val(n||{props:{},vals:{}},'escala',t)/100;if(a)g.drawImage(a,W/2-W*x/2,H/2-H*x/2+(n.vals.posy||0)/2,W*x,H*x);return}
 const golpe=n?.fx.includes('Golpe'),d=n?(t-n.a)*30:0,r=n?(n.b-t)*30:9;let v=0,fl=0;if(golpe){if(n.id!='n1'&&d<4)v=.07*(1-Math.floor(d+.01)/4)**1.5;if(n.id!='n3'&&Math.ceil(r-.01)<=3)v=.07*((4-Math.ceil(r-.01))/3)**1.5;if(d<6)fl=(1-Math.floor(d+.01)/6)**2}
 const ha=pone(0,a)&&pone(1,b||a),hl=pone(2,il),hd=pone(3,id),u=(k,x)=>gl.uniform1f(uni[k],x);u('hay',n&&ha?1:0);u('mz',mz<.06?0:mz>.94?1:mz);u('v',v);u('cy',n?.id=='n3'?560:700);u('esc',n?val(n,'escala',t)/100:1);u('py',n?val(n,'posy',t):0);u('hl',lu&&hl?1:0);u('hd',de&&hd?1:0);u('gu',gu?1:0);u('fl',fl);gl.viewport(0,0,W,H);gl.drawArrays(gl.TRIANGLES,0,3);g.drawImage(gc,0,0)}
function texto(g,c,t){const p=val(c,'sub',t)/100*duraSub(c),[es,ta,fa]=c.f;g.save();g.scale(.5,.5);g.font=`${es} ${ta}px ${fa}, Georgia, serif`;g.textAlign='center';g.textBaseline='alphabetic';for(const[l,y,o]of c.lin){const u=cl((p-o)/.55);if(u<=0)continue;const m=g.measureText(l),a=y-m.actualBoundingBoxAscent-3,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent+7,d=h*(1-u)**4;if(c.oro){const q=g.createLinearGradient(0,y-ta*.7+d,0,y+d);q.addColorStop(0,'rgb(246,210,122)');q.addColorStop(1,'rgb(226,176,78)');g.fillStyle=q}else g.fillStyle='rgb(250,236,212)';g.save();g.beginPath();g.rect(0,a,1080,h);g.clip();g.fillText(l,540,y+d);g.restore()}g.restore()}
function raya(g,c,t){const u=val(c,'abre',t)/100,b=290*u,y=1690;if(u<=0)return;g.save();g.scale(.5,.5);g.fillStyle='rgb(236,192,98)';for(let q=0;q<10;q++){const x=540+(q-4.5)*15;if(Math.abs(x-540)<b){g.beginPath();g.arc(x,y,2.6,0,7);g.fill()}}if(b>88){g.fillRect(540-b,y-2,b-88,4);g.fillRect(628,y-2,b-88,4)}g.restore()}
function dibuja(g,s,t,oc){g.fillStyle='#000';g.fillRect(0,0,W,H);base(g,s,t,oc);for(const c of s.capas){if(t<c.a||t>=c.b||oc?.has(c.id))continue;if(c.tipo=='texto')texto(g,c,t);else if(c.tipo=='forma')raya(g,c,t);else if(c.src=='cierre'||c.src=='comida'||c.src=='viento'){const i=toma(c.src,Math.floor((t-c.a)*30+.01));if(i)g.drawImage(i,0,0,W,H)}}}
function adelanta(s,t,n=7){for(const c of s.capas)if(TIRAS[c.src])for(let j=1;j<=n;j++){const q=t+j/30;if(q<c.a||q>=c.b)continue;const L=TIRAS[c.src].length;if(/^n/.test(c.src)){const i=Math.floor(val(c,'tiempo',q)/100*(L-1));abre(c.src,i);abre(c.src,i+1)}else abre(c.src,c.src=='luces'?Math.floor(q*30)%251:Math.floor((q-c.a)*30+.01))}}
const pendiente=()=>[...VIVOS.values()].some(e=>!e.im);
return{estado,val,ini,dibuja,adelanta,pendiente,W,H,avisa:f=>alLlegar=f}})();
