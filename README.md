# VAPOR INVADERS // 1984 👾📼

A retro 80s Vaporwave Space Invaders arcade game and Synthwave Music Player web application built with **React**, **Tailwind CSS**, and the **Web Audio API**.

---

## 🌴 Key Features

### 🕹️ Space Invaders Arcade Game (Center Window)
- **Authentic Arcade Mechanics**:
  - 5-row invader armada (Squids, Crabs, Octopuses) with 2-frame retro marching animations.
  - Armada speeds up as invaders are destroyed.
  - Destructible defensive bunkers that degrade realistically with projectile craters.
  - Mystery Flying Saucer (UFO) with siren warble and random bonus points (100–300 PTS).
  - Particle explosion system with screen shake and floating score popups.
  - Wave progression with stage-clear fanfare and increasing challenge.
- **High-Score Counter**:
  - Persistent high-score saved to `localStorage`.
  - Top cabinet marquee displaying 1UP Score, High Score, Stage, and Remaining Lives.
  - Confetti burst celebration on record breaks.
- **Dual Controls**:
  - Keyboard: `[Left / Right Arrows]` or `[A / D]` to move, `[Spacebar]` or `[W]` to fire, `[P]` to pause, `[R]` to restart.
  - On-screen virtual arcade controller (D-pad & glowing FIRE button) for mouse and mobile touch support.

### 🎧 Synth-wave Music Deck & Visualizer
- **Web Audio Procedural Synthesizer**:
  - Real polyphonic synthwave music synthesized directly in browser (no dead external links or copyright issues).
  - Lookahead scheduler for precise timing.
- **3 Built-in Synth-Wave Master Tracks**:
  1. **Neon Nights '84** (114 BPM) – Outrun Saw Arpeggios & Gated 80s Snare.
  2. **Sunset Boulevard** (92 BPM) – Dreamwave FM Bells & Warm Sub-Bass.
  3. **Tokyo Hyperdrive** (128 BPM) – Darksynth 4-on-the-Floor & Brass Stabs.
- **Player Controls**:
  - Play / Pause (with animated rotating cassette reels).
  - Next / Previous track skip.
  - Interactive timeline scrubber with timestamp.
  - Volume slider with mute button.
  - Expandable tracklist drawer.
- **Real-time Audio Visualizer**:
  - Neon oscilloscope and frequency equalizer bars synchronized to the audio.
  - Multiple visual modes (Bars & Mirror Spectrum).

### 🌆 80s Vaporwave Aesthetic
- Purples, pinks, magentas, and electric cyan neon color palette.
- Dynamic 3D wireframe perspective ground grid scrolling towards the horizon.
- Retrowave glowing sunset sun with horizontal cutout stripes.
- Mountain silhouettes and starfield.
- Authentic CRT scanlines overlay with toggles (Scanlines ON/OFF, Screen Vignette, Flicker).

---

## 🚀 Running the App

Inside `C:\Users\havoc\.gemini\antigravity\scratch\vaporwave-invaders`:

```bash
# Run Development Server
npm run dev

# Or preview the production build
npm run preview
```

Open your browser to `http://localhost:3000` (or the port displayed in terminal) to play!
