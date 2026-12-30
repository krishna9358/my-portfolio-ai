/**
 * The glass row: panels slide under a lens that is clear in the middle and
 * melts into streaks and rainbow at both ends.
 *
 * All cards are painted once into an atlas texture. A single full-canvas
 * fragment shader then works out, for each pixel, which card it is looking at,
 * after bending the lookup. Nothing is re-uploaded while it moves.
 */
export type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
export type GlassOpts = {
  painters: Painter[];
  aspect: number;           // card width / height
  cardH: () => number;      // css px
  gap: () => number;        // css px between cards
  radius: number;           // corner radius, fraction of the card's short side
  clear?: number;           // half width of the undistorted middle, in card widths
  onChange?: (i: number) => void;
  onOpen?: (i: number) => void;
  drag?: boolean;
  /** tiles start tiny and grow into place each time the row comes into view */
  grow?: boolean;
  /** called after a sideways swipe on a trackpad settles */
  onSwipe?: () => void;
};

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes, uCard, uGrid, uCell; uniform float uPos, uStep, uN, uRad, uClear, uVel, uLod, uT, uIn;
uniform sampler2D uTex; out vec4 o;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec4 row(vec2 p){
  float s=p.x/uStep+uPos; float i=floor(s+.5);
  float k=1.-.12*clamp(abs(i-uPos),0.,1.);              // neighbours sit a little smaller
  float z=clamp(uIn*1.7-abs(i-uPos)*.3,0.,1.)-1.; k*=max(1.+2.3*z*z*z+1.3*z*z,.002);   // out past full size, then back
  vec2 l=vec2((s-i)*uStep,p.y)/k;
  float d=box(l,uCard*.5,uRad);
  float a=smoothstep(.9,-.9,d); if(a<=0.)return vec4(0.);
  float n=mod(i,uN); vec2 uv=clamp(l/uCard+.5,.004,.996); uv.y=1.-uv.y;
  vec2 cell=vec2(mod(n,uGrid.x),floor(n/uGrid.x));
  vec3 c=textureLod(uTex,(cell+uv*uCell)/uGrid,uLod).rgb;
  return vec4(c*a,a);
}
vec3 spectrum(float t){return clamp(vec3(1.5-abs(4.*t-.9),1.5-abs(4.*t-2.),1.5-abs(4.*t-3.1)),0.,1.);}
void main(){
  vec2 p=gl_FragCoord.xy-.5*uRes;
  float half_=uRes.x*.5, start=uCard.x*uClear;
  float x=abs(p.x), sg=sign(p.x);
  float e=clamp((x-start)/max(half_-start,1.),0.,1.);
  float k=e*e*(3.-2.*e);
  float bend=k*(1.+min(abs(uVel)*.6,.8));
  vec2 q=p;
  q.y*=1.-.13*bend*sin(e*3.4+.3)+.05*bend;
  float push=bend*bend*(half_-start)*.62;
  vec4 acc=vec4(0.); vec3 wsum=vec3(0.); float asum=0.;
  for(int i=0;i<18;i++){
    float t=(float(i)+.5)/18.;
    vec3 w=spectrum(t);
    float ripple=sin(q.y*.018+t*2.+uT*.6)*8.*bend;
    vec4 c=row(vec2(sg*(x-push*(.72+.62*t))+ripple*sg,q.y+(t-.5)*10.*bend));
    // the page behind is white, so lay each sample over white before splitting colours
    vec3 over=c.rgb+(1.-c.a);
    acc.rgb+=over*w; wsum+=w; acc.a+=c.a; asum+=1.;
  }
  vec3 col=acc.rgb/wsum;
  float fade=smoothstep(1.,.86,e);
  col=mix(vec3(1.),col,mix(fade,1.,.0));
  o=vec4(col,1.);
}`;

export function mountGlass(host: HTMLElement, opt: GlassOpts) {
  const n = opt.painters.length;
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y';
  host.append(cv);
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false });
  const api = { pos: 0, target: 0, go(d: number) { api.target = Math.round(api.target) + d; wake(); }, set(p: number) { api.target = p; wake(); }, repaint() {}, destroy() {} };
  if (!gl) return api;

  // atlas
  const cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
  const cw = opt.aspect >= 1.4 ? 896 : 640, ch = Math.round(cw / opt.aspect);
  const at = document.createElement('canvas'); at.width = cw * cols; at.height = ch * rows;
  const actx = at.getContext('2d')!;
  const tex = gl.createTexture();
  api.repaint = () => {
    opt.painters.forEach((p, i) => {
      actx.save(); actx.translate((i % cols) * cw, Math.floor(i / cols) * ch);
      actx.beginPath(); actx.rect(0, 0, cw, ch); actx.clip(); p(actx, cw, ch); actx.restore();
    });
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, at);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    wake();
  };

  const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn('glass:', gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (k: string) => gl.getUniformLocation(pr, k);
  const u = Object.fromEntries(['uRes', 'uCard', 'uGrid', 'uCell', 'uPos', 'uStep', 'uN', 'uRad', 'uClear', 'uVel', 'uLod', 'uT', 'uIn'].map((k) => [k, U(k)]));

  let drag: { x: number; from: number; moved: number } | null = null, swiping = 0, raf = 0, last = 0, seen = false, idx = 0, vel = 0, dead = false, grown = opt.grow && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1, big = false;
  const frame = (ms: number) => {
    raf = 0; if (dead) return;
    const dt = Math.min((ms - last) / 1000, 1 / 30) || 1 / 60; last = ms;
    if (grown < 1 && big) grown = Math.min(1, grown + dt / 1.15);
    const before = api.pos;
    api.pos += (api.target - api.pos) * (1 - Math.exp(-dt * (drag || swiping ? 22 : 6.5)));
    if (Math.abs(api.target - api.pos) < 0.0004) api.pos = api.target;
    vel += ((api.pos - before) / dt - vel) * 0.2;
    const now = ((Math.round(api.pos) % n) + n) % n;
    if (now !== idx) { idx = now; opt.onChange?.(idx); }
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    const w = Math.round(host.clientWidth * dpr), h = Math.round(host.clientHeight * dpr);
    if (w && h) {
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const H = opt.cardH() * dpr, W = H * opt.aspect;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.uRes, w, h); gl.uniform2f(u.uCard, W, H); gl.uniform2f(u.uGrid, cols, rows); gl.uniform2f(u.uCell, 1, 1);
      gl.uniform1f(u.uPos, api.pos); gl.uniform1f(u.uStep, W + opt.gap() * dpr); gl.uniform1f(u.uN, n);
      gl.uniform1f(u.uRad, Math.min(W, H) * opt.radius); gl.uniform1f(u.uClear, opt.clear ?? 0.62); gl.uniform1f(u.uVel, vel);
      gl.uniform1f(u.uLod, Math.max(0, Math.log2(cw / W))); gl.uniform1f(u.uT, ms / 1000); gl.uniform1f(u.uIn, grown);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (seen && !matchMedia('(prefers-reduced-motion: reduce)').matches) wake();
    else if (api.pos !== api.target) wake();
  };
  const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }, { rootMargin: '120px' });
  io.observe(host);
  const io2 = new IntersectionObserver(([e]) => { if (!opt.grow) return; if (e.intersectionRatio > 0.3) big = true; else if (!e.isIntersecting && grown) { big = false; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) grown = 0; } }, { threshold: [0, 0.35] }); io2.observe(host);
  const ro = new ResizeObserver(() => wake()); ro.observe(host);

  // drag to browse, tap to open
  const step = () => opt.cardH() * opt.aspect + opt.gap();
  const down = (e: PointerEvent) => { drag = { x: e.clientX, from: api.target, moved: 0 }; cv.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (!drag) return; const d = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(d)); api.target = drag.from - d / step(); wake(); };
  const up = (e: PointerEvent) => {
    if (!drag) return; const d = drag; drag = null;
    if (e.type === 'pointerup' && d.moved < 6) {
      const r = cv.getBoundingClientRect(); const off = Math.round((e.clientX - r.left - r.width / 2) / step());
      api.target = Math.round(d.from) + off; if (off === 0) opt.onOpen?.(idx);
    } else api.target = Math.round(api.target + vel * 0.08);
    wake();
  };
  // two fingers sideways on a trackpad; up and down still scrolls the page
  const wheel = (e: WheelEvent) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); e.stopPropagation(); api.target += e.deltaX / step(); wake();
    clearTimeout(swiping); swiping = window.setTimeout(() => { swiping = 0; api.target = Math.round(api.target); wake(); opt.onSwipe?.(); }, 130);
  };
  if (opt.drag !== false) {
    cv.addEventListener('wheel', wheel, { passive: false });
    cv.style.cursor = 'grab';
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }
  api.repaint();
  api.destroy = () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); io2.disconnect(); clearTimeout(swiping); ro.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); };
  return api;
}

/** Load an image and repaint once it is in. */
export function imagePainter(src: string, bg = '#eee', onload?: () => void): Painter {
  const im = new Image(); let ok = false; im.onload = () => { ok = true; onload?.(); }; im.src = src;
  return (c, w, h) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h); if (!ok) return;
    const s = Math.max(w / im.width, h / im.height); const iw = im.width * s, ih = im.height * s;
    c.drawImage(im, (w - iw) / 2, Math.min(0, (h - ih) / 2) * (ih > h * 1.05 ? 0.2 : 1), iw, ih);
  };
}
