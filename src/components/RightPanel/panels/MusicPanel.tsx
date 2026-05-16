import { Music2, Upload, Trash2, Play } from 'lucide-react';
import { useProjectStore } from '../../../store/useProjectStore';
import { PanelHeader, Section, Field, Select, Button } from '../../common/Panel';
import type { AspectRatio } from '../../../types';

const RATIOS: { value: AspectRatio; label: string }[] = [
  { value: '16:9', label: '16:9 — YouTube / Landscape' },
  { value: '9:16', label: '9:16 — TikTok / Reels' },
  { value: '1:1', label: '1:1 — Instagram Square' },
  { value: '4:5', label: '4:5 — Instagram Portrait' },
  { value: '4:3', label: '4:3 — Classic' },
  { value: '21:9', label: '21:9 — Ultra-wide' },
];

export default function MusicPanel() {
  const { aspectRatio, setAspectRatio, audio, addAudioTrack, removeAudioTrack, setActiveAudioTrack } = useProjectStore();

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      const audioEl = new Audio(url);
      audioEl.addEventListener('loadedmetadata', () => {
        addAudioTrack({
          id: crypto.randomUUID(),
          name: file.name,
          file,
          url,
          duration: audioEl.duration,
        });
      });
    });
    e.target.value = '';
  };

  return (
    <>
      <PanelHeader icon={<Music2 className="w-4 h-4 text-purple-200" />} title="Music & Audio" subtitle="Aspect ratio and audio tracks" />

      <Section title="Aspect Ratio">
        <Field label="Output canvas">
          <Select value={aspectRatio} onChange={(v) => setAspectRatio(v as AspectRatio)} options={RATIOS} />
        </Field>
      </Section>

      <Section title="Audio Tracks">
        <label className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-purple-500/30 rounded-lg cursor-pointer hover:bg-purple-500/5 transition-colors mb-3">
          <Upload className="w-6 h-6 text-purple-300" />
          <span className="text-xs text-purple-200">Click to upload audio files</span>
          <span className="text-[10px] text-slate-500">MP3, WAV, OGG · multiple files supported</span>
          <input type="file" accept="audio/*" multiple className="hidden" onChange={handleUpload} />
        </label>

        <div className="space-y-2">
          {audio.tracks.length === 0 && (
            <p className="text-xs text-slate-500 italic text-center py-2">No audio loaded yet.</p>
          )}
          {audio.tracks.map((track) => (
            <div
              key={track.id}
              className={`flex items-center gap-2 p-2 rounded-lg border ${audio.activeTrackId === track.id ? 'bg-purple-500/15 border-purple-400/50' : 'bg-slate-800/40 border-slate-700/40 hover:bg-slate-800/60'}`}
            >
              <button onClick={() => setActiveAudioTrack(track.id)} className="p-1.5 rounded bg-purple-500/30 text-purple-100 hover:bg-purple-500/50">
                <Play className="w-3 h-3" />
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white truncate">{track.name}</p>
                <p className="text-[10px] text-slate-400">
                  {Math.floor(track.duration / 60)}:{String(Math.floor(track.duration % 60)).padStart(2, '0')}
                </p>
              </div>
              <button onClick={() => removeAudioTrack(track.id)} className="p-1.5 rounded text-red-400/70 hover:text-red-400 hover:bg-red-500/10">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </Section>

      {audio.tracks.length > 0 && (
        <Section title="Tip">
          <p className="text-xs text-slate-400 leading-relaxed">
            The spectrum and beat-zoom features will sync to whichever track is currently active. Use the bottom transport bar to play/pause.
          </p>
        </Section>
      )}

      <div className="px-4 py-3">
        <Button variant="secondary" className="w-full" onClick={() => document.querySelector<HTMLInputElement>('input[type=file][accept="audio/*"]')?.click()}>
          + Add another track
        </Button>
      </div>
    </>
  );
}
