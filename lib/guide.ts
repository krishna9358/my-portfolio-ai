/**
 * How Epoch moves and talks.
 *
 * The page keeps "seats" for him. Every frame he works out which seat is in
 * view, springs over to it, docks inside it (so he scrolls with the page rather
 * than chasing it) and says that seat's line. With no seat in view he waits in
 * the header. Lines are pre-recorded; words light up on the recording's timings,
 * or on an even beat when sound is off.
 */
import { lines, quips, quips2, shouts, type Line } from '@/content/site';
import { mountHead, type Act, type Head } from './head';
import { hoverTicks, sfx } from './sfx';

const BOX = 280, FIT = 1.5; // the head fills about 1/1.6 of its canvas
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
type Place = { key: string; x: number; y: number; s: number; dock?: HTMLElement };
type Clip = { ms: number; words: number[]; level: string };

export function fillWords(el: HTMLElement, text: string, said = false) {
  el.replaceChildren(...text.split(' ').flatMap((w, i) => {
    const s = document.createElement('span'); s.textContent = w; if (said) s.className = 'said';
    return i ? [document.createTextNode(' '), s] : [s];
  }));
  el.dataset.line = text;
}

export class Guide {
  head: Head; private body: HTMLElement; private home: HTMLElement;
  private seats: HTMLElement[] = [];
  private p = { x: 0, y: 0, s: 100, vx: 0, vy: 0, vs: 0 };
  private key = ''; private flying = false; private docked: HTMLElement | null = null; private placed = false;
  private token = 0; talking = false; private at = ''; private heard = new Set<string>(); private timer = 0;
  private clips: Record<string, Clip> = {}; private audio = new Audio(); private unlocked = false; private bubble = 0; private scrolledAt = 0; private cueState = '';
  private cut = new Map<string, number>(); private resumes = 0; private told: Record<string, number> = {};
  private asleep = false; private naps = 0; private bitAt = 20000; private bit = 0; private busy = false;
  private current: { line: Line; from: number } | null = null; private skipHint = 0;
  voice = true; menuOpen = false; stage: null | (() => Place) = null; live = false;
  private lastActive = performance.now(); private nudged = new Set<string>(); private prev = { x: 0, y: 0, key: '' };
  private raf = 0; private last = 0; private off: (() => void)[] = [];

  constructor(private el: HTMLElement) {
    this.home = el.parentElement!; this.body = el.querySelector('button')!;
    this.head = mountHead(el.querySelector('canvas')!);
    try { this.voice = localStorage.getItem('epoch-voice') !== '0'; } catch {}
    fetch('/voice/manifest.json').then((r) => (r.ok ? r.json() : {})).then((m) => { this.clips = m; }).catch(() => {});
    const on = (t: EventTarget, e: string, f: (e: any) => void, o?: AddEventListenerOptions) => { t.addEventListener(e, f, o); this.off.push(() => t.removeEventListener(e, f, o)); };
    for (const e of ['click', 'keydown', 'touchend']) on(window, e, () => this.unlock(), { passive: true });
    for (const e of ['scroll', 'pointermove', 'keydown', 'touchstart']) on(window, e, () => { this.lastActive = performance.now(); }, { passive: true });
    on(window, 'scroll', () => { this.scrolledAt = performance.now(); }, { passive: true });
    on(this.body, 'click', () => this.poke());
    on(window, 'epoch:quip', (e) => { const n = (this.told[e.detail] = (this.told[e.detail] ?? -1) + 1); this.aside('builds', (n % 2 ? quips2 : quips)[e.detail]); });
    on(window, 'epoch:shout', (e) => this.aside('dial', shouts[e.detail]));
    this.off.push(hoverTicks()); this.refresh(); this.syncUi();
    this.raf = requestAnimationFrame(this.frame);
  }

  destroy() { cancelAnimationFrame(this.raf); this.off.forEach((f) => f()); this.audio.pause(); this.token++; this.home.append(this.el); this.head.destroy(); }
  /** Call after the page changes: the seats are new. */
  refresh() { this.home.append(this.el); this.docked = null; this.seats = [...document.querySelectorAll<HTMLElement>('[data-seat]')]; this.at = ''; this.key = ''; }

