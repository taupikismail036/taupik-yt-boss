import { Sparkles } from 'lucide-react';

export default function TopBar() {
  return (
    <div className="h-12 bg-slate-900/80 backdrop-blur-md border-b border-purple-500/20 flex items-center px-4 gap-4 shrink-0">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center shadow-lg shadow-purple-900/50">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="flex items-baseline gap-2">
          <h1 className="text-base font-bold gradient-text">Sonix Studio</h1>
          <span className="text-[10px] text-purple-300/60 uppercase tracking-wider">Music Spectrum Video Maker</span>
        </div>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-2 text-[10px] text-purple-300/60">
        Drag elements in preview · Beat-synced visuals
      </div>
    </div>
  );
}
