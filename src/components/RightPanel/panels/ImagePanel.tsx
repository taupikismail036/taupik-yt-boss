import { ImageIcon, Upload, Trash2, Eye, EyeOff } from 'lucide-react';
import { useProjectStore } from '../../../store/useProjectStore';
import { PanelHeader, Section, Field, Select, NumberField, ColorInput, Toggle, Button } from '../../common/Panel';
import type { ImageLayer, ImageShape, ImageRotation } from '../../../types';

const SHAPES: { value: ImageShape; label: string }[] = [
  { value: 'rectangle', label: 'Rectangle' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'circle', label: 'Circle' },
];

const ROTATIONS: { value: ImageRotation; label: string }[] = [
  { value: 'none', label: 'Static' },
  { value: 'left', label: 'Rotate Left ↺' },
  { value: 'right', label: 'Rotate Right ↻' },
];

export default function ImagePanel() {
  const { images, addImageLayer, updateImageLayer, removeImageLayer, selectedLayerId, selectedLayerType, selectLayer } = useProjectStore();
  const selectedImg = selectedLayerType === 'image' ? images.find((i) => i.id === selectedLayerId) : null;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file, i) => {
      const url = URL.createObjectURL(file);
      const layer: ImageLayer = {
        id: crypto.randomUUID(),
        name: file.name,
        url,
        x: 0.5 + (i % 3 - 1) * 0.15,
        y: 0.45,
        width: 0.2,
        height: 0.2,
        shape: 'circle',
        rotation: 'none',
        rotationSpeed: 30,
        opacity: 1,
        beatZoom: false,
        beatZoomAmount: 0.15,
        beatZoomBand: 'bass',
        outline: false,
        outlineColor: '#a78bfa',
        outlineWidth: 4,
        visible: true,
        locked: false,
      };
      addImageLayer(layer);
    });
    e.target.value = '';
  };

  return (
    <>
      <PanelHeader icon={<ImageIcon className="w-4 h-4 text-purple-200" />} title="Images / Logos" subtitle="Add and configure images" />

      <Section title="Add">
        <label className="flex flex-col items-center justify-center gap-2 p-5 border-2 border-dashed border-purple-500/30 rounded-lg cursor-pointer hover:bg-purple-500/5 transition-colors">
          <Upload className="w-5 h-5 text-purple-300" />
          <span className="text-xs text-purple-200">Upload images / logos</span>
          <span className="text-[10px] text-slate-500">PNG, JPG, SVG · multiple supported</span>
          <input type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
        </label>
      </Section>

      <Section title="Layers">
        {images.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No images yet.</p>
        ) : (
          <div className="space-y-1.5">
            {images.map((img) => (
              <div
                key={img.id}
                onClick={() => selectLayer(img.id, 'image')}
                className={`flex items-center gap-2 p-2 rounded cursor-pointer ${selectedImg?.id === img.id ? 'bg-purple-500/20 border border-purple-400/50' : 'bg-slate-800/40 hover:bg-slate-800/60'}`}
              >
                <img src={img.url} alt="" className="w-8 h-8 rounded object-cover" />
                <p className="flex-1 text-xs text-white truncate">{img.name}</p>
                <button
                  onClick={(e) => { e.stopPropagation(); updateImageLayer(img.id, { visible: !img.visible }); }}
                  className="p-1 text-purple-300/60 hover:text-purple-300"
                >
                  {img.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); removeImageLayer(img.id); }}
                  className="p-1 text-red-400/60 hover:text-red-400"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Section>

      {selectedImg && (
        <>
          <Section title={`Settings — ${selectedImg.name}`}>
            <Field label="Shape">
              <Select value={selectedImg.shape} onChange={(v) => updateImageLayer(selectedImg.id, { shape: v as ImageShape })} options={SHAPES} />
            </Field>
            <Field label="Position X / Size W (drag in preview also works)">
              <NumberField label="X" min={0} max={1} step={0.01} value={selectedImg.x} onChange={(v) => updateImageLayer(selectedImg.id, { x: v })} />
              <NumberField label="Y" min={0} max={1} step={0.01} value={selectedImg.y} onChange={(v) => updateImageLayer(selectedImg.id, { y: v })} />
              <NumberField label="Width" min={0.02} max={1} step={0.01} value={selectedImg.width} onChange={(v) => updateImageLayer(selectedImg.id, { width: v })} />
              <NumberField label="Height" min={0.02} max={1} step={0.01} value={selectedImg.height} onChange={(v) => updateImageLayer(selectedImg.id, { height: v })} />
            </Field>
            <Field label="Opacity">
              <NumberField min={0} max={1} step={0.05} value={selectedImg.opacity} onChange={(v) => updateImageLayer(selectedImg.id, { opacity: v })} />
            </Field>
          </Section>

          <Section title="Rotation">
            <Field label="Mode">
              <Select value={selectedImg.rotation} onChange={(v) => updateImageLayer(selectedImg.id, { rotation: v as ImageRotation })} options={ROTATIONS} />
            </Field>
            {selectedImg.rotation !== 'none' && (
              <Field label="Speed (deg/sec)">
                <NumberField min={5} max={360} step={5} value={selectedImg.rotationSpeed} onChange={(v) => updateImageLayer(selectedImg.id, { rotationSpeed: v })} />
              </Field>
            )}
          </Section>

          <Section title="Beat Zoom">
            <Toggle checked={selectedImg.beatZoom} onChange={(v) => updateImageLayer(selectedImg.id, { beatZoom: v })} label="Pulse with music beat" />
            {selectedImg.beatZoom && (
              <>
                <Field label="Amount">
                  <NumberField min={0.05} max={1} step={0.05} value={selectedImg.beatZoomAmount} onChange={(v) => updateImageLayer(selectedImg.id, { beatZoomAmount: v })} />
                </Field>
                <Field label="React to">
                  <Select
                    value={selectedImg.beatZoomBand}
                    onChange={(v) => updateImageLayer(selectedImg.id, { beatZoomBand: v as 'bass' | 'mid' | 'treble' })}
                    options={[{ value: 'bass', label: 'Bass (kick)' }, { value: 'mid', label: 'Mid' }, { value: 'treble', label: 'Treble' }]}
                  />
                </Field>
              </>
            )}
          </Section>

          <Section title="Outline / Border">
            <Toggle checked={selectedImg.outline} onChange={(v) => updateImageLayer(selectedImg.id, { outline: v })} label="Enable outline" />
            {selectedImg.outline && (
              <>
                <Field label="Color">
                  <ColorInput value={selectedImg.outlineColor} onChange={(v) => updateImageLayer(selectedImg.id, { outlineColor: v })} />
                </Field>
                <Field label="Width">
                  <NumberField min={1} max={40} step={1} value={selectedImg.outlineWidth} onChange={(v) => updateImageLayer(selectedImg.id, { outlineWidth: v })} />
                </Field>
              </>
            )}
          </Section>

          <div className="px-4 py-3">
            <Button variant="danger" className="w-full" onClick={() => removeImageLayer(selectedImg.id)}>
              Remove this image
            </Button>
          </div>
        </>
      )}
    </>
  );
}
