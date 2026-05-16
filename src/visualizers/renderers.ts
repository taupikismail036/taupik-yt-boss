import type { AudioFrame } from '../audio/AudioEngine';
import type { VisualizerConfig } from '../types';

export interface RenderBounds {
  x: number; // center x in px
  y: number; // center y in px
  w: number; // width in px
  h: number; // height in px
}

export interface RenderArgs {
  ctx: CanvasRenderingContext2D;
  frame: AudioFrame;
  cfg: VisualizerConfig;
  bounds: RenderBounds;
  t: number;
}

// Sample a downsampled spectrum array.
function sampleSpectrum(freq: Uint8Array, count: number, max = 0.85): number[] {
  const out: number[] = [];
  const maxBin = Math.floor(freq.length * max);
  for (let i = 0; i < count; i++) {
    const start = Math.floor((i / count) * maxBin);
    const end = Math.floor(((i + 1) / count) * maxBin);
    let sum = 0;
    for (let j = start; j < end; j++) sum += freq[j];
    out.push(sum / Math.max(1, end - start) / 255);
  }
  return out;
}

// Sample a circular spectrum that mirrors so the full 360° is populated.
// Returns array of length `count` where index 0 is bass, count/2 is treble, and it mirrors back.
function sampleSpectrumCircular(freq: Uint8Array, count: number, max = 0.75): number[] {
  const half = Math.ceil(count / 2);
  const halfSpec = sampleSpectrum(freq, half, max);
  const out: number[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const idx = i < half ? i : count - 1 - i;
    out[i] = halfSpec[Math.max(0, Math.min(half - 1, idx))];
  }
  return out;
}

