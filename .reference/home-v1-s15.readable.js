window.BUST_IMG="https://cdn.prod.website-files.com/680a00c7aee7d8c715bdbde5/6af4704fde9a51be3ee09dd7_home-buste.avif";
const HEROCONF={
variant:0,place:{
sx:.72,sy:.48,s:1.08,ax:.74,ay:.52}
,placeM:{
sx:.7,sy:.3,s:2.6,ax:.62,ay:.8}
,focus:[.675,.37],focusM:[.52,.82],auto:[110,90],gapBg:6.5,gapBust:2.4,lens:{
shape:"circle",r:150,mag:1.12}
,guides:!0}
;
!function(){
const t=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,e=t=>[parseInt(t.slice(1,3),16)/255,parseInt(t.slice(3,5),16)/255,parseInt(t.slice(5,7),16)/255],o=e("#FF6A1A"),n=e("#FF3D7F"),r=e("#F3EDE7"),i=(t,e,o)=>Math.max(e,Math.min(o,t)),a=(t,e,o)=>{
const n=i((o-t)/(e-t),0,1);
return n*n*(3-2*n)}
;
function s(t,e,o){
const n=t.createShader(e);
if(t.shaderSource(n,o),t.compileShader(n),!t.getShaderParameter(n,t.COMPILE_STATUS))throw new Error(t.getShaderInfoLog(n));
return n}
function c(t,e,o){
const n=t.createProgram();
if(t.attachShader(n,s(t,t.VERTEX_SHADER,e)),t.attachShader(n,s(t,t.FRAGMENT_SHADER,o)),t.linkProgram(n),!t.getProgramParameter(n,t.LINK_STATUS))throw new Error(t.getProgramInfoLog(n));
const r={
}
,i=t.getProgramParameter(n,t.ACTIVE_UNIFORMS);
for(let e=0;
e<i;
e++){
const o=t.getActiveUniform(n,e);
r[o.name.replace(/\[0\]$/,"")]=t.getUniformLocation(n,o.name)}
return{
p:n,u:r}
}
window.BustHero=class{
constructor(t,e,o){
if(this.sec=t,this.img=e,this.o=o,this.v=o.variant,this.c=t.querySelector("canvas.home-hero_gl"),this.gl=this.c.getContext("webgl2",{
premultipliedAlpha:!0,antialias:!1,alpha:!1}
),this.ring=t.querySelector(".lens-ring"),this.cap=t.querySelector(".lens-cap"),this.meter=t.querySelector(".meter"),this.meterBar=t.querySelector(".meter i"),this.meterTxt=t.querySelector(".meter span"),this.ptr=null,this.lastMove=-1e9,this.over=!1,this.inside=!1,this.lens={
x:0,y:0,px:0,py:0,vx:0,vy:0,s:0,sv:0,blur:0}
,this.shock=[-1e4,-1e4,-100],this.btn=null,this.btnK=0,this.full=0,this.fullT=-1,this.t0=performance.now(),this.introT0=null,this.manual=!1,this.mt=0,this.polPct=0,this.done=!1,!this.gl)return void t.classList.add("is-nogl");
const n=this.gl;
this.P=c(n,"#version 300 es\nprecision highp float;
\nin vec2 a_pos;
 in float a_lum;
 in float a_seed;
 in float a_kind;
\nuniform vec2 u_res;
 uniform float u_dpr, u_time, u_intro, u_scroll, u_gb, u_gg, u_btnK;
\nuniform sampler2D u_field;
 uniform vec3 u_shock;
 uniform int u_var;
 uniform vec4 u_btn;
\nuniform vec4 u_txt[4];
 uniform int u_ntxt;
 uniform vec3 u_c1, u_c2, u_ink;
 uniform vec2 u_focus;
\nout vec4 v_col;
 flat out float v_round;
\nfloat h(float n){
 return fract(sin(n*127.1+311.7)*43758.5453);
 }
\nvoid main(){
\n  float s=a_seed, t=u_time;
 bool bust=a_kind>0.5;
\n  vec2 p=a_pos;
\n  p += vec2(sin(t*0.55+s*41.0), cos(t*0.47+s*29.0))*(bust?0.3:0.8);
\n  vec4 f=texture(u_field, clamp(p/u_res,0.0,1.0));
\n  vec2 vel=(f.rg*2.0-1.0)*42.0;
 float heat=f.b, pol=f.a;
\n  p += vel*(bust?0.22:1.0);
\n  float age=t-u_shock.z;
\n  if(age>0.0 && age<1.8){
 vec2 d=p-u_shock.xy;
 float L=length(d)+0.001;
 float R=age*720.0;
 float w=exp(-pow((L-R)/40.0,2.0))*(1.0-age/1.8);
 p+=d/L*w*(bust?7.0:24.0);
 heat=max(heat,w*0.85);
 }
\n  if(u_btnK>0.001 && !bust){
 vec2 c=clamp(p,u_btn.xy,u_btn.zw);
 vec2 d=c-p;
 float L=length(d);
 float w=exp(-L/80.0)*u_btnK;
 p+=d*w*0.8;
 heat=max(heat,w*0.9);
 }
\n  float alphaK=1.0, glow=0.0;
\n  if(u_var==0){
\n    float k=clamp(u_intro*1.7-h(s*3.1)*0.7,0.0,1.0);
 k=1.0-pow(1.0-k,3.0);
\n    vec2 from=a_pos+(vec2(h(s*5.3),h(s*7.7))-0.5)*vec2(1700.0,1200.0)*(bust?1.0:0.35);
\n    p=mix(from,p,k);
 alphaK*=k;
\n  }
 else {
\n    float L=(a_pos.x*0.35+a_pos.y)/(u_res.x*0.35+u_res.y);
 float fr=u_intro*1.12;
\n    alphaK*=smoothstep(fr,fr-0.02,L);
 glow=exp(-pow((L-fr+0.012)/0.012,2.0))*step(u_intro,0.999);
\n  }
\n  if(u_scroll>0.0){
 float r=h(s*9.1);
\n    if(u_var==0) p+=vec2(0.45,-1.0)*pow(u_scroll,1.3)*(150.0+1100.0*r)+vec2(sin(s*80.0+t),cos(s*60.0+t))*30.0*u_scroll;
\n    else p+=vec2(sin(s*50.0)*40.0,120.0+800.0*r)*pow(u_scroll,1.2);
\n    alphaK*=1.0-smoothstep(0.15,0.95,u_scroll*(0.55+r));
 }
\n  float tw=0.72+0.28*sin(t*(0.5+2.6*h(s*2.3))+s*44.0);
\n  float spark=pow(max(0.0,sin(t*0.31+s*97.0)),80.0);
\n  float dim=1.0;
\n  for(int i=0;
i<4;
i++){
 if(i>=u_ntxt) break;
 vec4 r=u_txt[i];
 vec2 q=clamp(a_pos,r.xy,r.zw);
 dim=min(dim,mix(0.3,1.0,smoothstep(0.0,36.0,length(q-a_pos))));
 }
\n  vec3 grad=mix(u_c1,u_c2,clamp(p.x/u_res.x,0.0,1.0));
\n  vec3 col;
 float a, size;
\n  if(bust){
\n    float l=a_lum;
\n    size=u_gb*(0.3+0.7*l)*(1.0+pol*0.45)*(u_var==1?1.55:1.0);
\n    a=(0.22+0.78*pow(l,0.85))*(0.84+0.16*tw)*(1.0+pol*0.5);
\n    col=mix(u_ink,grad,clamp(heat*0.6+glow,0.0,1.0));
\n    if(u_var==0){
 float sw=sin((a_pos.x*0.6-a_pos.y)*0.0042-t*0.8);
 a*=1.0+0.35*smoothstep(0.9,1.0,sw);
 }
\n  }
 else {
\n    size=u_gg*(0.24+0.12*h(s*4.4))+heat*1.4;
\n    a=(0.09+0.09*tw+0.6*spark)*dim+heat*0.8;
\n    col=mix(vec3(1.0),grad,clamp(heat*1.4+glow,0.0,1.0));
\n    if(u_var==0){
 float m=mod(t,9.0);
 float L=length(a_pos-u_focus);
 a+=0.22*exp(-pow((L-m*260.0)/28.0,2.0))*(1.0-m/9.0);
 }
\n    else {
 if(h(s*13.7)>0.996){
 p.y=mod(a_pos.y-t*16.0-s*900.0,u_res.y+60.0)-30.0;
 p.x+=sin(t*0.3+s*20.0)*14.0;
 size*=2.6;
 a=0.28*tw*dim;
 }
 }
\n  }
\n  a*=alphaK;
 a+=glow*0.9;
 size*=1.0+glow*1.6;
\n  gl_PointSize=max(1.0,size*u_dpr);
\n  gl_Position=vec4(p.x/u_res.x*2.0-1.0,1.0-p.y/u_res.y*2.0,0.0,1.0);
\n  v_col=vec4(col*a,a);
 v_round=float(u_var);
\n}
","#version 300 es\nprecision mediump float;
\nin vec4 v_col;
 flat in float v_round;
 out vec4 o;
\nvoid main(){
 vec4 c=v_col;
 if(v_round>0.5){
 float d=length(gl_PointCoord-0.5);
 c*=smoothstep(0.5,0.36,d);
 }
 if(c.a<0.002) discard;
 o=c;
 }
"),this.Lp=c(n,"#version 300 es\nin vec2 a_p;
 void main(){
 gl_Position=vec4(a_p,0.0,1.0);
 }
","#version 300 es\nprecision highp float;
\nuniform vec2 u_res, u_fm;
 uniform float u_dpr, u_time, u_mag, u_blur, u_full;
\nuniform sampler2D u_sharp;
 uniform vec4 u_lens;
 uniform vec2 u_vel, u_half;
 uniform int u_shape;
 uniform vec3 u_c1,u_c2;
\nout vec4 o;
\nfloat sdL(vec2 q){
 if(u_shape==0) return length(q)-u_lens.z*u_lens.w;
 vec2 hs=max(u_half*u_lens.w,vec2(0.5));
 vec2 a=abs(q)/hs;
 return (pow(pow(a.x,4.0)+pow(a.y,4.0),0.25)-1.0)*min(hs.x,hs.y);
 }
\nvec3 samp(vec2 px){
 return texture(u_sharp, clamp(px/u_res,0.0,1.0)).rgb;
 }
\nvoid main(){
\n  vec2 fc=vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y);
\n  vec4 base=vec4(0.0);
\n  if(u_full>0.001) base=vec4(samp(fc),1.0)*u_full*(1.0-smoothstep(u_fm.x,u_fm.y,fc.y));
\n  if(u_lens.w<0.01){
 o=base;
 return;
 }
\n  vec2 c=u_lens.xy, q=fc-c;
\n  float sp=length(u_vel);
 vec2 dir=sp>0.01?u_vel/sp:vec2(1.0,0.0);
 float st=clamp(sp/u_dpr*0.0044,0.0,0.12);
\n  float al=dot(q,dir)/(1.0+st), pe=(q.x*dir.y-q.y*dir.x)/(1.0-st*0.55);
\n  vec2 ql=dir*al+vec2(dir.y,-dir.x)*pe;
\n  float R=(u_shape==0?u_lens.z:min(u_half.x,u_half.y))*u_lens.w;
\n  float d=sdL(ql);
\n  vec4 L=vec4(0.0);
\n  if(d>0.0){
\n    float d2=sdL(ql-vec2(0.0,10.0*u_dpr*u_lens.w));
\n    float sh=0.5*exp(-max(d2,0.0)/(14.0*u_dpr))*smoothstep(0.0,2.0*u_dpr,d);
\n    L=vec4(0.0,0.0,0.0,sh*u_lens.w);
\n  }
 else {
\n    float e=clamp(1.0+d/(R*0.45),0.0,1.0);
\n    vec2 n=normalize(ql+1e-4);
\n    vec2 off=ql/u_mag-n*pow(e,3.2)*R*0.2;
\n    float ca=0.016*e*e+0.004;
\n    vec3 col;
\n    if(u_blur>0.01){
 float b=u_blur*7.0*u_dpr;
 col=(samp(c+off)*2.0+samp(c+off+vec2(b,0.0))+samp(c+off-vec2(b,0.0))+samp(c+off+vec2(0.0,b))+samp(c+off-vec2(0.0,b)))/6.0;
 }
\n    else col=vec3(samp(c+off*(1.0+ca)).r, samp(c+off).g, samp(c+off*(1.0-ca)).b);
\n    col+=vec3(0.025);
\n    col*=1.0-0.28*smoothstep(0.55,1.0,e)*smoothstep(-0.3,0.9,ql.y/R);
\n    col+=smoothstep(0.62,1.0,e)*0.16*smoothstep(0.4,-0.9,ql.y/R);
\n    vec2 s1=vec2(-0.42,-0.5)*R;
 col+=exp(-dot(ql-s1,ql-s1)/(0.035*R*R))*0.32;
\n    vec2 s2=vec2(0.5,0.52)*R;
 col+=exp(-dot(ql-s2,ql-s2)/(0.02*R*R))*0.10;
\n    float ang=atan(ql.y,ql.x);
\n    float ring=1.0-smoothstep(1.0*u_dpr,2.6*u_dpr,-d);
\n    vec3 g=mix(u_c1,u_c2,0.5+0.5*sin(ang*1.0+u_time*0.9));
\n    float wg=0.35+0.65*smoothstep(-0.2,1.0,cos(ang-0.8));
\n    col=mix(col,g,ring*wg*0.95);
\n    col=mix(col,vec3(1.0),ring*0.55*smoothstep(0.2,1.0,cos(ang+2.3)));
\n    float aa=smoothstep(0.0,-1.3*u_dpr,d)*u_lens.w;
\n    L=vec4(col*aa,aa);
\n  }
\n  o=L+base*(1.0-L.a);
\n}
"),this.vbo=n.createBuffer(),this.tri=n.createBuffer(),n.bindBuffer(n.ARRAY_BUFFER,this.tri),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),n.STATIC_DRAW),this.texF=n.createTexture(),this.texS=n.createTexture(),this.build(),this.bind()}
bind(){
const t=this.sec,e=t=>{
const e=this.c.getBoundingClientRect();
return[t.clientX-e.left,t.clientY-e.top]}
,o=t=>!!(t&&t.closest&&t.closest("a,button,nav"));
t.addEventListener("pointermove",t=>{
if("touch"===t.pointerType)return;
const[n,r]=e(t);
this.movePtr(n,r),this.over=o(t.target),this.inside=!0,this.lastMove=performance.now()}
),t.addEventListener("pointerleave",()=>{
this.inside=!1,this.ptr=null}
),t.addEventListener("pointerdown",t=>{
if("touch"===t.pointerType||o(t.target))return;
const[n,r]=e(t);
this.click(n,r)}
),t.querySelectorAll(".home-button").forEach(t=>{
t.addEventListener("pointermove",e=>{
const o=t.getBoundingClientRect(),n=e.clientX-(o.left+o.width/2),r=e.clientY-(o.top+o.height/2);
t.style.transform=`translate(${
.22*n}
px,${
.3*r}
px)`}
),t.addEventListener("pointerenter",()=>{
const e=t.getBoundingClientRect(),o=this.c.getBoundingClientRect();
this.btn=[e.left-o.left,e.top-o.top,e.right-o.left,e.bottom-o.top]}
),t.addEventListener("pointerleave",()=>{
t.style.transform="",this.btn=null}
)}
)}
movePtr(t,e){
this.ptr?(this.ptr.dx+=t-this.ptr.x,this.ptr.dy+=e-this.ptr.y,this.ptr.x=t,this.ptr.y=e):this.ptr={
x:t,y:e,dx:0,dy:0}
}
click(t,e){
const o=this.time();
this.shock=[t,e,o],this.lens.sv+=.35,1===this.v&&this.splash(t,e,150)}
time(){
return this.manual?this.mt:(performance.now()-this.t0)/1e3}
build(){
const t=this.gl,e=this.c.getBoundingClientRect(),o=Math.min(2,window.devicePixelRatio||1);
this.W=Math.max(320,e.width),this.H=Math.max(320,e.height),this.dpr=o,this.c.width=Math.round(this.W*o),this.c.height=Math.round(this.H*o);
const n=this.W<760,r=this.o,s=this.W,c=this.H,u=n?r.placeM:r.place,l=this.img.naturalWidth,f=this.img.naturalHeight,h=t=>{
const e=u.s*s*t,o=e*f/l;
return{
w:e,h:o,left:u.ax*s*t-u.sx*e,top:u.ay*c*t-u.sy*o}
}
,d=document.createElement("canvas");
d.width=Math.ceil(s),d.height=Math.ceil(c);
const p=d.getContext("2d");
p.fillStyle="#000",p.fillRect(0,0,d.width,d.height);
let m=h(1);
p.imageSmoothingQuality="high",p.drawImage(this.img,m.left,m.top,m.w,m.h);
const v=p.getImageData(0,0,d.width,d.height).data,g=d.width,y=(t,e)=>(t=i(0|t,0,g-1),e=i(0|e,0,d.height-1),v[4*(e*g+t)]/255),x=n&&r.dissolveM?r.dissolveM:r.dissolve;
this.dsv=x;
const w=(t,e)=>1===this.v?1-a(c*x[0],c*x[1],e+18*(Math.sin(.05*t)+Math.sin(.013*t+1.7))):1,b=function(){
let t=7;
return()=>(t=1664525*t+1013904223>>>0,t/4294967296)}
(),_=[],E=r.gapBg*(n?1.25:1),M=r.gapBust*(n?1.35:1);
this.gg=E,this.gb=M;
for(let t=E/2;
t<c;
t+=E)for(let e=E/2;
e<s;
e+=E){
const o=e+(1===this.v?(b()-.5)*E*.7:0),n=t+(1===this.v?(b()-.5)*E*.7:0);
y(o,n)*w(o,n)>.07||_.push(o,n,0,b(),0)}
if(0===this.v)for(let t=M/2;
t<c;
t+=M)for(let e=M/2;
e<s;
e+=M){
const o=y(e,t);
o>.07&&_.push(e,t,o,b(),1)}
else for(let t=0;
t<c;
t+=M)for(let e=0;
e<s;
e+=M){
const o=e+b()*M,n=t+b()*M,r=y(o,n)*w(o,n);
r>.05&&b()<Math.min(1,1.3*Math.pow(r,.55))&&_.push(o,n,r,b(),1)}
this.n=_.length/5,t.bindBuffer(t.ARRAY_BUFFER,this.vbo),t.bufferData(t.ARRAY_BUFFER,new Float32Array(_),t.STATIC_DRAW);
const A=document.createElement("canvas");
A.width=this.c.width,A.height=this.c.height;
const T=A.getContext("2d");
T.fillStyle="#000",T.fillRect(0,0,A.width,A.height),m=h(o),T.imageSmoothingQuality="high",T.drawImage(this.img,m.left,m.top,m.w,m.h),T.globalCompositeOperation="multiply",T.fillStyle="#F3EDE7",T.fillRect(0,0,A.width,A.height),T.globalCompositeOperation="lighten",T.fillStyle="#0B0A0D",T.fillRect(0,0,A.width,A.height),T.globalCompositeOperation="source-over",r.guides&&this.drawGuides(T,m,o),t.bindTexture(t.TEXTURE_2D,this.texS),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,A),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),this.sharpCanvas=A,this.FW=160,this.FH=Math.round(160*c/s);
const k=this.FW*this.FH;
this.fvx=new Float32Array(k),this.fvy=new Float32Array(k),this.fh=new Float32Array(k),this.fp=new Float32Array(k),this.tmp=new Float32Array(k),this.fbuf=new Uint8Array(4*k),this.bustCell=new Uint8Array(k);
let F=0;
for(let t=0;
t<this.FH;
t++)for(let e=0;
e<this.FW;
e++){
const o=(e+.5)*s/this.FW,n=(t+.5)*c/this.FH;
y(o,n)*w(o,n)>.14&&(this.bustCell[t*this.FW+e]=1,F++)}
this.nBust=Math.max(1,F),t.bindTexture(t.TEXTURE_2D,this.texF),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,this.FW,this.FH,0,t.RGBA,t.UNSIGNED_BYTE,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);
const S=n?r.focusM:r.focus;
this.focus=[S[0]*s,S[1]*c],this.lens.x||(this.lens.x=this.lens.px=this.focus[0],this.lens.y=this.lens.py=this.focus[1]),this.measureText()}
drawGuides(t,e,o){
const n=(t,o)=>[e.left+t*e.w,e.top+o*e.h],r=e.h,i=t.createLinearGradient(e.left+.5*e.w,0,e.left+e.w,0);
i.addColorStop(0,"#FF6A1A"),i.addColorStop(1,"#FF3D7F"),t.save(),t.strokeStyle=i,t.fillStyle=i,t.lineWidth=1.2*o,t.globalAlpha=.85;
const a=(e,o)=>{
t.beginPath(),t.moveTo(...e),t.lineTo(...o),t.stroke()}
;
[[.285,"œil"],[.385,"nez"],[.462,"bouche"],[.57,"menton"]].forEach(([e,r])=>{
a(n(.55,e),n(.86,e)),t.font=`italic ${
15*o}
px "Instrument Serif", serif`,t.fillText(r,...n(.865,e+.008))}
),t.setLineDash([4*o,6*o]),a(n(.618,.05),n(.618,.62)),a(n(.7,.05),n(.7,.62)),t.setLineDash([]);
const s=n(.7,.3);
t.beginPath(),t.arc(s[0],s[1],.3*r,0,2*Math.PI),t.stroke();
let c=.24*r,u=s[0],l=n(.7,.285)[1],f=Math.PI;
t.beginPath();
for(let e=0;
e<7;
e++){
const e=u+0*Math.cos(f+Math.PI/2),o=l;
t.arc(e,o,c,f,f+Math.PI/2),u+=Math.cos(f+Math.PI/2)*c*(1-1/1.618),l+=Math.sin(f+Math.PI/2)*c*(1-1/1.618),c/=1.618,f+=Math.PI/2}
t.stroke(),t.font=`italic ${
17*o}
px "Instrument Serif", serif`,t.fillText("1,618",...n(.745,.215)),t.restore()}
measureText(){
const t=this.c.getBoundingClientRect();
this.txt=[],[].forEach(e=>{
if(this.txt.length>=4)return;
const o=e.getBoundingClientRect();
o.width&&this.txt.push(o.left-t.left-10,o.top-t.top-6,o.right-t.left+10,o.bottom-t.top+6)}
)}
splash(t,e,o){
const{
FW:n,FH:r,W:i,H:a}
=this,s=i/n,c=a/r;
for(let i=0;
i<r;
i++)for(let r=0;
r<n;
r++){
const a=(r+.5)*s-t,u=(i+.5)*c-e,l=Math.hypot(a,u);
if(l<o){
const t=i*n+r;
this.fp[t]=Math.max(this.fp[t],1-l/o*.4)}
}
}
updateField(t,e){
const{
FW:o,FH:n,W:r,H:a,fvx:s,fvy:c,fh:u,fp:l}
=this,f=o*n,h=r/o,d=a/n,p=0===this.v?.915:.94;
for(let t=0;
t<f;
t++)s[t]*=p,c[t]*=p,u[t]*=.955,l[t]*=.9982;
const m=this.ptr;
if(m&&(m.dx||m.dy)&&!this.over){
const t=Math.hypot(m.dx,m.dy),e=150,r=60,i=Math.max(0,Math.floor((m.x-e)/h)),a=Math.min(o-1,Math.ceil((m.x+e)/h)),l=Math.max(0,Math.floor((m.y-e)/d)),f=Math.min(n-1,Math.ceil((m.y+e)/d));
for(let n=l;
n<=f;
n++)for(let l=i;
l<=a;
l++){
const i=(l+.5)*h-m.x,a=(n+.5)*d-m.y,f=Math.hypot(i,a)+.01;
if(f>e)continue;
const p=Math.exp(-f*f/(2*r*r)),v=n*o+l;
0===this.v?(s[v]+=(.55*m.dx+i/f*t*.45)*p,c[v]+=(.55*m.dy+a/f*t*.45)*p):(s[v]+=(.35*m.dx-a/f*t*.7)*p,c[v]+=(.35*m.dy+i/f*t*.7)*p),u[v]=Math.min(1,u[v]+p*Math.min(1,t/14)*.5)}
m.dx=0,m.dy=0}
const v=this.tmp;
for(const t of[s,c]){
for(let e=0;
e<n;
e++)for(let r=0;
r<o;
r++){
const i=e*o+r,a=r>0?t[i-1]:t[i],s=r<o-1?t[i+1]:t[i],c=e>0?t[i-o]:t[i],u=e<n-1?t[i+o]:t[i];
v[i]=.6*t[i]+.1*(a+s+c+u)}
t.set(v)}
if(1===this.v&&t&&this.lens.s>.5){
const t=this.W<760?.7:1,e=this.o.lens.w/2*this.lens.s*t,r=this.o.lens.h/2*this.lens.s*t,i=Math.max(0,Math.floor((this.lens.x-e)/h)),a=Math.min(o-1,Math.ceil((this.lens.x+e)/h)),s=Math.max(0,Math.floor((this.lens.y-r)/d)),c=Math.min(n-1,Math.ceil((this.lens.y+r)/d));
for(let t=s;
t<=c;
t++)for(let e=i;
e<=a;
e++){
const n=t*o+e;
l[n]=Math.min(1,l[n]+.12)}
}
const g=this.fbuf;
for(let t=0;
t<f;
t++)g[4*t]=255*i(s[t]/42*.5+.5,0,1),g[4*t+1]=255*i(c[t]/42*.5+.5,0,1),g[4*t+2]=255*i(u[t],0,1),g[4*t+3]=255*i(l[t],0,1);
const y=this.gl;
if(y.bindTexture(y.TEXTURE_2D,this.texF),y.texSubImage2D(y.TEXTURE_2D,0,0,0,o,n,y.RGBA,y.UNSIGNED_BYTE,g),1===this.v&&this.frameN%8==0){
let t=0;
for(let e=0;
e<f;
e++)this.bustCell[e]&&l[e]>.45&&t++;
this.polPct=Math.min(100,Math.round(t/this.nBust*100/.92)),this.meter&&(this.meterTxt.textContent=this.done?"Poli à 100 %. Au tour de votre marque ?":"Buste poli à "+this.polPct+" %",this.meterBar.style.transform=`scaleX(${
this.done?1:this.polPct/100}
)`),this.polPct>=100&&!this.done&&(this.done=!0,this.fullT=this.time())}
}
frame(e){
if(!this.gl)return;
const s=this.gl,c=this.time(),u=this.W,l=this.H,f=this.dpr,h=this.o;
this.frameN=(this.frameN||0)+1,null==this.introT0&&(this.introT0=c);
const d=null!=this.forceIntro?this.forceIntro:t?1:i((c-this.introT0)/1.9,0,1),p=performance.now()-this.lastMove>2600&&!this.manual,m=this.forceAuto||!this.inside&&!this.manual||p;
let v,g,y;
if(this.ptr&&!m)v=this.ptr.x,g=this.ptr.y,y=this.over?0:1;
else if(m){
const t=this.focus,e=h.auto;
v=t[0]+e[0]*Math.sin(.45*c),g=t[1]+e[1]*Math.sin(.71*c+.6),y=d>.6?1:0}
else v=this.lens.x,g=this.lens.y,y=0;
this.navOver&&(v=this.lens.x,g=this.lens.y,y=0),null!=this.forceShow&&(y=this.forceShow);
const x=this.lens,w=0===this.v?.24:.17;
x.px=x.x,x.py=x.y,x.x+=(v-x.x)*w,x.y+=(g-x.y)*w,x.vx=.7*x.vx+.3*(x.x-x.px),x.vy=.7*x.vy+.3*(x.y-x.py),x.sv+=.16*(y-x.s),x.sv*=.7,x.s=i(x.s+x.sv,0,1.4);
const b=Math.hypot(x.vx,x.vy);
if(x.blur=1===this.v?.86*x.blur+.14*i(.09*b,0,1):0,this.btnK+=.12*((this.btn?1:0)-this.btnK),this.updateField(y>.5,m),this.fullT>=0){
const t=c-this.fullT;
this.full=t<.5?a(0,.5,t):t<1.8?1:1-a(1.8,2.6,t),t>2.6&&(this.fullT=-1,this.full=0,this.fp.fill(0),setTimeout(()=>{
this.done=!1}
,2500))}
const _=this.sec.getBoundingClientRect(),E=null!=this.forceScroll?this.forceScroll:i(-_.top/_.height,0,1);
s.viewport(0,0,this.c.width,this.c.height),s.clearColor(11/255,10/255,13/255,1),s.clear(s.COLOR_BUFFER_BIT),s.enable(s.BLEND),s.blendFunc(s.ONE,s.ONE_MINUS_SRC_ALPHA);
const M=this.P;
s.useProgram(M.p),s.bindBuffer(s.ARRAY_BUFFER,this.vbo);
const A=(t,e,o)=>{
const n=s.getAttribLocation(M.p,t);
s.enableVertexAttribArray(n),s.vertexAttribPointer(n,e,s.FLOAT,!1,20,o)}
;
A("a_pos",2,0),A("a_lum",1,8),A("a_seed",1,12),A("a_kind",1,16);
const T=M.u;
s.uniform2f(T.u_res,u,l),s.uniform1f(T.u_dpr,f),s.uniform1f(T.u_time,t?0:c),s.uniform1f(T.u_intro,d),s.uniform1f(T.u_scroll,t?0:E),s.uniform1f(T.u_gb,this.gb),s.uniform1f(T.u_gg,this.gg),s.uniform1f(T.u_btnK,this.btnK),s.uniform4f(T.u_btn,...this.btn||[0,0,0,0]),s.uniform3f(T.u_shock,...this.shock),s.uniform1i(T.u_var,this.v),s.uniform4fv(T.u_txt,new Float32Array(16).map((t,e)=>this.txt[e]||0)),s.uniform1i(T.u_ntxt,this.txt.length/4),s.uniform3f(T.u_c1,...o),s.uniform3f(T.u_c2,...n),s.uniform3f(T.u_ink,...r),s.uniform2f(T.u_focus,...this.focus),s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,this.texF),s.uniform1i(T.u_field,0),s.drawArrays(s.POINTS,0,this.n);
const k=this.Lp;
s.useProgram(k.p),s.bindBuffer(s.ARRAY_BUFFER,this.tri);
const F=s.getAttribLocation(k.p,"a_p");
s.enableVertexAttribArray(F),s.vertexAttribPointer(F,2,s.FLOAT,!1,0,0);
const S=k.u;
s.uniform2f(S.u_res,this.c.width,this.c.height),s.uniform1f(S.u_dpr,f),s.uniform1f(S.u_time,c),s.uniform1f(S.u_mag,h.lens.mag),s.uniform2f(S.u_fm,(this.dsv?this.dsv[0]:2)*this.c.height,(this.dsv?this.dsv[1]:3)*this.c.height);
const L=u<760?.7:1;
s.uniform1f(S.u_blur,x.blur),s.uniform1f(S.u_full,this.full),s.uniform4f(S.u_lens,x.x*f,x.y*f,(h.lens.r||0)*f*L,x.s*(1-E)),s.uniform2f(S.u_vel,x.vx*f,x.vy*f),s.uniform2f(S.u_half,(h.lens.w||0)/2*f*L,(h.lens.h||0)/2*f*L),s.uniform1i(S.u_shape,"circle"===h.lens.shape?0:1),s.uniform3f(S.u_c1,...o),s.uniform3f(S.u_c2,...n),s.activeTexture(s.TEXTURE1),s.bindTexture(s.TEXTURE_2D,this.texS),s.uniform1i(S.u_sharp,1),s.drawArrays(s.TRIANGLES,0,3);
const O=x.s*(1-E);
this.ring&&(this.ring.style.transform=`translate(${
x.x}
px,${
x.y}
px) scale(${
Math.max(0,O)*L}
) rotate(${
18*c}
deg)`,this.ring.style.opacity=O>.05?1:0),this.cap&&(this.cap.style.transform=`translate(${
x.x-this.cap.offsetWidth/2}
px,${
x.y+h.lens.h/2*Math.max(0,O)*L+12}
px)`,this.cap.style.opacity=O>.3?1:0,this.cap.textContent=x.blur>.18?"mise au point…":"net."),this.sec.style.cursor=O>.4&&this.ptr&&!this.over?"none":""}
setManual(t){
this.manual=!0,this.mt=t}
}
}
(),function(){
"use strict";
function t(t){
return Array.prototype.slice.call(t||[])}
var e={
landing:function(t,e,o){
var n=t.q,r=t.svg,i=t.cursor(n("curseur")),a=n("clic-ondes");
a&&(o.set(a,{
autoAlpha:0}
),a.setAttribute("data-mk-x",""));
var s=t.ripple("#FF6A1A",n("curseur")),c=n("titre-ligne-1"),u=n("titre-ligne-2"),l=n("visuel-hero"),f=n("forme-1"),h=n("forme-2"),d=n("forme-3"),p=n("cta"),m=n("carte-conversions"),v=n("carte-a-b-test"),g=n("42"),y=n("vector-4",n("courbe")),x=n("vector-3",n("courbe")),w=n("vector-5",n("courbe")),b=n("jauge"),_=n("coche"),E=n("variante-b"),M=t.el("g",{
opacity:0}
,r.firstChild,n("curseur")),A=t.el("rect",{
fill:"rgba(255,255,255,0.05)",stroke:"#FFFFFF","stroke-width":1,rx:3}
,M),T=[0,1,2,3].map(function(){
return t.el("rect",{
width:4,height:4,fill:"#0B0A0D",stroke:"#FFFFFF","stroke-width":.8,rx:.8}
,M)}
),k={
x:0,y:0,w:0,h:0}
;
function F(){
A.setAttribute("x",k.x),A.setAttribute("y",k.y),A.setAttribute("width",Math.max(0,k.w)),A.setAttribute("height",Math.max(0,k.h)),[[k.x,k.y],[k.x+k.w,k.y],[k.x,k.y+k.h],[k.x+k.w,k.y+k.h]].forEach(function(t,e){
T[e].setAttribute("x",t[0]-2),T[e].setAttribute("y",t[1]-2)}
)}
var S=t.box(c),L=t.box(l),O=(t.box(p),t.box(u)),C=[i.tx,i.ty],R=t.draw(y);
t.intro(e,{
cursor:i.el}
);
var q=S.x-3,D=S.y-3,I=S.w+6,P=O.b-S.y+6,B=o.timeline({
repeat:-1,paused:!0,defaults:{
ease:"power3.inOut",immediateRender:!1}
}
);
i.to(B,q,D,.9,.4),i.press(B,1.3),B.set(k,{
x:q,y:D,w:0,h:0,onComplete:F}
,1.3).set(M,{
opacity:1}
,1.3).to(k,{
w:I,h:P,duration:.8,ease:"power2.inOut",onUpdate:F}
,1.35),i.to(B,q+I,D+P,.8,1.35,"power2.inOut"),i.release(B,2.15),B.fromTo(u,{
scaleX:.45,transformOrigin:"0% 50%"}
,{
scaleX:1,duration:.7,ease:"expo.out"}
,2.3).fromTo(c,{
opacity:.45}
,{
opacity:1,duration:.5,ease:"power2.out"}
,2.3).to(k,{
x:L.x-3,y:L.y-3,w:L.w+6,h:L.h+6,duration:.75,onUpdate:F}
,2.9),i.to(B,L.cx+10,L.cy+6,.75,2.9),B.to(f,{
x:-6,y:5,duration:.6,ease:"back.out(2)",transformOrigin:"50% 50%"}
,3.7).to(h,{
scale:1.18,duration:.6,ease:"back.out(2)",transformOrigin:"50% 50%"}
,3.75).to(d,{
rotation:35,duration:.7,ease:"back.out(2)",transformOrigin:"50% 50%"}
,3.8).to([f,h,d],{
x:0,y:0,scale:1,rotation:0,duration:.8,ease:"power3.inOut"}
,4.45).to(M,{
opacity:0,duration:.3,ease:"power1.out"}
,4.7).to([x,w,_],{
opacity:0,duration:.4,ease:"power1.out"}
,4.7).to(y,{
strokeDashoffset:R,duration:.45,ease:"power2.in"}
,4.7).to(b,{
scaleX:0,transformOrigin:"0% 50%",duration:.45,ease:"power2.in"}
,4.7).add(function(){
g.textContent="+0 %"}
,5.15),i.to(B,C[0],C[1],.8,4.75),i.click(B,5.6),s(B,C[0],C[1],5.62),B.to(p,{
scale:.93,duration:.12,ease:"power2.out",transformOrigin:"50% 50%"}
,5.6).to(p,{
scale:1,duration:.5,ease:"back.out(3)"}
,5.73),t.count(B,g,0,42,function(t){
return"+"+Math.round(t)+" %"}
,1.5,5.85),B.to(y,{
strokeDashoffset:0,duration:1.4,ease:"power2.out"}
,5.85).to(x,{
opacity:1,duration:1,ease:"power1.out"}
,6.2).fromTo(w,{
opacity:0,scale:0,transformOrigin:"50% 50%"}
,{
opacity:1,scale:1,duration:.5,ease:"back.out(3)"}
,7).to(b,{
scaleX:1,duration:1.4,ease:"expo.out"}
,5.9).fromTo(E,{
scale:1,transformOrigin:"50% 50%"}
,{
scale:1.12,duration:.25,yoyo:!0,repeat:1,ease:"power2.out"}
,6.4).fromTo(_,{
opacity:0,scale:0,transformOrigin:"50% 50%"}
,{
opacity:1,scale:1,duration:.55,ease:"back.out(3)"}
,6.6).fromTo(m,{
scale:1,transformOrigin:"50% 50%"}
,{
scale:1.04,duration:.3,yoyo:!0,repeat:1,ease:"power2.out"}
,5.9).to({
}
,{
duration:1.6}
),e.loop=B,t.float(e,v,3,2.6,0),t.float(e,m,4,3.2,.8),t.float(e,n("page-arriere"),2,3.8,.3)}
,launch:function(t,e,o){
var n=t.q,r=(t.svg,t.cursor(n("curseur"))),i=t.ripple("#FFFFFF",n("curseur")),a=n("tete-de-lecture"),s=(n("poignee"),t.box(n("graduation-0"))),c=t.box(n("graduation-12")),u=s.cx,l=c.cx,f=t.box(a.querySelector("rect")),h=f.cx,d=n("00-11-04"),p=t.qa('[data-n^="cle-"]').map(function(e){
return{
el:e,x:t.box(e).cx}
}
),m=n("objet-anime"),v=n("vector",n("trajectoire")),g=["fantome-1","fantome-2","fantome-3"].map(n).filter(Boolean),y=t.qa('[data-n^="barre-"]',n("produit")),x=[n("etincelle"),n("etincelle-2")].filter(Boolean),w=t.len(v),b=v.getPointAtLength(w),_=t.box(m),E=(_.cx,b.x,_.cy,b.y,{
t:0}
);
function M(t){
o.set(a,{
x:t-h}
),E.t=(t-u)/(l-u)*30,function(){
var t=Math.max(0,Math.min(1,E.t/14)),e=1-Math.pow(1-t,3),n=v.getPointAtLength(w*e);
o.set(m,{
x:n.x-b.x,y:n.y-b.y,rotation:28*(1-e),transformOrigin:"50% 50%"}
),g.forEach(function(t,n){
o.set(t,{
opacity:Math.max(0,Math.min(1,3*(e-.2-.2*n)))}
)}
),y.forEach(function(e,n){
o.set(e,{
scaleY:Math.max(.04,Math.min(1,2.2*(t-.08*n))),transformOrigin:"50% 100%"}
)}
);
var r=Math.floor(E.t),i=Math.floor(25*(E.t-r));
d&&(d.textContent="00:"+(r<10?"0":"")+r+":"+(i<10?"0":"")+i)}
()}
var A={
x:h}
,T=n("graphe"),k=n("vector-6",T),F=n("vector-7",T),S=n("vector-8",T),L=n("vector-12",T),O={
x:111,y:88}
;
function C(){
var t,e,n,r,i,a,s=[O.x-8,O.y+2];
if(k.setAttribute("d","M81 154C"+s[0]+" "+s[1]+" 135 78 203 76"),F.setAttribute("d","M81 154L"+O.x+" "+O.y+"M203 76H157"),o.set(S,{
x:O.x-111,y:O.y-88}
),L){
var c=[(a=1-(i=.38))*a*a*(t=[81,154])[0]+3*a*a*i*(e=s)[0]+3*a*i*i*(n=[135,78])[0]+i*i*i*(r=[203,76])[0],a*a*a*t[1]+3*a*a*i*e[1]+3*a*i*i*n[1]+i*i*i*r[1]];
o.set(L,{
x:c[0]-125,y:c[1]-98}
)}
}
var R=n("rendu"),q=["format-16-9","format-1-1","format-9-16"].map(n),D=["16-9","1-1","9-16"].map(n),I=n("export");
t.intro(e,{
cursor:r.el,then:function(t){
t.add(function(){
M(h)}
,0)}
}
),f.y;
var P=o.timeline({
repeat:-1,paused:!0,defaults:{
ease:"power3.inOut",immediateRender:!1}
}
);
r.press(P,.3),P.to(A,{
x:u,duration:.8,onUpdate:function(){
M(A.x)}
}
,.4),r.to(P,u+(r.tx-h),r.ty,.8,.4),r.release(P,1.2),P.to(A,{
x:l,duration:5,ease:"none",onUpdate:function(){
M(A.x)}
}
,1.35),p.forEach(function(t){
var e=1.35+5*(t.x-u)/(l-u);
P.fromTo(t.el,{
scale:1,transformOrigin:"50% 50%"}
,{
scale:1.8,duration:.16,ease:"power2.out",yoyo:!0,repeat:1}
,e-.08)}
),x.forEach(function(t,e){
P.fromTo(t,{
scale:.4,rotation:0,opacity:.4,transformOrigin:"50% 50%"}
,{
scale:1,rotation:90,opacity:1,duration:.9,ease:"back.out(2)"}
,3+.6*e)}
),r.to(P,111,88,1,1.4),r.press(P,2.45),P.to(O,{
x:95,y:64,duration:.85,ease:"power2.inOut",onUpdate:C}
,2.55),r.to(P,95,64,.85,2.55,"power2.inOut"),P.to(O,{
x:111,y:88,duration:.9,ease:"power2.inOut",onUpdate:C}
,3.6),r.to(P,111,88,.9,3.6,"power2.inOut"),r.release(P,4.5);
var B=t.box(I);
r.to(P,B.cx,B.cy+1,1.1,4.8),r.click(P,6),i(P,B.cx,B.cy+1,6.02),P.fromTo(R,{
scaleX:0,transformOrigin:"0% 50%"}
,{
scaleX:1,duration:1.5,ease:"power2.inOut"}
,6.15),q.forEach(function(t,e){
t&&(P.fromTo([t,D[e]],{
opacity:e?.5:1}
,{
opacity:1,duration:.25,ease:"power1.out"}
,6.4+.4*e).fromTo(t,{
scale:1,transformOrigin:"50% 50%"}
,{
scale:1.1,duration:.2,yoyo:!0,repeat:1,ease:"power2.out"}
,6.4+.4*e),e&&P.to([t,D[e]],{
opacity:1,duration:.6}
,9.6).set([t,D[e]],{
clearProps:"opacity"}
,10.3))}
),r.to(P,l+(r.tx-h),r.ty,1.2,8),r.press(P,9.25),P.to(A,{
x:h,duration:1,onUpdate:function(){
M(A.x)}
}
,9.35),r.to(P,r.tx,r.ty,1,9.35),r.release(P,10.4),P.to({
}
,{
duration:.8}
),e.loop=P,x.forEach(function(t,n){
e.extra.push(o.to(t,{
opacity:.5,duration:1.2+.4*n,yoyo:!0,repeat:-1,ease:"sine.inOut",paused:!0}
))}
),t.float(e,n("formats"),3,3,.4),t.float(e,n("courbe-danimation"),3,3.4,1.2)}
,branding:function(t,e,o){
var n=t.q,r=t.cursor(n("outil-plume"),[225,85]),i=n("logotype"),a=n("vector-5",i),s=n("vector-6",i),c=n("vector-7",i),u=t.qa("path",n("group-3")),l=n("vector-8"),f=n("vector-9"),h=t.qa("path",n("group-2")),d=["nuancier-nuit","nuancier-violet","nuancier-rose","nuancier-orange"].map(n),p=n("graisse-bold"),m=t.draw(a),v=t.box(s);
t.intro(e,{
cursor:r.el}
);
var g=o.timeline({
repeat:-1,paused:!0,defaults:{
ease:"power3.inOut",immediateRender:!1}
}
);
g.to(i,{
opacity:0,duration:.45,ease:"power2.in"}
,.8).to(u.concat([l,f]),{
opacity:0,duration:.35,ease:"power2.in"}
,.8).set(a,{
strokeDashoffset:m}
,1.3).set(s,{
scaleY:0,transformOrigin:"50% 0%"}
,1.3).set(c,{
scale:0,transformOrigin:"50% 50%"}
,1.3).set(i,{
opacity:1}
,1.32),r.to(g,190,133,.8,1.1);
var y={
a:90}
;
g.to(y,{
a:-270,duration:1.7,ease:"power1.inOut",onUpdate:function(){
var t=y.a*Math.PI/180;
o.set(r.el,{
x:190+23*Math.cos(t)-r.tx,y:110+23*Math.sin(t)-r.ty}
),o.set(a,{
strokeDashoffset:m*(1-(90-y.a)/360)}
)}
}
,1.95),[2,3,0,1].forEach(function(t,e){
u[t]&&g.fromTo(u[t],{
opacity:0,scale:0,transformOrigin:"50% 50%"}
,{
opacity:1,scale:1,duration:.35,ease:"back.out(3)"}
,1.95+.42*e)}
),g.to([l,f],{
opacity:1,duration:.4,ease:"power1.out"}
,2.9),r.to(g,v.cx,v.y,.5,3.75),g.to(s,{
scaleY:1,duration:.6,ease:"power2.inOut"}
,4.3),r.to(g,v.cx,v.b,.6,4.3,"power2.inOut");
var x=t.box(c);
r.to(g,x.cx,x.cy,.45,5),g.to(c,{
scale:1,duration:.7,ease:"elastic.out(1,0.45)"}
,5.45),r.to(g,r.tx,r.ty,.9,5.8);
var w=[-9,-4,4,9];
if(d.forEach(function(t,e){
t&&g.to(t,{
rotation:w[e],x:2.5*(e-1.5),duration:.8,ease:"back.out(1.6)",transformOrigin:"50% 100%"}
,6.3+.05*e).to(t,{
rotation:0,x:0,duration:.9,ease:"power3.inOut"}
,7.7)}
),p){
var b=parseFloat(p.getAttribute("x"));
g.to(p,{
x:302-b,duration:.45,ease:"power3.inOut"}
,6.6).to(p,{
x:324-b,duration:.45,ease:"power3.inOut"}
,7.3).to(p,{
x:0,duration:.45,ease:"power3.inOut"}
,8)}
g.to({
}
,{
duration:1.4}
),e.loop=g,h.forEach(function(t,n){
e.extra.push(o.to(t,{
strokeDashoffset:n?12:-12,duration:2.4,ease:"none",repeat:-1,paused:!0}
))}
),t.float(e,n("specimen-typo"),3,2.8,.2),t.float(e,n("palette"),2,3.4,.9)}
,website:function(t,e,o){
var n=t.q,r=t.cursor(n("curseur")),i=t.ripple("#FFFFFF",n("curseur")),a=["lien-1","lien-2","lien-3","lien-4"].map(n).filter(Boolean),s=(n("hero"),["titre-1","titre-2","sous-titre","cta"].map(n).filter(Boolean)),c=[n("forme"),n("forme-2")].filter(Boolean),u=["carte-1","carte-2","carte-3"].map(n).filter(Boolean),l=n("arborescence"),f=["vector-3","vector-4","vector-5","vector-6"].map(function(t){
return n(t,l)}
).filter(Boolean),h=n("vector",n("group",l)),d=n("vector-9",n("jauge")),p=n("98"),m=n("version-mobile"),v=n("cta-2"),g=t.draw(d),y=t.draw(h);
t.center(p),t.intro(e,{
cursor:r.el}
);
var x=o.timeline({
repeat:-1,paused:!0,defaults:{
ease:"power3.inOut",immediateRender:!1}
}
),w=.5;
a.slice(0,3).forEach(function(e,o){
var n=t.box(e);
r.to(x,n.cx,n.cy+2,o?.45:.85,w),w+=o?.45:.85,x.to(e,{
attr:{
"fill-opacity":.95}
,duration:.2,ease:"power1.out"}
,w-.15),o<2&&x.to(e,{
attr:{
"fill-opacity":.3}
,duration:.3,ease:"power1.out"}
,w+.25),w+=.12}
);
var b=t.box(a[2]);
r.click(x,w+.1),i(x,b.cx,b.cy+2,w+.12),w+=.3,x.to(s,{
scaleX:0,transformOrigin:"0% 50%",duration:.3,ease:"power2.in",stagger:.03}
,w).to(u,{
opacity:0,y:6,duration:.3,ease:"power2.in",stagger:.03}
,w).to(c,{
scale:.6,opacity:.4,transformOrigin:"50% 50%",duration:.3,ease:"power2.in"}
,w).to(s,{
scaleX:1,duration:.8,ease:"expo.out",stagger:.07}
,w+.4).to(c,{
scale:1,opacity:1,duration:.9,ease:"back.out(1.8)",stagger:.08}
,w+.45).to(u,{
opacity:1,y:0,duration:.7,ease:"expo.out",stagger:.08}
,w+.6).to(a[2],{
attr:{
"fill-opacity":.3}
,duration:.4}
,w+1.2),f[2]&&x.fromTo(h,{
strokeDashoffset:y}
,{
strokeDashoffset:0,duration:.8,ease:"power2.out"}
,w).to(f[2],{
fill:"#FFFFFF",fillOpacity:.9,duration:.3,ease:"power1.out"}
,w+.35).fromTo(f[2],{
scale:1,transformOrigin:"50% 50%"}
,{
scale:1.18,duration:.25,yoyo:!0,repeat:1,ease:"power2.out"}
,w+.35).to(f[2],{
fill:"#ffffff",fillOpacity:.12,duration:.6,ease:"power1.inOut"}
,w+4.6).set(f[2],{
clearProps:"fill,fillOpacity"}
,w+5.25),x.fromTo(d,{
strokeDashoffset:g}
,{
strokeDashoffset:0,duration:1.6,ease:"power2.out"}
,w+.5),t.count(x,p,0,98,function(t){
return String(Math.round(t))}
,1.6,w+.5);
var _=t.box(m);
r.to(x,_.cx+6,_.cy+22,1,w+1.6),x.to(m,{
y:-6,duration:.6,ease:"power3.out"}
,w+2.4).fromTo(v,{
scale:1,transformOrigin:"50% 50%"}
,{
scale:1.15,duration:.25,yoyo:!0,repeat:1,ease:"power2.out"}
,w+2.7).to(m,{
y:0,duration:.8,ease:"power3.inOut"}
,w+3.6),r.to(x,r.tx,r.ty,1,w+3.5),x.to({
}
,{
duration:1.2}
),e.loop=x,t.float(e,n("page-2"),2,3.2,.4),t.float(e,n("page-3"),2.5,3.8,1.1),t.float(e,n("plan-du-site"),2.5,3.4,.7),t.float(e,n("score-seo"),2.5,2.9,1.5)}
,ux:function(t,e,o){
var n=t.q,r=t.cursor(n("curseur")),i=n("kpi-deplace"),a=n("emplacement-vide"),s=t.box(a.querySelector("rect")),c=t.qa('[data-n^="barre-"]',n("graphique")),u=n("vector",n("courbe")),l=n("86"),f=n("jauge-pleine"),h=n("bouton",n("interrupteur")),d=n("interrupteur")&&n("interrupteur").querySelector("rect"),p=n("vector-3",n("case-cochee")),m=n("caret"),v=n("vector-4",n("flux")),g=n("vector-7",n("flux")),y=t.draw(p),x=s.w/66,w=6*Math.PI/180,b=r.tx-246,_=r.ty-98,E=b*Math.cos(w)+_*Math.sin(w),M=-b*Math.sin(w)+_*Math.cos(w),A=[s.x+E*x,s.y+M*x],T={
x:s.x-246,y:s.y-98,rotation:-6,scale:x}
;
t.intro(e,{
cursor:r.el}
);
var k=o.timeline({
repeat:-1,paused:!0,defaults:{
ease:"power3.inOut",immediateRender:!1}
}
);
r.press(k,.6),k.to(i,{
scale:1.04,svgOrigin:"246 98",duration:.2,ease:"power2.out"}
,.6),k.to(i,{
x:T.x,y:T.y,rotation:T.rotation,scale:T.scale,svgOrigin:"246 98",duration:1,ease:"power3.inOut"}
,.85),r.to(k,A[0],A[1],1,.85),k.to(a,{
opacity:0,duration:.3,ease:"power1.out"}
,1.6),r.release(k,1.85),k.fromTo(i,{
scale:T.scale}
,{
scale:.96*T.scale,duration:.12,yoyo:!0,repeat:1,ease:"power2.out",svgOrigin:"246 98"}
,1.85),k.fromTo(c,{
scaleY:.05,transformOrigin:"50% 100%"}
,{
scaleY:1,duration:.9,stagger:.05,ease:"expo.out"}
,2).fromTo(u,{
strokeDashoffset:60}
,{
strokeDashoffset:0,duration:1.4,ease:"power2.out"}
,2).fromTo(f,{
scaleX:0,transformOrigin:"0% 50%"}
,{
scaleX:1,duration:1.2,ease:"expo.out"}
,2.1),t.count(k,l,0,86,function(t){
return Math.round(t)+" %"}
,1.3,2.1),k.to(h,{
x:-12,duration:.45,ease:"back.out(1.6)"}
,2.5).to(d,{
opacity:.3,duration:.3}
,2.5).to(p,{
strokeDashoffset:y,duration:.3,ease:"power2.in"}
,2.6).to(h,{
x:0,duration:.45,ease:"back.out(1.6)"}
,3.5).to(d,{
opacity:1,duration:.3}
,3.5).to(p,{
strokeDashoffset:0,duration:.4,ease:"power2.out"}
,3.7);
var F=t.box(g);
r.to(k,F.cx+1,F.cy+2,1.1,3.2),r.click(k,4.35),k.fromTo(g,{
scale:1,transformOrigin:"50% 50%"}
,{
scale:1.3,duration:.2,yoyo:!0,repeat:1,ease:"power2.out"}
,4.38),r.to(k,A[0],A[1],1,5),r.press(k,6.1),k.to(a,{
opacity:1,duration:.4}
,6.3).to(i,{
x:0,y:0,rotation:0,scale:1,svgOrigin:"246 98",duration:1,ease:"power3.inOut"}
,6.2),r.to(k,r.tx,r.ty,1,6.2),r.release(k,7.25),k.to({
}
,{
duration:1.4}
),e.loop=k,m&&e.extra.push(o.to(m,{
opacity:0,duration:.5,ease:"steps(1)",repeat:-1,yoyo:!0,paused:!0}
)),v&&e.extra.push(o.to(v,{
strokeDashoffset:-8,duration:.8,ease:"none",repeat:-1,paused:!0}
)),t.float(e,n("composants"),2.5,3,.3),t.float(e,n("parcours-utilisateur"),2.5,3.4,1.1)}
,studio:function(t,e,o){
var n=t.q,r=t.cursor(n("curseur")),i=t.ripple("#FF2E7E",n("curseur")),a=n("cur",n("jaime")),s=n("1-2k"),c=n("reaction"),u=n("248"),l=n("post-citation"),f=n("post-carrousel"),h=n("post-lancement"),d=["indicateur-1","indicateur-2","indicateur-3","indicateur-4"].map(n).filter(Boolean),p=n("segment-2"),m=["valide","valide-2","valide-3","valide-4"].map(n).filter(Boolean),v=n("progression"),g=n("taux-douverture-48"),y=n("newsletter"),x=n("forme",n("image")),w=n("contenu-5"),b=n("contenu-4"),_=null,E=0,M=0;
if(m[3]&&w&&b){
var A=t.box(b),T=t.box(w);
E=T.x-A.x,M=T.y-A.y,(_=m[3].cloneNode(!0)).removeAttribute("data-n"),w.appendChild(_),o.set(_,{
x:E,y:M,opacity:0}
)}
var k=t.box(a);
t.intro(e,{
cursor:r.el}
);
var F=o.timeline({
repeat:-1,paused:!0,defaults:{
ease:"power3.inOut",immediateRender:!1}
}
);
r.to(F,k.cx+1,k.cy+1,.6,.3),r.click(F,1),i(F,k.cx,k.cy,1.02),F.fromTo(a,{
scale:1,transformOrigin:"50% 50%"}
,{
scale:1.6,duration:.18,ease:"power2.out",yoyo:!0,repeat:1}
,1.02).add(function(){
s.textContent="1,3k"}
,1.1).fromTo(s,{
y:3,opacity:.3}
,{
y:0,opacity:1,duration:.4,ease:"back.out(2)"}
,1.1).to(c,{
y:-16,opacity:0,duration:.6,ease:"power2.in"}
,1.25).add(function(){
u.textContent="+249"}
,1.85).fromTo(c,{
y:12,opacity:0,scale:.8,transformOrigin:"50% 50%"}
,{
y:0,opacity:1,scale:1,duration:.8,ease:"back.out(2)"}
,1.9),F.to(l,{
rotation:-5,x:-8,duration:.9,ease:"back.out(1.5)",transformOrigin:"50% 100%"}
,1.5).to(f,{
rotation:4,x:8,duration:.9,ease:"back.out(1.5)",transformOrigin:"50% 100%"}
,1.55).to([l,f],{
rotation:0,x:0,duration:1,ease:"power3.inOut"}
,3.2),d.forEach(function(t,e){
F.to(d,{
opacity:.45,duration:.15}
,1.6+.45*e).to(t,{
opacity:1,duration:.15}
,1.6+.45*e)}
),F.to(d,{
opacity:1,duration:.3}
,3.6).set(d,{
clearProps:"opacity"}
,3.95);
var S=w?t.box(w):null;
S&&(r.to(F,S.cx,S.cy,1.2,2.6),r.click(F,3.85),i(F,S.cx,S.cy,3.87),F.fromTo(w,{
scale:1,transformOrigin:"50% 50%"}
,{
scale:.92,duration:.12,yoyo:!0,repeat:1,ease:"power2.out"}
,3.85),_&&F.fromTo(_,{
opacity:0,scale:0,transformOrigin:"50% 50%"}
,{
opacity:1,scale:1,duration:.5,ease:"back.out(3)"}
,4),F.fromTo(v,{
scaleX:1,transformOrigin:"0% 50%"}
,{
scaleX:1.22,duration:.8,ease:"expo.out"}
,4.05)),g&&t.count(F,g,0,48,function(t){
return"Taux d’ouverture "+Math.round(t)+" %"}
,1.4,4.5),F.fromTo(x,{
x:0}
,{
x:-10,duration:1.4,ease:"power2.inOut",yoyo:!0,repeat:1}
,4.5),r.to(F,r.tx,r.ty,1.2,5.2),F.add(function(){
s.textContent="1,2k",u.textContent="+248"}
,7.9),_&&F.to(_,{
opacity:0,scale:0,duration:.35,ease:"power2.in"}
,7.6),F.to(v,{
scaleX:1,duration:.6}
,7.6).to({
}
,{
duration:.6}
),e.loop=F,p&&e.extra.push(o.fromTo(p,{
scaleX:0,transformOrigin:"0% 50%"}
,{
scaleX:1,duration:3.2,ease:"none",repeat:-1,repeatDelay:.4,paused:!0}
)),t.float(e,h,3,3.2,0,.6),t.float(e,y,2.5,3.6,.6),t.float(e,n("story"),3,3,1.2),t.float(e,n("planning-editorial"),2.5,3.8,.4)}
,oneday:function(t,e,o){
var n=t.q,r=(t.svg,t.cursor(n("curseur"))),i=n("clic-ondes");
i&&(o.set(i,{
autoAlpha:0}
),i.setAttribute("data-mk-x",""));
var a=t.ripple("#FFFFFF",n("curseur")),s=["jour-reserve-10","jour-reserve-17","jour-reserve-24"].map(n),c=["compteur-1","compteur-2","compteur-3"].map(n),u=n("3-jours-reserves"),l=["creneau-atelier","creneau-design","creneau-revue"].map(n),f=["avatar-1","avatar-2","avatar-3"].map(n),h=n("ia"),d=function(t){
return t+(t>1?" jours réservés":" jour réservé")}
,p=n("journee-type"),m=t.box(l[0]),v=t.box(l[2]),g=t.el("g",{
opacity:.9}
,p);
t.el("rect",{
x:m.x-4,y:0,width:m.w+8,height:1,fill:"#FF6A1A"}
,g),t.el("circle",{
cx:m.x-4,cy:.5,r:2,fill:"#FF6A1A"}
,g),o.set(g,{
y:m.y-3}
),t.intro(e,{
cursor:r.el}
);
var y=o.timeline({
repeat:-1,paused:!0,defaults:{
ease:"power3.inOut",immediateRender:!1}
}
);
y.to(s,{
scale:.5,opacity:0,transformOrigin:"50% 50%",duration:.35,ease:"power2.in",stagger:.06}
,.5).to(c,{
opacity:.22,duration:.3}
,.5).to(l,{
opacity:.3,duration:.3}
,.5).to(f,{
scale:0,opacity:0,transformOrigin:"50% 50%",duration:.3,ease:"power2.in",stagger:.05}
,.5).to(h,{
opacity:0,duration:.3}
,.5).add(function(){
u.textContent=d(0)}
,.8);
var x=1;
s.forEach(function(e,o){
var n=t.box(e);
r.to(y,n.cx,n.cy+1,.75,x),x+=.8,r.click(y,x),a(y,n.cx,n.cy,x+.02),y.to(e,{
scale:1,opacity:1,duration:.6,ease:"back.out(2.6)"}
,x+.05).to(c[o],{
opacity:1,duration:.3}
,x+.1).fromTo(c[o],{
scale:1,transformOrigin:"50% 50%"}
,{
scale:1.4,duration:.15,yoyo:!0,repeat:1}
,x+.1).add(function(){
u.textContent=d(o+1)}
,x+.1).to(l[o],{
opacity:1,duration:.4,ease:"power1.out"}
,x+.2).fromTo(l[o],{
x:-6}
,{
x:0,duration:.6,ease:"expo.out"}
,x+.2).to(f[o],{
scale:1,opacity:1,duration:.6,ease:"back.out(2.4)"}
,x+.3),x+=.5}
),y.to(h,{
opacity:1,duration:.5,ease:"power1.out"}
,x),r.to(y,r.tx,r.ty,.8,x),y.to({
}
,{
duration:2.6}
),e.loop=y,e.extra.push(o.to(g,{
y:v.b-2,duration:4.5,ease:"sine.inOut",yoyo:!0,repeat:-1,paused:!0}
)),t.float(e,n("equipe"),2.5,3,.5),t.float(e,p,2.5,3.6,1.2)}
}
;
window.AskIllu={
keys:Object.keys(e),mount:function(o,n,r,i){
i=i||{
}
;
var a=window.gsap;
o.innerHTML=r;
var s=o.querySelector("svg");
s.classList.add("offres-mk_svg");
var c={
card:o,svg:s,loop:null,extra:[],on:!1,ready:!1}
;
try{
e[n](function(e,o){
var n=e.getScreenCTM().inverse(),r={
svg:e,top:e.firstChild,q:function(t,o){
return(o&&o.querySelector?o:e).querySelector('[data-n="'+t+'"]')}
,qa:function(o,n){
return t((n&&n.querySelectorAll?n:e).querySelectorAll(o))}
,box:function(t){
var o=t.getBBox(),r=n.multiply(t.getScreenCTM()),i=[],a=[];
[[o.x,o.y],[o.x+o.width,o.y],[o.x,o.y+o.height],[o.x+o.width,o.y+o.height]].forEach(function(t){
var o=e.createSVGPoint();
o.x=t[0],o.y=t[1],o=o.matrixTransform(r),i.push(o.x),a.push(o.y)}
);
var s=Math.min.apply(0,i),c=Math.min.apply(0,a),u=Math.max.apply(0,i),l=Math.max.apply(0,a);
return{
x:s,y:c,w:u-s,h:l-c,cx:(s+u)/2,cy:(c+l)/2,r:u,b:l}
}
,el:function(t,o,n,r){
var i=document.createElementNS("http://www.w3.org/2000/svg",t);
for(var a in i.setAttribute("data-mk-x",""),o)i.setAttribute(a,o[a]);
return r?(n||e.firstChild).insertBefore(i,r):(n||e.firstChild).appendChild(i),i}
,cursor:function(t,e){
var n=r.box(t),i={
el:t,tx:e?e[0]:n.x,ty:e?e[1]:n.y}
;
return o.set(t,{
transformOrigin:e?(e[0]-n.x)/n.w*100+"% "+(e[1]-n.y)/n.h*100+"%":"0% 0%"}
),i.to=function(e,o,n,r,a,s){
return e.to(t,{
x:o-i.tx,y:n-i.ty,duration:r,ease:s||"power3.inOut"}
,a),i}
,i.press=function(e,o){
return e.to(t,{
scale:.84,duration:.12,ease:"power2.out"}
,o),i}
,i.release=function(e,o){
return e.to(t,{
scale:1,duration:.35,ease:"back.out(3)"}
,o),i}
,i.click=function(t,e){
return i.press(t,e),i.release(t,e+.13),i}
,i}
,ripple:function(t,o){
var n=r.el("g",{
opacity:0}
,e.firstChild,o),i=r.el("circle",{
r:2,stroke:t,"stroke-width":1.5,fill:"none","stroke-opacity":.9}
,n),a=r.el("circle",{
r:2,stroke:t,"stroke-width":1,fill:"none","stroke-opacity":.45}
,n);
return function(t,e,o,r){
t.set([i,a],{
attr:{
cx:e,cy:o,r:2}
}
,r).set(n,{
opacity:1}
,r).to(i,{
attr:{
r:9}
,duration:.5,ease:"power2.out"}
,r).to(a,{
attr:{
r:17}
,duration:.7,ease:"power2.out"}
,r+.04).to(n,{
opacity:0,duration:.45,ease:"power1.in"}
,r+.3)}
}
,center:function(t){
if(t){
var e=r.box(t);
t.setAttribute("text-anchor","middle"),t.setAttribute("x",e.cx)}
}
,len:function(t){
try{
return t.getTotalLength()}
catch(t){
return 100}
}
,draw:function(t){
var e=r.len(t)+1;
return o.set(t,{
strokeDasharray:e,strokeDashoffset:0}
),e}
,count:function(t,e,o,n,r,i,a,s){
var c={
v:o}
;
t.fromTo(c,{
v:o}
,{
v:n,duration:i,ease:s||"power2.out",onUpdate:function(){
e.textContent=r(c.v)}
}
,a)}
,intro:function(n,r){
r=r||{
}
;
var i=t(e.firstChild.children).filter(function(t){
return"defs"!==t.tagName&&!t.hasAttribute("data-mk-x")&&t!==r.cursor}
),a=r.cursor;
n.introSet=function(){
o.set(i,{
autoAlpha:0,y:18,scale:.94,transformOrigin:"50% 50%"}
),a&&o.set(a,{
autoAlpha:0}
)}
,n.intro=function(t){
t.to(i,{
autoAlpha:1,y:0,scale:1,duration:1.1,stagger:.075,ease:"expo.out"}
,0),a&&t.fromTo(a,{
autoAlpha:0,x:26,y:22}
,{
autoAlpha:1,x:0,y:0,duration:.9,ease:"power3.out"}
,.55+.05*i.length),r.then&&r.then(t)}
}
,float:function(t,e,n,r,i,a){
if(e){
var s={
y:"-="+n,duration:r,ease:"sine.inOut",yoyo:!0,repeat:-1,delay:i||0,paused:!0}
;
a&&(s.rotation="+="+a,s.transformOrigin="50% 50%"),t.extra.push(o.to(e,s))}
}
}
;
return r}
(s,a),c,a)}
catch(t){
console.warn("illu",n,t)}
return c.introSet&&c.introSet(),c.set=function(t){
c.ready&&t!==c.on&&(c.on=t,[c.loop].concat(c.extra).forEach(function(e){
e&&(t?e.play():e.pause())}
))}
,c.show=function(){
if(!c.entered){
c.entered=!0;
var t=a.timeline({
paused:!0}
);
c.intro&&c.intro(t),t.progress(1),t.kill(),c.ready=!0,c.set(!1!==c.inView)}
}
,c.enter=function(t,e){
if(!c.entered){
c.entered=!0;
var o=a.timeline({
delay:t||0,onComplete:function(){
c.ready=!0,c.set(!1!==c.inView),e&&e()}
}
);
return c.intro&&c.intro(o),o}
}
,!i.manual&&"IntersectionObserver"in window&&new IntersectionObserver(function(t){
t.forEach(function(t){
c.inView=t.isIntersecting,t.isIntersecting&&!i.noAuto&&c.enter(i.delay||0),c.set(t.isIntersecting)}
)}
,{
rootMargin:"0px 0px -12% 0px"}
).observe(o),c}
}
}
(),function(){
var t=[];
function e(){
var t=document.documentElement;
t.classList.contains("hero-wait")&&!t.classList.contains("hero-in")&&(t.classList.add("hero-in"),setTimeout(function(){
t.classList.remove("hero-wait","hero-in")}
,2700))}
requestAnimationFrame(function e(o){
for(var n=0;
n<t.length;
n++)t[n](o);
requestAnimationFrame(e)}
);
var o=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function n(){
var t=document.querySelector(".home-logos_grid");
if(t){
var e=[].slice.call(t.querySelectorAll(".home-logos_cell"));
e.length&&!o&&(document.documentElement.classList.add("home-anim"),e.forEach(function(t){
var e=t.querySelector(".home-logos_logo");
if(e){
var o=document.createElement("canvas");
o.className="home-logos_px",o.setAttribute("aria-hidden","true"),o.style.cssText="position:absolute;
left:50%;
top:50%;
transform:translate(-50%,-50%);
opacity:.55;
image-rendering:pixelated;
filter:brightness(0) invert(1);
transition:opacity .9s cubic-bezier(.2,.8,.2,1);
pointer-events:none",t.appendChild(o);
var n=function(){
o.style.width=e.offsetWidth+"px",o.style.height=e.offsetHeight+"px"}
,r=function(){
if(e.naturalWidth){
var t=Math.max(1,Math.round(26*e.naturalHeight/e.naturalWidth));
o.width=26,o.height=t;
var r=o.getContext("2d");
r.imageSmoothingEnabled=!0,r.drawImage(e,0,0,26,t),n()}
}
;
e.complete?r():e.addEventListener("load",r),addEventListener("resize",n)}
}
),new IntersectionObserver(function(t,o){
t[0].isIntersecting&&(o.disconnect(),e.forEach(function(t,e){
setTimeout(function(){
t.classList.add("is-in");
var e=t.querySelector("canvas.home-logos_px");
e&&(e.style.opacity=0)}
,180+110*e)}
))}
,{
rootMargin:"0px 0px -15% 0px"}
).observe(t))}
}
function r(){
var e=document.querySelector(".home-manifesto_component"),n=e&&e.querySelector(".home-manifesto_text");
if(n){
var r=[];
if(function t(e){
[].slice.call(e.childNodes).forEach(function(o){
if(3===o.nodeType){
if(!o.textContent.trim())return;
var n=document.createDocumentFragment();
o.textContent.split(/(\s+)/).forEach(function(t){
if(t)if(/^\s+$/.test(t))n.appendChild(document.createTextNode(t));
else{
var e=document.createElement("span");
e.className="home-word",e.textContent=t,n.appendChild(e),r.push(e)}
}
),e.replaceChild(n,o)}
else 1===o.nodeType&&"BR"!==o.tagName&&t(o)}
)}
(n),o)r.forEach(function(t){
t.classList.add("is-on")}
);
else{
var i=-1;
t.push(function(){
var t=e.getBoundingClientRect(),o=t.height-innerHeight,n=innerWidth<768||o<=0?1:Math.max(0,Math.min(1,-t.top/o*1.15+.08)),a=Math.floor(n*r.length);
if(a!==i){
i=a;
for(var s=0;
s<r.length;
s++)r[s].classList.toggle("is-on",s<a)}
}
)}
}
}
function i(){
var e=document.querySelector(".home-projects_list"),n=document.querySelector(".home-projects_lens"),r=document.querySelector(".home-projects_eye"),i=r&&r.querySelector(".home-projects_iris"),a=window.matchMedia&&matchMedia("(hover: hover) and (pointer: fine)").matches;
if(i&&a&&!o&&addEventListener("pointermove",function(t){
var e=r.getBoundingClientRect(),o=t.clientX-(e.left+e.width/2),n=t.clientY-(e.top+e.height/2),a=Math.hypot(o,n)||1,s=Math.min(14,a/30);
i.style.transform="translate("+o/a*s+"px,"+n/a*s+"px)"}
,{
passive:!0}
),e&&n&&a){
document.documentElement.classList.add("home-lens");
var s=n.querySelector(".home-projects_lens-img"),c=0,u=0,l=0,f=0,h=!1,d=function(t){
var e=t.querySelector(".home-projects_img");
return e&&(e.currentSrc||e.src)||""}
,p=[].slice.call(e.querySelectorAll(".home-projects_row"));
p.forEach(function(t){
t.addEventListener("pointerenter",function(e){
var o=d(t);
s.style.backgroundImage=o?'url("'+o+'")':"",n.classList.add("is-on"),h||(l=c=e.clientX,f=u=e.clientY),h=!0}
)}
),e.addEventListener("pointerleave",function(){
n.classList.remove("is-on"),h=!1}
),addEventListener("pointermove",function(t){
c=t.clientX,u=t.clientY}
,{
passive:!0}
),addEventListener("scroll",function(){
h&&!e.matches(":hover")&&(n.classList.remove("is-on"),h=!1)}
,{
passive:!0}
),t.push(function(){
h&&(l+=.16*(c-l),f+=.16*(u-f),n.style.left=l+"px",n.style.top=f+"px",s.style.transform="translate("+.15*-(c-l)+"px,"+.15*-(u-f)+"px) scale(1.08)")}
),new IntersectionObserver(function(t,e){
t[0].isIntersecting&&(e.disconnect(),p.forEach(function(t){
var e=d(t);
e&&((new Image).src=e)}
))}
,{
rootMargin:"400px 0px"}
).observe(e)}
}
function a(){
var e=document.querySelector(".home-offers_component");
if(e){
var n=e.querySelector(".home-offers_scroll"),r=e.querySelector(".home-offers_pin"),i=e.querySelector(".home-offers_track"),a=[].slice.call(e.querySelectorAll(".home-offers_plate"));
if(n&&r&&i&&a.length){
document.documentElement.classList.add("home-offers-js");
var s=[].slice.call(e.querySelectorAll(".home-offers_step")),c=s.map(function(t){
return t.querySelector(".home-offers_step-text")}
),u=s.map(function(t){
return t.querySelector(".home-offers_step-fill")}
),l=function(t,e,o){
return t<e?e:t>o?o:t}
,f=function(){
return Math.min(2,window.devicePixelRatio||1)}
,h=f();
[].slice.call(e.querySelectorAll(".home-offers_button.is-ghost")).forEach(function(t){
var e=t.closest(".home-offers_plate"),o=e&&e.getAttribute("data-offer");
if(o&&w.OFF[o]){
var n=t.querySelector(".home-button_text"),r=n?n.textContent:"";
t.setAttribute("role","button");
var i=function(){
var e=w.has(o);
t.classList.toggle("is-added",e),t.setAttribute("aria-pressed",e?"true":"false"),n&&(n.textContent=e?"✓ Dans le brief":r)}
;
t.addEventListener("click",function(e){
e.preventDefault(),e.stopPropagation(),w.toggle(o,t)}
),w.on(i),i()}
}
),x.push(e,a,".home-offers_plate-inner",{
k:0}
);
var d=function(t){
return 1-(1-t)*(1-t)*(1-t)}
;
M.prototype.load=function(){
var t=this;
if("idle"===t.state){
t.state="loading";
var e=t.img.getAttribute("src")||t.img.currentSrc;
fetch(e,{
mode:"cors",credentials:"omit"}
).then(function(t){
if(!t.ok)throw new Error(t.status);
return t.text()}
).then(function(e){
t.mount(e)}
).catch(function(){
t.fallback()}
)}
}
,M.prototype.fallback=function(){
this.state="done",this.vis.classList.add("is-fallback"),this.plate.classList.add("is-done")}
,M.prototype.mount=function(t){
if(t.indexOf("<svg")<0)return this.fallback();
var e=document.createElement("div");
e.className="home-offers_svg",e.setAttribute("aria-hidden","true"),e.style.cssText="position:relative;
width:100%;
opacity:0",this.vis.appendChild(e);
var o=null;
try{
o=window.AskIllu&&window.gsap?AskIllu.mount(e,this.key,t.slice(t.indexOf("<svg")),{
manual:!0}
):null}
catch(t){
o=null}
o||(e.innerHTML=t.slice(t.indexOf("<svg")));
var n=e.querySelector("svg");
if(!n)return e.remove(),this.fallback();
n.setAttribute("preserveAspectRatio","xMidYMid meet"),n.style.cssText="display:block;
width:100%;
height:auto;
overflow:visible",o&&(o.inView=!1,o.show()),this.st=o,this.host=e,this.svg=n,this.vis.classList.add("is-live"),this.state="ready"}
,M.prototype.reveal=function(){
var t=this;
if("ready"===t.state){
t.state="assembling";
var e=++t.run;
if(t.bw0=t.bench.offsetWidth,t.bh0=t.bench.offsetHeight,o)return t.finish(!0);
var n=f(),r=t.bench.getBoundingClientRect(),i=t.svg.getBoundingClientRect();
if(r.width<4||r.height<4||i.width<4)return t.finish(!0);
var a=Math.floor(r.left*n),s=Math.floor(r.top*n),c=r.left*n-a,u=r.top*n-s,l=Math.ceil(r.width*n+c),h=Math.ceil(r.height*n+u),p=Math.round(1.1*i.width*n),m=Math.round(1.24*i.height*n),v=Math.round((i.left-.05*i.width)*n)-a,g=Math.round((i.top-.12*i.height)*n)-s,y=Math.max(3,Math.round(2.8*n)),x=Math.max(2,Math.round(1.5*n)),w=y-x>>1,b=Math.min(2.2,y*y/(x*x));
(function(t,e,o,n,r){
var i=t.cloneNode(!0),a=(t.getAttribute("viewBox")||"0 0 100 100").split(/[\s,]+/).map(Number);
i.removeAttribute("style"),i.removeAttribute("class"),i.setAttribute("xmlns","http://www.w3.org/2000/svg"),i.setAttribute("viewBox",a[0]-a[2]*n+" "+(a[1]-a[3]*r)+" "+1.1*a[2]+" "+1.24*a[3]),i.setAttribute("width",e),i.setAttribute("height",o),i.setAttribute("preserveAspectRatio","none");
var s=(new XMLSerializer).serializeToString(i);
return new Promise(function(t){
var n=new Image;
n.onload=function(){
try{
var r=document.createElement("canvas");
r.width=e,r.height=o;
var i=r.getContext("2d",{
willReadFrequently:!0}
);
i.drawImage(n,0,0,e,o),t(i.getImageData(0,0,e,o))}
catch(e){
t(null)}
}
,n.onerror=function(){
t(null)}
,n.src="data:image/svg+xml;
charset=utf-8,"+encodeURIComponent(s)}
)}
)(t.svg,p,m,.05,.12).then(function(o){
if(e===t.run&&"assembling"===t.state){
if(!o)return t.finish(!0);
for(var r=o.data,i=o.width,a=o.height,s=y*y*255*.045,f=Math.max(0,Math.floor(v/y)),p=Math.max(0,Math.floor(g/y)),m=Math.min(Math.floor((l-x)/y),Math.ceil((v+i)/y)),_=Math.min(Math.floor((h-x)/y),Math.ceil((g+a)/y)),E=[],M=p;
M<=_;
M++)for(var A=f;
A<=m;
A++){
for(var T=A*y-v,k=M*y-g,F=0,S=0,L=0,O=0,C=0;
C<y;
C++){
var R=k+C;
if(!(R<0||R>=a))for(var q=R*i,D=0;
D<y;
D++){
var I=T+D;
if(!(I<0||I>=i)){
var P=q+I<<2,B=r[P+3];
B&&(F+=B,S+=r[P]*B,L+=r[P+1]*B,O+=r[P+2]*B)}
}
}
if(!(F<s)){
var U=Math.min(1,F/(y*y*255)*b);
E.push(A*y+w,M*y+w,S/F|0,L/F|0,O/F|0,U)}
}
var N=E.length/6;
if(!N)return t.finish(!0);
for(var X=new Float32Array(N),H=new Float32Array(N),W=new Float32Array(N),j=new Float32Array(N),Y=new Float32Array(N),z=new Float32Array(N),G=new Float32Array(N),K=new Uint32Array(N),$=0;
$<N;
$++){
var V=6*$;
W[$]=E[V],j[$]=E[V+1],K[$]=E[V+4]<<16|E[V+3]<<8|E[V+2],G[$]=E[V+5],X[$]=Math.random()*(l-x),H[$]=Math.random()*(h-x),Y[$]=E[V]/l*.5+.15*Math.random(),z[$]=6.283*Math.random()}
var J=t.cv;
J||((J=t.cv=document.createElement("canvas")).className="home-offers_dust",J.setAttribute("aria-hidden","true")),J.style.cssText="position:absolute;
z-index:2;
pointer-events:none;
opacity:1;
left:"+-c/n+"px;
top:"+-u/n+"px;
width:"+l/n+"px;
height:"+h/n+"px",J.width=l,J.height=h,J.parentNode||t.bench.appendChild(J);
var Z=J.getContext("2d"),Q=Z.createImageData(l,h),tt=new Uint32Array(Q.data.buffer),et=1.6*n,ot=performance.now(),nt=function(t){
tt.fill(0);
for(var e=Math.min(1,t/.25),o=0;
o<N;
o++){
var n=(t-Y[o])/.85,r=d(n=n<0?0:n>1?1:n),i=(1-r)*et,a=X[o]+(W[o]-X[o])*r+Math.sin(2.1*t+z[o])*i+.5|0,s=H[o]+(j[o]-H[o])*r+Math.cos(1.7*t+z[o])*i+.5|0;
if(!(a<0||s<0||a>l-x||s>h-x)){
var c=G[o]*(.22+.78*n)*e;
if(!(c<.012))for(var u=255*c<<24|K[o],f=0;
f<x;
f++)for(var p=(s+f)*l+a,m=0;
m<x;
m++)tt[p++]=u}
}
Z.putImageData(Q,0,0)}
;
t.cancel=function(){
t.cancel=null,e=-1}
;
var rt=function(o){
if(e===t.run){
var n=(o-ot)/1e3,r=window.__offFreeze;
if("number"==typeof r)return nt(r),void requestAnimationFrame(rt);
if(n>=1.5)return nt(2.5),t.finish(!1);
nt(n),requestAnimationFrame(rt)}
}
;
requestAnimationFrame(rt)}
}
)}
}
,M.prototype.finish=function(t){
var e=this;
if(e.state="done",e.run++,e.host.style.transition=t?"":"opacity 0.5s ease",e.host.style.opacity=1,e.cv)if(t)e.cv.remove(),e.cv=null;
else{
var n=e.cv;
n.style.transition="opacity 0.5s ease",n.style.opacity=0,setTimeout(function(){
n.parentNode&&n.remove(),e.cv===n&&(e.cv=null)}
,580)}
e.plate.classList.add("is-done"),e.live=!o,e.liveAt=performance.now()+(t?0:500)}
,M.prototype.check=function(){
"assembling"===this.state&&(Math.abs(this.bench.offsetWidth-this.bw0)>.5||Math.abs(this.bench.offsetHeight-this.bh0)>.5)&&this.finish(!0)}
,M.prototype.tick=function(t,e){
if("off"!==this.state&&"idle"!==this.state&&"loading"!==this.state){
var o=this.bench.getBoundingClientRect();
if("ready"===this.state){
var n=(Math.min(o.right,t)-Math.max(o.left,0))/o.width,r=(Math.min(o.bottom,e)-Math.max(o.top,0))/o.height;
n>.6&&r>.5&&this.reveal()}
else if("done"===this.state&&this.st&&this.live&&performance.now()>=this.liveAt){
var i=o.right>0&&o.left<t&&o.bottom>0&&o.top<e;
this.st.inView=i,this.st.set(i)}
}
}
;
var p,m=a.map(function(t){
return new M(t)}
),v="",g=0,y=1,b=null;
s.forEach(function(t,e){
t.addEventListener("click",function(t){
t.preventDefault(),t.stopPropagation();
var o="pin"===v?n.getBoundingClientRect().top+window.scrollY+g*e/Math.max(1,a.length-1)+1:a[e]?a[e].getBoundingClientRect().top+window.scrollY-80:0;
window.lenis&&"function"==typeof window.lenis.scrollTo?window.lenis.scrollTo(o,{
duration:1.1}
):window.scrollTo({
top:o,behavior:"smooth"}
)}
)}
),A(),addEventListener("resize",function(){
A(),m.forEach(function(t){
t.check()}
),clearTimeout(p),p=setTimeout(function(){
A(),m.forEach(function(t){
t.check()}
)}
,160)}
),addEventListener("load",A);
var _=!1,E=!1;
new IntersectionObserver(function(t){
t[0].isIntersecting&&!_&&(_=!0,m.forEach(function(t){
t.load()}
))}
,{
rootMargin:"1500px 0px"}
).observe(e),new IntersectionObserver(function(t){
(E=t[0].isIntersecting)||m.forEach(function(t){
t.st&&"done"===t.state&&(t.st.inView=!1,t.st.set(!1))}
)}
,{
rootMargin:"100px 0px"}
).observe(n),t.push(function(){
E&&function(){
var t=innerWidth,e=innerHeight;
if("pin"===v){
var o=n.getBoundingClientRect(),r=g>0?l(-o.top/g,0,1):0,f=Math.round(r*g*h)/h;
f!==b&&(i.style.transform="translate3d("+-f+"px,0,0)"+(y<1?" scale("+y+")":""),b=f);
for(var d=r*(a.length-1),p=Math.round(d),x=0;
x<a.length;
x++){
var w=l(1+1.25*(x-d),0,1);
w>.995?w=1:w<.005&&(w=0),a[x]._o!==w&&(a[x].style.opacity=1===w?"":w.toFixed(3),a[x]._o=w)}
for(var _=0;
_<s.length;
_++){
var E=l(d-_+1,0,1);
u[_]&&u[_]._s!==E&&(u[_].style.transform="scaleX("+E+")",u[_]._s=E),c[_]&&c[_].classList.toggle("is-active",_===p)}
}
for(var M=0;
M<m.length;
M++)m[M].tick(t,e)}
()}
)}
}
function M(t){
this.plate=t,this.key=t.getAttribute("data-offer")||"",this.bench=t.querySelector(".home-offers_bench"),this.vis=t.querySelector(".home-offers_visual"),this.img=this.vis&&this.vis.querySelector(".home-offers_visual-img"),this.state=this.bench&&this.vis&&this.img?"idle":"off",this.run=0}
function A(){
if(h=f(),innerWidth<992)return v="stack",g=0,y=1,b=null,n.style.height="",i.style.transform="",i.style.transformOrigin="",void a.forEach(function(t){
t.style.opacity="",t._o=1}
);
v="pin";
var t=r.offsetHeight,e=a[0].offsetWidth,o=a[0].offsetHeight,s=parseFloat(getComputedStyle(i).columnGap)||0,c=i.offsetHeight-16;
y=o>c?Math.max(.5,c/o):1,i.style.transformOrigin=y<1?"0 50%":"",g=(e+s)*(a.length-1)*y,n.style.height=Math.round(t+g)+"px",b=null}
}
var s,c,u,l,f,h,d,p,m,v,g,y,x=(m=window.matchMedia&&matchMedia("(hover: hover) and (pointer: fine)").matches,v=function(t,e,o){
return t<e?e:t>o?o:t}
,g=[],y=function(t,e,o){
t&&g.push({
el:t,k:e,fn:o}
)}
,t.push(function(){
if(g.length){
var t=innerHeight,e=[];
g=g.filter(function(o){
return!(o.el.getBoundingClientRect().top<t*o.k&&(e.push(o),1))}
),e.forEach(function(t,e){
t.fn(e)}
)}
}
),{
FINE:m,clamp:v,watch:y,reveal:function(t){
t=t.filter(Boolean),o?t.forEach(function(t){
t.classList.add("is-in")}
):(document.documentElement.classList.add("home-rv-js"),t.forEach(function(t){
t.classList.add("home-rv"),y(t,.92,function(e){
t.style.transitionDelay=.09*e+"s",t.classList.add("is-in"),setTimeout(function(){
t.style.transitionDelay=""}
,1400)}
)}
))}
,push:function(e,n,r,i){
if(m&&!o&&e&&n.length){
var a=i&&null!=i.k?i.k:1,s=5.5*a,c=n.map(function(t){
t.classList.add("home-push");
var e=t.querySelector(r),o=document.createElement("div");
o.className="home-push_glow",o.setAttribute("aria-hidden","true"),e&&e.insertBefore(o,e.firstChild);
var n=document.createElement("div");
return n.className="home-push_edge",n.setAttribute("aria-hidden","true"),t.appendChild(n),{
c:t,p:[0,0,0,0,1],v:[0,0,0,0,0],hot:!1,idle:!0}
}
),u=function(t){
var e=t.c;
if(!a){
var o=e.getBoundingClientRect();
return o.width?{
l:o.left,t:o.top,w:o.width,h:o.height,sx:e.offsetWidth/o.width}
:null}
var n=e.offsetParent;
if(!n)return null;
var r=n.getBoundingClientRect();
return{
l:r.left+n.clientLeft+e.offsetLeft,t:r.top+n.clientTop+e.offsetTop,w:e.offsetWidth,h:e.offsetHeight,sx:1}
}
,l=0,f=0,h=!1,d=null,p=null,g=!1;
addEventListener("pointermove",function(t){
if("touch"!==t.pointerType){
if(l=t.clientX,f=t.clientY,h=!0,null!==d&&g&&a){
var e=v(l-d,-60,60),o=v(f-p,-60,60);
c.forEach(function(t){
var n,r,i;
n=u(t),r=l,i=f,n&&r>=n.l&&r<=n.l+n.w&&i>=n.t&&i<=n.t+n.h&&(t.v[0]+=e*s,t.v[1]+=o*s,t.idle=!1)}
)}
d=l,p=f}
}
,{
passive:!0}
),document.documentElement.addEventListener("mouseleave",function(){
h=!1,d=p=null}
),addEventListener("blur",function(){
h=!1,d=p=null}
),new IntersectionObserver(function(t){
g=t[0].isIntersecting}
,{
rootMargin:"200px 0px"}
).observe(e);
var y=performance.now();
t.push(function(t){
var e=Math.min(.033,Math.max(.001,(t-y)/1e3));
if(y=t,g||!c.every(function(t){
return t.idle}
)){
var o=c.map(u);
c.forEach(function(t,n){
var r=o[n];
if(r){
var i=[0,0,0,0,1],s=!1;
if(h&&g){
var c=(l-r.l)/r.w*2-1,u=(f-r.t)/r.h*2-1;
if(c>=-1&&c<=1&&u>=-1&&u<=1){
s=!0;
var d=57.2958*Math.asin(Math.min(1,12/(r.w/2))),p=57.2958*Math.asin(Math.min(1,9/(r.h/2)));
i=[2.5*-c*a,2.5*-u*a,-u*p*a,c*d*a,1-.015*a],t.c.style.setProperty("--mx",((l-r.l)*r.sx).toFixed(1)+"px"),t.c.style.setProperty("--my",((f-r.t)*r.sx).toFixed(1)+"px")}
else{
var m=v(l,r.l,r.l+r.w),y=v(f,r.t,r.t+r.h),x=m-l,w=y-f,b=Math.hypot(x,w);
if(b<150&&b>0){
var _=6*Math.pow(1-b/150,2)*a/b;
i[0]=x*_,i[1]=w*_}
}
}
if(s!==t.hot&&(t.hot=s,t.c.classList.toggle("is-hot",s)),a){
for(var E=0,M=0;
M<5;
M++){
var A=170*(i[M]-t.p[M])-17*t.v[M];
t.v[M]+=A*e,t.p[M]+=t.v[M]*e,E+=Math.abs(i[M]-t.p[M])*(4===M?400:1)+Math.abs(t.v[M])*(4===M?40:.1)}
t.p[0]=v(t.p[0],-12,12),t.p[1]=v(t.p[1],-12,12),E<.02&&0===i[0]&&0===i[1]&&0===i[2]&&0===i[3]&&1===i[4]?t.idle||(t.idle=!0,t.p=[0,0,0,0,1],t.v=[0,0,0,0,0],t.c.style.transform=""):(t.idle=!1,t.c.style.transform="perspective(1100px) translate3d("+t.p[0].toFixed(2)+"px,"+t.p[1].toFixed(2)+"px,0) rotateX("+t.p[2].toFixed(3)+"deg) rotateY("+t.p[3].toFixed(3)+"deg) scale("+t.p[4].toFixed(4)+")")}
else t.idle=!s}
}
)}
}
)}
}
}
),w=(s="offres-brief",c=[],u=[],l={
landing:["Landing page",1900,""],launch:["Motion design",3200,""],branding:["Branding",2200,""],website:["Website",3800,""],ux:["UX Product",6300,""],studio:["Studio design",1900,"mois"],oneday:["1-day",690,"jour"]}
,f=function(){
var t;
try{
t=JSON.parse(localStorage.getItem(s)||"null")}
catch(e){
t=null}
return Array.isArray(t)||(t=u),t.filter(function(e,o){
return l[e]&&t.indexOf(e)===o}
)}
,h=function(t){
var e=f();
c.forEach(function(o){
o(e,t)}
)}
,d=function(t){
return String(Math.round(t)).replace(/\B(?=(\d{
3}
)+(?!\d))/g," ")}
,p=function(t){
var e={
"":0,mois:0,jour:0}
;
return t.forEach(function(t){
e[l[t][2]]+=l[t][1]}
),e}
,addEventListener("storage",function(t){
t.key===s&&h(null)}
),{
OFF:l,get:f,fmt:d,totals:p,summary:function(){
var t=f();
if(!t.length)return"";
var e=p(t),o=[];
return e[""]&&o.push(d(e[""])+" € HT"),e.mois&&o.push(d(e.mois)+" € HT / mois"),e.jour&&o.push(d(e.jour)+" € HT / jour"),"Mon brief : "+t.map(function(t){
return l[t][0]}
).join(", ")+" (estimation de départ : "+o.join(" + ")+")"}
,has:function(t){
return f().indexOf(t)>-1}
,toggle:function(t,e){
var o=f(),n=o.indexOf(t);
n>-1?o.splice(n,1):o.push(t),function(t){
u=t.slice();
try{
localStorage.setItem(s,JSON.stringify(t))}
catch(t){
}
}
(o),h(n>-1?null:{
key:t,from:e}
)}
,on:function(t){
c.push(t)}
}
);
function b(){
var t=document.querySelector("[data-home-brief]");
if(t){
var e=t.querySelector("[data-brief-chips]"),n=t.querySelector("[data-brief-empty]"),r=t.querySelector("[data-brief-total]"),i=document.documentElement,a=window.gsap&&!o?window.gsap:null,s=[document.querySelector(".home-offers_component"),document.querySelector(".home-contact_offers")].filter(Boolean),c=s.map(function(){
return!1}
),u=null,l=0,f=null;
i.classList.add("home-brief-js");
var h=function(){
var e=w.get().length>0&&c.some(Boolean);
e!==u&&(u=e,i.classList.toggle("home-brief-on",e),t.setAttribute("aria-hidden",e?"false":"true"))}
;
s.forEach(function(t,e){
new IntersectionObserver(function(t){
c[e]=t[0].isIntersecting,h()}
,{
rootMargin:"-30% 0px -25% 0px"}
).observe(t)}
);
var d=function(o,i){
if(e&&([].slice.call(e.querySelectorAll(".offres-mk_chip")).forEach(function(t){
t.remove()}
),n&&(n.style.display=o.length?"none":""),o.forEach(function(t){
var o=document.createElement("div");
o.className="offres-mk_chip";
var n=document.createElement("span");
n.textContent=w.OFF[t][0];
var r=document.createElement("span");
r.className="offres-mk_chip-x",r.textContent="×",r.setAttribute("role","button"),r.setAttribute("tabindex","0"),r.setAttribute("aria-label","Retirer "+w.OFF[t][0]+" du brief"),r.addEventListener("click",function(){
w.toggle(t)}
),r.addEventListener("keydown",function(e){
"Enter"!==e.key&&" "!==e.key||(e.preventDefault(),w.toggle(t))}
),o.appendChild(n),o.appendChild(r),e.appendChild(o),a&&i&&i.key===t&&a.from(o,{
autoAlpha:0,scale:.7,x:-10,duration:.6,ease:"back.out(2)",delay:.5}
)}
)),r){
var s=w.totals(o),c=s[""]?"":s.mois?"mois":s.jour?"jour":"",u=function(t){
return t?" / "+t:""}
,d=["mois","jour"].filter(function(t){
return t!==c&&s[t]}
).map(function(t){
return'<span class="offres-mk_total-sub">+ '+w.fmt(s[t])+" €"+u(t)+"</span>"}
).join(""),p=s[c],m={
v:l}
,v=function(){
r.innerHTML=w.fmt(m.v)+" € HT"+u(c)+d}
;
f&&f.kill(),a&&p!==l?(f=a.to(m,{
v:p,duration:.9,ease:"power3.out",onUpdate:v}
),a.fromTo(r,{
scale:1}
,{
scale:1.06,duration:.18,yoyo:!0,repeat:1,ease:"power2.out",transformOrigin:"100% 50%"}
)):(m.v=p,v()),l=p}
h(),i&&i.from&&function(o){
if(a&&o&&e){
var n=o.getBoundingClientRect(),r=e.getBoundingClientRect(),i=0;
try{
i=new DOMMatrix(getComputedStyle(t).transform).m42}
catch(t){
}
var s=document.createElement("div");
s.style.cssText="position:fixed;
left:0;
top:0;
width:12px;
height:12px;
margin:-6px 0 0 -6px;
border-radius:50%;
z-index:120;
pointer-events:none;
background:linear-gradient(90deg,#ff6a1a,#ff2e7e);
box-shadow:0 0 18px 4px rgba(255,106,26,.65)",document.body.appendChild(s);
var c=r.left+Math.min(r.width,40+120*w.get().length),u=r.top-i+r.height/2;
a.set(s,{
x:n.left+n.width/2,y:n.top+n.height/2,scale:.4}
),a.timeline({
onComplete:function(){
s.remove()}
}
).to(s,{
x:c,duration:.75,ease:"power2.inOut"}
,0).to(s,{
y:u,duration:.75,ease:"back.in(1.4)"}
,0).to(s,{
scale:1.2,duration:.3,ease:"power2.out"}
,0).to(s,{
scale:0,autoAlpha:0,duration:.25,ease:"power2.in"}
,.6)}
}
(i.from)}
;
w.on(d),d(w.get(),null)}
}
function _(){
var t=document.querySelector(".home-method_component");
if(t){
var e=[].slice.call(t.querySelectorAll(".home-method_card"));
if(e.length){
var n=x.clamp,r=x.watch;
x.reveal([t.querySelector(".home-method_title"),t.querySelector(".home-method_lead")].concat(e));
var i=function(t,e){
return t.querySelector('[data-n="'+e+'"]')}
,a={
ecoute:function(t,e){
var o=e.timeline({
repeat:-1,paused:!0}
),n=[].slice.call(t.querySelectorAll('[data-n^="onde-"]'));
e.set(n,{
transformOrigin:"50% 50%"}
);
var r=e.timeline({
repeat:-1,paused:!0}
);
n.forEach(function(t,e){
r.to(t,{
scaleY:function(){
return.25+1.3*Math.random()}
,duration:.28,yoyo:!0,repeat:1,ease:"sine.inOut"}
,e%6*.05)}
);
var a=[1,2,3,4].map(function(e){
return i(t,"point-"+e)}
),s=[1,2,3,4].map(function(e){
return i(t,"coche-"+e)}
);
e.set(s,{
transformOrigin:"50% 50%"}
),o.set(s,{
scale:0,opacity:0}
).set(a,{
opacity:.25}
),a.forEach(function(t,e){
o.to(t,{
opacity:1,duration:.35}
,.4+.8*e).to(s[e],{
scale:1,opacity:1,duration:.45,ease:"back.out(3)"}
,.75+.8*e)}
),o.to(i(t,"vous"),{
opacity:.55,duration:.4,yoyo:!0,repeat:5,ease:"sine.inOut"}
,.2).to({
}
,{
duration:1.6}
);
var c=i(t,"minuteur"),u=768;
return c&&setInterval(function(){
o.isActive()&&(u++,c.textContent=String(Math.floor(u/60)).padStart(2,"0")+":"+String(u%60).padStart(2,"0"))}
,1e3),[o,r]}
,creation:function(t,e){
var o=e.timeline({
repeat:-1,paused:!0,repeatDelay:.6}
),n=i(t,"trace"),r=n.getTotalLength(),a=i(t,"curseur-humain"),s=i(t,"selection"),c=[1,2,3].map(function(e){
return i(t,"format-"+e)}
),u=i(t,"ia"),l=i(t,"valide");
e.set(n,{
strokeDasharray:r,strokeDashoffset:r}
);
var f=[0,.25,.5,.75,1].map(function(t){
return n.getPointAtLength(r*t)}
);
return o.set(c,{
opacity:0,x:-70,scale:.6,transformOrigin:"0% 50%"}
).set([u,l],{
opacity:0,y:6}
).set(s,{
opacity:0}
).set(a,{
x:f[0].x-176,y:f[0].y-128}
),o.to(n,{
strokeDashoffset:0,duration:1.6,ease:"none"}
,.3),f.forEach(function(t,e){
e&&o.to(a,{
x:t.x-176,y:t.y-128,duration:.4,ease:"none"}
,.3+.4*(e-1))}
),o.to(s,{
opacity:1,duration:.3}
,1.95).to(u,{
opacity:1,y:0,duration:.4}
,2.2).to(c,{
opacity:1,x:0,scale:1,duration:.7,stagger:.18,ease:"back.out(1.6)"}
,2.4).to(a,{
x:90,y:74,duration:.8,ease:"power3.inOut"}
,3.1).to(l,{
opacity:1,y:0,duration:.45,ease:"back.out(2.5)"}
,3.9).to({
}
,{
duration:1.4}
).to([c,u,l,s],{
opacity:0,duration:.35}
,5.6).to(n,{
strokeDashoffset:r,duration:.35}
,5.6),[o]}
,profit:function(t,e){
var o=e.timeline({
repeat:-1,paused:!0,repeatDelay:.8}
),n=i(t,"en-ligne"),r=i(t,"courbe"),a=r.getTotalLength(),s=i(t,"aire"),c=i(t,"point"),u=i(t,"nombre"),l=i(t,"curseur"),f=i(t,"retours"),h={
k:0}
;
return o.set(n,{
opacity:0,y:-14}
).set(r,{
strokeDasharray:a,strokeDashoffset:a}
).set([s,c],{
opacity:0}
).set(l,{
x:300,y:196}
).to(n,{
opacity:1,y:0,duration:.6,ease:"back.out(2)"}
,.3).to(r,{
strokeDashoffset:0,duration:1.6,ease:"power2.out"}
,.8).to(s,{
opacity:1,duration:1}
,1.2).to(c,{
opacity:1,duration:.3}
,2.2).fromTo(h,{
k:0}
,{
k:2480,duration:1.6,ease:"power2.out",onUpdate:function(){
u.textContent=String(Math.round(h.k)).replace(/\B(?=(\d{
3}
)+(?!\d))/g," ")}
}
,.8).to(l,{
x:150,y:206,duration:.9,ease:"power3.inOut"}
,2.6).to(f,{
scale:.96,transformOrigin:"50% 50%",duration:.12,yoyo:!0,repeat:1}
,3.5).to(l,{
x:300,y:196,duration:.9,ease:"power3.inOut"}
,4).to({
}
,{
duration:1}
).to(n,{
opacity:0,y:-10,duration:.3}
,5.2),[o]}
}
;
e.forEach(function(t){
var e=t.getAttribute("data-step"),n=t.querySelector(".home-method_art"),r=n&&n.querySelector("img");
if(e&&a[e]&&n&&r){
var i={
tls:null,vis:!1,asked:!1}
,s=function(){
i.tls&&i.tls.forEach(function(t){
i.vis?t.play():t.pause()}
)}
;
new IntersectionObserver(function(t){
var c;
t[0].isIntersecting&&!i.asked&&(i.asked=!0,(c=r.currentSrc||r.src)&&fetch(c,{
mode:"cors"}
).then(function(t){
return t.ok?t.text():Promise.reject(t.status)}
).then(function(t){
var c=(new DOMParser).parseFromString(t,"image/svg+xml").documentElement;
if(c&&"svg"===c.nodeName.toLowerCase()){
var u=document.importNode(c,!0);
if(u.removeAttribute("width"),u.removeAttribute("height"),u.setAttribute("class","home-method_svg"),u.setAttribute("aria-hidden","true"),u.setAttribute("focusable","false"),u.style.cssText="display:block;
width:100%;
height:auto",n.appendChild(u),r.style.display="none",!o&&window.gsap)try{
i.tls=a[e](u,window.gsap)}
catch(t){
i.tls=null}
s()}
}
).catch(function(){
}
))}
,{
rootMargin:"400px 0px"}
).observe(t),new IntersectionObserver(function(t){
i.vis=t[0].isIntersecting,s()}
).observe(t)}
}
);
var s=[].slice.call(t.querySelectorAll(".home-method_ring")).map(function(t){
var e=t.querySelector(".home-method_ring-value");
return{
sc:t.querySelector(".home-method_ring-score"),val:e,v:parseInt(e?e.textContent:"",10)||0}
}
).filter(function(t){
return t.sc&&t.val}
),c=t.querySelector(".home-method_big"),u=c&&parseInt(c.textContent,10)||0,l=c?c.textContent.replace(/^\d+/,""):"",f=function(t,e){
var o=e>=1?"":"conic-gradient(#000 "+(360*e).toFixed(2)+"deg, transparent "+(360*e).toFixed(2)+"deg)";
t.style.webkitMaskImage=o,t.style.maskImage=o}
,h=function(t,e){
var o=performance.now();
!function r(i){
var a=n((i-o)/t,0,1);
e(function(t){
return 1-Math.pow(1-t,3)}
(a)),a<1&&requestAnimationFrame(r)}
(o)}
;
if(!o){
var d=t.querySelector(".home-method_rings");
d&&s.length&&(s.forEach(function(t){
f(t.sc,0),t.val.textContent="0"}
),r(d,.85,function(){
s.forEach(function(t,e){
setTimeout(function(){
h(1600,function(e){
f(t.sc,e<1?e*t.v/100:1),t.val.textContent=String(Math.round(t.v*e))}
)}
,250+120*e)}
)}
)),c&&u&&(c.textContent="0"+l,r(c,.85,function(){
setTimeout(function(){
h(1400,function(t){
c.textContent=Math.round(u*t)+l}
)}
,250)}
))}
x.push(t,e,".home-method_card-inner",{
k:.15}
)}
}
}
function E(){
var e=document.querySelector(".home-team_component");
if(e){
x.reveal([].slice.call(e.querySelectorAll(".home-team_member")));
var n=e.querySelector(".home-team_word");
if(n&&x.FINE&&!o){
var r=0,i=0,a=0,s=0,c=0,u=!1,l=!1,f=!1;
e.addEventListener("pointermove",function(t){
if("touch"!==t.pointerType){
var e=n.getBoundingClientRect();
a=t.clientX-e.left,s=t.clientY-e.top;
var o=a>=0&&s>=0&&a<=e.width&&s<=e.height;
o&&!l&&(r=a,i=s),u=o}
}
,{
passive:!0}
),e.addEventListener("pointerleave",function(){
u=!1}
),new IntersectionObserver(function(t){
(f=t[0].isIntersecting)||(u=!1)}
).observe(e),t.push(function(){
(f||l)&&(c+=.08*((u?1:0)-c),r+=.16*(a-r),i+=.16*(s-i),!u&&c<.003?l&&(l=!1,n.style.setProperty("--ta","0")):(l=!0,n.style.setProperty("--tx",r.toFixed(1)+"px"),n.style.setProperty("--ty",i.toFixed(1)+"px"),n.style.setProperty("--ta",c.toFixed(3))))}
)}
}
}
function M(){
var t=document.querySelector(".home-reviews_component");
if(t){
var e=[].slice.call(t.querySelectorAll(".home-reviews_card"));
x.reveal([t.querySelector(".home-reviews_title")].concat(e)),x.push(t,e,".home-reviews_card-inner",{
k:.15}
)}
}
function A(){
var e=document.querySelector(".home-contact_component");
if(e){
var n=function(t,o){
return(o||e).querySelector(t)}
,r=function(t,o){
return[].slice.call((o||e).querySelectorAll(t))}
,i=function(t,e){
t.addEventListener("click",function(t){
t.preventDefault(),e(t)}
),t.addEventListener("keydown",function(t){
"Enter"!==t.key&&" "!==t.key||(t.preventDefault(),e(t))}
)}
,a=n("form"),s=a&&a.querySelector("textarea");
!s||s.getAttribute("placeholder")&&!/^example text$/i.test(s.getAttribute("placeholder").trim())||s.setAttribute("placeholder","Parlez-nous de votre projet, de vos délais, de votre budget…"),r("input.home-contact_input").forEach(function(t){
t.removeAttribute("placeholder")}
);
var c=function(t){
var e=n(".home-contact_card.is-form")||a;
if(e){
if(s&&t){
var r=s.value.trim();
r.indexOf(t)<0&&(s.value=t+(r?"\n\n"+r:"\n"))}
scrollTo({
top:e.getBoundingClientRect().top+scrollY-110,behavior:o?"auto":"smooth"}
),s&&setTimeout(function(){
try{
s.focus({
preventScroll:!0}
);
var t=s.value.length;
s.setSelectionRange(t,t)}
catch(t){
}
}
,o?0:700)}
}
;
x.reveal([n(".home-contact_title"),n(".home-contact_text"),n(".home-contact_offers"),n(".home-contact_bar")].concat(r(".home-contact_card"),[n(".home-contact_ref")]));
var u=n(".home-contact_offers"),l=n(".home-contact_track"),f=l?r(".home-contact_tile",l):[];
if(u&&l&&f.length){
f.forEach(function(t){
var e=t.cloneNode(!0);
e.classList.add("is-clone"),e.setAttribute("aria-hidden","true"),r("[tabindex],a,button",e).forEach(function(t){
t.setAttribute("tabindex","-1")}
),l.appendChild(e)}
);
var h=r(".home-contact_tile",l),d=function(){
return f.length>1?f[1].offsetLeft-f[0].offsetLeft:f[0].offsetWidth+16}
,p=o?0:24,m=0,v=0,g=!1,y=0,b=null,_=null,E=!1,M=null;
new IntersectionObserver(function(t){
E=t[0].isIntersecting}
,{
rootMargin:"120px 0px"}
).observe(u);
var A=function(t){
var e=d(),n=t>0?(Math.floor(m/e+.02)+1)*e:(Math.ceil(m/e-.02)-1)*e;
b={
from:m,to:n,t0:performance.now(),dur:o?1:700}
,y=performance.now()+4e3}
,T=n(".home-contact_arrow.is-prev"),k=n(".home-contact_arrow.is-next");
T&&i(T,function(){
A(-1)}
),k&&i(k,function(){
A(1)}
),u.addEventListener("pointerenter",function(t){
"mouse"===t.pointerType&&(g=!0)}
),u.addEventListener("pointerleave",function(t){
"mouse"===t.pointerType&&(g=!1)}
),u.addEventListener("focusin",function(){
g=!0}
),u.addEventListener("focusout",function(){
g=!1}
);
var F=function(t){
t.stopPropagation(),t.preventDefault(),u.removeEventListener("click",F,!0)}
;
u.addEventListener("pointerdown",function(t){
t.button||(_={
x:t.clientX,p:m,id:t.pointerId,moved:!1}
)}
),addEventListener("pointermove",function(t){
if(_&&t.pointerId===_.id){
var e=t.clientX-_.x;
!_.moved&&Math.abs(e)>6&&(_.moved=!0,u.classList.add("is-drag")),_.moved&&(m=_.p-e,b=null)}
}
,{
passive:!0}
);
var S=function(){
_&&(_.moved&&(y=performance.now()+3e3,u.addEventListener("click",F,!0),setTimeout(function(){
u.removeEventListener("click",F,!0)}
,0)),_=null,u.classList.remove("is-drag"))}
;
addEventListener("pointerup",S),addEventListener("pointercancel",S);
var L=performance.now();
t.push(function(t){
var e=Math.min(.05,Math.max(0,(t-L)/1e3));
if(L=t,E||b){
if(b){
var o=Math.min(1,(t-b.t0)/b.dur),n=o<.5?4*o*o*o:1-Math.pow(-2*o+2,3)/2;
m=b.from+(b.to-b.from)*n,o>=1&&(b=null),v=0}
else if(!_){
var r=g||t<y||document.hidden?0:p;
v+=(r-v)*Math.min(1,2.5*e),m+=v*e}
var i=d()*f.length,a=i?(m%i+i)%i:0;
a!==M&&(l.style.transform="translate3d("+(-a).toFixed(2)+"px,0,0)",M=a)}
}
),h.forEach(function(t){
var e=t.getAttribute("data-offer"),o=n(".home-contact_add",t);
if(e&&o&&w.OFF[e]){
var r=w.OFF[e][0];
o.setAttribute("role","button"),t.classList.contains("is-clone")||o.setAttribute("tabindex","0");
var a=function(){
var n=w.has(e);
t.classList.toggle("is-added",n),o.setAttribute("aria-pressed",n?"true":"false"),o.setAttribute("aria-label",n?"Retirer "+r+" du brief":"Ajouter "+r+" au brief")}
;
i(o,function(){
w.toggle(e,o)}
),w.on(a),a()}
}
),x.push(u,h,".home-contact_tile-inner",{
k:.15}
)}
if(r("[data-brief-compose]").forEach(function(t){
i(t,function(){
c(w.summary())}
)}
),r("[data-referral]").forEach(function(t){
i(t,function(){
c("Je souhaite vous présenter quelqu’un : ")}
)}
),function(){
var t=n(".home-contact_cal");
if(t){
var e=n(".home-contact_days",t),o=n(".home-contact_month",t),s=n(".home-contact_day-label",t),c=r(".home-contact_slot",t),u=n(".home-contact_cal-foot .home-offers_button",t),l=u&&n(".home-button_text",u),f=n(".home-contact_month-btn.is-prev",t),h=n(".home-contact_month-btn.is-next",t),d=(t.getAttribute("data-calendly")||"https://calendly.com/hugoaskane/30min").split("?")[0];
if(e&&o){
var p=function(t){
return(t<10?"0":"")+t}
,m=function(t){
return t.charAt(0).toUpperCase()+t.slice(1)}
,v=new Date,g=new Date(v.getFullYear(),v.getMonth(),v.getDate()),y=new Date(g.getFullYear(),g.getMonth(),1),x=new Date(g.getFullYear(),g.getMonth()+3,1),b=new Date(g.getFullYear(),g.getMonth()+4,1),_=function(t){
var e=t.getDay();
return t>g&&t<b&&0!==e&&6!==e}
,E=function(t){
for(var e=new Date(t);
e.getMonth()===t.getMonth();
e.setDate(e.getDate()+1))if(_(e))return new Date(e);
return null}
,M=new Date(y),A=E(M);
A||(M=new Date(g.getFullYear(),g.getMonth()+1,1),A=E(M));
var T=c.filter(function(t){
return t.classList.contains("is-sel")}
)[0]||c[1]||c[0],k=function(){
return T?T.textContent.trim():""}
,F=function(){
o.textContent=m(M.toLocaleDateString("fr-FR",{
month:"long",year:"numeric"}
)),e.innerHTML="";
for(var t=(M.getDay()+6)%7,n=0;
n<t;
n++){
var r=document.createElement("div");
r.className="home-contact_d is-void",e.appendChild(r)}
for(var i=new Date(M);
i.getMonth()===M.getMonth();
i.setDate(i.getDate()+1)){
var a=new Date(i),u=document.createElement("button");
u.type="button",u.className="home-contact_d",u.textContent=a.getDate(),_(a)?(u.classList.add("is-on"),u.setAttribute("aria-label",m(a.toLocaleDateString("fr-FR",{
weekday:"long",day:"numeric",month:"long"}
))),function(t){
u.addEventListener("click",function(){
A=t,F()}
)}
(a)):(u.disabled=!0,u.setAttribute("aria-hidden","true")),A&&a.getTime()===A.getTime()&&(u.classList.add("is-sel"),u.setAttribute("aria-pressed","true")),e.appendChild(u)}
s&&(s.textContent=A?m(A.toLocaleDateString("fr-FR",{
weekday:"long",day:"numeric",month:"long"}
)):"Choisissez un jour"),f&&f.classList.toggle("is-off",M<=y),h&&h.classList.toggle("is-off",M>=x),c.forEach(function(t){
var e=t===T;
t.classList.toggle("is-sel",e),t.setAttribute("aria-pressed",e?"true":"false")}
),l&&(l.textContent="Confirmer "+k())}
,S=function(t){
var e=new Date(M.getFullYear(),M.getMonth()+t,1);
e<y||e>x||(M=e,A&&A.getMonth()===M.getMonth()||(A=E(M)),F())}
;
f&&i(f,function(){
S(-1)}
),h&&i(h,function(){
S(1)}
),c.forEach(function(t){
t.setAttribute("role","button"),t.setAttribute("tabindex","0"),i(t,function(){
T=t,F()}
)}
);
var L=null,O=function(t){
if(window.Calendly)return t(!0);
if(!L){
L=[];
var e=document.createElement("link");
e.rel="stylesheet",e.href="https://assets.calendly.com/assets/external/widget.css",document.head.appendChild(e);
var o=document.createElement("script");
o.src="https://assets.calendly.com/assets/external/widget.js",o.async=!0,o.onload=function(){
var t=L;
L=[],t.forEach(function(t){
t(!!window.Calendly)}
)}
,o.onerror=function(){
var t=L;
L=null,t.forEach(function(t){
t(!1)}
)}
,document.head.appendChild(o)}
L.push(t)}
;
if(u&&i(u,function(){
if(A){
var t=A.getFullYear(),e=A.getMonth(),o=A.getDate(),n=k().split(":"),r=parseInt(n[0],10)||9,i=parseInt(n[1],10)||0,s=t+"-"+p(e+1)+"-"+p(o),c=d+"/"+s+"T"+p(r)+":"+p(i)+":00"+function(t,e,o,n,r){
try{
var i=new Intl.DateTimeFormat("en-US",{
timeZone:"Europe/Paris",timeZoneName:"shortOffset"}
).formatToParts(new Date(Date.UTC(t,e,o,n-1,r))).filter(function(t){
return"timeZoneName"===t.type}
)[0].value,a=/GMT([+-]\d+)/.exec(i),s=a?parseInt(a[1],10):0;
return(s<0?"-":"+")+p(Math.abs(s))+":00"}
catch(n){
var c=function(e){
var o=new Date(Date.UTC(t,e+1,0));
return o.getUTCDate()-o.getUTCDay()}
;
return e>2&&e<9||2===e&&o>=c(2)||9===e&&o<c(9)?"+02:00":"+01:00"}
}
(t,e,o,r,i)+"?hide_event_type_details=1&month="+t+"-"+p(e+1)+"&date="+s,u={
}
,l=function(t){
var e=a&&a.querySelector('[name="'+t+'"]');
return e&&e.value.trim()}
;
l("Nom")&&(u.name=l("Nom")),l("Email")&&(u.email=l("Email")),w.summary()&&(u.customAnswers={
a1:w.summary()}
),O(function(t){
t?window.Calendly.initPopupWidget({
url:c,prefill:u}
):window.open(c,"_blank","noopener")}
)}
}
),"IntersectionObserver"in window){
var C=new IntersectionObserver(function(t){
t[0].isIntersecting&&(O(function(){
}
),C.disconnect())}
,{
rootMargin:"600px"}
);
C.observe(t)}
F()}
}
}
(),a){
var O=a.querySelector('[name="Brief"]'),C=function(){
O&&(O.value=w.summary())}
;
w.on(C),C(),a.addEventListener("submit",C,!0)}
x.push(e,r(".home-contact_card").concat(r(".home-contact_ref")),".home-contact_card-inner, .home-contact_ref-inner",{
k:.1}
)}
}
function T(){
var e=document.querySelector(".home-footer_component");
if(e){
var n=e.querySelector(".home-footer_year");
n&&(n.textContent=String((new Date).getFullYear())),x.reveal([].slice.call(e.querySelectorAll(".home-footer_intro, .home-footer_col")));
var r=e.querySelector(".home-footer_mark");
if(r&&x.FINE&&!o){
var i=0,a=0,s=0,c=0,u=0,l=!1,f=!1,h=!1;
e.addEventListener("pointermove",function(t){
if("touch"!==t.pointerType){
var e=r.getBoundingClientRect();
s=t.clientX-e.left,c=t.clientY-e.top;
var o=s>=0&&c>=0&&s<=e.width&&c<=e.height;
o&&!f&&(i=s,a=c),l=o}
}
,{
passive:!0}
),e.addEventListener("pointerleave",function(){
l=!1}
),new IntersectionObserver(function(t){
(h=t[0].isIntersecting)||(l=!1)}
).observe(e),t.push(function(){
(h||f)&&(u+=.08*((l?1:0)-u),i+=.16*(s-i),a+=.16*(c-a),!l&&u<.003?f&&(f=!1,r.style.setProperty("--fa","0")):(f=!0,r.style.setProperty("--fx",i.toFixed(1)+"px"),r.style.setProperty("--fy",a.toFixed(1)+"px"),r.style.setProperty("--fa",u.toFixed(3))))}
)}
}
}
function k(){
(function(){
var o=document.querySelector(".home-hero_component");
if(o&&!o.querySelector("canvas.home-hero_gl")){
if(!window.WebGL2RenderingContext||function(){
if(document.documentElement.classList.contains("hero-soft"))return!0;
try{
var t=document.createElement("canvas").getContext("webgl2",{
failIfMajorPerformanceCaveat:!0}
);
if(!t)return!0;
var e=t.getExtension("WEBGL_debug_renderer_info"),o=String(t.getParameter(e?e.UNMASKED_RENDERER_WEBGL:t.RENDERER)||""),n=t.getExtension("WEBGL_lose_context");
return n&&n.loseContext(),/swiftshader|llvmpipe|softpipe|software|basic render/i.test(o)}
catch(t){
return!0}
}
())return o.classList.add("is-nogl"),void e();
var n=document.createElement("canvas");
n.className="home-hero_gl",n.setAttribute("aria-hidden","true"),n.style.cssText="position:absolute;
left:0;
top:0;
width:100%;
height:100%;
display:block;
z-index:1";
var r=o.querySelector(".home-hero_render");
o.insertBefore(n,r?r.nextSibling:o.firstChild);
var i=new Image;
i.crossOrigin="anonymous",i.onerror=function(){
o.classList.add("is-nogl"),n.remove(),e()}
,i.onload=function(){
var r=function(){
var r;
try{
r=new BustHero(o,i,HEROCONF)}
catch(t){
r=null}
if(!r||!r.gl)return o.classList.add("is-nogl"),n.remove(),void e();
window.AskHero=r;
var a,s=!0;
new IntersectionObserver(function(t){
s=t[0].isIntersecting}
).observe(o),addEventListener("resize",function(){
clearTimeout(a),a=setTimeout(function(){
r.gl&&r.build()}
,200)}
),t.push(function(t){
s&&r.gl&&r.frame(t)}
),requestAnimationFrame(e)}
;
document.fonts&&document.fonts.ready?document.fonts.ready.then(r,r):r()}
,i.src=window.BUST_IMG}
else e()}
)(),function(){
var t=document.querySelector(".home-nav_component");
if(t){
var e=document.querySelector(".home-hero_component"),o=null,n=function(){
var n=!e||e.getBoundingClientRect().bottom-t.offsetHeight<=0;
n!==o&&(o=n,t.classList.toggle("is-solid",n))}
;
addEventListener("scroll",n,{
passive:!0}
),addEventListener("resize",n),n();
var r=function(t){
window.AskHero&&(window.AskHero.navOver=t)}
;
t.addEventListener("pointerenter",function(t){
"touch"!==t.pointerType&&r(!0)}
),t.addEventListener("pointerleave",function(){
r(!1)}
)}
}
();
var o=[n,r,i,a,_,E,M,A,b,T],s=window.requestIdleCallback?function(t){
requestIdleCallback(t,{
timeout:400}
)}
:function(t){
setTimeout(t,16)}
,c=function(){
var t=o.shift();
if(t){
try{
t()}
catch(t){
window.console&&console.error(t)}
o.length&&s(c)}
}
;
s(c)}
"loading"===document.readyState?document.addEventListener("DOMContentLoaded",k):k()}
(),function(){
if(window.AskDots)return;
const t=matchMedia("(prefers-reduced-motion: reduce)").matches,e=matchMedia("(hover: hover) and (pointer: fine)").matches,o=Object.assign({
gap:22,size:1,alpha:.05,peak:.2,speed:480,life:1.5,width:40,push:2,every:64,max:6}
,window.ASK_DOTS||{
}
);
let n,r,i,a,s,c,u,l,f,h=0,d=!1,p=[],m=-1e4,v=-1e4,g=0;
function y(){
s=Math.min(2,window.devicePixelRatio||1),i=innerWidth,a=innerHeight,n.width=Math.round(i*s),n.height=Math.round(a*s),c=Math.ceil(i/o.gap)+1,u=Math.ceil(a/o.gap)+1,l=(i-(c-1)*o.gap)/2,f=(a-(u-1)*o.gap)/2,x()}
function x(){
h||(h=requestAnimationFrame(b))}
function w(t){
const e=performance.now(),n=t.clientX-m,r=t.clientY-v;
n*n+r*r<o.every*o.every&&e-g<260||(m=t.clientX,v=t.clientY,g=e,p.push({
x:m,y:v,t0:e}
),p.length>o.max&&p.shift(),x())}
function b(t){
h=0,t=t||performance.now();
const e=1e3*o.life;
p=p.filter(o=>t-o.t0<e);
const n=p.map(n=>{
const r=(t-n.t0)/e;
return{
x:n.x,y:n.y,rad:r*o.life*o.speed,amp:(1-r)*(1-r)}
}
);
r.setTransform(s,0,0,s,0,0),r.clearRect(0,0,i,a),r.fillStyle=d?"#141316":"#F3F1EE";
const m=o.gap,v=o.size,g=v/2,y=o.alpha*(d?1.3:1),x=o.width,w=2.4*x;
for(let t=0;
t<u;
t++){
const e=f+t*m;
for(let t=0;
t<c;
t++){
const i=l+t*m;
let a=0,s=0,c=0;
for(let t=0;
t<n.length;
t++){
const o=n[t],r=i-o.x,u=e-o.y,l=Math.sqrt(r*r+u*u),f=l-o.rad;
if(f>-w&&f<w){
const t=Math.exp(-f*f/(x*x))*o.amp;
a+=t,l>.5&&(s+=r/l*t,c+=u/l*t)}
}
r.globalAlpha=a?Math.min(1,y+a*o.peak):y,r.fillRect(i+s*o.push-g,e+c*o.push-g,v,v)}
}
r.globalAlpha=1,p.length&&(h=requestAnimationFrame(b))}
function _(){
n=document.createElement("canvas"),n.className="ask-dots",n.setAttribute("aria-hidden","true"),n.style.cssText="position:fixed;
left:0;
top:0;
width:100vw;
height:100vh;
pointer-events:none;
z-index:-1",document.body.prepend(n),r=n.getContext("2d");
const o=document.body.style;
"static"===getComputedStyle(document.body).position&&(o.position="relative"),o.zIndex="0",d=document.body.classList.contains("light"),y(),addEventListener("resize",y),e&&!t&&addEventListener("pointermove",w,{
passive:!0}
),new MutationObserver(()=>{
const t=document.body.classList.contains("light");
t!==d&&(d=t,x())}
).observe(document.body,{
attributes:!0,attributeFilter:["class"]}
)}
window.AskDots={
opt:o,ripple:(t,e)=>{
p.push({
x:t,y:e,t0:performance.now()}
),x()}
}
,"loading"===document.readyState?document.addEventListener("DOMContentLoaded",_):_()}
();
