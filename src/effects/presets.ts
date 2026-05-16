import type { EffectPreset } from '../types';

export const EFFECT_PRESETS: EffectPreset[] = [
  // Nature
  { id: 'rain', name: 'Rain', genre: 'Nature', description: 'Realistic falling rain' },
  { id: 'heavy-rain', name: 'Heavy Rain', genre: 'Nature', description: 'Storm rain with intensity' },
  { id: 'snow', name: 'Snow', genre: 'Nature', description: 'Gentle snowfall' },
  { id: 'blizzard', name: 'Blizzard', genre: 'Nature', description: 'Heavy snowstorm' },
  { id: 'leaves', name: 'Falling Leaves', genre: 'Nature', description: 'Autumn leaves' },
  { id: 'petals', name: 'Cherry Blossoms', genre: 'Nature', description: 'Pink falling petals' },
  { id: 'bubbles', name: 'Bubbles', genre: 'Nature', description: 'Floating soap bubbles' },
  // Atmosphere
  { id: 'smoke', name: 'Smoke', genre: 'Atmosphere', description: 'Drifting smoke' },
  { id: 'fog', name: 'Fog', genre: 'Atmosphere', description: 'Slow rolling fog' },
  { id: 'mist', name: 'Mist', genre: 'Atmosphere', description: 'Soft floating mist' },
  { id: 'dust', name: 'Dust Particles', genre: 'Atmosphere', description: 'Floating dust motes' },
  { id: 'embers', name: 'Embers', genre: 'Atmosphere', description: 'Floating glowing embers' },
  // Magical
  { id: 'fireflies', name: 'Fireflies', genre: 'Magical', description: 'Glowing fireflies' },
  { id: 'sparkles', name: 'Sparkles', genre: 'Magical', description: 'Twinkling sparkles' },
  { id: 'stardust', name: 'Stardust', genre: 'Magical', description: 'Drifting stardust' },
  { id: 'glitter', name: 'Glitter', genre: 'Magical', description: 'Falling glitter' },
  { id: 'aurora', name: 'Aurora', genre: 'Magical', description: 'Northern lights' },
  // Energy
  { id: 'lightning', name: 'Lightning', genre: 'Energy', description: 'Random lightning flashes' },
  { id: 'energy-orbs', name: 'Energy Orbs', genre: 'Energy', description: 'Floating energy orbs' },
  { id: 'plasma', name: 'Plasma', genre: 'Energy', description: 'Plasma flow' },
  { id: 'electric', name: 'Electric Arc', genre: 'Energy', description: 'Electric arcs' },
  // Cinematic
  { id: 'light-rays', name: 'Light Rays', genre: 'Cinematic', description: 'God rays' },
  { id: 'lens-flares', name: 'Lens Flares', genre: 'Cinematic', description: 'Camera lens flares' },
  { id: 'film-grain', name: 'Film Grain', genre: 'Cinematic', description: 'Vintage film grain' },
  { id: 'vignette', name: 'Vignette', genre: 'Cinematic', description: 'Edge darkening' },
  { id: 'bokeh', name: 'Bokeh', genre: 'Cinematic', description: 'Out-of-focus light orbs' },
  // Retro
  { id: 'crt-scanlines', name: 'CRT Scanlines', genre: 'Retro', description: 'Old TV scanlines' },
  { id: 'glitch', name: 'Glitch', genre: 'Retro', description: 'Digital glitch effect' },
  { id: 'vhs-noise', name: 'VHS Noise', genre: 'Retro', description: 'VHS tracking noise' },
  { id: 'pixel-dust', name: 'Pixel Dust', genre: 'Retro', description: 'Falling pixel dust' },
  { id: 'neon-grid', name: 'Neon Grid', genre: 'Retro', description: 'Synthwave grid floor' },
  // Fun
  { id: 'confetti', name: 'Confetti', genre: 'Fun', description: 'Multicolored falling confetti' },
  { id: 'hearts', name: 'Hearts', genre: 'Fun', description: 'Floating hearts' },
  { id: 'music-notes', name: 'Music Notes', genre: 'Fun', description: 'Rising music notes' },
  { id: 'rainbow', name: 'Rainbow', genre: 'Fun', description: 'Animated rainbow arch' },
  { id: 'fireworks', name: 'Fireworks', genre: 'Fun', description: 'Colorful exploding bursts' },
  { id: 'balloons', name: 'Balloons', genre: 'Fun', description: 'Rising party balloons' },
  { id: 'stars', name: 'Twinkling Stars', genre: 'Fun', description: 'Soft twinkling stars' },
  // Custom upload
  { id: 'custom-upload', name: 'Custom Effect (Upload)', genre: 'Custom', description: 'Upload a green/black/white screen video as an effect' },
];

export function getEffectPreset(id: string) {
  return EFFECT_PRESETS.find((p) => p.id === id);
}
