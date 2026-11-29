import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Shield, Trophy, Flame } from 'lucide-react';
import { GameEngine } from '../game/GameEngine';
import { synthEngine } from '../audio/synthEngine';

export const SpaceInvadersGame = ({ highscore, onHighScoreChange }) => {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);

  const [score, setScore] = useState(0);
  const [currentHighScore, setCurrentHighScore] = useState(highscore || 2500);
  const [lives, setLives] = useState(3);
  const [wave, setWave] = useState(1);
  const [gameState, setGameState] = useState('START'); // START, PLAYING, PAUSED, WAVECLEAR, GAMEOVER
  const [sfxMuted, setSfxMuted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Create engine instance
    const engine = new GameEngine(canvas, {
      onScoreUpdate: (s) => setScore(s),
      onLivesUpdate: (l) => setLives(l),
      onWaveUpdate: (w) => setWave(w),
      onHighScoreUpdate: (hs) => {
        setCurrentHighScore(hs);
        if (onHighScoreChange) onHighScoreChange(hs);
      },
      onStateChange: (st) => setGameState(st),
    });

    engineRef.current = engine;
    engine.run();

    // Keyboard handlers
    const handleKeyDown = (e) => {
      // Prevent page scrolling on Space and Arrow keys when interacting with game
      if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'KeyW', 'KeyA', 'KeyD', 'KeyP', 'KeyR'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        engine.setKey('left', true);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        engine.setKey('right', true);
      } else if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        if (engine.state === 'START' || engine.state === 'GAMEOVER') {
          engine.start();
          // Autoplay music if not already playing
          if (!synthEngine.isPlaying) {
            synthEngine.play();
          }
        } else {
          engine.setKey('shoot', true);
        }
      } else if (e.code === 'KeyP') {
        engine.togglePause();
      } else if (e.code === 'KeyR') {
        engine.restart();
      }
    };

    const handleKeyUp = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        engine.setKey('left', false);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        engine.setKey('right', false);
      } else if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        engine.setKey('shoot', false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      engine.stop();
    };
  }, []);

  const handleStartGame = () => {
    if (engineRef.current) {
      engineRef.current.start();
      if (!synthEngine.isPlaying) {
        synthEngine.play();
      }
    }
  };

  const handleTogglePause = () => {
    if (engineRef.current) {
      engineRef.current.togglePause();
    }
  };

  const handleRestart = () => {
    if (engineRef.current) {
      engineRef.current.restart();
      if (!synthEngine.isPlaying) {
        synthEngine.play();
      }
    }
  };

  const handleToggleSfx = () => {
    const muted = synthEngine.toggleSfxMute();
    setSfxMuted(muted);
  };

  // Virtual arcade button handlers
  const handleVirtualLeft = (pressed) => {
    if (engineRef.current) engineRef.current.setKey('left', pressed);
  };

  const handleVirtualRight = (pressed) => {
    if (engineRef.current) engineRef.current.setKey('right', pressed);
  };

  const handleVirtualShoot = (pressed) => {
    if (engineRef.current) {
      if (pressed && (engineRef.current.state === 'START' || engineRef.current.state === 'GAMEOVER')) {
        engineRef.current.start();
        if (!synthEngine.isPlaying) synthEngine.play();
      } else {
        engineRef.current.setKey('shoot', pressed);
      }
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto">
      {/* Top Arcade Marquee & Score Bar */}
      <div className="w-full bg-gradient-to-r from-[#240a54] via-[#3b0764] to-[#240a54] border-2 border-[#ff2a85] rounded-t-2xl p-2.5 sm:p-3 shadow-neon-pink flex items-center justify-between">
        {/* Current Score */}
        <div className="flex flex-col">
          <span className="text-[10px] font-arcade text-[#00f5d4]">1UP SCORE</span>
          <span className="text-base sm:text-xl font-arcade text-[#f8e8ff] text-glow-cyan tracking-wider">
            {score.toString().padStart(5, '0')}
          </span>
        </div>

        {/* High Score Center Banner */}
        <div className="flex flex-col items-center">
          <div className="flex items-center space-x-1.5 text-[11px] font-arcade text-[#ff2a85]">
            <Trophy className="w-3.5 h-3.5 text-[#ff6d00] animate-bounce" />
            <span className="text-glow-pink">HI-SCORE</span>
          </div>
          <span className="text-lg sm:text-2xl font-arcade text-[#ff6d00] text-glow-sun tracking-widest font-black">
            {currentHighScore.toString().padStart(5, '0')}
          </span>
        </div>

        {/* Wave & Lives Indicators */}
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-arcade text-[#e0aaff]">STAGE</span>
          <div className="flex items-center space-x-2">
            <span className="text-sm sm:text-lg font-arcade text-[#00f5d4]">
              W-0{wave}
            </span>
            <div className="flex space-x-1">
              {[...Array(lives)].map((_, i) => (
                <div key={i} className="w-2.5 h-4 bg-[#ff2a85] rounded-sm shadow-neon-pink" title="Life" />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Canvas Frame / Arcade Bezel */}
      <div className="w-full bg-[#170536] border-x-2 border-b-2 border-[#ff2a85] p-2 sm:p-3 relative shadow-2xl">
        {/* Subtle bezel texture */}
        <div className="relative rounded-lg overflow-hidden border-2 border-[#7b2cbf] crt-screen-effect bg-black">
          {/* HTML5 Canvas */}
          <canvas
            ref={canvasRef}
            className="w-full h-auto aspect-[640/720] block mx-auto object-contain cursor-crosshair"
          />

          {/* Start Screen Overlay Button for quick tap */}
          {gameState === 'START' && (
            <div className="absolute inset-0 flex flex-col items-center justify-end pb-24 pointer-events-auto">
              <button
                onClick={handleStartGame}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#ff2a85] to-[#7b2cbf] text-white font-arcade text-xs sm:text-sm border-2 border-[#00f5d4] shadow-neon-pink hover:scale-105 active:scale-95 transition tracking-widest animate-pulse"
              >
                ▶ INSERT COIN / START GAME
              </button>
            </div>
          )}

          {/* Game Over Screen Overlay Button */}
          {gameState === 'GAMEOVER' && (
            <div className="absolute inset-0 flex flex-col items-center justify-end pb-20 pointer-events-auto">
              <button
                onClick={handleRestart}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#ff007f] via-[#ff6d00] to-[#ff007f] text-white font-arcade text-xs sm:text-sm border-2 border-white shadow-neon-pink hover:scale-105 active:scale-95 transition tracking-widest animate-bounce"
              >
                ★ RETRY / INSERT COIN ★
              </button>
            </div>
          )}
        </div>

        {/* Under-screen Quick Action Bar */}
        <div className="flex items-center justify-between mt-2 px-1 text-xs font-mono text-[#e0aaff]">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleTogglePause}
              disabled={gameState === 'START' || gameState === 'GAMEOVER'}
              className="px-2.5 py-1 rounded bg-[#1e0842] border border-[#9d4edd] hover:border-[#00f5d4] text-[#00f5d4] disabled:opacity-40 transition flex items-center space-x-1"
            >
              {gameState === 'PAUSED' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span className="font-arcade text-[9px]">{gameState === 'PAUSED' ? 'RESUME' : 'PAUSE'}</span>
            </button>

            <button
              onClick={handleRestart}
              className="px-2.5 py-1 rounded bg-[#1e0842] border border-[#9d4edd] hover:border-[#ff2a85] text-[#ff2a85] transition flex items-center space-x-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="font-arcade text-[9px]">RESET</span>
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleToggleSfx}
              className={`px-2 py-1 rounded border transition text-[10px] flex items-center space-x-1 ${
                sfxMuted 
                  ? 'bg-red-950/60 border-red-500 text-red-400' 
                  : 'bg-[#1e0842] border-[#00f5d4] text-[#00f5d4]'
              }`}
              title="Toggle Game Sound Effects"
            >
              {sfxMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span className="font-mono">SFX: {sfxMuted ? 'OFF' : 'ON'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* On-Screen Virtual Arcade Controller (Desktop & Mobile Friendly) */}
      <div className="w-full bg-gradient-to-b from-[#1b063d] to-[#0d0122] border-x-2 border-b-2 border-[#7b2cbf] rounded-b-2xl p-3 sm:p-4 shadow-xl flex items-center justify-between">
        {/* Left & Right D-Pad */}
        <div className="flex items-center space-x-2">
          <button
            onMouseDown={() => handleVirtualLeft(true)}
            onMouseUp={() => handleVirtualLeft(false)}
            onMouseLeave={() => handleVirtualLeft(false)}
            onTouchStart={(e) => { e.preventDefault(); handleVirtualLeft(true); }}
            onTouchEnd={(e) => { e.preventDefault(); handleVirtualLeft(false); }}
            className="w-14 h-12 sm:w-16 sm:h-14 rounded-xl bg-[#240a54] border-2 border-[#00f5d4] active:bg-[#00f5d4] active:text-black text-[#00f5d4] font-arcade text-lg sm:text-xl flex items-center justify-center shadow-lg transition active:scale-90"
            title="Move Left"
          >
            ◀
          </button>

          <button
            onMouseDown={() => handleVirtualRight(true)}
            onMouseUp={() => handleVirtualRight(false)}
            onMouseLeave={() => handleVirtualRight(false)}
            onTouchStart={(e) => { e.preventDefault(); handleVirtualRight(true); }}
            onTouchEnd={(e) => { e.preventDefault(); handleVirtualRight(false); }}
            className="w-14 h-12 sm:w-16 sm:h-14 rounded-xl bg-[#240a54] border-2 border-[#00f5d4] active:bg-[#00f5d4] active:text-black text-[#00f5d4] font-arcade text-lg sm:text-xl flex items-center justify-center shadow-lg transition active:scale-90"
            title="Move Right"
          >
            ▶
          </button>
        </div>

        {/* Center Coin Slot / Controls hint */}
        <div className="hidden sm:flex flex-col items-center">
          <div className="w-12 h-2.5 bg-black border border-[#ff6d00] rounded-sm mb-1" />
          <span className="text-[9px] font-arcade text-[#ff6d00] tracking-widest">
            25¢ COIN
          </span>
          <span className="text-[8px] font-mono text-[#e0aaff]/60">
            [A] [D] / [SPACE]
          </span>
        </div>

        {/* Big Neon FIRE Button */}
        <div>
          <button
            onMouseDown={() => handleVirtualShoot(true)}
            onMouseUp={() => handleVirtualShoot(false)}
            onMouseLeave={() => handleVirtualShoot(false)}
            onTouchStart={(e) => { e.preventDefault(); handleVirtualShoot(true); }}
            onTouchEnd={(e) => { e.preventDefault(); handleVirtualShoot(false); }}
            className="px-6 sm:px-8 h-12 sm:h-14 rounded-xl bg-gradient-to-r from-[#ff007f] to-[#ff2a85] border-2 border-white active:bg-white text-white active:text-black font-arcade text-xs sm:text-sm tracking-widest flex items-center space-x-1.5 shadow-neon-pink transition active:scale-90"
          >
            <Flame className="w-4 h-4 fill-current animate-pulse text-yellow-300" />
            <span>FIRE</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SpaceInvadersGame;
