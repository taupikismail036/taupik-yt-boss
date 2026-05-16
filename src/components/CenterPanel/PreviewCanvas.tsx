import { useEffect, useRef, useState } from 'react';
import { useProjectStore } from '../../store/useProjectStore';
import { audioEngine } from '../../audio/AudioEngine';
import { renderVisualizer } from '../../visualizers/renderers';
import { renderEffect } from '../../effects/renderers';

const ASPECT_DIMS: Record<string, [number, number]> = {
  '16:9': [1920, 1080],
  '9:16': [1080, 1920],
  '1:1': [1080, 1080],
  '4:5': [1080, 1350],
  '4:3': [1440, 1080],
  '21:9': [2560, 1080],
};

interface LoadedAsset {
  url: string;
  type: 'image' | 'video';
  el: HTMLImageElement | HTMLVideoElement;
  ready: boolean;
}

const assetCache = new Map<string, LoadedAsset>();

function loadImage(url: string): LoadedAsset {
  if (assetCache.has(url)) return assetCache.get(url)!;
  const el = new Image();
  const a: LoadedAsset = { url, type: 'image', el, ready: false };
  el.crossOrigin = 'anonymous';
  el.onload = () => { a.ready = true; };
  el.src = url;
  assetCache.set(url, a);
  return a;
}

function loadVideo(url: string): LoadedAsset {
  if (assetCache.has(url)) return assetCache.get(url)!;
  const el = document.createElement('video');
  const a: LoadedAsset = { url, type: 'video', el, ready: false };
  el.muted = true;
  el.loop = true;
  el.playsInline = true;
  el.crossOrigin = 'anonymous';
  el.onloadeddata = () => { a.ready = true; el.play().catch(() => {}); };
  el.src = url;
  assetCache.set(url, a);
  return a;
}

// Off-screen scratch canvas for chromakey processing.
const chromaCanvas: HTMLCanvasElement = typeof document !== 'undefined' ? document.createElement('canvas') : null as unknown as HTMLCanvasElement;
const chromaCtx = chromaCanvas?.getContext('2d', { willReadFrequently: true }) ?? null;

function blendModeToComposite(m?: 'screen' | 'normal' | 'lighter'): GlobalCompositeOperation {
  switch (m) {
    case 'screen': return 'screen';
    case 'lighter': return 'lighter';
    default: return 'source-over';
  }
}

function drawCustomEffect(
  ctx: CanvasRenderingContext2D,
  custom: { url: string; chroma: 'green' | 'black' | 'white' | 'none'; threshold: number; blendMode?: 'screen' | 'normal' | 'lighter' },
  W: number,
  H: number,
  intensity: number,
) {
  const asset = loadVideo(custom.url);
  if (!asset.ready) return;
  const video = asset.el as HTMLVideoElement;
  if (video.paused) video.play().catch(() => {});
  const vw = video.videoWidth || 1;
  const vh = video.videoHeight || 1;

  if (custom.chroma === 'none') {
    ctx.save();
    ctx.globalAlpha = intensity;
    ctx.globalCompositeOperation = blendModeToComposite(custom.blendMode);
    // cover
    const sa = vw / vh, ta = W / H;
    let dw: number, dh: number;
    if (sa > ta) { dh = H; dw = dh * sa; } else { dw = W; dh = dw / sa; }
    ctx.drawImage(video, (W - dw) / 2, (H - dh) / 2, dw, dh);
    ctx.restore();
    return;
  }

  if (!chromaCtx || !chromaCanvas) return;
  // Render at a lower resolution for perf, then scale back up.
  const targetW = Math.min(640, vw);
  const scale = targetW / vw;
  chromaCanvas.width = targetW;
  chromaCanvas.height = Math.round(vh * scale);
  chromaCtx.drawImage(video, 0, 0, chromaCanvas.width, chromaCanvas.height);
  let img: ImageData;
  try {
    img = chromaCtx.getImageData(0, 0, chromaCanvas.width, chromaCanvas.height);
  } catch {
    // Tainted canvas (cross-origin). Just draw the video as-is.
    ctx.save();
    ctx.globalAlpha = intensity;
    ctx.globalCompositeOperation = blendModeToComposite(custom.blendMode);
    ctx.drawImage(video, 0, 0, W, H);
    ctx.restore();
    return;
  }
  const data = img.data;
  // threshold: 0..1 -> tolerance for the chroma color.
  const tol = 30 + custom.threshold * 200; // 30..230
  if (custom.chroma === 'green') {
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      // green dominance score
      const diff = g - (r + b) / 2;
      if (diff > tol * 0.3 && g > 60) {
        // also reduce green spill
        data[i + 3] = 0;
      } else if (diff > 0) {
        // partial transparency for edges
        const t = Math.max(0, 1 - diff / (tol * 0.3));
        data[i + 3] = Math.floor(data[i + 3] * t);
        data[i + 1] = Math.min(g, (r + b) / 2 + 20); // suppress green spill
      }
    }
  } else if (custom.chroma === 'black') {
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const lum = (r + g + b) / 3;
      if (lum < tol) data[i + 3] = 0;
      else if (lum < tol * 2) data[i + 3] = Math.floor(data[i + 3] * ((lum - tol) / tol));
    }
  } else if (custom.chroma === 'white') {
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const lum = (r + g + b) / 3;
      if (lum > 255 - tol) data[i + 3] = 0;
      else if (lum > 255 - tol * 2) data[i + 3] = Math.floor(data[i + 3] * ((255 - tol - lum) / -tol + 1));
    }
  }
  chromaCtx.putImageData(img, 0, 0);
  ctx.save();
  ctx.globalAlpha = intensity;
  ctx.globalCompositeOperation = blendModeToComposite(custom.blendMode);
  // Draw the chromakeyed result covering the full canvas.
  ctx.drawImage(chromaCanvas, 0, 0, W, H);
  ctx.restore();
}

