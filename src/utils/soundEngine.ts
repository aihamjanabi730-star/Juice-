/**
 * Zero-dependency Web Audio synthesizer for subtle botanical glass chimes,
 * liquid transitions, ice clinks, and interface feedback.
 */

const STORAGE_KEY = 'solene-audio-muted';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'true') this.muted = true;
    } catch {
      // Ignore storage access errors in restricted iframes
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Browsers may block resume before first gesture
      });
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 0.6);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Subtle crystalline swoosh and harmonic chord tuned to each fruit flavor.
   */
  public playFlavorTransition(
    chordHz: number[],
    direction: 'next' | 'prev' | 'jump' = 'next',
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Gentle filtered breeze / liquid pour swoosh
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const startFreq = direction === 'prev' ? 1400 : 620;
    const endFreq = direction === 'prev' ? 620 : 1850;
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(endFreq, now + 0.34);
    filter.Q.setValueAtTime(2.6, now);

    const swooshGain = ctx.createGain();
    swooshGain.gain.setValueAtTime(0.0001, now);
    swooshGain.gain.linearRampToValueAtTime(0.032, now + 0.08);
    swooshGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

    noise.connect(filter);
    filter.connect(swooshGain);
    swooshGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.45);

    // Arpeggiated glass-harp chord
    const ordered = direction === 'prev' ? [...chordHz].reverse() : chordHz;
    ordered.slice(0, 3).forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const noteStart = now + 0.03 + i * 0.045;
      osc.frequency.setValueAtTime(freq, noteStart);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.linearRampToValueAtTime(0.042 - i * 0.008, noteStart + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(noteStart);
      osc.stop(noteStart + 0.7);
    });
  }

  /**
   * Delicate tap sound for pagination dots or quiet UI buttons.
   */
  public playSoftClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.06);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.03, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  /**
   * Rising or falling airy resonance when separating/assembling ingredients.
   */
  public playInspectToggle(isExpanding: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = isExpanding ? [440, 659.25, 987.77] : [783.99, 587.33, 392];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const t = now + idx * 0.05;
      osc.frequency.setValueAtTime(f, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.032, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  /**
   * Light crystalline ice clink for view reset or auto-rotate toggles.
   */
  public playIceClink(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [2280, 3120].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const start = now + idx * 0.025;
      osc.frequency.setValueAtTime(freq, start);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.018, start + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.18);
    });
  }

  /**
   * Subtle crisp liquid droplet / glass resonance when touching the glass or fruits.
   */
  public playSplashTap(baseHz = 523.25): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Gentle upward water droplet pitch chirp
    const drop = ctx.createOscillator();
    drop.type = 'sine';
    drop.frequency.setValueAtTime(baseHz * 0.85, now);
    drop.frequency.exponentialRampToValueAtTime(baseHz * 2.1, now + 0.075);

    const dropGain = ctx.createGain();
    dropGain.gain.setValueAtTime(0.0001, now);
    dropGain.gain.linearRampToValueAtTime(0.036, now + 0.008);
    dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    drop.connect(dropGain);
    dropGain.connect(ctx.destination);
    drop.start(now);
    drop.stop(now + 0.16);

    // Subtle crystalline glass ring harmonic
    const ring = ctx.createOscillator();
    ring.type = 'triangle';
    ring.frequency.setValueAtTime(baseHz * 3.0, now + 0.008);
    const ringGain = ctx.createGain();
    ringGain.gain.setValueAtTime(0.0001, now + 0.008);
    ringGain.gain.linearRampToValueAtTime(0.012, now + 0.014);
    ringGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    ring.connect(ringGain);
    ringGain.connect(ctx.destination);
    ring.start(now + 0.008);
    ring.stop(now + 0.3);
  }
}

export const soundEngine = new SoundEngine();
