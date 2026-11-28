// Feather Flight — tiny WebAudio sound engine. No audio files: every sound
// is a small oscillator phrase, created on the first user gesture.
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() { this.muted = !this.muted; return this.muted; }

  tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  jump() { this.tone(320, 0.14, 'sine', 0.1); this.tone(520, 0.12, 'sine', 0.08, 0.06); }
  gobble() {
    this.tone(180, 0.08, 'square', 0.07);
    this.tone(140, 0.08, 'square', 0.07, 0.09);
    this.tone(200, 0.1, 'square', 0.07, 0.18);
  }
  collect() { this.tone(880, 0.09, 'sine', 0.1); this.tone(1320, 0.12, 'sine', 0.08, 0.07); }
  hurt() { this.tone(160, 0.25, 'sawtooth', 0.14); this.tone(110, 0.3, 'sawtooth', 0.12, 0.1); }
  dash() { this.tone(600, 0.08, 'triangle', 0.09); this.tone(900, 0.1, 'triangle', 0.08, 0.05); }
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.11, i * 0.13));
  }
  caught() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.28, 'sawtooth', 0.1, i * 0.16));
  }
}
