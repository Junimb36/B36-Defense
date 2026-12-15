class SoundController {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.055,
    delay = 0
  ) {
    const c = this.ensureCtx();
    if (!c) return;
    try {
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // ignore audio context errors
    }
  }

  unlock() {
    this.ensureCtx();
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) this.ensureCtx();
    return this.muted;
  }

  hit() {
    this.tone(190, 85, 0.08, 'triangle', 0.045);
  }

  arrow() {
    this.tone(560, 240, 0.07, 'sine', 0.035);
  }

  frostWave() {
    this.tone(620, 190, 0.28, 'sine', 0.06, 0);
    this.tone(880, 420, 0.22, 'triangle', 0.04, 0.04);
  }

  blessing() {
    this.tone(440, 660, 0.25, 'sine', 0.05, 0);
    this.tone(554.37, 880, 0.3, 'sine', 0.05, 0.08);
    this.tone(659.25, 1046.5, 0.35, 'sine', 0.05, 0.16);
  }

  revive() {
    this.tone(330, 523.25, 0.22, 'triangle', 0.06, 0);
    this.tone(523.25, 783.99, 0.32, 'sine', 0.06, 0.12);
  }

  taunt() {
    this.tone(140, 75, 0.24, 'sawtooth', 0.05);
  }

  bulwark() {
    this.tone(240, 120, 0.26, 'square', 0.04);
  }

  spin() {
    this.tone(310, 490, 0.16, 'sawtooth', 0.04);
  }

  stunArrow() {
    this.tone(740, 180, 0.22, 'sawtooth', 0.05);
  }

  drop() {
    this.tone(660, 990, 0.12, 'sine', 0.045);
  }

  upgrade() {
    this.tone(480, 720, 0.12, 'triangle', 0.05, 0);
    this.tone(720, 960, 0.16, 'triangle', 0.05, 0.08);
  }

  castleHit() {
    this.tone(110, 52, 0.22, 'sawtooth', 0.06);
  }
}

export const SoundEngine = new SoundController();
