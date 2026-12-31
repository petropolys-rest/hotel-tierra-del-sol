/* Alberca de la portada: agua simulada en la tarjeta gráfica, con el logo pintado en el fondo.
   Uso: Agua.iniciar(canvas, {letras, sol}) y luego Agua.dibuja(dt, opciones) en cada cuadro. */
window.Agua = (function () {
  var gl, lienzo, progSim, progVer, texLogo, texPalma, texBur, texEf, faltan = 2, vidrio = 0, sim = [], simW, simH, acum = 0, tiempo = 0, gotas = [], listo = false;
  var calidad = 1, W = 1, H = 1, L = 1, C0y = 0, Zmax = 60;
  // Punto del sol que es naranja sólido: ahí nos clavamos (en unidades del ancho del logo)
  var SOL = [400 / 545 - 0.5, -(210.33 - 147.5) / 545], RADIO = 9.4 / 545;

  var VERT = '#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';

  var SIM = `#version 300 es
precision highp float;
in vec2 uv;out vec4 o;
uniform sampler2D uSim;uniform vec2 uPx;uniform vec4 uGota;uniform float uAsp;uniform float uPaso;
void main(){
  vec4 c=texture(uSim,uv);
  if(uPaso>.5){
    float m=(texture(uSim,uv+vec2(uPx.x,0.)).r+texture(uSim,uv-vec2(uPx.x,0.)).r+texture(uSim,uv+vec2(0.,uPx.y)).r+texture(uSim,uv-vec2(0.,uPx.y)).r)*.25;
    c.g+=(m-c.r)*1.7;c.g*=.984;c.r+=c.g;c.r*=.997;
  }
  vec2 d=(uv-uGota.xy)*vec2(uAsp,1.);
  c.r+=uGota.w*exp(-dot(d,d)/(uGota.z*uGota.z));
  o=c;
}`;

  var VER = `#version 300 es
precision highp float;
in vec2 uv;out vec4 o;
uniform sampler2D uSim,uLogo,uPalma,uBur,uEf;
uniform vec2 uRes,uC,uPx;uniform float uT,uL,uZ,uPlano,uNoche,uLetras,uVid;
const vec2 DES[7]=vec2[7](vec2(-0.4670,0.2211),vec2(-0.0982,0.2248),vec2(0.0193,0.2339),vec2(0.3881,0.2266),vec2(0.4193,-0.0046),vec2(-0.1330,-0.2064),vec2(0.2028,0.0101)); // esquinas donde prenden los destellos
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){uvec2 v=uvec2(ivec2(p)+32768);v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v=v^(v>>16u);v.x+=v.y*1664525u;v.y+=v.x*1664525u;v=v^(v>>16u);return vec2(v&65535u)/65535.;}
// red de luz en el fondo: distancia a puntos que se mueven
float red(vec2 p,float t){
  vec2 i=floor(p),f=p-i;float d=4.;
  for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){
    vec2 g=vec2(float(a),float(b));vec2 r=h2(i+g);
    vec2 q=g+.5+.4*sin(t+6.283*r)-f;d=min(d,dot(q,q));}
  return min(1.,sqrt(d));
}
vec2 olas(vec2 p,float t){
  vec2 g=vec2(0.);
  g+=vec2(.8,.6)*cos(dot(p,vec2(.8,.6))*7.+t*.9);
  g+=vec2(-.5,.86)*cos(dot(p,vec2(-.5,.86))*10.+t*1.2+sin(p.x*4.+t*.4));
  g+=vec2(.2,-.98)*cos(dot(p,vec2(.2,-.98))*15.+t*1.5+sin(p.y*6.-t*.3))*.7;
  g+=vec2(-.94,-.34)*cos(dot(p,vec2(-.94,-.34))*21.+t*1.8)*.45;
  return g;
}
void main(){
  vec2 x=(uv-.5)*uRes/uL;
  float a=texture(uSim,uv+vec2(uPx.x,0.)).r-texture(uSim,uv-vec2(uPx.x,0.)).r;
  float b=texture(uSim,uv+vec2(0.,uPx.y)).r-texture(uSim,uv-vec2(0.,uPx.y)).r;
  vec2 n=vec2(a,b)*.55+olas(x,uT)*.0052;
  // letras de burbuja: van sumergidas, el agua las mueve, y doblan el fondo que se ve a través de ellas
  float cerca=uVid*(1.-uNoche)*(1.-smoothstep(1.25,2.6,uZ));
  vec2 qf=uC+(x-n*.8)/uZ,tf=qf/vec2(1.1,.65)+.5;float dentro=step(0.,tf.x)*step(tf.x,1.)*step(0.,tf.y)*step(tf.y,1.);
  vec4 lf=texture(uLogo,tf)*dentro;vec3 bu=texture(uBur,tf).rgb;vec2 nb=(bu.rg*2.-1.)*1.02;
  float mL=lf.r*uLetras*cerca,mS=lf.g*cerca,mB=max(mL,mS),s2=min(1.,length(nb));
  vec3 ef=texture(uEf,vec2(tf.x,.5+tf.y*.5)).rgb;float pasa=texture(uEf,vec2(tf.x,tf.y*.5)).g; // luz que pone el efecto y cuánto deja ver del fondo
  x-=nb*(.012+.045*s2*s2)*mB; // refracción
  vec2 q=uC+(x-n*1.15)/uZ;

  // mosaico veneciano
  float lado=.0205,ver=1.-smoothstep(2.5,8.,uZ);
  vec2 k=q/lado,id=floor(k),fr=abs(fract(k)-.5);
  float junta=smoothstep(.44,.485,max(fr.x,fr.y))*ver;
  float tono=(h1(id)-.5)*ver;
  vec3 alto=vec3(.10,.70,.86),bajo=vec3(.0,.40,.70);
  vec3 col=mix(bajo,alto,smoothstep(-.42,.55,x.y*uL/uRes.y+.10*sin(x.x*2.+1.)));
  col*=1.+tono*.17;col=mix(col,col*1.22+.03,junta*.55);

  // logo pintado en el fondo
  vec2 t=q/vec2(1.1,.65)+.5;
  vec4 lg=(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.)?texture(uLogo,t)*(1.-uNoche)*min(1.,(1.-cerca)*2.6):vec4(0.);
  col=mix(col,vec3(.985,.995,1.)*(1.+tono*.05)-junta*.09,lg.r*uLetras);
  vec3 nar=vec3(1.,.655,.149);
  col=mix(col,nar*(1.+tono*.07)-junta*.05,lg.g);

  // luz que baila en el fondo
  vec2 pc=(uC*.0+x)*4.6-n*9.;
  float c1=red(pc+olas(x*.6,uT*.5)*.06,uT*.75),c2=red(pc*1.55+7.,uT*.95+2.);
  float luz=pow(c1,3.2)*1.35+pow(c2,3.4)*.8;
  float claro=max(lg.r*uLetras,lg.g);
  col=col*(mix(.86,.93,claro)+luz*mix(.5,.15,claro))+vec3(.5,.8,.85)*luz*luz*.10*(1.-claro);

  // sombra de las burbujas en el fondo, con la luz que juntan en medio
  vec2 ts=(uC+(x-n*1.05+vec2(-.012,.026))/uZ)/vec2(1.1,.65)+.5;float ds=step(0.,ts.x)*step(ts.x,1.)*step(0.,ts.y)*step(ts.y,1.);
  float so=texture(uBur,ts).b*ds*cerca*uLetras;col*=1.-.42*so*(1.-.55*mB);

  // sombra de palmas
  float som=texture(uPalma,uv+vec2(sin(uT*.5)*.009+sin(uT*.23)*.006,cos(uT*.41)*.007)+n*.5).r;
  col*=1.-som*.42*(1.-uNoche);

  // brillos del sol en la superficie
  vec3 N=normalize(vec3(-n*13.,1.));
  float br=pow(max(dot(N,normalize(vec3(.22,.34,1.))),0.),150.);
  float br2=pow(max(dot(N,normalize(vec3(-.35,.12,1.))),0.),60.);
  // efecto "Bubble Cloud" de la plantilla de Photoshop: el fondo por lo que deja pasar, más su luz
  float brillo=0.;
  if(mB>.001){
    float ll=dot(ef,vec3(.3,.59,.11)),bl=smoothstep(.40,.84,ll),rim=smoothstep(.55,.95,s2);
    vec3 halo=textureLod(uEf,vec2(tf.x,.5+tf.y*.5),3.6).rgb;
    // cuerpo limpio: los grises dejan pasar el agua y los brillos se van a blanco
    vec3 cu=ef*mix(vec3(.46,.86,1.02),vec3(1.16,1.18,1.18),bl);
    vec3 g=col*mix(pasa*1.12+.26*(1.-bl),pasa,bl)+cu*(1.-som*.22)*(.97+luz*.22);
    // reflejos que se deslizan con el movimiento del agua
    vec2 nn=nb+n*5.;nn/=max(1.,length(nn));vec3 V=vec3(nn,sqrt(max(0.,1.-dot(nn,nn))));
    float a1=pow(max(dot(V,normalize(vec3(-.44,.64,.63))),0.),42.),a2=pow(max(dot(V,normalize(vec3(.50,-.62,.60))),0.),30.),a3=pow(max(dot(V,normalize(vec3(-.40,.56,.72))),0.),260.);
    brillo=a1*.42+a2*.30+a3*.9+max(dot(halo,vec3(.3,.59,.11))-.50,0.)*.5*bl;
    // orilla tornasol: rosa del lado de la sombra, celeste del lado de la luz
    vec2 dn=nb/max(length(nb),.001);float ro=smoothstep(.15,.95,dot(dn,vec2(.86,-.51))),ce=smoothstep(.1,.95,dot(dn,vec2(-.86,.51)));
    g=mix(g,g*vec3(1.02,.50,.80)+vec3(.30,.05,.17),ro*rim*.62);g+=vec3(.02,.20,.30)*ce*rim*.45;
    // polvito de luz, como el del cielo de la plantilla
    for(int i=0;i<2;i++){float e=i==0?74.:47.;vec2 c=qf*e+float(i)*17.,ic=floor(c);vec2 h=h2(ic+float(i)*50.);float d=length(c-ic-.2-h*.6);brillo+=step(.62,h.x*.5+h.y*.5)*exp(-d*d*150.)*(.25+.75*pow(.5+.5*sin(uT*(1.2+h.x*2.)+h.y*40.),3.))*1.1;}
    g+=vec3(1.,1.,.99)*brillo;
    float l=dot(g,vec3(.3,.59,.11));vec3 k=nar+(min(l*.86,1.)-dot(nar,vec3(.3,.59,.11))); // el sol, con su naranja en modo Color
    l=dot(k,vec3(.3,.59,.11));float hi=max(k.r,max(k.g,k.b)),lo=min(k.r,min(k.g,k.b));if(lo<0.)k=l+(k-l)*l/(l-lo);if(hi>1.)k=l+(k-l)*(1.-l)/(hi-l);
    col=mix(col,mix(g,k,mS/max(mB,.001)),mB);
  }
  vec3 dia=col+vec3(1.,.98,.92)*(br*.32+br2*.05);
  if(cerca>.01&&uLetras>.01){
    for(int i=0;i<7;i++){
      float f=uT*.21+float(i)*.4142,v=fract(f);v=v<.24?pow(sin(v/.24*3.14159),2.):0.;if(v<.004)continue;
      vec2 r=(qf-DES[i])*vec2(1.,1.);float d=length(r);if(d>.075)continue;
      r=mat2(.966,.259,-.259,.966)*r;vec2 w=abs(r);
      float ra=exp(-w.x*620.)*exp(-w.y*62.)+exp(-w.y*620.)*exp(-w.x*62.);
      dia+=vec3(.93,.99,1.)*v*cerca*uLetras*(exp(-d*d*26000.)*1.1+ra*.85+exp(-d*70.)*.26);
    }
  }

  // de noche: luces dentro del agua
  float l1=exp(-length((uv-vec2(.12,.86))*vec2(uRes.x/uRes.y,1.))*1.9),l2=exp(-length((uv-vec2(.9,.12))*vec2(uRes.x/uRes.y,1.))*1.9);
  vec3 noc=col*vec3(.05,.15,.30)+vec3(.0,.42,.66)*(l1+l2)*(.45+luz*.75)+vec3(.5,.8,1.)*br*.10;
  col=mix(dia,noc,uNoche);
  col=mix(col,nar,uPlano);
  o=vec4(col,1.);
}`;

  function prog(fs) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]].forEach(function (d) {
      var s = gl.createShader(d[0]); gl.shaderSource(s, d[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p: p, u: u };
  }
  function textura(cv, mip) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); return t;
  }
  function dibujaLogo(d) {
    var c = document.createElement('canvas'); c.width = 2048; c.height = Math.round(2048 * .65 / 1.1);
    var x = c.getContext('2d'), e = c.width / 1.1 / 545; x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
    x.translate(c.width / 2, c.height / 2); x.scale(e, e); x.translate(-272.5, -147.5); x.globalCompositeOperation = 'lighter';
    x.fillStyle = '#f00'; x.fill(new Path2D(d.letras), 'evenodd'); x.fillStyle = '#0f0'; x.fill(new Path2D(d.sol), 'evenodd');
    return c;
  }
  function dibujaPalmas() {
    var c = document.createElement('canvas'); c.width = c.height = 1024; var x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024);
    x.shadowColor = '#f00'; x.shadowBlur = 9; x.shadowOffsetX = 3000; x.fillStyle = '#f00'; x.translate(-3000, 0);
    function hoja(px, py, ang, largo) {
      var n = 26, ex, ey, bx, by, an = [px, py];
      for (var i = 1; i <= n; i++) {
        var u = i / n, a = ang + u * u * .55; bx = an[0] + Math.cos(a) * largo / n; by = an[1] + Math.sin(a) * largo / n;
        x.lineCap = 'round'; x.strokeStyle = '#f00'; x.lineWidth = 9 * (1 - u) + 2; x.beginPath(); x.moveTo(an[0], an[1]); x.lineTo(bx, by); x.stroke(); an = [bx, by];
        if (i > 2) [-1, 1].forEach(function (l) {
          var b = a + l * (1.05 - u * .6), t = largo * .34 * Math.pow(Math.sin(Math.PI * (u * .82 + .14)), .8), g = largo * .0085, mx = bx + Math.cos(b) * t * .45, my = by + Math.sin(b) * t * .45;
          ex = bx + Math.cos(b + l * -.18) * t; ey = by + Math.sin(b + l * -.18) * t;
          x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(mx - Math.sin(b) * g * 2, my + Math.cos(b) * g * 2, ex, ey); x.quadraticCurveTo(mx + Math.sin(b) * g * 2, my - Math.cos(b) * g * 2, bx, by); x.fill();
        });
      }
    }
    [[-30, 90, .12, 520], [60, -60, .98, 500], [1060, 900, 3.45, 470], [940, 1070, 4.4, 480]].forEach(function (h) { hoja.apply(null, h); });
    return c;
  }
  function crearSim() {
    sim.forEach(function (s) { gl.deleteTexture(s.t); gl.deleteFramebuffer(s.f); }); sim = [];
    simH = 240; simW = Math.max(120, Math.round(simH * W / H)); if (simW > 560) { simW = 560; simH = Math.round(560 * H / W); }
    for (var i = 0; i < 2; i++) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, simW, simH, 0, gl.RGBA, gl.HALF_FLOAT, null);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('sin texturas flotantes');
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); sim.push({ t: t, f: f });
    }
  }
  function tam() {
    var w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
    if (w === W && Math.abs(h - H) < 2 && lienzo.width > 1) return;
    W = w; H = h; var tope = w < 760 ? 1.5 : 1.25, d = Math.min(devicePixelRatio || 1, tope, 2300 / w) * calidad;
    lienzo.width = Math.round(w * d); lienzo.height = Math.round(h * d);
    coloca(); crearSim();
  }
  function coloca() { var q = lugar(); L = q.l; C0y = -(H / 2 - q.y) / L; Zmax = Math.max(40, Math.hypot(W, H) * .5 / L / RADIO * 1.08); }
  function iniciar(cv, d) {
    lienzo = cv; gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return false;
    try {
      progSim = prog(SIM); progVer = prog(VER);
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      texLogo = textura(dibujaLogo(d), true); texPalma = textura(dibujaPalmas(), false); tam();
      // burbuja: hacia dónde mira cada punto de las letras infladas; vidrio: el efecto tal como salió de Photoshop (arriba la luz, abajo cuánto deja pasar)
      texBur = texEf = texPalma; [['burbuja', function (t) { texBur = t; }], ['vidrio', function (t) { texEf = t; }]].forEach(function (q) { var im = new Image(); im.onload = function () { if (listo) { q[1](textura(im, true)); faltan--; } }; im.src = 'assets/' + q[0] + '.webp'; });
    } catch (e) { console.warn('Agua:', e.message); return false; }
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); listo = false; });
    listo = true; return true;
  }
  // x, y en píxeles de la ventana
  function gota(x, y, radio, fuerza) { if (listo && gotas.length < 6) gotas.push([x / W, 1 - y / H, radio / H, fuerza]); }
  function pasa(g, paso) {
    var a = sim[0], b = sim[1], u = progSim.u; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, simW, simH);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform1i(u.uSim, 0); gl.uniform2f(u.uPx, 1 / simW, 1 / simH); gl.uniform1f(u.uAsp, W / H);
    gl.uniform4f(u.uGota, g[0], g[1], g[2], g[3]); gl.uniform1f(u.uPaso, paso); gl.drawArrays(gl.TRIANGLES, 0, 3); sim = [b, a];
  }
  // o: {clavado: 0..1, noche: 0..1, letras: 0..1}
  function dibuja(dt, o) {
    if (!listo) return; tam(); tiempo += dt; acum = Math.min(acum + dt, 1 / 20);
    gl.useProgram(progSim.p);
    while (gotas.length) pasa(gotas.shift(), 0);
    while (acum >= 1 / 60) { pasa([0, 0, 1, 0], 1); acum -= 1 / 60; }
    var c = o.clavado, z = Math.exp(Math.log(Zmax) * c), j = Math.pow(z, -1.4), u = progVer.u;
    gl.useProgram(progVer.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, lienzo.width, lienzo.height);
    [sim[0].t, texLogo, texPalma, texBur, texEf].forEach(function (t, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.uniform1i(u.uSim, 0); gl.uniform1i(u.uLogo, 1); gl.uniform1i(u.uPalma, 2); gl.uniform1i(u.uBur, 3); gl.uniform1i(u.uEf, 4); if (!faltan) vidrio = dt < .001 ? 1 : Math.min(1, vidrio + dt * 2); gl.uniform1f(u.uVid, vidrio);
    gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uPx, 1 / simW, 1 / simH); gl.uniform1f(u.uT, tiempo); gl.uniform1f(u.uL, L); gl.uniform1f(u.uZ, z);
    gl.uniform2f(u.uC, SOL[0] + (0 - SOL[0]) * j, SOL[1] + (C0y - SOL[1]) * j);
    gl.uniform1f(u.uPlano, Math.max(0, Math.min(1, (c - .62) / .3))); gl.uniform1f(u.uNoche, o.noche); gl.uniform1f(u.uLetras, o.letras);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // en equipos lentos baja la resolución en vez de trabarse
  function aligera() { if (calidad > .7) { calidad *= .82; W = 0; } }
  // dónde queda pintado el logo, en pixeles de la ventana: centrado en el espacio libre entre la barra y los textos de la portada
  var libre = null;
  function acomoda(arriba, abajo) { if (abajo - arriba < 60 || libre && Math.abs(libre[0] - arriba) < 1 && Math.abs(libre[1] - abajo) < 1) return; libre = [arriba, abajo]; if (listo) coloca(); }
  function lugar() { var w = innerWidth, h = innerHeight, m = w < 760, l = m ? w * .88 : Math.min(w * .56, h * 1.08), y = h / 2 - (m ? h * .11 : h * .075); if (libre) { l = Math.min(l, (libre[1] - libre[0]) * (m ? .84 : .87) * 545 / 295); y = (libre[0] + libre[1]) / 2; } return { x: w / 2, y: y, l: l }; }
  return { iniciar: iniciar, dibuja: dibuja, gota: gota, aligera: aligera, lugar: lugar, acomoda: acomoda };
})();
