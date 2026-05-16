import type { VisualizerPreset } from '../types';

// 50+ unique visualizer presets grouped by category (treated as "genre" in UI).
// Each has a distinct render path implemented in renderers.ts
export const VISUALIZER_PRESETS: VisualizerPreset[] = [
  // ===== BAR (14) =====
  { id: 'bar-classic', name: 'Classic Bars', category: 'Bar', genre: 'Pop', description: 'Standard EQ bars' },
  { id: 'bar-mirror', name: 'Mirror Bars', category: 'Bar', genre: 'Pop', description: 'Mirrored top/bottom bars' },
  { id: 'bar-thin', name: 'Thin Spectrum', category: 'Bar', genre: 'House', description: 'Thin tall bars' },
  { id: 'bar-blocks', name: 'Stacked Blocks', category: 'Bar', genre: 'Retro', description: 'LED-style block bars' },
  { id: 'bar-gradient', name: 'Gradient Wall', category: 'Bar', genre: 'EDM', description: 'Gradient filled bars' },
  { id: 'bar-bottom-glow', name: 'Glow Bars', category: 'Bar', genre: 'Lo-Fi', description: 'Soft glowing bars' },
  { id: 'bar-3d', name: '3D Bars', category: 'Bar', genre: 'Tech', description: 'Pseudo-3D depth bars' },
  { id: 'bar-segmented', name: 'Segmented EQ', category: 'Bar', genre: 'Funk', description: 'Vintage segmented EQ' },
  { id: 'bar-pyramid', name: 'Pyramid Bars', category: 'Bar', genre: 'Trap', description: 'Bars forming a pyramid silhouette' },
  { id: 'bar-pyramid-mirror', name: 'Pyramid Mirror', category: 'Bar', genre: 'Hip-Hop', description: 'Mirrored pyramid bars (diamond)' },
  { id: 'bar-center-out', name: 'Center-Out Spectrum', category: 'Bar', genre: 'EDM', description: 'Symmetric bars: tallest center, mirrors left & right' },
  { id: 'bar-center-out-mirror', name: 'Center-Out Mirror', category: 'Bar', genre: 'EDM', description: 'Symmetric center-out bars, mirrored vertically' },
  { id: 'bar-stairs', name: 'Stairway', category: 'Bar', genre: 'Indie', description: 'Stepped bars climbing up' },
  { id: 'bar-wave', name: 'Wave Bars', category: 'Bar', genre: 'Pop', description: 'Bars riding a sine envelope' },
  { id: 'bar-diamond', name: 'Diamond Bars', category: 'Bar', genre: 'EDM', description: 'Diamond-shaped vertical bars' },
  { id: 'bar-circle', name: 'Full Surround Bars', category: 'Bar', genre: 'Trance', description: 'Bars fully surrounding center 360\u00b0' },

  // ===== WAVE (7) =====
  { id: 'wave-line', name: 'Smooth Wave', category: 'Wave', genre: 'Ambient', description: 'Smoothed oscilloscope' },
  { id: 'wave-ribbon', name: 'Ribbon', category: 'Wave', genre: 'Synthwave', description: 'Filled ribbon waveform' },
  { id: 'wave-dual', name: 'Dual Wave', category: 'Wave', genre: 'Cinematic', description: 'Mirrored dual waveform' },
  { id: 'wave-glow', name: 'Glow Wave', category: 'Wave', genre: 'Trance', description: 'Bright glowing waveform' },
  { id: 'wave-fractal', name: 'Fractal Wave', category: 'Wave', genre: 'Experimental', description: 'Multi-layer fractal lines' },
  { id: 'wave-pulse', name: 'Pulse Wave', category: 'Wave', genre: 'Dubstep', description: 'Stepped pulse waveform' },
  { id: 'wave-dots', name: 'Dot Wave', category: 'Wave', genre: 'Indie', description: 'Pointillist waveform' },

  // ===== CIRCULAR (11) =====
  { id: 'circle-radial', name: 'Radial Bars', category: 'Circular', genre: 'EDM', description: 'Bars radiating 360\u00b0 from center' },
  { id: 'circle-ring', name: 'Pulse Ring', category: 'Circular', genre: 'House', description: 'Ring with audio-reactive thickness' },
  { id: 'circle-spectrum', name: 'Circular Spectrum', category: 'Circular', genre: 'Trance', description: 'Closed circular spectrum' },
  { id: 'circle-double', name: 'Double Ring', category: 'Circular', genre: 'Techno', description: 'Two opposing rings' },
  { id: 'circle-orb', name: 'Energy Orb', category: 'Circular', genre: 'Ambient', description: 'Pulsing energy orb' },
  { id: 'circle-petals', name: 'Flower Petals', category: 'Circular', genre: 'Acoustic', description: 'Petal-like radial bars' },
  { id: 'circle-aura', name: 'Soft Aura', category: 'Circular', genre: 'Chillout', description: 'Soft fuzzy aura' },
  { id: 'circle-radar', name: 'Radar Sweep', category: 'Circular', genre: 'Tech', description: 'Rotating radar sweep' },
  { id: 'circle-sunburst', name: 'Sunburst', category: 'Circular', genre: 'Pop', description: 'Sunburst rays full 360\u00b0' },
  { id: 'circle-fan', name: 'Fan Bars', category: 'Circular', genre: 'EDM', description: 'Wedged fan-style bars' },
  { id: 'circle-equalizer', name: 'Circular EQ', category: 'Circular', genre: 'Disco', description: 'Inward-facing circular EQ' },

  // ===== PARTICLE (6) =====
  { id: 'particle-burst', name: 'Beat Burst', category: 'Particle', genre: 'Trap', description: 'Particles burst on beat' },
  { id: 'particle-stream', name: 'Particle Stream', category: 'Particle', genre: 'Dance', description: 'Flowing stream of particles' },
  { id: 'particle-galaxy', name: 'Galaxy', category: 'Particle', genre: 'Ambient', description: 'Rotating galaxy of particles' },
  { id: 'particle-rain', name: 'Particle Rain', category: 'Particle', genre: 'Lo-Fi', description: 'Falling particles' },
  { id: 'particle-fire', name: 'Fire Particles', category: 'Particle', genre: 'Rock', description: 'Flame-like rising particles' },
  { id: 'particle-snow', name: 'Snowfall', category: 'Particle', genre: 'Cinematic', description: 'Gentle drifting particles' },

  // ===== LIQUID (5) =====
  { id: 'liquid-blob', name: 'Liquid Blob', category: 'Liquid', genre: 'Pop', description: 'Morphing blob shape' },
  { id: 'liquid-metaballs', name: 'Metaballs', category: 'Liquid', genre: 'Hip-Hop', description: 'Merging metaballs' },
  { id: 'liquid-glow', name: 'Plasma Glow', category: 'Liquid', genre: 'Synthwave', description: 'Plasma-like glow' },
  { id: 'liquid-waveform', name: 'Liquid Waveform', category: 'Liquid', genre: 'House', description: 'Smooth liquid wave' },
  { id: 'liquid-splash', name: 'Splash', category: 'Liquid', genre: 'Drum & Bass', description: 'Reactive splash effect' },

  // ===== GEOMETRIC (6) =====
  { id: 'geo-triangle', name: 'Triangle Pulse', category: 'Geometric', genre: 'Minimal', description: 'Reactive triangle' },
  { id: 'geo-hexagon', name: 'Hex Grid', category: 'Geometric', genre: 'Tech', description: 'Hexagonal grid reactive' },
  { id: 'geo-prism', name: 'Prism', category: 'Geometric', genre: 'Synthwave', description: 'Rotating prism' },
  { id: 'geo-kaleidoscope', name: 'Kaleidoscope', category: 'Geometric', genre: 'Psychedelic', description: 'Mirrored geometric patterns' },
  { id: 'geo-mandala', name: 'Mandala', category: 'Geometric', genre: 'World', description: 'Intricate radial mandala' },
  { id: 'geo-grid', name: 'Reactive Grid', category: 'Geometric', genre: 'Electronic', description: 'Pulsing grid lines' },

  // ===== RETRO (4) =====
  { id: 'retro-vhs', name: 'VHS Bars', category: 'Retro', genre: '80s', description: 'Retro VHS scanlines' },
  { id: 'retro-vu', name: 'Vintage VU', category: 'Retro', genre: 'Jazz', description: 'Analog VU meter' },
  { id: 'retro-arcade', name: 'Arcade EQ', category: 'Retro', genre: 'Chiptune', description: 'Pixelated arcade EQ' },
  { id: 'retro-radio', name: 'Radio Dial', category: 'Retro', genre: 'Classic', description: 'Old radio frequency dial' },

  // ===== CINEMATIC (4) =====
  { id: 'cinematic-line', name: 'Cinematic Line', category: 'Cinematic', genre: 'Score', description: 'Thin cinematic line' },
  { id: 'cinematic-flare', name: 'Lens Flare', category: 'Cinematic', genre: 'Epic', description: 'Audio-reactive lens flare' },
  { id: 'cinematic-bars-soft', name: 'Soft Bars', category: 'Cinematic', genre: 'Score', description: 'Very soft slow bars' },
  { id: 'cinematic-curtain', name: 'Light Curtain', category: 'Cinematic', genre: 'Theatrical', description: 'Vertical light beams' },

  // ===== 3D (4) =====
  { id: '3d-tunnel', name: 'Tunnel', category: '3D', genre: 'Trance', description: 'Audio-reactive tunnel' },
  { id: '3d-terrain', name: 'Terrain', category: '3D', genre: 'Cinematic', description: 'Wireframe terrain' },
  { id: '3d-cube', name: 'Cube Grid', category: '3D', genre: 'Tech', description: '3D cube grid' },
  { id: '3d-sphere', name: 'Wire Sphere', category: '3D', genre: 'Ambient', description: 'Wireframe sphere' },

  // ===== ABSTRACT (4) =====
  { id: 'abs-noise', name: 'Noise Field', category: 'Abstract', genre: 'Experimental', description: 'Reactive noise field' },
  { id: 'abs-spiral', name: 'Spiral', category: 'Abstract', genre: 'Psychedelic', description: 'Twisting spiral' },
  { id: 'abs-vortex', name: 'Vortex', category: 'Abstract', genre: 'DnB', description: 'Spinning vortex' },
  { id: 'abs-lightning', name: 'Lightning', category: 'Abstract', genre: 'Metal', description: 'Audio-reactive lightning' },
];

export function getPresetById(id: string): VisualizerPreset | undefined {
  return VISUALIZER_PRESETS.find((p) => p.id === id);
}