export default function PreviewCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [displaySize, setDisplaySize] = useState({ w: 800, h: 450 });
  const project = useProjectStore();
  const projectRef = useRef(project);
  const animationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    projectRef.current = project;
  });

  // Drag state
  const [drag, setDrag] = useState<null | { type: 'image' | 'visualizer' | 'text' | 'lyrics'; id: string | number; startX: number; startY: number; origX: number; origY: number }>(null);

  const [aspectW, aspectH] = ASPECT_DIMS[project.aspectRatio];

  // Resize observer for responsive scale
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const containerW = rect.width;
      const containerH = rect.height;
      const aspect = aspectW / aspectH;
      let w = containerW;
      let h = containerW / aspect;
      if (h > containerH) {
        h = containerH;
        w = h * aspect;
      }
      setDisplaySize({ w: Math.floor(w), h: Math.floor(h) });
    });
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [aspectW, aspectH]);

  // Setup canvas internal resolution to logical aspect dims (scaled down for perf)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scale = Math.min(1, 1280 / aspectW);
    canvas.width = Math.round(aspectW * scale);
    canvas.height = Math.round(aspectH * scale);
  }, [aspectW, aspectH]);

  useEffect(() => {
    startTimeRef.current = performance.now();
    const renderFrame = () => {
    const canvas = canvasRef.current;
    if (!canvas) { animationRef.current = requestAnimationFrame(renderFrame); return; }
    const ctx = canvas.getContext('2d');
    if (!ctx) { animationRef.current = requestAnimationFrame(renderFrame); return; }
    const W = canvas.width;
    const H = canvas.height;
    const state = projectRef.current;
    const t = (performance.now() - startTimeRef.current) / 1000;

    // Get audio frame
    const isPlaying = state.audio.isPlaying;
    const frame = isPlaying ? audioEngine.getFrame() : audioEngine.getSimulatedFrame(t);

    // --- Background ---
    const bgItems = state.background.items;
    const bgCount = bgItems.length;
    const slideDuration = Math.max(1, state.background.transitionDuration * 4);
    const idx = Math.floor((t / slideDuration) % bgCount);
    const nextIdx = (idx + 1) % bgCount;
    const phase = ((t / slideDuration) % 1);
    const transitionPhase = Math.min(1, phase * (slideDuration / Math.max(0.1, state.background.transitionDuration)));

    const drawBg = (item: typeof bgItems[number], alpha: number, kbT: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const blur = state.background.blur;
      if (blur > 0) ctx.filter = `blur(${blur}px)`;
      if (item.type === 'gradient' && item.color) {
        // Parse gradient with a temp canvas
        const grad = parseGradient(ctx, item.color, W, H);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      } else if (item.type === 'color' && item.color) {
        ctx.fillStyle = item.color;
        ctx.fillRect(0, 0, W, H);
      } else if (item.type === 'image' && item.url) {
        const asset = loadImage(item.url);
        if (asset.ready) drawCover(ctx, asset.el as HTMLImageElement, W, H, state.background.enableKenBurns ? kbT : 0);
      } else if (item.type === 'video' && item.url) {
        const asset = loadVideo(item.url);
        if (asset.ready) drawCover(ctx, asset.el as HTMLVideoElement, W, H, 0);
      }
      ctx.filter = 'none';
      ctx.restore();
    };

    if (bgItems[idx]) drawBg(bgItems[idx], 1 - transitionPhase * 0.0, phase);
    if (bgCount > 1 && transitionPhase < 1 && bgItems[nextIdx]) {
      drawBg(bgItems[nextIdx], transitionPhase, 0);
    }

    // Darken
    if (state.background.darken > 0) {
      ctx.fillStyle = `rgba(0,0,0,${state.background.darken})`;
      ctx.fillRect(0, 0, W, H);
    }

    // --- Effects (lower layer) ---
    state.effects.forEach((eff) => {
      if (!eff.visible) return;
      if (eff.presetId === 'custom-upload' && eff.customId) {
        const custom = state.customEffects.find((c) => c.id === eff.customId);
        if (custom) {
          drawCustomEffect(ctx, custom, W, H, eff.intensity);
          return;
        }
      }
      renderEffect({ ctx, frame, effect: eff, width: W, height: H, t });
    });

    // --- Images ---
    state.images.forEach((img) => {
      if (!img.visible) return;
      const asset = loadImage(img.url);
      if (!asset.ready) return;
      const cx = img.x * W;
      const cy = img.y * H;
      const w = img.width * W;
      const h = img.height * H;
      let scale = 1;
      if (img.beatZoom) {
        const v = img.beatZoomBand === 'bass' ? frame.bass : img.beatZoomBand === 'mid' ? frame.mid : frame.treble;
        scale = 1 + v * img.beatZoomAmount;
      }
      ctx.save();
      ctx.globalAlpha = img.opacity;
      ctx.translate(cx, cy);
      if (img.rotation !== 'none') {
        const dir = img.rotation === 'right' ? 1 : -1;
        ctx.rotate(dir * t * (img.rotationSpeed * Math.PI / 180));
      }
      ctx.scale(scale, scale);
      const drawW = w;
      const drawH = h;
      ctx.beginPath();
      if (img.shape === 'circle') {
        const r = Math.min(drawW, drawH) / 2;
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(asset.el as HTMLImageElement, -r, -r, r * 2, r * 2);
        if (img.outline) {
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.strokeStyle = img.outlineColor;
          ctx.lineWidth = img.outlineWidth;
          ctx.stroke();
        }
      } else if (img.shape === 'rounded') {
        const r = 16;
        ctx.beginPath();
        ctx.roundRect(-drawW / 2, -drawH / 2, drawW, drawH, r);
        ctx.clip();
        ctx.drawImage(asset.el as HTMLImageElement, -drawW / 2, -drawH / 2, drawW, drawH);
        if (img.outline) {
          ctx.beginPath();
          ctx.roundRect(-drawW / 2, -drawH / 2, drawW, drawH, r);
          ctx.strokeStyle = img.outlineColor;
          ctx.lineWidth = img.outlineWidth;
          ctx.stroke();
        }
      } else {
        ctx.drawImage(asset.el as HTMLImageElement, -drawW / 2, -drawH / 2, drawW, drawH);
        if (img.outline) {
          ctx.strokeStyle = img.outlineColor;
          ctx.lineWidth = img.outlineWidth;
          ctx.strokeRect(-drawW / 2, -drawH / 2, drawW, drawH);
        }
      }
      ctx.restore();
    });

    // --- Visualizers ---
    state.visualizers.forEach((vis) => {
      if (!vis.visible) return;
      const cx = vis.x * W;
      const cy = vis.y * H;
      const w = vis.width * W;
      const h = vis.height * H;
      renderVisualizer({ ctx, frame, cfg: vis, bounds: { x: cx, y: cy, w, h }, t });
    });

    // --- Texts ---
    state.texts.forEach((text) => {
      if (!text.visible) return;
      const cx = text.x * W;
      const cy = text.y * H;
      let scale = 1;
      if (text.beatZoom) {
        scale = 1 + frame.bass * text.beatZoomAmount;
      }
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      const fontSize = text.fontSize * (H / 1080);
      ctx.font = `${text.italic ? 'italic ' : ''}${text.fontWeight} ${fontSize}px ${text.fontFamily}`;
      ctx.textAlign = text.align;
      ctx.textBaseline = 'middle';
      if (text.shadow) {
        ctx.shadowColor = text.shadowColor;
        ctx.shadowBlur = 16;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 4;
      }
      if (text.strokeWidth > 0) {
        ctx.strokeStyle = text.strokeColor;
        ctx.lineWidth = text.strokeWidth;
        ctx.strokeText(text.text, 0, 0);
      }
      ctx.fillStyle = text.color;
      ctx.fillText(text.text, 0, 0);
      ctx.restore();
    });

    // --- Lyrics ---
    if (state.lyrics.enabled && state.lyrics.lines.length > 0) {
      const ct = state.audio.currentTime;
      const visibleLines = getDisplayLines(state.lyrics.lines, state.lyrics.autoSkipIntro);
      // Guard: don't render anything until the first visible line's start time.
      const firstLineTime = visibleLines.length > 0 ? visibleLines[0].time : Infinity;
      if (ct >= firstLineTime) {
        const idx = visibleLines.findIndex((line, i) => {
          const next = visibleLines[i + 1];
          const end = line.endTime ?? next?.time ?? (line.time + 4);
          return line.time <= ct && ct < end;
        });
        const line = idx >= 0 ? visibleLines[idx] : null;
        if (line) {
          const next = visibleLines[idx + 1];
          const lineEnd = line.endTime ?? next?.time ?? (line.time + 4);
          renderLyricLine(ctx, line, lineEnd, state.lyrics, W, H, ct, t);
        }
      }
    }

    // --- Selection outlines ---
    if (state.selectedLayerId && state.selectedLayerType) {
      drawSelectionOutline(ctx, state, W, H);
    }

    animationRef.current = requestAnimationFrame(renderFrame);
    };
    animationRef.current = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animationRef.current);
  }, []);

  // Drag handlers
  const onMouseDown = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width;
    const my = (e.clientY - rect.top) / rect.height;
    const state = projectRef.current;
    // Check texts first (top-most)
    for (let i = state.texts.length - 1; i >= 0; i--) {
      const t = state.texts[i];
      if (!t.visible || t.locked) continue;
      const dx = mx - t.x;
      const dy = my - t.y;
      if (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.05) {
        state.selectLayer(t.id, 'text');
        setDrag({ type: 'text', id: t.id, startX: mx, startY: my, origX: t.x, origY: t.y });
        return;
      }
    }
    // Check images
    for (let i = state.images.length - 1; i >= 0; i--) {
      const img = state.images[i];
      if (!img.visible || img.locked) continue;
      const dx = mx - img.x;
      const dy = my - img.y;
      if (Math.abs(dx) < img.width / 2 && Math.abs(dy) < img.height / 2) {
        state.selectLayer(img.id, 'image');
        setDrag({ type: 'image', id: img.id, startX: mx, startY: my, origX: img.x, origY: img.y });
        return;
      }
    }
    // Check visualizers
    for (let i = state.visualizers.length - 1; i >= 0; i--) {
      const v = state.visualizers[i];
      if (!v.visible) continue;
      const dx = mx - v.x;
      const dy = my - v.y;
      if (Math.abs(dx) < v.width / 2 && Math.abs(dy) < v.height / 2) {
        state.selectLayer(`vis-${i}`, 'visualizer');
        setDrag({ type: 'visualizer', id: i, startX: mx, startY: my, origX: v.x, origY: v.y });
        return;
      }
    }
    // Check lyrics (draggable when enabled)
    if (state.lyrics.enabled) {
      const lx = state.lyrics.position.x;
      const ly = state.lyrics.position.y;
      // approximate hit area: ~half-width 0.45 (lower-third / wide cards), ~half-height 0.08
      if (Math.abs(mx - lx) < 0.45 && Math.abs(my - ly) < 0.09) {
        state.selectLayer('lyrics', 'lyrics');
        setDrag({ type: 'lyrics', id: 'lyrics', startX: mx, startY: my, origX: lx, origY: ly });
        return;
      }
    }
    state.selectLayer(null, null);
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!drag) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width;
    const my = (e.clientY - rect.top) / rect.height;
    const newX = Math.max(0, Math.min(1, drag.origX + (mx - drag.startX)));
    const newY = Math.max(0, Math.min(1, drag.origY + (my - drag.startY)));
    const state = projectRef.current;
    if (drag.type === 'image') state.updateImageLayer(drag.id as string, { x: newX, y: newY });
    else if (drag.type === 'visualizer') state.updateVisualizer(drag.id as number, { x: newX, y: newY });
    else if (drag.type === 'text') state.updateTextLayer(drag.id as string, { x: newX, y: newY });
    else if (drag.type === 'lyrics') state.setLyrics({ position: { x: newX, y: newY } });
  };

  const onMouseUp = () => setDrag(null);

  return (
    <div ref={containerRef} className="flex-1 flex items-center justify-center p-6 bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950 relative overflow-hidden">
      <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs text-purple-300/70 bg-slate-900/60 px-3 py-1 rounded-full border border-purple-500/20">
        Preview · {project.aspectRatio} · {aspectW}×{aspectH}
      </div>
      <div
        style={{ width: displaySize.w, height: displaySize.h }}
        className="relative rounded-xl overflow-hidden shadow-2xl shadow-purple-900/50 ring-1 ring-purple-500/20"
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-move block"
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
        />
      </div>
    </div>
  );
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLVideoElement,
  W: number,
  H: number,
  kbT: number,
) {
  const iw = ('videoWidth' in img) ? (img.videoWidth || 1) : (img.naturalWidth || 1);
  const ih = ('videoHeight' in img) ? (img.videoHeight || 1) : (img.naturalHeight || 1);
  const sa = iw / ih;
  const ta = W / H;
  let dw: number;
  let dh: number;
  if (sa > ta) {
    dh = H * 1.1;
    dw = dh * sa;
  } else {
    dw = W * 1.1;
    dh = dw / sa;
  }
  const zoom = 1 + kbT * 0.05;
  dw *= zoom; dh *= zoom;
  const dx = (W - dw) / 2 + Math.sin(kbT * Math.PI) * 20;
  const dy = (H - dh) / 2 + Math.cos(kbT * Math.PI) * 10;
  ctx.drawImage(img as CanvasImageSource, dx, dy, dw, dh);
}

