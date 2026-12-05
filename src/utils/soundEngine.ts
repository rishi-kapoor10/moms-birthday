// Pure Web Audio API gentle soundtrack & soft interaction chimes.
// Never autoplays; only initializes upon explicit user interaction.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isEnabled = false;
  private ambientTimer: number | null = null;
  private customAudioEl: HTMLAudioElement | null = null;
  private customAudioAvailable: boolean | null = null;
  private stepIndex = 0;

  // Warm Fmaj7 - Cmaj7 - Dm9 - Bbmaj7 gentle music-box arpeggio frequencies (Hz)
  private readonly ambientNotes = [
    349.23, 440.0, 523.25, 659.25, // Fmaj7
    261.63, 329.63, 392.0, 493.88, // Cmaj7
    293.66, 349.23, 440.0, 523.25, // Dm7
    233.08, 293.66, 349.23, 440.0, // Bbmaj7
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.25;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private async checkCustomAudio(): Promise<boolean> {
    if (this.customAudioAvailable !== null) return this.customAudioAvailable;
    try {
      const res = await fetch('/audio/theme.mp3', { method: 'HEAD' });
      const contentType = res.headers.get('content-type') ?? '';
      this.customAudioAvailable = res.ok && contentType.startsWith('audio/');
    } catch {
      this.customAudioAvailable = false;
    }
    return this.customAudioAvailable;
  }

  async setEnabled(enabled: boolean): Promise<boolean> {
    this.isEnabled = enabled;

    if (!enabled) {
      this.stopAmbient();
      return false;
    }

    const ctx = this.ensureContext();
    if (!ctx) {
      this.isEnabled = false;
      return false;
    }

    const hasCustom = await this.checkCustomAudio();
    if (!this.isEnabled) return false;

    if (hasCustom) {
      try {
        if (!this.customAudioEl) {
          this.customAudioEl = new Audio('/audio/theme.mp3');
          this.customAudioEl.loop = true;
          this.customAudioEl.volume = 0.32;
        }
        await this.customAudioEl.play();
        return true;
      } catch {
        // Fallback smoothly to synthesized ambient notes if audio file cannot play
      }
    }

    this.startAmbientLoop();
    return true;
  }

  private startAmbientLoop() {
    this.stopAmbientTimer();
    this.playSoftNote(this.ambientNotes[this.stepIndex % this.ambientNotes.length], 2.4, 0.055);
    this.stepIndex += 1;

    this.ambientTimer = window.setInterval(() => {
      if (!this.isEnabled) return;
      const freq = this.ambientNotes[this.stepIndex % this.ambientNotes.length];
      this.playSoftNote(freq, 2.6, 0.05);
      this.stepIndex += 1;
    }, 1350);
  }

  private stopAmbientTimer() {
    if (this.ambientTimer !== null) {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  private stopAmbient() {
    this.stopAmbientTimer();
    if (this.customAudioEl) {
      this.customAudioEl.pause();
    }
  }

  private playSoftNote(freq: number, durationSec: number, volume = 0.08, type: OscillatorType = 'sine') {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }

  playStarChime() {
    if (!this.isEnabled) return;
    this.playSoftNote(659.25, 1.1, 0.08, 'sine');
    window.setTimeout(() => {
      this.playSoftNote(880.0, 1.3, 0.06, 'triangle');
    }, 90);
  }

  playEnvelopeOpen() {
    if (!this.isEnabled) return;
    this.playSoftNote(392.0, 0.9, 0.07, 'sine');
    window.setTimeout(() => {
      this.playSoftNote(523.25, 1.1, 0.06, 'sine');
    }, 110);
  }

  playCandlesExtinguish() {
    if (!this.isEnabled) return;
    const chord = [349.23, 440.0, 523.25, 698.46];
    chord.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.playSoftNote(freq, 1.8, 0.07, 'triangle');
      }, idx * 105);
    });
  }

  playFinalChord() {
    if (!this.isEnabled) return;
    const chord = [261.63, 329.63, 392.0, 493.88, 659.25];
    chord.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.playSoftNote(freq, 2.8, 0.065, 'sine');
      }, idx * 130);
    });
  }

  dispose() {
    this.isEnabled = false;
    this.stopAmbient();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const soundEngine = new SoundEngine();
