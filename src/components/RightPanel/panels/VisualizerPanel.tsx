import { useState, useMemo } from 'react';
import { Waves, Plus, Trash2 } from 'lucide-react';
import { useProjectStore } from '../../../store/useProjectStore';
import { VISUALIZER_PRESETS, getPresetById } from '../../../visualizers/presets';
import { PanelHeader, Section, Field, NumberField, ColorInput, Toggle, Button } from '../../common/Panel';
import type { VisualizerCategory, VisualizerConfig } from '../../../types';

export default function VisualizerPanel() {
  const { visualizers, addVisualizer, updateVisualizer, removeVisualizer } = useProjectStore();
  const [activeCat, setActiveCat] = useState<VisualizerCategory>('Bar');
  const [editIdx, setEditIdx] = useState(0);

  const categories = useMemo(() => {
    const set = new Set<VisualizerCategory>();
    VISUALIZER_PRESETS.forEach((p) => set.add(p.category));
    return Array.from(set);
  }, []);

  const presetsInCat = VISUALIZER_PRESETS.filter((p) => p.category === activeCat);
  const current = visualizers[editIdx];

  return (
    <>
      <PanelHeader icon={<Waves className="w-4 h-4 text-purple-200" />} title="Visualizer" subtitle={`${VISUALIZER_PRESETS.length} unique presets across ${categories.length} genres`} />

      <Section title="Layers">
        {visualizers.length === 0 ? (
          <p className="text-xs text-slate-500 italic">None — add one below.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {visualizers.map((v, i) => {
              const preset = getPresetById(v.presetId);
              return (
                <button
                  key={i}
                  onClick={() => setEditIdx(i)}
                  className={`px-2 py-1 text-[11px] rounded ${editIdx === i ? 'bg-purple-500/30 text-white border border-purple-400/50' : 'bg-slate-800/50 text-slate-300 border border-slate-700/50'}`}
                >
                  {preset?.name ?? v.presetId}
                </button>
              );
            })}
          </div>
        )}
      </Section>

      <Section title="Browse Presets">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCat(cat)}
              className={`px-2.5 py-1 text-[11px] rounded-full ${activeCat === cat ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' : 'bg-slate-800/60 text-slate-300 border border-purple-500/20'}`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
          {presetsInCat.map((preset) => {
            const active = current?.presetId === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => {
                  if (current) {
                    updateVisualizer(editIdx, { presetId: preset.id });
                  } else {
                    const newVis: VisualizerConfig = {
                      presetId: preset.id, x: 0.5, y: 0.5, width: 0.6, height: 0.4,
                      color1: '#a78bfa', color2: '#ec4899', color3: '#fb923c',
                      sensitivity: 1, smoothing: 0.7, thickness: 4, glow: 0.5, mirror: false, visible: true,
                    };
                    addVisualizer(newVis);
                  }
                }}
                className={`p-2 rounded text-left text-[11px] ${active ? 'bg-purple-500/20 border border-purple-400/50' : 'bg-slate-800/40 border border-slate-700/30 hover:bg-slate-800/60'}`}
              >
                <p className="text-white font-medium text-xs truncate">{preset.name}</p>
                <p className="text-slate-400 text-[10px] truncate">{preset.genre}</p>
              </button>
            );
          })}
        </div>
        <Button variant="secondary" className="w-full mt-3" onClick={() => {
          const preset = presetsInCat[0];
          if (!preset) return;
          const newVis: VisualizerConfig = {
            presetId: preset.id, x: 0.5, y: 0.5, width: 0.6, height: 0.4,
            color1: '#a78bfa', color2: '#ec4899', color3: '#fb923c',
            sensitivity: 1, smoothing: 0.7, thickness: 4, glow: 0.5, mirror: false, visible: true,
          };
          addVisualizer(newVis);
          setEditIdx(visualizers.length);
        }}>
          <Plus className="w-3.5 h-3.5 inline -mt-0.5 mr-1" /> Add new visualizer
        </Button>
      </Section>

      {current && (
        <>
          <Section title="Style">
            <Field label="Color 1">
              <ColorInput value={current.color1} onChange={(v) => updateVisualizer(editIdx, { color1: v })} />
            </Field>
            <Field label="Color 2">
              <ColorInput value={current.color2} onChange={(v) => updateVisualizer(editIdx, { color2: v })} />
            </Field>
            <Field label="Color 3">
              <ColorInput value={current.color3} onChange={(v) => updateVisualizer(editIdx, { color3: v })} />
            </Field>
            <Field label="Sensitivity"><NumberField min={0.1} max={3} step={0.05} value={current.sensitivity} onChange={(v) => updateVisualizer(editIdx, { sensitivity: v })} /></Field>
            <Field label="Thickness"><NumberField min={1} max={20} step={1} value={current.thickness} onChange={(v) => updateVisualizer(editIdx, { thickness: v })} /></Field>
            <Field label="Glow"><NumberField min={0} max={1} step={0.05} value={current.glow} onChange={(v) => updateVisualizer(editIdx, { glow: v })} /></Field>
            <Toggle checked={current.mirror} onChange={(v) => updateVisualizer(editIdx, { mirror: v })} label="Mirror mode" />
            <Toggle checked={current.visible} onChange={(v) => updateVisualizer(editIdx, { visible: v })} label="Visible" />
          </Section>

          <Section title="Position & Size">
            <NumberField label="X" min={0} max={1} step={0.01} value={current.x} onChange={(v) => updateVisualizer(editIdx, { x: v })} />
            <NumberField label="Y" min={0} max={1} step={0.01} value={current.y} onChange={(v) => updateVisualizer(editIdx, { y: v })} />
            <NumberField label="Width" min={0.1} max={1} step={0.01} value={current.width} onChange={(v) => updateVisualizer(editIdx, { width: v })} />
            <NumberField label="Height" min={0.05} max={1} step={0.01} value={current.height} onChange={(v) => updateVisualizer(editIdx, { height: v })} />
          </Section>

          <div className="px-4 py-3">
            <Button variant="danger" className="w-full" onClick={() => { removeVisualizer(editIdx); setEditIdx(0); }}>
              <Trash2 className="w-3 h-3 inline -mt-0.5 mr-1" /> Remove visualizer
            </Button>
          </div>
        </>
      )}
    </>
  );
}
