import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { useProjectStore } from '../../../store/useProjectStore';
import { PanelHeader, Section, Field, NumberField, Select, Button } from '../../common/Panel';

export default function ExportPanel() {
  const { exportConfig, setExportConfig, audio } = useProjectStore();
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setError(null);
    const canvas = document.querySelector<HTMLCanvasElement>('canvas');
    const audioEl = document.querySelector<HTMLAudioElement>('#main-audio');
    if (!canvas || !audioEl || !audio.activeTrackId) {
      setError('Load an audio track and ensure a preview is visible before exporting.');
      return;
    }

    setExporting(true);
    setProgress(0);

    try {
      const stream = (canvas as HTMLCanvasElement).captureStream(exportConfig.fps);

      // Mix audio into stream via the existing audio engine's destination
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaElementSource(audioEl.cloneNode() as HTMLAudioElement);
      const dest = audioCtx.createMediaStreamDestination();
      source.connect(dest);
      source.connect(audioCtx.destination);
      dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));

      const mimeType = exportConfig.format === 'mp4' ? 'video/mp4;codecs=avc1' : 'video/webm;codecs=vp9';
      const supported = MediaRecorder.isTypeSupported(mimeType);
      const finalMime = supported ? mimeType : 'video/webm';

      const recorder = new MediaRecorder(stream, { mimeType: finalMime, videoBitsPerSecond: exportConfig.bitrate * 1_000_000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);

      recorder.start();

      // Sync audio playback
      audioEl.currentTime = exportConfig.startTime;
      audioEl.play();

      const duration = (exportConfig.endTime || audio.duration) - exportConfig.startTime;
      const startTime = Date.now();
      const tick = () => {
        const elapsed = (Date.now() - startTime) / 1000;
        setProgress(Math.min(1, elapsed / duration));
        if (elapsed < duration) {
          requestAnimationFrame(tick);
        } else {
          recorder.stop();
          audioEl.pause();
        }
      };
      requestAnimationFrame(tick);

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: finalMime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `music-video.${finalMime.includes('mp4') ? 'mp4' : 'webm'}`;
        a.click();
        URL.revokeObjectURL(url);
        setExporting(false);
        setProgress(0);
      };
    } catch (err) {
      setError((err as Error).message);
      setExporting(false);
    }
  };

  return (
    <>
      <PanelHeader icon={<Download className="w-4 h-4 text-purple-200" />} title="Export" subtitle="Render the video" />

      <Section title="Resolution">
        <Field label="Resolution">
          <Select value={exportConfig.resolution} onChange={(v) => setExportConfig({ resolution: v as '720p' | '1080p' | '1440p' | '2160p' })} options={[
            { value: '720p', label: '720p HD' },
            { value: '1080p', label: '1080p Full HD' },
            { value: '1440p', label: '1440p QHD' },
            { value: '2160p', label: '2160p 4K' },
          ]} />
        </Field>
        <Field label="Frame rate">
          <Select value={String(exportConfig.fps)} onChange={(v) => setExportConfig({ fps: parseInt(v) as 24 | 30 | 60 })} options={[
            { value: '24', label: '24 fps (cinematic)' },
            { value: '30', label: '30 fps (standard)' },
            { value: '60', label: '60 fps (smooth)' },
          ]} />
        </Field>
        <Field label="Format">
          <Select value={exportConfig.format} onChange={(v) => setExportConfig({ format: v as 'webm' | 'mp4' })} options={[
            { value: 'webm', label: 'WebM (recommended)' },
            { value: 'mp4', label: 'MP4 (limited browser support)' },
          ]} />
        </Field>
        <Field label="Bitrate (Mbps)">
          <NumberField min={2} max={50} step={1} value={exportConfig.bitrate} onChange={(v) => setExportConfig({ bitrate: v })} />
        </Field>
      </Section>

      <Section title="Trim">
        <Field label="Start (s)"><NumberField min={0} max={audio.duration || 600} step={0.1} value={exportConfig.startTime} onChange={(v) => setExportConfig({ startTime: v })} /></Field>
        <Field label="End (s)"><NumberField min={0} max={audio.duration || 600} step={0.1} value={exportConfig.endTime || audio.duration || 0} onChange={(v) => setExportConfig({ endTime: v })} /></Field>
      </Section>

      <div className="px-4 py-3">
        <Button variant="primary" className="w-full" onClick={handleExport}>
          {exporting ? <><Loader2 className="w-3.5 h-3.5 inline -mt-0.5 mr-1 animate-spin" /> Rendering… {Math.round(progress * 100)}%</> : <><Download className="w-3.5 h-3.5 inline -mt-0.5 mr-1" /> Export Video</>}
        </Button>
        {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
        <p className="text-[10px] text-slate-500 mt-3 leading-relaxed">
          Note: Export records the live preview canvas + audio in real time. For best results, leave the tab in focus.
        </p>
      </div>
    </>
  );
}