function lerpColor(c1: string, c2: string, t: number): string {
  const a = hexToRgb(c1);
  const b = hexToRgb(c2);
  const r = Math.round(a.r + (b.r - a.r) * t);
  const g = Math.round(a.g + (b.g - a.g) * t);
  const bl = Math.round(a.b + (b.b - a.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const m = hex.replace('#', '');
  return {
    r: parseInt(m.slice(0, 2), 16),
    g: parseInt(m.slice(2, 4), 16),
    b: parseInt(m.slice(4, 6), 16),
  };
}

function applyGlow(ctx: CanvasRenderingContext2D, color: string, blur: number) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
}
function clearGlow(ctx: CanvasRenderingContext2D) {
  ctx.shadowBlur = 0;
}

// ===== Renderers =====
const renderers: Record<string, (a: RenderArgs) => void> = {
  // ---- BAR ----
  'bar-classic': ({ ctx, frame, cfg, bounds }) => {
    const count = 64;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const h = v * bounds.h;
      const grad = ctx.createLinearGradient(0, bottom - h, 0, bottom);
      grad.addColorStop(0, cfg.color2);
      grad.addColorStop(1, cfg.color1);
      ctx.fillStyle = grad;
      if (cfg.glow > 0) applyGlow(ctx, cfg.color2, 20 * cfg.glow);
      ctx.fillRect(left + i * barW + 1, bottom - h, barW - 2, h);
    }
    clearGlow(ctx);
  },

  'bar-mirror': ({ ctx, frame, cfg, bounds }) => {
    const count = 80;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const mid = bounds.y;
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const h = (v * bounds.h) / 2;
      const grad = ctx.createLinearGradient(0, mid - h, 0, mid + h);
      grad.addColorStop(0, cfg.color2);
      grad.addColorStop(0.5, cfg.color3);
      grad.addColorStop(1, cfg.color1);
      ctx.fillStyle = grad;
      if (cfg.glow > 0) applyGlow(ctx, cfg.color2, 18 * cfg.glow);
      ctx.fillRect(left + i * barW + 1, mid - h, barW - 2, h * 2);
    }
    clearGlow(ctx);
  },

  'bar-thin': ({ ctx, frame, cfg, bounds }) => {
    const count = 96;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 25 * cfg.glow);
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const h = v * bounds.h;
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, i / count);
      ctx.fillRect(left + i * barW + barW * 0.4, bottom - h, barW * 0.3, h);
    }
    clearGlow(ctx);
  },

  'bar-blocks': ({ ctx, frame, cfg, bounds }) => {
    const count = 40;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    const blocks = 16;
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const filled = Math.floor(v * blocks);
      for (let b = 0; b < blocks; b++) {
        const y = bottom - (b + 1) * (bounds.h / blocks) + 1;
        const active = b < filled;
        const color = b < blocks * 0.5 ? cfg.color1 : b < blocks * 0.8 ? cfg.color3 : cfg.color2;
        ctx.fillStyle = active ? color : `rgba(255,255,255,0.05)`;
        ctx.fillRect(left + i * barW + 2, y, barW - 4, bounds.h / blocks - 2);
      }
    }
  },

  'bar-gradient': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 50;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const h = v * bounds.h;
      const hue = (i / count) * 360 + t * 20;
      ctx.fillStyle = `hsl(${hue}, 80%, 60%)`;
      if (cfg.glow > 0) applyGlow(ctx, ctx.fillStyle, 12 * cfg.glow);
      ctx.fillRect(left + i * barW + 1, bottom - h, barW - 2, h);
    }
    clearGlow(ctx);
  },

  'bar-bottom-glow': ({ ctx, frame, cfg, bounds }) => {
    const count = 70;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const h = v * bounds.h;
      const grad = ctx.createLinearGradient(0, bottom - h, 0, bottom);
      grad.addColorStop(0, 'rgba(255,255,255,0.1)');
      grad.addColorStop(0.6, cfg.color1);
      grad.addColorStop(1, cfg.color2);
      applyGlow(ctx, cfg.color2, 30 * (cfg.glow + 0.5));
      ctx.fillStyle = grad;
      ctx.fillRect(left + i * barW + 1, bottom - h, barW - 2, h);
    }
    clearGlow(ctx);
  },

  'bar-3d': ({ ctx, frame, cfg, bounds }) => {
    const count = 36;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const h = v * bounds.h;
      const x = left + i * barW;
      // Side face
      ctx.fillStyle = lerpColor(cfg.color1, '#000000', 0.5);
      ctx.beginPath();
      ctx.moveTo(x + barW - 4, bottom - h);
      ctx.lineTo(x + barW + 2, bottom - h - 4);
      ctx.lineTo(x + barW + 2, bottom - 4);
      ctx.lineTo(x + barW - 4, bottom);
      ctx.closePath();
      ctx.fill();
      // Top face
      ctx.fillStyle = lerpColor(cfg.color2, '#ffffff', 0.3);
      ctx.beginPath();
      ctx.moveTo(x + 2, bottom - h);
      ctx.lineTo(x + barW - 2, bottom - h);
      ctx.lineTo(x + barW + 2, bottom - h - 4);
      ctx.lineTo(x + 6, bottom - h - 4);
      ctx.closePath();
      ctx.fill();
      // Front face
      ctx.fillStyle = cfg.color1;
      ctx.fillRect(x + 2, bottom - h, barW - 6, h);
    }
  },

  'bar-segmented': ({ ctx, frame, cfg, bounds }) => {
    const count = 24;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    const segs = 12;
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const filled = Math.ceil(v * segs);
      for (let s = 0; s < segs; s++) {
        const y = bottom - (s + 1) * (bounds.h / segs) + 2;
        ctx.fillStyle = s < filled ? (s < segs * 0.7 ? cfg.color1 : s < segs * 0.9 ? cfg.color3 : cfg.color2) : 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        ctx.roundRect(left + i * barW + 3, y, barW - 6, bounds.h / segs - 3, 1);
        ctx.fill();
      }
    }
  },

  // ---- WAVE ----
  'wave-line': ({ ctx, frame, cfg, bounds }) => {
    ctx.strokeStyle = cfg.color1;
    ctx.lineWidth = cfg.thickness;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 18 * cfg.glow);
    ctx.beginPath();
    const t = frame.time;
    for (let i = 0; i < t.length; i++) {
      const x = bounds.x - bounds.w / 2 + (i / t.length) * bounds.w;
      const y = bounds.y + ((t[i] - 128) / 128) * (bounds.h / 2) * cfg.sensitivity;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    clearGlow(ctx);
  },

  'wave-ribbon': ({ ctx, frame, cfg, bounds }) => {
    const t = frame.time;
    const grad = ctx.createLinearGradient(bounds.x - bounds.w / 2, 0, bounds.x + bounds.w / 2, 0);
    grad.addColorStop(0, cfg.color1);
    grad.addColorStop(0.5, cfg.color3);
    grad.addColorStop(1, cfg.color2);
    ctx.fillStyle = grad;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color2, 25 * cfg.glow);
    ctx.beginPath();
    for (let i = 0; i < t.length; i++) {
      const x = bounds.x - bounds.w / 2 + (i / t.length) * bounds.w;
      const y = bounds.y + ((t[i] - 128) / 128) * (bounds.h / 2) * cfg.sensitivity;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = t.length - 1; i >= 0; i--) {
      const x = bounds.x - bounds.w / 2 + (i / t.length) * bounds.w;
      const y = bounds.y - ((t[i] - 128) / 128) * (bounds.h / 2) * cfg.sensitivity;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    clearGlow(ctx);
  },

  'wave-dual': ({ ctx, frame, cfg, bounds }) => {
    const t = frame.time;
    for (let mirror = 0; mirror < 2; mirror++) {
      ctx.strokeStyle = mirror === 0 ? cfg.color1 : cfg.color2;
      ctx.lineWidth = cfg.thickness;
      if (cfg.glow > 0) applyGlow(ctx, ctx.strokeStyle, 15 * cfg.glow);
      ctx.beginPath();
      for (let i = 0; i < t.length; i++) {
        const x = bounds.x - bounds.w / 2 + (i / t.length) * bounds.w;
        const off = ((t[i] - 128) / 128) * (bounds.h / 3) * cfg.sensitivity;
        const y = bounds.y + (mirror === 0 ? off : -off);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    clearGlow(ctx);
  },

  'wave-glow': ({ ctx, frame, cfg, bounds }) => {
    const t = frame.time;
    for (let pass = 0; pass < 3; pass++) {
      ctx.strokeStyle = pass === 0 ? cfg.color1 : pass === 1 ? cfg.color2 : '#ffffff';
      ctx.lineWidth = cfg.thickness * (3 - pass);
      ctx.globalAlpha = 0.3 + pass * 0.25;
      applyGlow(ctx, cfg.color1, 30 * cfg.glow);
      ctx.beginPath();
      for (let i = 0; i < t.length; i++) {
        const x = bounds.x - bounds.w / 2 + (i / t.length) * bounds.w;
        const y = bounds.y + ((t[i] - 128) / 128) * (bounds.h / 2) * cfg.sensitivity;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    clearGlow(ctx);
  },

  'wave-fractal': ({ ctx, frame, cfg, bounds, t }) => {
    const td = frame.time;
    for (let layer = 0; layer < 4; layer++) {
      ctx.strokeStyle = lerpColor(cfg.color1, cfg.color2, layer / 3);
      ctx.lineWidth = cfg.thickness * (4 - layer) * 0.5;
      ctx.globalAlpha = 0.3 + (4 - layer) * 0.15;
      ctx.beginPath();
      for (let i = 0; i < td.length; i++) {
        const x = bounds.x - bounds.w / 2 + (i / td.length) * bounds.w;
        const phase = t * (1 + layer);
        const y = bounds.y + ((td[i] - 128) / 128) * (bounds.h / 2) * cfg.sensitivity * (1 - layer * 0.2) + Math.sin(i * 0.05 + phase) * 5 * layer;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },

  'wave-pulse': ({ ctx, frame, cfg, bounds }) => {
    const t = frame.time;
    ctx.strokeStyle = cfg.color1;
    ctx.lineWidth = cfg.thickness;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 20 * cfg.glow);
    ctx.beginPath();
    for (let i = 0; i < t.length; i++) {
      const x = bounds.x - bounds.w / 2 + (i / t.length) * bounds.w;
      const v = (t[i] - 128) / 128;
      const step = Math.sign(v) * (Math.abs(v) > 0.05 ? 1 : 0);
      const y = bounds.y + step * (bounds.h / 3) * cfg.sensitivity;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    clearGlow(ctx);
  },

  'wave-dots': ({ ctx, frame, cfg, bounds }) => {
    const t = frame.time;
    const skip = 4;
    ctx.fillStyle = cfg.color1;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 14 * cfg.glow);
    for (let i = 0; i < t.length; i += skip) {
      const x = bounds.x - bounds.w / 2 + (i / t.length) * bounds.w;
      const y = bounds.y + ((t[i] - 128) / 128) * (bounds.h / 2) * cfg.sensitivity;
      ctx.beginPath();
      ctx.arc(x, y, cfg.thickness, 0, Math.PI * 2);
      ctx.fill();
    }
    clearGlow(ctx);
  },

  // ---- CIRCULAR ----
  'circle-radial': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 96;
    const spec = sampleSpectrumCircular(frame.freq, count);
    const r = Math.min(bounds.w, bounds.h) / 4;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.rotate(t * 0.2);
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const angle = (i / count) * Math.PI * 2;
      const len = r + v * r * 1.5;
      ctx.strokeStyle = lerpColor(cfg.color1, cfg.color2, i / count);
      ctx.lineWidth = cfg.thickness;
      if (cfg.glow > 0) applyGlow(ctx, ctx.strokeStyle, 12 * cfg.glow);
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
      ctx.lineTo(Math.cos(angle) * len, Math.sin(angle) * len);
      ctx.stroke();
    }
    ctx.restore();
    clearGlow(ctx);
  },

  'circle-ring': ({ ctx, frame, cfg, bounds }) => {
    const r = Math.min(bounds.w, bounds.h) / 3;
    ctx.lineWidth = cfg.thickness + frame.bass * 30 * cfg.sensitivity;
    ctx.strokeStyle = lerpColor(cfg.color1, cfg.color2, frame.overall);
    if (cfg.glow > 0) applyGlow(ctx, cfg.color2, 40 * cfg.glow);
    ctx.beginPath();
    ctx.arc(bounds.x, bounds.y, r + frame.bass * 15, 0, Math.PI * 2);
    ctx.stroke();
    clearGlow(ctx);
  },

  'circle-spectrum': ({ ctx, frame, cfg, bounds }) => {
    const count = 128;
    const spec = sampleSpectrumCircular(frame.freq, count);
    const r = Math.min(bounds.w, bounds.h) / 3;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.strokeStyle = cfg.color1;
    ctx.fillStyle = `${cfg.color2}55`;
    ctx.lineWidth = cfg.thickness;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 20 * cfg.glow);
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
      const len = r + v * r;
      const x = Math.cos(angle) * len;
      const y = Math.sin(angle) * len;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    clearGlow(ctx);
  },

  'circle-double': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 64;
    const spec = sampleSpectrumCircular(frame.freq, count);
    const r = Math.min(bounds.w, bounds.h) / 4;
    for (let ring = 0; ring < 2; ring++) {
      ctx.save();
      ctx.translate(bounds.x, bounds.y);
      ctx.rotate(t * (ring === 0 ? 0.3 : -0.3));
      ctx.strokeStyle = ring === 0 ? cfg.color1 : cfg.color2;
      ctx.lineWidth = cfg.thickness;
      if (cfg.glow > 0) applyGlow(ctx, ctx.strokeStyle, 15 * cfg.glow);
      for (let i = 0; i < count; i++) {
        const v = spec[i] * cfg.sensitivity;
        const angle = (i / count) * Math.PI * 2;
        const len = r + v * r * 0.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
        ctx.lineTo(Math.cos(angle) * len, Math.sin(angle) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
    clearGlow(ctx);
  },

  'circle-orb': ({ ctx, frame, cfg, bounds }) => {
    const r = Math.min(bounds.w, bounds.h) / 4 + frame.bass * 60 * cfg.sensitivity;
    const grad = ctx.createRadialGradient(bounds.x, bounds.y, 0, bounds.x, bounds.y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, cfg.color1);
    grad.addColorStop(0.7, cfg.color2);
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 50 * cfg.glow);
    ctx.beginPath();
    ctx.arc(bounds.x, bounds.y, r, 0, Math.PI * 2);
    ctx.fill();
    clearGlow(ctx);
  },

  'circle-petals': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 12;
    const spec = sampleSpectrumCircular(frame.freq, count);
    const r = Math.min(bounds.w, bounds.h) / 4;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.rotate(t * 0.15);
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const angle = (i / count) * Math.PI * 2;
      const len = r + v * r * 2;
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, i / count);
      ctx.globalAlpha = 0.7;
      if (cfg.glow > 0) applyGlow(ctx, ctx.fillStyle, 18 * cfg.glow);
      ctx.beginPath();
      ctx.ellipse(Math.cos(angle) * (r + len) / 2, Math.sin(angle) * (r + len) / 2, len / 3, (len - r) / 2 + 5, angle, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    clearGlow(ctx);
  },

  'circle-aura': ({ ctx, frame, cfg, bounds }) => {
    const r = Math.min(bounds.w, bounds.h) / 3;
    for (let i = 0; i < 8; i++) {
      const offset = i * 5 + frame.overall * 30;
      const grad = ctx.createRadialGradient(bounds.x, bounds.y, r - 20, bounds.x, bounds.y, r + offset);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.7, `${cfg.color1}22`);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bounds.x, bounds.y, r + offset, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  'circle-radar': ({ ctx, frame, cfg, bounds, t }) => {
    const r = Math.min(bounds.w, bounds.h) / 3;
    ctx.strokeStyle = `${cfg.color1}66`;
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath();
      ctx.arc(bounds.x, bounds.y, (r * i) / 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.rotate(t * 1.5);
    const sweepGrad = ctx.createLinearGradient(0, 0, r, 0);
    sweepGrad.addColorStop(0, `${cfg.color2}aa`);
    sweepGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = sweepGrad;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color2, 30 * cfg.glow);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, -0.3, 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // dots that scale with FFT
    const count = 32;
    const spec = sampleSpectrumCircular(frame.freq, count);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const dr = r * (0.3 + spec[i] * 0.7);
      ctx.fillStyle = cfg.color1;
      ctx.beginPath();
      ctx.arc(bounds.x + Math.cos(angle) * dr, bounds.y + Math.sin(angle) * dr, 2 + spec[i] * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    clearGlow(ctx);
  },

  // ---- PARTICLE (simplified non-stateful) ----
  'particle-burst': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 60;
    const max = Math.min(bounds.w, bounds.h) / 2;
    for (let i = 0; i < count; i++) {
      const seed = i / count;
      const angle = seed * Math.PI * 2 + t * 0.3;
      const r = (frame.bass * 1 + 0.2) * max * (0.4 + (Math.sin(t * 2 + seed * 10) + 1) / 2);
      const x = bounds.x + Math.cos(angle) * r;
      const y = bounds.y + Math.sin(angle) * r;
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, seed);
      if (cfg.glow > 0) applyGlow(ctx, ctx.fillStyle, 15 * cfg.glow);
      ctx.beginPath();
      ctx.arc(x, y, 1 + frame.overall * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    clearGlow(ctx);
  },

  'particle-stream': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 100;
    for (let i = 0; i < count; i++) {
      const seed = i / count;
      const phase = (t * 0.3 + seed) % 1;
      const x = bounds.x - bounds.w / 2 + phase * bounds.w;
      const y = bounds.y + Math.sin(t * 2 + seed * 20) * bounds.h * 0.3 * frame.overall;
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, seed);
      ctx.globalAlpha = 1 - phase;
      ctx.beginPath();
      ctx.arc(x, y, 2 + frame.bass * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  'particle-galaxy': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 150;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    for (let i = 0; i < count; i++) {
      const seed = i / count;
      const arm = i % 3;
      const angle = seed * Math.PI * 8 + t * 0.4 + arm * (Math.PI * 2 / 3);
      const r = seed * Math.min(bounds.w, bounds.h) * 0.4;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, seed);
      ctx.globalAlpha = 0.5 + frame.overall * 0.5;
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + frame.bass * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  },

  'particle-rain': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 80;
    for (let i = 0; i < count; i++) {
      const seed = i / count;
      const phase = (t * (0.5 + seed) + seed * 10) % 1;
      const x = bounds.x - bounds.w / 2 + seed * bounds.w + (Math.sin(seed * 7) * 20);
      const y = bounds.y - bounds.h / 2 + phase * bounds.h;
      ctx.strokeStyle = lerpColor(cfg.color1, cfg.color2, seed);
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2, y + 12 + frame.bass * 10);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },

  'particle-fire': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 80;
    const base = bounds.y + bounds.h / 2;
    for (let i = 0; i < count; i++) {
      const seed = i / count;
      const phase = ((t * 0.6 + seed * 3) % 1);
      const x = bounds.x - bounds.w / 2 + seed * bounds.w + Math.sin(t * 3 + seed * 10) * 20;
      const y = base - phase * bounds.h;
      const c = lerpColor(cfg.color1, cfg.color2, phase);
      ctx.fillStyle = c;
      ctx.globalAlpha = (1 - phase) * (0.5 + frame.bass * 0.5);
      if (cfg.glow > 0) applyGlow(ctx, c, 15 * cfg.glow);
      ctx.beginPath();
      ctx.arc(x, y, 3 + (1 - phase) * 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    clearGlow(ctx);
  },

  'particle-snow': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 60;
    for (let i = 0; i < count; i++) {
      const seed = i / count;
      const phase = ((t * 0.15 + seed * 5) % 1);
      const x = bounds.x - bounds.w / 2 + (seed + Math.sin(t * 0.5 + seed * 20) * 0.05) * bounds.w;
      const y = bounds.y - bounds.h / 2 + phase * bounds.h;
      ctx.fillStyle = cfg.color1;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + Math.sin(seed * 30) * 1 + frame.overall * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  // ---- LIQUID ----
  'liquid-blob': ({ ctx, frame, cfg, bounds, t }) => {
    const points = 12;
    const r = Math.min(bounds.w, bounds.h) / 3;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.5);
    grad.addColorStop(0, cfg.color1);
    grad.addColorStop(1, cfg.color2);
    ctx.fillStyle = grad;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 30 * cfg.glow);
    ctx.beginPath();
    for (let i = 0; i <= points; i++) {
      const angle = (i / points) * Math.PI * 2;
      const noise = Math.sin(angle * 3 + t * 1.5) * 0.15 + Math.sin(angle * 5 + t) * 0.1;
      const len = r * (1 + noise + frame.bass * 0.4 * cfg.sensitivity);
      const x = Math.cos(angle) * len;
      const y = Math.sin(angle) * len;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    clearGlow(ctx);
  },

  'liquid-metaballs': ({ ctx, frame, cfg, bounds, t }) => {
    const balls = 5;
    const r0 = Math.min(bounds.w, bounds.h) / 6;
    for (let i = 0; i < balls; i++) {
      const seed = i / balls;
      const angle = t * 0.5 + seed * Math.PI * 2;
      const dist = (Math.min(bounds.w, bounds.h) / 4) * (0.3 + Math.sin(t + seed * 5) * 0.3);
      const x = bounds.x + Math.cos(angle) * dist;
      const y = bounds.y + Math.sin(angle) * dist;
      const r = r0 * (0.6 + frame.bass * 0.6);
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, lerpColor(cfg.color1, cfg.color2, seed));
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  'liquid-glow': ({ ctx, frame, cfg, bounds, t }) => {
    for (let i = 0; i < 6; i++) {
      const seed = i / 6;
      const r = (Math.min(bounds.w, bounds.h) / 3) * (0.4 + Math.sin(t * 2 + seed * 5) * 0.2 + frame.bass * 0.3);
      const x = bounds.x + Math.cos(t * (0.3 + seed)) * bounds.w * 0.15;
      const y = bounds.y + Math.sin(t * (0.4 + seed)) * bounds.h * 0.15;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, lerpColor(cfg.color1, cfg.color2, seed));
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  },

  'liquid-waveform': ({ ctx, frame, cfg, bounds }) => {
    const t = frame.time;
    const grad = ctx.createLinearGradient(0, bounds.y - bounds.h / 2, 0, bounds.y + bounds.h / 2);
    grad.addColorStop(0, cfg.color1);
    grad.addColorStop(1, cfg.color2);
    ctx.fillStyle = grad;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 25 * cfg.glow);
    ctx.beginPath();
    const left = bounds.x - bounds.w / 2;
    ctx.moveTo(left, bounds.y + bounds.h / 2);
    for (let i = 0; i < t.length; i += 3) {
      const x = left + (i / t.length) * bounds.w;
      const y = bounds.y + ((t[i] - 128) / 128) * (bounds.h / 2) * cfg.sensitivity;
      ctx.quadraticCurveTo(x, y - 8, x + 3, y);
    }
    ctx.lineTo(bounds.x + bounds.w / 2, bounds.y + bounds.h / 2);
    ctx.closePath();
    ctx.fill();
    clearGlow(ctx);
  },

  'liquid-splash': ({ ctx, frame, cfg, bounds, t }) => {
    const drops = 8;
    for (let i = 0; i < drops; i++) {
      const seed = i / drops;
      const angle = seed * Math.PI * 2 + t * 0.2;
      const dist = (Math.min(bounds.w, bounds.h) / 3) * (frame.bass + 0.3);
      const x = bounds.x + Math.cos(angle) * dist;
      const y = bounds.y + Math.sin(angle) * dist;
      const r = 12 + frame.bass * 30;
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, seed);
      if (cfg.glow > 0) applyGlow(ctx, ctx.fillStyle, 20 * cfg.glow);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    clearGlow(ctx);
  },

  // ---- GEOMETRIC ----
  'geo-triangle': ({ ctx, frame, cfg, bounds, t }) => {
    const r = Math.min(bounds.w, bounds.h) / 3 * (1 + frame.bass * 0.4 * cfg.sensitivity);
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.rotate(t * 0.4);
    ctx.strokeStyle = cfg.color1;
    ctx.lineWidth = cfg.thickness + 3;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 25 * cfg.glow);
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    clearGlow(ctx);
  },

  'geo-hexagon': ({ ctx, frame, cfg, bounds, t }) => {
    const r = Math.min(bounds.w, bounds.h) / 8;
    const count = 19;
    const positions = [
      [0, 0], [1, 0], [-1, 0], [0.5, 0.866], [-0.5, 0.866], [0.5, -0.866], [-0.5, -0.866],
      [1.5, 0.866], [-1.5, 0.866], [1.5, -0.866], [-1.5, -0.866], [2, 0], [-2, 0],
      [1, 1.732], [-1, 1.732], [1, -1.732], [-1, -1.732], [0, 1.732], [0, -1.732],
    ];
    const spec = sampleSpectrum(frame.freq, count);
    for (let i = 0; i < count; i++) {
      const [hx, hy] = positions[i];
      const cx = bounds.x + hx * r * 1.8;
      const cy = bounds.y + hy * r * 1.8;
      const v = spec[i] * cfg.sensitivity;
      ctx.strokeStyle = lerpColor(cfg.color1, cfg.color2, v);
      ctx.fillStyle = `${lerpColor(cfg.color1, cfg.color2, v)}33`;
      ctx.lineWidth = 1.5;
      if (cfg.glow > 0) applyGlow(ctx, ctx.strokeStyle, 8 * cfg.glow);
      ctx.beginPath();
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * Math.PI * 2 + t * 0.5;
        const px = cx + Math.cos(a) * r * (0.8 + v * 0.5);
        const py = cy + Math.sin(a) * r * (0.8 + v * 0.5);
        if (j === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    clearGlow(ctx);
  },

  'geo-prism': ({ ctx, frame, cfg, bounds, t }) => {
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.rotate(t * 0.5);
    const r = Math.min(bounds.w, bounds.h) / 4 * (1 + frame.bass * 0.3);
    for (let face = 0; face < 6; face++) {
      const a1 = (face / 6) * Math.PI * 2;
      const a2 = ((face + 1) / 6) * Math.PI * 2;
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, face / 6);
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
      ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  },

  'geo-kaleidoscope': ({ ctx, frame, cfg, bounds, t }) => {
    const slices = 8;
    const r = Math.min(bounds.w, bounds.h) / 3;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    for (let s = 0; s < slices; s++) {
      ctx.save();
      ctx.rotate((s / slices) * Math.PI * 2 + t * 0.3);
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, s / slices);
      ctx.globalAlpha = 0.6 + frame.bass * 0.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r * (0.5 + frame.mid * 0.5), r * 0.1);
      ctx.lineTo(r * 0.7, r * 0.4);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  },

  'geo-mandala': ({ ctx, frame, cfg, bounds, t }) => {
    const layers = 6;
    const spec = sampleSpectrum(frame.freq, layers);
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.rotate(t * 0.1);
    for (let l = 0; l < layers; l++) {
      const r = (Math.min(bounds.w, bounds.h) / 8) * (l + 1);
      const points = 6 + l * 2;
      const v = spec[l] * cfg.sensitivity;
      ctx.strokeStyle = lerpColor(cfg.color1, cfg.color2, l / layers);
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.6 + v * 0.4;
      if (cfg.glow > 0) applyGlow(ctx, ctx.strokeStyle, 8 * cfg.glow);
      ctx.beginPath();
      for (let i = 0; i <= points; i++) {
        const a = (i / points) * Math.PI * 2;
        const rr = r * (1 + Math.sin(a * 4 + t) * 0.15 + v * 0.3);
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    clearGlow(ctx);
  },

  'geo-grid': ({ ctx, frame, cfg, bounds }) => {
    const cols = 20, rows = 10;
    const cellW = bounds.w / cols;
    const cellH = bounds.h / rows;
    const left = bounds.x - bounds.w / 2;
    const top = bounds.y - bounds.h / 2;
    const spec = sampleSpectrum(frame.freq, cols);
    for (let i = 0; i < cols; i++) {
      const v = spec[i] * cfg.sensitivity;
      const filled = Math.ceil(v * rows);
      for (let j = 0; j < rows; j++) {
        const active = j < filled;
        ctx.fillStyle = active ? lerpColor(cfg.color1, cfg.color2, j / rows) : 'rgba(255,255,255,0.05)';
        ctx.fillRect(left + i * cellW + 1, top + (rows - j - 1) * cellH + 1, cellW - 2, cellH - 2);
      }
    }
  },

  // ---- RETRO ----
  'retro-vhs': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 60;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const h = v * bounds.h;
      const shift = Math.sin(t * 10 + i) * 2;
      ctx.fillStyle = cfg.color1;
      ctx.globalAlpha = 0.7;
      ctx.fillRect(left + i * barW + shift, bottom - h, barW - 1, h);
      ctx.fillStyle = cfg.color2;
      ctx.fillRect(left + i * barW - shift, bottom - h, barW - 1, h);
    }
    ctx.globalAlpha = 1;
    // scanlines
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for (let y = bounds.y - bounds.h / 2; y < bounds.y + bounds.h / 2; y += 4) {
      ctx.fillRect(left, y, bounds.w, 1);
    }
  },

  'retro-vu': ({ ctx, frame, cfg, bounds }) => {
    const segs = 30;
    for (let i = 0; i < segs; i++) {
      const v = frame.overall * cfg.sensitivity;
      const active = i / segs < v;
      const color = i < segs * 0.6 ? cfg.color1 : i < segs * 0.85 ? cfg.color3 : cfg.color2;
      ctx.fillStyle = active ? color : 'rgba(255,255,255,0.07)';
      const left = bounds.x - bounds.w / 2 + 4;
      const segW = (bounds.w - 8) / segs;
      ctx.fillRect(left + i * segW, bounds.y - bounds.h / 3, segW - 2, bounds.h * 0.6);
    }
  },

  'retro-arcade': ({ ctx, frame, cfg, bounds }) => {
    const count = 16;
    const spec = sampleSpectrum(frame.freq, count);
    const px = 4;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    const cols = Math.floor(bounds.w / px);
    const rows = Math.floor(bounds.h / px);
    const colPerBar = Math.floor(cols / count);
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const filled = Math.ceil(v * rows);
      for (let r = 0; r < filled; r++) {
        const color = r < rows * 0.6 ? cfg.color1 : r < rows * 0.85 ? cfg.color3 : cfg.color2;
        ctx.fillStyle = color;
        for (let c = 0; c < colPerBar - 1; c++) {
          ctx.fillRect(left + (i * colPerBar + c) * px, bottom - (r + 1) * px, px - 1, px - 1);
        }
      }
    }
  },

  'retro-radio': ({ ctx, frame, cfg, bounds }) => {
    const left = bounds.x - bounds.w / 2;
    const right = bounds.x + bounds.w / 2;
    // baseline
    ctx.strokeStyle = `${cfg.color1}66`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, bounds.y);
    ctx.lineTo(right, bounds.y);
    ctx.stroke();
    // tick marks
    for (let i = 0; i <= 20; i++) {
      const x = left + (i / 20) * bounds.w;
      ctx.beginPath();
      ctx.moveTo(x, bounds.y - 5);
      ctx.lineTo(x, bounds.y + 5);
      ctx.stroke();
    }
    // pointer
    const pos = left + (0.3 + frame.bass * 0.6) * bounds.w;
    ctx.fillStyle = cfg.color2;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color2, 20 * cfg.glow);
    ctx.fillRect(pos - 2, bounds.y - bounds.h / 3, 4, (bounds.h * 2) / 3);
    clearGlow(ctx);
    // little spectrum below
    const count = 40;
    const spec = sampleSpectrum(frame.freq, count);
    ctx.fillStyle = cfg.color1;
    for (let i = 0; i < count; i++) {
      const x = left + (i / count) * bounds.w;
      const h = spec[i] * 20;
      ctx.fillRect(x, bounds.y + bounds.h / 3, 2, h);
    }
  },

  // ---- CINEMATIC ----
  'cinematic-line': ({ ctx, frame, cfg, bounds }) => {
    const count = 200;
    const spec = sampleSpectrum(frame.freq, count, 0.7);
    ctx.strokeStyle = cfg.color1;
    ctx.lineWidth = 1.5;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 15 * cfg.glow);
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const x = bounds.x - bounds.w / 2 + (i / count) * bounds.w;
      const y = bounds.y + (1 - v) * (bounds.h / 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    clearGlow(ctx);
  },

  'cinematic-flare': ({ ctx, frame, cfg, bounds }) => {
    const intensity = frame.bass * cfg.sensitivity;
    const grad = ctx.createRadialGradient(bounds.x, bounds.y, 0, bounds.x, bounds.y, bounds.w / 2);
    grad.addColorStop(0, `rgba(255,255,255,${intensity})`);
    grad.addColorStop(0.3, `${cfg.color1}88`);
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(bounds.x - bounds.w / 2, bounds.y - bounds.h / 2, bounds.w, bounds.h);
    // horizontal streak
    const stGrad = ctx.createLinearGradient(bounds.x - bounds.w / 2, 0, bounds.x + bounds.w / 2, 0);
    stGrad.addColorStop(0, 'transparent');
    stGrad.addColorStop(0.5, `${cfg.color2}aa`);
    stGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = stGrad;
    ctx.fillRect(bounds.x - bounds.w / 2, bounds.y - 2 - intensity * 4, bounds.w, 4 + intensity * 8);
  },

  'cinematic-bars-soft': ({ ctx, frame, cfg, bounds }) => {
    const count = 32;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity * 0.6;
      const h = v * bounds.h;
      const grad = ctx.createLinearGradient(0, bottom - h, 0, bottom);
      grad.addColorStop(0, `${cfg.color1}cc`);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(left + i * barW + barW * 0.15, bottom - h, barW * 0.7, h);
    }
  },

  'cinematic-curtain': ({ ctx, frame, cfg, bounds }) => {
    const count = 24;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const x = left + i * barW + barW / 2;
      const grad = ctx.createLinearGradient(x, bounds.y - bounds.h / 2, x, bounds.y + bounds.h / 2);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.5, lerpColor(cfg.color1, cfg.color2, i / count));
      grad.addColorStop(1, 'transparent');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2 + v * 6;
      ctx.globalAlpha = 0.4 + v * 0.6;
      ctx.beginPath();
      ctx.moveTo(x, bounds.y - bounds.h / 2);
      ctx.lineTo(x, bounds.y + bounds.h / 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },

  // ---- 3D ----
  '3d-tunnel': ({ ctx, frame, cfg, bounds, t }) => {
    const rings = 10;
    for (let i = 0; i < rings; i++) {
      const phase = ((t * 0.5 + i / rings) % 1);
      const r = phase * Math.min(bounds.w, bounds.h) * 0.6;
      ctx.strokeStyle = lerpColor(cfg.color1, cfg.color2, phase);
      ctx.lineWidth = (1 - phase) * 6 + 1;
      ctx.globalAlpha = (1 - phase) * (0.6 + frame.bass * 0.4);
      if (cfg.glow > 0) applyGlow(ctx, ctx.strokeStyle, 15 * cfg.glow);
      ctx.beginPath();
      ctx.arc(bounds.x, bounds.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    clearGlow(ctx);
  },

  '3d-terrain': ({ ctx, frame, cfg, bounds, t }) => {
    const rows = 15, cols = 30;
    const cellW = bounds.w / cols;
    const left = bounds.x - bounds.w / 2;
    const top = bounds.y - bounds.h / 2;
    ctx.strokeStyle = cfg.color1;
    ctx.lineWidth = 1;
    for (let r = 0; r < rows; r++) {
      ctx.globalAlpha = 0.3 + (r / rows) * 0.7;
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const noise = Math.sin(c * 0.5 + t * 2 + r * 0.3) * 0.3 + Math.sin(c * 0.2 + r * 0.5) * 0.3;
        const elev = (noise + 1) * 0.5 * bounds.h * 0.3 * (1 + frame.bass);
        const x = left + c * cellW;
        const y = top + (r / rows) * bounds.h * 0.7 + bounds.h * 0.3 - elev * (r / rows);
        if (c === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },

  '3d-cube': ({ ctx, frame, cfg, bounds, t }) => {
    const cubes = 5;
    const size = Math.min(bounds.w, bounds.h) / 8;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    for (let i = 0; i < cubes; i++) {
      const seed = i / cubes;
      const angle = seed * Math.PI * 2 + t * 0.3;
      const dist = Math.min(bounds.w, bounds.h) / 4;
      const cx = Math.cos(angle) * dist;
      const cy = Math.sin(angle) * dist;
      const s = size * (0.5 + frame.bass * 0.8);
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, seed);
      ctx.strokeStyle = cfg.color3;
      ctx.fillRect(cx - s / 2, cy - s / 2, s, s);
      ctx.strokeRect(cx - s / 2, cy - s / 2, s, s);
      // depth
      ctx.fillStyle = lerpColor(cfg.color1, '#000', 0.6);
      ctx.beginPath();
      ctx.moveTo(cx + s / 2, cy - s / 2);
      ctx.lineTo(cx + s / 2 + s / 4, cy - s / 2 - s / 4);
      ctx.lineTo(cx + s / 2 + s / 4, cy + s / 2 - s / 4);
      ctx.lineTo(cx + s / 2, cy + s / 2);
      ctx.fill();
    }
    ctx.restore();
  },

  '3d-sphere': ({ ctx, frame, cfg, bounds, t }) => {
    const r = Math.min(bounds.w, bounds.h) / 3;
    const meridians = 12, parallels = 8;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.strokeStyle = cfg.color1;
    ctx.lineWidth = 1;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 15 * cfg.glow);
    // meridians
    for (let i = 0; i < meridians; i++) {
      const angle = (i / meridians) * Math.PI + t * 0.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.abs(Math.cos(angle)) * r, r, 0, 0, Math.PI * 2);
      ctx.globalAlpha = 0.5;
      ctx.stroke();
    }
    // parallels
    for (let i = 1; i < parallels; i++) {
      const lat = (i / parallels) * Math.PI - Math.PI / 2;
      ctx.beginPath();
      ctx.ellipse(0, Math.sin(lat) * r, Math.cos(lat) * r, Math.cos(lat) * r * 0.3, 0, 0, Math.PI * 2);
      ctx.globalAlpha = 0.3 + frame.bass * 0.5;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    clearGlow(ctx);
  },

  // ---- ABSTRACT ----
  'abs-noise': ({ ctx, frame, cfg, bounds, t }) => {
    const cells = 20;
    const cellW = bounds.w / cells;
    const cellH = bounds.h / cells;
    const left = bounds.x - bounds.w / 2;
    const top = bounds.y - bounds.h / 2;
    for (let i = 0; i < cells; i++) {
      for (let j = 0; j < cells; j++) {
        const n = (Math.sin(i * 0.5 + t) + Math.sin(j * 0.7 + t * 1.3) + Math.sin((i + j) * 0.3 + t * 0.8)) / 3;
        const v = (n + 1) / 2 * frame.overall * cfg.sensitivity;
        ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, v);
        ctx.globalAlpha = v;
        ctx.fillRect(left + i * cellW, top + j * cellH, cellW + 1, cellH + 1);
      }
    }
    ctx.globalAlpha = 1;
  },

  'abs-spiral': ({ ctx, frame, cfg, bounds, t }) => {
    const points = 200;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.rotate(t * 0.3);
    ctx.strokeStyle = cfg.color1;
    ctx.lineWidth = cfg.thickness;
    if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 20 * cfg.glow);
    ctx.beginPath();
    for (let i = 0; i < points; i++) {
      const seed = i / points;
      const angle = seed * Math.PI * 10;
      const r = seed * Math.min(bounds.w, bounds.h) * 0.4 + Math.sin(t * 4 + seed * 30) * 5 * frame.bass;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    clearGlow(ctx);
  },

  'abs-vortex': ({ ctx, frame, cfg, bounds, t }) => {
    const arms = 4;
    const points = 80;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.rotate(t * 0.5);
    for (let a = 0; a < arms; a++) {
      ctx.strokeStyle = lerpColor(cfg.color1, cfg.color2, a / arms);
      ctx.lineWidth = cfg.thickness;
      if (cfg.glow > 0) applyGlow(ctx, ctx.strokeStyle, 15 * cfg.glow);
      ctx.beginPath();
      for (let i = 0; i < points; i++) {
        const seed = i / points;
        const angle = seed * Math.PI * 4 + (a / arms) * Math.PI * 2;
        const r = seed * Math.min(bounds.w, bounds.h) * 0.4 * (1 + frame.bass * 0.5);
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    clearGlow(ctx);
  },

  // ---- BAR EXTRAS ----
  'bar-pyramid': ({ ctx, frame, cfg, bounds }) => {
    // bars centered, heights modulated by FFT + a pyramid envelope
    const count = 80;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    for (let i = 0; i < count; i++) {
      // pyramid envelope: tallest at center, smallest at edges
      const norm = 1 - Math.abs((i - count / 2) / (count / 2));
      const env = Math.pow(norm, 0.85); // 0..1
      const v = spec[i] * cfg.sensitivity;
      // pyramid base height adds to audio reactivity
      const h = (env * 0.55 + v * 0.85) * bounds.h * 0.95;
      const grad = ctx.createLinearGradient(0, bottom - h, 0, bottom);
      grad.addColorStop(0, cfg.color2);
      grad.addColorStop(1, cfg.color1);
      ctx.fillStyle = grad;
      if (cfg.glow > 0) applyGlow(ctx, cfg.color2, 18 * cfg.glow);
      ctx.fillRect(left + i * barW + 1, bottom - h, barW - 2, h);
    }
    clearGlow(ctx);
  },

  'bar-pyramid-mirror': ({ ctx, frame, cfg, bounds }) => {
    // diamond: pyramid up + pyramid down
    const count = 80;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const mid = bounds.y;
    for (let i = 0; i < count; i++) {
      const norm = 1 - Math.abs((i - count / 2) / (count / 2));
      const env = Math.pow(norm, 0.85);
      const v = spec[i] * cfg.sensitivity;
      const h = ((env * 0.5 + v * 0.7) * bounds.h) / 2;
      const grad = ctx.createLinearGradient(0, mid - h, 0, mid + h);
      grad.addColorStop(0, cfg.color2);
      grad.addColorStop(0.5, cfg.color1);
      grad.addColorStop(1, cfg.color2);
      ctx.fillStyle = grad;
      if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 14 * cfg.glow);
      ctx.fillRect(left + i * barW + 1, mid - h, barW - 2, h * 2);
    }
    clearGlow(ctx);
  },

  'bar-stairs': ({ ctx, frame, cfg, bounds }) => {
    const count = 32;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    for (let i = 0; i < count; i++) {
      const env = (i + 1) / count;
      const v = spec[i] * cfg.sensitivity;
      const h = (env * 0.55 + v * 0.55) * bounds.h;
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, env);
      if (cfg.glow > 0) applyGlow(ctx, ctx.fillStyle, 12 * cfg.glow);
      ctx.fillRect(left + i * barW + 1, bottom - h, barW - 2, h);
    }
    clearGlow(ctx);
  },

  'bar-wave': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 70;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const mid = bounds.y;
    for (let i = 0; i < count; i++) {
      const envelope = (Math.sin(i / count * Math.PI * 2 + t * 1.5) + 1.2) / 2.2;
      const v = spec[i] * cfg.sensitivity;
      const h = (envelope * 0.4 + v * 0.6) * bounds.h * 0.45;
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, envelope);
      if (cfg.glow > 0) applyGlow(ctx, ctx.fillStyle, 15 * cfg.glow);
      ctx.fillRect(left + i * barW + 1, mid - h, barW - 2, h * 2);
    }
    clearGlow(ctx);
  },

  'bar-diamond': ({ ctx, frame, cfg, bounds }) => {
    const count = 48;
    const spec = sampleSpectrum(frame.freq, count);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const mid = bounds.y;
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const h = (0.1 + v * 0.9) * bounds.h * 0.45;
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, i / count);
      if (cfg.glow > 0) applyGlow(ctx, ctx.fillStyle, 14 * cfg.glow);
      const cx = left + i * barW + barW / 2;
      // diamond polygon
      ctx.beginPath();
      ctx.moveTo(cx, mid - h);
      ctx.lineTo(cx + barW * 0.45, mid);
      ctx.lineTo(cx, mid + h);
      ctx.lineTo(cx - barW * 0.45, mid);
      ctx.closePath();
      ctx.fill();
    }
    clearGlow(ctx);
  },

  'bar-circle': ({ ctx, frame, cfg, bounds, t }) => {
    // Full 360° bars (different from circle-radial: bars are thicker/segmented)
    const count = 144;
    const spec = sampleSpectrumCircular(frame.freq, count);
    const r = Math.min(bounds.w, bounds.h) / 4;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.rotate(t * 0.08);
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const angle = (i / count) * Math.PI * 2;
      const len = r + v * r * 1.6 + 4;
      ctx.strokeStyle = lerpColor(cfg.color1, cfg.color2, Math.abs((i - count / 2) / (count / 2)));
      ctx.lineWidth = Math.max(2, cfg.thickness + 1);
      if (cfg.glow > 0) applyGlow(ctx, ctx.strokeStyle, 14 * cfg.glow);
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
      ctx.lineTo(Math.cos(angle) * len, Math.sin(angle) * len);
      ctx.stroke();
    }
    ctx.restore();
    clearGlow(ctx);
  },

  // ---- CIRCULAR EXTRAS ----
  'circle-sunburst': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 80;
    const spec = sampleSpectrumCircular(frame.freq, count);
    const r = Math.min(bounds.w, bounds.h) / 5;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.rotate(t * 0.12);
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const angle = (i / count) * Math.PI * 2;
      const inner = r;
      const outer = r + (0.3 + v * 1.7) * r * 1.5;
      const grad = ctx.createLinearGradient(
        Math.cos(angle) * inner, Math.sin(angle) * inner,
        Math.cos(angle) * outer, Math.sin(angle) * outer,
      );
      grad.addColorStop(0, cfg.color1);
      grad.addColorStop(1, `${cfg.color2}00`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = cfg.thickness + 1;
      if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 16 * cfg.glow);
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
      ctx.stroke();
    }
    // central glow disc
    const gd = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.95);
    gd.addColorStop(0, cfg.color1);
    gd.addColorStop(1, 'transparent');
    ctx.fillStyle = gd;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    clearGlow(ctx);
  },

  'circle-fan': ({ ctx, frame, cfg, bounds, t }) => {
    const count = 60;
    const spec = sampleSpectrumCircular(frame.freq, count);
    const r = Math.min(bounds.w, bounds.h) / 4;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    ctx.rotate(t * 0.18);
    const step = (Math.PI * 2) / count;
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const a0 = i * step;
      const a1 = (i + 1) * step;
      const outer = r + (0.2 + v * 1.4) * r;
      ctx.fillStyle = lerpColor(cfg.color1, cfg.color2, i / count);
      if (cfg.glow > 0) applyGlow(ctx, ctx.fillStyle, 12 * cfg.glow);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, outer, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    clearGlow(ctx);
  },

  'circle-equalizer': ({ ctx, frame, cfg, bounds }) => {
    // inward-facing circular EQ — outer ring with bars pointing inward
    const count = 96;
    const spec = sampleSpectrumCircular(frame.freq, count);
    const r = Math.min(bounds.w, bounds.h) / 3.2;
    ctx.save();
    ctx.translate(bounds.x, bounds.y);
    for (let i = 0; i < count; i++) {
      const v = spec[i] * cfg.sensitivity;
      const angle = (i / count) * Math.PI * 2;
      const innerEnd = r - v * r * 0.7;
      ctx.strokeStyle = lerpColor(cfg.color1, cfg.color2, v);
      ctx.lineWidth = cfg.thickness;
      if (cfg.glow > 0) applyGlow(ctx, ctx.strokeStyle, 14 * cfg.glow);
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
      ctx.lineTo(Math.cos(angle) * innerEnd, Math.sin(angle) * innerEnd);
      ctx.stroke();
    }
    // outer thin ring
    ctx.strokeStyle = `${cfg.color2}88`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    clearGlow(ctx);
  },

  // Symmetric "center-out": bar paling tinggi di tengah, mengecil ke kiri & kanan.
  // Sisi kanan adalah mirror sisi kiri sehingga keduanya bergerak seimbang.
  'bar-center-out': ({ ctx, frame, cfg, bounds }) => {
    const half = 40; // 40 bars per side, 80 total
    const count = half * 2;
    // sample bass→treble for one side; mirror to the other
    const sideSpec = sampleSpectrum(frame.freq, half);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const bottom = bounds.y + bounds.h / 2;
    const centerIdx = count / 2; // boundary between left & right halves
    for (let i = 0; i < count; i++) {
      // distance from center (0..1)
      const dist = Math.abs(i - (centerIdx - 0.5)) / (centerIdx - 0.5);
      // pick spectrum bin: closest to center -> lowest bin (bass); farther -> higher bins
      const idx = Math.min(half - 1, Math.floor(dist * half));
      const v = sideSpec[idx] * cfg.sensitivity;
      // envelope: tallest in middle, smaller toward edges
      const env = Math.pow(1 - dist, 0.7);
      const h = (env * 0.35 + v * env * 1.0) * bounds.h * 0.95;
      const grad = ctx.createLinearGradient(0, bottom - h, 0, bottom);
      grad.addColorStop(0, cfg.color2);
      grad.addColorStop(1, cfg.color1);
      ctx.fillStyle = grad;
      if (cfg.glow > 0) applyGlow(ctx, cfg.color2, 18 * cfg.glow);
      ctx.fillRect(left + i * barW + 1, bottom - h, barW - 2, h);
    }
    clearGlow(ctx);
  },

  // Same idea but mirrored vertically (diamond out from horizontal center)
  'bar-center-out-mirror': ({ ctx, frame, cfg, bounds }) => {
    const half = 50;
    const count = half * 2;
    const sideSpec = sampleSpectrum(frame.freq, half);
    const barW = bounds.w / count;
    const left = bounds.x - bounds.w / 2;
    const mid = bounds.y;
    const centerIdx = count / 2;
    for (let i = 0; i < count; i++) {
      const dist = Math.abs(i - (centerIdx - 0.5)) / (centerIdx - 0.5);
      const idx = Math.min(half - 1, Math.floor(dist * half));
      const v = sideSpec[idx] * cfg.sensitivity;
      const env = Math.pow(1 - dist, 0.7);
      const h = ((env * 0.3 + v * env * 0.9) * bounds.h) / 2;
      const grad = ctx.createLinearGradient(0, mid - h, 0, mid + h);
      grad.addColorStop(0, cfg.color2);
      grad.addColorStop(0.5, cfg.color1);
      grad.addColorStop(1, cfg.color2);
      ctx.fillStyle = grad;
      if (cfg.glow > 0) applyGlow(ctx, cfg.color1, 14 * cfg.glow);
      ctx.fillRect(left + i * barW + 1, mid - h, barW - 2, h * 2);
    }
    clearGlow(ctx);
  },

  'abs-lightning': ({ ctx, cfg, bounds, t }) => {
    const bolts = 5;
    for (let b = 0; b < bolts; b++) {
      ctx.strokeStyle = b === 0 ? '#ffffff' : lerpColor(cfg.color1, cfg.color2, b / bolts);
      ctx.lineWidth = cfg.thickness * (1 - b * 0.15);
      if (cfg.glow > 0) applyGlow(ctx, ctx.strokeStyle, 30 * cfg.glow);
      ctx.beginPath();
      const start = { x: bounds.x - bounds.w / 2 + Math.random() * bounds.w * 0.2, y: bounds.y - bounds.h / 2 };
      ctx.moveTo(start.x, start.y);
      let x = start.x, y = start.y;
      const steps = 12;
      for (let s = 0; s < steps; s++) {
        const seed = b * 7 + s;
        const dx = Math.sin(seed + t * 4) * 30;
        const dy = bounds.h / steps;
        x += dx;
        y += dy;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    clearGlow(ctx);
  },
};

// Default fallback for any preset not yet implemented (still distinct via hue)
const fallback = (a: RenderArgs) => renderers['bar-classic'](a);

export function renderVisualizer(args: RenderArgs) {
  const fn = renderers[args.cfg.presetId] ?? fallback;
  fn(args);
}
