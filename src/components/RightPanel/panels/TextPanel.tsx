import { Type, Plus, Trash2 } from 'lucide-react';
import { useProjectStore } from '../../../store/useProjectStore';
import { PanelHeader, Section, Field, NumberField, ColorInput, Toggle, Select, Button, TextInput } from '../../common/Panel';
import type { TextLayer } from '../../../types';
import { getFontOptionsForSelect } from '../../../lib/fonts';

const FONTS = getFontOptionsForSelect();

export default function TextPanel() {
  const { texts, addTextLayer, updateTextLayer, removeTextLayer, selectLayer, selectedLayerId, selectedLayerType } = useProjectStore();
  const selected = selectedLayerType === 'text' ? texts.find((t) => t.id === selectedLayerId) : null;

  const handleAdd = () => {
    const layer: TextLayer = {
      id: crypto.randomUUID(),
      text: 'Your Text',
      x: 0.5,
      y: 0.5,
      fontFamily: 'Inter',
      fontSize: 72,
      fontWeight: 700,
      italic: false,
      color: '#ffffff',
      strokeColor: '#000000',
      strokeWidth: 0,
      shadow: true,
      shadowColor: '#000000',
      align: 'center',
      beatZoom: false,
      beatZoomAmount: 0.1,
      visible: true,
      locked: false,
    };
    addTextLayer(layer);
    selectLayer(layer.id, 'text');
  };

  return (
    <>
      <PanelHeader icon={<Type className="w-4 h-4 text-purple-200" />} title="Text" subtitle="Add custom text layers" />

      <div className="px-4 py-3">
        <Button variant="primary" className="w-full" onClick={handleAdd}>
          <Plus className="w-3.5 h-3.5 inline -mt-0.5 mr-1" /> Add Text
        </Button>
      </div>

      <Section title="Text Layers">
        {texts.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No text layers yet.</p>
        ) : (
          <div className="space-y-1.5">
            {texts.map((t) => (
              <div
                key={t.id}
                onClick={() => selectLayer(t.id, 'text')}
                className={`flex items-center gap-2 p-2 rounded cursor-pointer ${selected?.id === t.id ? 'bg-purple-500/20 border border-purple-400/50' : 'bg-slate-800/40 hover:bg-slate-800/60'}`}
              >
                <p className="flex-1 text-xs text-white truncate">{t.text || '(empty)'}</p>
                <button onClick={(e) => { e.stopPropagation(); removeTextLayer(t.id); }} className="p-1 text-red-400/60 hover:text-red-400">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Section>

      {selected && (
        <>
          <Section title="Content">
            <Field label="Text"><TextInput value={selected.text} onChange={(v) => updateTextLayer(selected.id, { text: v })} /></Field>
          </Section>

          <Section title="Typography">
            <Field label="Font"><Select value={selected.fontFamily} onChange={(v) => updateTextLayer(selected.id, { fontFamily: v })} options={FONTS} /></Field>
            <Field label="Size (px)"><NumberField min={8} max={300} step={1} value={selected.fontSize} onChange={(v) => updateTextLayer(selected.id, { fontSize: v })} /></Field>
            <Field label="Weight">
              <Select value={String(selected.fontWeight)} onChange={(v) => updateTextLayer(selected.id, { fontWeight: parseInt(v) })} options={[
                { value: '300', label: '300 Light' },
                { value: '400', label: '400 Regular' },
                { value: '500', label: '500 Medium' },
                { value: '600', label: '600 Semibold' },
                { value: '700', label: '700 Bold' },
                { value: '900', label: '900 Black' },
              ]} />
            </Field>
            <Toggle checked={selected.italic} onChange={(v) => updateTextLayer(selected.id, { italic: v })} label="Italic" />
            <Field label="Align">
              <Select value={selected.align} onChange={(v) => updateTextLayer(selected.id, { align: v as 'left' | 'center' | 'right' })} options={[
                { value: 'left', label: 'Left' },
                { value: 'center', label: 'Center' },
                { value: 'right', label: 'Right' },
              ]} />
            </Field>
          </Section>

          <Section title="Colors">
            <Field label="Fill"><ColorInput value={selected.color} onChange={(v) => updateTextLayer(selected.id, { color: v })} /></Field>
            <Field label="Stroke"><ColorInput value={selected.strokeColor} onChange={(v) => updateTextLayer(selected.id, { strokeColor: v })} /></Field>
            <Field label="Stroke width"><NumberField min={0} max={20} step={0.5} value={selected.strokeWidth} onChange={(v) => updateTextLayer(selected.id, { strokeWidth: v })} /></Field>
            <Toggle checked={selected.shadow} onChange={(v) => updateTextLayer(selected.id, { shadow: v })} label="Shadow" />
            {selected.shadow && (
              <Field label="Shadow color"><ColorInput value={selected.shadowColor} onChange={(v) => updateTextLayer(selected.id, { shadowColor: v })} /></Field>
            )}
          </Section>

          <Section title="Position">
            <NumberField label="X" min={0} max={1} step={0.01} value={selected.x} onChange={(v) => updateTextLayer(selected.id, { x: v })} />
            <NumberField label="Y" min={0} max={1} step={0.01} value={selected.y} onChange={(v) => updateTextLayer(selected.id, { y: v })} />
          </Section>

          <Section title="Beat Zoom">
            <Toggle checked={selected.beatZoom} onChange={(v) => updateTextLayer(selected.id, { beatZoom: v })} label="Pulse with beat" />
            {selected.beatZoom && (
              <Field label="Amount"><NumberField min={0.05} max={1} step={0.05} value={selected.beatZoomAmount} onChange={(v) => updateTextLayer(selected.id, { beatZoomAmount: v })} /></Field>
            )}
          </Section>
        </>
      )}
    </>
  );
}
