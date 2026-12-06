precision highp float;
uniform sampler2D realFace;
uniform sampler2D armor;
uniform float burn;
uniform float time;
uniform float reveal;
uniform float full;
uniform vec2 cursor;
varying vec2 vUv;

float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
 vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
 vec2 uv=vUv;
 float cloud=noise(uv*8.+vec2(0.,-time*.23))*.11 + noise(uv*27.+time*.12)*.045;
 float radius=distance(uv,cursor);
 float front=uv.y+cloud-.075-mix(-.16,1.16,burn)+(.44-radius)*sin(burn*3.14159)*.24;
 float heat=exp(-abs(front)*42.);
 vec2 distortion=vec2(sin(uv.y*95.+time*9.),cos(uv.x*88.+time*7.))*.004*heat;
 vec4 a=texture2D(armor,uv+distortion), b=texture2D(realFace,uv-distortion);
 b.a*=smoothstep(.284,.33,uv.y); float mask=smoothstep(-.006,.008,front);
 float circle = (1.0 - smoothstep(.14,.23,distance(vUv,cursor))) * reveal;
 mask = max(mask, max(circle, full));
 vec4 col=mix(b,a,mask);
 float edge=heat*a.a*(1.0-smoothstep(.96,1.0,burn));
 col.rgb=mix(col.rgb,vec3(1.,.30,.045),edge*.92)+vec3(.58,.45,.15)*pow(heat,6.)*a.a;
 // Advect small sparks and cool ash upward from opaque parts of the burn boundary.
 vec2 grid=uv*vec2(92.,50.)-vec2(time*.8,time*9.);
 float seed=hash(floor(grid));
 float fleck=(1.-smoothstep(.04,.22,length((fract(grid)-.5)*vec2(1.,.64))))*step(.94,seed);
 float combustion=smoothstep(.01,.13,burn)*(1.-smoothstep(.87,.99,burn));
 float emit=exp(-abs(front-.08)*9.)*texture2D(armor,clamp(uv-vec2(0,.09),0.,1.)).a*combustion;
 float sparks=fleck*emit;
 float smoke=noise(uv*17.-vec2(0.,time*.35))*emit*.13;
 col.rgb=mix(col.rgb,vec3(.53,.48,.43),smoke);
 col.rgb=mix(col.rgb,mix(vec3(.45),vec3(1.,.58,.12),step(.971,seed)),sparks);
 col.a=max(col.a,max(sparks,smoke));
 gl_FragColor=col;
}


