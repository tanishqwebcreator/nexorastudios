export interface HeroConfig {
  variant: number;
  place: { sx: number; sy: number; s: number; ax: number; ay: number };
  placeM: { sx: number; sy: number; s: number; ax: number; ay: number };
  focus: [number, number];
  focusM: [number, number];
  auto: [number, number];
  gapBg: number;
  gapBust: number;
  lens: { shape: 'circle' | 'rect'; r: number; mag: number; w?: number; h?: number };
  guides: boolean;
  dissolve?: [number, number];
  dissolveM?: [number, number];
}

export const HEROCONF: HeroConfig = {
  variant: 0,
  place: { sx: 0.52, sy: 0.5, s: 0.62, ax: 0.74, ay: 0.52 },
  placeM: { sx: 0.5, sy: 0.42, s: 1.32, ax: 0.58, ay: 0.68 },
  focus: [0.7, 0.42],
  focusM: [0.55, 0.72],
  auto: [96, 78],
  gapBg: 6.5,
  gapBust: 2.4,
  lens: { shape: 'circle', r: 148, mag: 1.12 },
  guides: true,
};

const hexToVec3 = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];

const C1 = hexToVec3('#FF6A1A');
const C2 = hexToVec3('#FF3D7F');
const INK = hexToVec3('#F3EDE7');

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const n = clamp((x - e0) / (e1 - e0), 0, 1);
  return n * n * (3 - 2 * n);
};

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('Unable to create WebGL shader');
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) || 'Shader compilation failed');
  }
  return sh;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vsSrc: string,
  fsSrc: string,
): { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> } {
  const prog = gl.createProgram();
  if (!prog) throw new Error('Unable to create WebGL program');
  gl.attachShader(prog, compileShader(gl, gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(prog, compileShader(gl, gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog) || 'Program link failed');
  }
  const u: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(prog, i);
    if (info) {
      u[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(prog, info.name);
    }
  }
  return { p: prog, u };
}

export function isSoftwareWebGL(): boolean {
  if (typeof window === 'undefined' || !window.WebGL2RenderingContext) return true;
  if (document.documentElement.classList.contains('hero-soft')) return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    const lose = gl.getExtension('WEBGL_lose_context');
    lose?.loseContext();
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  } catch {
    return true;
  }
}

