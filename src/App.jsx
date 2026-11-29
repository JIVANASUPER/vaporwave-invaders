import React, { useState } from 'react';
import { Tv, Sparkles, Gamepad2, Info, HelpCircle, Trophy, Volume2, Music, Zap, Flame } from 'lucide-react';
import VaporwaveBackground from './components/VaporwaveBackground';
import CRTOverlay from './components/CRTOverlay';
import SpaceInvadersGame from './components/SpaceInvadersGame';
import MusicPlayer from './components/MusicPlayer';

export const App = () => {
  const [scanlinesEnabled, setScanlinesEnabled] = useState(true);
  const [vignetteEnabled, setVignetteEnabled] = useState(true);
  const [flickerEnabled, setFlickerEnabled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [highScore, setHighScore] = useState(
    parseInt(localStorage.getItem('vaporwave_invaders_highscore') || '2500', 10)
  );

  return (
    <div className="min-h-screen text-[#f8e8ff] relative flex flex-col justify-between selection:bg-[#ff2a85] selection:text-white">
      {/* 80s Vaporwave Background Scene */}
      <VaporwaveBackground />

      {/* CRT Scanlines & Visual Filters Overlay */}
      <CRTOverlay 
        scanlines={scanlinesEnabled} 
        vignette={vignetteEnabled} 
        flicker={flickerEnabled} 
      />

      {/* Top Vaporwave Arcade Header Bar */}
      <header className="relative z-10 w-full bg-[#170536]/85 border-b-2 border-[#ff2a85] backdrop-blur-md px-3 sm:px-6 py-2.5 shadow-neon-pink">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo & Arcade Title */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-[#ff007f] to-[#7b2cbf] border-2 border-[#00f5d4] flex items-center justify-center shadow-neon-pink">
              <Gamepad2 className="w-5 h-5 text-white animate-pulse" />
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-display font-black text-base sm:text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#00f5d4] via-[#f72585] to-[#ff6d00] text-glow-pink">
                  VAPOR INVADERS
                </h1>
                <span className="hidden sm:inline-block text-[10px] font-arcade px-2 py-0.5 rounded bg-[#ff2a85]/30 border border-[#ff2a85] text-[#ff2a85]">
                  '84 ARCADE
                </span>
              </div>
              <p className="text-[10px] font-mono text-[#e0aaff]/80 tracking-widest hidden sm:block">
                スペースインベーダー // SYNTH-WAVE AUDIO & RETRO DECK
              </p>
            </div>
          </div>

          {/* Quick Controls: CRT FX & Help */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Scanlines Toggle */}
            <button
              onClick={() => setScanlinesEnabled(v => !v)}
              className={`px-2.5 py-1 rounded text-[11px] font-mono border transition flex items-center space-x-1 ${
                scanlinesEnabled 
                  ? 'bg-[#ff2a85]/20 border-[#ff2a85] text-[#ff2a85] shadow-neon-pink' 
                  : 'bg-[#1e0842] border-[#7b2cbf]/50 text-[#e0aaff]/60 hover:text-[#e0aaff]'
              }`}
              title="Toggle CRT Scanline Overlay"
            >
              <Tv className="w-3.5 h-3.5" />
              <span className="hidden md:inline">SCANLINES:</span>
              <span className="font-bold">{scanlinesEnabled ? 'ON' : 'OFF'}</span>
            </button>

            {/* CRT Flicker Toggle */}
            <button
              onClick={() => setFlickerEnabled(v => !v)}
              className={`px-2 py-1 rounded text-[11px] font-mono border transition hidden sm:flex items-center space-x-1 ${
                flickerEnabled 
                  ? 'bg-[#00f5d4]/20 border-[#00f5d4] text-[#00f5d4]' 
                  : 'bg-[#1e0842] border-[#7b2cbf]/50 text-[#e0aaff]/60 hover:text-[#e0aaff]'
              }`}
              title="Toggle CRT Screen Glow Flicker"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>FLICKER</span>
            </button>

            {/* Help / Controls Guide Modal Toggle */}
            <button
              onClick={() => setShowHelp(h => !h)}
              className="p-1.5 rounded-lg bg-[#1e0842] border border-[#9d4edd] text-[#e0aaff] hover:border-[#00f5d4] hover:text-[#00f5d4] transition"
              title="Game Instructions & Controls"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area: Center Game Window + Side Info */}
      <main className="relative z-10 max-w-7xl mx-auto w-full px-2 sm:px-4 py-3 sm:py-5 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Side Cabinet Flares (Desktop widescreen) */}
          <div className="hidden lg:flex lg:col-span-3 flex-col space-y-3">
            {/* High-Score Hall of Fame Card */}
            <div className="bg-[#170536]/85 border-2 border-[#9d4edd] rounded-xl p-3 shadow-neon-purple backdrop-blur-sm">
              <div className="flex items-center space-x-2 border-b border-[#7b2cbf]/50 pb-2 mb-2 text-[#00f5d4] font-arcade text-xs">
                <Trophy className="w-4 h-4 text-[#ff6d00]" />
                <span>TOP OPERATORS</span>
              </div>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between items-center text-[#ff6d00] font-bold">
                  <span>1. YOU (RECORD)</span>
                  <span className="font-arcade text-[11px]">{highScore}</span>
                </div>
                <div className="flex justify-between items-center text-[#ff2a85]">
                  <span>2. VAPOR_KING</span>
                  <span className="font-arcade text-[11px]">2,200</span>
                </div>
                <div className="flex justify-between items-center text-[#00f5d4]">
                  <span>3. MIAMI_VICE84</span>
                  <span className="font-arcade text-[11px]">1,850</span>
                </div>
                <div className="flex justify-between items-center text-[#e0aaff]">
                  <span>4. CYBER_PUNK</span>
                  <span className="font-arcade text-[11px]">1,400</span>
                </div>
              </div>
            </div>

            {/* Quick Controls Card */}
            <div className="bg-[#170536]/85 border-2 border-[#7b2cbf] rounded-xl p-3 shadow-md backdrop-blur-sm">
              <div className="flex items-center space-x-2 border-b border-[#7b2cbf]/50 pb-2 mb-2 text-[#ff2a85] font-arcade text-xs">
                <Gamepad2 className="w-4 h-4" />
                <span>CABINET CONTROLS</span>
              </div>
              <ul className="text-[11px] font-mono space-y-1.5 text-[#e0aaff]/90">
                <li className="flex justify-between">
                  <span>MOVE:</span>
                  <span className="text-[#00f5d4]">[←] [→] or [A] [D]</span>
                </li>
                <li className="flex justify-between">
                  <span>FIRE LASER:</span>
                  <span className="text-[#ff2a85]">[SPACE] or [W]</span>
                </li>
                <li className="flex justify-between">
                  <span>PAUSE / RESUME:</span>
                  <span className="text-[#ff6d00]">[P]</span>
                </li>
                <li className="flex justify-between">
                  <span>RESTART:</span>
                  <span className="text-[#00f5d4]">[R]</span>
                </li>
              </ul>
            </div>

            {/* Vaporwave Lore Badge */}
            <div className="bg-gradient-to-br from-[#240a54]/90 to-[#12022b]/90 border border-[#ff2a85]/50 rounded-xl p-3 text-center">
              <span className="text-[10px] font-arcade text-[#00f5d4] block mb-1">
                AESTHETICS // 美学
              </span>
              <p className="text-[10px] font-mono text-[#e0aaff]/70 leading-relaxed">
                Step into 1984 Neo-Tokyo. Blast classic invader formations while pulsing retro analog synthesizers drive the arcade beat.
              </p>
            </div>
          </div>

          {/* CENTER WINDOW: Space Invaders Arcade Game */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <SpaceInvadersGame 
              highscore={highScore}
              onHighScoreChange={(newScore) => setHighScore(newScore)}
            />
          </div>

          {/* Right Side Deck Info (Desktop widescreen) */}
          <div className="hidden lg:flex lg:col-span-3 flex-col space-y-3">
            {/* Audio Specs Card */}
            <div className="bg-[#170536]/85 border-2 border-[#ff2a85] rounded-xl p-3 shadow-neon-pink backdrop-blur-sm">
              <div className="flex items-center space-x-2 border-b border-[#7b2cbf]/50 pb-2 mb-2 text-[#ff6d00] font-arcade text-xs">
                <Music className="w-4 h-4" />
                <span>SOUNDTRACK SPECS</span>
              </div>
              <div className="text-[11px] font-mono space-y-2 text-[#e0aaff]/90">
                <div className="p-2 rounded bg-[#0c021e] border border-[#9d4edd]/40">
                  <span className="text-[#00f5d4] font-bold block">01. Neon Nights '84</span>
                  <span className="text-[10px] text-[#e0aaff]/70">114 BPM • Outrun Saw Arps • Gated 80s Snare</span>
                </div>
                <div className="p-2 rounded bg-[#0c021e] border border-[#9d4edd]/40">
                  <span className="text-[#ff2a85] font-bold block">02. Sunset Boulevard</span>
                  <span className="text-[10px] text-[#e0aaff]/70">92 BPM • Dreamwave FM Bells • Warm Sub-Bass</span>
                </div>
                <div className="p-2 rounded bg-[#0c021e] border border-[#9d4edd]/40">
                  <span className="text-[#ff6d00] font-bold block">03. Tokyo Hyperdrive</span>
                  <span className="text-[10px] text-[#e0aaff]/70">128 BPM • Darksynth 4-on-Floor • Brass Stabs</span>
                </div>
              </div>
            </div>

            {/* Target Breakdown Card */}
            <div className="bg-[#170536]/85 border-2 border-[#00f5d4] rounded-xl p-3 shadow-neon-cyan backdrop-blur-sm">
              <div className="flex items-center space-x-2 border-b border-[#7b2cbf]/50 pb-2 mb-2 text-[#00f5d4] font-arcade text-xs">
                <Flame className="w-4 h-4" />
                <span>BOUNTY TARGETS</span>
              </div>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between items-center text-[#ff6d00]">
                  <span>MYSTERY SAUCER</span>
                  <span className="font-arcade text-[10px]">? PTS</span>
                </div>
                <div className="flex justify-between items-center text-[#ff2a85]">
                  <span>NEON SQUID</span>
                  <span className="font-arcade text-[10px]">30 PTS</span>
                </div>
                <div className="flex justify-between items-center text-[#b5179e]">
                  <span>PURPLE CRAB</span>
                  <span className="font-arcade text-[10px]">20 PTS</span>
                </div>
                <div className="flex justify-between items-center text-[#00f5d4]">
                  <span>CYAN OCTOPUS</span>
                  <span className="font-arcade text-[10px]">10 PTS</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM: Synth-wave Music Player Deck */}
        <div className="w-full max-w-4xl mx-auto mt-4 sm:mt-5">
          <MusicPlayer />
        </div>
      </main>

      {/* Footer Bar */}
      <footer className="relative z-10 w-full bg-[#0c021e]/90 border-t border-[#7b2cbf]/50 py-2 px-4 text-center text-[10px] font-mono text-[#e0aaff]/70">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between space-y-1 sm:space-y-0">
          <span>VAPOR INVADERS © 1984-2026 // RETRO CYBER ARCADE</span>
          <span className="text-[#00f5d4]">
            SYNTHWAVE WEB AUDIO SYNTHESIZER • REACT & TAILWIND CSS
          </span>
        </div>
      </footer>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#170536] border-2 border-[#ff2a85] rounded-2xl p-5 max-w-md w-full shadow-neon-pink relative">
            <div className="flex items-center justify-between border-b border-[#7b2cbf] pb-3 mb-4">
              <h3 className="font-arcade text-sm text-[#00f5d4] flex items-center space-x-2">
                <Gamepad2 className="w-4 h-4 text-[#ff2a85]" />
                <span>OPERATOR MANUAL</span>
              </h3>
              <button
                onClick={() => setShowHelp(false)}
                className="text-[#ff2a85] hover:text-white font-arcade text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs font-mono text-[#e0aaff]">
              <div className="p-2.5 rounded bg-[#0c021e] border border-[#7b2cbf]/50">
                <span className="text-[#ff2a85] font-arcade text-[11px] block mb-1">OBJECTIVE:</span>
                <p className="text-[11px] leading-relaxed">
                  Defend Neo-Tokyo from waves of descending alien invaders! Destroy all invaders before they reach your baseline. Protect your bunkers and take down the high-speed mystery UFO for bonus score multiplier!
                </p>
              </div>

              <div className="p-2.5 rounded bg-[#0c021e] border border-[#7b2cbf]/50">
                <span className="text-[#00f5d4] font-arcade text-[11px] block mb-1">KEYBOARD SHORTCUTS:</span>
                <ul className="space-y-1 text-[11px]">
                  <li>• <strong className="text-white">Move Left / Right:</strong> [Left / Right Arrow] or [A / D]</li>
                  <li>• <strong className="text-white">Fire Laser:</strong> [Spacebar] or [W]</li>
                  <li>• <strong className="text-white">Pause / Resume:</strong> [P]</li>
                  <li>• <strong className="text-white">Restart Game:</strong> [R]</li>
                </ul>
              </div>

              <div className="p-2.5 rounded bg-[#0c021e] border border-[#7b2cbf]/50">
                <span className="text-[#ff6d00] font-arcade text-[11px] block mb-1">MUSIC DECK:</span>
                <p className="text-[11px] leading-relaxed">
                  Use the bottom deck to play, pause, or skip between the 3 built-in synth-wave master tracks. The real-time visualizer synchronizes directly with the analog beats!
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowHelp(false)}
              className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-[#ff2a85] to-[#7b2cbf] text-white font-arcade text-xs border border-[#00f5d4] hover:brightness-110 active:scale-95 transition"
            >
              GOT IT // BACK TO ARCADE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
