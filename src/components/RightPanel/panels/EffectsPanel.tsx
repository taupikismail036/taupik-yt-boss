import { useState, useMemo, useRef } from 'react';
import { Sparkles, Trash2, Upload } from 'lucide-react';
import { useProjectStore } from '../../../store/useProjectStore';
import { EFFECT_PRESETS } from '../../../effects/presets';
import { PanelHeader, Section, Field, NumberField, ColorInput, Toggle, Button, Select } from '../../common/Panel';
import type { EffectGenre, EffectInstance, ChromaKey, CustomEffect } from '../../../types';

const CHROMA_OPTIONS: { value: ChromaKey; label: string }[] = [
  { value: 'green', label: 'Green Screen' },
  { value: 'black', label: 'Black Screen' },
  { value: 'white', label: 'White Screen' },
  { value: 'none', label: 'No keying (overlay only)' },
];

const BLEND_OPTIONS: { value: 'normal' | 'screen' | 'lighter'; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'screen', label: 'Screen (lighten)' },
  { value: 'lighter', label: 'Add (lighter)' },
];

export default function EffectsPanel() {
  const { effects, customEffects, addEffect, updateEffect, removeEffect, addCustomEffect, updateCustomEffect, removeCustomEffect } = useProjectStore();
  const [activeGenre, setActiveGenre] = useState<EffectGenre>('Nature');
  const [editId, setEditId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const genres = useMemo(() => {
    const set = new Set<EffectGenre>();
    EFFECT_PRESETS.forEach((p) => set.add(p.genre));
    return Array.from(set);
  }, []);

  const presetsInGenre = EFFECT_PRESETS.filter((p) => p.genre === activeGenre);
  const editing = effects.find((e) => e.id === editId);
  const editingCustom = editing?.customId ? customEffects.find((c) => c.id === editing.customId) : null;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    for (const f of Array.from(files)) {
      if (!f.type.startsWith('video/')) continue;
      const url = URL.createObjectURL(f);
      const custom: CustomEffect = {
        id: crypto.randomUUID(),
        name: f.name.replace(/\.[^.]+$/, ''),
        url,
        chroma: 'green',
        threshold: 0.4,
        blendMode: 'normal',
      };
      addCustomEffect(custom);
      // Auto-add an effect instance bound to this custom asset
      const eff: EffectInstance = {
        id: crypto.randomUUID(),
        presetId: 'custom-upload',
        intensity: 1,
        color: '#ffffff',
        visible: true,
        customId: custom.id,
      };
      addEffect(eff);
      setEditId(eff.id);
    }
    e.target.value = '';
  };

  return (
    <>
      <PanelHeader icon={<Sparkles className="w-4 h-4 text-purple-200" />} title="Effects" subtitle={`${EFFECT_PRESETS.length} effects across ${genres.length} genres`} />

      <Section title="Active Effects">
        {effects.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No effects yet.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {effects.map((e) => {
              const preset = EFFECT_PRESETS.find((p) => p.id === e.presetId);
              const custom = e.customId ? customEffects.find((c) => c.id === e.customId) : null;
              const label = custom ? `🎬 ${custom.name}` : preset?.name ?? e.presetId;
              return (
                <button
                  key={e.id}
                  onClick={() => setEditId(e.id)}
                  className={`px-2 py-1 text-[11px] rounded ${editId === e.id ? 'bg-purple-500/30 border border-purple-400/50 text-white' : 'bg-slate-800/50 border border-slate-700/40 text-slate-300'}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </Section>

      <Section title="Upload Custom Effect (green/black/white screen)">
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          multiple
          onChange={handleUpload}
          className="hidden"
        />
        <Button variant="secondary" className="w-full" onClick={() => fileInputRef.current?.click()}>
          <Upload className="w-3.5 h-3.5 inline -mt-0.5 mr-1" /> Upload video effect
        </Button>
        <p className="text-[10px] text-slate-500 mt-1.5">Upload greenscreen / blackscreen / whitescreen videos — they will be chroma-keyed and composited onto your video automatically.</p>
        {customEffects.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {customEffects.map((c) => (
              <div key={c.id} className="flex items-center gap-2 p-2 rounded bg-slate-800/40 border border-slate-700/40">
                <video src={c.url} className="w-10 h-10 object-cover rounded" muted />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white truncate">{c.name}</p>
                  <p className="text-[10px] text-slate-400">{c.chroma} · tol {c.threshold.toFixed(2)}</p>
                </div>
                <Button variant="secondary" onClick={() => {
                  const eff: EffectInstance = {
                    id: crypto.randomUUID(),
                    presetId: 'custom-upload',
                    intensity: 1,
                    color: '#ffffff',
                    visible: true,
                    customId: c.id,
                  };
                  addEffect(eff);
                  setEditId(eff.id);
                }}>+ Add</Button>
                <button onClick={() => removeCustomEffect(c.id)} className="p-1 text-red-400/60 hover:text-red-400">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Browse">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setActiveGenre(g)}
              className={`px-2.5 py-1 text-[11px] rounded-full ${activeGenre === g ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' : 'bg-slate-800/60 text-slate-300 border border-purple-500/20'}`}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {presetsInGenre.map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                if (preset.id === 'custom-upload') {
                  fileInputRef.current?.click();
                  return;
                }
                const eff: EffectInstance = { id: crypto.randomUUID(), presetId: preset.id, intensity: 0.7, color: '#ffffff', visible: true };
                addEffect(eff);
                setEditId(eff.id);
              }}
              className="p-2 rounded text-left bg-slate-800/40 border border-slate-700/30 hover:bg-slate-800/60"
            >
              <p className="text-white font-medium text-xs truncate">{preset.name}</p>
              <p className="text-slate-400 text-[10px] truncate">{preset.description}</p>
            </button>
          ))}
        </div>
      </Section>

      {editing && (
        <Section title={`Settings — ${editingCustom?.name ?? EFFECT_PRESETS.find((p) => p.id === editing.presetId)?.name}`}>
          <Field label="Intensity">
            <NumberField min={0.1} max={1.5} step={0.05} value={editing.intensity} onChange={(v) => updateEffect(editing.id, { intensity: v })} />
          </Field>
          {!editing.customId && (
            <Field label="Color">
              <ColorInput value={editing.color} onChange={(v) => updateEffect(editing.id, { color: v })} />
            </Field>
          )}
          {editingCustom && (
            <>
              <Field label="Chromakey">
                <Select value={editingCustom.chroma} onChange={(v) => updateCustomEffect(editingCustom.id, { chroma: v as ChromaKey })} options={CHROMA_OPTIONS} />
              </Field>
              <Field label="Threshold (key tolerance)">
                <NumberField min={0} max={1} step={0.05} value={editingCustom.threshold} onChange={(v) => updateCustomEffect(editingCustom.id, { threshold: v })} />
              </Field>
              <Field label="Blend mode">
                <Select value={editingCustom.blendMode ?? 'normal'} onChange={(v) => updateCustomEffect(editingCustom.id, { blendMode: v as 'normal' | 'screen' | 'lighter' })} options={BLEND_OPTIONS} />
              </Field>
              <p className="text-[10px] text-slate-500 mt-1">Tip: for greenscreen footage, threshold 0.3–0.5 usually works. Use Screen blend mode for fire/sparks on a black background.</p>
            </>
          )}
          <Toggle checked={editing.visible} onChange={(v) => updateEffect(editing.id, { visible: v })} label="Visible" />
          <Button variant="danger" className="w-full mt-2" onClick={() => { removeEffect(editing.id); setEditId(null); }}>
            <Trash2 className="w-3 h-3 inline -mt-0.5 mr-1" /> Remove
          </Button>
        </Section>
      )}
    </>
  );
}