export class BustHero {
  sec: HTMLElement;
  img: HTMLImageElement;
  o: HeroConfig;
  v: number;
  c: HTMLCanvasElement;
  gl: WebGL2RenderingContext | null;
  reducedMotion: boolean;
  navOver = false;
  private ptr: { x: number; y: number; dx: number; dy: number } | null = null;
  private lastMove = -1e9;
  private over = false;
  private inside = false;
  private lens = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, s: 0, sv: 0, blur: 0 };
  private shock: [number, number, number] = [-1e4, -1e4, -100];
  private btn: [number, number, number, number] | null = null;
  private btnK = 0;
  private full = 0;
  private fullT = -1;
  private t0 = performance.now();
  private introT0: number | null = null;
  private P!: { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
  private Lp!: { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
  private vbo!: WebGLBuffer | null;
  private tri!: WebGLBuffer | null;
  private texF!: WebGLTexture | null;
  private texS!: WebGLTexture | null;
  private W = 320;
  private H = 320;
  private dpr = 1;
  private n = 0;
  private gg = 6.5;
  private gb = 2.4;
  private FW = 160;
  private FH = 90;
  private fvx!: Float32Array;
  private fvy!: Float32Array;
  private fh!: Float32Array;
  private fp!: Float32Array;
  private tmp!: Float32Array;
  private fbuf!: Uint8Array;
  private focus: [number, number] = [0, 0];
  private txt: number[] = [];
  private cleanups: Array<() => void> = [];

  constructor(
    sec: HTMLElement,
    canvas: HTMLCanvasElement,
    img: HTMLImageElement,
    conf: HeroConfig,
    reducedMotion: boolean,
  ) {
    this.sec = sec;
    this.c = canvas;
    this.img = img;
    this.o = conf;
    this.v = conf.variant;
    this.reducedMotion = reducedMotion;
    this.gl = canvas.getContext('webgl2', {
      premultipliedAlpha: true,
      antialias: false,
      alpha: false,
    });
    if (!this.gl) return;

    const gl = this.gl;
    this.P = createProgram(
      gl,
      `#version 300 es
precision highp float;
in vec2 a_pos;
in float a_lum;
in float a_seed;
in float a_kind;
uniform vec2 u_res;
uniform float u_dpr, u_time, u_intro, u_scroll, u_gb, u_gg, u_btnK;
uniform sampler2D u_field;
uniform vec3 u_shock;
uniform int u_var;
uniform vec4 u_btn;
uniform vec4 u_txt[4];
uniform int u_ntxt;
uniform vec3 u_c1, u_c2, u_ink;
uniform vec2 u_focus;
out vec4 v_col;
flat out float v_round;
float h(float n){ return fract(sin(n*127.1+311.7)*43758.5453); }
void main(){
  float s=a_seed, t=u_time;
  bool bust=a_kind>0.5;
  vec2 p=a_pos;
  p += vec2(sin(t*0.55+s*41.0), cos(t*0.47+s*29.0))*(bust?0.3:0.8);
  vec4 f=texture(u_field, clamp(p/u_res,0.0,1.0));
  vec2 vel=(f.rg*2.0-1.0)*42.0;
  float heat=f.b, pol=f.a;
  p += vel*(bust?0.22:1.0);
  float age=t-u_shock.z;
  if(age>0.0 && age<1.8){
    vec2 d=p-u_shock.xy;
    float L=length(d)+0.001;
    float R=age*720.0;
    float w=exp(-pow((L-R)/40.0,2.0))*(1.0-age/1.8);
    p+=d/L*w*(bust?7.0:24.0);
    heat=max(heat,w*0.85);
  }
  if(u_btnK>0.001 && !bust){
    vec2 c=clamp(p,u_btn.xy,u_btn.zw);
    vec2 d=c-p;
    float L=length(d);
    float w=exp(-L/80.0)*u_btnK;
    p+=d*w*0.8;
    heat=max(heat,w*0.9);
  }
  float alphaK=1.0, glow=0.0;
  if(u_var==0){
    float k=clamp(u_intro*1.7-h(s*3.1)*0.7,0.0,1.0);
    k=1.0-pow(1.0-k,3.0);
    vec2 from=a_pos+(vec2(h(s*5.3),h(s*7.7))-0.5)*vec2(1700.0,1200.0)*(bust?1.0:0.35);
    p=mix(from,p,k);
    alphaK*=k;
  }
  if(u_scroll>0.0){
    float r=h(s*9.1);
    p+=vec2(0.45,-1.0)*pow(u_scroll,1.3)*(150.0+1100.0*r)+vec2(sin(s*80.0+t),cos(s*60.0+t))*30.0*u_scroll;
    alphaK*=1.0-smoothstep(0.15,0.95,u_scroll*(0.55+r));
  }
  float tw=0.72+0.28*sin(t*(0.5+2.6*h(s*2.3))+s*44.0);
  float spark=pow(max(0.0,sin(t*0.31+s*97.0)),80.0);
  float dim=1.0;
  for(int i=0;i<4;i++){
    if(i>=u_ntxt) break;
    vec4 r=u_txt[i];
    vec2 q=clamp(a_pos,r.xy,r.zw);
    dim=min(dim,mix(0.3,1.0,smoothstep(0.0,36.0,length(q-a_pos))));
  }
  vec3 grad=mix(u_c1,u_c2,clamp(p.x/u_res.x,0.0,1.0));
  vec3 col;
  float a, size;
  if(bust){
    float l=a_lum;
    size=u_gb*(0.3+0.7*l)*(1.0+pol*0.45);
    a=(0.22+0.78*pow(l,0.85))*(0.84+0.16*tw)*(1.0+pol*0.5);
    col=mix(u_ink,grad,clamp(heat*0.6+glow,0.0,1.0));
    float sw=sin((a_pos.x*0.6-a_pos.y)*0.0042-t*0.8);
    a*=1.0+0.35*smoothstep(0.9,1.0,sw);
  } else {
    size=u_gg*(0.24+0.12*h(s*4.4))+heat*1.4;
    a=(0.09+0.09*tw+0.6*spark)*dim+heat*0.8;
    col=mix(vec3(1.0),grad,clamp(heat*1.4+glow,0.0,1.0));
    float m=mod(t,9.0);
    float L=length(a_pos-u_focus);
    a+=0.22*exp(-pow((L-m*260.0)/28.0,2.0))*(1.0-m/9.0);
  }
  a*=alphaK;
  gl_PointSize=max(1.0,size*u_dpr);
  gl_Position=vec4(p.x/u_res.x*2.0-1.0,1.0-p.y/u_res.y*2.0,0.0,1.0);
  v_col=vec4(col*a,a);
  v_round=float(u_var);
}`,
      `#version 300 es
precision mediump float;
in vec4 v_col;
flat in float v_round;
out vec4 o;
void main(){
  vec4 c=v_col;
  if(v_round>0.5){
    float d=length(gl_PointCoord-0.5);
    c*=smoothstep(0.5,0.36,d);
  }
  if(c.a<0.002) discard;
  o=c;
}`,
    );

    this.Lp = createProgram(
      gl,
      `#version 300 es
in vec2 a_p;
void main(){ gl_Position=vec4(a_p,0.0,1.0); }`,
      `#version 300 es
precision highp float;
uniform vec2 u_res, u_fm;
uniform float u_dpr, u_time, u_mag, u_blur, u_full;
uniform sampler2D u_sharp;
uniform vec4 u_lens;
uniform vec2 u_vel, u_half;
uniform int u_shape;
uniform vec3 u_c1,u_c2;
out vec4 o;
float sdL(vec2 q){
  if(u_shape==0) return length(q)-u_lens.z*u_lens.w;
  vec2 hs=max(u_half*u_lens.w,vec2(0.5));
  vec2 a=abs(q)/hs;
  return (pow(pow(a.x,4.0)+pow(a.y,4.0),0.25)-1.0)*min(hs.x,hs.y);
}
vec3 samp(vec2 px){ return texture(u_sharp, clamp(px/u_res,0.0,1.0)).rgb; }
void main(){
  vec2 fc=vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y);
  vec4 base=vec4(0.0);
  if(u_full>0.001) base=vec4(samp(fc),1.0)*u_full*(1.0-smoothstep(u_fm.x,u_fm.y,fc.y));
  if(u_lens.w<0.01){ o=base; return; }
  vec2 c=u_lens.xy, q=fc-c;
  float sp=length(u_vel);
  vec2 dir=sp>0.01?u_vel/sp:vec2(1.0,0.0);
  float st=clamp(sp/u_dpr*0.0044,0.0,0.12);
  float al=dot(q,dir)/(1.0+st), pe=(q.x*dir.y-q.y*dir.x)/(1.0-st*0.55);
  vec2 ql=dir*al+vec2(dir.y,-dir.x)*pe;
  float R=(u_shape==0?u_lens.z:min(u_half.x,u_half.y))*u_lens.w;
  float d=sdL(ql);
  vec4 L=vec4(0.0);
  if(d>0.0){
    float d2=sdL(ql-vec2(0.0,10.0*u_dpr*u_lens.w));
    float sh=0.5*exp(-max(d2,0.0)/(14.0*u_dpr))*smoothstep(0.0,2.0*u_dpr,d);
    L=vec4(0.0,0.0,0.0,sh*u_lens.w);
  } else {
    float e=clamp(1.0+d/(R*0.45),0.0,1.0);
    vec2 n=normalize(ql+1e-4);
    vec2 off=ql/u_mag-n*pow(e,3.2)*R*0.2;
    float ca=0.016*e*e+0.004;
    vec3 col=vec3(samp(c+off*(1.0+ca)).r, samp(c+off).g, samp(c+off*(1.0-ca)).b);
    col+=vec3(0.025);
    col*=1.0-0.28*smoothstep(0.55,1.0,e)*smoothstep(-0.3,0.9,ql.y/R);
    col+=smoothstep(0.62,1.0,e)*0.16*smoothstep(0.4,-0.9,ql.y/R);
    vec2 s1=vec2(-0.42,-0.5)*R;
    col+=exp(-dot(ql-s1,ql-s1)/(0.035*R*R))*0.32;
    vec2 s2=vec2(0.5,0.52)*R;
    col+=exp(-dot(ql-s2,ql-s2)/(0.02*R*R))*0.10;
    float ang=atan(ql.y,ql.x);
    float ring=1.0-smoothstep(1.0*u_dpr,2.6*u_dpr,-d);
    vec3 g=mix(u_c1,u_c2,0.5+0.5*sin(ang*1.0+u_time*0.9));
    float wg=0.35+0.65*smoothstep(-0.2,1.0,cos(ang-0.8));
    col=mix(col,g,ring*wg*0.95);
    col=mix(col,vec3(1.0),ring*0.55*smoothstep(0.2,1.0,cos(ang+2.3)));
    float aa=smoothstep(0.0,-1.3*u_dpr,d)*u_lens.w;
    L=vec4(col*aa,aa);
  }
  o=L+base*(1.0-L.a);
}`,
    );

    this.vbo = gl.createBuffer();
    this.tri = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.tri);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    this.texF = gl.createTexture();
    this.texS = gl.createTexture();
    this.build();
    this.bind();
  }

  private bind(): void {
    const getPos = (e: PointerEvent): [number, number] => {
      const r = this.c.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const isInteractive = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest('a,button,nav'));

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const [x, y] = getPos(e);
      if (this.ptr) {
        this.ptr.dx += x - this.ptr.x;
        this.ptr.dy += y - this.ptr.y;
        this.ptr.x = x;
        this.ptr.y = y;
      } else {
        this.ptr = { x, y, dx: 0, dy: 0 };
      }
      this.over = isInteractive(e.target);
      this.inside = true;
      this.lastMove = performance.now();
    };
    const onLeave = () => {
      this.inside = false;
      this.ptr = null;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || isInteractive(e.target)) return;
      const [x, y] = getPos(e);
      this.shock = [x, y, (performance.now() - this.t0) / 1000];
      this.lens.sv += 0.35;
    };

    this.sec.addEventListener('pointermove', onMove);
    this.sec.addEventListener('pointerleave', onLeave);
    this.sec.addEventListener('pointerdown', onDown);
    this.cleanups.push(
      () => this.sec.removeEventListener('pointermove', onMove),
      () => this.sec.removeEventListener('pointerleave', onLeave),
      () => this.sec.removeEventListener('pointerdown', onDown),
    );

    this.sec.querySelectorAll<HTMLElement>('.home-button').forEach((btn) => {
      const bMove = (e: PointerEvent) => {
        if (this.reducedMotion) return;
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${0.22 * dx}px,${0.3 * dy}px)`;
      };
      const bEnter = () => {
        const b = btn.getBoundingClientRect();
        const c = this.c.getBoundingClientRect();
        this.btn = [b.left - c.left, b.top - c.top, b.right - c.left, b.bottom - c.top];
      };
      const bLeave = () => {
        btn.style.transform = '';
        this.btn = null;
      };
      btn.addEventListener('pointermove', bMove);
      btn.addEventListener('pointerenter', bEnter);
      btn.addEventListener('pointerleave', bLeave);
      this.cleanups.push(
        () => btn.removeEventListener('pointermove', bMove),
        () => btn.removeEventListener('pointerenter', bEnter),
        () => btn.removeEventListener('pointerleave', bLeave),
      );
    });
  }

  build(): void {
    const gl = this.gl;
    if (!gl || !this.img.naturalWidth) return;
    const rect = this.c.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = Math.max(320, rect.width);
    this.H = Math.max(320, rect.height);
    this.dpr = dpr;
    this.c.width = Math.round(this.W * dpr);
    this.c.height = Math.round(this.H * dpr);

    const mobile = this.W < 760;
    const W = this.W;
    const H = this.H;
    const u = mobile ? this.o.placeM : this.o.place;
    const natW = this.img.naturalWidth;
    const natH = this.img.naturalHeight;

    const place = (scale: number) => {
      const w = u.s * W * scale;
      const h = (w * natH) / natW;
      return {
        w,
        h,
        left: u.ax * W * scale - u.sx * w,
        top: u.ay * H * scale - u.sy * h,
      };
    };

    const sampCanvas = document.createElement('canvas');
    sampCanvas.width = Math.ceil(W);
    sampCanvas.height = Math.ceil(H);
    const sCtx = sampCanvas.getContext('2d');
    if (!sCtx) return;
    sCtx.fillStyle = '#000';
    sCtx.fillRect(0, 0, sampCanvas.width, sampCanvas.height);
    const m1 = place(1);
    sCtx.imageSmoothingQuality = 'high';
    sCtx.drawImage(this.img, m1.left, m1.top, m1.w, m1.h);
    const pix = sCtx.getImageData(0, 0, sampCanvas.width, sampCanvas.height).data;
    const lumAt = (x: number, y: number) => {
      const ix = clamp(x | 0, 0, sampCanvas.width - 1);
      const iy = clamp(y | 0, 0, sampCanvas.height - 1);
      return pix[4 * (iy * sampCanvas.width + ix)] / 255;
    };

    let rngState = 7;
    const rand = () => {
      rngState = (1664525 * rngState + 1013904223) >>> 0;
      return rngState / 4294967296;
    };

    const pts: number[] = [];
    const gg = this.o.gapBg * (mobile ? 1.25 : 1);
    const gb = this.o.gapBust * (mobile ? 1.35 : 1);
    this.gg = gg;
    this.gb = gb;

    for (let y = gg / 2; y < H; y += gg) {
      for (let x = gg / 2; x < W; x += gg) {
        if (lumAt(x, y) <= 0.07) pts.push(x, y, 0, rand(), 0);
      }
    }
    for (let y = gb / 2; y < H; y += gb) {
      for (let x = gb / 2; x < W; x += gb) {
        const l = lumAt(x, y);
        if (l > 0.07) pts.push(x, y, l, rand(), 1);
      }
    }

    this.n = pts.length / 5;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);

    const sharp = document.createElement('canvas');
    sharp.width = this.c.width;
    sharp.height = this.c.height;
    const shCtx = sharp.getContext('2d');
    if (shCtx) {
      shCtx.fillStyle = '#000';
      shCtx.fillRect(0, 0, sharp.width, sharp.height);
      const md = place(dpr);
      shCtx.imageSmoothingQuality = 'high';
      shCtx.drawImage(this.img, md.left, md.top, md.w, md.h);
      shCtx.globalCompositeOperation = 'multiply';
      shCtx.fillStyle = '#F3EDE7';
      shCtx.fillRect(0, 0, sharp.width, sharp.height);
      shCtx.globalCompositeOperation = 'lighten';
      shCtx.fillStyle = '#0B0A0D';
      shCtx.fillRect(0, 0, sharp.width, sharp.height);
      shCtx.globalCompositeOperation = 'source-over';
      if (this.o.guides) this.drawGuides(shCtx, md, dpr);

      gl.bindTexture(gl.TEXTURE_2D, this.texS);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sharp);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    this.FW = 160;
    this.FH = Math.round((160 * H) / W);
    const total = this.FW * this.FH;
    this.fvx = new Float32Array(total);
    this.fvy = new Float32Array(total);
    this.fh = new Float32Array(total);
    this.fp = new Float32Array(total);
    this.tmp = new Float32Array(total);
    this.fbuf = new Uint8Array(4 * total);

    gl.bindTexture(gl.TEXTURE_2D, this.texF);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      this.FW,
      this.FH,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const fConf = mobile ? this.o.focusM : this.o.focus;
    this.focus = [fConf[0] * W, fConf[1] * H];
    if (!this.lens.x) {
      this.lens.x = this.lens.px = this.focus[0];
      this.lens.y = this.lens.py = this.focus[1];
    }
  }

  private drawGuides(
    ctx: CanvasRenderingContext2D,
    m: { left: number; top: number; w: number; h: number },
    dpr: number,
  ): void {
    const pt = (u: number, v: number): [number, number] => [m.left + u * m.w, m.top + v * m.h];
    const grad = ctx.createLinearGradient(m.left + 0.5 * m.w, 0, m.left + m.w, 0);
    grad.addColorStop(0, '#FF6A1A');
    grad.addColorStop(1, '#FF3D7F');
    ctx.save();
    ctx.strokeStyle = grad;
    ctx.fillStyle = grad;
    ctx.lineWidth = 1.2 * dpr;
    ctx.globalAlpha = 0.85;

    const line = (a: [number, number], b: [number, number]) => {
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    };

    const labels: Array<[number, string]> = [
      [0.285, 'axis'],
      [0.385, 'proportion'],
      [0.462, 'balance'],
      [0.57, 'plane'],
    ];
    for (const [v, text] of labels) {
      line(pt(0.55, v), pt(0.86, v));
      ctx.font = `italic ${15 * dpr}px "Instrument Serif", serif`;
      const pos = pt(0.865, v + 0.008);
      ctx.fillText(text, pos[0], pos[1]);
    }

    ctx.setLineDash([4 * dpr, 6 * dpr]);
    line(pt(0.618, 0.05), pt(0.618, 0.62));
    line(pt(0.7, 0.05), pt(0.7, 0.62));
    ctx.setLineDash([]);

    const center = pt(0.7, 0.3);
    ctx.beginPath();
    ctx.arc(center[0], center[1], 0.3 * m.h, 0, 2 * Math.PI);
    ctx.stroke();

    let radius = 0.24 * m.h;
    let cx = center[0];
    let cy = pt(0.7, 0.285)[1];
    let ang = Math.PI;
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      ctx.arc(cx, cy, radius, ang, ang + Math.PI / 2);
      cx += Math.cos(ang + Math.PI / 2) * radius * (1 - 1 / 1.618);
      cy += Math.sin(ang + Math.PI / 2) * radius * (1 - 1 / 1.618);
      radius /= 1.618;
      ang += Math.PI / 2;
    }
    ctx.stroke();
    ctx.font = `italic ${17 * dpr}px "Instrument Serif", serif`;
    const phiPos = pt(0.745, 0.215);
    ctx.fillText('1.618', phiPos[0], phiPos[1]);
    ctx.restore();
  }

  private updateField(): void {
    const { FW, FH, W, H, fvx, fvy, fh, fp, tmp, fbuf, gl } = this;
    if (!gl) return;
    const total = FW * FH;
    const cellW = W / FW;
    const cellH = H / FH;

    for (let i = 0; i < total; i++) {
      fvx[i] *= 0.915;
      fvy[i] *= 0.915;
      fh[i] *= 0.955;
      fp[i] *= 0.9982;
    }

    const ptr = this.ptr;
    if (ptr && (ptr.dx || ptr.dy) && !this.over) {
      const dist = Math.hypot(ptr.dx, ptr.dy);
      const R = 150;
      const sigma = 60;
      const x0 = Math.max(0, Math.floor((ptr.x - R) / cellW));
      const x1 = Math.min(FW - 1, Math.ceil((ptr.x + R) / cellW));
      const y0 = Math.max(0, Math.floor((ptr.y - R) / cellH));
      const y1 = Math.min(FH - 1, Math.ceil((ptr.y + R) / cellH));

      for (let iy = y0; iy <= y1; iy++) {
        for (let ix = x0; ix <= x1; ix++) {
          const rx = (ix + 0.5) * cellW - ptr.x;
          const ry = (iy + 0.5) * cellH - ptr.y;
          const d = Math.hypot(rx, ry) + 0.01;
          if (d > R) continue;
          const w = Math.exp(-(d * d) / (2 * sigma * sigma));
          const idx = iy * FW + ix;
          fvx[idx] += (0.55 * ptr.dx + (rx / d) * dist * 0.45) * w;
          fvy[idx] += (0.55 * ptr.dy + (ry / d) * dist * 0.45) * w;
          fh[idx] = Math.min(1, fh[idx] + w * Math.min(1, dist / 14) * 0.5);
        }
      }
      ptr.dx = 0;
      ptr.dy = 0;
    }

    for (const arr of [fvx, fvy]) {
      for (let iy = 0; iy < FH; iy++) {
        for (let ix = 0; ix < FW; ix++) {
          const idx = iy * FW + ix;
          const l = ix > 0 ? arr[idx - 1] : arr[idx];
          const r = ix < FW - 1 ? arr[idx + 1] : arr[idx];
          const u = iy > 0 ? arr[idx - FW] : arr[idx];
          const d = iy < FH - 1 ? arr[idx + FW] : arr[idx];
          tmp[idx] = 0.6 * arr[idx] + 0.1 * (l + r + u + d);
        }
      }
      arr.set(tmp);
    }

    for (let i = 0; i < total; i++) {
      fbuf[4 * i] = 255 * clamp((fvx[i] / 42) * 0.5 + 0.5, 0, 1);
      fbuf[4 * i + 1] = 255 * clamp((fvy[i] / 42) * 0.5 + 0.5, 0, 1);
      fbuf[4 * i + 2] = 255 * clamp(fh[i], 0, 1);
      fbuf[4 * i + 3] = 255 * clamp(fp[i], 0, 1);
    }

    gl.bindTexture(gl.TEXTURE_2D, this.texF);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, FW, FH, gl.RGBA, gl.UNSIGNED_BYTE, fbuf);
  }

  frame(): void {
    const gl = this.gl;
    if (!gl) return;
    const c = (performance.now() - this.t0) / 1000;
    if (this.introT0 == null) this.introT0 = c;

    const intro = this.reducedMotion ? 1 : clamp((c - this.introT0) / 1.9, 0, 1);
    const autoIdle = performance.now() - this.lastMove > 2600;
    const isAuto = !this.inside || autoIdle;

    let tx: number;
    let ty: number;
    let targetScale: number;
    if (this.ptr && !isAuto) {
      tx = this.ptr.x;
      ty = this.ptr.y;
      targetScale = this.over ? 0 : 1;
    } else if (isAuto) {
      tx = this.focus[0] + this.o.auto[0] * Math.sin(0.45 * c);
      ty = this.focus[1] + this.o.auto[1] * Math.sin(0.71 * c + 0.6);
      targetScale = intro > 0.6 ? 1 : 0;
    } else {
      tx = this.lens.x;
      ty = this.lens.y;
      targetScale = 0;
    }
    if (this.navOver) {
      tx = this.lens.x;
      ty = this.lens.y;
      targetScale = 0;
    }

    const lens = this.lens;
    lens.px = lens.x;
    lens.py = lens.y;
    lens.x += (tx - lens.x) * 0.24;
    lens.y += (ty - lens.y) * 0.24;
    lens.vx = 0.7 * lens.vx + 0.3 * (lens.x - lens.px);
    lens.vy = 0.7 * lens.vy + 0.3 * (lens.y - lens.py);
    lens.sv += 0.16 * (targetScale - lens.s);
    lens.sv *= 0.7;
    lens.s = clamp(lens.s + lens.sv, 0, 1.4);
    lens.blur = 0;
    this.btnK += 0.12 * ((this.btn ? 1 : 0) - this.btnK);
    this.updateField();

    const secRect = this.sec.getBoundingClientRect();
    const scrollK = this.reducedMotion ? 0 : clamp(-secRect.top / Math.max(1, secRect.height), 0, 1);

    gl.viewport(0, 0, this.c.width, this.c.height);
    gl.clearColor(11 / 255, 10 / 255, 13 / 255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const P = this.P;
    gl.useProgram(P.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    const bindAttr = (name: string, size: number, offset: number) => {
      const loc = gl.getAttribLocation(P.p, name);
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 20, offset);
      }
    };
    bindAttr('a_pos', 2, 0);
    bindAttr('a_lum', 1, 8);
    bindAttr('a_seed', 1, 12);
    bindAttr('a_kind', 1, 16);

    gl.uniform2f(P.u.u_res, this.W, this.H);
    gl.uniform1f(P.u.u_dpr, this.dpr);
    gl.uniform1f(P.u.u_time, this.reducedMotion ? 0 : c);
    gl.uniform1f(P.u.u_intro, intro);
    gl.uniform1f(P.u.u_scroll, scrollK);
    gl.uniform1f(P.u.u_gb, this.gb);
    gl.uniform1f(P.u.u_gg, this.gg);
    gl.uniform1f(P.u.u_btnK, this.btnK);
    gl.uniform4f(P.u.u_btn, ...(this.btn ?? ([0, 0, 0, 0] as const)));
    gl.uniform3f(P.u.u_shock, ...this.shock);
    gl.uniform1i(P.u.u_var, this.v);
    gl.uniform4fv(P.u.u_txt, new Float32Array(16).map((_, i) => this.txt[i] || 0));
    gl.uniform1i(P.u.u_ntxt, this.txt.length / 4);
    gl.uniform3f(P.u.u_c1, ...C1);
    gl.uniform3f(P.u.u_c2, ...C2);
    gl.uniform3f(P.u.u_ink, ...INK);
    gl.uniform2f(P.u.u_focus, ...this.focus);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texF);
    gl.uniform1i(P.u.u_field, 0);
    gl.drawArrays(gl.POINTS, 0, this.n);

    const Lp = this.Lp;
    gl.useProgram(Lp.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.tri);
    const triLoc = gl.getAttribLocation(Lp.p, 'a_p');
    if (triLoc >= 0) {
      gl.enableVertexAttribArray(triLoc);
      gl.vertexAttribPointer(triLoc, 2, gl.FLOAT, false, 0, 0);
    }
    const mobileScale = this.W < 760 ? 0.7 : 1;
    gl.uniform2f(Lp.u.u_res, this.c.width, this.c.height);
    gl.uniform1f(Lp.u.u_dpr, this.dpr);
    gl.uniform1f(Lp.u.u_time, c);
    gl.uniform1f(Lp.u.u_mag, this.o.lens.mag);
    gl.uniform2f(Lp.u.u_fm, 2 * this.c.height, 3 * this.c.height);
    gl.uniform1f(Lp.u.u_blur, lens.blur);
    gl.uniform1f(Lp.u.u_full, this.full);
    gl.uniform4f(
      Lp.u.u_lens,
      lens.x * this.dpr,
      lens.y * this.dpr,
      this.o.lens.r * this.dpr * mobileScale,
      lens.s * (1 - scrollK),
    );
    gl.uniform2f(Lp.u.u_vel, lens.vx * this.dpr, lens.vy * this.dpr);
    gl.uniform2f(Lp.u.u_half, 0, 0);
    gl.uniform1i(Lp.u.u_shape, 0);
    gl.uniform3f(Lp.u.u_c1, ...C1);
    gl.uniform3f(Lp.u.u_c2, ...C2);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.texS);
    gl.uniform1i(Lp.u.u_sharp, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy(): void {
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
    const gl = this.gl;
    if (gl) {
      gl.deleteBuffer(this.vbo);
      gl.deleteBuffer(this.tri);
      gl.deleteTexture(this.texF);
      gl.deleteTexture(this.texS);
      gl.deleteProgram(this.P.p);
      gl.deleteProgram(this.Lp.p);
      const lose = gl.getExtension('WEBGL_lose_context');
      lose?.loseContext();
    }
    this.gl = null;
  }
}
