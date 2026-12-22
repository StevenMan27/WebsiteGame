export type SoundChannelId =
  | 'rain' | 'thunder' | 'wind' | 'fire' | 'waves' | 'clock'
  | 'crickets' | 'cafe' | 'typewriter' | 'white' | 'pink' | 'drone';

export interface SoundChannelDef {
  id: SoundChannelId;
  label: string;
  desc: string;
  color: string;
}

export const SOUND_CHANNELS: readonly SoundChannelDef[] = [
  { id: 'rain', label: 'Hujan Deras', desc: 'Desau air lembut', color: '#2563EB' },
  { id: 'thunder', label: 'Petir Jauh', desc: 'Guntur rendah berkala', color: '#475569' },
  { id: 'wind', label: 'Angin Gunung', desc: 'Tiupan naik turun', color: '#0EA5E9' },
  { id: 'fire', label: 'Api Unggun', desc: 'Derak hangat kayu', color: '#EA580C' },
  { id: 'waves', label: 'Ombak Laut', desc: 'Alunan pasang surut', color: '#0284C7' },
  { id: 'clock', label: 'Detik Jam', desc: 'Irama tik-tok stabil', color: '#334155' },
  { id: 'crickets', label: 'Jangkrik Malam', desc: 'Krik halus bernada tinggi', color: '#16A34A' },
  { id: 'cafe', label: 'Suasana Kafe', desc: 'Gumam hangat ruangan', color: '#92400E' },
  { id: 'typewriter', label: 'Mesin Ketik', desc: 'Ketukan mekanis acak', color: '#0F172A' },
  { id: 'white', label: 'White Noise', desc: 'Spektrum datar bersih', color: '#64748B' },
  { id: 'pink', label: 'Pink Noise', desc: 'Hangat meredam bising', color: '#EC4899' },
  { id: 'drone', label: 'Drone Lo-Fi', desc: 'Akor synth tenang', color: '#7C3AED' },
];

export interface AmbientPreset {
  id: string;
  label: string;
  levels: Partial<Record<SoundChannelId, number>>;
}

export const AMBIENT_PRESETS: readonly AmbientPreset[] = [
  { id: 'focus', label: 'Fokus Kerja', levels: { rain: 0.45, pink: 0.3, typewriter: 0.25, clock: 0.2 } },
  { id: 'storm', label: 'Malam Hujan', levels: { rain: 0.75, thunder: 0.65, wind: 0.35, crickets: 0.2 } },
  { id: 'cafe', label: 'Kafe Tenang', levels: { cafe: 0.6, rain: 0.3, fire: 0.25, drone: 0.3 } },
  { id: 'sleep', label: 'Tidur Nyenyak', levels: { waves: 0.6, pink: 0.45, drone: 0.35, wind: 0.2 } },
];

