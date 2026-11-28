// Synthesized interaction sounds via Web Audio — no audio files. Each piece
// action (lift, slide, place, capture, tap) is a short envelope on an oscillator
// and/or filtered noise. The context is created lazily on the first user gesture
// (browsers block audio until then).

type Ctor = typeof AudioContext;

export class ChessSound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  muted = false;

  private ensure() {
    if (this.ctx) return;
    const AC: Ctor | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.3;
    this.master.connect(this.ctx.destination);
    // One second of white noise, reused for clicks and slides.
    const buf = this.ctx.createBuffer(
      1,
      this.ctx.sampleRate,
      this.ctx.sampleRate,
    );
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
  }

  // Must be called from a user gesture to unlock audio.
  resume() {
    this.ensure();
    void this.ctx?.resume();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.3;
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType,
    slideTo?: number,
    gain = 1,
  ) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo)
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private noise(dur: number, cutoff: number, gain = 1, sweepTo?: number) {
    if (!this.ctx || !this.master || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(cutoff, t);
    if (sweepTo)
      lp.frequency.exponentialRampToValueAtTime(Math.max(60, sweepTo), t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(lp).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  lift() {
    if (this.muted) return;
    this.tone(520, 0.09, "sine", 780, 0.5);
    this.noise(0.04, 3000, 0.15);
  }

  slide() {
    if (this.muted) return;
    this.noise(0.16, 1400, 0.3, 500);
    this.tone(260, 0.14, "sine", 200, 0.25);
  }

  place() {
    if (this.muted) return;
    this.tone(190, 0.12, "triangle", 120, 0.6);
    this.noise(0.05, 2600, 0.3);
  }

  capture() {
    if (this.muted) return;
    this.noise(0.12, 1900, 0.5, 400);
    this.tone(220, 0.1, "square", 120, 0.4);
    this.tone(90, 0.18, "sine", 70, 0.5);
  }

  tap() {
    if (this.muted) return;
    this.tone(900, 0.05, "triangle", undefined, 0.35);
  }

  // Soft ascending arpeggio as a piece assembles from particles.
  chime() {
    if (this.muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      window.setTimeout(
        () => this.tone(f, 0.5, "sine", undefined, 0.22),
        i * 70,
      );
    });
  }

  // Airy noise sweep when particles scatter / morph.
  whoosh() {
    if (this.muted) return;
    this.noise(0.4, 600, 0.22, 2600);
  }
}
