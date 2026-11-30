import type { SfxName, SfxPort, SwitchProfileId } from './audio.types';
import { SWITCH_PROFILES } from './switchProfiles';

type Wave = OscillatorType;

/**
 * Efectos sintetizados con WebAudio, sin archivos (mismo enfoque que hockey-sound de Resoft).
 * Latencia mínima: un solo AudioContext y nodos efímeros por sonido.
 */
export class WebAudioSfx implements SfxPort {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private enabled = true;
  private profile: SwitchProfileId = 'blue';

  unlock(): void {
    if (!this.enabled) return;
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new Ctor({ latencyHint: 'interactive' });
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.8;
        this.master.connect(this.ctx.destination);
        this.noise = this.makeNoise(this.ctx);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null; // navegador sin WebAudio: el juego sigue en silencio
    }
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled) this.unlock();
  }

  setSwitchProfile(profile: SwitchProfileId): void {
    this.profile = profile;
  }

  play(name: SfxName, intensity = 1): void {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    const handlers: Record<SfxName, () => void> = {
      key: () => this.keyClick(intensity),
      crit: () => { this.keyClick(1.4); this.sweep(660, 1320, 0.16, 'square', 0.07); },
      combo: () => this.tone(520 + Math.min(intensity, 10) * 60, 0.08, 'triangle', 0.08),
      coin: () => { this.tone(988, 0.06, 'square', 0.05); this.tone(1319, 0.12, 'square', 0.05, 0.06); },
      buy: () => this.arp([523, 659, 784], 0.07, 'triangle', 0.09),
      denied: () => this.sweep(220, 140, 0.18, 'sawtooth', 0.06),
      nav: () => this.tone(740, 0.04, 'sine', 0.06),
      open: () => this.sweep(360, 720, 0.14, 'triangle', 0.07),
      close: () => this.sweep(620, 330, 0.12, 'triangle', 0.06),
      unlock: () => this.arp([392, 523, 784], 0.09, 'square', 0.06),
      reveal: () => this.arp([523, 659, 784, 1047], 0.11, 'triangle', 0.1),
      levelUp: () => this.arp([523, 659, 784, 1047, 1319], 0.1, 'square', 0.06),
      bugAlarm: () => [0, 0.22, 0.44].forEach((t) => this.sweep(880, 440, 0.18, 'square', 0.05, t)),
      toggle: () => this.tone(1046, 0.05, 'triangle', 0.07),
    };
    handlers[name]();
  }

  dispose(): void {
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }

  private keyClick(intensity: number): void {
    const p = SWITCH_PROFILES[this.profile];
    const jitter = 0.92 + Math.random() * 0.16; // evita el efecto «ametralladora»
    this.noiseBurst(p.thockHz * jitter, p.thockGain * intensity, p.decay);
    if (p.clickGain > 0) this.tone(p.clickHz * jitter, 0.018, 'square', p.clickGain * intensity);
  }

  private makeNoise(ctx: AudioContext): AudioBuffer {
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.2), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  private noiseBurst(freq: number, vol: number, dur: number): void {
    const c = this.ctx;
    if (!c || !this.noise || !this.master) return;
    const src = c.createBufferSource();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();
    const t = c.currentTime;
    src.buffer = this.noise;
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 1.2;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  private tone(freq: number, dur: number, wave: Wave, vol: number, delay = 0, to?: number): void {
    const c = this.ctx;
    if (!c || !this.master) return;
    const o = c.createOscillator();
    const g = c.createGain();
    const t = c.currentTime + delay;
    o.type = wave;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private sweep(from: number, to: number, dur: number, wave: Wave, vol: number, delay = 0): void {
    this.tone(from, dur, wave, vol, delay, to);
  }

  private arp(notes: number[], step: number, wave: Wave, vol: number): void {
    notes.forEach((f, i) => this.tone(f, step * 1.8, wave, vol, i * step));
  }
}