export class AmbientMixerEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private channelGains = new Map<SoundChannelId, GainNode>();
  private stoppers: (() => void)[] = [];
  private timers: number[] = [];
  private disposed = false;

  init(): void {
    if (this.ctx || this.disposed || typeof window === 'undefined') return;
    const AudioCtor = window.AudioContext;
    if (!AudioCtor) return;
    const ctx = new AudioCtor();
    const master = ctx.createGain();
    master.gain.value = 0.7;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    master.connect(analyser);
    analyser.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = master;
    this.analyser = analyser;

    const whiteBuf = this.makeNoiseBuffer(ctx, 'white');
    const pinkBuf = this.makeNoiseBuffer(ctx, 'pink');

    SOUND_CHANNELS.forEach((ch) => {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(master);
      this.channelGains.set(ch.id, gain);
      this.wireChannel(ctx, ch.id, gain, whiteBuf, pinkBuf);
    });
  }

  private makeNoiseBuffer(ctx: AudioContext, kind: 'white' | 'pink'): AudioBuffer {
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    if (kind === 'white') {
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    } else {
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2 + w * 0.18) * 1.4;
      }
    }
    return buf;
  }

  private loopNoise(ctx: AudioContext, buf: AudioBuffer, target: AudioNode, filterType: BiquadFilterType, freq: number, q = 0.8): AudioBufferSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.value = freq;
    f.Q.value = q;
    src.connect(f);
    f.connect(target);
    src.start();
    this.stoppers.push(() => {
      try { src.stop(); src.disconnect(); f.disconnect(); } catch { /* noop */ }
    });
    return src;
  }

  private wireChannel(ctx: AudioContext, id: SoundChannelId, gain: GainNode, white: AudioBuffer, pink: AudioBuffer): void {
    if (id === 'rain') {
      this.loopNoise(ctx, white, gain, 'bandpass', 1400, 0.7);
    } else if (id === 'white') {
      this.loopNoise(ctx, white, gain, 'lowpass', 5200, 0.5);
    } else if (id === 'pink') {
      this.loopNoise(ctx, pink, gain, 'lowpass', 2400, 0.6);
    } else if (id === 'cafe') {
      this.loopNoise(ctx, pink, gain, 'bandpass', 520, 1.1);
    } else if (id === 'wind') {
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 380;
      f.Q.value = 3.2;
      const src = ctx.createBufferSource();
      src.buffer = pink; src.loop = true;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.16; lfoGain.gain.value = 180;
      lfo.connect(lfoGain); lfoGain.connect(f.frequency);
      src.connect(f); f.connect(gain);
      src.start(); lfo.start();
      this.stoppers.push(() => {
        try { src.stop(); lfo.stop(); src.disconnect(); lfo.disconnect(); lfoGain.disconnect(); f.disconnect(); } catch { /* noop */ }
      });
    } else if (id === 'waves') {
      const env = ctx.createGain();
      env.gain.value = 0.5;
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = 0.12; lg.gain.value = 0.45;
      lfo.connect(lg); lg.connect(env.gain);
      env.connect(gain);
      this.loopNoise(ctx, pink, env, 'lowpass', 620, 0.6);
      lfo.start();
      this.stoppers.push(() => {
        try { lfo.stop(); lfo.disconnect(); lg.disconnect(); env.disconnect(); } catch { /* noop */ }
      });
    } else if (id === 'fire') {
      this.loopNoise(ctx, pink, gain, 'lowpass', 420, 0.9);
      const t = window.setInterval(() => {
        if (gain.gain.value < 0.02 || Math.random() > 0.45) return;
        const osc = ctx.createOscillator();
        const eg = ctx.createGain();
        osc.type = 'square'; osc.frequency.value = 1200 + Math.random() * 1400;
        eg.gain.setValueAtTime(0.08, ctx.currentTime);
        eg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.025);
        osc.connect(eg); eg.connect(gain);
        osc.start(); osc.stop(ctx.currentTime + 0.03);
      }, 240);
      this.timers.push(t);
    } else if (id === 'thunder') {
      const t = window.setInterval(() => {
        if (gain.gain.value < 0.02 || Math.random() > 0.35) return;
        const src = ctx.createBufferSource();
        src.buffer = pink;
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160;
        const eg = ctx.createGain();
        eg.gain.setValueAtTime(0.001, ctx.currentTime);
        eg.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 0.25);
        eg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.6);
        src.connect(f); f.connect(eg); eg.connect(gain);
        src.start(); src.stop(ctx.currentTime + 2.7);
      }, 4200);
      this.timers.push(t);
    } else if (id === 'clock') {
      let tick = false;
      const t = window.setInterval(() => {
        if (gain.gain.value < 0.02) return;
        tick = !tick;
        const osc = ctx.createOscillator();
        const eg = ctx.createGain();
        osc.type = 'triangle'; osc.frequency.value = tick ? 1100 : 880;
        eg.gain.setValueAtTime(0.18, ctx.currentTime);
        eg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
        osc.connect(eg); eg.connect(gain);
        osc.start(); osc.stop(ctx.currentTime + 0.035);
      }, 1000);
      this.timers.push(t);
    } else if (id === 'crickets') {
      const t = window.setInterval(() => {
        if (gain.gain.value < 0.02) return;
        const osc = ctx.createOscillator();
        const eg = ctx.createGain();
        osc.type = 'sine'; osc.frequency.value = 4150;
        eg.gain.setValueAtTime(0.04, ctx.currentTime);
        eg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.connect(eg); eg.connect(gain);
        osc.start(); osc.stop(ctx.currentTime + 0.09);
      }, 520);
      this.timers.push(t);
    } else if (id === 'typewriter') {
      const t = window.setInterval(() => {
        if (gain.gain.value < 0.02 || Math.random() > 0.6) return;
        const osc = ctx.createOscillator();
        const eg = ctx.createGain();
        osc.type = 'square'; osc.frequency.value = 600 + Math.random() * 600;
        eg.gain.setValueAtTime(0.1, ctx.currentTime);
        eg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02);
        osc.connect(eg); eg.connect(gain);
        osc.start(); osc.stop(ctx.currentTime + 0.025);
      }, 190);
      this.timers.push(t);
    } else if (id === 'drone') {
      [130.81, 196.0, 246.94].forEach((freq) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine'; osc.frequency.value = freq;
        const og = ctx.createGain(); og.gain.value = 0.07;
        osc.connect(og); og.connect(gain);
        osc.start();
        this.stoppers.push(() => {
          try { osc.stop(); osc.disconnect(); og.disconnect(); } catch { /* noop */ }
        });
      });
    }
  }

  setChannel(id: SoundChannelId, volume: number): void {
    this.init();
    if (this.ctx?.state === 'suspended') void this.ctx.resume();
    const g = this.channelGains.get(id);
    if (g && this.ctx) {
      g.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)) * 0.45, this.ctx.currentTime, 0.04);
    }
  }

  setMaster(volume: number): void {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)), this.ctx.currentTime, 0.04);
    }
  }

  getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  dispose(): void {
    this.disposed = true;
    this.timers.forEach((id) => window.clearInterval(id));
    this.timers = [];
    this.stoppers.forEach((fn) => fn());
    this.stoppers = [];
    this.channelGains.forEach((g) => { try { g.disconnect(); } catch { /* noop */ } });
    this.channelGains.clear();
    try { this.masterGain?.disconnect(); } catch { /* noop */ }
    try { this.analyser?.disconnect(); } catch { /* noop */ }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.analyser = null;
  }
}