function parseGradient(ctx: CanvasRenderingContext2D, css: string, W: number, H: number): CanvasGradient {
  // Very lightweight parser supporting linear-gradient(angle, c1 p%, c2 p%, ...)
  const m = css.match(/linear-gradient\(([^)]+)\)/);
  let angle = 135;
  let stops: { color: string; pos: number }[] = [];
  if (m) {
    const parts = m[1].split(/,(?![^()]*\))/g).map((s) => s.trim());
    if (parts[0].endsWith('deg')) {
      angle = parseFloat(parts[0]);
      parts.shift();
    }
    parts.forEach((p, i) => {
      const sm = p.match(/(.+?)\s+(\d+)%$/);
      if (sm) stops.push({ color: sm[1].trim(), pos: parseFloat(sm[2]) / 100 });
      else stops.push({ color: p, pos: i / Math.max(1, parts.length - 1) });
    });
  } else {
    stops = [{ color: css, pos: 0 }, { color: css, pos: 1 }];
  }
  const rad = (angle - 90) * (Math.PI / 180);
  const cx = W / 2, cy = H / 2;
  const len = Math.max(W, H) / 2;
  const x1 = cx - Math.cos(rad) * len;
  const y1 = cy - Math.sin(rad) * len;
  const x2 = cx + Math.cos(rad) * len;
  const y2 = cy + Math.sin(rad) * len;
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  stops.forEach((s) => g.addColorStop(Math.max(0, Math.min(1, s.pos)), s.color));
  return g;
}

