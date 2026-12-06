// Synthesized sound effects — WebAudio oscillators/noise, no samples.
// All sounds are original procedurals (wiki/09 catalogs 125 retail events;
// we cover the gameplay-critical subset — full mapping is M9 polish).

export class GameAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private volume = 0.7;
  private lastPlay: Record<string, number> = {};

  /** Lazily create/resume the AudioContext (must be called from a gesture once). */
  private ensure(): AudioContext | null {
    if (typeof AudioContext === 'undefined') return null;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master) this.master.gain.value = this.volume;
  }

  /** Rate-limit identical sfx to avoid machine-gun noise. */
  private gate(key: string, ms: number): boolean {
    const now = performance.now();
    if (now - (this.lastPlay[key] ?? 0) < ms) return false;
    this.lastPlay[key] = now;
    return true;
  }

  private tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.08, slide = 0): void {
    const ctx = this.ensure(); if (!ctx || !this.master) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g); g.connect(this.master);
    o.start(); o.stop(ctx.currentTime + dur);
  }

  private noise(dur: number, vol = 0.12, lowpass = 1200): void {
    const ctx = this.ensure(); if (!ctx || !this.master) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lowpass;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start();
  }

  // ---- named events ----
  select() { if (this.gate('sel', 60)) this.tone(660, 0.05, 'square', 0.05); }
  move() { if (this.gate('mv', 120)) this.tone(440, 0.06, 'triangle', 0.05); }
  gather() { if (this.gate('ga', 200)) this.noise(0.08, 0.05, 3000); }
  build() { if (this.gate('bd', 300)) { this.tone(220, 0.1, 'square', 0.07); this.noise(0.12, 0.06, 800); } }
  research() { if (this.gate('rs', 500)) { this.tone(523, 0.12, 'sine', 0.07); setTimeout(() => this.tone(784, 0.15, 'sine', 0.07), 110); } }
  cast() { if (this.gate('cs', 200)) this.tone(330, 0.25, 'sawtooth', 0.05, 440); }
  hit() { if (this.gate('hit', 90)) this.noise(0.07, 0.09, 2000); }
  death() { if (this.gate('dd', 150)) this.tone(160, 0.3, 'sawtooth', 0.07, -110); }
  birth() { if (this.gate('br', 300)) { this.tone(523, 0.1, 'sine', 0.06); setTimeout(() => this.tone(659, 0.12, 'sine', 0.06), 100); } }
  error() { if (this.gate('er', 200)) this.tone(140, 0.15, 'square', 0.07); }
  fanfare(won: boolean): void {
    if (won) { this.tone(523, 0.2, 'triangle', 0.09); setTimeout(() => this.tone(659, 0.2, 'triangle', 0.09), 180); setTimeout(() => this.tone(784, 0.35, 'triangle', 0.1), 360); }
    else this.tone(220, 0.5, 'sawtooth', 0.08, -120);
  }
}