  // ── sound ────────────────────────────────────────────────────────────────
  private unlock() {
    if (this.unlocked) return; this.unlocked = true; sfx.unlock();
    const c = this.current;
    if (c && this.voice && this.clips[c.line.id]) { const t = (performance.now() - c.from) / 1000; this.audio.src = `/voice/${c.line.id}.mp3#t=${t.toFixed(2)}`; this.audio.play().catch(() => {}); }
    this.syncUi();
  }
  /** Sound back on from the header: a small fanfare, and he says so if he is free. */
  greet() { this.unlock(); sfx.jingle(); /* never over the section's own line */ const free = () => !this.talking || (!!this.current && this.current.line !== lines[this.at]); if (!this.live || !free()) return; setTimeout(() => { if (this.voice && free()) this.remark(lines.sound, true); }, 520); }
  setVoice(on: boolean) { this.voice = on; try { localStorage.setItem('epoch-voice', on ? '1' : '0'); } catch {} if (!on) this.audio.pause(); this.syncUi(); }
  private syncUi() {
    dispatchEvent(new CustomEvent('epoch:voice', { detail: { on: this.voice, ask: this.live && this.voice && !this.unlocked } }));
  }

  // ── talking ──────────────────────────────────────────────────────────────
  hush() { if (this.current?.line.aloud) dispatchEvent(new CustomEvent('epoch:read')); this.token++; this.talking = false; this.current = null; this.audio.pause(); this.head.talk(false); }
  /** `skip`: start at this word, for a line that was cut off. */
  async say(line: Line, el: HTMLElement | null, skip = 0): Promise<boolean> {
    if (!el) return false;
    this.hush(); const id = this.token; const ok = () => id === this.token;
    if (el.dataset.line !== line.say) fillWords(el, line.say);
    const words = [...el.querySelectorAll('span')]; words.forEach((w, i) => w.classList.toggle('said', i < skip));
    const lead = line.aloud && !reduced() ? line.aloud.split(' ').length : 0; // words he reads off the page before his own
    el.classList.toggle('on', !lead); this.talking = true;
    if (line.look && !lead) this.head.express(line.look, 1700);
    if (reduced()) { words.forEach((w) => w.classList.add('said')); this.talking = false; return true; }
    await wait(lead ? 640 : 140); if (!ok()) return false;
    const clip = this.clips[line.id], off = skip ? Math.max(0, (clip?.words[skip] ?? skip * 175) - 50) : 0; let from = performance.now() - off;
    if (clip && this.voice && this.unlocked) {
      this.audio.src = `/voice/${line.id}.mp3${off ? `#t=${(off / 1000).toFixed(2)}` : ''}`; this.audio.volume = 1;
      await Promise.race([this.audio.play().catch(() => {}), wait(700)]); if (!ok()) { return false; }
      from = performance.now() - off;
    }
    this.current = { line, from }; this.head.talk(true); if (!skip && ['present', 'talk', 'contact', 'sound', 'about'].includes(line.id)) this.head.wave();
    const time = (i: number) => clip?.words[i] ?? i * (lead ? 260 : 175), total = clip?.ms ?? time(lead + words.length) + 250;
    if (lead) dispatchEvent(new CustomEvent('epoch:read', { detail: { from, at: Array.from({ length: lead }, (_, i) => time(i)) } }));
    for (let i = skip; i < words.length; i++) {
      await wait(Math.max(0, time(lead + i) - (performance.now() - from))); if (!ok()) return false;
      if (lead && !i) { el.classList.add('on'); if (line.look) this.head.express(line.look, 1700); }
      words[i].classList.add('said');
    }
    await wait(Math.max(0, total - (performance.now() - from))); if (!ok()) return false;
    this.talking = false; this.current = null; this.head.talk(false);
    if (this.live && !this.menuOpen) { this.head.nod(); this.head.lookToward(0, 1, 1300); } // your turn
    return true;
  }
  /** Something extra, said from the seat he is already in, only if he is free. */
  private aside(seat: string, line?: Line) {
    if (this.at === 'perch' && seat === 'builds' && line) { this.fromPerch(line); return; }
    if (!line || this.at !== seat || !this.heard.has(seat) || (this.talking && !this.current?.line.id.startsWith('shout') && !this.current?.line.id.startsWith('quip'))) return;
    this.say(line, this.seat(seat)?.querySelector('[data-say]') ?? null);
  }
  /** Up in the header there is no seat to write in, so his words drop below it. */
  private get perchSay() { return document.querySelector<HTMLElement>('[data-perch-say]'); }
  private fromPerch(line: Line) {
    const el = this.perchSay; clearTimeout(this.bubble);
    this.say(line, el).then((done) => { if (done) this.bubble = window.setTimeout(() => el?.classList.remove('on'), reduced() ? 5000 : 1800); });
  }
  private poke() {
    if (!this.live) return; if (this.asleep) this.wakeUp(false); this.stopBit(); const l = lines[this.head.change()]; sfx.pop(); sfx.whoosh(0.35); this.head.hop(3.2); setTimeout(() => this.remark(l, true), 420);
  }
  /** Says something from wherever he is: his seat, the menu, or up in the header. */
  private remark(line: Line, over = false) {
    if (this.talking && !over) return;
    if (this.at === 'perch' && !this.menuOpen) { this.fromPerch(line); return; }
    const el = this.menuOpen ? document.querySelector<HTMLElement>('[data-menu-say]') : this.seat(this.at)?.querySelector<HTMLElement>('[data-say]') ?? null;
    this.say(line, el);
  }

