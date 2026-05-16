export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5' | '4:3' | '21:9';

export interface AudioTrack {
  id: string;
  name: string;
  file: File;
  url: string;
  duration: number;
}

export type ImageShape = 'rectangle' | 'circle' | 'rounded';
export type ImageRotation = 'none' | 'left' | 'right';

export interface ImageLayer {
  id: string;
  name: string;
  url: string;
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
  width: number; // 0..1 normalized
  height: number;
  shape: ImageShape;
  rotation: ImageRotation;
  rotationSpeed: number; // deg/sec
  opacity: number; // 0..1
  beatZoom: boolean;
  beatZoomAmount: number; // 0..1
  beatZoomBand: 'bass' | 'mid' | 'treble';
  outline: boolean;
  outlineColor: string;
  outlineWidth: number;
  visible: boolean;
  locked: boolean;
}

export type VisualizerCategory =
  | 'Bar'
  | 'Wave'
  | 'Circular'
  | 'Particle'
  | 'Liquid'
  | 'Geometric'
  | 'Retro'
  | 'Cinematic'
  | '3D'
  | 'Abstract';

export interface VisualizerPreset {
  id: string;
  name: string;
  category: VisualizerCategory;
  genre: string;
  description: string;
}

export interface VisualizerConfig {
  presetId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color1: string;
  color2: string;
  color3: string;
  sensitivity: number; // 0..2
  smoothing: number; // 0..1
  thickness: number;
  glow: number; // 0..1
  mirror: boolean;
  visible: boolean;
}

export type BackgroundItemType = 'image' | 'video' | 'color' | 'gradient';

export interface BackgroundItem {
  id: string;
  type: BackgroundItemType;
  url?: string;
  color?: string;
  duration?: number; // seconds for slideshow
}

export interface BackgroundConfig {
  items: BackgroundItem[];
  transitionDuration: number; // seconds
  transitionType: 'fade' | 'slide' | 'zoom';
  blur: number; // 0..30 px
  darken: number; // 0..1
  enableKenBurns: boolean;
}

export type EffectGenre = 'Nature' | 'Atmosphere' | 'Magical' | 'Energy' | 'Cinematic' | 'Retro' | 'Fun' | 'Custom';

export interface EffectPreset {
  id: string;
  name: string;
  genre: EffectGenre;
  description: string;
}

export type ChromaKey = 'green' | 'black' | 'white' | 'none';

export interface CustomEffect {
  id: string;
  name: string;
  url: string; // object URL for the uploaded video
  chroma: ChromaKey;
  threshold: number; // 0..1 — chroma similarity tolerance
  blendMode?: 'screen' | 'normal' | 'lighter';
}

export interface EffectInstance {
  id: string;
  presetId: string;
  intensity: number; // 0..1
  color: string;
  visible: boolean;
  /** When presetId === 'custom-upload', the id of the uploaded asset. */
  customId?: string;
}

export interface TextLayer {
  id: string;
  text: string;
  x: number;
  y: number;
  fontFamily: string;
  fontSize: number; // px relative to 1080
  fontWeight: number;
  italic: boolean;
  color: string;
  strokeColor: string;
  strokeWidth: number;
  shadow: boolean;
  shadowColor: string;
  align: 'left' | 'center' | 'right';
  beatZoom: boolean;
  beatZoomAmount: number;
  visible: boolean;
  locked: boolean;
}

export interface LyricWord {
  start: number;
  end: number;
  text: string;
}

export interface LyricLine {
  time: number; // start, seconds
  endTime?: number; // end, seconds (when available from word-level transcription)
  text: string;
  words?: LyricWord[]; // optional word-level timings for karaoke
}

export type LyricAnimation =
  | 'fade'
  | 'slide-up'
  | 'slide-down'
  | 'typewriter'
  | 'glow-pulse'
  | 'karaoke'
  | 'karaoke-fill'
  | 'word-pop'
  | 'scale'
  | 'wave'
  | 'bounce';

export type LyricStyle =
  | 'single'
  | 'stack'
  | 'centered-card'
  | 'lower-third'
  | 'subtitle'
  | 'karaoke-card'
  | 'karaoke-bar'
  | 'neon-glow'
  | 'cinematic';

export type TextCase = 'none' | 'upper' | 'title' | 'sentence' | 'lower';

export type LyricProvider = 'groq-whisper-large-v3' | 'assemblyai';

export interface ApiKey {
  id: string;
  name: string;
  key: string;
}

export interface LyricsConfig {
  enabled: boolean;
  /** Which transcription backend to use. */
  provider: LyricProvider;
  /** Groq API keys (legacy field name retained for compatibility). */
  groqKeys: ApiKey[];
  activeKeyId: string | null;
  /** AssemblyAI API keys. */
  assemblyKeys: ApiKey[];
  activeAssemblyKeyId: string | null;
  lines: LyricLine[];
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  italic: boolean;
  color: string;
  highlightColor: string;
  style: LyricStyle;
  animation: LyricAnimation;
  position: { x: number; y: number };
  /** When true, lines that arrive before the first detected vocal segment are dropped. */
  autoSkipIntro: boolean;
  /** Min line duration in seconds (for typewriter/karaoke timing precision). */
  minLineDuration?: number;
  /** Display-only text case transform. */
  textCase: TextCase;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  thumbnail: string; // css gradient
  apply: () => Partial<ProjectState>;
}

export interface ExportConfig {
  resolution: '720p' | '1080p' | '1440p' | '2160p';
  fps: 24 | 30 | 60;
  format: 'webm' | 'mp4';
  bitrate: number; // Mbps
  startTime: number;
  endTime: number;
}

export interface ProjectState {
  aspectRatio: AspectRatio;
  audio: {
    tracks: AudioTrack[];
    activeTrackId: string | null;
    volume: number;
    currentTime: number;
    isPlaying: boolean;
    duration: number;
  };
  images: ImageLayer[];
  visualizers: VisualizerConfig[];
  background: BackgroundConfig;
  effects: EffectInstance[];
  customEffects: CustomEffect[];
  texts: TextLayer[];
  lyrics: LyricsConfig;
  exportConfig: ExportConfig;
  selectedLayerId: string | null;
  selectedLayerType: 'image' | 'visualizer' | 'text' | 'lyrics' | null;
}

export type RightPanelKey =
  | 'music'
  | 'image'
  | 'visualizer'
  | 'background'
  | 'effects'
  | 'text'
  | 'lyrics'
  | 'template'
  | 'export';
