/**
 * Web Audio API Sound Synthesizer and Speech Synthesis for Kids Edugame
 */

let audioCtx: AudioContext | null = null;
let musicInterval: any = null;
let isMusicMuted = false;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    // Standard and fallback cross-browser
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play procedural sound effects using Web Audio API (perfect and 100% reliable)
 */
export function playSynthSound(type: 'correct' | 'wrong' | 'click' | 'victory' | 'balloon_pop' | 'spin') {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    switch (type) {
      case 'click': {
        // Very short organic block click
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.08);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }

      case 'spin': {
        // A light short tick when wheel passes segments
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.04);

        osc.start(now);
        osc.stop(now + 0.04);
        break;
      }

      case 'correct': {
        // Double sweet ascending chime
        // First note (C5/523Hz)
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, now);
        gain1.gain.setValueAtTime(0, now);
        gain1.gain.linearRampToValueAtTime(0.3, now + 0.05);
        gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        
        osc1.start(now);
        osc1.stop(now + 0.3);

        // Second note (G5/784Hz) slightly delayed
        setTimeout(() => {
          try {
            const ctx2 = getAudioContext();
            const now2 = ctx2.currentTime;
            const osc2 = ctx2.createOscillator();
            const gain2 = ctx2.createGain();
            osc2.connect(gain2);
            gain2.connect(ctx2.destination);
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(783.99, now2);
            gain2.gain.setValueAtTime(0, now2);
            gain2.gain.linearRampToValueAtTime(0.3, now2 + 0.05);
            gain2.gain.exponentialRampToValueAtTime(0.01, now2 + 0.3);
            
            osc2.start(now2);
            osc2.stop(now2 + 0.35);
          } catch (e) {}
        }, 80);
        break;
      }

      case 'wrong': {
        // Cute kid-style "boing" descending sound
        const osc = ctx.createOscillator();
        const modulation = ctx.createOscillator();
        const modGain = ctx.createGain();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        // Frequency modulation for cartoon rubberiness
        modulation.connect(modGain);
        modGain.connect(osc.frequency);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.4);

        modulation.type = 'sine';
        modulation.frequency.setValueAtTime(35, now);
        modGain.gain.setValueAtTime(40, now);

        gain.gain.setValueAtTime(0.35, now);
        gain.gain.linearRampToValueAtTime(0.35, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

        modulation.start(now);
        osc.start(now);

        modulation.stop(now + 0.4);
        osc.stop(now + 0.4);
        break;
      }

      case 'balloon_pop': {
        // High frequency soft snap pop for balloons
        const bufferSize = ctx.sampleRate * 0.06;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2000, now);
        filter.Q.setValueAtTime(1.5, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        noise.start(now);
        noise.stop(now + 0.06);
        break;
      }

      case 'victory': {
        // Five-note triumphant brassy fanfare chime
        // Chords: C4 -> E4 -> G4 -> C5
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25];
        const deltas = [0, 0.08, 0.16, 0.24, 0.35];

        notes.forEach((freq, idx) => {
          setTimeout(() => {
            try {
              const c = getAudioContext();
              const n = c.currentTime;
              const osc = c.createOscillator();
              const gain = c.createGain();
              osc.connect(gain);
              gain.connect(c.destination);

              // triangle for pleasant warmth
              osc.type = idx === notes.length - 1 ? 'sine' : 'triangle';
              osc.frequency.setValueAtTime(freq, n);
              gain.gain.setValueAtTime(0, n);
              gain.gain.linearRampToValueAtTime(0.25, n + 0.05);
              gain.gain.exponentialRampToValueAtTime(0.01, n + 0.5);

              osc.start(n);
              osc.stop(n + 0.55);
            } catch (e) {}
          }, deltas[idx] * 1000);
        });
        break;
      }
    }
  } catch (err) {
    console.error('Audio synthesis failed:', err);
  }
}

/**
 * Text-to-Speech (TTS) engine with Southern-Vietnamese Female candidate prioritization.
 */
export function speakVietnamese(text: string, onStart?: () => void, onEnd?: () => void) {
  if (!('speechSynthesis' in window)) {
    console.warn('Speech synthesis is not supported in this browser.');
    onEnd?.();
    return;
  }

  // Cancel any active speaking
  window.speechSynthesis.cancel();

  // Short timeout to let the browser release lock
  setTimeout(() => {
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Choose Vietnamese voice (vi-VN)
    const voices = window.speechSynthesis.getVoices();
    
    // Attempt to locate Southern Vietnamese female voice or any vi-VN voice
    // High premium Southern Vietnamese voice candidates: Mimi (Apple/iOS), Microsoft Lan (Edge), Google (Chrome)
    let bestVoice = voices.find(v => {
      const isViet = v.lang.startsWith('vi');
      const isSouthCandidate = v.name.toLowerCase().includes('south') || 
                               v.name.toLowerCase().includes('mimi') || 
                               v.name.toLowerCase().includes('lan');
      return isViet && isSouthCandidate;
    });

    if (!bestVoice) {
      bestVoice = voices.find(v => v.lang.startsWith('vi'));
    }

    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    utterance.lang = 'vi-VN';
    // Slightly slower rate and higher pitch for warm children-oriented tone (Southern female vibe)
    utterance.rate = 0.82; 
    utterance.pitch = 1.15; 

    utterance.onstart = () => {
      onStart?.();
    };

    utterance.onend = () => {
      onEnd?.();
    };

    utterance.onerror = (err) => {
      console.warn('TTS error details:', err);
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  }, 50);
}

/**
 * Procedural background music player (soft lullaby-chord cascade)
 * Creates real cute vibes without needing external audio files.
 */
export function startThemeMusic() {
  if (isMusicMuted) return;
  stopThemeMusic();

  const notes = [
    [261.63, 329.63, 392.00], // C Major: C4 E4 G4
    [329.63, 392.00, 493.88], // E Minor: E4 G4 B4
    [349.23, 440.00, 523.25], // F Major: F4 A4 C5
    [392.00, 493.88, 587.33], // G Major: G4 B4 D5
  ];
  let chordIndex = 0;

  const playChordNotes = () => {
    if (isMusicMuted) return;
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      const currentChord = notes[chordIndex];

      // Play notes spread symmetrically
      currentChord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        // Add tiny frequency offset to render warmer analogue feeling
        osc.frequency.setValueAtTime(freq + (Math.random() * 2 - 1), now + idx * 0.15);

        gain.gain.setValueAtTime(0, now);
        // Extremely low volume so it doesn't overlap speaking
        gain.gain.linearRampToValueAtTime(0.04, now + idx * 0.15 + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

        osc.start(now + idx * 0.15);
        osc.stop(now + 2.0);
      });

      chordIndex = (chordIndex + 1) % notes.length;
    } catch (e) {}
  };

  // Play a soft chord progression every 3.2 seconds
  playChordNotes();
  musicInterval = setInterval(playChordNotes, 3200);
}

export function stopThemeMusic() {
  if (musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
}

export function toggleMusicMute(mute: boolean) {
  isMusicMuted = mute;
  if (mute) {
    stopThemeMusic();
  } else {
    startThemeMusic();
  }
}
