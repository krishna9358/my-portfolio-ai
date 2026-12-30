/**
 * Liquid chrome, drawn by one small shader.
 *
 * Every piece of metal on the page (the intro window, the app tile, the ball,
 * the dial's knob, the button rims) shares a single WebGL context: each one is
 * drawn off screen in turn and copied into its own 2D canvas. Browsers cap how
 * many WebGL contexts a page may hold, so one per shape would not scale.
 */
export type MetalShape = {
  /** half width / half height / corner radius, as fractions of the canvas's short side */
  hw: number; hh: number; r: number;
  /** how much the outline breathes, 0..1 */
  wobble: number;
  /** stripes across the shape */
  rep: number;
  speed: number;
  /** 0..1: calms and darkens the metal so type can sit on it */
  dark: number;
};
type Item = { cv: HTMLCanvasElement; ctx: CanvasRenderingContext2D; s: MetalShape; seen: boolean; seed: number };

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uT, uWob, uRep, uSeed, uDark; uniform vec3 uBox; uniform vec2 uM;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
// one chrome stripe: slow dark-to-light, then a hard edge back to dark
float band(float x){x=fract(x);
  float up=smoothstep(0.02,.78,x); float v=mix(.06,1.,pow(up,.85));
  v=mix(v,.05,smoothstep(.9,.985,x));
  return v+.9*smoothstep(.0,.02,x)*smoothstep(.075,.035,x);}   // a thin bright line just past the edge
void main(){
  float m=min(uRes.x,uRes.y);
  vec2 p=(gl_FragCoord.xy-.5*uRes)/m;
  vec2 w=vec2(noise(p*2.4+uT*.35+uSeed),noise(p*2.4-uT*.3+9.+uSeed))-.5;
  vec2 q=p+w*uWob*.09;
  float d=box(q,uBox.xy,uBox.z);
  float px=1./m;
  float a=smoothstep(px,-px,d);
  if(a<=0.){gl_FragColor=vec4(0.);return;}
  float size=min(uBox.x,uBox.y);
  float depth=clamp(-d/size,0.,1.);              // 0 at the rim, 1 in the middle
  float dome=sqrt(1.-pow(1.-depth,2.));
  vec2 n=q/size;
  float flow=noise(n*.9-uM*.55+vec2(uT*.12,-uT*.09)+uSeed)*1.15+noise(n*1.9-uT*.07)*.35;
  float c=(n.x*.42+n.y*.9)*(.55-.22*dome)*uRep*.5+flow*1.05-dome*.55+uT*.05+dot(uM,vec2(.34,.5))*(.45+.55*dome);
  float ca=.011+.016*(1.-dome);                   // the rainbow on the hard edges
  vec3 col=vec3(band(c-ca),band(c),band(c+ca));
  col=mix(col,col*vec3(.86,.88,1.)+vec3(.02,.02,.05),.7);
  col=mix(col,vec3(dot(col,vec3(.33))),.28);
  col=mix(col,vec3(.93,.94,.98),.16*dome);
  col*=mix(.62,1.,smoothstep(0.,.16,depth));     // a dark rim so it holds on white
  col+=.35*smoothstep(.10,.03,abs(depth-.10))*smoothstep(-.2,1.,n.y);
  float under=uDark*smoothstep(1.35,.1,length((q-vec2(-uBox.x,uBox.y)*.45)/size));
  col=mix(col,col*.34+vec3(.03,.03,.05),under);
  gl_FragColor=vec4(col*a,a);
}`;

let gl: WebGLRenderingContext | null = null;
let glc: HTMLCanvasElement;
let u: Record<string, WebGLUniformLocation | null> = {};
const items = new Set<Item>();
let raf = 0;
let io: IntersectionObserver | null = null;

function init() {
  if (gl) return true;
  glc = document.createElement('canvas'); addEventListener('pointermove', point, { passive: true });
  gl = glc.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return false;
  const sh = (t: number, src: string) => { const s = gl!.createShader(t)!; gl!.shaderSource(s, src); gl!.compileShader(s); if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) console.warn('metal:', gl!.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  u = Object.fromEntries(['uRes', 'uT', 'uWob', 'uRep', 'uSeed', 'uBox', 'uDark', 'uM'].map((n) => [n, gl!.getUniformLocation(pr, n)]));
  return true;
}

function draw(it: Item, t: number) {
  const { cv, ctx, s } = it;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
  if (!w || !h || !gl) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  if (glc.width < w || glc.height < h) { glc.width = Math.max(glc.width, w); glc.height = Math.max(glc.height, h); }
  gl.viewport(0, 0, w, h);
  gl.uniform2f(u.uRes!, w, h); gl.uniform1f(u.uT!, t * s.speed); gl.uniform1f(u.uWob!, s.wobble);
  gl.uniform1f(u.uRep!, s.rep); gl.uniform1f(u.uSeed!, it.seed); gl.uniform1f(u.uDark!, s.dark); gl.uniform2f(u.uM!, mx, my); gl.uniform3f(u.uBox!, s.hw, s.hh, s.r);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(glc, 0, glc.height - h, w, h, 0, 0, w, h);
}

// the reflections lean toward the mouse, a little late, as if the room moved
let mx = 0, my = 0, tx = 0, ty = 0;
const point = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; tx = (e.clientX / innerWidth) * 2 - 1; ty = 1 - (e.clientY / innerHeight) * 2; };

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(ms: number) {
  raf = 0; mx += (tx - mx) * 0.07; my += (ty - my) * 0.07;
  for (const it of items) if (it.seen) draw(it, ms / 1000);
  if (!still() && [...items].some((i) => i.seen)) raf = requestAnimationFrame(loop);
}
const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };

export function addMetal(cv: HTMLCanvasElement, shape: Partial<MetalShape> = {}, seed = Math.random() * 20) {
  const s: MetalShape = { hw: 0.4, hh: 0.4, r: 0.12, wobble: 0.4, rep: 2.2, speed: 1, dark: 0, ...shape };
  const ctx = cv.getContext('2d');
  if (!ctx || !init()) return { shape: s, remove() {} };
  const it: Item = { cv, ctx, s, seen: false, seed };
  items.add(it);
  io ??= new IntersectionObserver((es) => {
    for (const e of es) for (const i of items) if (i.cv === e.target) i.seen = e.isIntersecting;
    wake();
  }, { rootMargin: '80px' });
  io.observe(cv);
  return { shape: s, remove() { items.delete(it); io?.unobserve(cv); } };
}
