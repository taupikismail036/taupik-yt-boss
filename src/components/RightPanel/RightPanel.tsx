import { useProjectStore } from '../../store/useProjectStore';
import IconRail from './IconRail';
import MusicPanel from './panels/MusicPanel';
import ImagePanel from './panels/ImagePanel';
import VisualizerPanel from './panels/VisualizerPanel';
import BackgroundPanel from './panels/BackgroundPanel';
import EffectsPanel from './panels/EffectsPanel';
import TextPanel from './panels/TextPanel';
import LyricsPanel from './panels/LyricsPanel';
import TemplatePanel from './panels/TemplatePanel';
import ExportPanel from './panels/ExportPanel';

export default function RightPanel() {
  const { activePanel } = useProjectStore();

  return (
    <div className="flex h-full">
      <div className="w-80 bg-slate-900/40 backdrop-blur-md border-l border-purple-500/20 overflow-y-auto">
        {activePanel === 'music' && <MusicPanel />}
        {activePanel === 'image' && <ImagePanel />}
        {activePanel === 'visualizer' && <VisualizerPanel />}
        {activePanel === 'background' && <BackgroundPanel />}
        {activePanel === 'effects' && <EffectsPanel />}
        {activePanel === 'text' && <TextPanel />}
        {activePanel === 'lyrics' && <LyricsPanel />}
        {activePanel === 'template' && <TemplatePanel />}
        {activePanel === 'export' && <ExportPanel />}
      </div>
      <IconRail />
    </div>
  );
}
