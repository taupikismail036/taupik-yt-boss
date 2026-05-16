import { useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, Volume2 } from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { audioEngine } from '../../audio/AudioEngine';

function formatTime(s: number) {
  if (!isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export default function TransportBar() {
  const { audio, setPlaying, setCurrentTime, setDuration, setVolume } = useProjectStore();
  const audioRef = useRef<HTMLAudioElement>(null);

  const activeTrack = audio.tracks.find((t) => t.id === audio.activeTrackId);

  useEffect(() => {
    if (audioRef.current && activeTrack) {
      audioEngine.attachAudioElement(audioRef.current);
      audioEngine.setVolume(audio.volume);
    }
  }, [activeTrack, audio.volume]);

  const togglePlay = async () => {
    if (!audioRef.current || !activeTrack) return;
    await audioEngine.resume();
    if (audio.isPlaying) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play();
      setPlaying(true);
    }
  };

  const seek = (t: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = t;
    setCurrentTime(t);
  };

  return (
    <div className="h-20 bg-slate-900/80 border-t border-purple-500/20 backdrop-blur-md flex items-center px-6 gap-4 shrink-0">
      <audio
        id="main-audio"
        ref={audioRef}
        src={activeTrack?.url}
        onLoadedMetadata={(e) => setDuration((e.target as HTMLAudioElement).duration)}
        onTimeUpdate={(e) => setCurrentTime((e.target as HTMLAudioElement).currentTime)}
        onEnded={() => setPlaying(false)}
        crossOrigin="anonymous"
      />

      <button
        onClick={() => seek(0)}
        className="p-2 rounded-lg bg-slate-800/60 text-purple-300 hover:bg-slate-800 hover:text-white transition-colors"
        disabled={!activeTrack}
      >
        <SkipBack className="w-4 h-4" />
      </button>

      <button
        onClick={togglePlay}
        disabled={!activeTrack}
        className="p-3 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-white hover:scale-105 transition-all disabled:opacity-40 disabled:hover:scale-100 shadow-lg shadow-purple-900/50"
      >
        {audio.isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 -mr-0.5" />}
      </button>

      <div className="flex-1 flex flex-col gap-1.5">
        <input
          type="range"
          min={0}
          max={audio.duration || 0}
          step={0.1}
          value={audio.currentTime}
          onChange={(e) => seek(parseFloat(e.target.value))}
          disabled={!activeTrack}
          className="w-full"
        />
        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
          <span>{formatTime(audio.currentTime)}</span>
          <span className="text-purple-300 truncate max-w-[300px]">
            {activeTrack?.name ?? 'No track loaded'}
          </span>
          <span>{formatTime(audio.duration)}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 w-36">
        <Volume2 className="w-4 h-4 text-purple-300" />
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={audio.volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="flex-1"
        />
      </div>
    </div>
  );
}
