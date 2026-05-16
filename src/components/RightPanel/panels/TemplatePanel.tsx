import { LayoutTemplate } from 'lucide-react';
import { useProjectStore } from '../../../store/useProjectStore';
import { TEMPLATES } from '../../../templates/presets';
import { PanelHeader, Section } from '../../common/Panel';

export default function TemplatePanel() {
  const { applyTemplate } = useProjectStore();

  return (
    <>
      <PanelHeader icon={<LayoutTemplate className="w-4 h-4 text-purple-200" />} title="Templates" subtitle="10 professional starting points" />

      <Section>
        <div className="grid grid-cols-1 gap-3">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              onClick={() => applyTemplate(tpl.apply())}
              className="group flex items-center gap-3 p-2.5 rounded-lg bg-slate-800/40 border border-purple-500/20 hover:border-purple-400/60 hover:bg-slate-800/70 transition-all"
            >
              <div
                className="w-16 h-12 rounded-md shrink-0 shadow-lg ring-1 ring-white/10"
                style={{ background: tpl.thumbnail }}
              />
              <div className="text-left min-w-0">
                <p className="text-sm text-white font-medium group-hover:text-purple-200">{tpl.name}</p>
                <p className="text-[11px] text-slate-400 line-clamp-2">{tpl.description}</p>
              </div>
            </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-500 mt-4 italic leading-relaxed">
          Templates set up background, visualizer style, effects, and a title. After applying, swap in your own image, audio, and text — everything stays customizable.
        </p>
      </Section>
    </>
  );
}
