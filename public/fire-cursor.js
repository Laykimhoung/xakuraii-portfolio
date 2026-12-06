/*!
 * Fire Cursor — a living fire ring that follows the pointer, simulated in WebGL2.
 * Flames, trails, embers, edge flames on hovered elements, and optional liquid-glass reflections.
 * https://github.com/orbit-designs/fire-cursor
 * (c) 2026 Harshil Acharya · MIT License
 */(function(_e){"use strict";const se={radius:13,embers:160,edgeSelector:'a, button, [role="button"], input, textarea, select, [data-fire-edge], .fc-glass',growSelector:'a, button, [role="button"], [data-fire-grow]',glassSelector:".fc-glass",glassStrength:.25,hideCursor:!0,theme:"auto",zIndex:2147483e3,container:null,touch:!0,respectReducedMotion:!0};function Ue(Ce){const s=Object.assign({},se,Ce||{}),T={destroy(){},setTheme(){},running:!1};if(typeof window>"u"||!window.matchMedia)return T;const J=matchMedia("(hover: hover) and (pointer: fine)").matches;if(!J&&!s.touch||s.respectReducedMotion&&matchMedia("(prefers-reduced-motion: reduce)").matches)return T;const w=document.documentElement,c=s.container?typeof s.container=="string"?document.querySelector(s.container):s.container:null;if(s.container&&!c)return T;c&&getComputedStyle(c).position==="static"&&(c.style.position="relative");const Z=[0,0],k=()=>{if(c){const r=c.getBoundingClientRect();Z[0]=r.left+c.clientLeft,Z[1]=r.top+c.clientTop}return Z},p=c||window,g=document.createElement("canvas");g.className="fire-cursor-canvas",g.setAttribute("aria-hidden","true"),g.style.cssText=c?`position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:${s.zIndex};border-radius:inherit`:`position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:${s.zIndex}`;const e=g.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!e||!(e.getExtension("EXT_color_buffer_float")||e.getExtension("EXT_color_buffer_half_float")))return T;const ue=`#version 300 es
precision highp float; out vec2 vUv;
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`,le=`
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.07 + 13.1; a *= .5; } return s; }`,Ge=`#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv; out vec4 o;
uniform sampler2D uPrev; uniform vec2 uView, uC, uV; uniform float dt, uT, uOn, uR, uSpin, uEdge, uCorner; uniform vec4 uRect;`+le+`
vec2 curl(vec2 p){ float e = 1.5; float n1 = fbm(p + vec2(0, e) * .01), n2 = fbm(p - vec2(0, e) * .01), n3 = fbm(p + vec2(e, 0) * .01), n4 = fbm(p - vec2(e, 0) * .01);
  return vec2(n1 - n2, -(n3 - n4)) / (2. * e * .01); }
void main(){
  vec2 p = vec2(vUv.x, 1. - vUv.y) * uView;                 // CSS px, y down
  vec2 d = p - uC; float dist = length(d);
  // air motion: rising, swirling, and dragged along behind the moving cursor
  vec2 sw = curl(p * .04 + vec2(0., uT * .9)) * .55;
  float wake = exp(-dist * dist / (uR * uR * 6.));
  // a fire vortex: near the ring the flames are swept around it (wispy, wrapping arcs) more than they rise
  float zone = exp(-pow((dist - uR) / (uR * .95), 2.));
  vec2 tang = vec2(-d.y, d.x) / max(dist, 1.);
  vec2 vel = vec2(0., -(48. + 36. * noise(p * .07 + vec2(0., uT * 2.))) * (1. - .55 * zone)) + sw * 52. + tang * 95. * zone + uV * .3 * wake;
  vec2 back = p - vel * dt;
  float h = texture(uPrev, vec2(back.x / uView.x, 1. - back.y / uView.y)).r;
  // uneven cooling: some tongues survive longer and climb higher
  float cool = 5.2 + 4.8 * fbm(p * .06 + vec2(uT * .7, uT * 1.6)) + smoothstep(uR * 2., uR * 4.5, dist) * 6.;   // far from the pointer, fire dies quickly: short trails
  h *= exp(-cool * dt);
  // source: a ragged, breathing ring of fire around the pointer, patterned by procedural streaks
  float ang = atan(d.y, d.x);
  float rr = uR * (.86 + .22 * fbm(vec2(ang * 1.6 + uT * .8, uT * 1.3)));
  float ringW = uR * (.22 + .18 * noise(vec2(ang * 3., uT * 4.)));
  float ring = exp(-pow((dist - rr) / ringW, 2.)) * (1. - smoothstep(uR * .55, uR * .2, dist));   // dark, open centre
  // procedural flame pattern: wispy streaks that wrap around the ring and slowly turn with it
  float streak = fbm(vec2(ang * 2.4 + uSpin * 1.3, dist / uR * 1.7 - uT * .6));
  float wisp = noise(vec2(ang * 9. - uSpin * 2., dist * .35 + uT * 1.5));
  float pattern = smoothstep(.2, .7, streak) * (.7 + .3 * wisp);
  // flicker: around the ring (uneven), plus a fast, irregular global flutter like a real flame
  float flick = .5 + .75 * fbm(vec2(ang * 2.6 - uT * 1.3, uT * 9.));
  // two bright crescents on opposite sides, slowly circling, with thinner, dimmer flame between them
  float cres = .3 + .95 * pow(.5 + .5 * cos(2. * (ang - uSpin * 1.6) + .6 * noise(vec2(ang * 2., uT))), 1.6);
  flick *= cres;
  float flutter = .78 + .22 * noise(vec2(uT * 13., 1.7)) + .1 * sin(uT * 31. + sin(uT * 7.) * 2.);
  float src = clamp(ring * flick * flutter * (.6 + .9 * pattern), 0., 1.15) * uOn;
  // the hovered element's edge catches tiny flames where the cursor is near it
  vec2 hs = uRect.zw * .5; vec2 qq = abs(p - uRect.xy - hs) - hs + uCorner;
  float sd = length(max(qq, 0.)) + min(max(qq.x, qq.y), 0.) - uCorner;
  float near = exp(-dot(d, d) / (44. * 44.));
  float edge = exp(-sd * sd / 2.2) * near * (.35 + .65 * fbm(vec2(p.x * .09 + p.y * .09, uT * 8.))) * uEdge;
  src = max(src, edge * .5 * flutter);
  o = vec4(max(h, src) + src * .15, 0., 0., 1.);
}`,Ve=`#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv; out vec4 o;
uniform sampler2D uHeat; uniform vec2 uView; uniform float uT, uLight;
uniform vec4 uGs[8]; uniform float uGRs[8]; uniform int uGN; uniform float uGOn; uniform vec2 uCur; uniform float uCOn; uniform vec4 uEm[20]; uniform int uEmN; uniform float uGlassK;`+le+`
vec3 ramp(float h){
  vec3 c = mix(vec3(.45, .04, .01), vec3(.95, .22, .02), smoothstep(.05, .32, h));
  c = mix(c, vec3(1., .55, .08), smoothstep(.28, .6, h));
  c = mix(c, vec3(1., .86, .4), smoothstep(.55, .9, h));
  return mix(c, vec3(1., .97, .86), smoothstep(.75, 1.1, h)) * 1.12;
}
vec2 toUv(vec2 q){ return vec2(q.x / uView.x, 1. - q.y / uView.y); }
float sdRR(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }

// LIQUID GLASS: each glass element is a slab with rounded, bevelled edges. The fire is its only light source,
// so everything below is driven by where the flames and embers are, every frame.
vec4 glassLight(vec2 p){
  // the glass surfaces near the fire arrive smallest-first, so a button inside a card wins over the card
  vec2 c0 = vec2(0.), b = vec2(0.); float uGR = 0., d = 1e4;
  for (int i = 0; i < 8; i++) { if (i >= uGN) break;
    vec2 cc = uGs[i].xy + uGs[i].zw * .5, bb = uGs[i].zw * .5; float rr = uGRs[i];
    float dd = sdRR(p - cc, bb, rr);
    if (dd < 1.5) { c0 = cc; b = bb; uGR = rr; d = dd; break; } }
  if (d > 1.5) return vec4(0.);
  float bev = min(16., min(b.x, b.y) * .8);
  float inside = 1. - smoothstep(-.5, 1., d);
  float e = clamp(-d / bev, 0., 1.);                     // 0 on the rim \u2192 1 on the flat top
  vec2 gr = vec2(sdRR(p + vec2(1, 0) - c0, b, uGR) - sdRR(p - vec2(1, 0) - c0, b, uGR),
                 sdRR(p + vec2(0, 1) - c0, b, uGR) - sdRR(p - vec2(0, 1) - c0, b, uGR)) * .5;
  float slope = (1. - e) * (1. - e);
  // the surface is liquid: slow, shallow swells that the cursor's motion stirs
  vec2 sw = vec2(noise(p * .022 + vec2(uT * .35, 0.)), noise(p * .022 + vec2(4.1, uT * .3))) - .5;
  vec3 n = normalize(vec3(gr * slope * 2.2 + sw * .09, 1.));
  vec3 L = vec3(uCur - p, 64.); float dist = length(L); L /= dist;
  vec3 H = normalize(L + vec3(0., 0., 1.));
  float nh = max(dot(n, H), 0.);
  float fall = 1. / (1. + dist * dist / (125. * 125.));
  vec3 warm = vec3(1., .5, .14);

  // reflected flames: the glass mirrors the fire as a softer, slightly lower ghost image, rippled by the liquid surface
  vec2 q = p + vec2(0., -16.) + sw * 7.;
  float rh = 0.;
  rh += texture(uHeat, toUv(q)).r * .3;
  rh += texture(uHeat, toUv(q + vec2(3., 1.5))).r * .175;
  rh += texture(uHeat, toUv(q - vec2(3., 1.5))).r * .175;
  rh += texture(uHeat, toUv(q + vec2(-1.5, 3.5))).r * .175;
  rh += texture(uHeat, toUv(q + vec2(1.5, -3.5))).r * .175;
  vec3 refl = ramp(rh * 1.1) * smoothstep(.03, .3, rh) * .42;
  // a second, faint refracted copy seen through the glass body (dispersion: red and gold split slightly)
  vec2 q2 = p + vec2(0., 9.);
  float rr = texture(uHeat, toUv(q2 + vec2(1.5, 0.))).r, rg = texture(uHeat, toUv(q2 - vec2(1.5, 0.))).r;
  refl += vec3(rr * .9, rg * .45, rg * .08) * .35 * smoothstep(.02, .25, max(rr, rg));

  vec3 col = refl;
  // the rim catches the firelight: a fine glowing edge line, brightest on the side nearest the flames
  float line = exp(-pow((d + 1.2) / 1.3, 2.));   // a single fine edge line
  float side = .12 + .88 * max(dot(normalize(gr + 1e-4), normalize(uCur - p + 1e-4)), 0.);
  col += warm * line * side * side * fall * 1.6;
  // warm light spilling across the glass body (inner glow, gentle caustic shimmer)
  float caus = .6 + .8 * fbm(p * .05 + n.xy * 3. + vec2(uT * .5, -uT * .4));
  col += warm * fall * fall * mix(.15, .07, uLight) * caus * .5;

  // each glowing ember leaves its own soft reflection
  for (int i = 0; i < 20; i++) { if (i >= uEmN) break;
    vec4 em = uEm[i]; vec2 ep = em.xy + vec2(0., 16.) - n.xy * 30.;
    float g = exp(-dot(p - ep, p - ep) / 7.) * em.z * em.z;
    col += vec3(1., .62, .22) * g * .9;
  }
  col *= inside * uGOn * uGlassK;
  float a = clamp(max(col.r, max(col.g, col.b)), 0., 1.) * mix(.45, 1., uLight);
  return vec4(col, a);
}

void main(){
  vec2 p = vec2(vUv.x, 1. - vUv.y) * uView;
  vec4 G = uGOn > .001 ? glassLight(p) : vec4(0.);
  vec2 sh = vec2(noise(p * .09 + vec2(0., uT * 6.)), noise(p * .09 + vec2(7., uT * 5.))) - .5;   // heat shimmer
  float h = texture(uHeat, vUv + sh * 2.2 / uView).r;
  if (h < .02) { o = G; return; }
  // fine flame licks: detail the half-resolution heat with rising streaks, so edges are crisp and tongued
  float lick = fbm(vec2(p.x * .22, p.y * .1 + uT * 5.5)) * .7 + noise(vec2(p.x * .55, p.y * .24 + uT * 9.)) * .3;
  h *= .62 + .75 * lick;
  h *= .9 + .1 * noise(vec2(uT * 17., p.y * .02));                      // fine shimmer in brightness
  vec3 c = ramp(h);
  float a = smoothstep(.05, .26, h) * mix(.95, 1., uLight);    // bright, solid flames
  c = mix(c, c * vec3(.95, .82, .75), uLight * (1. - smoothstep(.5, .9, h)) * .25);
  o = vec4(c * a, a) + G * (1. - a);
}`,De=`#version 300 es
precision highp float; in vec4 aE; uniform vec2 uView; uniform float uDpr; out float vL; out float vH;
void main(){ vL = aE.z; vH = fract(aE.w * 7.13); gl_Position = vec4(aE.x / uView.x * 2. - 1., 1. - aE.y / uView.y * 2., 0., 1.);
  gl_PointSize = (aE.w < .25 ? .8 : 1. + 1.1 * fract(aE.w * 3.7)) * uDpr * (.6 + .4 * aE.z); }`,Oe=`#version 300 es
precision highp float; in float vL; in float vH; out vec4 o;
void main(){ float d = length(gl_PointCoord - .5); float a = (1. - smoothstep(.1, .5, d)) * vL * vL * .65;
  vec3 c = mix(vec3(1., .35, .06), vec3(1., .85, .45), vH * vL); o = vec4(c * a, a); }`,fe=(r,o)=>{const n=e.createShader(r);if(e.shaderSource(n,o),e.compileShader(n),!e.getShaderParameter(n,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(n));return n},ee=(r,o,n)=>{const l=e.createProgram();if(e.attachShader(l,fe(e.VERTEX_SHADER,r)),e.attachShader(l,fe(e.FRAGMENT_SHADER,o)),e.linkProgram(l),!e.getProgramParameter(l,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(l));const f={};for(const v of n)f[v]=e.getUniformLocation(l,v);return{p:l,u:f}};let m,h,C;try{m=ee(ue,Ge,["uPrev","uView","uC","uV","dt","uT","uOn","uR","uSpin","uEdge","uCorner","uRect"]),h=ee(ue,Ve,["uHeat","uView","uT","uLight","uGs","uGRs","uGN","uGOn","uCur","uCOn","uEm","uEmN","uGlassK"]),C=ee(De,Oe,["uView","uDpr"])}catch(r){return console.warn("[fire-cursor] disabled:",r.message),T}(c||document.body).appendChild(g);let G=null;s.hideCursor&&J&&(G=document.createElement("style"),G.textContent=c?".fire-cursor-in,.fire-cursor-in *,.fire-cursor-in *::before,.fire-cursor-in *::after{cursor:none!important}":"html.fire-cursor-on,html.fire-cursor-on *,html.fire-cursor-on *::before,html.fire-cursor-on *::after{cursor:none!important}",document.head.appendChild(G),(c||w).classList.add(c?"fire-cursor-in":"fire-cursor-on"));const he=e.createVertexArray(),te=Math.max(0,s.embers|0),re=new Float32Array(Math.max(1,te)*4),me=e.createVertexArray(),de=e.createBuffer();e.bindVertexArray(me),e.bindBuffer(e.ARRAY_BUFFER,de),e.bufferData(e.ARRAY_BUFFER,re.byteLength,e.DYNAMIC_DRAW);const ve=e.getAttribLocation(C.p,"aE");e.enableVertexAttribArray(ve),e.vertexAttribPointer(ve,4,e.FLOAT,!1,0,0),e.bindVertexArray(null);let R=0,M=0,H=1,V=0,D=0,L=[];function pe(r,o){const n=e.createTexture();e.bindTexture(e.TEXTURE_2D,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.R16F,r,o,0,e.RED,e.HALF_FLOAT,null);const l=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,l),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n,0),e.viewport(0,0,r,o),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),{t:n,f:l}}function z(){H=Math.min(devicePixelRatio||1,J?2:1.5),R=c?Math.max(1,c.clientWidth):innerWidth,M=c?Math.max(1,c.clientHeight):innerHeight,g.width=Math.round(R*H),g.height=Math.round(M*H);const r=Math.ceil(R/1.5),o=Math.ceil(M/1.5);if(r!==V||o!==D){for(const n of L)e.deleteTexture(n.t),e.deleteFramebuffer(n.f);V=r,D=o,L=[pe(V,D),pe(V,D)]}Q()}const ge=s.radius,t={x:-999,y:-999,vx:0,vy:0,lx:0,ly:0,on:0,onT:0,big:0,bigT:0};let x=null,A=null,xe=0,S=0,O=0,I=!0;const d=[];let be=1,F=0,oe=0,N=0,Ee=0,P=0,ye=0;const ne=new Float32Array(80),ie=new Float32Array(32),ae=new Float32Array(8);let Te=[],we=-1e9;function Pe(){const r=[];for(let o=c;o&&o!==w&&o!==document.body;o=o.parentElement)r.push(o);for(const o of[...r,document.body,w]){const n=getComputedStyle(o).backgroundColor.match(/[\d.]+/g);if(n&&(n.length<4||+n[3]>.05))return(.2126*n[0]+.7152*n[1]+.0722*n[2])/255}return matchMedia("(prefers-color-scheme: dark)").matches?0:1}const B=()=>{be=s.theme==="light"?1:s.theme==="dark"?0:Pe()>.5?1:0};B();const X=new MutationObserver(B);X.observe(w,{attributes:!0,attributeFilter:["class","data-theme","style"]}),X.observe(document.body,{attributes:!0,attributeFilter:["class","data-theme","style"]});for(let r=c;r&&r!==w&&r!==document.body;r=r.parentElement)X.observe(r,{attributes:!0,attributeFilter:["class","data-theme"]});const W=matchMedia("(prefers-color-scheme: dark)"),Re=()=>setTimeout(B,0);W.addEventListener&&W.addEventListener("change",Re);const Me=r=>{if(r.pointerType&&r.pointerType!=="mouse"&&r.pointerType!=="pen")return;j=!1;const o=k(),n=r.clientX-o[0],l=r.clientY-o[1];(t.x<-900||t.onT===0)&&(t.lx=n,t.ly=l),t.x=n,t.y=l,t.onT=1;const f=r.target&&r.target.closest?r.target:null;t.bigT=f&&s.growSelector&&f.closest(s.growSelector)?1:0,x=f&&s.edgeSelector?f.closest(s.edgeSelector):null,Q()},_=()=>{t.onT=0,x=null},Le=(r,o,n)=>{(t.x<-900||t.onT===0)&&(t.lx=r,t.ly=o),t.x=r,t.y=o,t.onT=1,n=n&&n.closest?n:null,t.bigT=n&&s.growSelector&&n.closest(s.growSelector)?1:0,x=n&&s.edgeSelector?n.closest(s.edgeSelector):null,Q()},Y=r=>{const o=r.touches&&r.touches[0];if(!o)return;j=!1;const n=k();Le(o.clientX-n[0],o.clientY-n[1],document.elementFromPoint(o.clientX,o.clientY))},K=r=>{(!r.touches||!r.touches.length)&&_()};let j=!1;s.touch&&(p.addEventListener("touchstart",Y,{passive:!0}),p.addEventListener("touchmove",Y,{passive:!0}),p.addEventListener("touchend",K,{passive:!0}),p.addEventListener("touchcancel",K,{passive:!0}));const qe=r=>{r.preventDefault(),Se()};p.addEventListener("pointermove",Me,{passive:!0}),(c||document).addEventListener("pointerleave",_,{passive:!0}),addEventListener("blur",_),addEventListener("resize",z,{passive:!0});const $=c&&typeof ResizeObserver<"u"?new ResizeObserver(()=>z()):null;$&&$.observe(c),g.addEventListener("webglcontextlost",qe),z();function ke(r,o,n){const[l,f,v,q]=r,b=Math.max(l,Math.min(l+v,o)),E=Math.max(f,Math.min(f+q,n)),a=b-l,i=l+v-b,u=E-f,y=f+q-E,U=Math.min(a,i,u,y);return U===a?[l,E]:U===i?[l+v,E]:U===u?[b,f]:[b,f+q]}function Q(){I&&!F&&(oe=0,F=requestAnimationFrame(Ae))}function Ae(r){if(F=0,!I)return;const o=Math.min((r-(oe||r))/1e3,1/30)||1/120;oe=r,N+=o;const n=(t.x-t.lx)/o,l=(t.y-t.ly)/o;t.lx=t.x,t.ly=t.y;const f=1-Math.exp(-o*14);t.vx+=(Math.max(-2600,Math.min(2600,n))-t.vx)*f,t.vy+=(Math.max(-2600,Math.min(2600,l))-t.vy)*f,t.on+=(t.onT-t.on)*(1-Math.exp(-o*9)),t.big+=(t.bigT-t.big)*(1-Math.exp(-o*8)),Ee+=o*(.35+Math.hypot(t.vx,t.vy)/2600),t.onT&&(ye=r+1600);const v=k();if(x&&x.isConnected){const a=x.getBoundingClientRect();A=[a.left-v[0],a.top-v[1],a.width,a.height],xe=Math.min(parseFloat(getComputedStyle(x).borderTopLeftRadius)||0,Math.min(a.width,a.height)/2)}S+=((x?1:0)-S)*(1-Math.exp(-o*(x?6:2.5))),!x&&S<.01&&(A=null);const q=Math.hypot(t.vx,t.vy);for(P+=o*(6+Math.min(45,q*.045))*t.on;P>=1&&d.length<te;){P-=1;const a=Math.random()*6.283,i=ge*(.7+.4*Math.random()),u=Math.random()<.3;d.push({x:t.x+Math.cos(a)*i,y:t.y+Math.sin(a)*i-5,vx:-t.vx*.1+(Math.random()-.5)*(u?110:40),vy:-t.vy*.1-(u?90:30)-Math.random()*40,life:1,rate:1/(u?.25+Math.random()*.3:.6+Math.random()*.9),s:u?Math.random()*.25:.25+Math.random()*.75})}if(P>1&&(P=0),A&&S>.05){for(O+=o*14*S;O>=1&&d.length<te;){O-=1;const[a,i]=ke(A,t.x+(Math.random()-.5)*90,t.y+(Math.random()-.5)*60);Math.hypot(a-t.x,i-t.y)>90||d.push({x:a,y:i,vx:(Math.random()-.5)*30,vy:-25-Math.random()*35,life:1,rate:1/(.5+Math.random()*.8),s:Math.random()})}O>1&&(O=0)}for(let a=d.length-1;a>=0;a--){const i=d[a];if(i.life-=o*i.rate,i.life<=0){d.splice(a,1);continue}i.vy-=70*o,i.vx*=Math.exp(-o*2),i.vy*=Math.exp(-o*1.1),i.x+=(i.vx+Math.sin(N*8+i.s*40)*20)*o,i.y+=i.vy*o}e.disable(e.BLEND),e.useProgram(m.p),e.bindVertexArray(he),e.bindFramebuffer(e.FRAMEBUFFER,L[1].f),e.viewport(0,0,V,D),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,L[0].t),e.uniform1i(m.u.uPrev,0),e.uniform2f(m.u.uView,R,M),e.uniform2f(m.u.uC,t.x,t.y),e.uniform2f(m.u.uV,t.vx,t.vy),e.uniform1f(m.u.dt,o),e.uniform1f(m.u.uT,N),e.uniform1f(m.u.uOn,t.on),e.uniform1f(m.u.uR,ge*(1+.15*t.big)),e.uniform1f(m.u.uSpin,Ee),e.uniform4f(m.u.uRect,...A||[-1e4,-1e4,0,0]),e.uniform1f(m.u.uCorner,xe),e.uniform1f(m.u.uEdge,A?S*t.on:0),e.drawArrays(e.TRIANGLES,0,3),L.reverse(),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,g.width,g.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.useProgram(h.p),e.bindVertexArray(he),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,L[0].t),e.uniform1i(h.u.uHeat,0),e.uniform2f(h.u.uView,R,M),e.uniform1f(h.u.uT,N),e.uniform1f(h.u.uLight,be);let b=0;if(s.glassSelector&&s.glassStrength>0){r-we>400&&(we=r,Te=Array.from((c||document).querySelectorAll(s.glassSelector)));const a=[];for(const i of Te){if(!i.isConnected)continue;const u=i.getBoundingClientRect();if(!u.width||!u.height)continue;const y={left:u.left-v[0],top:u.top-v[1],right:u.right-v[0],bottom:u.bottom-v[1],width:u.width,height:u.height},U=Math.max(y.left-t.x,0,t.x-y.right),Fe=Math.max(y.top-t.y,0,t.y-y.bottom);U*U+Fe*Fe<240*240&&a.push([y,i])}a.sort((i,u)=>i[0].width*i[0].height-u[0].width*u[0].height),b=Math.min(8,a.length),ie.fill(0),ae.fill(0);for(let i=0;i<b;i++){const[u,y]=a[i];ie.set([u.left,u.top,u.width,u.height],i*4),ae[i]=Math.min(parseFloat(getComputedStyle(y).borderTopLeftRadius)||0,u.height/2,u.width/2)}}e.uniform4fv(h.u.uGs,ie),e.uniform1fv(h.u.uGRs,ae),e.uniform1i(h.u.uGN,b);let E=0;if(ne.fill(0),b)for(let a=d.length-1;a>=0&&E<20;a--){const i=d[a];Math.abs(i.x-t.x)<300&&Math.abs(i.y-t.y)<300&&(ne.set([i.x,i.y,i.life,i.s],E*4),E++)}e.uniform4fv(h.u.uEm,ne),e.uniform1i(h.u.uEmN,E),e.uniform1f(h.u.uGOn,b?t.on:0),e.uniform2f(h.u.uCur,t.x,t.y),e.uniform1f(h.u.uCOn,t.on),e.uniform1f(h.u.uGlassK,Math.max(0,Math.min(1,s.glassStrength))),e.drawArrays(e.TRIANGLES,0,3),d.length&&(d.forEach((a,i)=>re.set([a.x,a.y,a.life,a.s],i*4)),e.useProgram(C.p),e.bindVertexArray(me),e.bindBuffer(e.ARRAY_BUFFER,de),e.bufferSubData(e.ARRAY_BUFFER,0,re,0,d.length*4),e.uniform2f(C.u.uView,R,M),e.uniform1f(C.u.uDpr,H),e.drawArrays(e.POINTS,0,d.length)),e.bindVertexArray(null),(r<ye||d.length)&&(F=requestAnimationFrame(Ae))}function Se(){if(!I)return;I=!1,F&&cancelAnimationFrame(F),p.removeEventListener("pointermove",Me),(c||document).removeEventListener("pointerleave",_),p.removeEventListener("touchstart",Y),p.removeEventListener("touchmove",Y),p.removeEventListener("touchend",K),p.removeEventListener("touchcancel",K),$&&$.disconnect(),removeEventListener("blur",_),removeEventListener("resize",z),X.disconnect(),W.removeEventListener&&W.removeEventListener("change",Re),(c||w).classList.remove(c?"fire-cursor-in":"fire-cursor-on"),G&&G.remove(),g.remove();const r=e.getExtension("WEBGL_lose_context");r&&r.loseContext()}return{running:!0,destroy:Se,setTheme(r){s.theme=r||"auto",B()},setGlassStrength(r){s.glassStrength=+r||0,Q()},drive(r,o){j=!0;const n=k();Le(r,o,document.elementFromPoint(r+n[0],o+n[1]))},release(){j=!1,_()}}}const ce={init:Ue,defaults:se,version:"1.1.0"};typeof module=="object"&&module.exports?module.exports=ce:_e.FireCursor=ce})(typeof window<"u"?window:this);
