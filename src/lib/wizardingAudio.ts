// Pure Web Audio API engine for Emberquill:
// - Original celesta, harp & warm string-pad waltz (inspired by candlelit castle nights)
// - Procedural rolling thunderclap & soft storm ambiance synced to sky lightning strikes

type NoteSpec = {
  midi: number;
  beat: number;
  dur: number;
  vel?: number;
};

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Original 16-bar 3/4 magical winter castle waltz (in E minor / harmonic minor)
// Tempo ~136 BPM (1 beat = 0.44s, 1 bar = 3 beats)
const BEAT_SEC = 0.44;
const LOOP_BEATS = 48;

const CELESTA_MELODY: NoteSpec[] = [
  // Bars 1–4: Mysterious climbing celesta motif
  { midi: 71, beat: 0, dur: 1.5, vel: 0.9 },
  { midi: 76, beat: 1.5, dur: 1.0, vel: 0.85 },
  { midi: 79, beat: 2.5, dur: 0.6, vel: 0.78 },
  { midi: 78, beat: 3, dur: 1.0, vel: 0.88 },
  { midi: 76, beat: 4, dur: 2.0, vel: 0.95 },

  { midi: 83, beat: 6, dur: 2.0, vel: 0.95 },
  { midi: 81, beat: 8, dur: 1.2, vel: 0.85 },
  { midi: 78, beat: 9, dur: 2.8, vel: 0.9 },

  // Bars 5–8: Answering phrase with shimmer
  { midi: 76, beat: 12, dur: 1.5, vel: 0.88 },
  { midi: 79, beat: 13.5, dur: 1.0, vel: 0.84 },
  { midi: 78, beat: 14.5, dur: 0.6, vel: 0.76 },
  { midi: 75, beat: 15, dur: 1.4, vel: 0.88 },
  { midi: 77, beat: 16.5, dur: 1.4, vel: 0.78 },
  { midi: 71, beat: 18, dur: 3.5, vel: 0.92 },

  // Bars 9–12: Higher soaring waltz
  { midi: 79, beat: 24, dur: 1.5, vel: 0.95 },
  { midi: 83, beat: 25.5, dur: 1.0, vel: 0.9 },
  { midi: 84, beat: 26.5, dur: 0.6, vel: 0.84 },
  { midi: 83, beat: 27, dur: 1.6, vel: 0.92 },
  { midi: 79, beat: 28.5, dur: 1.4, vel: 0.82 },
  { midi: 86, beat: 30, dur: 2.2, vel: 0.96 },
  { midi: 83, beat: 32, dur: 1.2, vel: 0.8 },
  { midi: 81, beat: 33, dur: 2.5, vel: 0.88 },

  // Bars 13–16: Starlit cadence back to E minor
  { midi: 84, beat: 36, dur: 1.5, vel: 0.9 },
  { midi: 83, beat: 37.5, dur: 1.0, vel: 0.84 },
  { midi: 81, beat: 38.5, dur: 0.6, vel: 0.78 },
  { midi: 79, beat: 39, dur: 1.5, vel: 0.88 },
  { midi: 78, beat: 40.5, dur: 1.4, vel: 0.86 },
  { midi: 75, beat: 42, dur: 1.6, vel: 0.85 },
  { midi: 76, beat: 43.5, dur: 4.0, vel: 0.92 },
];

// One chord per 2 bars (every 6 beats)
const PAD_CHORDS: Array<{ beat: number; notes: number[]; dur: number }> = [
  { beat: 0, notes: [52, 59, 64, 67], dur: 6 },   // Em
  { beat: 6, notes: [48, 55, 60, 64], dur: 6 },   // Cmaj7-ish
  { beat: 12, notes: [50, 57, 62, 66], dur: 3 },  // D
  { beat: 15, notes: [47, 54, 59, 63], dur: 3 },  // B
  { beat: 18, notes: [52, 59, 64, 67], dur: 6 },  // Em
  { beat: 24, notes: [55, 62, 67, 71], dur: 6 },  // G
  { beat: 30, notes: [45, 52, 57, 60], dur: 6 },  // Am
  { beat: 36, notes: [48, 55, 60, 64], dur: 6 },  // C
  { beat: 42, notes: [47, 54, 59, 63], dur: 3 },  // B7
  { beat: 45, notes: [52, 59, 64, 67], dur: 3 },  // Em
];

class WizardingAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;

  private musicTimer: number | null = null;
  private nextLoopStart = 0;
  private initialized = false;

  public musicEnabled = false;
  public thunderEnabled = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.initialized && this.ctx) {
      this.initialized = true;
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.55;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.78;

      // Algorithmic castle-hall reverb impulse
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createReverbImpulse(this.ctx, 2.8, 2.4);
      const reverbWet = this.ctx.createGain();
      reverbWet.gain.value = 0.36;
      this.reverbNode.connect(reverbWet);
      reverbWet.connect(this.masterGain);

      this.musicGain.connect(this.masterGain);
      this.musicGain.connect(this.reverbNode);
      this.sfxGain.connect(this.masterGain);
      this.sfxGain.connect(this.reverbNode);
    }
    return this.ctx;
  }

  private createReverbImpulse(ctx: AudioContext, duration: number, decay: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return impulse;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number, brown = false): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.024 * white) / 1.024;
        data[i] = last * 3.2;
      } else {
        data[i] = white;
      }
    }
    return buf;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    if (enabled) {
      this.musicGain.gain.cancelScheduledValues(ctx.currentTime);
      this.musicGain.gain.setTargetAtTime(0.55, ctx.currentTime, 0.25);
      if (this.musicTimer === null) {
        this.nextLoopStart = ctx.currentTime + 0.12;
        this.scheduleLoop();
      }
    } else {
      this.musicGain.gain.cancelScheduledValues(ctx.currentTime);
      this.musicGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.35);
      if (this.musicTimer !== null) {
        window.clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
    }
  }

  public setThunderEnabled(enabled: boolean) {
    this.thunderEnabled = enabled;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    if (enabled) {
      this.startRainBed(ctx);
      this.rainGain?.gain.setTargetAtTime(0.075, ctx.currentTime, 0.7);
    } else if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.5);
    }
  }

  private startRainBed(ctx: AudioContext) {
    if (this.rainSource || !this.sfxGain) return;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 4.0, true);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.65;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start();

    this.rainSource = src;
    this.rainGain = gain;
  }

  private scheduleLoop = () => {
    if (!this.musicEnabled) {
      this.musicTimer = null;
      return;
    }
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;

    const startAt = Math.max(this.nextLoopStart, ctx.currentTime + 0.05);
    const loopDuration = LOOP_BEATS * BEAT_SEC;

    // Schedule celesta melody
    for (const n of CELESTA_MELODY) {
      const t = startAt + n.beat * BEAT_SEC;
      this.playCelestaNote(ctx, midiToHz(n.midi), t, n.dur * BEAT_SEC, n.vel ?? 0.85);
    }

    // Schedule warm enchanted strings & gentle harp waltz accompaniment
    for (const ch of PAD_CHORDS) {
      const t = startAt + ch.beat * BEAT_SEC;
      this.playPadChord(ctx, ch.notes.map(midiToHz), t, ch.dur * BEAT_SEC);

      // Gentle 3/4 waltz harp pluck on beats 1, 2, 3
      const bars = Math.max(1, Math.round(ch.dur / 3));
      for (let b = 0; b < bars; b++) {
        const barStart = t + b * 3 * BEAT_SEC;
        this.playHarpNote(ctx, midiToHz(ch.notes[0]), barStart, 1.4, 0.22);
        this.playHarpNote(ctx, midiToHz(ch.notes[1] + 12), barStart + BEAT_SEC, 0.9, 0.14);
        this.playHarpNote(ctx, midiToHz(ch.notes[2] + 12), barStart + BEAT_SEC * 2, 0.9, 0.13);
      }
    }

    this.nextLoopStart = startAt + loopDuration;
    const msUntilNext = Math.max(200, (this.nextLoopStart - ctx.currentTime - 1.2) * 1000);
    this.musicTimer = window.setTimeout(this.scheduleLoop, msUntilNext);
  };

  private playCelestaNote(ctx: AudioContext, freq: number, time: number, dur: number, vel: number) {
    if (!this.musicGain) return;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, time);
    out.gain.linearRampToValueAtTime(0.16 * vel, time + 0.012);
    out.gain.exponentialRampToValueAtTime(0.032 * vel, time + Math.min(0.45, dur * 0.45));
    out.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.75);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = freq;

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = freq * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.24;

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.value = freq * 3;
    const g3 = ctx.createGain();
    g3.gain.value = 0.09;

    osc1.connect(out);
    osc2.connect(g2);
    g2.connect(out);
    osc3.connect(g3);
    g3.connect(out);
    out.connect(this.musicGain);

    osc1.start(time);
    osc2.start(time);
    osc3.start(time);
    const stopAt = time + dur + 0.8;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);
  }

  private playHarpNote(ctx: AudioContext, freq: number, time: number, dur: number, vol: number) {
    if (!this.musicGain) return;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(freq * 4, time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.4), time + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  private playPadChord(ctx: AudioContext, freqs: number[], time: number, dur: number) {
    if (!this.musicGain) return;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 480;
    lp.Q.value = 0.7;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.068, time + Math.min(1.1, dur * 0.35));
    env.gain.setValueAtTime(0.058, time + Math.max(0.2, dur - 0.9));
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.45);

    lp.connect(env);
    env.connect(this.musicGain);

    for (const freq of freqs) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      osc.detune.value = (Math.random() - 0.5) * 10;
      const g = ctx.createGain();
      g.gain.value = 1 / freqs.length;
      osc.connect(g);
      g.connect(lp);
      osc.start(time);
      osc.stop(time + dur + 0.5);
    }
  }

  public playThunder(intensity = 0.85) {
    if (!this.thunderEnabled) return;
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || !this.sfxGain) return;

    const delay = 0.14 + (1 - intensity) * 0.55;
    const t0 = ctx.currentTime + delay;

    // 1. Sharp sky crack (bandpass noise burst)
    const crack = ctx.createBufferSource();
    crack.buffer = this.createNoiseBuffer(ctx, 1.2, false);
    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = 'bandpass';
    crackFilter.frequency.setValueAtTime(520, t0);
    crackFilter.frequency.exponentialRampToValueAtTime(140, t0 + 0.75);
    crackFilter.Q.value = 0.8;

    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.0001, t0);
    crackGain.gain.linearRampToValueAtTime(0.32 * intensity, t0 + 0.045);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.05);

    crack.connect(crackFilter);
    crackFilter.connect(crackGain);
    crackGain.connect(this.sfxGain);
    crack.start(t0);
    crack.stop(t0 + 1.15);

    // 2. Rolling low brown-noise thunder rumble
    const rumble = ctx.createBufferSource();
    rumble.buffer = this.createNoiseBuffer(ctx, 4.8, true);
    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.setValueAtTime(210, t0 + 0.05);
    rumbleFilter.frequency.exponentialRampToValueAtTime(62, t0 + 4.2);

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.0001, t0);
    rumbleGain.gain.linearRampToValueAtTime(0.62 * intensity, t0 + 0.18);
    rumbleGain.gain.linearRampToValueAtTime(0.28 * intensity, t0 + 1.0);
    rumbleGain.gain.linearRampToValueAtTime(0.42 * intensity, t0 + 1.65);
    rumbleGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.6);

    rumble.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(this.sfxGain);
    rumble.start(t0);
    rumble.stop(t0 + 4.75);

    // 3. Deep atmospheric sub-bass boom
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(62, t0 + 0.04);
    sub.frequency.exponentialRampToValueAtTime(28, t0 + 1.7);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, t0 + 0.02);
    subGain.gain.linearRampToValueAtTime(0.28 * intensity, t0 + 0.14);
    subGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.0);

    sub.connect(subGain);
    subGain.connect(this.sfxGain);
    sub.start(t0);
    sub.stop(t0 + 2.1);
  }
}

export const wizardingAudio = new WizardingAudioEngine();