  // ── moving ───────────────────────────────────────────────────────────────
  private seat(id: string) { return this.seats.find((s) => s.dataset.seat === id); }
  private rect(e: Element | null | undefined, key: string, k = FIT): Place | null {
    const r = e?.getBoundingClientRect(); return r?.width ? { key, x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.width * k } : null;
  }
  private choose(): Place {
    if (this.menuOpen) { const m = this.rect(document.querySelector('[data-menu-spot]'), 'menu'); if (m) return m; }
    if (this.stage) return this.stage();
    let best: Place | null = null, near = 1e9;
    for (const s of this.seats) {
      const spot = s.querySelector<HTMLElement>('[data-spot]'); const r = this.rect(spot, s.dataset.seat!); if (!r || !spot) continue;
      const top = r.y - r.s / 2; const same = this.at === s.dataset.seat && this.docked === spot;
      const inView = same ? r.y > 26 && r.y < innerHeight + 10 : top > 46 && r.y + r.s / 2 < innerHeight - 4; if (!inView) continue;
      const d = Math.abs(r.y - innerHeight * 0.42) - (same ? 60 : 0); if (d < near) { near = d; best = { ...r, dock: spot }; }
    }
    if (best) return best;
    return this.rect(document.querySelector('[data-perch]'), 'perch', 1.45) ?? { key: 'perch', x: innerWidth / 2 + 96, y: 32, s: 56 };
  }
  private write() { this.el.style.transform = `translate3d(${(this.p.x - BOX / 2).toFixed(1)}px,${(this.p.y - BOX / 2).toFixed(1)}px,0) scale(${(this.p.s / BOX).toFixed(4)})`; }
  private dock(to: HTMLElement | null, s = 0) {
    if (to) { if (this.docked !== to) { this.docked = to; to.append(this.el); this.el.classList.add('docked'); } this.el.style.transform = `translate(-50%,-50%) scale(${(s / BOX).toFixed(4)})`; }
    else if (this.docked) { this.docked = null; this.home.append(this.el); this.el.classList.remove('docked'); this.write(); }
  }
  private frame = (ms: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min((ms - this.last) / 1000, 1 / 30) || 1 / 60; this.last = ms;
    if (!this.live && !this.stage) return;
    const to = this.choose(), p = this.p;
    if (to.key !== this.key) {
      this.arrive(to.key);
      if (this.key && this.placed && !reduced()) { this.flying = true; this.head.hop(1.8); p.vy -= Math.min(700, Math.hypot(to.x - p.x, to.y - p.y) * 1.3); }
      this.key = to.key; document.documentElement.toggleAttribute('data-perched', to.key === 'perch');
    }
    // the target may itself be moving (a scrolling seat): spring relative to it
    const same = this.prev.key === to.key, mx = same ? (to.x - this.prev.x) / dt : 0, my = same ? (to.y - this.prev.y) / dt : 0;
    this.prev = { x: to.x, y: to.y, key: to.key };
    if (!this.flying || !this.placed) {
      Object.assign(p, { x: to.x, y: to.y, s: to.s, vx: 0, vy: 0, vs: 0 }); this.placed = true; this.head.setTravel(0, 0);
      if (to.dock) this.dock(to.dock, to.s); else { this.dock(null); this.write(); }
    } else {
      this.dock(null);
      for (let i = 0; i < 2; i++) { const h = dt / 2;
        p.vx += ((to.x - p.x) * 175 - (p.vx - mx) * 21) * h; p.x += p.vx * h; p.vy += ((to.y - p.y) * 175 - (p.vy - my) * 21) * h; p.y += p.vy * h; p.vs += ((to.s - p.s) * 130 - p.vs * 21) * h; p.s += p.vs * h; }
      this.head.setTravel(p.vx - mx, p.vy - my); this.write();
      if (Math.hypot(to.x - p.x, to.y - p.y) < 5 && Math.hypot(p.vx - mx, p.vy - my) < 150) { this.flying = false; this.head.land(); sfx.tick(); }
    }
    this.watch(ms); this.lips(); this.cue(ms);
  };
  /** Opens his mouth as far as the recording is loud at this moment. */
  private lips() {
    const c = this.current, clip = c && this.clips[c.line.id]; if (!c || !clip || !this.talking) return;
    this.head.voice(Number(clip.level[Math.floor((performance.now() - c.from) / 40)] ?? 0) / 9);
  }
  /** The pill at the foot of the page: "Listen" (or "Read", with sound off) while he talks, then "Scroll". */
  private cue(ms: number) {
    const el = document.querySelector<HTMLElement>('[data-cue]'); if (!el) return;
    const left = document.documentElement.scrollHeight - innerHeight - scrollY, c = this.current;
    const state = !this.live || this.menuOpen ? 'off' : this.talking ? 'listen' : left > 160 && !this.flying && ms - this.scrolledAt > 650 && (this.at === 'perch' || this.heard.has(this.at) || this.seat(this.at)?.dataset.wait === '1') ? 'scroll' : 'off';
    if (c && state === 'listen') el.style.setProperty('--p', Math.min(1, (ms - c.from) / (this.clips[c.line.id]?.ms ?? c.line.say.split(' ').length * 175 + 250)).toFixed(3));
    const skip = state === 'listen' && ms < this.skipHint; el.toggleAttribute('data-skip', skip);
    const key = state + skip + (this.voice && this.unlocked); if (key === this.cueState) return; this.cueState = key;
    if (state === 'listen') { if (!c) el.style.setProperty('--p', '0'); el.querySelector('[data-cue-text]')!.textContent = skip ? 'Skip' : this.voice && this.unlocked ? 'Listen' : 'Read'; } else if (state === 'scroll') el.querySelector('[data-cue-text]')!.textContent = 'Scroll';
    el.dataset.state = state;
  }
  /** Someone scrolled while the page is held for a reading: the pill offers the way out. */
  offerSkip() { this.skipHint = performance.now() + 1800; }
  /** Where a tap on the pill goes: his next stop, or most of a screen if that is further, so nothing gets skipped. */
  nextStop() {
    const reach = innerHeight * (this.seat(this.at)?.dataset.wait === '1' ? 0.6 : 0.85);
    const ahead = this.seats.filter((s) => s.dataset.seat !== this.at).map((s) => s.querySelector('[data-spot]')!.getBoundingClientRect()).filter((r) => r.width).map((r) => r.top + r.height / 2 - innerHeight * 0.42).filter((d) => d > innerHeight * 0.12);
    return scrollY + Math.min(reach, ...ahead, document.documentElement.scrollHeight - innerHeight - scrollY);
  }
  /** Just decided on a new place: stop the old line, and start the new one once he has landed. */
  private arrive(key: string) {
    clearTimeout(this.timer); clearTimeout(this.bubble); this.perchSay?.classList.remove('on');
    if (this.stage) return;
    if (this.at && this.at !== key) { this.stopBit(); this.remember(); const old = this.seat(this.at)?.querySelector<HTMLElement>('[data-say]'); if (this.talking) this.hush(); if (old) { const l = lines[this.at]; if (this.heard.has(this.at)) setTimeout(() => l && fillWords(old, l.say, true), 300); } }
    this.at = key;
    if (key === 'menu') { this.say(lines.menu, document.querySelector('[data-menu-say]')); return; }
    if (key === 'perch') return;
    const go = () => {
      if (this.at !== key) return; const s = this.seat(key), el = s?.querySelector<HTMLElement>('[data-say]'); if (!s || !el) return;
      if (this.flying || s.dataset.wait === '1') { this.timer = window.setTimeout(go, 90); return; }
      const line = lines[key]; if (!line) return;
      if (this.heard.has(key)) { el.classList.add('on'); fillWords(el, line.say, true); this.head.express(line.look ?? 'happy', 900); return; }
      const done = (ok: boolean) => { if (ok) { this.heard.add(key); this.lastActive = performance.now(); } };
      const at = this.cut.get(key); this.cut.delete(key); this.preload(key);
      if (at === undefined || reduced()) { this.say(line, el).then(done); return; }
      if (this.resumes++ > 3) { this.say(line, el, at).then(done); return; }
      this.say(lines[this.resumes % 2 ? 'resume1' : 'resume2'], el).then((ok) => { if (ok && this.at === key) this.say(line, el, at).then(done); });
    };
    this.timer = window.setTimeout(go, 120);
  }
  /** Leaving mid-line: note the sentence he was in, so he can pick it up when the visitor comes back. */
  private remember() {
    const c = this.current; if (!c || c.line !== lines[this.at] || c.line.aloud) return; const clip = this.clips[c.line.id], t = performance.now() - c.from, ws = c.line.say.split(' ');
    let n = 0; while (n < ws.length && (clip?.words[n] ?? n * 175) <= t) n++; if (n < 4) return; let from = 0; for (let i = 1; i < n; i++) if (/[.!?…]”?$/.test(ws[i - 1])) from = i; this.cut.set(this.at, from);
  }
  /** Fetch what he says next, so it starts the moment he lands. */
  private preload(key: string) { const n = this.seats[this.seats.findIndex((s) => s.dataset.seat === key) + 1]?.dataset.seat; if (n && this.voice && this.unlocked) fetch(`/voice/${lines[n]?.id}.mp3`, { priority: 'low' } as RequestInit).catch(() => {}); }
  private stopBit() { if (this.busy) { this.busy = false; this.head.act(''); } }
  /** Nobody is scrolling, so he finds something to do. */
  private habit() {
    const n = (['chai', 'dance', 'docs', 'selfie'] as Act[])[this.bit++ % 4]; this.busy = true; this.head.act(n, n === 'dance' ? 4000 : 5200); setTimeout(() => { this.busy = false; }, 5400);
    const later = (ms: number, f: () => void) => setTimeout(() => { if (this.busy) f(); }, ms);
    const quiet = this.at === 'perch'; // someone is reading
    if (n === 'dance') { if (!quiet) { sfx.groove(); later(2000, () => sfx.groove()); } this.head.express('happy', 4000); return; }
    if (n === 'docs') { this.head.lookToward(0, 0.75, 5000); if (!quiet) { sfx.page(); later(3400, () => sfx.page()); } }
    if (n === 'chai' && !quiet) later(1300, () => sfx.sip());
    if (n === 'selfie') { this.head.lookToward(0.8, -0.3, 1900); later(1150, () => { if (!quiet) sfx.shutter(); this.head.express('wink', 1500); }); }
    if (this.at !== 'perch') later(n === 'selfie' ? 1500 : 600, () => this.remark(lines[n]));
  }
  private wakeUp(say = true) {
    this.asleep = false; this.head.sleep(false); this.head.express('surprised', 1200); this.head.hop(3); sfx.pop(); this.bitAt = 20000; const at = this.at;
    if (say && this.naps++ < 2 && at !== 'perch') setTimeout(() => { if (this.at === at && !this.talking && !this.flying) this.remark(lines.wake); }, 450);
  }
  private watch(ms: number) {
    const s = this.seat(this.at), sel = s?.dataset.watch;
    if (sel && !this.flying && !this.busy) { const r = document.querySelector(sel)?.getBoundingClientRect(); if (r) this.head.lookToward(Math.max(-1, Math.min(1, (r.left + r.width / 2 - this.prev.x) / 320)), Math.max(-1, Math.min(1, (r.top + r.height / 2 - this.prev.y) / 320)), 220); }
    const idle = ms - this.lastActive;
    if (idle < 400) { if (this.asleep) this.wakeUp(); this.bitAt = 20000; if (this.busy && ms - this.scrolledAt < 60) this.stopBit(); }
    if (!this.live || this.talking || this.flying || this.menuOpen || this.busy || reduced() || (!this.heard.has(this.at) && this.at !== 'perch')) return;
    if (idle > 58000) { if (!this.asleep) { this.asleep = true; this.head.sleep(true); } return; }
    if (s && idle > 11000 && s.dataset.nudge === '1' && !this.nudged.has(this.at) && this.nudged.size < 3) { const l = [lines.idle, lines.idle2, lines.idle3][this.nudged.size]; this.nudged.add(this.at); this.head.lookToward(0, 1, 1500); this.say(l, s.querySelector('[data-say]')); return; }
    if (idle > this.bitAt) { this.bitAt = idle + 12500; this.habit(); }
  }
  show() { this.el.hidden = false; }
  begin() { this.stage = null; this.live = true; this.show(); this.key = this.key || ''; this.syncUi(); }
}

let instance: Guide | null = null; let waiting: ((g: Guide) => void)[] = [];
export const setGuide = (g: Guide | null) => { instance = g; (window as unknown as { __epoch: Guide | null }).__epoch = g; if (g) { waiting.forEach((f) => f(g)); waiting = []; } };
export const getGuide = () => instance;
export const whenGuide = () => new Promise<Guide>((r) => (instance ? r(instance) : waiting.push(r)));
