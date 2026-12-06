/*!
 * Fire Button — a button that catches fire on hover. The flames are the Fire Cursor simulation
 * (same heat field, rising air, curl swirl, uneven cooling, colour ramp, flame licks and embers),
 * fed from the button's outline instead of a ring around the pointer. The cursor stays normal.
 * The sound of the fire is made live with Web Audio and follows the flames.
 * Source: https://uipeak.github.io/ui/fire-button.js
 * (c) 2026 Harshil Acharya · MIT License
 */const Me=44,Ae=96,_e=30,ve=`#version 300 es
precision highp float; out vec2 vUv;
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`,pe=`
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.07 + 13.1; a *= .5; } return s; }
float sdRR(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }`,Te=`#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv; out vec4 o;
uniform sampler2D uPrev; uniform vec2 uView, uE, uC, uV; uniform vec4 uRect;
uniform float dt, uT, uOn, uIgn, uRad, uHov, uOut;`+pe+`
vec2 curl(vec2 p){ float e = 1.5; float n1 = fbm(p + vec2(0, e) * .01), n2 = fbm(p - vec2(0, e) * .01), n3 = fbm(p + vec2(e, 0) * .01), n4 = fbm(p - vec2(e, 0) * .01);
  return vec2(n1 - n2, -(n3 - n4)) / (2. * e * .01); }
void main(){
  vec2 p = vec2(vUv.x, 1. - vUv.y) * uView;                 // CSS px, y down
  vec2 c = uRect.xy + uRect.zw * .5, b = uRect.zw * .5;
  float sd = sdRR(p - c, b, uRad);
  vec2 n = normalize(vec2(sdRR(p + vec2(1, 0) - c, b, uRad) - sdRR(p - vec2(1, 0) - c, b, uRad),
                          sdRR(p + vec2(0, 1) - c, b, uRad) - sdRR(p - vec2(0, 1) - c, b, uRad)) + 1e-5);
  // air: rising and swirling, as in the Fire Cursor; a little stronger just above the hot button
  vec2 sw = curl(p * .042 + vec2(0., uT * .9)) * .55;
  float lift = 1. + .35 * exp(-max(sd, 0.) / 18.);
  vec2 vel = vec2(0., -(52. + 38. * noise(p * .07 + vec2(0., uT * 2.))) * lift) + sw * 50.;
  // the pointer moving across the button stirs the flames a little
  vec2 dc = p - uC; vel += uV * .22 * exp(-dot(dc, dc) / (70. * 70.)) * uHov;
  // the button is solid: air can't pass through it, so flames slide around its curve and gather on top
  float near = exp(-max(sd, 0.) / 9.);
  vel -= n * min(dot(vel, n), 0.) * near;
  vec2 back = p - vel * dt;
  vec2 hs = texture(uPrev, vec2(back.x / uView.x, 1. - back.y / uView.y)).rg;
  float h = hs.r, s = hs.g;
  // uneven cooling: some tongues survive longer and climb higher
  float cool = 2.7 + 4.6 * fbm(p * .055 + vec2(uT * .7, uT * 1.6)) + smoothstep(48., 88., uRect.y - p.y) * 6.;
  float h2 = h * exp(-cool * dt);
  s = s * exp(-1.4 * dt) + (h - h2) * (.05 + .7 * uOut);         // what burns away turns to smoke, more as the fire goes out
  h = h2;
  if (sd < -1.5) { h *= exp(-30. * dt); s *= exp(-30. * dt); }      // nothing burns inside the button
  float fade = smoothstep(0., 10., p.x) * smoothstep(0., 10., uView.x - p.x) * smoothstep(0., 16., p.y);
  h *= fade; s *= fade;                                             // and nothing piles up at the canvas edges
  // source: a ragged band of flame along the outline, strongest on top, weakest underneath
  float band = exp(-pow((sd - 1.2) / 3.4, 2.));
  float side = .18 + .82 * smoothstep(-1., 1., -n.y);
  float pattern = smoothstep(.3, .75, fbm(vec2(p.x * .048 - p.y * .03 + uT * .15, uT * 1.1)));
  float flick = .55 + .8 * fbm(vec2(p.x * .045 + p.y * .05 - uT * 1.3, uT * 7.));
  float flutter = .8 + .2 * noise(vec2(uT * 13., 1.7)) + .08 * sin(uT * 31. + sin(uT * 7.) * 2.);
  // catching: the flames spread from where the pointer came in, with a bright leading edge
  float de = length(p - uE);
  float ign = smoothstep(uIgn, uIgn - 34., de);
  float flash = 1. + .7 * exp(-pow((de - uIgn + 16.) / 16., 2.)) * step(uIgn, 600.);
  // going out: patches die one after another instead of all at once
  float pat = fbm(vec2(p.x * .028 + p.y * .02, 3.7)) * 1.35 - .2;
  float alive = 1. - smoothstep(pat - .15, pat + .15, (1. - uOn) * 1.45 - .4);
  float boost = 1. + .3 * exp(-dot(dc, dc) / (55. * 55.)) * uHov;
  float src = band * side * flick * flutter * (.26 + 1.1 * pattern) * ign * flash * alive * pow(uOn, .35) * boost;
  src = clamp(src, 0., 1.15);
  o = vec4(max(h, src) + src * .12, s, 0., 1.);
}`,Re=`#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv; out vec4 o;
uniform sampler2D uHeat; uniform vec2 uView; uniform vec4 uRect; uniform float uT, uLight, uRad, uOn;`+pe+`
vec3 ramp(float h){
  vec3 c = mix(vec3(.45, .04, .01), vec3(.95, .22, .02), smoothstep(.05, .32, h));
  c = mix(c, vec3(1., .55, .08), smoothstep(.28, .6, h));
  c = mix(c, vec3(1., .86, .4), smoothstep(.55, .9, h));
  return mix(c, vec3(1., .97, .86), smoothstep(.75, 1.1, h)) * 1.12;
}
float heat(vec2 q){ return texture(uHeat, vec2(q.x / uView.x, 1. - q.y / uView.y)).r; }
void main(){
  vec2 p = vec2(vUv.x, 1. - vUv.y) * uView;
  vec2 c = uRect.xy + uRect.zw * .5, b = uRect.zw * .5;
  float sd = sdRR(p - c, b, uRad);
  // the button's own surface: its outline glows like a hot edge and firelight washes across it
  float hb = (heat(p + vec2(0., -5.)) + heat(p + vec2(6., -2.)) + heat(p + vec2(-6., -2.)) + heat(p + vec2(0., 4.))) * .25;
  float rim = exp(-pow((sd + .9) / 1.25, 2.)) * clamp(hb * 1.7, 0., 1.);
  // The nav pills are glass, so a filled "wash" would shine through as a square
  // brick of fire. Keep only the hot outline and let the surface stay clear.
  float wash = 0.;
  vec4 S = vec4(vec3(1., .5, .14) * wash * mix(.55, .4, uLight) + vec3(1., .62, .22) * rim * 1.15, 0.);
  S.a = clamp(max(S.r, max(S.g, S.b)), 0., 1.) * mix(.8, .65, uLight);
  // smoke: a faint grey haze that drifts up as the fire dies
  vec2 hs = texture(uHeat, vUv).rg;
  float sa = smoothstep(.02, .5, hs.g) * mix(.1, .08, uLight) * smoothstep(-1., 3., sd);
  vec4 smoke = vec4(mix(vec3(.62), vec3(.22), uLight) * sa, sa);
  // flames, with heat shimmer and fine rising licks
  vec2 sh = vec2(noise(p * .09 + vec2(0., uT * 6.)), noise(p * .09 + vec2(7., uT * 5.))) - .5;
  float h = texture(uHeat, vUv + sh * 2.2 / uView).r;
  float lick = fbm(vec2(p.x * .22, p.y * .1 + uT * 5.5)) * .7 + noise(vec2(p.x * .55, p.y * .24 + uT * 9.)) * .3;
  h *= .62 + .75 * lick;
  h *= .9 + .1 * noise(vec2(uT * 17., p.y * .02));
  vec3 col = ramp(h);
  float a = smoothstep(.05, .26, h) * mix(.95, 1., uLight);
  col = mix(col, col * vec3(.95, .82, .75), uLight * (1. - smoothstep(.5, .9, h)) * .25);
  // over the face of the button the flames fade out, so the label always reads clearly
  float face = mix(.08, 1., smoothstep(-8., -1.5, sd));
  a *= face; col *= face;
  vec4 F = vec4(col * a, a);
  vec4 under = S + smoke * (1. - S.a);
  o = F + under * (1. - F.a);
}`,ye=`#version 300 es
precision highp float; in vec4 aE; uniform vec2 uView; uniform float uDpr; out float vL; out float vH;
void main(){ vL = aE.z; vH = fract(aE.w * 7.13); gl_Position = vec4(aE.x / uView.x * 2. - 1., 1. - aE.y / uView.y * 2., 0., 1.);
  gl_PointSize = (aE.w < .25 ? .8 : 1. + 1.1 * fract(aE.w * 3.7)) * uDpr * (.6 + .4 * aE.z); }`,be=`#version 300 es
precision highp float; in float vL; in float vH; out vec4 o;
void main(){ float d = length(gl_PointCoord - .5); float a = (1. - smoothstep(.1, .5, d)) * vL * vL * .65;
  vec3 c = mix(vec3(1., .35, .06), vec3(1., .85, .45), vH * vL); o = vec4(c * a, a); }`,Z=90,N=(r,P)=>{const L=Math.floor(r),S=r-L,e=S*S*(3-2*S),d=v=>{const m=Math.sin((v+P*57.13)*127.1)*43758.5453;return m-Math.floor(m)};return d(L)+(d(L+1)-d(L))*e};function we(r,P=1){const L=r.sampleRate,S=(a,i)=>{const n=r.createBuffer(2,Math.round(a*L),L);for(let s=0;s<2;s++)i(n.getChannelData(s));return n},e=S(2.5,a=>{for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}),d=S(3.1,a=>{let i=0;for(let n=0;n<a.length;n++)i=(i+.02*(Math.random()*2-1))/1.02,a[n]=i*3.5}),v=(a,i=1)=>{const n=r.createBufferSource();return n.buffer=a,n.loop=!0,n.playbackRate.value=i,n},m=(a,i,n)=>{const s=r.createBiquadFilter();return s.type=a,s.frequency.value=i,s.Q.value=n,s},w=a=>{const i=r.createGain();return i.gain.value=a,i},A=w(0),T=r.createDynamicsCompressor();T.threshold.value=-9,T.knee.value=10,T.ratio.value=4,T.attack.value=.004,T.release.value=.2;const D=r.createStereoPanner?r.createStereoPanner():w(1),M=r.createWaveShaper(),_=new Float32Array(2049);for(let a=0;a<_.length;a++){const i=a/1024-1,n=Math.abs(i);_[a]=Math.sign(i)*(n<.6?n:.6+.35*Math.tanh((n-.6)/.35))}M.curve=_,A.connect(T),T.connect(D),D.connect(M),M.connect(r.destination);const I=w(0),p=w(0),C=w(0),q=v(d,.92),U=v(d,1.37),k=v(e);q.connect(m("highpass",70,.7)).connect(m("lowpass",420,.6)).connect(I).connect(A),U.connect(m("bandpass",260,1.1)).connect(p).connect(A),k.connect(m("highpass",2400,.5)).connect(m("lowpass",7500,.5)).connect(C).connect(A),q.start(),U.start(),k.start();const x=[];for(let a=0;a<14;a++){const i=.004+Math.random()*(a<10?.014:.04),n=a%4===3?2+a%3:1;x.push(S(i+.012*n,s=>{const g=Math.round(i*L);for(let E=0;E<n;E++){const V=Math.round(E*(.004+Math.random()*.01)*L),c=E?.35+Math.random()*.5:1;for(let y=0;y<g&&V+y<s.length;y++)s[V+y]+=(Math.random()*2-1)*c*Math.exp(-y/(g*.16))*Math.min(1,y/6)}}))}const R=w(.52*P);R.connect(T);let F=0,O=-1;function G(a,i){const n=r.createBufferSource(),s=r.createGain(),g=r.createBiquadFilter();n.buffer=x[Math.random()*x.length|0],n.playbackRate.value=.65+Math.random()*1.1,Math.random()<.5?(g.type="highpass",g.frequency.value=400+Math.random()*900,g.Q.value=.5):(g.type="bandpass",g.frequency.value=1e3+Math.pow(Math.random(),1.6)*4500,g.Q.value=.4+Math.random()*.7);const E=Math.random()<.14?1.6:.25+Math.random()*.75;s.gain.value=E*(.45+.55*i);let V=s;if(r.createStereoPanner){const c=r.createStereoPanner();c.pan.value=(Math.random()*2-1)*.45,s.connect(c),V=c}n.connect(g),g.connect(s),V.connect(R),n.start(a)}return{update(a,i,n){O<0&&(O=a);const s=a-O,g=Math.min(1,i*1.15);A.gain.setTargetAtTime(g*.3*P,a,.05),D.pan&&D.pan.setTargetAtTime(Math.max(-.6,Math.min(.6,n)),a,.12),I.gain.setTargetAtTime(.3+.45*N(s*1.7,1)+.18*N(s*6.3,2),a,.07),p.gain.setTargetAtTime((.2+.9*Math.pow(N(s*4.1,3),2))*(.6+.4*N(s*11,4)),a,.04),C.gain.setTargetAtTime(.012+.02*N(s*2.3,5),a,.1);const E=i>.015?2.5+26*Math.pow(i,1.6):0;for(F<a&&(F=a+(E?-Math.log(1-Math.random())/E:0));E&&F<a+.1;)G(F,i),F+=-Math.log(1-Math.random())/E;E||(F=a)},whoosh(a){const i=v(e),n=m("bandpass",260,1.4),s=w(0);n.frequency.setValueAtTime(260,a),n.frequency.exponentialRampToValueAtTime(1500,a+.32),n.frequency.exponentialRampToValueAtTime(700,a+.8),s.gain.setValueAtTime(0,a),s.gain.linearRampToValueAtTime(.26*P,a+.07),s.gain.setTargetAtTime(0,a+.12,.22),i.connect(n).connect(s).connect(T),i.start(a),i.stop(a+1.4)},stop(){try{q.stop(),U.stop(),k.stop()}catch{}M.disconnect()}}}function Le(r,P={}){const L={destroy(){},running:!1};if(!r||typeof window>"u"||!window.matchMedia)return L;const S=matchMedia("(prefers-reduced-motion: reduce)");if(P.respectReducedMotion!==!1&&S.matches)return L;let e=null,d=null,v=null,m=0,w=!0,A=[],T=0,D=0,M=0,_=0,I=1,p=[0,0,0,0],C=0,q=1,U=0,k=0,x=0,R=0,F=0,O=0,G=0,a=0;const i={x:0,y:0},n={x:-999,y:-999,lx:0,ly:0,vx:0,vy:0},s=[],g=new Float32Array(Z*4),E=P.sound!==!1,V="uipeak-fire-sound";let c=null,y=null,B=!0,$=null;try{B=localStorage.getItem(V)!=="off"}catch{}const Y=new Set,Q=()=>!!(E&&B&&c),ee=()=>{const t=Q();t!==$&&($=t,Y.forEach(o=>{try{o(t)}catch{}}))};function j(t){if(!E||!B||c||!w||t&&t.target&&t.target.closest&&t.target.closest("[data-fire-sound]"))return;const o=window.AudioContext||window.webkitAudioContext;if(o){try{c=new o,y=we(c,P.volume==null?1:+P.volume)}catch{c=y=null;return}!x&&R<.01&&c.suspend(),ee()}}function me(t){B=!!t;try{localStorage.setItem(V,B?"on":"off")}catch{}B?(j(null),c&&(x||R>.01)&&c.state!=="running"&&c.resume()):c&&c.state==="running"&&c.suspend(),ee()}const te=["pointerdown","keydown","touchend"];E&&te.forEach(t=>addEventListener(t,j,{capture:!0,passive:!0}));const ne=()=>{document.hidden&&c&&c.state==="running"&&(K(),c.suspend())};document.addEventListener("visibilitychange",ne);function ge(){if(d=document.createElement("canvas"),d.className="fb-fire",d.setAttribute("aria-hidden","true"),e=d.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1}),!e||!(e.getExtension("EXT_color_buffer_float")||e.getExtension("EXT_color_buffer_half_float")))return e=null,!1;const t=(u,b)=>{const l=e.createShader(u);if(e.shaderSource(l,b),e.compileShader(l),!e.getShaderParameter(l,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(l));return l},o=(u,b,l)=>{const h=e.createProgram();if(e.attachShader(h,t(e.VERTEX_SHADER,u)),e.attachShader(h,t(e.FRAGMENT_SHADER,b)),e.linkProgram(h),!e.getProgramParameter(h,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(h));const X={};for(const H of l)X[H]=e.getUniformLocation(h,H);return{p:h,u:X}};try{v={sim:o(ve,Te,["uPrev","uView","uE","uC","uV","uRect","dt","uT","uOn","uIgn","uRad","uHov","uOut"]),draw:o(ve,Re,["uHeat","uView","uRect","uT","uLight","uRad","uOn"]),em:o(ye,be,["uView","uDpr"])}}catch(u){return console.warn("[fire-button] off:",u.message),e=null,!1}v.vao=e.createVertexArray(),v.evao=e.createVertexArray(),v.ebuf=e.createBuffer(),e.bindVertexArray(v.evao),e.bindBuffer(e.ARRAY_BUFFER,v.ebuf),e.bufferData(e.ARRAY_BUFFER,g.byteLength,e.DYNAMIC_DRAW);const f=e.getAttribLocation(v.em.p,"aE");return e.enableVertexAttribArray(f),e.vertexAttribPointer(f,4,e.FLOAT,!1,0,0),e.bindVertexArray(null),d.addEventListener("webglcontextlost",u=>{u.preventDefault(),de()}),r.prepend(d),!0}function ae(t,o){const f=e.createTexture();e.bindTexture(e.TEXTURE_2D,f),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RG16F,t,o,0,e.RG,e.HALF_FLOAT,null);const u=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,u),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,f,0),e.viewport(0,0,t,o),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),{t:f,f:u}}function re(){const t=r.offsetWidth,o=r.offsetHeight;M=t+44*2,_=o+96+30,p=[44,96,t,o],C=Math.min(parseFloat(getComputedStyle(r).borderTopLeftRadius)||0,o/2,t/2),I=Math.min(devicePixelRatio||1,2),Object.assign(d.style,{left:-(44+r.clientLeft)+"px",top:-(96+r.clientTop)+"px",width:M+"px",height:_+"px"});const f=Math.round(M*I),u=Math.round(_*I);(d.width!==f||d.height!==u)&&(d.width=f,d.height=u);const b=Math.ceil(M/1.5),l=Math.ceil(_/1.5);if(b!==T||l!==D){for(const h of A)e.deleteTexture(h.t),e.deleteFramebuffer(h.f);T=b,D=l,A=[ae(T,D),ae(T,D)]}}function xe(){const t=getComputedStyle(r).color.match(/[\d.]+/g);q=t?(.2126*t[0]+.7152*t[1]+.0722*t[2])/255>.5?1:0:1}const oe=(t,o)=>{const f=d.getBoundingClientRect();return[(t-f.left)*M/(f.width||1),(o-f.top)*_/(f.height||1)]};function ie(t,o){if(!w||S.matches)return;if(!e&&!ge()){w=!1;return}re(),xe();const[f,u]=t==null?[p[0]+p[2]/2,p[1]+p[3]/2]:oe(t,o);R<.25&&(i.x=f,i.y=u,O=0),n.x=n.lx=f,n.y=n.ly=u,x=1,F=0,r.classList.add("fb-on"),c&&B&&(c.state!=="running"&&c.resume(),R<.25&&y.whoosh(c.currentTime+.02)),m||(k=0,m=requestAnimationFrame(he))}function K(){if(x){x=0,r.classList.remove("fb-on");for(let t=0;t<12&&s.length<Z;t++)se(!0)}}function se(t){const[o,f,u,b]=p,l=C,h=Math.random();let X,H;if(h<.72)X=o+l*.6+Math.random()*(u-l*1.2),H=f-1;else{const Ee=h>.86,J=(Math.random()*.5+.5)*Math.PI/2;X=Ee?o+u-l+Math.sin(J)*l:o+l-Math.sin(J)*l,H=f+l-Math.cos(J)*l}if(Math.hypot(X-i.x,H-i.y)>O&&!t)return;const W=Math.random()<.35;s.push({x:X,y:H,vx:n.vx*.05+(Math.random()-.5)*(W?90:34),vy:-(W?80:26)-Math.random()*(t?70:40),life:1,rate:1/(W?.25+Math.random()*.3:.6+Math.random()*.9),s:W?Math.random()*.25:.25+Math.random()*.75})}const ce=t=>{t.pointerType&&t.pointerType!=="mouse"&&t.pointerType!=="pen"||ie(t.clientX,t.clientY)},ue=t=>{if(!x||!d)return;const[o,f]=oe(t.clientX,t.clientY);n.x=o,n.y=f},z=()=>K(),le=()=>{r.matches(":focus-visible")&&ie(null,null)},fe=()=>K();r.addEventListener("pointerenter",ce),r.addEventListener("pointermove",ue,{passive:!0}),r.addEventListener("pointerleave",z),r.addEventListener("focus",le),r.addEventListener("blur",fe),addEventListener("blur",z);function he(t){if(m=0,!w||!e)return;const o=Math.min((t-(k||t))/1e3,1/30)||1/120;k=t,U+=o,(r.offsetWidth+44*2!==M||r.offsetHeight+96+30!==_)&&re(),R+=((x?1:0)-R)*(1-Math.exp(-o*(x?6:.95))),F+=((x?0:1)-F)*(1-Math.exp(-o*5)),x&&(O+=o*430);const f=1-Math.exp(-o*12);for(n.vx+=(Math.max(-2e3,Math.min(2e3,(n.x-n.lx)/o))-n.vx)*f,n.vy+=(Math.max(-2e3,Math.min(2e3,(n.y-n.ly)/o))-n.vy)*f,n.lx=n.x,n.ly=n.y,y&&B&&c.state==="running"&&y.update(c.currentTime,R,(n.x-(p[0]+p[2]/2))/(p[2]/2||1)*.5),a+=o*20*R*R;a>=1&&s.length<Z;)a-=1,se(!1);a>1&&(a=0);for(let l=s.length-1;l>=0;l--){const h=s[l];if(h.life-=o*h.rate,h.life<=0){s.splice(l,1);continue}h.vy-=70*o,h.vx*=Math.exp(-o*2),h.vy*=Math.exp(-o*1.1),h.x+=(h.vx+Math.sin(U*8+h.s*40)*20)*o,h.y+=h.vy*o}e.disable(e.BLEND),e.useProgram(v.sim.p),e.bindVertexArray(v.vao),e.bindFramebuffer(e.FRAMEBUFFER,A[1].f),e.viewport(0,0,T,D),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,A[0].t);const u=v.sim.u;e.uniform1i(u.uPrev,0),e.uniform2f(u.uView,M,_),e.uniform2f(u.uE,i.x,i.y),e.uniform2f(u.uC,n.x,n.y),e.uniform2f(u.uV,n.vx,n.vy),e.uniform4f(u.uRect,p[0],p[1],p[2],p[3]),e.uniform1f(u.dt,o),e.uniform1f(u.uT,U),e.uniform1f(u.uOn,R),e.uniform1f(u.uIgn,O),e.uniform1f(u.uRad,C),e.uniform1f(u.uHov,x),e.uniform1f(u.uOut,F),e.drawArrays(e.TRIANGLES,0,3),A.reverse(),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,d.width,d.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA);const b=v.draw.u;if(e.useProgram(v.draw.p),e.bindVertexArray(v.vao),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,A[0].t),e.uniform1i(b.uHeat,0),e.uniform2f(b.uView,M,_),e.uniform4f(b.uRect,p[0],p[1],p[2],p[3]),e.uniform1f(b.uT,U),e.uniform1f(b.uLight,q),e.uniform1f(b.uRad,C),e.uniform1f(b.uOn,R),e.drawArrays(e.TRIANGLES,0,3),s.length&&(s.forEach((l,h)=>g.set([l.x,l.y,l.life,l.s],h*4)),e.useProgram(v.em.p),e.bindVertexArray(v.evao),e.bindBuffer(e.ARRAY_BUFFER,v.ebuf),e.bufferSubData(e.ARRAY_BUFFER,0,g,0,s.length*4),e.uniform2f(v.em.u.uView,M,_),e.uniform1f(v.em.u.uDpr,I),e.drawArrays(e.POINTS,0,s.length)),e.bindVertexArray(null),x&&(G=t+3200),t<G||s.length)m=requestAnimationFrame(he);else{c&&c.state==="running"&&c.suspend(),R=0,O=0,e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT);for(const l of A)e.bindFramebuffer(e.FRAMEBUFFER,l.f),e.clear(e.COLOR_BUFFER_BIT);e.bindFramebuffer(e.FRAMEBUFFER,null)}}function de(){if(!(!w&&!d)&&(w=!1,m&&cancelAnimationFrame(m),m=0,r.removeEventListener("pointerenter",ce),r.removeEventListener("pointermove",ue),r.removeEventListener("pointerleave",z),r.removeEventListener("focus",le),r.removeEventListener("blur",fe),removeEventListener("blur",z),r.classList.remove("fb-on"),te.forEach(t=>removeEventListener(t,j,{capture:!0})),document.removeEventListener("visibilitychange",ne),y&&y.stop(),c&&c.close(),c=y=null,d)){d.remove();const t=e&&e.getExtension("WEBGL_lose_context");t&&t.loseContext(),d=null}}return{running:!0,destroy:de,get sound(){return Q()},setSound:me,onSound(t){return Y.add(t),t(Q()),()=>Y.delete(t)}}}export{we as createFireSound,Le as ignite};

