import React, { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Disc3, Music2, Radio, ListMusic, Sparkles } from 'lucide-react';
import { synthEngine } from '../audio/synthEngine';
import AudioVisualizer from './AudioVisualizer';

export const MusicPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(synthEngine.getCurrentTrack());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [durationSec, setDurationSec] = useState(synthEngine.getCurrentTrack().durationSec);
  const [volume, setVolume] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [visualizerMode, setVisualizerMode] = useState('bars');

  useEffect(() => {
    // Setup synthEngine listeners
    synthEngine.onStateChange = (playing) => {
      setIsPlaying(playing);
    };

    synthEngine.onTrackChange = (track) => {
      setCurrentTrack(track);
      setDurationSec(track.durationSec);
      setElapsedSec(0);
    };

    synthEngine.onTimeUpdate = (elapsed, dur) => {
      setElapsedSec(elapsed);
      setDurationSec(dur);
    };

    return () => {
      synthEngine.onStateChange = null;
      synthEngine.onTrackChange = null;
      synthEngine.onTimeUpdate = null;
    };
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTogglePlay = () => {
    synthEngine.togglePlay();
  };

  const handleNext = () => {
    synthEngine.nextTrack();
  };

  const handlePrev = () => {
    synthEngine.prevTrack();
  };

  const handleSelectTrack = (index) => {
    synthEngine.selectTrack(index);
    if (!isPlaying) {
      synthEngine.play();
    }
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    synthEngine.seekTo(ratio);
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    synthEngine.setMusicVolume(val);
    if (val > 0 && isMuted) {
      setIsMuted(false);
      synthEngine.isMusicMuted = false;
    }
  };

  const handleToggleMute = () => {
    const muted = synthEngine.toggleMusicMute();
    setIsMuted(muted);
  };

  const progressPercent = durationSec > 0 ? (elapsedSec / durationSec) * 100 : 0;

  return (
    <div className="w-full bg-[#170536]/90 border-2 border-[#ff2a85] rounded-xl p-3 sm:p-4 shadow-neon-pink backdrop-blur-md relative overflow-hidden">
      {/* Background neon ambient flare */}
      <div className="absolute -top-12 -right-12 w-36 h-36 bg-[#ff2a85]/20 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-[#00f5d4]/15 rounded-full blur-2xl pointer-events-none" />

      {/* Header bar of the player */}
      <div className="flex items-center justify-between border-b border-[#7b2cbf]/60 pb-2 mb-3">
        <div className="flex items-center space-x-2">
          <Radio className="w-5 h-5 text-[#00f5d4] animate-pulse" />
          <span className="text-xs sm:text-sm font-arcade tracking-wider text-[#00f5d4] text-glow-cyan">
            SYNTHWAVE DECK // 80S AUDIO
          </span>
          <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded bg-[#ff2a85]/20 border border-[#ff2a85]/50 text-[#ff2a85] font-mono">
            HI-FI STEREO
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setVisualizerMode(m => m === 'bars' ? 'mirror' : 'bars')}
            className="text-[10px] px-2 py-1 rounded bg-[#1e0842] border border-[#9d4edd] text-[#e0aaff] hover:border-[#00f5d4] hover:text-[#00f5d4] transition font-mono flex items-center space-x-1"
            title="Toggle Visualizer Style"
          >
            <Sparkles className="w-3 h-3 text-[#ff2a85]" />
            <span className="hidden md:inline">EQ:</span> {visualizerMode.toUpperCase()}
          </button>

          <button
            onClick={() => setShowPlaylist(p => !p)}
            className={`text-[10px] px-2.5 py-1 rounded border font-mono flex items-center space-x-1.5 transition ${
              showPlaylist 
                ? 'bg-[#ff2a85] text-white border-[#ff2a85] shadow-neon-pink' 
                : 'bg-[#1e0842] text-[#e0aaff] border-[#9d4edd] hover:border-[#ff2a85]'
            }`}
          >
            <ListMusic className="w-3.5 h-3.5" />
            <span>TRACKS (3)</span>
          </button>
        </div>
      </div>

      {/* Main player layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-center">
        {/* Left: Cassette tape graphic with spinning spools */}
        <div className="md:col-span-4 flex items-center justify-center">
          <div className="w-full max-w-[240px] h-20 bg-gradient-to-b from-[#240a54] to-[#12032b] border border-[#ff2a85]/60 rounded-lg p-2 relative shadow-inner flex flex-col justify-between">
            {/* Cassette label */}
            <div className="flex justify-between items-center text-[9px] font-mono text-[#00f5d4] px-1 border-b border-[#7b2cbf]/50 pb-0.5">
              <span>SIDE A // C-60</span>
              <span className="text-[#ff6d00] font-bold">DOLBY NR</span>
            </div>

            {/* Tape spools window */}
            <div className="bg-[#0c021e] border border-[#9d4edd] rounded px-3 py-1 flex items-center justify-around relative">
              {/* Left Spool */}
              <div className="flex items-center space-x-2">
                <Disc3 
                  className={`w-7 h-7 text-[#ff2a85] transition-transform duration-300 ${
                    isPlaying ? 'animate-spin' : ''
                  }`} 
                  style={{ animationDuration: '3s' }} 
                />
              </div>

              {/* Center tape window view */}
              <div className="h-4 w-12 bg-[#2a0845] border border-[#7b2cbf]/50 rounded flex items-center justify-center">
                <div className="w-8 h-1 bg-[#ff6d00]/70 rounded" />
              </div>

              {/* Right Spool */}
              <div className="flex items-center space-x-2">
                <Disc3 
                  className={`w-7 h-7 text-[#00f5d4] transition-transform duration-300 ${
                    isPlaying ? 'animate-spin' : ''
                  }`} 
                  style={{ animationDuration: '3s' }} 
                />
              </div>
            </div>

            {/* Bottom track title label */}
            <div className="text-[10px] font-arcade text-center text-[#e0aaff] truncate px-1">
              {currentTrack.title}
            </div>
          </div>
        </div>

        {/* Center: LCD Display & Visualizer */}
        <div className="md:col-span-5 flex flex-col space-y-2">
          {/* LCD Screen */}
          <div className="bg-[#0b031b] border-2 border-[#00f5d4]/70 rounded-lg p-2 shadow-[inset_0_0_12px_rgba(0,245,212,0.25)] relative overflow-hidden">
            <div className="flex items-center justify-between text-[11px] font-arcade text-[#00f5d4] mb-1">
              <span className="truncate pr-2">▶ {currentTrack.title}</span>
              <span className="text-[#ff2a85] font-mono text-xs">{currentTrack.bpm} BPM</span>
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono text-[#e0aaff]/80 mb-1.5">
              <span className="truncate">{currentTrack.artist}</span>
              <span className="text-[#ff6d00]">{currentTrack.genre}</span>
            </div>

            {/* Embedded Live Neon Visualizer */}
            <div className="h-9 w-full bg-[#12042c]/90 rounded border border-[#7b2cbf]/40 p-0.5 overflow-hidden">
              <AudioVisualizer isPlaying={isPlaying} height={36} barCount={26} mode={visualizerMode} />
            </div>

            {/* Timestamp & Progress */}
            <div className="flex items-center justify-between text-[10px] font-arcade text-[#00f5d4] mt-1.5">
              <span>{formatTime(elapsedSec)}</span>
              <span className="text-[#9d4edd] font-mono">TRACK 0{synthEngine.currentTrackIndex + 1}/03</span>
              <span>{formatTime(durationSec)}</span>
            </div>

            {/* Interactive Timeline Bar */}
            <div 
              onClick={handleSeek}
              className="w-full h-2 bg-[#1e0842] border border-[#7b2cbf] rounded-full mt-1 cursor-pointer relative overflow-hidden group"
            >
              <div 
                className="h-full bg-gradient-to-r from-[#00f5d4] via-[#9d4edd] to-[#ff2a85] rounded-full transition-all duration-150"
                style={{ width: `${progressPercent}%` }}
              />
              <div 
                className="absolute top-0 bottom-0 w-2 bg-white rounded-full shadow-neon-pink opacity-0 group-hover:opacity-100 transition"
                style={{ left: `calc(${progressPercent}% - 4px)` }}
              />
            </div>
          </div>
        </div>

        {/* Right: Transport & Volume Controls */}
        <div className="md:col-span-3 flex flex-col justify-center space-y-2.5">
          {/* Main playback buttons */}
          <div className="flex items-center justify-center space-x-2">
            <button
              onClick={handlePrev}
              className="p-2 rounded-lg bg-[#1e0842] border border-[#9d4edd] text-[#00f5d4] hover:bg-[#ff2a85]/20 hover:border-[#00f5d4] transition active:scale-95 shadow-sm"
              title="Previous Track"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              onClick={handleTogglePlay}
              className={`p-3 rounded-xl border-2 transition active:scale-90 flex items-center justify-center shadow-neon-pink ${
                isPlaying 
                  ? 'bg-[#ff2a85] text-white border-[#ff007f] shadow-neon-pink animate-pulse' 
                  : 'bg-[#00f5d4] text-[#0c021e] border-[#00f5d4] hover:bg-[#00f5d4]/90'
              }`}
              title={isPlaying ? "Pause Music" : "Play Synthwave"}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
            </button>

            <button
              onClick={handleNext}
              className="p-2 rounded-lg bg-[#1e0842] border border-[#9d4edd] text-[#00f5d4] hover:bg-[#ff2a85]/20 hover:border-[#00f5d4] transition active:scale-95 shadow-sm"
              title="Next Track"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          {/* Volume slider */}
          <div className="flex items-center space-x-2 px-1">
            <button
              onClick={handleToggleMute}
              className="text-[#ff2a85] hover:text-[#00f5d4] transition"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-full h-1.5 bg-[#240a54] rounded-lg appearance-none cursor-pointer accent-[#ff2a85]"
            />
          </div>
        </div>
      </div>

      {/* Collapsible Playlist Drawer */}
      {showPlaylist && (
        <div className="mt-3 pt-3 border-t border-[#7b2cbf]/50 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {synthEngine.tracks.map((t, idx) => {
            const isCur = idx === synthEngine.currentTrackIndex;
            return (
              <button
                key={t.id}
                onClick={() => handleSelectTrack(idx)}
                className={`text-left p-2 rounded-lg border transition flex items-center justify-between ${
                  isCur
                    ? 'bg-[#2a095c] border-[#00f5d4] text-[#00f5d4] shadow-sm'
                    : 'bg-[#13032d] border-[#7b2cbf]/40 text-[#e0aaff] hover:border-[#ff2a85]'
                }`}
              >
                <div className="truncate mr-2">
                  <div className="font-arcade text-[10px] truncate flex items-center space-x-1.5">
                    <span className="text-[#ff2a85]">0{idx + 1}.</span>
                    <span>{t.title}</span>
                  </div>
                  <div className="text-[9px] font-mono text-[#e0aaff]/60 truncate">
                    {t.artist}
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#1e0842] border border-[#9d4edd]/50 text-[#ff6d00]">
                    {t.bpm} BPM
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MusicPlayer;
