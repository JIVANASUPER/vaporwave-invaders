// Vaporwave Web Audio Synthesizer & Music Engine

class SynthEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.analyser = null;

    this.isPlaying = false;
    this.currentTrackIndex = 0;
    this.currentBeat = 0;
    this.timerId = null;
    this.nextNoteTime = 0.0;
    this.scheduleAheadTime = 0.1; // seconds
    this.lookahead = 25.0; // ms

    // Custom uploaded audio element if user provides audio
    this.customAudioEl = null;
    this.customAudioSource = null;
    this.isCustomAudioPlaying = false;

    // Track metadata
    this.tracks = [
      {
        id: 'track-1',
        title: "Neon Nights '84",
        artist: "CYBER DRIVE // レトロ波",
        genre: "Outrun / Synthwave",
        bpm: 114,
        scale: 'Am',
        durationSec: 184, // simulated display duration
      },
      {
        id: 'track-2',
        title: "Sunset Boulevard",
        artist: "PALM COAST // 夢の波",
        genre: "Dreamwave / Chill",
        bpm: 92,
        scale: 'Dm',
        durationSec: 215,
      },
      {
        id: 'track-3',
        title: "Tokyo Hyperdrive",
        artist: "ARCADE 1984 // 超駆動",
        genre: "Darksynth / Arcade",
        bpm: 128,
        scale: 'Em',
        durationSec: 168,
      }
    ];

    this.musicVolume = 0.75;
    this.sfxVolume = 0.7;
    this.isSfxMuted = false;
    this.isMusicMuted = false;

    this.onTrackChange = null;
    this.onStateChange = null;
    this.onTimeUpdate = null;

    this.elapsedSeconds = 0;
    this.elapsedTimer = null;
  }

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    this.ctx = new AudioContextClass();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 128;
    this.analyser.smoothingTimeConstant = 0.8;

    this.musicGain.connect(this.analyser);
    this.analyser.connect(this.masterGain);
    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
  }

  ensureContext() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // --- Frequency Helper ---
  midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // --- Sound Effects Synthesis ---
  playSfx(type) {
    if (this.isSfxMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;

    try {
      if (type === 'shoot') {
        // Player laser shoot: fast downward chirp
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, t);
        osc.frequency.exponentialRampToValueAtTime(110, t + 0.12);

        gain.gain.setValueAtTime(0.35, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(t);
        osc.stop(t + 0.12);
      } else if (type === 'invaderKill') {
        // Alien death: crunchy noise explosion + pitch dive
        const bufferSize = this.ctx.sampleRate * 0.15;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, t);
        filter.frequency.exponentialRampToValueAtTime(120, t + 0.15);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.5, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        noise.start(t);
      } else if (type === 'playerHit') {
        // Player death: massive bass rumble + noise
        const bufferSize = this.ctx.sampleRate * 0.55;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.5));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, t);
        filter.frequency.exponentialRampToValueAtTime(50, t + 0.55);

        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, t);
        osc.frequency.exponentialRampToValueAtTime(30, t + 0.55);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.8, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

        noise.connect(filter);
        filter.connect(gain);
        osc.connect(gain);
        gain.connect(this.sfxGain);

        noise.start(t);
        osc.start(t);
        osc.stop(t + 0.55);
      } else if (type === 'ufo') {
        // UFO siren warble
        const osc = this.ctx.createOscillator();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(450, t);

        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(8, t);
        lfoGain.gain.setValueAtTime(140, t);

        lfo.connect(osc.frequency);

        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.35);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        lfo.start(t);
        osc.start(t);
        lfo.stop(t + 0.35);
        osc.stop(t + 0.35);
      } else if (type === 'ufoHit') {
        // High score chime
        const notes = [587.33, 739.99, 880.0, 1174.66]; // D5, F#5, A5, D6
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, t + idx * 0.06);

          gain.gain.setValueAtTime(0, t + idx * 0.06);
          gain.gain.linearRampToValueAtTime(0.3, t + idx * 0.06 + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.06 + 0.18);

          osc.connect(gain);
          gain.connect(this.sfxGain);

          osc.start(t + idx * 0.06);
          osc.stop(t + idx * 0.06 + 0.18);
        });
      } else if (type === 'levelClear') {
        // Arpeggiated victory fanfare
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t + idx * 0.08);

          gain.gain.setValueAtTime(0.35, t + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.08 + 0.3);

          osc.connect(gain);
          gain.connect(this.sfxGain);

          osc.start(t + idx * 0.08);
          osc.stop(t + idx * 0.08 + 0.3);
        });
      } else if (type === 'gameOver') {
        // Sad retro descending notes
        const notes = [440, 415.3, 392, 349.23, 293.66];
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t + idx * 0.18);

          gain.gain.setValueAtTime(0.4, t + idx * 0.18);
          gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.18 + 0.28);

          osc.connect(gain);
          gain.connect(this.sfxGain);

          osc.start(t + idx * 0.18);
          osc.stop(t + idx * 0.18 + 0.28);
        });
      }
    } catch (e) {
      console.warn("SFX error:", e);
    }
  }

  // --- Music Synthesizer & Sequencer ---
  playDrumKick(time) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.12);

    gain.gain.setValueAtTime(0.9, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + 0.2);
  }

  playDrumSnare(time) {
    // 80s Gated Snare: Tone + Noise
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, time);
    osc.frequency.exponentialRampToValueAtTime(80, time + 0.08);

    oscGain.gain.setValueAtTime(0.4, time);
    oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);

    osc.connect(oscGain);
    oscGain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.1);

    // Snare noise snap
    const bufferSize = this.ctx.sampleRate * 0.18;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, time);
    filter.Q.setValueAtTime(1.5, time);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.65, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.musicGain);

    noise.start(time);
  }

  playDrumHihat(time, open = false) {
    const dur = open ? 0.22 : 0.06;
    const bufferSize = this.ctx.sampleRate * dur;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7500, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(open ? 0.25 : 0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    noise.start(time);
  }

  playSynthBass(freq, time, dur = 0.18) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, time);
    filter.frequency.exponentialRampToValueAtTime(160, time + dur);
    filter.Q.setValueAtTime(4.0, time);

    gain.gain.setValueAtTime(0.45, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + dur);
  }

  playSynthChord(freqs, time, dur = 0.4) {
    freqs.forEach(freq => {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, time);
      osc2.frequency.setValueAtTime(freq * 1.004, time); // Subtle detune for lush synthwave chorus

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, time);
      filter.Q.setValueAtTime(1.2, time);

      gain.gain.setValueAtTime(0.01, time);
      gain.gain.linearRampToValueAtTime(0.12, time + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + dur);
      osc2.stop(time + dur);
    });
  }

  playSynthLead(freq, time, dur = 0.16) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.01, time);
    gain.gain.linearRampToValueAtTime(0.18, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + dur);
  }

  // --- Track Scheduling Logic ---
  scheduleStep(stepIndex, time) {
    const track = this.tracks[this.currentTrackIndex];
    const stepInBar = stepIndex % 16;
    const barIndex = Math.floor(stepIndex / 16) % 4;

    if (this.currentTrackIndex === 0) {
      // --- TRACK 1: "Neon Nights '84" (Outrun / Synthwave - Am, F, C, G) ---
      // Drums: Kick on 0, 8 (or 0, 6, 8, 14); Snare on 4, 12; Hi-hat on every even step
      if (stepInBar === 0 || stepInBar === 8 || stepInBar === 14) {
        this.playDrumKick(time);
      }
      if (stepInBar === 4 || stepInBar === 12) {
        this.playDrumSnare(time);
      }
      if (stepInBar % 2 === 0) {
        this.playDrumHihat(time, stepInBar === 10);
      }

      // Bass progressions: A1, F1, C2, G1
      const bassRoots = [33, 29, 36, 31]; // MIDI for A1, F1, C2, G1
      const rootMidi = bassRoots[barIndex];
      // Galloping 16th note bass
      const bassFreq = this.midiToFreq(rootMidi);
      const bassOctaveFreq = this.midiToFreq(rootMidi + 12);
      const freq = (stepInBar % 4 === 2) ? bassOctaveFreq : bassFreq;
      this.playSynthBass(freq, time, 0.12);

      // Pad Chords on beat 0 and beat 8
      if (stepInBar === 0) {
        const chordMidies = [
          [57, 60, 64], // Am (A3, C4, E4)
          [53, 57, 60], // F (F3, A3, C4)
          [48, 52, 55], // C (C3, E3, G3)
          [55, 59, 62], // G (G3, B3, D4)
        ][barIndex];
        const freqs = chordMidies.map(m => this.midiToFreq(m));
        this.playSynthChord(freqs, time, 1.2);
      }

      // Arp Lead (16th notes with rhythmic variations)
      const arpPatterns = [
        [69, 72, 76, 79, 76, 72, 69, 72], // A4, C5, E5, G5...
        [65, 69, 72, 77, 72, 69, 65, 69], // F4, A4, C5, F5...
        [60, 64, 67, 72, 67, 64, 60, 64], // C4, E4, G4, C5...
        [67, 71, 74, 79, 74, 71, 67, 71], // G4, B4, D5, G5...
      ][barIndex];
      const leadMidi = arpPatterns[stepInBar % arpPatterns.length];
      if (stepInBar % 2 === 0 || stepInBar % 4 === 3) {
        this.playSynthLead(this.midiToFreq(leadMidi), time, 0.10);
      }

    } else if (this.currentTrackIndex === 1) {
      // --- TRACK 2: "Sunset Boulevard" (Dreamwave - Dm, Bb, F, C) ---
      // Half-time relaxed beat: Kick on 0; Snare on 8; Hihat smooth
      if (stepInBar === 0 || stepInBar === 10) {
        this.playDrumKick(time);
      }
      if (stepInBar === 8) {
        this.playDrumSnare(time);
      }
      if (stepInBar % 4 === 0 || stepInBar % 4 === 2) {
        this.playDrumHihat(time, stepInBar === 6);
      }

      const chordMidies = [
        [50, 57, 60, 65], // Dm7 (D3, A3, C4, F4)
        [46, 53, 58, 62], // Bbmaj7 (Bb2, F3, Bb3, D4)
        [41, 48, 53, 57], // Fmaj7 (F2, C3, F3, A3)
        [48, 55, 60, 64], // C (C3, G3, C4, E4)
      ][barIndex];

      // Smooth long chords
      if (stepInBar === 0 || stepInBar === 8) {
        const freqs = chordMidies.map(m => this.midiToFreq(m));
        this.playSynthChord(freqs, time, 1.4);
      }

      // Warm mellow bass
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 12) {
        const rootMidi = chordMidies[0] - 12; // deep sub
        this.playSynthBass(this.midiToFreq(rootMidi), time, 0.35);
      }

      // Shimmering bell lead on melodic moments
      const bellPicks = [0, 4, 7, 11, 14];
      if (bellPicks.includes(stepInBar)) {
        const bellNotes = [72, 74, 77, 81, 79];
        const note = bellNotes[(barIndex + stepInBar) % bellNotes.length];
        this.playSynthLead(this.midiToFreq(note), time, 0.22);
      }

    } else {
      // --- TRACK 3: "Tokyo Hyperdrive" (Darksynth / Arcade - Em, C, D, Bm) ---
      // 4-on-the-floor beat: Kick on 0, 4, 8, 12; Snare on 4, 12; Open hi-hat on offbeats 2, 6, 10, 14
      if (stepInBar % 4 === 0) {
        this.playDrumKick(time);
      }
      if (stepInBar === 4 || stepInBar === 12) {
        this.playDrumSnare(time);
      }
      if (stepInBar % 4 === 2) {
        this.playDrumHihat(time, true);
      } else {
        this.playDrumHihat(time, false);
      }

      const rootMidies = [40, 36, 38, 35]; // E2, C2, D2, B1
      const root = rootMidies[barIndex];
      // Fast rolling bass
      const oct = (stepInBar % 2 === 1) ? 12 : 0;
      this.playSynthBass(this.midiToFreq(root + oct), time, 0.08);

      // Heavy stab chords on 0, 3, 6, 10
      if ([0, 3, 6, 10].includes(stepInBar)) {
        const triad = [root + 24, root + 28, root + 31];
        const freqs = triad.map(m => this.midiToFreq(m));
        this.playSynthChord(freqs, time, 0.25);
      }

      // High-speed cyber arpeggio
      const cyberScale = [64, 67, 71, 74, 76, 79]; // E minor pentatonic
      const arpNote = cyberScale[(stepInBar * 2 + barIndex) % cyberScale.length];
      this.playSynthLead(this.midiToFreq(arpNote), time, 0.09);
    }
  }

  scheduler() {
    if (!this.isPlaying) return;

    const currentTrack = this.tracks[this.currentTrackIndex];
    const secondsPerBeat = 60.0 / currentTrack.bpm;
    const secondsPerStep = secondsPerBeat / 4; // 16th note steps

    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleStep(this.currentBeat, this.nextNoteTime);
      this.nextNoteTime += secondsPerStep;
      this.currentBeat++;
    }

    this.timerId = window.setTimeout(() => this.scheduler(), this.lookahead);
  }

  play() {
    this.ensureContext();
    if (!this.ctx) return;

    if (this.isCustomAudioPlaying && this.customAudioEl) {
      this.customAudioEl.play();
      this.isPlaying = true;
      if (this.onStateChange) this.onStateChange(true);
      return;
    }

    if (this.isPlaying) return;

    this.isPlaying = true;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.scheduler();

    // Elapsed time ticker
    if (this.elapsedTimer) clearInterval(this.elapsedTimer);
    this.elapsedTimer = setInterval(() => {
      if (this.isPlaying) {
        this.elapsedSeconds++;
        const currentTrack = this.tracks[this.currentTrackIndex];
        if (this.elapsedSeconds >= currentTrack.durationSec) {
          this.nextTrack();
        } else if (this.onTimeUpdate) {
          this.onTimeUpdate(this.elapsedSeconds, currentTrack.durationSec);
        }
      }
    }, 1000);

    if (this.onStateChange) this.onStateChange(true);
  }

  pause() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.elapsedTimer) {
      clearInterval(this.elapsedTimer);
      this.elapsedTimer = null;
    }
    if (this.customAudioEl) {
      this.customAudioEl.pause();
    }
    if (this.onStateChange) this.onStateChange(false);
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  nextTrack() {
    const wasPlaying = this.isPlaying;
    if (wasPlaying) this.pause();

    this.currentTrackIndex = (this.currentTrackIndex + 1) % this.tracks.length;
    this.currentBeat = 0;
    this.elapsedSeconds = 0;

    if (this.onTrackChange) this.onTrackChange(this.tracks[this.currentTrackIndex]);
    if (this.onTimeUpdate) this.onTimeUpdate(0, this.tracks[this.currentTrackIndex].durationSec);

    if (wasPlaying) {
      setTimeout(() => this.play(), 50);
    }
  }

  prevTrack() {
    const wasPlaying = this.isPlaying;
    if (wasPlaying) this.pause();

    this.currentTrackIndex = (this.currentTrackIndex - 1 + this.tracks.length) % this.tracks.length;
    this.currentBeat = 0;
    this.elapsedSeconds = 0;

    if (this.onTrackChange) this.onTrackChange(this.tracks[this.currentTrackIndex]);
    if (this.onTimeUpdate) this.onTimeUpdate(0, this.tracks[this.currentTrackIndex].durationSec);

    if (wasPlaying) {
      setTimeout(() => this.play(), 50);
    }
  }

  selectTrack(index) {
    if (index >= 0 && index < this.tracks.length) {
      const wasPlaying = this.isPlaying;
      if (wasPlaying) this.pause();

      this.currentTrackIndex = index;
      this.currentBeat = 0;
      this.elapsedSeconds = 0;

      if (this.onTrackChange) this.onTrackChange(this.tracks[this.currentTrackIndex]);
      if (this.onTimeUpdate) this.onTimeUpdate(0, this.tracks[this.currentTrackIndex].durationSec);

      if (wasPlaying) {
        setTimeout(() => this.play(), 50);
      }
    }
  }

  seekTo(ratio) {
    const currentTrack = this.tracks[this.currentTrackIndex];
    this.elapsedSeconds = Math.floor(currentTrack.durationSec * ratio);
    this.currentBeat = Math.floor(this.elapsedSeconds * (currentTrack.bpm / 60) * 4);
    if (this.onTimeUpdate) {
      this.onTimeUpdate(this.elapsedSeconds, currentTrack.durationSec);
    }
  }

  setMusicVolume(vol) {
    this.musicVolume = vol;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(this.isMusicMuted ? 0 : vol, this.ctx.currentTime);
    }
  }

  setSfxVolume(vol) {
    this.sfxVolume = vol;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setValueAtTime(this.isSfxMuted ? 0 : vol, this.ctx.currentTime);
    }
  }

  toggleMusicMute() {
    this.isMusicMuted = !this.isMusicMuted;
    this.setMusicVolume(this.musicVolume);
    return this.isMusicMuted;
  }

  toggleSfxMute() {
    this.isSfxMuted = !this.isSfxMuted;
    this.setSfxVolume(this.sfxVolume);
    return this.isSfxMuted;
  }

  getCurrentTrack() {
    return this.tracks[this.currentTrackIndex];
  }

  getFrequencyData(array) {
    if (this.analyser) {
      this.analyser.getByteFrequencyData(array);
    } else {
      array.fill(0);
    }
  }
}

export const synthEngine = new SynthEngine();
export default synthEngine;
