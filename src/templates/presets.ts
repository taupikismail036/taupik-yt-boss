import type { ProjectState, Template, TextLayer, VisualizerConfig, BackgroundConfig, EffectInstance } from '../types';

const mkText = (over: Partial<TextLayer>): TextLayer => ({
  id: crypto.randomUUID(),
  text: '',
  x: 0.5,
  y: 0.5,
  fontFamily: 'Inter',
  fontSize: 72,
  fontWeight: 700,
  italic: false,
  color: '#ffffff',
  strokeColor: '#000000',
  strokeWidth: 0,
  shadow: true,
  shadowColor: '#000000',
  align: 'center',
  beatZoom: false,
  beatZoomAmount: 0.1,
  visible: true,
  locked: false,
  ...over,
});

const mkVis = (over: Partial<VisualizerConfig>): VisualizerConfig => ({
  presetId: 'bar-classic',
  x: 0.5,
  y: 0.85,
  width: 0.8,
  height: 0.25,
  color1: '#a78bfa',
  color2: '#ec4899',
  color3: '#fb923c',
  sensitivity: 1,
  smoothing: 0.7,
  thickness: 4,
  glow: 0.5,
  mirror: true,
  visible: true,
  ...over,
});

const mkBg = (over: Partial<BackgroundConfig>): BackgroundConfig => ({
  items: [{ id: 'b1', type: 'gradient', color: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 100%)' }],
  transitionDuration: 2,
  transitionType: 'fade',
  blur: 0,
  darken: 0.3,
  enableKenBurns: true,
  ...over,
});

const mkEffect = (presetId: string, over: Partial<EffectInstance> = {}): EffectInstance => ({
  id: crypto.randomUUID(),
  presetId,
  intensity: 0.7,
  color: '#ffffff',
  visible: true,
  ...over,
});

const apply = (over: Partial<ProjectState>): Partial<ProjectState> => over;

export const TEMPLATES: Template[] = [
  {
    id: 't-cinematic',
    name: 'Cinematic Score',
    description: 'Dramatic with lens flare and soft bars',
    thumbnail: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #533483 100%)',
    apply: () => apply({
      background: mkBg({ items: [{ id: 'b1', type: 'gradient', color: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #533483 100%)' }], blur: 0, darken: 0.4 }),
      visualizers: [mkVis({ presetId: 'cinematic-line', color1: '#fbbf24', color2: '#f59e0b', glow: 0.8, y: 0.78, height: 0.18 })],
      effects: [mkEffect('lens-flares', { color: '#fbbf24', intensity: 0.6 }), mkEffect('film-grain', { intensity: 0.3 }), mkEffect('vignette', { intensity: 0.6 })],
      texts: [mkText({ text: 'YOUR TITLE', y: 0.4, fontSize: 80, color: '#fbbf24' })],
    }),
  },
  {
    id: 't-synthwave',
    name: 'Synthwave Drive',
    description: 'Retro 80s with neon grid',
    thumbnail: 'linear-gradient(180deg, #1a0033 0%, #ff006e 50%, #ff8c00 100%)',
    apply: () => apply({
      background: mkBg({ items: [{ id: 'b1', type: 'gradient', color: 'linear-gradient(180deg, #1a0033 0%, #6b0f8b 50%, #ff006e 100%)' }], darken: 0.2 }),
      visualizers: [mkVis({ presetId: 'wave-ribbon', color1: '#ff006e', color2: '#8338ec', color3: '#06d6a0', glow: 1, y: 0.72, height: 0.15 })],
      effects: [mkEffect('neon-grid', { color: '#ff006e', intensity: 0.9 }), mkEffect('bokeh', { color: '#8338ec', intensity: 0.5 })],
      texts: [mkText({ text: 'SYNTHWAVE', y: 0.35, fontSize: 96, color: '#ffffff', strokeColor: '#ff006e', strokeWidth: 3 })],
    }),
  },
  {
    id: 't-edm-club',
    name: 'EDM Club',
    description: 'High energy with particle burst and beat-reactive orb',
    thumbnail: 'linear-gradient(135deg, #0c0a1a 0%, #6d28d9 50%, #ec4899 100%)',
    apply: () => apply({
      background: mkBg({ items: [{ id: 'b1', type: 'gradient', color: 'linear-gradient(135deg, #0c0a1a 0%, #6d28d9 50%, #ec4899 100%)' }], darken: 0.3 }),
      visualizers: [
        mkVis({ presetId: 'circle-orb', x: 0.5, y: 0.45, width: 0.4, height: 0.5, color1: '#a78bfa', color2: '#ec4899', glow: 1 }),
        mkVis({ presetId: 'bar-mirror', y: 0.82, height: 0.16, color1: '#06b6d4', color2: '#ec4899', color3: '#fbbf24' }),
      ],
      effects: [mkEffect('lens-flares', { color: '#a78bfa', intensity: 0.5 }), mkEffect('sparkles', { intensity: 0.6 })],
      texts: [mkText({ text: 'DROP THE BEAT', y: 0.1, fontSize: 56, color: '#ffffff', beatZoom: true })],
    }),
  },
  {
    id: 't-lofi',
    name: 'Lo-Fi Chill',
    description: 'Cozy with warm tones, mist, and dust',
    thumbnail: 'linear-gradient(135deg, #2d1b3d 0%, #6d4c3d 100%)',
    apply: () => apply({
      background: mkBg({ items: [{ id: 'b1', type: 'gradient', color: 'linear-gradient(135deg, #2d1b3d 0%, #6d4c3d 100%)' }], blur: 4, darken: 0.4 }),
      visualizers: [mkVis({ presetId: 'wave-line', color1: '#fbbf24', color2: '#fb923c', y: 0.85, height: 0.1, glow: 0.4 })],
      effects: [mkEffect('mist', { color: '#fde68a', intensity: 0.5 }), mkEffect('dust', { color: '#fef3c7', intensity: 0.4 }), mkEffect('vignette', { color: '#000000', intensity: 0.5 })],
      texts: [mkText({ text: 'lofi vibes', y: 0.3, fontSize: 60, color: '#fde68a', italic: true })],
    }),
  },
  {
    id: 't-rock',
    name: 'Rock Concert',
    description: 'Energetic with fire and lightning',
    thumbnail: 'linear-gradient(180deg, #000000 0%, #7f1d1d 100%)',
    apply: () => apply({
      background: mkBg({ items: [{ id: 'b1', type: 'gradient', color: 'linear-gradient(180deg, #000000 0%, #7f1d1d 100%)' }], darken: 0.4 }),
      visualizers: [mkVis({ presetId: 'particle-fire', y: 0.6, width: 0.9, height: 0.7, color1: '#fbbf24', color2: '#ef4444', glow: 1 })],
      effects: [mkEffect('embers', { color: '#fbbf24', intensity: 0.8 }), mkEffect('lightning', { color: '#fef3c7', intensity: 0.4 })],
      texts: [mkText({ text: 'ROCK ON', y: 0.15, fontSize: 110, color: '#fef3c7', strokeColor: '#000000', strokeWidth: 5 })],
    }),
  },
  {
    id: 't-classical',
    name: 'Classical Elegance',
    description: 'Refined with soft waves and bokeh',
    thumbnail: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
    apply: () => apply({
      background: mkBg({ items: [{ id: 'b1', type: 'gradient', color: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)' }], darken: 0.3 }),
      visualizers: [mkVis({ presetId: 'wave-glow', y: 0.75, height: 0.2, color1: '#fbbf24', color2: '#fef3c7', thickness: 2, glow: 0.6 })],
      effects: [mkEffect('bokeh', { color: '#fef3c7', intensity: 0.5 }), mkEffect('light-rays', { color: '#fef3c7', intensity: 0.4 })],
      texts: [mkText({ text: 'CLASSICAL', y: 0.3, fontSize: 60, color: '#fef3c7', fontWeight: 300, italic: true })],
    }),
  },
  {
    id: 't-jazz',
    name: 'Jazz Lounge',
    description: 'Smooth with vintage VU meter',
    thumbnail: 'linear-gradient(135deg, #422006 0%, #1c1917 100%)',
    apply: () => apply({
      background: mkBg({ items: [{ id: 'b1', type: 'gradient', color: 'linear-gradient(135deg, #422006 0%, #1c1917 100%)' }], darken: 0.4 }),
      visualizers: [mkVis({ presetId: 'retro-vu', y: 0.8, width: 0.7, height: 0.15, color1: '#10b981', color2: '#ef4444', color3: '#f59e0b' })],
      effects: [mkEffect('smoke', { color: '#f5e6d3', intensity: 0.4 }), mkEffect('film-grain', { intensity: 0.3 })],
      texts: [mkText({ text: 'JAZZ NIGHT', y: 0.3, fontSize: 80, color: '#f5e6d3', italic: true, fontFamily: 'Georgia' })],
    }),
  },
  {
    id: 't-trap',
    name: 'Trap Drip',
    description: 'Modern with liquid blob and glitch',
    thumbnail: 'linear-gradient(135deg, #0a0a1a 0%, #1e3a8a 100%)',
    apply: () => apply({
      background: mkBg({ items: [{ id: 'b1', type: 'gradient', color: 'linear-gradient(135deg, #0a0a1a 0%, #1e3a8a 100%)' }], darken: 0.3 }),
      visualizers: [
        mkVis({ presetId: 'liquid-blob', x: 0.5, y: 0.5, width: 0.6, height: 0.6, color1: '#06b6d4', color2: '#a855f7', glow: 0.8 }),
      ],
      effects: [mkEffect('glitch', { color: '#a855f7', intensity: 0.3 }), mkEffect('sparkles', { color: '#06b6d4', intensity: 0.6 })],
      texts: [mkText({ text: 'TRAP', y: 0.15, fontSize: 100, color: '#06b6d4', strokeColor: '#000', strokeWidth: 3, beatZoom: true })],
    }),
  },
  {
    id: 't-ambient',
    name: 'Ambient Dreams',
    description: 'Soft, ethereal with aurora and stardust',
    thumbnail: 'linear-gradient(180deg, #0f172a 0%, #064e3b 50%, #134e4a 100%)',
    apply: () => apply({
      background: mkBg({ items: [{ id: 'b1', type: 'gradient', color: 'linear-gradient(180deg, #0f172a 0%, #064e3b 50%, #134e4a 100%)' }], darken: 0.2 }),
      visualizers: [mkVis({ presetId: 'particle-galaxy', x: 0.5, y: 0.5, width: 0.7, height: 0.7, color1: '#22d3ee', color2: '#a78bfa', glow: 0.6 })],
      effects: [mkEffect('aurora', { color: '#34d399', intensity: 0.6 }), mkEffect('stardust', { color: '#67e8f9', intensity: 0.6 })],
      texts: [mkText({ text: 'AMBIENT', y: 0.1, fontSize: 56, color: '#a7f3d0', fontWeight: 300 })],
    }),
  },
  {
    id: 't-kpop',
    name: 'K-Pop Glow',
    description: 'Bright, colorful with petals and sparkles',
    thumbnail: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 50%, #c026d3 100%)',
    apply: () => apply({
      background: mkBg({ items: [{ id: 'b1', type: 'gradient', color: 'linear-gradient(135deg, #ec4899 0%, #c026d3 50%, #6b21a8 100%)' }], darken: 0.1 }),
      visualizers: [
        mkVis({ presetId: 'circle-petals', x: 0.5, y: 0.45, width: 0.5, height: 0.55, color1: '#fef3c7', color2: '#f9a8d4', glow: 0.8 }),
        mkVis({ presetId: 'bar-gradient', y: 0.86, height: 0.1, color1: '#ffffff', color2: '#fbcfe8' }),
      ],
      effects: [mkEffect('petals', { color: '#fce7f3', intensity: 0.7 }), mkEffect('sparkles', { color: '#fef3c7', intensity: 0.8 })],
      texts: [mkText({ text: 'K-POP', y: 0.12, fontSize: 90, color: '#ffffff', strokeColor: '#c026d3', strokeWidth: 4, beatZoom: true })],
    }),
  },
];
