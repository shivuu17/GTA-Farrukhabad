// Procedural WebAudio sound engine: engine hum, horn, brake, crash, door, train, ambient, and UI jingles.
import { VehicleKind } from '../data/vehicles';

export class AudioSystem {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private muted = false;
  private volume = 0.7;
  private ambientTimer = 2.0;

  private ensureContext(): AudioContext | null {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.volume;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : this.volume, this.ctx.currentTime);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public updateEngine(active: boolean, speedRatio: number, kind: VehicleKind | null): void {
    if (!active || !kind) {
      if (this.engineGain && this.ctx) {
        this.engineGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      }
      return;
    }

    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    if (!this.engineOsc || !this.engineGain) {
      this.engineOsc = ctx.createOscillator();
      this.engineGain = ctx.createGain();
      this.engineOsc.type = 'sawtooth';
      this.engineGain.gain.value = 0.0001;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 260;

      this.engineOsc.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.masterGain);
      this.engineOsc.start();
    }

    const baseFreq =
      kind === 'bike' ? 75 : kind === 'tractor' ? 42 : kind === 'boat' ? 52 : 58;
    const freq = baseFreq + speedRatio * (kind === 'bike' ? 115 : 75);
    this.engineOsc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.05);
    this.engineGain.gain.setTargetAtTime(0.035 + speedRatio * 0.04, ctx.currentTime, 0.08);
  }

  public updateAmbient(dt: number, isNight: boolean, isRaining: boolean, nearGhat: boolean): void {
    this.ambientTimer -= dt;
    if (this.ambientTimer > 0) return;
    this.ambientTimer = isRaining ? 0.45 : 3.2;

    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running' || this.muted) return;

    if (isRaining) {
      this.playTone(180 + Math.random() * 140, 0.35, 'triangle', 0.015);
    } else if (!isNight) {
      // Morning/day bird chirp or ghat shimmer
      const base = nearGhat ? 420 : 1200 + Math.random() * 600;
      this.playTone(base, 0.12, 'sine', 0.018);
    }
  }

  private playTone(freq: number, dur: number, type: OscillatorType, vol: number, delay = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  public playHorn(isBike: boolean): void {
    this.playTone(isBike ? 520 : 340, 0.24, isBike ? 'square' : 'sawtooth', 0.1);
  }

  public playSirenStep(high: boolean): void {
    this.playTone(high ? 820 : 610, 0.36, 'triangle', 0.055);
  }

  public playBrakeScreech(): void {
    this.playTone(950, 0.18, 'sawtooth', 0.03);
  }

  public playCrashThud(): void {
    this.playTone(95, 0.22, 'triangle', 0.14);
  }

  public playDoorClick(): void {
    this.playTone(260, 0.08, 'square', 0.05);
  }

  public playShopBell(): void {
    this.playTone(880, 0.18, 'sine', 0.07);
    this.playTone(1174, 0.22, 'sine', 0.06, 0.08);
  }

  public playBuyChaChing(): void {
    this.playTone(1046, 0.14, 'triangle', 0.08);
    this.playTone(1318, 0.22, 'triangle', 0.09, 0.09);
  }

  public playCoinSparkle(): void {
    this.playTone(987, 0.12, 'sine', 0.08);
    this.playTone(1318, 0.22, 'sine', 0.09, 0.08);
  }

  public playMissionComplete(): void {
    this.playTone(523, 0.18, 'triangle', 0.09, 0);
    this.playTone(659, 0.18, 'triangle', 0.09, 0.14);
    this.playTone(784, 0.35, 'triangle', 0.11, 0.28);
  }

  public playMissionFail(): void {
    this.playTone(330, 0.22, 'sawtooth', 0.07, 0);
    this.playTone(247, 0.35, 'sawtooth', 0.08, 0.2);
  }

  public playResultSting(isBusted: boolean): void {
    this.playTone(isBusted ? 220 : 185, 0.45, 'sawtooth', 0.09);
  }

  public playTrainHorn(): void {
    this.playTone(220, 0.55, 'sawtooth', 0.08, 0);
    this.playTone(277, 0.65, 'sawtooth', 0.07, 0.15);
  }
}
