import { useState } from 'react';
import { Mic2, Key, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { useProjectStore } from '../../../store/useProjectStore';
import { PanelHeader, Section, Field, NumberField, ColorInput, Toggle, Select, Button, TextInput } from '../../common/Panel';
import type { LyricAnimation, LyricStyle, TextCase, LyricProvider } from '../../../types';
import { getFontOptionsForSelect } from '../../../lib/fonts';

const FONTS = getFontOptionsForSelect();

const STYLES: { value: LyricStyle; label: string }[] = [
  { value: 'centered-card', label: 'Centered Card' },
  { value: 'single', label: 'Single Line' },
  { value: 'stack', label: 'Stack (multi line)' },
  { value: 'lower-third', label: 'Lower Third' },
  { value: 'subtitle', label: 'Subtitle' },
  { value: 'karaoke-card', label: 'Karaoke Card (word highlight)' },
  { value: 'karaoke-bar', label: 'Karaoke Bar (progress)' },
  { value: 'neon-glow', label: 'Neon Glow' },
  { value: 'cinematic', label: 'Cinematic (top + bottom)' },
];

const ANIMATIONS: { value: LyricAnimation; label: string }[] = [
  { value: 'fade', label: 'Fade In' },
  { value: 'slide-up', label: 'Slide Up' },
  { value: 'slide-down', label: 'Slide Down' },
  { value: 'typewriter', label: 'Typewriter (char by char)' },
  { value: 'glow-pulse', label: 'Glow Pulse' },
  { value: 'karaoke', label: 'Karaoke Wipe (word)' },
  { value: 'karaoke-fill', label: 'Karaoke Fill (LtR)' },
  { value: 'word-pop', label: 'Word Pop' },
  { value: 'scale', label: 'Scale In' },
  { value: 'wave', label: 'Wave Letters' },
  { value: 'bounce', label: 'Bounce' },
];

const TEXT_CASES: { value: TextCase; label: string }[] = [
  { value: 'none', label: 'Asli (Default)' },
  { value: 'upper', label: 'HURUF KAPITAL' },
  { value: 'title', label: 'Huruf Depan Besar' },
  { value: 'sentence', label: 'Awal Kalimat' },
  { value: 'lower', label: 'huruf kecil' },
];

const PROVIDERS: { value: LyricProvider; label: string }[] = [
  { value: 'groq-whisper-large-v3', label: 'Groq AI — Whisper Large v3 (default)' },
  { value: 'assemblyai', label: 'AssemblyAI — Universal' },
];

export default function LyricsPanel() {
  const {
    lyrics, setLyrics,
    addGroqKey, removeGroqKey, setActiveGroqKey,
    addAssemblyKey, removeAssemblyKey, setActiveAssemblyKey,
    audio,
  } = useProjectStore();
  const [newGroqName, setNewGroqName] = useState('');
  const [newGroqValue, setNewGroqValue] = useState('');
  const [newAssemblyName, setNewAssemblyName] = useState('');
  const [newAssemblyValue, setNewAssemblyValue] = useState('');
  const [transcribing, setTranscribing] = useState(false);
  const [transcribeStatus, setTranscribeStatus] = useState('');
  const [lyricsText, setLyricsText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleAddGroqKey = () => {
    if (!newGroqValue.trim()) return;
    addGroqKey({ id: crypto.randomUUID(), name: newGroqName || `Groq Key ${lyrics.groqKeys.length + 1}`, key: newGroqValue.trim() });
    setNewGroqName('');
    setNewGroqValue('');
  };
  const handleAddAssemblyKey = () => {
    if (!newAssemblyValue.trim()) return;
    addAssemblyKey({ id: crypto.randomUUID(), name: newAssemblyName || `AssemblyAI Key ${lyrics.assemblyKeys.length + 1}`, key: newAssemblyValue.trim() });
    setNewAssemblyName('');
    setNewAssemblyValue('');
  };

  const transcribeGroq = async (apiKey: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('model', 'whisper-large-v3');
    formData.append('response_format', 'verbose_json');
    formData.append('timestamp_granularities[]', 'segment');
    formData.append('timestamp_granularities[]', 'word');
    const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: formData,
    });
    if (!res.ok) {
      const t = await res.text();
      throw new Error(`Groq API: ${res.status} ${t.slice(0, 200)}`);
    }
    const data: {
      segments?: { start: number; end: number; text: string }[];
      words?: { start: number; end: number; word: string }[];
    } = await res.json();
    const segs = data.segments ?? [];
    const allWords = (data.words ?? []).map((w) => ({
      start: w.start, end: w.end, text: w.word.trim(),
    })).filter((w) => w.text.length > 0);
    return segs.map((seg) => {
      const segWords = allWords.filter((w) => w.start >= seg.start - 0.05 && w.end <= seg.end + 0.05);
      return {
        time: seg.start,
        endTime: seg.end,
        text: seg.text.trim(),
        words: segWords.length ? segWords : undefined,
      };
    }).filter((l) => l.text.length > 0);
  };

  const transcribeAssemblyAI = async (apiKey: string, file: File) => {
    setTranscribeStatus('Uploading audio to AssemblyAI…');
    const upload = await fetch('https://api.assemblyai.com/v2/upload', {
      method: 'POST',
      headers: { authorization: apiKey, 'content-type': 'application/octet-stream' },
      body: file,
    });
    if (!upload.ok) {
      const t = await upload.text();
      throw new Error(`AssemblyAI upload: ${upload.status} ${t.slice(0, 200)}`);
    }
    const { upload_url } = await upload.json() as { upload_url: string };

    setTranscribeStatus('Starting transcription…');
    const start = await fetch('https://api.assemblyai.com/v2/transcript', {
      method: 'POST',
      headers: { authorization: apiKey, 'content-type': 'application/json' },
      body: JSON.stringify({ audio_url: upload_url, speech_model: 'universal', punctuate: true, format_text: true }),
    });
    if (!start.ok) {
      const t = await start.text();
      throw new Error(`AssemblyAI transcribe: ${start.status} ${t.slice(0, 200)}`);
    }
    const { id } = await start.json() as { id: string };

    // Poll for completion
    type PollResult = {
      status: string;
      error?: string;
      text?: string;
      words?: { start: number; end: number; text: string }[];
    };
    const pollUrl = `https://api.assemblyai.com/v2/transcript/${id}`;
    let result: PollResult;
    while (true) {
      await new Promise((r) => setTimeout(r, 2500));
      const poll = await fetch(pollUrl, { headers: { authorization: apiKey } });
      result = await poll.json() as PollResult;
      if (result.status === 'completed') break;
      if (result.status === 'error') throw new Error(`AssemblyAI: ${result.error ?? 'unknown error'}`);
      setTranscribeStatus(`AssemblyAI status: ${result.status}…`);
    }
    // word.start/end are in milliseconds for AssemblyAI
    const words = (result.words ?? []).map((w) => ({
      start: w.start / 1000,
      end: w.end / 1000,
      text: w.text.trim(),
    })).filter((w) => w.text.length > 0);
    if (!words.length) {
      // fallback: a single line with the full text
      return [{ time: 0, endTime: undefined, text: result.text?.trim() ?? '', words: undefined }].filter((l) => l.text.length > 0);
    }
    // Group words into ~7-word lines or split on long pauses for natural line breaks
    const lines: { time: number; endTime: number; text: string; words: typeof words }[] = [];
    let buf: typeof words = [];
    let lastEnd = 0;
    for (const w of words) {
      const gap = w.start - lastEnd;
      if (buf.length >= 9 || (buf.length > 0 && gap > 0.85)) {
        lines.push({
          time: buf[0].start,
          endTime: buf[buf.length - 1].end,
          text: buf.map((x) => x.text).join(' '),
          words: buf,
        });
        buf = [];
      }
      buf.push(w);
      lastEnd = w.end;
    }
    if (buf.length) {
      lines.push({
        time: buf[0].start,
        endTime: buf[buf.length - 1].end,
        text: buf.map((x) => x.text).join(' '),
        words: buf,
      });
    }
    return lines;
  };

  const handleTranscribe = async () => {
    const track = audio.tracks.find((t) => t.id === audio.activeTrackId);
    if (!track) { setError('Please load an audio track first.'); return; }
    const provider = lyrics.provider ?? 'groq-whisper-large-v3';
    let key: string | undefined;
    if (provider === 'assemblyai') {
      key = lyrics.assemblyKeys.find((k) => k.id === lyrics.activeAssemblyKeyId)?.key;
      if (!key) { setError('Please add an AssemblyAI API key and select it.'); return; }
    } else {
      key = lyrics.groqKeys.find((k) => k.id === lyrics.activeKeyId)?.key;
      if (!key) { setError('Please add a Groq API key and select it.'); return; }
    }
    setTranscribing(true);
    setError(null);
    setTranscribeStatus(provider === 'assemblyai' ? 'Preparing AssemblyAI…' : 'Sending to Groq Whisper…');
    try {
      const lines = provider === 'assemblyai'
        ? await transcribeAssemblyAI(key, track.file)
        : await transcribeGroq(key, track.file);
      setLyrics({ lines, enabled: true });
      setLyricsText(lines.map((l) => `${l.time.toFixed(2)} ${l.text}`).join('\n'));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setTranscribing(false);
      setTranscribeStatus('');
    }
  };

  const handleManualParse = () => {
    const lines = lyricsText.split('\n').map((row) => {
      const m = row.match(/^(\d+(?:\.\d+)?)\s+(.+)$/);
      if (m) return { time: parseFloat(m[1]), text: m[2] };
      return null;
    }).filter(Boolean) as { time: number; text: string }[];
    if (lines.length) setLyrics({ lines, enabled: true });
  };

  return (
    <>
      <PanelHeader icon={<Mic2 className="w-4 h-4 text-purple-200" />} title="Lyrics" subtitle="Auto-sync lyrics via Groq or AssemblyAI" />

      <Section title="Transcription Provider">
        <Field label="Provider">
          <Select
            value={lyrics.provider ?? 'groq-whisper-large-v3'}
            onChange={(v) => setLyrics({ provider: v as LyricProvider })}
            options={PROVIDERS}
          />
        </Field>
        <p className="text-[10px] text-slate-500 mt-1">Pilih backend transkripsi. Default: Groq (Whisper-large-v3) — gratis & cepat. AssemblyAI lebih akurat untuk lirik bahasa Inggris/lagu.</p>
      </Section>

      <Section title="Groq API Keys">
        {lyrics.groqKeys.length > 0 && (
          <div className="space-y-1.5 mb-3">
            {lyrics.groqKeys.map((k) => (
              <div key={k.id} className={`flex items-center gap-2 p-2 rounded ${lyrics.activeKeyId === k.id ? 'bg-purple-500/15 border border-purple-400/40' : 'bg-slate-800/40 border border-slate-700/40'}`}>
                <button onClick={() => setActiveGroqKey(k.id)} className="p-1 rounded bg-purple-500/30 hover:bg-purple-500/50">
                  <Key className="w-3 h-3 text-purple-200" />
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white truncate">{k.name}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{k.key.slice(0, 6)}…{k.key.slice(-4)}</p>
                </div>
                <button onClick={() => removeGroqKey(k.id)} className="p-1 text-red-400/60 hover:text-red-400">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
        <Field label="Name (optional)"><TextInput value={newGroqName} onChange={setNewGroqName} placeholder="Personal key" /></Field>
        <Field label="API Key"><TextInput value={newGroqValue} onChange={setNewGroqValue} placeholder="gsk_..." type="password" /></Field>
        <Button variant="secondary" className="w-full" onClick={handleAddGroqKey}>+ Add Groq Key</Button>
        <p className="text-[10px] text-slate-500 mt-2">Get a free key at console.groq.com — used for Whisper-large-v3 transcription.</p>
      </Section>

      <Section title="AssemblyAI API Keys">
        {lyrics.assemblyKeys.length > 0 && (
          <div className="space-y-1.5 mb-3">
            {lyrics.assemblyKeys.map((k) => (
              <div key={k.id} className={`flex items-center gap-2 p-2 rounded ${lyrics.activeAssemblyKeyId === k.id ? 'bg-purple-500/15 border border-purple-400/40' : 'bg-slate-800/40 border border-slate-700/40'}`}>
                <button onClick={() => setActiveAssemblyKey(k.id)} className="p-1 rounded bg-purple-500/30 hover:bg-purple-500/50">
                  <Key className="w-3 h-3 text-purple-200" />
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white truncate">{k.name}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{k.key.slice(0, 6)}…{k.key.slice(-4)}</p>
                </div>
                <button onClick={() => removeAssemblyKey(k.id)} className="p-1 text-red-400/60 hover:text-red-400">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
        <Field label="Name (optional)"><TextInput value={newAssemblyName} onChange={setNewAssemblyName} placeholder="Personal key" /></Field>
        <Field label="API Key"><TextInput value={newAssemblyValue} onChange={setNewAssemblyValue} placeholder="..." type="password" /></Field>
        <Button variant="secondary" className="w-full" onClick={handleAddAssemblyKey}>+ Add AssemblyAI Key</Button>
        <p className="text-[10px] text-slate-500 mt-2">Get a key at assemblyai.com/dashboard — used when provider is set to AssemblyAI.</p>
      </Section>

      <Section title="Generate / Edit Lyrics">
        <Button variant="primary" className="w-full mb-2" onClick={handleTranscribe}>
          {transcribing
            ? <><Loader2 className="w-3.5 h-3.5 inline -mt-0.5 mr-1 animate-spin" /> {transcribeStatus || 'Transcribing…'}</>
            : <><Sparkles className="w-3.5 h-3.5 inline -mt-0.5 mr-1" /> {lyrics.provider === 'assemblyai' ? 'Transcribe with AssemblyAI' : 'Transcribe with Groq AI'}</>}
        </Button>
        {error && <p className="text-xs text-red-400 mb-2">{error}</p>}
        <Field label="Manual / edited lyrics (format: `seconds text` per line)">
          <textarea
            value={lyricsText}
            onChange={(e) => setLyricsText(e.target.value)}
            className="w-full h-32 px-3 py-2 bg-slate-800/60 border border-purple-500/30 rounded-lg text-xs text-white font-mono resize-none"
            placeholder="0.00 First line of lyrics&#10;3.50 Second line"
          />
        </Field>
        <Button variant="secondary" className="w-full" onClick={handleManualParse}>Apply manual lyrics</Button>
      </Section>

      <Section title="Display Style">
        <Toggle checked={lyrics.enabled} onChange={(v) => setLyrics({ enabled: v })} label="Show lyrics on video" />
        <Toggle checked={lyrics.autoSkipIntro} onChange={(v) => setLyrics({ autoSkipIntro: v })} label="Auto-skip instrumental intro" />
        <Field label="Style"><Select value={lyrics.style} onChange={(v) => setLyrics({ style: v as LyricStyle })} options={STYLES} /></Field>
        <Field label="Animation"><Select value={lyrics.animation} onChange={(v) => setLyrics({ animation: v as LyricAnimation })} options={ANIMATIONS} /></Field>
        <Field label="Format Teks"><Select value={lyrics.textCase} onChange={(v) => setLyrics({ textCase: v as TextCase })} options={TEXT_CASES} /></Field>
        <Field label="Font"><Select value={lyrics.fontFamily} onChange={(v) => setLyrics({ fontFamily: v })} options={FONTS} /></Field>
        <Field label="Font size"><NumberField min={20} max={200} step={1} value={lyrics.fontSize} onChange={(v) => setLyrics({ fontSize: v })} /></Field>
        <Field label="Weight"><Select value={String(lyrics.fontWeight)} onChange={(v) => setLyrics({ fontWeight: parseInt(v) })} options={[
          { value: '300', label: 'Light' }, { value: '400', label: 'Regular' }, { value: '600', label: 'Semibold' }, { value: '700', label: 'Bold' }, { value: '900', label: 'Black' },
        ]} /></Field>
        <Toggle checked={lyrics.italic} onChange={(v) => setLyrics({ italic: v })} label="Italic" />
        <Field label="Text color"><ColorInput value={lyrics.color} onChange={(v) => setLyrics({ color: v })} /></Field>
        <Field label="Highlight color (karaoke/glow)"><ColorInput value={lyrics.highlightColor} onChange={(v) => setLyrics({ highlightColor: v })} /></Field>
        <p className="text-[10px] text-slate-400 -mt-1 mb-2">Tip: drag teks lirik di preview untuk pindah posisi.</p>
        <NumberField label="X (drag in preview)" min={0} max={1} step={0.01} value={lyrics.position.x} onChange={(v) => setLyrics({ position: { ...lyrics.position, x: v } })} />
        <NumberField label="Y (drag in preview)" min={0} max={1} step={0.01} value={lyrics.position.y} onChange={(v) => setLyrics({ position: { ...lyrics.position, y: v } })} />
      </Section>
    </>
  );
}
