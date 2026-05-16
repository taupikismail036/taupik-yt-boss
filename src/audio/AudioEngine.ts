// Audio engine: handles playback, FFT analysis, and beat detection
// Singleton to ensure a single AudioContext is reused across the app.

export interface AudioFrame {
  freq: Uint8Array; // 0..255 FFT bins
  freqFloat: Float32Array; // dB
  time: Uint8Array; // waveform
  bass: number; // 0..1
  mid: number; // 0..1
  treble: number; // 0..1
  overall: number; // 0..1
  beat: boolean; // true if a beat was detected this frame
  beatStrength: number; // 0..1
  bpm: number; // approximate
}

interface BeatDetector {
  energyHistory: number[];
  beatHistory: number[];
  lastBeatTime: number;
  bpm: number;
}

export class AudioEngine {
  private static instance: AudioEngine | null = null;
  ctx: AudioContext;
  analyser: AnalyserNode;
  gainNode: GainNode;
  source: MediaElementAudioSourceNode | null = null;
  audioEl: HTMLAudioElement | null = null;
  freqData: Uint8Array<ArrayBuffer>;
  freqFloatData: Float32Array<ArrayBuffer>;
  timeData: Uint8Array<ArrayBuffer>;
  private bassDetector: BeatDetector;
  private currentBpm = 120;
  private fftSize = 2048;

  constructor() {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = this.fftSize;
    this.analyser.smoothingTimeConstant = 0.78;
    this.gainNode = this.ctx.createGain();
    this.gainNode.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
    this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    this.freqFloatData = new Float32Array(new ArrayBuffer(this.analyser.frequencyBinCount * 4));
    this.timeData = new Uint8Array(new ArrayBuffer(this.analyser.fftSize));

    this.bassDetector = {
      energyHistory: [],
      beatHistory: [],
      lastBeatTime: 0,
      bpm: 120,
    };
  }

  static getInstance(): AudioEngine {
    if (!AudioEngine.instance) AudioEngine.instance = new AudioEngine();
    return AudioEngine.instance;
  }

  async resume() {
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  attachAudioElement(audio: HTMLAudioElement) {
    if (this.audioEl === audio) return;
    if (this.source) {
      try { this.source.disconnect(); } catch { /* noop */ }
    }
    this.audioEl = audio;
    this.source = this.ctx.createMediaElementSource(audio);
    this.source.connect(this.gainNode);
  }

  setVolume(volume: number) {
    this.gainNode.gain.setValueAtTime(volume, this.ctx.currentTime);
  }

  getFrame(): AudioFrame {
    this.analyser.getByteFrequencyData(this.freqData);
    this.analyser.getFloatFrequencyData(this.freqFloatData);
    this.analyser.getByteTimeDomainData(this.timeData);

    const sampleRate = this.ctx.sampleRate;
    const binCount = this.analyser.frequencyBinCount;
    const nyquist = sampleRate / 2;

    const freqToBin = (f: number) => Math.min(binCount - 1, Math.floor((f / nyquist) * binCount));
    const bassStart = freqToBin(20);
    const bassEnd = freqToBin(250);
    const midStart = freqToBin(250);
    const midEnd = freqToBin(2000);
    const trebleStart = freqToBin(2000);
    const trebleEnd = freqToBin(16000);

    const avg = (start: number, end: number) => {
      let sum = 0;
      for (let i = start; i < end; i++) sum += this.freqData[i];
      return sum / Math.max(1, end - start) / 255;
    };
    const bass = avg(bassStart, bassEnd);
    const mid = avg(midStart, midEnd);
    const treble = avg(trebleStart, trebleEnd);
    const overall = avg(0, binCount);

    const now = this.ctx.currentTime;
    this.bassDetector.energyHistory.push(bass);
    if (this.bassDetector.energyHistory.length > 50) this.bassDetector.energyHistory.shift();
    const recent = this.bassDetector.energyHistory;
    const localAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const variance =
      recent.reduce((a, b) => a + Math.pow(b - localAvg, 2), 0) / recent.length;
    const threshold = localAvg + Math.sqrt(variance) * 1.4 + 0.05;

    let beat = false;
    let beatStrength = 0;
    if (bass > threshold && now - this.bassDetector.lastBeatTime > 0.18 && bass > 0.32) {
      beat = true;
      beatStrength = Math.min(1, (bass - threshold) * 4 + 0.5);
      this.bassDetector.beatHistory.push(now);
      if (this.bassDetector.beatHistory.length > 8) this.bassDetector.beatHistory.shift();
      this.bassDetector.lastBeatTime = now;

      // estimate BPM
      const beats = this.bassDetector.beatHistory;
      if (beats.length >= 4) {
        const intervals: number[] = [];
        for (let i = 1; i < beats.length; i++) intervals.push(beats[i] - beats[i - 1]);
        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const bpm = 60 / avgInterval;
        if (bpm > 60 && bpm < 200) {
          this.currentBpm = this.currentBpm * 0.8 + bpm * 0.2;
        }
      }
    }

    return {
      freq: this.freqData,
      freqFloat: this.freqFloatData,
      time: this.timeData,
      bass,
      mid,
      treble,
      overall,
      beat,
      beatStrength,
      bpm: this.currentBpm,
    };
  }

  // Simulated frame for when no audio is playing (gentle motion for preview)
  getSimulatedFrame(t: number): AudioFrame {
    const len = this.analyser.frequencyBinCount;
    const freq = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      const f = i / len;
      const base = Math.max(0, 0.8 - f * 0.9);
      const wave = Math.sin(t * 2 + f * 14) * 0.25 + Math.sin(t * 5 + f * 4) * 0.15;
      freq[i] = Math.min(255, Math.max(0, (base + wave) * 220));
    }
    const time = new Uint8Array(this.analyser.fftSize);
    for (let i = 0; i < time.length; i++) {
      time[i] = 128 + Math.sin((i / time.length) * Math.PI * 8 + t * 4) * 50;
    }
    const beatPhase = (t * 2) % 1;
    const beat = beatPhase < 0.05;
    return {
      freq,
      freqFloat: new Float32Array(len),
      time,
      bass: 0.45 + Math.sin(t * 2) * 0.3,
      mid: 0.35 + Math.sin(t * 3.7) * 0.2,
      treble: 0.25 + Math.sin(t * 6) * 0.2,
      overall: 0.4 + Math.sin(t * 2.5) * 0.2,
      beat,
      beatStrength: beat ? 0.7 : 0,
      bpm: 120,
    };
  }
}

export const audioEngine = AudioEngine.getInstance();