// ---- Lyrics helpers ----
type Lyrics = ReturnType<typeof useProjectStore.getState>['lyrics'];
type LyricLineT = Lyrics['lines'][number];

// Bracketed/parenthesised Whisper artifacts:
// e.g. [music], (instrumental), [applause], [intro], (verse 1), [chorus]...
const INTRO_MARKERS_BRACKETED = /^\s*[[(](music|musique|instrumental|intro|outro|verse(?:\s*\d+)?|chorus|bridge|pre-chorus|refrain|hook|interlude|applause|silence|sound effects|background music|no speech|inaudible|.*?\.{3,})[\])]\s*$/i;

// Bare section markers without brackets (whole-line matches):
// e.g. "Intro", "Intro:", "Verse 1", "Chorus", "Bridge", "Outro"
const INTRO_MARKERS_BARE = /^\s*(intro|outro|verse(?:\s*\d+)?|chorus|bridge|pre-chorus|refrain|hook|interlude|instrumental)\s*[:\-–—]?\s*$/i;

// Lines whose only letter-characters are these section keywords, ignoring
// surrounding punctuation/music notes (♪, ~, …).
const INTRO_KEYWORDS_RX = /\b(intro|outro|verse|chorus|bridge|pre-chorus|refrain|hook|interlude|instrumental|music)\b/i;

