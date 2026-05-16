import { Music2, Image as ImageIcon, Waves, Mountain, Sparkles, Type, Mic2, LayoutTemplate, Download } from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import type { RightPanelKey } from '../../types';

const ITEMS: { key: RightPanelKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'music', label: 'Music', icon: Music2 },
  { key: 'image', label: 'Image', icon: ImageIcon },
  { key: 'visualizer', label: 'Visualizer', icon: Waves },
  { key: 'background', label: 'Background', icon: Mountain },
  { key: 'effects', label: 'Effects', icon: Sparkles },
  { key: 'text', label: 'Text', icon: Type },
  { key: 'lyrics', label: 'Lyrics', icon: Mic2 },
  { key: 'template', label: 'Templates', icon: LayoutTemplate },
  { key: 'export', label: 'Export', icon: Download },
];

export default function IconRail() {
  const { activePanel, setActivePanel } = useProjectStore();
  return (
    <div className="w-16 bg-slate-900/80 border-l border-purple-500/20 flex flex-col py-2 gap-1 backdrop-blur-md">
      {ITEMS.map(({ key, label, icon: Icon }) => {
        const active = activePanel === key;
        return (
          <button
            key={key}
            onClick={() => setActivePanel(key)}
            className={`relative mx-2 group flex flex-col items-center gap-1 py-2.5 rounded-lg transition-all ${active ? 'bg-gradient-to-br from-purple-500/40 to-pink-500/30 ring-1 ring-purple-400/60' : 'hover:bg-slate-800/60'}`}
            title={label}
          >
            <Icon className={`w-5 h-5 ${active ? 'text-white' : 'text-slate-400 group-hover:text-purple-200'}`} />
            <span className={`text-[9px] uppercase tracking-wider font-medium ${active ? 'text-white' : 'text-slate-500 group-hover:text-purple-300'}`}>
              {label}
            </span>
            {active && <span className="absolute -left-2 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-purple-400 to-pink-400 rounded-r-full" />}
          </button>
        );
      })}
    </div>
  );
}
