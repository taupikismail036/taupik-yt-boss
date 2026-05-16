import { ImageIcon, Upload, Trash2 } from 'lucide-react';
import { useProjectStore } from '../../../store/useProjectStore';
import { PanelHeader, Section, Field, NumberField, Toggle, Select, ColorInput, Button } from '../../common/Panel';
import type { BackgroundItem } from '../../../types';

const GRADIENT_PRESETS = [
  'linear-gradient(135deg, #0c0a1a 0%, #1e1b4b 50%, #4c1d95 100%)',
  'linear-gradient(180deg, #1a0033 0%, #6b0f8b 50%, #ff006e 100%)',
  'linear-gradient(135deg, #064e3b 0%, #134e4a 100%)',
  'linear-gradient(135deg, #422006 0%, #1c1917 100%)',
  'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #533483 100%)',
  'linear-gradient(135deg, #2d1b3d 0%, #6d4c3d 100%)',
  'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
  'linear-gradient(180deg, #000000 0%, #7f1d1d 100%)',
  'linear-gradient(135deg, #ec4899 0%, #c026d3 50%, #6b21a8 100%)',
  'linear-gradient(135deg, #1e293b 0%, #047857 100%)',
];

export default function BackgroundPanel() {
  const { background, setBackground, addBackgroundItem, removeBackgroundItem } = useProjectStore();

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      const item: BackgroundItem = {
        id: crypto.randomUUID(),
        type: file.type.startsWith('video') ? 'video' : 'image',
        url,
      };
      addBackgroundItem(item);
    });
    e.target.value = '';
  };

  return (
    <>
      <PanelHeader icon={<ImageIcon className="w-4 h-4 text-purple-200" />} title="Background" subtitle="Images, videos, or gradients" />

      <Section title="Upload">
        <label className="flex flex-col items-center justify-center gap-2 p-5 border-2 border-dashed border-purple-500/30 rounded-lg cursor-pointer hover:bg-purple-500/5 transition-colors">
          <Upload className="w-5 h-5 text-purple-300" />
          <span className="text-xs text-purple-200">Upload images or videos</span>
          <span className="text-[10px] text-slate-500">Multiple supported · smooth transitions</span>
          <input type="file" accept="image/*,video/*" multiple className="hidden" onChange={handleUpload} />
        </label>
      </Section>

      <Section title="Quick Gradient">
        <div className="grid grid-cols-5 gap-1.5">
          {GRADIENT_PRESETS.map((g, i) => (
            <button
              key={i}
              style={{ background: g }}
              onClick={() => addBackgroundItem({ id: crypto.randomUUID(), type: 'gradient', color: g })}
              className="h-10 rounded border border-purple-500/30 hover:border-purple-400/60"
            />
          ))}
        </div>
        <Field label="Solid color">
          <ColorInput value="#0c0a1a" onChange={(v) => addBackgroundItem({ id: crypto.randomUUID(), type: 'color', color: v })} />
        </Field>
      </Section>

      <Section title="Background Items">
        {background.items.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No background items.</p>
        ) : (
          <div className="space-y-1.5">
            {background.items.map((item) => (
              <div key={item.id} className="flex items-center gap-2 p-2 rounded bg-slate-800/40 border border-slate-700/30">
                <div
                  className="w-10 h-10 rounded border border-purple-500/20"
                  style={{ background: item.color ?? (item.type === 'image' || item.type === 'video' ? `url(${item.url}) center/cover` : '#222') }}
                />
                <p className="flex-1 text-xs text-white capitalize">{item.type}</p>
                <button onClick={() => removeBackgroundItem(item.id)} className="p-1 text-red-400/60 hover:text-red-400">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Transitions & Effects">
        <Field label="Transition type">
          <Select
            value={background.transitionType}
            onChange={(v) => setBackground({ transitionType: v as 'fade' | 'slide' | 'zoom' })}
            options={[{ value: 'fade', label: 'Fade' }, { value: 'slide', label: 'Slide' }, { value: 'zoom', label: 'Zoom' }]}
          />
        </Field>
        <Field label="Transition duration (s)">
          <NumberField min={0.3} max={5} step={0.1} value={background.transitionDuration} onChange={(v) => setBackground({ transitionDuration: v })} />
        </Field>
        <Field label="Blur (px)">
          <NumberField min={0} max={40} step={1} value={background.blur} onChange={(v) => setBackground({ blur: v })} />
        </Field>
        <Field label="Darken">
          <NumberField min={0} max={0.8} step={0.05} value={background.darken} onChange={(v) => setBackground({ darken: v })} />
        </Field>
        <Toggle checked={background.enableKenBurns} onChange={(v) => setBackground({ enableKenBurns: v })} label="Ken Burns motion" />
      </Section>

      <div className="px-4 py-3">
        <Button variant="secondary" className="w-full" onClick={() => document.querySelector<HTMLInputElement>('input[type=file][accept="image/*,video/*"]')?.click()}>
          + Add more
        </Button>
      </div>
    </>
  );
}
