window.createRig=function(canvas,onFail){
const gl=canvas.getContext('webgl',{premultipliedAlpha:true});
if(!gl)return onFail();
const vs='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x+1.,1.-a.y)*.5;gl_Position=vec4(a,0.,1.);}';
const fs=`precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 look,turn;uniform float blink;
const vec2 S=vec2(568.,510.),C=vec2(284.,252.),R=vec2(278.,247.);
vec4 tex(vec2 p){return texture2D(t,p/S);}
void main(){
 vec2 p=v*S,n=(p-C)/R;float d=max(0.,1.-dot(n,n));
 vec2 q=p-turn*R*d;           // dome depth: centre turns, rim stays welded
 vec4 col=tex(q);
 for(int i=0;i<2;i++){
  vec2 c=i==0?vec2(197.,229.):vec2(361.,213.),e=i==0?vec2(61.,63.):vec2(58.,60.);
  float m=length((q-c)/e);
  if(m<1.){
   float w=1.-smoothstep(36.,57.,length(q-c));
   col=tex(q-look*w);
   float x=(q.x-c.x)/e.x,edge=c.y-e.y+blink*e.y*(1.45+.3*(1.-x*x));
   if(blink>.01){
    vec3 skin=tex(vec2(c.x,c.y-e.y-9.)).rgb*(1.-.12*m*m);
    float lid=1.-smoothstep(edge-1.,edge+1.,q.y);
    float lash=(1.-smoothstep(1.5,3.5,abs(q.y-edge)))*smoothstep(1.,.75,abs(x));
    float soft=1.-smoothstep(.86,1.,m);
    col.rgb=mix(col.rgb,skin,lid*soft);
    col.rgb=mix(col.rgb,vec3(.03,.12,.3),lash*soft);
   }
  }
 }
 gl_FragColor=col;}`;
const pr=gl.createProgram();
[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(([k,s])=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(pr,o);});
gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return onFail();
gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(pr,n),uL=U('look'),uT=U('turn'),uB=U('blink');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let tx=0,ty=0,moved=-1e9,yaw=0,pitch=0,vy=0,vp=0,ex=0,ey=0,last=0,raf,blinkAt=-1,next=2000,ready=false;
const point=e=>{const r=canvas.getBoundingClientRect();
 tx=Math.tanh((e.clientX-r.left-r.width/2)/(innerWidth*.3));
 ty=Math.tanh((e.clientY-r.top-r.height*.45)/(innerHeight*.35));moved=performance.now();};
const tap=e=>{point(e);blinkAt=performance.now();};
const rest=()=>moved=-1e9;
addEventListener('pointermove',point);addEventListener('pointerdown',tap);addEventListener('blur',rest);document.addEventListener('mouseleave',rest);
function lidAt(t){return t<70?t/70:t<82?1:t<227?Math.pow(1-(t-82)/145,2):0;}
function frame(now){
 const dt=Math.min(.04,Math.max(.001,(now-last)/1000));last=now;
 const idle=now-moved>2600,x=idle?Math.sin(now/2300)*.22:tx,y=idle?Math.sin(now/3100)*.1:ty;
 const k=1-Math.exp(-dt*(idle?6.2:16.5));ex+=(x-ex)*k;ey+=(y-ey)*k;
 vy+=((still?0:x*.26)-yaw)*60*dt-vy*15.5*dt;yaw+=vy*dt;       // 15 degree cap
 vp+=((still?0:y*.079)-pitch)*60*dt-vp*15.5*dt;pitch+=vp*dt;  // 4.5 degree cap
 if(now>next){blinkAt=now;next=now+(Math.random()<.15?320:2800+Math.random()*3000);}
 if(ready){gl.uniform2f(uL,ex*9,ey*7);
  gl.uniform2f(uT,Math.sin(yaw)*.72,Math.sin(pitch)*.72);
  gl.uniform1f(uB,blinkAt<0?0:lidAt(now-blinkAt));
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
 raf=requestAnimationFrame(frame);}
const img=new Image();
img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);ready=true;};
img.onerror=onFail;img.src=window.HEAD_SRC;
const vis=()=>{cancelAnimationFrame(raf);if(!document.hidden){last=performance.now();raf=requestAnimationFrame(frame);}};
document.addEventListener('visibilitychange',vis);vis();
addEventListener('pagehide',e=>{if(!e.persisted)cancelAnimationFrame(raf);});
};