function getDisplayLines(lines: LyricLineT[], autoSkip: boolean): LyricLineT[] {
  if (!autoSkip) return lines;
  return lines.filter((l) => {
    const t = l.text.trim();
    if (!t) return false;
    if (INTRO_MARKERS_BRACKETED.test(t)) return false;
    if (INTRO_MARKERS_BARE.test(t)) return false;
    // also drop lines that are only punctuation/symbols (♪, ~, etc.)
    if (!/[\p{L}\p{N}]/u.test(t)) return false;
    // if the line has only a couple of word-tokens and they are all section
    // markers, drop it too. e.g. "♪ Intro ♪", "(Verse 1)", "— intro —"
    const letters = t.replace(/[^\p{L}\s]/gu, ' ').trim();
    if (letters && letters.split(/\s+/).length <= 3 && INTRO_KEYWORDS_RX.test(letters)) {
      // make sure the line is *dominated* by the keyword (>=60% of letters)
      const m = letters.match(INTRO_KEYWORDS_RX);
      if (m && m[0].length / letters.length >= 0.5) return false;
    }
    return true;
  });
}

function applyCase(s: string, c: Lyrics['textCase']): string {
  switch (c) {
    case 'upper': return s.toUpperCase();
    case 'lower': return s.toLowerCase();
    case 'title':
      return s.replace(/\S+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
    case 'sentence': {
      const lower = s.toLowerCase();
      return lower.replace(/(^|[.!?]\s+)(\p{L})/gu, (_m, p1, p2) => p1 + p2.toUpperCase());
    }
    default: return s;
  }
}

function renderLyricLine(
  ctx: CanvasRenderingContext2D,
  rawLine: LyricLineT,
  lineEnd: number,
  cfg: Lyrics,
  W: number,
  H: number,
  ct: number, // audio currentTime (seconds)
  t: number,  // wall clock time for glow/wave
) {
  const text = applyCase(rawLine.text, cfg.textCase);
  const line: LyricLineT = { ...rawLine, text };

  const cx = cfg.position.x * W;
  const cy = cfg.position.y * H;
  const fontSize = cfg.fontSize * (H / 1080);
  ctx.save();
  ctx.font = `${cfg.italic ? 'italic ' : ''}${cfg.fontWeight} ${fontSize}px ${cfg.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Audio-precise progress through this line [0..1]
  const lineDuration = Math.max(0.1, lineEnd - line.time);
  const progress = Math.max(0, Math.min(1, (ct - line.time) / lineDuration));

  // Style backdrop
  const drawBackdrop = () => {
    const metrics = ctx.measureText(text);
    const padX = 30, padY = 18;
    const cardW = metrics.width + padX * 2;
    const cardH = fontSize + padY * 2;
    if (cfg.style === 'centered-card' || cfg.style === 'karaoke-card' || cfg.style === 'neon-glow') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.beginPath();
      ctx.roundRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 12);
      ctx.fill();
    } else if (cfg.style === 'lower-third') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, cy - cardH / 2, W, cardH);
    } else if (cfg.style === 'cinematic') {
      // thin horizontal accent bars above and below text (no full backdrop)
      ctx.fillStyle = `${cfg.highlightColor}aa`;
      const bw = Math.min(W * 0.3, metrics.width + 60);
      ctx.fillRect(cx - bw / 2, cy - cardH / 2 - 6, bw, 2);
      ctx.fillRect(cx - bw / 2, cy + cardH / 2 + 4, bw, 2);
    } else if (cfg.style === 'karaoke-bar') {
      // backdrop + a separate progress bar underneath
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.beginPath();
      ctx.roundRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 10);
      ctx.fill();
      const barW = cardW * 0.85;
      const barH = 6;
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, cy + cardH / 2 + 8, barW, barH, 3);
      ctx.fill();
      ctx.fillStyle = cfg.highlightColor;
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, cy + cardH / 2 + 8, barW * progress, barH, 3);
      ctx.fill();
    }
  };
  drawBackdrop();

  // intro-to-line easing (0..1 across first 0.25s)
  const intro = Math.min(1, (ct - line.time) / 0.25);
  // outro fade: last 0.2s of the line
  const outroStart = Math.max(0, lineDuration - 0.2);
  const outro = ct - line.time > outroStart ? Math.max(0, 1 - (ct - line.time - outroStart) / 0.2) : 1;
  const alpha = Math.min(intro, outro);
  let yOffset = 0;
  let scale = 1;

  switch (cfg.animation) {
    case 'fade':
      // alpha set by intro/outro
      break;
    case 'slide-up':
      yOffset = (1 - intro) * 30;
      break;
    case 'slide-down':
      yOffset = -(1 - intro) * 30;
      break;
    case 'scale':
      scale = 0.6 + intro * 0.4;
      break;
    case 'glow-pulse':
      ctx.shadowColor = cfg.highlightColor;
      ctx.shadowBlur = 25 + Math.sin(t * 4) * 10;
      break;
    case 'bounce': {
      const bp = Math.min(1, (ct - line.time) / 0.45);
      // ease-out-bounce-ish
      const k = 1 - Math.pow(1 - bp, 3);
      yOffset = (1 - k) * -40;
      scale = 0.85 + k * 0.15;
      break;
    }
    case 'typewriter': {
      const totalChars = text.length;
      // Use line duration so the typewriter completes within the spoken line
      const visible = Math.max(0, Math.min(totalChars, Math.floor(progress * totalChars * 1.05)));
      const visibleText = text.slice(0, visible);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = cfg.color;
      if (cfg.style === 'neon-glow') {
        ctx.shadowColor = cfg.highlightColor;
        ctx.shadowBlur = 30;
      }
      ctx.fillText(visibleText, cx, cy);
      // blinking cursor
      const m = ctx.measureText(visibleText);
      if (Math.floor(t * 2) % 2 === 0 && visible < totalChars) {
        ctx.fillRect(cx - ctx.measureText(text).width / 2 + m.width + 2, cy - fontSize / 2, 2, fontSize);
      }
      ctx.restore();
      return;
    }
    case 'karaoke': {
      // word-level wipe when timings are available
      ctx.globalAlpha = alpha;
      const words = line.words;
      ctx.fillStyle = cfg.color;
      ctx.fillText(text, cx, cy);
      const fullMetrics = ctx.measureText(text);
      const left = cx - fullMetrics.width / 2;
      ctx.save();
      let fraction = progress;
      if (words && words.length) {
        // measure each word width using the same font
        let xCursor = left;
        let highlightUntil = left;
        for (const w of words) {
          const cased = applyCase(w.text, cfg.textCase);
          const wm = ctx.measureText(cased + ' ').width;
          const wordEnd = Math.max(w.end, w.start + 0.05);
          const wordDur = Math.max(0.05, wordEnd - w.start);
          const wp = Math.max(0, Math.min(1, (ct - w.start) / wordDur));
          highlightUntil = xCursor + wm * wp;
          if (ct < w.start) break;
          xCursor += wm;
        }
        fraction = (highlightUntil - left) / Math.max(1, fullMetrics.width);
      }
      ctx.beginPath();
      ctx.rect(left, cy - fontSize, Math.max(0, fullMetrics.width * fraction), fontSize * 2);
      ctx.clip();
      ctx.fillStyle = cfg.highlightColor;
      if (cfg.style === 'neon-glow') {
        ctx.shadowColor = cfg.highlightColor;
        ctx.shadowBlur = 25;
      }
      ctx.fillText(text, cx, cy);
      ctx.restore();
      ctx.restore();
      return;
    }
    case 'karaoke-fill': {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = cfg.color;
      ctx.fillText(text, cx, cy);
      const fullMetrics = ctx.measureText(text);
      const left = cx - fullMetrics.width / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, cy - fontSize, fullMetrics.width * progress, fontSize * 2);
      ctx.clip();
      ctx.fillStyle = cfg.highlightColor;
      ctx.fillText(text, cx, cy);
      ctx.restore();
      ctx.restore();
      return;
    }
    case 'word-pop': {
      ctx.globalAlpha = alpha;
      const words = line.words ?? text.split(/(\s+)/).filter((p) => p.trim().length > 0).map((w, i, arr) => {
        const each = lineDuration / arr.length;
        return { start: line.time + i * each, end: line.time + (i + 1) * each, text: w };
      });
      const total = ctx.measureText(text).width;
      let xCursor = cx - total / 2;
      ctx.textAlign = 'left';
      for (const w of words) {
        const cased = applyCase(w.text, cfg.textCase);
        const wm = ctx.measureText(cased + ' ').width;
        const wordIn = Math.max(0, Math.min(1, (ct - w.start) / 0.15));
        if (ct < w.start) {
          xCursor += wm;
          continue;
        }
        const wordEnd = Math.max(w.end, w.start + 0.05);
        const past = ct > wordEnd;
        const useHighlight = !past;
        const popScale = 0.6 + wordIn * 0.4;
        ctx.save();
        ctx.translate(xCursor + ctx.measureText(cased).width / 2, cy);
        ctx.scale(popScale, popScale);
        ctx.globalAlpha = alpha * wordIn;
        if (useHighlight) {
          ctx.shadowColor = cfg.highlightColor;
          ctx.shadowBlur = 18;
          ctx.fillStyle = cfg.highlightColor;
        } else {
          ctx.fillStyle = cfg.color;
        }
        ctx.textAlign = 'center';
        ctx.fillText(cased, 0, 0);
        ctx.restore();
        xCursor += wm;
      }
      ctx.restore();
      return;
    }
    case 'wave':
      break;
  }

  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy + yOffset);
  ctx.scale(scale, scale);
  if (cfg.animation === 'wave') {
    const chars = text.split('');
    let xCursor = -ctx.measureText(text).width / 2;
    chars.forEach((ch, i) => {
      const m = ctx.measureText(ch);
      const wy = Math.sin(t * 3 + i * 0.4) * 8;
      ctx.fillStyle = cfg.color;
      if (cfg.style === 'neon-glow') {
        ctx.shadowColor = cfg.highlightColor;
        ctx.shadowBlur = 25;
      }
      ctx.textAlign = 'left';
      ctx.fillText(ch, xCursor + m.width / 2, wy);
      xCursor += m.width;
    });
  } else {
    if (cfg.style === 'neon-glow') {
      ctx.shadowColor = cfg.highlightColor;
      ctx.shadowBlur = 28;
    }
    ctx.fillStyle = cfg.color;
    ctx.fillText(text, 0, 0);
  }
  ctx.restore();
}

function drawSelectionOutline(
  ctx: CanvasRenderingContext2D,
  state: ReturnType<typeof useProjectStore.getState>,
  W: number,
  H: number,
) {
  ctx.save();
  ctx.strokeStyle = '#a78bfa';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  if (state.selectedLayerType === 'image') {
    const img = state.images.find((i) => i.id === state.selectedLayerId);
    if (img) {
      ctx.strokeRect((img.x - img.width / 2) * W, (img.y - img.height / 2) * H, img.width * W, img.height * H);
    }
  } else if (state.selectedLayerType === 'visualizer') {
    const idx = parseInt(String(state.selectedLayerId).replace('vis-', ''), 10);
    const v = state.visualizers[idx];
    if (v) ctx.strokeRect((v.x - v.width / 2) * W, (v.y - v.height / 2) * H, v.width * W, v.height * H);
  } else if (state.selectedLayerType === 'text') {
    const text = state.texts.find((t) => t.id === state.selectedLayerId);
    if (text) {
      const sz = text.fontSize * (H / 1080);
      ctx.strokeRect(text.x * W - 100, text.y * H - sz / 2 - 5, 200, sz + 10);
    }
  } else if (state.selectedLayerType === 'lyrics') {
    const sz = state.lyrics.fontSize * (H / 1080);
    ctx.strokeRect(state.lyrics.position.x * W - 160, state.lyrics.position.y * H - sz / 2 - 10, 320, sz + 20);
  }
  ctx.restore();
}
