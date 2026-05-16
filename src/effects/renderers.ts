import type { AudioFrame } from '../audio/AudioEngine';
import type { EffectInstance } from '../types';

export interface EffectRenderArgs {
  ctx: CanvasRenderingContext2D;
  frame: AudioFrame;
  effect: EffectInstance;
  width: number;
  height: number;
  t: number;
}

function hashRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// Drop with variable speed/size/wind for a much more believable rain effect.
function drawRain({ ctx, effect, width, height, t }: EffectRenderArgs, opts: {
  count: number;
  speed: number; // px/sec
  wind: number; // horizontal drift px/sec
  drop: number; // base drop length
  splash: boolean;
  thunder?: boolean;
}) {
  const { count, speed, wind, drop, splash, thunder } = opts;
  ctx.save();
  ctx.strokeStyle = effect.color;
  ctx.lineCap = 'round';
  // Draw drops
  for (let i = 0; i < count; i++) {
    const variance = hashRand(i * 13);
    const lane = hashRand(i) * (width + 200) - 100; // start past edges for wind drift
    const spdMul = 0.7 + variance * 0.7;
    const dropLen = drop * (0.6 + variance * 0.9);
    const cycle = height + dropLen + 50;
    const yLoc = ((hashRand(i * 7) * cycle + t * speed * spdMul) % cycle);
    const x = lane + (t * wind * spdMul);
    const y = yLoc - dropLen;
    // depth-based thickness/alpha
    const depth = 0.5 + variance * 0.5;
    ctx.lineWidth = 0.8 + depth * 1.5;
    ctx.globalAlpha = (0.35 + depth * 0.55) * effect.intensity;
    ctx.beginPath();
    const xx = ((x % (width + 200)) + width + 200) % (width + 200) - 100;
    ctx.moveTo(xx, y);
    ctx.lineTo(xx + (wind / speed) * dropLen, y + dropLen);
    ctx.stroke();
  }
  // Splash particles near the bottom
  if (splash) {
    const splashCount = Math.floor(count * 0.18);
    ctx.lineWidth = 1.2;
    for (let i = 0; i < splashCount; i++) {
      const seed = i * 0.91 + 17;
      const sx = ((hashRand(seed) * (width + 200) + t * wind * 0.3) % (width + 200)) - 100;
      const phase = ((t * 1.5 + hashRand(seed * 3)) % 1);
      const sy = height - 10 - phase * 18;
      const a = 0.6 * (1 - phase);
      ctx.globalAlpha = a * effect.intensity;
      ctx.beginPath();
      const r = 2 + phase * 6;
      ctx.ellipse(sx, sy + 8, r, r * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Occasional lightning flash
  if (thunder) {
    const phase = (t * 0.5) % 1;
    if (phase < 0.05) {
      const flash = (1 - phase / 0.05) * 0.4 * effect.intensity;
      ctx.fillStyle = `rgba(255,255,255,${flash})`;
      ctx.fillRect(0, 0, width, height);
    }
  }
  ctx.restore();
}

const renderers: Record<string, (a: EffectRenderArgs) => void> = {
  rain: (args) => {
    drawRain(args, {
      count: Math.floor(220 * args.effect.intensity),
      speed: 850,
      wind: -55,
      drop: 18,
      splash: true,
    });
  },

  'heavy-rain': (args) => {
    drawRain(args, {
      count: Math.floor(520 * args.effect.intensity),
      speed: 1500,
      wind: -120,
      drop: 26,
      splash: true,
      thunder: true,
    });
  },

  snow: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(120 * effect.intensity);
    ctx.fillStyle = effect.color;
    for (let i = 0; i < count; i++) {
      const xBase = hashRand(i) * width;
      const x = xBase + Math.sin(t * 0.5 + i) * 30;
      const y = (hashRand(i * 7) * height + t * 80) % height;
      const r = 1 + hashRand(i * 13) * 2;
      ctx.globalAlpha = 0.7 + hashRand(i * 19) * 0.3;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  blizzard: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(400 * effect.intensity);
    ctx.fillStyle = effect.color;
    for (let i = 0; i < count; i++) {
      const xBase = hashRand(i) * width;
      const x = xBase + Math.sin(t * 1 + i) * 80 + t * 100;
      const y = (hashRand(i * 7) * height + t * 200) % height;
      const r = 1 + hashRand(i * 13) * 1.5;
      ctx.globalAlpha = 0.4 + hashRand(i * 19) * 0.6;
      ctx.beginPath();
      ctx.arc(x % width, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  leaves: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(40 * effect.intensity);
    for (let i = 0; i < count; i++) {
      const x = (hashRand(i) * width + Math.sin(t + i) * 80 + t * 30) % width;
      const y = (hashRand(i * 7) * height + t * 50) % height;
      const angle = t * 2 + i;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = i % 2 === 0 ? '#f59e0b' : effect.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  },

  petals: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(50 * effect.intensity);
    ctx.fillStyle = effect.color;
    for (let i = 0; i < count; i++) {
      const x = (hashRand(i) * width + Math.sin(t * 0.7 + i) * 50 + t * 20) % width;
      const y = (hashRand(i * 7) * height + t * 40) % height;
      ctx.globalAlpha = 0.6 + hashRand(i * 11) * 0.4;
      ctx.beginPath();
      ctx.ellipse(x, y, 6, 3, t + i, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  bubbles: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(40 * effect.intensity);
    for (let i = 0; i < count; i++) {
      const x = (hashRand(i) * width + Math.sin(t * 0.5 + i * 5) * 40) % width;
      const y = (height - ((t * 40 + hashRand(i * 7) * height) % height));
      const r = 5 + hashRand(i * 13) * 15;
      ctx.strokeStyle = effect.color;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = effect.color;
      ctx.globalAlpha = 0.05;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  smoke: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(20 * effect.intensity);
    for (let i = 0; i < count; i++) {
      const seed = i / count;
      const x = (hashRand(i) * width + t * 40) % width;
      const y = height - ((t * 30 + hashRand(i * 7) * height) % height);
      const r = 30 + hashRand(i * 13) * 50 + seed * 30;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `${effect.color}55`);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  fog: ({ ctx, effect, width, height, t }) => {
    const layers = 5;
    for (let i = 0; i < layers; i++) {
      const y = (i / layers) * height + Math.sin(t * 0.3 + i) * 30;
      const grad = ctx.createLinearGradient(0, y - 80, 0, y + 80);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.5, `${effect.color}55`);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.4 * effect.intensity;
      ctx.fillRect(0, y - 80, width, 160);
    }
    ctx.globalAlpha = 1;
  },

  mist: ({ ctx, effect, width, height, t }) => {
    for (let i = 0; i < 6; i++) {
      const x = (Math.sin(t * 0.2 + i) * 0.5 + 0.5) * width;
      const y = (Math.cos(t * 0.3 + i * 2) * 0.5 + 0.5) * height;
      const r = 150 + Math.sin(t + i) * 50;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `${effect.color}33`);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.5 * effect.intensity;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  dust: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(80 * effect.intensity);
    ctx.fillStyle = effect.color;
    for (let i = 0; i < count; i++) {
      const x = (hashRand(i) * width + Math.sin(t * 0.3 + i) * 30) % width;
      const y = (hashRand(i * 7) * height + Math.cos(t * 0.4 + i) * 40) % height;
      ctx.globalAlpha = 0.4 + Math.sin(t * 2 + i) * 0.3;
      ctx.beginPath();
      ctx.arc(x, y, 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  embers: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(60 * effect.intensity);
    for (let i = 0; i < count; i++) {
      const x = (hashRand(i) * width + Math.sin(t * 1.2 + i) * 50) % width;
      const y = height - ((t * 60 + hashRand(i * 7) * height) % height);
      const flicker = (Math.sin(t * 8 + i * 3) + 1) / 2;
      ctx.fillStyle = effect.color;
      ctx.globalAlpha = 0.5 + flicker * 0.5;
      ctx.shadowColor = effect.color;
      ctx.shadowBlur = 8 + flicker * 6;
      ctx.beginPath();
      ctx.arc(x, y, 2 + flicker * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  },

  fireflies: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(40 * effect.intensity);
    for (let i = 0; i < count; i++) {
      const x = (Math.sin(t * 0.3 + i) * 0.4 + 0.5) * width + Math.cos(t * 0.7 + i * 3) * 50;
      const y = (Math.cos(t * 0.4 + i * 2) * 0.4 + 0.5) * height + Math.sin(t * 0.6 + i * 5) * 50;
      const blink = (Math.sin(t * 3 + i * 7) + 1) / 2;
      ctx.fillStyle = effect.color;
      ctx.globalAlpha = blink * 0.9;
      ctx.shadowColor = effect.color;
      ctx.shadowBlur = 15 + blink * 10;
      ctx.beginPath();
      ctx.arc(x, y, 2 + blink * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  },

  sparkles: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(80 * effect.intensity);
    for (let i = 0; i < count; i++) {
      const x = hashRand(i) * width;
      const y = hashRand(i * 7) * height;
      const blink = Math.max(0, Math.sin(t * 4 + i * 9));
      if (blink > 0.5) {
        ctx.fillStyle = effect.color;
        ctx.globalAlpha = blink;
        ctx.shadowColor = effect.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(x, y - 5 * blink);
        ctx.lineTo(x + 1, y - 1);
        ctx.lineTo(x + 5 * blink, y);
        ctx.lineTo(x + 1, y + 1);
        ctx.lineTo(x, y + 5 * blink);
        ctx.lineTo(x - 1, y + 1);
        ctx.lineTo(x - 5 * blink, y);
        ctx.lineTo(x - 1, y - 1);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  },

  stardust: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(100 * effect.intensity);
    for (let i = 0; i < count; i++) {
      const x = (hashRand(i) * width + t * 20 + Math.sin(t + i) * 20) % width;
      const y = (hashRand(i * 7) * height + Math.cos(t * 0.5 + i) * 30) % height;
      const tw = (Math.sin(t * 2 + i * 11) + 1) / 2;
      ctx.fillStyle = effect.color;
      ctx.globalAlpha = 0.5 + tw * 0.5;
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + tw * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  glitter: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(100 * effect.intensity);
    for (let i = 0; i < count; i++) {
      const x = (hashRand(i) * width + Math.sin(t + i) * 20) % width;
      const y = (hashRand(i * 7) * height + t * 80) % height;
      const tw = (Math.sin(t * 6 + i) + 1) / 2;
      ctx.fillStyle = effect.color;
      ctx.globalAlpha = 0.3 + tw * 0.7;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  },

  aurora: ({ ctx, effect, width, height, t }) => {
    for (let layer = 0; layer < 3; layer++) {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.5, `${effect.color}44`);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.5 * effect.intensity;
      ctx.beginPath();
      ctx.moveTo(0, height * 0.3 + layer * 30);
      const segs = 20;
      for (let i = 0; i <= segs; i++) {
        const x = (i / segs) * width;
        const y = height * 0.3 + layer * 30 + Math.sin(t * 0.4 + i * 0.3 + layer) * 60;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height * 0.7);
      ctx.lineTo(0, height * 0.7);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  lightning: ({ ctx, effect, width, height, t }) => {
    const phase = (t * 0.8) % 1;
    if (phase < 0.05 || (phase > 0.1 && phase < 0.13)) {
      const flash = phase < 0.05 ? 1 : 0.5;
      ctx.fillStyle = effect.color;
      ctx.globalAlpha = 0.4 * effect.intensity * flash;
      ctx.fillRect(0, 0, width, height);
      // bolt
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.9;
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      let x = width * (0.3 + hashRand(Math.floor(t * 0.8)) * 0.4);
      let y = 0;
      ctx.moveTo(x, y);
      for (let i = 0; i < 15; i++) {
        x += (hashRand(i + Math.floor(t * 0.8) * 100) - 0.5) * 60;
        y += height / 15;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  },

  'energy-orbs': ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(15 * effect.intensity);
    for (let i = 0; i < count; i++) {
      const x = (Math.sin(t * 0.4 + i) * 0.4 + 0.5) * width;
      const y = (Math.cos(t * 0.5 + i * 2) * 0.4 + 0.5) * height;
      const r = 8 + Math.sin(t * 2 + i) * 4;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
      grad.addColorStop(0, effect.color);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  plasma: ({ ctx, effect, width, height, t }) => {
    const cellSize = 12;
    for (let x = 0; x < width; x += cellSize) {
      for (let y = 0; y < height; y += cellSize) {
        const n = (Math.sin(x * 0.02 + t) + Math.sin(y * 0.03 + t * 1.2) + Math.sin((x + y) * 0.01 + t * 0.8)) / 3;
        const v = (n + 1) / 2;
        if (v > 0.5) {
          ctx.fillStyle = effect.color;
          ctx.globalAlpha = (v - 0.5) * 0.5 * effect.intensity;
          ctx.fillRect(x, y, cellSize, cellSize);
        }
      }
    }
    ctx.globalAlpha = 1;
  },

  electric: ({ ctx, effect, width, height, t, frame }) => {
    if (frame.bass > 0.4) {
      const start = { x: hashRand(Math.floor(t * 4)) * width, y: hashRand(Math.floor(t * 4) + 1) * height };
      const end = { x: hashRand(Math.floor(t * 4) + 2) * width, y: hashRand(Math.floor(t * 4) + 3) * height };
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 2;
      ctx.shadowColor = effect.color;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      const steps = 10;
      for (let i = 1; i < steps; i++) {
        const x = start.x + (end.x - start.x) * (i / steps) + (hashRand(i * 13 + Math.floor(t * 4)) - 0.5) * 40;
        const y = start.y + (end.y - start.y) * (i / steps) + (hashRand(i * 17 + Math.floor(t * 4)) - 0.5) * 40;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  },

  'light-rays': ({ ctx, effect, width, height, t }) => {
    const rays = 5;
    const cx = width * 0.5 + Math.sin(t * 0.1) * 100;
    const cy = -50;
    for (let i = 0; i < rays; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i / rays) * 0.6 - 0.3 + Math.sin(t * 0.2) * 0.1);
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, `${effect.color}66`);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.5 * effect.intensity;
      ctx.fillRect(-20, 0, 40, height);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  },

  'lens-flares': ({ ctx, effect, width, height, t }) => {
    const cx = width * 0.7 + Math.sin(t * 0.3) * 50;
    const cy = height * 0.3 + Math.cos(t * 0.3) * 30;
    const flares = [
      { dx: 0, dy: 0, r: 60 },
      { dx: -100, dy: 50, r: 20 },
      { dx: -200, dy: 100, r: 15 },
      { dx: 80, dy: -40, r: 30 },
    ];
    for (const f of flares) {
      const grad = ctx.createRadialGradient(cx + f.dx, cy + f.dy, 0, cx + f.dx, cy + f.dy, f.r);
      grad.addColorStop(0, `${effect.color}aa`);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.globalAlpha = effect.intensity;
      ctx.beginPath();
      ctx.arc(cx + f.dx, cy + f.dy, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  'film-grain': ({ ctx, effect, width, height }) => {
    const imgData = ctx.createImageData(Math.floor(width / 2), Math.floor(height / 2));
    for (let i = 0; i < imgData.data.length; i += 4) {
      const v = Math.random() * 255;
      imgData.data[i] = v;
      imgData.data[i + 1] = v;
      imgData.data[i + 2] = v;
      imgData.data[i + 3] = 25 * effect.intensity;
    }
    ctx.globalCompositeOperation = 'overlay';
    ctx.putImageData(imgData, 0, 0);
    // scale back up
    ctx.globalCompositeOperation = 'source-over';
  },

  vignette: ({ ctx, effect, width, height }) => {
    const grad = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.3, width / 2, height / 2, Math.max(width, height) * 0.7);
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(1, effect.color);
    ctx.fillStyle = grad;
    ctx.globalAlpha = effect.intensity;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
  },

  bokeh: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(20 * effect.intensity);
    for (let i = 0; i < count; i++) {
      const x = (hashRand(i) * width + Math.sin(t * 0.2 + i) * 40) % width;
      const y = (hashRand(i * 7) * height + Math.cos(t * 0.3 + i) * 40) % height;
      const r = 10 + hashRand(i * 11) * 40;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `${effect.color}88`);
      grad.addColorStop(0.7, `${effect.color}44`);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  'crt-scanlines': ({ ctx, effect, width, height }) => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.globalAlpha = effect.intensity;
    for (let y = 0; y < height; y += 3) {
      ctx.fillRect(0, y, width, 1);
    }
    ctx.globalAlpha = 1;
  },

  glitch: ({ ctx, effect, width, height, t }) => {
    const slices = Math.floor(8 * effect.intensity);
    for (let i = 0; i < slices; i++) {
      const y = hashRand(i + Math.floor(t * 5)) * height;
      const h = 10 + hashRand(i + 1 + Math.floor(t * 5)) * 30;
      const offset = (hashRand(i + 2 + Math.floor(t * 5)) - 0.5) * 40;
      ctx.fillStyle = effect.color;
      ctx.globalAlpha = 0.3;
      ctx.fillRect(offset, y, width, h);
    }
    ctx.globalAlpha = 1;
  },

  'vhs-noise': ({ ctx, effect, width, height }) => {
    const count = Math.floor(500 * effect.intensity);
    ctx.fillStyle = effect.color;
    for (let i = 0; i < count; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const w = 2 + Math.random() * 8;
      ctx.globalAlpha = Math.random() * 0.5;
      ctx.fillRect(x, y, w, 1);
    }
    ctx.globalAlpha = 1;
  },

  'pixel-dust': ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(150 * effect.intensity);
    ctx.fillStyle = effect.color;
    for (let i = 0; i < count; i++) {
      const x = (hashRand(i) * width + Math.sin(t * 0.5 + i) * 20) % width;
      const y = (hashRand(i * 7) * height + t * 50) % height;
      ctx.fillRect(Math.floor(x / 4) * 4, Math.floor(y / 4) * 4, 4, 4);
    }
  },

  'neon-grid': ({ ctx, effect, width, height, t }) => {
    const horizonY = height * 0.5;
    ctx.strokeStyle = effect.color;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = effect.color;
    ctx.shadowBlur = 10;
    ctx.globalAlpha = effect.intensity;
    // Horizontal lines
    const lines = 12;
    for (let i = 0; i < lines; i++) {
      const phase = ((i / lines) + t * 0.1) % 1;
      const y = horizonY + Math.pow(phase, 2) * (height - horizonY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    // Vertical perspective lines
    const cols = 20;
    for (let i = 0; i <= cols; i++) {
      const x = (i / cols) * width;
      ctx.beginPath();
      ctx.moveTo(width / 2, horizonY);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  },

  // ===== FUN (new) =====
  confetti: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(180 * effect.intensity);
    const palette = ['#fb7185', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f472b6'];
    for (let i = 0; i < count; i++) {
      const variance = hashRand(i * 11);
      const speed = 80 + variance * 100;
      const lx = hashRand(i) * width;
      const swing = Math.sin(t * 2 + i) * 25;
      const y = (hashRand(i * 7) * height + t * speed) % (height + 30);
      const x = lx + swing;
      const rot = t * (1 + variance * 3) + i;
      const w = 6 + variance * 6;
      const h = 10 + variance * 6;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = palette[i % palette.length];
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }
  },

  hearts: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(70 * effect.intensity);
    const drawHeart = (x: number, y: number, s: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y, x - s, y, x - s, y + s * 0.4);
      ctx.bezierCurveTo(x - s, y + s * 0.8, x, y + s, x, y + s * 1.2);
      ctx.bezierCurveTo(x, y + s, x + s, y + s * 0.8, x + s, y + s * 0.4);
      ctx.bezierCurveTo(x + s, y, x, y, x, y + s * 0.3);
      ctx.fill();
    };
    const palette = ['#f43f5e', '#fb7185', '#ec4899', '#f472b6'];
    for (let i = 0; i < count; i++) {
      const v = hashRand(i * 17);
      const x = (hashRand(i) * width + Math.sin(t * 0.8 + i) * 25) % width;
      const y = ((hashRand(i * 5) * height + t * (60 + v * 60)) % (height + 30)) - 30;
      const s = 6 + v * 16;
      ctx.globalAlpha = 0.75 * effect.intensity;
      drawHeart(x, y, s, palette[i % palette.length]);
    }
    ctx.globalAlpha = 1;
  },

  'music-notes': ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(60 * effect.intensity);
    const notes = ['♪', '♫', '♬', '♩', '♭', '♯'];
    ctx.fillStyle = effect.color;
    for (let i = 0; i < count; i++) {
      const v = hashRand(i * 23);
      const fs = 18 + v * 36;
      const x = (hashRand(i) * width + Math.sin(t + i) * 30) % width;
      const y = ((hashRand(i * 5) * height + t * (40 + v * 60)) % (height + 60)) - 60;
      ctx.font = `${fs}px Arial`;
      ctx.globalAlpha = (0.4 + v * 0.5) * effect.intensity;
      ctx.fillText(notes[i % notes.length], x, height - y);
    }
    ctx.globalAlpha = 1;
  },

  rainbow: ({ ctx, width, height, effect, t }) => {
    // animated rainbow arches that pulse and rotate slowly
    const cx = width / 2;
    const cy = height + 80;
    const colors = ['#f43f5e', '#fb923c', '#facc15', '#34d399', '#60a5fa', '#a78bfa', '#f472b6'];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(t * 0.2) * 0.05);
    ctx.globalAlpha = effect.intensity;
    const baseR = Math.min(width, height) * 0.55;
    colors.forEach((c, i) => {
      const r = baseR + i * 14 + Math.sin(t + i) * 4;
      ctx.strokeStyle = c;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI, 0);
      ctx.stroke();
    });
    ctx.restore();
  },

  fireworks: ({ ctx, width, height, effect, t }) => {
    // bursts originating at semi-random points, color-shifting
    const bursts = 5;
    ctx.save();
    for (let b = 0; b < bursts; b++) {
      const seed = b * 9.13;
      const period = 1.6 + hashRand(seed) * 1.2;
      const phase = (t / period + hashRand(seed * 2)) % 1;
      const cx = hashRand(seed * 3) * width;
      const cy = height * (0.18 + hashRand(seed * 5) * 0.35);
      const radius = phase * (Math.min(width, height) * 0.35);
      const fade = 1 - phase;
      if (fade <= 0) continue;
      const hue = (b * 60 + t * 30) % 360;
      ctx.globalAlpha = fade * effect.intensity;
      ctx.strokeStyle = `hsl(${hue} 90% 65%)`;
      ctx.lineWidth = 1.8;
      const lines = 28;
      for (let i = 0; i < lines; i++) {
        const a = (i / lines) * Math.PI * 2;
        const r1 = radius * 0.35;
        const r2 = radius;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        ctx.stroke();
      }
      // little embers fading
      for (let i = 0; i < lines; i++) {
        const a = (i / lines) * Math.PI * 2;
        const r = radius + (1 - fade) * 20;
        ctx.fillStyle = `hsla(${hue} 90% 80% / ${fade})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  },

  balloons: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(20 * effect.intensity);
    const palette = ['#f43f5e', '#facc15', '#34d399', '#60a5fa', '#a78bfa', '#fb7185'];
    for (let i = 0; i < count; i++) {
      const v = hashRand(i * 5);
      const r = 18 + v * 26;
      const x = hashRand(i) * width + Math.sin(t * 0.6 + i) * 20;
      const y = height + r + 10 - ((t * (30 + v * 30) + hashRand(i * 13) * (height + 60)) % (height + 80));
      const c = palette[i % palette.length];
      // balloon body
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.85, r, 0, 0, Math.PI * 2);
      ctx.fill();
      // highlight
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(x - r * 0.3, y - r * 0.3, r * 0.18, r * 0.28, -0.4, 0, Math.PI * 2);
      ctx.fill();
      // string
      ctx.strokeStyle = '#ffffff70';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y + r);
      ctx.bezierCurveTo(x + 6, y + r + 18, x - 6, y + r + 36, x, y + r + 48);
      ctx.stroke();
    }
  },

  stars: ({ ctx, effect, width, height, t }) => {
    const count = Math.floor(140 * effect.intensity);
    for (let i = 0; i < count; i++) {
      const v = hashRand(i * 11);
      const x = hashRand(i) * width;
      const y = hashRand(i * 7) * height;
      const tw = 0.4 + 0.6 * (0.5 + Math.sin(t * (1 + v * 4) + i) * 0.5);
      const r = 0.8 + v * 2;
      ctx.fillStyle = effect.color;
      ctx.globalAlpha = tw * effect.intensity;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  // ===== CUSTOM UPLOAD (chromakeyed) =====
  'custom-upload': (args) => {
    // Drawn from PreviewCanvas using a helper since it needs access to
    // video elements + the customEffects asset list. We render a label
    // here in case nothing is attached yet.
    if (!args.effect.customId) {
      args.ctx.save();
      args.ctx.fillStyle = 'rgba(255,255,255,0.05)';
      args.ctx.fillRect(0, 0, args.width, args.height);
      args.ctx.restore();
    }
  },
};

export function renderEffect(args: EffectRenderArgs) {
  const fn = renderers[args.effect.presetId];
  if (fn) fn(args);
}
