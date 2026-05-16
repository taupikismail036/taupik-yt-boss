import { Layers as LayersIcon, Eye, EyeOff, Trash2, Image as ImageIcon, Waves, Type as TypeIcon } from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { getPresetById } from '../../visualizers/presets';

export default function LayersPanel() {
  const project = useProjectStore();
  const { images, visualizers, texts, effects, selectedLayerId, selectedLayerType, selectLayer, updateImageLayer, updateVisualizer, updateTextLayer, removeImageLayer, removeVisualizer, removeTextLayer, removeEffect } = project;

  return (
    <div className="h-full bg-slate-900/40 backdrop-blur-md border-r border-purple-500/20 flex flex-col">
      <div className="px-4 py-3 border-b border-purple-500/20 flex items-center gap-2 bg-slate-900/60">
        <LayersIcon className="w-4 h-4 text-purple-300" />
        <h3 className="text-sm font-semibold text-white">Layers</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {texts.map((t) => (
          <Row
            key={t.id}
            icon={<TypeIcon className="w-3.5 h-3.5" />}
            label={t.text || '(empty text)'}
            visible={t.visible}
            selected={selectedLayerType === 'text' && selectedLayerId === t.id}
            onSelect={() => selectLayer(t.id, 'text')}
            onToggle={() => updateTextLayer(t.id, { visible: !t.visible })}
            onDelete={() => removeTextLayer(t.id)}
            color="text-amber-300"
          />
        ))}

        {visualizers.map((v, i) => (
          <Row
            key={`v-${i}`}
            icon={<Waves className="w-3.5 h-3.5" />}
            label={getPresetById(v.presetId)?.name ?? v.presetId}
            visible={v.visible}
            selected={selectedLayerType === 'visualizer' && selectedLayerId === `vis-${i}`}
            onSelect={() => selectLayer(`vis-${i}`, 'visualizer')}
            onToggle={() => updateVisualizer(i, { visible: !v.visible })}
            onDelete={() => removeVisualizer(i)}
            color="text-purple-300"
          />
        ))}

        {images.map((img) => (
          <Row
            key={img.id}
            icon={<ImageIcon className="w-3.5 h-3.5" />}
            label={img.name}
            visible={img.visible}
            selected={selectedLayerType === 'image' && selectedLayerId === img.id}
            onSelect={() => selectLayer(img.id, 'image')}
            onToggle={() => updateImageLayer(img.id, { visible: !img.visible })}
            onDelete={() => removeImageLayer(img.id)}
            color="text-cyan-300"
            thumbnail={img.url}
          />
        ))}

        {effects.length > 0 && (
          <div className="pt-3 mt-2 border-t border-purple-500/10">
            <p className="px-2 mb-1 text-[10px] uppercase text-purple-300/60 tracking-wider">Effects</p>
            {effects.map((eff) => (
              <Row
                key={eff.id}
                icon={<span className="text-base">✨</span>}
                label={eff.presetId}
                visible={eff.visible}
                selected={false}
                onSelect={() => {}}
                onToggle={() => project.updateEffect(eff.id, { visible: !eff.visible })}
                onDelete={() => removeEffect(eff.id)}
                color="text-pink-300"
              />
            ))}
          </div>
        )}

        {texts.length + visualizers.length + images.length + effects.length === 0 && (
          <p className="text-xs text-slate-500 italic text-center py-8">No layers yet.<br />Add elements from the right panel.</p>
        )}
      </div>
    </div>
  );
}

function Row({ icon, label, visible, selected, onSelect, onToggle, onDelete, color, thumbnail }: {
  icon: React.ReactNode;
  label: string;
  visible: boolean;
  selected: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onDelete: () => void;
  color?: string;
  thumbnail?: string;
}) {
  return (
    <div
      onClick={onSelect}
      className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${selected ? 'bg-purple-500/20 border border-purple-400/50' : 'bg-slate-800/30 hover:bg-slate-800/60 border border-transparent'}`}
    >
      {thumbnail ? (
        <img src={thumbnail} alt="" className="w-7 h-7 rounded object-cover" />
      ) : (
        <div className={`w-7 h-7 rounded bg-slate-800/60 flex items-center justify-center ${color}`}>{icon}</div>
      )}
      <p className="flex-1 text-xs text-white truncate">{label}</p>
      <button onClick={(e) => { e.stopPropagation(); onToggle(); }} className="p-1 text-slate-400 hover:text-purple-300">
        {visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
      </button>
      <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1 text-red-400/60 hover:text-red-400">
        <Trash2 className="w-3 h-3" />
      </button>
    </div>
  );
}
