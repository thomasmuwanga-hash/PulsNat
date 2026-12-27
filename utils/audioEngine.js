// ============================================================================
// PULSNAT 16-BIT PCM WAV AUDIO-ENGINE (Zuverlässig auf Desktop, iPad & Mobile)
// ============================================================================

const SAMPLE_RATE = 22050;

function writeString(view, offset, str) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function encodeWavFromFloat32(samples, sampleRate = SAMPLE_RATE) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
}

function buildAmbientLoop(mode = 'calm') {
  const duration = 12; // 12-Sekunden nahtlose Schleife
  const total = SAMPLE_RATE * duration;
  const out = new Float32Array(total);

  if (mode === 'rain') {
    let last = 0;
    for (let i = 0; i < total; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04; // Sanftes Pink/Brown-Rauschen
      const t = i / SAMPLE_RATE;
      const swell = 0.75 + 0.25 * Math.sin((2 * Math.PI * t) / duration);
      out[i] = last * 1.9 * swell;
    }
    return encodeWavFromFloat32(out);
  }

  // Akkordfolgen (Hz): warmes Lo-Fi / Ambient
  const chords = mode === 'deep'
    ? [
        [130.81, 196.0, 246.94, 293.66], // Cmaj9
        [110.0, 164.81, 220.0, 261.63],  // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [146.83, 220.0, 261.63, 329.63]  // Dm9
      ]
    : [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [174.61, 261.63, 329.63, 440.0], // Fmaj7
        [196.0, 293.66, 392.0, 493.88]   // G6
      ];

  const chordLen = duration / chords.length;
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const cIdx = Math.min(chords.length - 1, Math.floor(t / chordLen));
    const localT = t - cIdx * chordLen;
    const env = Math.sin((Math.PI * localT) / chordLen); // Sanftes Ein-/Ausblenden
    const notes = chords[cIdx];
    let val = 0;
    for (let n = 0; n < notes.length; n++) {
      const freq = notes[n];
      val += Math.sin(2 * Math.PI * freq * t) * 0.22;
      val += Math.sin(2 * Math.PI * (freq * 0.5) * t) * 0.08;
    }
    // Sanfter Akzent-Ton
    const arpFreq = notes[Math.floor((localT / chordLen) * notes.length) % notes.length] * 2;
    const arpLocal = (localT % (chordLen / 4)) / (chordLen / 4);
    const arpEnv = Math.exp(-arpLocal * 5) * 0.09;
    val += Math.sin(2 * Math.PI * arpFreq * t) * arpEnv;

    out[i] = val * (0.35 + 0.65 * env) * 0.55;
  }
  return encodeWavFromFloat32(out);
}

function buildSfxWav(type) {
  const specs = {
    click: { dur: 0.06, notes: [[620, 0, 0.05, 0.28]] },
    ok: { dur: 0.28, notes: [[523.25, 0, 0.12, 0.35], [659.25, 0.08, 0.18, 0.35]] },
    err: { dur: 0.32, notes: [[220, 0, 0.14, 0.35], [174.61, 0.1, 0.2, 0.32]] },
    coin: { dur: 0.28, notes: [[987.77, 0, 0.09, 0.32], [1318.51, 0.07, 0.18, 0.34]] },
    win: {
      dur: 0.56,
      notes: [
        [523.25, 0, 0.14, 0.32],
        [659.25, 0.09, 0.14, 0.32],
        [783.99, 0.18, 0.16, 0.34],
        [1046.5, 0.27, 0.26, 0.36]
      ]
    }
  };
  const spec = specs[type] || specs.click;
  const total = Math.floor(SAMPLE_RATE * spec.dur);
  const out = new Float32Array(total);
  for (const [freq, start, dur, amp] of spec.notes) {
    const startIdx = Math.floor(start * SAMPLE_RATE);
    const len = Math.floor(dur * SAMPLE_RATE);
    for (let i = 0; i < len && startIdx + i < total; i++) {
      const localT = i / SAMPLE_RATE;
      const env = Math.min(1, i / 120) * Math.exp((-localT / dur) * 3.8);
      out[startIdx + i] += Math.sin(2 * Math.PI * freq * localT) * amp * env;
    }
  }
  return encodeWavFromFloat32(out);
}

class PulsAudioEngine {
  constructor() {
    this.masterMute = false;
    this.musicEnabled = false;
    this.sfxEnabled = true;
    this.musicVolume = 45;
    this.sfxVolume = 75;
    this.currentTrack = 'calm';
    this.musicEl = null;
    this.trackUrls = {};
    this.sfxUrls = {};
    this.initialized = false;
  }

  init() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;
    ['click', 'ok', 'err', 'coin', 'win'].forEach((k) => {
      this.sfxUrls[k] = buildSfxWav(k);
    });
    this.musicEl = new Audio();
    this.musicEl.loop = true;
    this.musicEl.preload = 'auto';
    this.applySettings();
  }

  ensureTrackUrl(track) {
    if (!this.trackUrls[track]) {
      this.trackUrls[track] = buildAmbientLoop(track);
    }
    return this.trackUrls[track];
  }

  configure(opts = {}) {
    if (typeof opts.masterMute === 'boolean') this.masterMute = opts.masterMute;
    if (typeof opts.musicEnabled === 'boolean') this.musicEnabled = opts.musicEnabled;
    if (typeof opts.sfxEnabled === 'boolean') this.sfxEnabled = opts.sfxEnabled;
    if (typeof opts.musicVolume === 'number') this.musicVolume = opts.musicVolume;
    if (typeof opts.sfxVolume === 'number') this.sfxVolume = opts.sfxVolume;
    if (typeof opts.currentTrack === 'string') this.currentTrack = opts.currentTrack;
    this.applySettings();
  }

  applySettings() {
    if (typeof window === 'undefined') return;
    if (!this.initialized) this.init();
    if (!this.musicEl) return;

    const targetVol = this.masterMute || !this.musicEnabled ? 0 : Math.max(0, Math.min(1, this.musicVolume / 100));
    this.musicEl.volume = targetVol;

    if (this.masterMute || !this.musicEnabled || this.musicVolume <= 0) {
      if (!this.musicEl.paused) this.musicEl.pause();
      return;
    }

    const wantedUrl = this.ensureTrackUrl(this.currentTrack);
    if (this.musicEl.src !== wantedUrl) {
      this.musicEl.src = wantedUrl;
    }
    if (this.musicEl.paused) {
      this.musicEl.play().catch(() => {
        // Browser wartet auf erste Nutzer-Interaktion
      });
    }
  }

  playSfx(type) {
    if (typeof window === 'undefined') return;
    if (this.masterMute || !this.sfxEnabled || this.sfxVolume <= 0) return;
    if (!this.initialized) this.init();
    const url = this.sfxUrls[type];
    if (!url) return;
    try {
      const a = new Audio(url);
      a.volume = Math.max(0, Math.min(1, this.sfxVolume / 100));
      a.play().catch(() => {});
    } catch {}
  }

  click() { this.playSfx('click'); }
  ok() { this.playSfx('ok'); }
  err() { this.playSfx('err'); }
  coin() { this.playSfx('coin'); }
  win() { this.playSfx('win'); }
}

export const SoundEngine = new PulsAudioEngine();
