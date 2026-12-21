/**
 * Synthesized Astro Bot-style Web Audio sound effects (zero external audio files needed).
 */
import { loadProgress, setMuted } from './storage.js';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = loadProgress().muted;
    this.lastHoverTick = 0;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    setMuted(this.muted);
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  tone({ freq = 440, endFreq = null, duration = 0.14, type = 'sine', gain = 0.14, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone({ freq: 580, endFreq: 760, duration: 0.07, type: 'triangle', gain: 0.1 });
  }

  playJump(gravityScale = 1) {
    const base = gravityScale < 0.4 ? 320 : gravityScale > 1.5 ? 240 : 380;
    this.tone({ freq: base, endFreq: base * 1.9, duration: 0.15, type: 'triangle', gain: 0.14 });
  }

  playHoverTick() {
    const now = performance.now();
    if (now - this.lastHoverTick < 85) return;
    this.lastHoverTick = now;
    this.tone({ freq: 520, endFreq: 660, duration: 0.06, type: 'sine', gain: 0.055 });
  }

  playSpring() {
    this.tone({ freq: 240, endFreq: 760, duration: 0.22, type: 'sine', gain: 0.16 });
    this.tone({ freq: 480, endFreq: 980, duration: 0.18, type: 'triangle', gain: 0.1, delay: 0.05 });
  }

  playCannonEnter() {
    this.tone({ freq: 330, endFreq: 520, duration: 0.12, type: 'triangle', gain: 0.12 });
    this.tone({ freq: 520, endFreq: 680, duration: 0.12, type: 'triangle', gain: 0.1, delay: 0.08 });
  }

  playCannonLaunch() {
    this.tone({ freq: 180, endFreq: 720, duration: 0.26, type: 'sawtooth', gain: 0.11 });
    this.tone({ freq: 360, endFreq: 920, duration: 0.22, type: 'triangle', gain: 0.13, delay: 0.04 });
  }

  playStar() {
    this.tone({ freq: 784, endFreq: 1046, duration: 0.11, type: 'sine', gain: 0.12 });
  }

  playBotRescue() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone({ freq: n, duration: 0.18, type: 'triangle', gain: 0.14, delay: idx * 0.075 });
    });
  }

  playTeleport() {
    this.tone({ freq: 620, endFreq: 260, duration: 0.16, type: 'sine', gain: 0.11 });
    this.tone({ freq: 300, endFreq: 680, duration: 0.16, type: 'sine', gain: 0.11, delay: 0.12 });
  }

  playQuizCorrect() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.tone({ freq: n, duration: 0.2, type: 'triangle', gain: 0.14, delay: idx * 0.08 });
    });
  }

  playQuizHint() {
    this.tone({ freq: 340, endFreq: 280, duration: 0.16, type: 'sine', gain: 0.1 });
  }
}

export const sound = new SoundEngine();
