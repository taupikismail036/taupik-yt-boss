import { create } from 'zustand';
import type {
  ProjectState,
  AspectRatio,
  AudioTrack,
  ImageLayer,
  VisualizerConfig,
  BackgroundConfig,
  BackgroundItem,
  EffectInstance,
  CustomEffect,
  TextLayer,
  LyricsConfig,
  ExportConfig,
  RightPanelKey,
} from '../types';

interface ProjectStore extends ProjectState {
  activePanel: RightPanelKey;
  setActivePanel: (panel: RightPanelKey) => void;

  setAspectRatio: (ratio: AspectRatio) => void;

  // audio
  addAudioTrack: (track: AudioTrack) => void;
  removeAudioTrack: (id: string) => void;
  setActiveAudioTrack: (id: string | null) => void;
  setVolume: (vol: number) => void;
  setPlaying: (isPlaying: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;

  // images
  addImageLayer: (layer: ImageLayer) => void;
  updateImageLayer: (id: string, patch: Partial<ImageLayer>) => void;
  removeImageLayer: (id: string) => void;

  // visualizers
  addVisualizer: (vis: VisualizerConfig) => void;
  updateVisualizer: (index: number, patch: Partial<VisualizerConfig>) => void;
  removeVisualizer: (index: number) => void;
  setVisualizers: (visualizers: VisualizerConfig[]) => void;

  // background
  setBackground: (patch: Partial<BackgroundConfig>) => void;
  addBackgroundItem: (item: BackgroundItem) => void;
  removeBackgroundItem: (id: string) => void;

  // effects
  addEffect: (effect: EffectInstance) => void;
  updateEffect: (id: string, patch: Partial<EffectInstance>) => void;
  removeEffect: (id: string) => void;

  // custom effects (uploaded videos)
  addCustomEffect: (effect: CustomEffect) => void;
  updateCustomEffect: (id: string, patch: Partial<CustomEffect>) => void;
  removeCustomEffect: (id: string) => void;

  // texts
  addTextLayer: (text: TextLayer) => void;
  updateTextLayer: (id: string, patch: Partial<TextLayer>) => void;
  removeTextLayer: (id: string) => void;

  // lyrics
  setLyrics: (patch: Partial<LyricsConfig>) => void;
  addGroqKey: (key: { id: string; name: string; key: string }) => void;
  removeGroqKey: (id: string) => void;
  setActiveGroqKey: (id: string | null) => void;
  addAssemblyKey: (key: { id: string; name: string; key: string }) => void;
  removeAssemblyKey: (id: string) => void;
  setActiveAssemblyKey: (id: string | null) => void;

  // export
  setExportConfig: (patch: Partial<ExportConfig>) => void;

  // selection
  selectLayer: (id: string | null, type: 'image' | 'visualizer' | 'text' | 'lyrics' | null) => void;

  // template
  applyTemplate: (patch: Partial<ProjectState>) => void;

  // reset
  resetProject: () => void;
}

const initialState: ProjectState = {
  aspectRatio: '16:9',
  audio: {
    tracks: [],
    activeTrackId: null,
    volume: 1,
    currentTime: 0,
    isPlaying: false,
    duration: 0,
  },
  images: [],
  visualizers: [
    {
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
    },
  ],
  background: {
    items: [
      { id: 'bg-default', type: 'gradient', color: 'linear-gradient(135deg, #0c0a1a 0%, #1e1b4b 50%, #4c1d95 100%)' },
    ],
    transitionDuration: 1.5,
    transitionType: 'fade',
    blur: 0,
    darken: 0.2,
    enableKenBurns: true,
  },
  effects: [],
  customEffects: [],
  texts: [],
  lyrics: {
    enabled: false,
    provider: 'groq-whisper-large-v3',
    groqKeys: [],
    activeKeyId: null,
    assemblyKeys: [],
    activeAssemblyKeyId: null,
    lines: [],
    fontFamily: 'Inter',
    fontSize: 48,
    fontWeight: 700,
    italic: false,
    color: '#ffffff',
    highlightColor: '#a78bfa',
    style: 'karaoke-card',
    animation: 'karaoke',
    position: { x: 0.5, y: 0.78 },
    autoSkipIntro: true,
    minLineDuration: 0.4,
    textCase: 'none',
  },
  exportConfig: {
    resolution: '1080p',
    fps: 30,
    format: 'webm',
    bitrate: 12,
    startTime: 0,
    endTime: 0,
  },
  selectedLayerId: null,
  selectedLayerType: null,
};

export const useProjectStore = create<ProjectStore>((set) => ({
  ...initialState,
  activePanel: 'music' as RightPanelKey,
  setActivePanel: (panel) => set({ activePanel: panel }),

  setAspectRatio: (ratio) => set({ aspectRatio: ratio }),

  addAudioTrack: (track) =>
    set((state) => ({
      audio: {
        ...state.audio,
        tracks: [...state.audio.tracks, track],
        activeTrackId: state.audio.activeTrackId ?? track.id,
      },
    })),
  removeAudioTrack: (id) =>
    set((state) => {
      const tracks = state.audio.tracks.filter((t) => t.id !== id);
      return {
        audio: {
          ...state.audio,
          tracks,
          activeTrackId: state.audio.activeTrackId === id ? (tracks[0]?.id ?? null) : state.audio.activeTrackId,
        },
      };
    }),
  setActiveAudioTrack: (id) =>
    set((state) => ({ audio: { ...state.audio, activeTrackId: id } })),
  setVolume: (volume) => set((state) => ({ audio: { ...state.audio, volume } })),
  setPlaying: (isPlaying) => set((state) => ({ audio: { ...state.audio, isPlaying } })),
  setCurrentTime: (currentTime) => set((state) => ({ audio: { ...state.audio, currentTime } })),
  setDuration: (duration) =>
    set((state) => ({
      audio: { ...state.audio, duration },
      exportConfig: { ...state.exportConfig, endTime: state.exportConfig.endTime || duration },
    })),

  addImageLayer: (layer) => set((state) => ({ images: [...state.images, layer] })),
  updateImageLayer: (id, patch) =>
    set((state) => ({
      images: state.images.map((img) => (img.id === id ? { ...img, ...patch } : img)),
    })),
  removeImageLayer: (id) => set((state) => ({ images: state.images.filter((img) => img.id !== id) })),

  addVisualizer: (vis) => set((state) => ({ visualizers: [...state.visualizers, vis] })),
  updateVisualizer: (index, patch) =>
    set((state) => ({
      visualizers: state.visualizers.map((v, i) => (i === index ? { ...v, ...patch } : v)),
    })),
  removeVisualizer: (index) =>
    set((state) => ({ visualizers: state.visualizers.filter((_, i) => i !== index) })),
  setVisualizers: (visualizers) => set({ visualizers }),

  setBackground: (patch) => set((state) => ({ background: { ...state.background, ...patch } })),
  addBackgroundItem: (item) =>
    set((state) => ({ background: { ...state.background, items: [...state.background.items, item] } })),
  removeBackgroundItem: (id) =>
    set((state) => ({
      background: { ...state.background, items: state.background.items.filter((i) => i.id !== id) },
    })),

  addEffect: (effect) => set((state) => ({ effects: [...state.effects, effect] })),
  updateEffect: (id, patch) =>
    set((state) => ({ effects: state.effects.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
  removeEffect: (id) => set((state) => ({ effects: state.effects.filter((e) => e.id !== id) })),

  addCustomEffect: (effect) => set((state) => ({ customEffects: [...state.customEffects, effect] })),
  updateCustomEffect: (id, patch) =>
    set((state) => ({ customEffects: state.customEffects.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
  removeCustomEffect: (id) => set((state) => ({
    customEffects: state.customEffects.filter((e) => e.id !== id),
    // also drop any effect instances bound to this custom asset
    effects: state.effects.filter((e) => e.customId !== id),
  })),

  addTextLayer: (text) => set((state) => ({ texts: [...state.texts, text] })),
  updateTextLayer: (id, patch) =>
    set((state) => ({ texts: state.texts.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
  removeTextLayer: (id) => set((state) => ({ texts: state.texts.filter((t) => t.id !== id) })),

  setLyrics: (patch) => set((state) => ({ lyrics: { ...state.lyrics, ...patch } })),
  addGroqKey: (key) =>
    set((state) => ({
      lyrics: {
        ...state.lyrics,
        groqKeys: [...state.lyrics.groqKeys, key],
        activeKeyId: state.lyrics.activeKeyId ?? key.id,
      },
    })),
  removeGroqKey: (id) =>
    set((state) => {
      const groqKeys = state.lyrics.groqKeys.filter((k) => k.id !== id);
      return {
        lyrics: {
          ...state.lyrics,
          groqKeys,
          activeKeyId: state.lyrics.activeKeyId === id ? (groqKeys[0]?.id ?? null) : state.lyrics.activeKeyId,
        },
      };
    }),
  setActiveGroqKey: (id) => set((state) => ({ lyrics: { ...state.lyrics, activeKeyId: id } })),

  addAssemblyKey: (key) =>
    set((state) => ({
      lyrics: {
        ...state.lyrics,
        assemblyKeys: [...state.lyrics.assemblyKeys, key],
        activeAssemblyKeyId: state.lyrics.activeAssemblyKeyId ?? key.id,
      },
    })),
  removeAssemblyKey: (id) =>
    set((state) => {
      const assemblyKeys = state.lyrics.assemblyKeys.filter((k) => k.id !== id);
      return {
        lyrics: {
          ...state.lyrics,
          assemblyKeys,
          activeAssemblyKeyId: state.lyrics.activeAssemblyKeyId === id ? (assemblyKeys[0]?.id ?? null) : state.lyrics.activeAssemblyKeyId,
        },
      };
    }),
  setActiveAssemblyKey: (id) => set((state) => ({ lyrics: { ...state.lyrics, activeAssemblyKeyId: id } })),

  setExportConfig: (patch) => set((state) => ({ exportConfig: { ...state.exportConfig, ...patch } })),

  selectLayer: (id, type) => set({ selectedLayerId: id, selectedLayerType: type }),

  applyTemplate: (patch) => set((state) => ({ ...state, ...patch })),

  resetProject: () => set(initialState),
}));
