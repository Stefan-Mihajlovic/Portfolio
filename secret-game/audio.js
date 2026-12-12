// Procedural Web Audio engine:
// 20 multi-genre wave soundtracks (Synthwave, DnB, 8-Bit Chiptune, Acid 303, Space Funk,
// Outrun, Cyber Darksynth, Baroque Synth, Industrial, Trance), 14 bespoke boss themes,
// 3 ambient menu suites, warp hyper-jump audio, and tactile combat SFX.
import {
  MAIN_STEP,
  mainBars,
  SECTOR_SCORES,
  BOSS_SCORES,
  AMBIENT_SUITES,
} from './music-scores.js';

const hz = (note) => 440 * 2 ** ((note - 69) / 12);
const comboScale = [69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93]; // A minor pentatonic

function shuffleIndices(length, seed) {
  let s = (Math.floor(seed) * 2654435761) >>> 0;
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(((s >>> 0) / 4294967296) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createImpulseResponse(ctx, duration = 1.65, decay = 2.8) {
  const length = Math.floor(ctx.sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const channel = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      const raw = (Math.random() * 2 - 1) * env;
      lp = lp * 0.7 + raw * 0.3;
      channel[i] = lp;
    }
  }
  return impulse;
}

export function createFlightAudio() {
  let ctx,
    master,
    compressor,
    musicMaster,
    sfxMaster,
    noise,
    reverbImpulse,
    session,
    lossBus,
    timer,
    beat = 0,
    nextBeat = 0,
    wave = 1,
    sector = 0,
    waveOrder = Array.from({ length: SECTOR_SCORES.length }, (_, i) => i),
    bossOrder = Array.from({ length: BOSS_SCORES.length }, (_, i) => i),
    manualTrackOffset = 0,
    manualBossOffset = 0,
    ambientSuiteIndex = 0,
    inRunTrack = false,
    intensity = 0,
    bossSpec = null,
    bossRank = 0,
    bossFinalPhase = false,
    volume = 35,
    musicVolume = 100,
    sfxVolume = 100,
    musicMuted = false,
    sfxMuted = false;

  try {
    const saved = localStorage.getItem('low-orbit-volume');
    if (saved !== null && Number.isFinite(+saved)) volume = Math.max(0, Math.min(100, +saved));
    const savedMusicVol = localStorage.getItem('low-orbit-music-volume');
    if (savedMusicVol !== null && Number.isFinite(+savedMusicVol)) musicVolume = Math.max(0, Math.min(100, +savedMusicVol));
    const savedSfxVol = localStorage.getItem('low-orbit-sfx-volume');
    if (savedSfxVol !== null && Number.isFinite(+savedSfxVol)) sfxVolume = Math.max(0, Math.min(100, +savedSfxVol));
    musicMuted = localStorage.getItem('low-orbit-music-muted') === '1';
    sfxMuted = localStorage.getItem('low-orbit-sfx-muted') === '1';
  } catch {}

  function targetMusicGain() {
    return musicMuted ? 0 : musicVolume / 100;
  }

  function targetSfxGain() {
    return sfxMuted ? 0 : sfxVolume / 100;
  }

  function init() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    if (ctx) return true;
    try {
      ctx = new AudioCtor();
    } catch {
      return false;
    }
    compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -13;
    compressor.knee.value = 16;
    compressor.ratio.value = 4.2;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.16;

    master = ctx.createGain();
    master.gain.value = (volume / 100) * 0.9;
    compressor.connect(master).connect(ctx.destination);

    musicMaster = ctx.createGain();
    musicMaster.gain.value = targetMusicGain();
    musicMaster.connect(compressor);

    sfxMaster = ctx.createGain();
    sfxMaster.gain.value = targetSfxGain();
    sfxMaster.connect(compressor);

    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    reverbImpulse = createImpulseResponse(ctx, 1.65, 2.8);
    return true;
  }

  function synthVoice({
    t,
    len,
    waveType = 'sawtooth',
    freq,
    endFreq = freq,
    level = 0.12,
    attack = 0.008,
    cutoffStart = 2800,
    cutoffEnd = 800,
    q = 1.2,
    detune = 0,
    pan = 0,
    reverb = 0,
    delay = 0,
    bus = session?.musicBus,
  }) {
    if (!bus || !ctx) return;
    if (bus === session?.musicBus && (musicMuted || musicVolume <= 0)) return;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(80, cutoffStart), t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, cutoffEnd), t + len);
    filter.Q.value = q;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), t + Math.max(0.002, attack));
    env.gain.exponentialRampToValueAtTime(0.0001, t + len);

    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.92, Math.min(0.92, pan));

    const oscs = detune > 0 ? [-detune, detune] : [0];
    const nodes = [filter, env, panner];
    let lastOsc = null;
    for (const cents of oscs) {
      const osc = ctx.createOscillator();
      osc.type = waveType;
      osc.frequency.setValueAtTime(Math.max(24, freq), t);
      if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), t + len);
      osc.detune.value = cents;
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + len + 0.03);
      nodes.push(osc);
      lastOsc = osc;
    }

    filter.connect(env).connect(panner).connect(bus);
    if (reverb > 0 && session?.reverbSend) {
      const send = ctx.createGain();
      send.gain.value = reverb;
      panner.connect(send).connect(session.reverbSend);
      nodes.push(send);
    }
    if (delay > 0 && session?.delaySend) {
      const send = ctx.createGain();
      send.gain.value = delay;
      panner.connect(send).connect(session.delaySend);
      nodes.push(send);
    }
    if (lastOsc) {
      lastOsc.onended = () => {
        for (const n of nodes) {
          try {
            n.disconnect();
          } catch {}
        }
      };
    }
  }

  function playKick(t, level = 0.45, punch = 162) {
    if (!session || !ctx) return;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(punch, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.08);
    osc.frequency.exponentialRampToValueAtTime(32, t + 0.22);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(level, t + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.23);
    osc.connect(env).connect(session.musicBus);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
    osc.start(t);
    osc.stop(t + 0.25);
  }

  function playSnare(t, level = 0.22, bright = 3400) {
    if (!session || !ctx) return;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(bright, t);
    hp.Q.value = 0.72;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(level, t + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    src.connect(hp).connect(env).connect(session.musicBus);
    if (session.reverbSend) {
      const rev = ctx.createGain();
      rev.gain.value = 0.36;
      env.connect(rev).connect(session.reverbSend);
    }
    src.onended = () => {
      src.disconnect();
      hp.disconnect();
      env.disconnect();
    };
    src.start(t);
    src.stop(t + 0.18);

    synthVoice({
      t,
      len: 0.085,
      waveType: 'triangle',
      freq: 220,
      endFreq: 108,
      level: level * 0.65,
      attack: 0.002,
      cutoffStart: 1300,
      cutoffEnd: 420,
      q: 0.7,
    });
  }

  function playHat(t, open = false, level = 0.055, pan = 0.28) {
    if (!session || !ctx) return;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(open ? 6800 : 9000, t);
    const env = ctx.createGain();
    const dur = open ? 0.14 : 0.038;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(level, t + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;
    src.connect(hp).connect(env).connect(panner).connect(session.musicBus);
    src.onended = () => {
      src.disconnect();
      hp.disconnect();
      env.disconnect();
      panner.disconnect();
    };
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  function playClap(t, level = 0.14, pan = 0) {
    if (!session || !ctx || musicMuted || musicVolume <= 0) return;
    [0, 0.011, 0.022].forEach((off, idx) => {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650 + idx * 240, t + off);
      bp.Q.value = 1.4;
      const env = ctx.createGain();
      const dur = idx === 2 ? 0.12 : 0.032;
      env.gain.setValueAtTime(0.0001, t + off);
      env.gain.exponentialRampToValueAtTime(level * (idx === 2 ? 1 : 0.65), t + off + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, t + off + dur);
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      src.connect(bp).connect(env).connect(panner).connect(session.musicBus);
      if (idx === 2 && session.reverbSend) {
        const rev = ctx.createGain();
        rev.gain.value = 0.34;
        panner.connect(rev).connect(session.reverbSend);
      }
      src.onended = () => {
        src.disconnect();
        bp.disconnect();
        env.disconnect();
        panner.disconnect();
      };
      src.start(t + off);
      src.stop(t + off + dur + 0.02);
    });
  }

  function playCrash(t, level = 0.095) {
    if (!session || !ctx || musicMuted || musicVolume <= 0) return;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(5200, t);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(level, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
    src.connect(hp).connect(env).connect(session.musicBus);
    if (session.reverbSend) {
      const rev = ctx.createGain();
      rev.gain.value = 0.48;
      env.connect(rev).connect(session.reverbSend);
    }
    src.onended = () => {
      src.disconnect();
      hp.disconnect();
      env.disconnect();
    };
    src.start(t);
    src.stop(t + 0.7);
  }

  // Crystalline FM Bell / Harpsichord Pluck voice (gives Baroque, Trance, Cryo, Outrun & DnB rich sparkle!)
  function playFmBell({ t, len, freq, level = 0.075, ratio = 2.0, modDepth = 1.6, pan = 0, reverb = 0.42, delay = 0.34 }) {
    if (!session || !ctx || musicMuted || musicVolume <= 0) return;
    const car = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const env = ctx.createGain();
    const panner = ctx.createStereoPanner();
    car.type = 'sine';
    mod.type = 'sine';
    car.frequency.setValueAtTime(Math.max(40, freq), t);
    mod.frequency.setValueAtTime(Math.max(40, freq * ratio), t);
    modGain.gain.setValueAtTime(freq * modDepth, t);
    modGain.gain.exponentialRampToValueAtTime(1, t + Math.min(len, 0.28));
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), t + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, t + len);
    panner.pan.value = Math.max(-0.9, Math.min(0.9, pan));
    mod.connect(modGain).connect(car.frequency);
    car.connect(env).connect(panner).connect(session.musicBus);
    const extra = [];
    if (reverb > 0 && session.reverbSend) {
      const s = ctx.createGain();
      s.gain.value = reverb;
      panner.connect(s).connect(session.reverbSend);
      extra.push(s);
    }
    if (delay > 0 && session.delaySend) {
      const s = ctx.createGain();
      s.gain.value = delay;
      panner.connect(s).connect(session.delaySend);
      extra.push(s);
    }
    car.onended = () => {
      for (const n of [car, mod, modGain, env, panner, ...extra]) {
        try {
          n.disconnect();
        } catch {}
      }
    };
    car.start(t);
    mod.start(t);
    car.stop(t + len + 0.03);
    mod.stop(t + len + 0.03);
  }

  let activeSfxVoices = 0;
  const lastEffectTime = Object.create(null);

  function sfxVoice(
    t,
    len,
    kind,
    pitch,
    end,
    level,
    attack = 0.005,
    cutoff = 3000,
    pan = 0,
    reverb = 0,
    bus = session?.sfxBus,
  ) {
    if (!bus || !ctx) return;
    if (bus === session?.musicBus && (musicMuted || musicVolume <= 0)) return;
    const isSfx = bus === session?.sfxBus;
    if (isSfx && activeSfxVoices >= 26) return;
    if (isSfx) activeSfxVoices++;
    const source = kind === 'noise' ? ctx.createBufferSource() : ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    const stereo = ctx.createStereoPanner();
    if (kind === 'noise') {
      source.buffer = noise;
      source.loop = true;
      filter.type = 'bandpass';
    } else {
      source.type = kind === 'plasma' ? 'sine' : kind;
      source.frequency.setValueAtTime(Math.max(20, pitch), t);
      source.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + len);
    }
    let modulator, depth;
    if (kind === 'plasma') {
      modulator = ctx.createOscillator();
      depth = ctx.createGain();
      modulator.frequency.setValueAtTime(Math.max(20, pitch * 1.83), t);
      modulator.frequency.exponentialRampToValueAtTime(Math.max(20, end * 0.72), t + len);
      depth.gain.setValueAtTime(pitch * 0.85, t);
      depth.gain.exponentialRampToValueAtTime(2, t + len);
      modulator.connect(depth).connect(source.frequency);
      modulator.start(t);
      modulator.stop(t + len);
    }
    filter.frequency.setValueAtTime(cutoff, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(90, cutoff * 0.42), t + len);
    filter.Q.value = kind === 'noise' ? 0.85 : 0.6;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + len);
    stereo.pan.value = Math.max(-0.9, Math.min(0.9, pan));
    source.connect(filter).connect(env).connect(stereo).connect(bus);
    let revSend = null;
    if (reverb > 0 && session?.reverbSend) {
      revSend = ctx.createGain();
      revSend.gain.value = reverb;
      stereo.connect(revSend).connect(session.reverbSend);
    }
    source.onended = () => {
      if (isSfx) activeSfxVoices = Math.max(0, activeSfxVoices - 1);
      for (const node of [source, filter, env, stereo]) node.disconnect();
      revSend?.disconnect();
      modulator?.disconnect();
      depth?.disconnect();
    };
    source.start(t);
    source.stop(t + len + 0.025);
  }

  function arrangeMain(t, step) {
    const barIndex = Math.floor(step / 16) % mainBars.length;
    const n = step % 16;
    const bar = mainBars[barIndex];
    const inClimax = barIndex >= 8;
    const isBuildBar = barIndex === 7 || barIndex === 15;
    const drive = Math.min(1, intensity + (inClimax ? 0.35 : 0));

    // 1. Bold synth-brass chords (stabbed on beat 1 and syncopated beat 3.5 in climax!)
    if (n === 0 || (inClimax && n === 10)) {
      const chordLen = inClimax ? MAIN_STEP * (n === 0 ? 9.5 : 5.5) : MAIN_STEP * 15;
      bar.chord.forEach((interval, i) => {
        synthVoice({
          t,
          len: chordLen,
          waveType: 'sawtooth',
          freq: hz(bar.root + 12 + interval),
          level: inClimax ? 0.036 : 0.024,
          attack: inClimax ? 0.025 : 0.14,
          cutoffStart: (inClimax ? 2600 : 1200) + i * 240 + drive * 600,
          cutoffEnd: 560 + i * 120,
          q: 1.1,
          detune: inClimax ? 11 : 7,
          pan: (i - (bar.chord.length - 1) / 2) * 0.32,
          reverb: 0.42,
        });
      });
    }

    // 2. Relentless 16th-note octave arcade bass gallop
    const bassSlot = Math.floor(n / 2) % bar.bass.length;
    const bassNote = bar.root - 12 + bar.bass[bassSlot] + (n % 2 === 1 ? 12 : 0);
    const accent = n % 4 === 0 || n === 14;
    synthVoice({
      t,
      len: MAIN_STEP * (n % 2 === 0 ? 1.05 : 0.88),
      waveType: 'sawtooth',
      freq: hz(bassNote),
      level: accent ? 0.175 : 0.12,
      attack: 0.003,
      cutoffStart: (accent ? 1650 : 980) + drive * 620,
      cutoffEnd: 240,
      q: 2.3,
      detune: 5,
    });

    // 3. Energetic four-on-the-floor kick + crisp snare + climax build rolls
    if (n === 0 || n === 4 || n === 8 || n === 12 || (inClimax && n === 14)) {
      playKick(t, inClimax ? 0.46 : 0.4, 160);
    }
    if (n === 4 || n === 12) {
      playSnare(t, inClimax ? 0.24 : 0.19, 3400);
    }
    // Pre-chorus snare buildup into bar 8 climax!
    if (isBuildBar && [10, 12, 13, 14, 15].includes(n)) {
      playSnare(t, 0.14 + (n - 10) * 0.032, 3600 + (n - 10) * 200);
    }
    // Crisp 16th hi-hat groove
    if (n % 2 === 0) {
      playHat(t, n % 4 === 2, n % 4 === 2 ? 0.068 : 0.034, n % 4 === 2 ? 0.34 : -0.24);
    } else if (inClimax || wave >= 2 || drive > 0.3) {
      playHat(t, false, 0.034, 0.22);
    }

    // 4. Soaring supersaw lead anthem
    const hit = bar.lead.find(([on]) => on === n);
    if (hit) {
      const [, offset, dur] = hit;
      const f = hz(bar.root + offset);
      synthVoice({
        t,
        len: MAIN_STEP * dur * 0.96,
        waveType: 'sawtooth',
        freq: f,
        level: inClimax ? 0.115 : 0.092,
        attack: 0.008,
        cutoffStart: (inClimax ? 4800 : 3100) + drive * 900,
        cutoffEnd: 1300,
        q: 1.5,
        detune: inClimax ? 12 : 7,
        pan: -0.14,
        reverb: 0.34,
        delay: 0.34,
      });
    }

    // 5. Sparkling 16th arcade starlight arpeggio in climax / higher intensity
    if ((inClimax || drive > 0.35) && n % 2 === 1) {
      const arpNote = bar.chord[(Math.floor(n / 2) + barIndex) % bar.chord.length];
      synthVoice({
        t,
        len: MAIN_STEP * 1.35,
        waveType: 'triangle',
        freq: hz(bar.root + 24 + arpNote),
        level: inClimax ? 0.068 : 0.045,
        attack: 0.003,
        cutoffStart: 4400,
        cutoffEnd: 1800,
        pan: n % 4 === 1 ? 0.44 : -0.44,
        reverb: 0.38,
        delay: 0.36,
      });
    }
  }

  function activeSectorSpec() {
    const idx = waveOrder[(sector + manualTrackOffset) % waveOrder.length];
    return SECTOR_SCORES[idx] || SECTOR_SCORES[0];
  }

  function arrangeSector(t, step, spec) {
    const barIdx = Math.floor(step / 16) % spec.bars.length;
    const phraseLen = spec.bars.length >= 8 ? 8 : 8;
    const phrasePos = Math.floor(step / 16) % phraseLen;
    const inLift = phrasePos >= 4; // 4-bar verse -> 4-bar lifted chorus!
    const isBuild = phrasePos === 3 || phrasePos === 7;
    const n = step % 16;
    const bar = spec.bars[barIdx];
    const stepLen = 60 / spec.bpm / 4;
    const root = spec.root + bar.shift;
    const drive = Math.min(1, intensity + (inLift ? 0.3 : 0));
    const style = spec.style || 'arcade';

    // Crash cymbal on section drops!
    if (n === 0 && (phrasePos === 0 || phrasePos === 4)) {
      playCrash(t, style === 'chiptune' ? 0.055 : 0.088);
    }

    // 1. Style-distinct Chords / Pads / Stabs / Chip-Chords
    if (style === 'chiptune') {
      // Pure 8-bit rapid chip-arp chord flutter on 16ths!
      const chordNote = bar.chord[n % bar.chord.length];
      synthVoice({
        t,
        len: stepLen * 0.82,
        waveType: 'square',
        freq: hz(root + 12 + chordNote),
        level: inLift ? 0.044 : 0.032,
        attack: 0.002,
        cutoffStart: 6800,
        cutoffEnd: 4200,
        q: 0.8,
        detune: 0,
        pan: n % 2 === 0 ? -0.35 : 0.35,
        reverb: 0.14,
      });
    } else if (style === 'funk') {
      // Bouncy syncopated Future-Funk synth-brass stabs!
      if ([0, 3, 6, 10, 14].includes(n)) {
        const stabLen = n === 0 || n === 10 ? stepLen * 2.1 : stepLen * 1.15;
        bar.chord.forEach((interval, i) => {
          synthVoice({
            t,
            len: stabLen,
            waveType: 'sawtooth',
            freq: hz(root + 12 + interval),
            level: 0.036 * (inLift ? 1.18 : 0.9),
            attack: 0.008,
            cutoffStart: 3200 + drive * 900,
            cutoffEnd: 640,
            q: 1.6,
            detune: 8,
            pan: (i - (bar.chord.length - 1) / 2) * 0.3,
            reverb: 0.32,
          });
        });
      }
    } else if (n === 0 || (inLift && n === 10)) {
      const chordLen = inLift ? stepLen * (n === 0 ? 9.5 : 5.5) : stepLen * 15;
      const padWave = style === 'cryo' || style === 'trance' || style === 'dnb' ? 'triangle' : 'sawtooth';
      bar.chord.forEach((interval, i) => {
        synthVoice({
          t,
          len: chordLen,
          waveType: padWave,
          freq: hz(root + 12 + interval),
          level: spec.padLevel * (inLift ? 1.25 : 0.85),
          attack: style === 'cryo' || style === 'dnb' ? 0.07 : style === 'baroque' ? 0.015 : inLift ? 0.02 : 0.1,
          cutoffStart: (inLift ? 2600 : 1400) + i * 220 + drive * 550,
          cutoffEnd: style === 'baroque' ? 1100 : 520 + i * 110,
          q: style === 'breakbeat' || style === 'acid' ? 2.1 : 1.15,
          detune: style === 'darksynth' ? 14 : inLift ? 10 : 6,
          pan: (i - (bar.chord.length - 1) / 2) * 0.34,
          reverb: style === 'cryo' || style === 'trance' || style === 'dnb' ? 0.56 : 0.4,
        });
      });
    }

    // 2. Signature Genre Bassline (Acid 303 Squelch / DnB Sub-Reese / Chiptune Triangle / Funk Slap / Synth Gallop)
    const bassSlot = Math.floor(n / 2) % spec.bass.length;
    const octaveHop = n % 2 === 1 && style !== 'darksynth' && style !== 'industrial' && style !== 'dnb';
    const bassSemi = spec.bass[bassSlot] + (octaveHop ? 12 : 0);
    const accent = n % 4 === 0 || n === 14;
    if (style === 'acid') {
      // Organic resonant TB-303 squelch filter sweep!
      const sweep = 0.5 + 0.5 * Math.sin(step * 0.22 + barIdx);
      synthVoice({
        t,
        len: stepLen * (n % 2 === 0 ? 1.1 : 0.82),
        waveType: 'sawtooth',
        freq: hz(root - 12 + bassSemi),
        level: accent ? 0.18 : 0.13,
        attack: 0.002,
        cutoffStart: 720 + sweep * 2600 + (accent ? 900 : 0),
        cutoffEnd: 240,
        q: 8.2,
        detune: 0,
      });
    } else if (style === 'dnb') {
      // Deep punchy DnB Sub + gritty Reese mid layer on main beats
      if ([0, 3, 6, 10, 12].includes(n)) {
        synthVoice({
          t,
          len: stepLen * (n === 0 ? 3.2 : 2.1),
          waveType: 'sine',
          freq: hz(root - 12 + spec.bass[bassSlot]),
          level: 0.24,
          attack: 0.004,
          cutoffStart: 420,
          cutoffEnd: 160,
          q: 0.8,
        });
        synthVoice({
          t,
          len: stepLen * 2.2,
          waveType: 'sawtooth',
          freq: hz(root + spec.bass[bassSlot]),
          level: 0.085,
          attack: 0.01,
          cutoffStart: 1200 + drive * 900,
          cutoffEnd: 280,
          q: 2.2,
          detune: 16,
        });
      }
    } else if (style === 'chiptune') {
      synthVoice({
        t,
        len: stepLen * 0.92,
        waveType: 'triangle',
        freq: hz(root - 12 + bassSemi),
        level: 0.22,
        attack: 0.002,
        cutoffStart: 3600,
        cutoffEnd: 1800,
        q: 0.8,
        detune: 0,
      });
    } else {
      synthVoice({
        t,
        len: stepLen * (n % 2 === 0 ? 1.05 : 0.85),
        waveType: spec.bassWave,
        freq: hz(root - 12 + bassSemi),
        level: accent ? 0.175 : 0.118,
        attack: 0.003,
        cutoffStart: (accent ? 1720 : 940) + drive * 640 + (style === 'breakbeat' || style === 'darksynth' ? 460 : 0),
        cutoffEnd: 220,
        q: style === 'breakbeat' ? 3.4 : style === 'funk' ? 2.8 : 2.1,
        detune: style === 'darksynth' ? 14 : 5,
      });
    }

    // 3. Genre-Specific Percussion (Kick, Snare, Ghost Snares, Claps, Hats, Builds)
    if (spec.kicks.includes(n)) {
      playKick(t, inLift ? 0.46 : 0.39, style === 'darksynth' || style === 'industrial' ? 142 : style === 'dnb' ? 185 : 164);
    }
    if (spec.snares.includes(n)) {
      playSnare(t, inLift ? 0.24 : 0.19, style === 'dnb' ? 4100 : style === 'darksynth' ? 2500 : style === 'cryo' ? 4300 : 3400);
    }
    if (spec.ghostSnares && spec.ghostSnares.includes(n)) {
      playSnare(t, 0.095, 4500);
    }
    if (spec.claps && spec.claps.includes(n)) {
      playClap(t, inLift ? 0.15 : 0.11, n === 4 ? -0.18 : 0.18);
    }
    if (isBuild && [11, 12, 13, 14, 15].includes(n)) {
      playSnare(t, 0.12 + (n - 11) * 0.032, 3500 + (n - 11) * 200);
    }
    if (style === 'dnb' || n % 2 === 0 || (inLift && spec.bpm >= 134)) {
      playHat(t, n % 4 === 2, n % 4 === 2 ? 0.062 : 0.03, n % 4 === 0 ? -0.26 : 0.3);
    }

    // 4. Genre Lead Melody
    const hit = bar.lead.find(([on]) => on === n);
    if (hit) {
      const [, offset, dur] = hit;
      const octaveBoost = inLift && (style === 'trance' || style === 'cryo' || style === 'breakbeat') ? 12 : 0;
      const freq = hz(root + offset + octaveBoost);
      if (style === 'baroque' || style === 'cryo') {
        playFmBell({
          t,
          len: stepLen * dur * 1.15,
          freq,
          level: inLift ? 0.105 : 0.085,
          ratio: style === 'baroque' ? 3.0 : 2.0,
          modDepth: style === 'baroque' ? 2.4 : 1.3,
          pan: -0.14,
          reverb: 0.48,
          delay: 0.4,
        });
      }
      synthVoice({
        t,
        len: stepLen * dur * 0.96,
        waveType: spec.leadWave,
        freq,
        level: style === 'baroque' ? 0.065 : inLift ? 0.11 : 0.088,
        attack: style === 'chiptune' || style === 'cryo' ? 0.003 : 0.008,
        cutoffStart: style === 'chiptune' ? 7400 : style === 'acid' ? 4200 : (inLift ? 4600 : 3000) + drive * 850,
        cutoffEnd: style === 'chiptune' ? 4800 : 1200,
        q: style === 'acid' ? 5.2 : style === 'breakbeat' ? 2.2 : 1.5,
        detune: style === 'chiptune' ? 0 : style === 'darksynth' ? 14 : inLift ? 11 : 7,
        pan: -0.15,
        reverb: style === 'chiptune' ? 0.16 : style === 'cryo' ? 0.48 : 0.32,
        delay: style === 'chiptune' ? 0.14 : style === 'trance' || style === 'cryo' || style === 'outrun' ? 0.42 : 0.3,
      });
    }

    // 5. Sparkling Counter-Arpeggio / FM Harpsichord / Bell Shimmer
    if ((inLift || drive > 0.25 || style === 'trance' || style === 'baroque' || style === 'dnb' || style === 'outrun') && (style === 'baroque' ? true : n % 2 === 1)) {
      const arp = spec.arpScale[(Math.floor(style === 'baroque' ? n : n / 2) + barIdx * 2) % spec.arpScale.length];
      if (style === 'baroque' || style === 'outrun' || style === 'dnb' || style === 'trance') {
        playFmBell({
          t,
          len: stepLen * 1.2,
          freq: hz(root + 24 + arp),
          level: style === 'baroque' ? 0.056 : inLift ? 0.058 : 0.04,
          ratio: style === 'baroque' ? 3.0 : 2.0,
          modDepth: style === 'baroque' ? 2.6 : 1.2,
          pan: n % 4 === 1 ? 0.46 : -0.46,
          reverb: 0.42,
          delay: 0.36,
        });
      } else {
        synthVoice({
          t,
          len: stepLen * 1.25,
          waveType: style === 'chiptune' ? 'square' : 'triangle',
          freq: hz(root + 24 + arp),
          level: inLift ? 0.062 : 0.042,
          attack: 0.003,
          cutoffStart: 4300,
          cutoffEnd: 1700,
          pan: n % 4 === 1 ? 0.46 : -0.46,
          reverb: style === 'chiptune' ? 0.14 : 0.38,
          delay: style === 'chiptune' ? 0.14 : 0.36,
        });
      }
    }
  }

  function arrangeBoss(t, step) {
    const barIdx = Math.floor(step / 16) % bossSpec.bars.length;
    const n = step % 16;
    const bar = bossSpec.bars[barIdx];
    const style = bossSpec.style || 'industrial';
    const effectiveBpm = bossSpec.bpm + (bossFinalPhase ? 9 : 0);
    const stepLen = 60 / effectiveBpm / 4;
    const root = bossSpec.root + bar.shift + ((Math.floor((bossRank - 1) / BOSS_SCORES.length) % 4) * 2);

    if (n === 0 && barIdx === 0) playCrash(t, 0.1);

    // 1. Boss Chords
    if (style === 'chiptune') {
      const cn = bar.chord[n % bar.chord.length];
      synthVoice({
        t,
        len: stepLen * 0.8,
        waveType: 'square',
        freq: hz(root + 12 + cn),
        level: bossFinalPhase ? 0.052 : 0.04,
        attack: 0.002,
        cutoffStart: 7000,
        cutoffEnd: 4600,
        detune: 0,
        pan: n % 2 ? 0.38 : -0.38,
        reverb: 0.15,
      });
    } else if (n === 0 || ((bossRank % 2 === 0 || bossFinalPhase) && n === 8)) {
      bar.chord.forEach((interval, i) => {
        synthVoice({
          t,
          len: stepLen * 7.5,
          waveType: style === 'baroque' ? 'triangle' : 'sawtooth',
          freq: hz(root + 12 + interval),
          level: bossFinalPhase ? 0.052 : 0.044,
          attack: style === 'baroque' ? 0.012 : 0.022,
          cutoffStart: (bossFinalPhase ? 3100 : 2400) + i * 240,
          cutoffEnd: style === 'baroque' ? 1100 : 540,
          q: 1.4,
          detune: style === 'darksynth' ? 16 : bossFinalPhase ? 14 : 11,
          pan: (i - 1.5) * 0.35,
          reverb: 0.42,
        });
      });
    }

    // 2. Boss Bassline
    const bassSemi = bossSpec.bassPattern[n];
    if (style === 'acid') {
      const sweep = 0.5 + 0.5 * Math.sin(step * 0.28 + barIdx);
      synthVoice({
        t,
        len: stepLen * 0.9,
        waveType: 'sawtooth',
        freq: hz(root + bassSemi),
        level: n % 4 === 0 ? 0.21 : 0.155,
        attack: 0.002,
        cutoffStart: 900 + sweep * 3100,
        cutoffEnd: 260,
        q: 8.6,
        detune: 0,
      });
    } else if (style === 'dnb') {
      if ([0, 3, 6, 10, 12].includes(n)) {
        synthVoice({
          t,
          len: stepLen * 2.4,
          waveType: 'sine',
          freq: hz(root + bassSemi),
          level: 0.26,
          attack: 0.003,
          cutoffStart: 420,
          cutoffEnd: 160,
        });
        synthVoice({
          t,
          len: stepLen * 2.1,
          waveType: 'sawtooth',
          freq: hz(root + 12 + bassSemi),
          level: 0.11,
          attack: 0.006,
          cutoffStart: 2200,
          cutoffEnd: 340,
          q: 2.6,
          detune: 18,
        });
      }
    } else {
      synthVoice({
        t,
        len: stepLen * 0.92,
        waveType: style === 'chiptune' ? 'triangle' : 'sawtooth',
        freq: hz(root + bassSemi),
        level: n % 4 === 0 ? 0.2 : 0.145,
        attack: 0.003,
        cutoffStart: style === 'chiptune' ? 3800 : n % 4 === 0 ? 1950 : 1150,
        cutoffEnd: style === 'chiptune' ? 1800 : 260,
        q: style === 'chiptune' ? 0.8 : 2.5,
        detune: style === 'chiptune' ? 0 : style === 'darksynth' ? 14 : 6,
      });
    }

    // 3. Boss Percussion
    if (bossSpec.kicks.includes(n) || (bossFinalPhase && n === 14)) {
      playKick(t, 0.48, style === 'darksynth' ? 146 : style === 'dnb' ? 190 : 174);
    }
    if (bossSpec.snares.includes(n) || (barIdx === 3 && n >= 12)) {
      playSnare(t, barIdx === 3 && n >= 12 ? 0.16 + (n - 12) * 0.032 : 0.24, style === 'dnb' ? 4200 : 3600);
    }
    if (bossSpec.ghostSnares && bossSpec.ghostSnares.includes(n)) {
      playSnare(t, 0.11, 4600);
    }
    if (bossSpec.claps && bossSpec.claps.includes(n)) {
      playClap(t, 0.15, n === 4 ? -0.2 : 0.2);
    }
    if (style === 'dnb' || n % 2 === 0 || bossFinalPhase) {
      playHat(t, n === 14, n % 2 === 0 ? 0.055 : 0.034, n % 4 === 0 ? -0.3 : 0.3);
    }

    // 4. Boss Lead Riff
    const hit = bar.riff.find(([on]) => on === n);
    if (hit) {
      const [, offset, dur] = hit;
      const freq = hz(root + offset);
      if (style === 'baroque') {
        playFmBell({
          t,
          len: stepLen * dur * 1.15,
          freq,
          level: 0.115,
          ratio: 3.0,
          modDepth: 2.8,
          pan: -0.12,
          reverb: 0.44,
          delay: 0.36,
        });
      }
      synthVoice({
        t,
        len: stepLen * dur * 0.94,
        waveType: bossSpec.leadWave,
        freq,
        level: style === 'baroque' ? 0.075 : bossFinalPhase ? 0.128 : 0.115,
        attack: style === 'chiptune' ? 0.003 : 0.008,
        cutoffStart: style === 'chiptune' ? 7600 : bossFinalPhase ? 5200 : 4400,
        cutoffEnd: style === 'chiptune' ? 5000 : 1500,
        q: style === 'acid' ? 5.6 : 1.8,
        detune: style === 'chiptune' ? 0 : bossFinalPhase ? 13 : 10,
        pan: -0.15,
        reverb: style === 'chiptune' ? 0.16 : 0.3,
        delay: style === 'chiptune' ? 0.15 : 0.34,
      });
    }

    // 5. Boss Counter-Arpeggio
    if (style === 'baroque' || n % 2 === 1 || bossFinalPhase) {
      const note = bossSpec.arpScale[(n + barIdx * 3) % bossSpec.arpScale.length];
      if (style === 'baroque') {
        playFmBell({
          t,
          len: stepLen * 1.1,
          freq: hz(root + 24 + note),
          level: 0.06,
          ratio: 3.0,
          modDepth: 2.5,
          pan: n % 4 === 1 ? 0.45 : -0.45,
          reverb: 0.4,
          delay: 0.32,
        });
      } else {
        synthVoice({
          t,
          len: stepLen * 1.05,
          waveType: style === 'chiptune' ? 'square' : bossFinalPhase ? 'sawtooth' : 'triangle',
          freq: hz(root + (bossFinalPhase && n % 2 === 0 ? 36 : 24) + note),
          level: bossFinalPhase ? 0.058 : 0.052,
          attack: 0.003,
          cutoffStart: 4200,
          cutoffEnd: 1600,
          pan: n % 4 === 1 ? 0.45 : -0.45,
          delay: style === 'chiptune' ? 0.14 : 0.32,
        });
      }
    }
  }

  function currentStepLen() {
    if (bossSpec) return 60 / (bossSpec.bpm + (bossFinalPhase ? 9 : 0)) / 4;
    const secSpec = activeSectorSpec();
    return 60 / secSpec.bpm / 4;
  }

  function schedule() {
    if (!session) return;
    if (nextBeat < ctx.currentTime - 0.18) nextBeat = ctx.currentTime + 0.02;
    while (nextBeat < ctx.currentTime + 0.18) {
      if (bossSpec) {
        arrangeBoss(nextBeat, beat++);
      } else {
        const secSpec = activeSectorSpec();
        if (secSpec.useMainAnthem) arrangeMain(nextBeat, beat++);
        else arrangeSector(nextBeat, beat++, secSpec);
      }
      nextBeat += currentStepLen();
    }
  }

  function start() {
    if (session || !init()) return;
    silenceLoss();
    ctx.resume().catch(() => {});

    const rootBus = ctx.createGain();
    const musicBus = ctx.createGain();
    musicBus.gain.value = 0.84;
    const sfxBus = ctx.createGain();
    sfxBus.gain.value = 1.05;

    const reverbSend = ctx.createGain();
    const convolver = ctx.createConvolver();
    convolver.buffer = reverbImpulse;
    const reverbWet = ctx.createGain();
    reverbWet.gain.value = 0.38;
    reverbSend.connect(convolver).connect(reverbWet).connect(rootBus);

    const delaySend = ctx.createGain();
    const delayNode = ctx.createDelay(1.0);
    const stepLen = bossSpec ? 60 / bossSpec.bpm / 4 : MAIN_STEP;
    delayNode.delayTime.value = stepLen * 3;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 2300;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.28;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.25;
    delaySend.connect(delayNode);
    delayNode.connect(delayFilter);
    delayFilter.connect(delayWet).connect(rootBus);
    delayFilter.connect(delayFeedback).connect(delayNode);

    musicBus.connect(musicMaster);
    sfxBus.connect(sfxMaster);
    rootBus.connect(sfxMaster);

    session = {
      rootBus,
      musicBus,
      sfxBus,
      reverbSend,
      convolver,
      reverbWet,
      delaySend,
      delayNode,
      delayFilter,
      delayFeedback,
      delayWet,
    };
    nextBeat = ctx.currentTime + 0.025;
    schedule();
    timer = setInterval(schedule, 55);
  }

  function silenceLoss() {
    if (!lossBus) return;
    const bus = lossBus;
    lossBus = null;
    bus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.012);
    setTimeout(() => bus.disconnect(), 100);
  }

  function death() {
    if (!ctx || !volume || sfxMuted || sfxVolume <= 0) return;
    silenceLoss();
    const t = ctx.currentTime;
    const bus = ctx.createGain();
    bus.connect(sfxMaster);
    lossBus = bus;
    sfxVoice(t, 0.55, 'noise', 0, 0, 0.72, 0.003, 4200, -0.1, 0, bus);
    sfxVoice(t, 0.9, 'sine', 175, 28, 0.7, 0.005, 1200, 0, 0, bus);
    sfxVoice(t + 0.04, 0.55, 'plasma', 620, 42, 0.34, 0.01, 2800, 0.2, 0, bus);
    [76, 72, 69].forEach((note, i) => {
      const f = hz(note);
      sfxVoice(
        t + 0.34 + i * 0.16,
        i === 2 ? 0.62 : 0.18,
        'triangle',
        f,
        f * 0.985,
        0.28,
        0.01,
        1900,
        (i - 1) * 0.18,
        0,
        bus,
      );
    });
    setTimeout(() => {
      if (lossBus === bus) lossBus = null;
      bus.disconnect();
    }, 1450);
  }

  function stop() {
    silenceLoss();
    clearInterval(timer);
    if (!session) return;
    const s = session;
    session = null;
    s.rootBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.02);
    setTimeout(() => {
      for (const node of Object.values(s)) {
        try {
          node.disconnect();
        } catch {}
      }
    }, 160);
  }

  function duckMusic(seconds = 0.28, floor = 0.32) {
    if (!session || !ctx) return;
    const t = ctx.currentTime;
    session.musicBus.gain.cancelScheduledValues(t);
    session.musicBus.gain.setTargetAtTime(floor, t, 0.012);
    session.musicBus.gain.setTargetAtTime(0.84, t + seconds, 0.12);
  }

  function effect(name, detail = 0) {
    if (!session || !volume || sfxMuted || sfxVolume <= 0) return;
    const t = ctx.currentTime;
    // Cooldown throttle high-frequency SFX so rapid impacts/miniguns never spike Web Audio CPU!
    const minGap =
      name === 'hit' || name === 'shard' || name === 'graze'
        ? 0.036
        : name === 'minigun' || name === 'fire' || name === 'focusFire' || name === 'raider'
          ? 0.042
          : 0.015;
    if (t - (lastEffectTime[name] || 0) < minGap) return;
    lastEffectTime[name] = t;
    const jitter = 0.96 + Math.random() * 0.08;
    switch (name) {
      case 'fire':
        sfxVoice(t, 0.095, 'plasma', 960 * jitter, 145, 0.17, 0.002, 4600, (Math.random() - 0.5) * 0.15);
        sfxVoice(t, 0.05, 'sine', 190 * jitter, 52, 0.13, 0.002, 1800);
        break;
      case 'focusFire':
        sfxVoice(t, 0.085, 'sawtooth', 1240 * jitter, 340, 0.11, 0.002, 5200);
        sfxVoice(t, 0.065, 'sine', 340 * jitter, 110, 0.13, 0.002, 2200);
        break;
      case 'missile':
        sfxVoice(t, 0.18, 'noise', 0, 0, 0.1, 0.01, 2400, (Math.random() - 0.5) * 0.4);
        sfxVoice(t, 0.15, 'triangle', 420 * jitter, 760, 0.075, 0.01, 2200);
        break;
      case 'phaseDash':
        sfxVoice(t, 0.22, 'sine', 240, 820, 0.19, 0.008, 3400, 0, 0.35);
        sfxVoice(t, 0.17, 'noise', 0, 0, 0.16, 0.006, 3800);
        break;
      case 'warp':
        duckMusic(1.6, 0.25);
        // Rising lightspeed hyper-drive sweep + crystalline boom
        sfxVoice(t, 1.35, 'sawtooth', 82, 920, 0.24, 0.18, 3600, 0, 0.5);
        sfxVoice(t, 1.45, 'sine', 110, 440, 0.3, 0.14, 2400, 0, 0.45);
        sfxVoice(t + 0.1, 1.25, 'noise', 0, 0, 0.22, 0.25, 4200, 0, 0.4);
        sfxVoice(t + 1.18, 0.65, 'sine', 180, 32, 0.52, 0.006, 1200, 0, 0.35);
        [69, 76, 81, 88].forEach((n, i) =>
          sfxVoice(t + 1.18 + i * 0.04, 0.55, 'triangle', hz(n), hz(n), 0.13, 0.01, 4200, (i - 1.5) * 0.35, 0.55),
        );
        break;
      case 'nova':
        duckMusic(0.32, 0.4);
        sfxVoice(t, 0.72, 'sine', 190, 28, 0.54, 0.004, 1400);
        sfxVoice(t, 0.58, 'plasma', 880, 72, 0.32, 0.006, 4600, 0, 0.4);
        sfxVoice(t, 0.42, 'noise', 0, 0, 0.24, 0.008, 2800, 0, 0.3);
        [69, 76, 81, 88].forEach((n, i) =>
          sfxVoice(t + i * 0.03, 0.44, 'triangle', hz(n), hz(n + 12), 0.13, 0.006, 3800, (i - 1.5) * 0.3, 0.45),
        );
        break;
      case 'coin':
        sfxVoice(t, 0.08, 'sine', 1320 * jitter, 1760, 0.13, 0.002, 5200, (Math.random() - 0.5) * 0.25, 0.25);
        sfxVoice(t + 0.045, 0.12, 'triangle', 1760 * jitter, 2093, 0.1, 0.002, 5600, 0, 0.3);
        break;
      case 'overshield':
        [69, 73, 76, 81, 88].forEach((n, i) =>
          sfxVoice(t + i * 0.04, 0.42, 'triangle', hz(n), hz(n * 1.005), 0.17, 0.006, 4600, (i - 2) * 0.25, 0.48),
        );
        sfxVoice(t, 0.38, 'sine', 220, 660, 0.22, 0.02, 2400, 0, 0.4);
        break;
      case 'buy':
        if (!ctx || !volume) return;
        init();
        ctx.resume().catch(() => {});
        {
          const b = ctx.createGain();
          b.connect(sfxMaster);
          [69, 76, 81].forEach((n, i) =>
            sfxVoice(ctx.currentTime + i * 0.05, 0.22, 'triangle', hz(n), hz(n), 0.16, 0.004, 4000, 0, 0, b),
          );
          setTimeout(() => b.disconnect(), 500);
        }
        break;
      case 'shard': {
        const note = comboScale[Math.min(comboScale.length - 1, Math.max(0, Math.floor(detail)))];
        const f = hz(note);
        sfxVoice(t, 0.12, 'sine', f, f * 1.02, 0.1, 0.003, 3800, (Math.random() - 0.5) * 0.3, 0.3);
        break;
      }
      case 'upgrade':
        [69, 76, 81, 88, 93].forEach((n, i) =>
          sfxVoice(t + i * 0.055, 0.32, 'triangle', hz(n), hz(n), 0.15, 0.006, 3800, (i - 2) * 0.2, 0.4),
        );
        break;
      case 'warning':
        duckMusic(0.85, 0.35);
        for (let i = 0; i < 3; i++) {
          sfxVoice(t + i * 0.28, 0.22, 'sawtooth', 440, 310, 0.22, 0.01, 2000, 0, 0.35);
          sfxVoice(t + i * 0.28, 0.22, 'sine', 110, 82, 0.26, 0.01, 800);
        }
        break;
      case 'beam':
        sfxVoice(t, 0.5, 'sawtooth', 260, 180, 0.18, 0.02, 2600, 0, 0.35);
        sfxVoice(t, 0.48, 'noise', 0, 0, 0.14, 0.02, 3400);
        break;
      case 'megaLaser':
        // Seismic orbital Mega-Laser detonation: massive sub-bass drop + roaring plasma beam + harmonic overtones!
        duckMusic(0.85, 0.24);
        sfxVoice(t, 0.92, 'sine', 155, 30, 0.78, 0.004, 900, 0, 0.3);
        sfxVoice(t, 0.88, 'sawtooth', 110, 58, 0.42, 0.008, 3200, -0.22, 0.45);
        sfxVoice(t, 0.88, 'sawtooth', 165, 86, 0.36, 0.008, 3600, 0.22, 0.45);
        sfxVoice(t, 0.85, 'plasma', 680, 120, 0.38, 0.006, 4800, 0, 0.5);
        sfxVoice(t, 0.82, 'noise', 0, 0, 0.46, 0.01, 2800, 0, 0.42);
        break;
      case 'railLaser':
        // Crisp piercing sniper / railgun laser snap + hot plasma tail
        sfxVoice(t, 0.26, 'plasma', 1650, 260, 0.26, 0.002, 5600, 0, 0.32);
        sfxVoice(t, 0.24, 'sawtooth', 420, 110, 0.18, 0.002, 3800, 0, 0.28);
        sfxVoice(t, 0.18, 'noise', 0, 0, 0.2, 0.002, 4600);
        break;
      case 'zap':
        // Crackling high-voltage electric arc discharge!
        for (let i = 0; i < 3; i++) {
          const off = i * 0.042;
          sfxVoice(t + off, 0.09, 'sawtooth', 1240 + i * 310, 220, 0.17, 0.001, 5800, (i - 1) * 0.3, 0.22);
          sfxVoice(t + off, 0.075, 'noise', 0, 0, 0.22, 0.001, 5200, (1 - i) * 0.25, 0.18);
        }
        sfxVoice(t, 0.22, 'square', 195, 78, 0.16, 0.002, 2400, 0, 0.2);
        break;
      case 'minigun':
        // Snappy high-RPM rotary Gatling TRRRRRR tick-pop!
        sfxVoice(t, 0.045, 'sawtooth', 320 * jitter, 92, 0.115, 0.001, 2600, (Math.random() - 0.5) * 0.24);
        sfxVoice(t, 0.032, 'noise', 0, 0, 0.1, 0.001, 4400, (Math.random() - 0.5) * 0.24);
        break;
      case 'minigunOverheat':
        // Short pressurized steam-vent hiss as rotary barrels cool down
        sfxVoice(t, 0.32, 'noise', 0, 0, 0.16, 0.015, 3600, 0, 0.16);
        sfxVoice(t, 0.24, 'sawtooth', 240, 88, 0.09, 0.01, 1100);
        break;
      case 'vortex':
        // Deep gravitational singularity hum + sub-bass pull sweep
        sfxVoice(t, 0.72, 'sine', 64, 38, 0.32, 0.06, 260, 0, 0.12);
        sfxVoice(t, 0.65, 'sawtooth', 165, 62, 0.16, 0.05, 820, 0, 0.28);
        sfxVoice(t + 0.06, 0.45, 'plasma', 520, 140, 0.12, 0.04, 1800, 0, 0.24);
        break;
      case 'sawLaunch':
        // Metallic buzzing plasma chakram boomerang throw
        sfxVoice(t, 0.28, 'sawtooth', 780 * jitter, 240, 0.18, 0.004, 3600, 0, 0.26);
        sfxVoice(t, 0.22, 'square', 420 * jitter, 680, 0.12, 0.005, 2800);
        break;
      case 'mortarImpact':
        // Heavy orbital artillery strike thump + fiery crackle
        sfxVoice(t, 0.42, 'sine', 120, 32, 0.34, 0.003, 380);
        sfxVoice(t, 0.34, 'noise', 0, 0, 0.26, 0.004, 2400, 0, 0.22);
        sfxVoice(t, 0.26, 'sawtooth', 220, 56, 0.16, 0.004, 1200);
        break;
      case 'pulseRing':
        // Resonant expanding shock-ring wave
        sfxVoice(t, 0.48, 'plasma', 680, 160, 0.24, 0.008, 4200, 0, 0.3);
        sfxVoice(t, 0.42, 'sine', 190, 68, 0.26, 0.006, 620);
        break;
      case 'raider':
      case 'volley': {
        const heavy = name === 'volley';
        sfxVoice(
          t,
          heavy ? 0.34 : 0.19,
          'plasma',
          (heavy ? 315 : 610) * jitter,
          heavy ? 49 : 120,
          0.2,
          0.005,
          3400,
          0.16,
          0.22,
        );
        break;
      }
      case 'dash':
        sfxVoice(t, 0.24, 'sawtooth', 105, 540, 0.095, 0.024, 1550, 0.25, 0.25);
        sfxVoice(t, 0.18, 'noise', 0, 0, 0.12, 0.02, 1800);
        break;
      case 'impact': {
        // Escalating tactile hit feedback: tight kinetic thump + crisp armor tick whose pitch rises as target HP nears 0!
        const nowMs = performance.now();
        if (nowMs - (session.lastImpactMs || 0) < 28) break;
        session.lastImpactMs = nowMs;
        const dmgProg = Math.max(0, Math.min(1, Number(detail) || 0));
        const pitch = (1 + dmgProg * 0.48) * jitter;
        // Punchy low-mid kinetic body thump
        sfxVoice(t, 0.055, 'sine', 210 * pitch, 68, 0.16, 0.0015, 1200);
        // Crisp armor crack / metallic hitmarker transient
        sfxVoice(t, 0.068, 'plasma', 1360 * pitch, 310 * pitch, 0.145, 0.0015, 4800);
        sfxVoice(t, 0.042, 'noise', 0, 0, 0.085, 0.0015, 2900 + dmgProg * 1400);
        break;
      }
      case 'rock':
      case 'ship': {
        // Juicy kill-confirm crunch: sub-bass pop + crisp shatter snap + subtle combo-pitched harmonic spark!
        const comboStep = Math.min(comboScale.length - 1, Math.max(0, Math.floor(Number(detail) || 0)));
        sfxVoice(t, 0.11, 'plasma', 410 * jitter, 62, 0.25, 0.002, 3000);
        sfxVoice(t, 0.38, 'noise', 0, 0, 0.32, 0.004, name === 'rock' ? 1180 : 2700, -0.1, 0.22);
        sfxVoice(t, 0.28, 'sine', name === 'rock' ? 118 : 178, 32, 0.3, 0.004, 1050);
        if (name === 'ship') {
          sfxVoice(t + 0.012, 0.12, 'triangle', hz(comboScale[comboStep] + 12), hz(comboScale[comboStep] + 19), 0.11, 0.002, 4600, (Math.random() - 0.5) * 0.28, 0.18);
        }
        break;
      }
      case 'graze': {
        const note = comboScale[Math.min(comboScale.length - 1, Math.floor(detail) + 3)];
        sfxVoice(t, 0.09, 'sine', hz(note), hz(note + 5), 0.1, 0.003, 3400, (Math.random() - 0.5) * 0.4, 0.22);
        break;
      }
      case 'breach':
        duckMusic(0.25, 0.42);
        sfxVoice(t, 0.36, 'noise', 0, 0, 0.36, 0.004, 3400, 0, 0.35);
        sfxVoice(t, 0.42, 'plasma', 142, 40, 0.44, 0.004, 1900, 0, 0.3);
        sfxVoice(t + 0.08, 0.24, 'triangle', 640, 980, 0.16, 0.01, 2400, 0.22, 0.4);
        break;
      case 'overheat': {
        // Visceral thermal jam: heavy mechanical breech slam + scalding pressurized steam blowoff + turbine groan!
        const src = ctx.createBufferSource();
        src.buffer = noise;
        src.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 1.65;
        bp.frequency.setValueAtTime(4800, t);
        bp.frequency.exponentialRampToValueAtTime(920, t + 0.62);
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.42, t + 0.014);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.64);
        src.connect(bp).connect(env).connect(session.sfxBus);
        src.start(t);
        src.stop(t + 0.68);
        src.onended = () => {
          src.disconnect();
          bp.disconnect();
          env.disconnect();
        };
        // Heavy breech jam thud + metallic clunk
        sfxVoice(t, 0.19, 'sine', 165, 42, 0.46, 0.003, 720, 0, 0.15);
        sfxVoice(t, 0.05, 'noise', 0, 0, 0.28, 0.002, 2200, 0, 0.1);
        // Dark power-down turbine groan (zero beepy square chirps!)
        sfxVoice(t + 0.015, 0.46, 'sawtooth', 260, 56, 0.19, 0.008, 1100, 0, 0.2);
        break;
      }
      case 'heatWarn':
        sfxVoice(t, 0.045, 'triangle', 920 + detail * 240, 760 + detail * 180, 0.08, 0.002, 3400, 0, 0.08);
        break;
      case 'coolReady':
        // Unmistakable "De-Heated / Weapons Online" release: cryo shutoff puff + bolt re-lock + bright crystal fifth chime!
        sfxVoice(t, 0.08, 'noise', 0, 0, 0.22, 0.002, 4600, 0, 0.18);
        sfxVoice(t, 0.055, 'triangle', 220, 92, 0.24, 0.002, 1400, 0, 0.1);
        sfxVoice(t + 0.035, 0.17, 'triangle', 784, 792, 0.24, 0.003, 5200, -0.18, 0.3);
        sfxVoice(t + 0.105, 0.26, 'triangle', 1174.66, 1182, 0.28, 0.003, 5800, 0.18, 0.38);
        sfxVoice(t + 0.105, 0.22, 'sine', 1567.98, 1567.98, 0.14, 0.004, 6200, 0, 0.35);
        break;
      case 'rapidFire':
        // Energetic turbo spin-up + bright emerald speed-boost chord!
        sfxVoice(t, 0.24, 'noise', 0, 0, 0.2, 0.015, 3800, 0, 0.2);
        sfxVoice(t, 0.28, 'sawtooth', 180, 520, 0.16, 0.01, 2800, 0, 0.25);
        [76, 81, 88].forEach((n, i) =>
          sfxVoice(t + i * 0.045, 0.22, 'triangle', hz(n), hz(n) * 1.015, 0.16, 0.004, 4800, (i - 1) * 0.22, 0.35),
        );
        break;
      case 'perfectVent':
        // Crisp active-cooling flush: airy frost hiss + triumphant rising harmonic chime!
        sfxVoice(t, 0.24, 'noise', 0, 0, 0.26, 0.003, 5200, 0, 0.25);
        [74, 81, 86, 93].forEach((n, i) =>
          sfxVoice(t + i * 0.032, 0.22, 'triangle', hz(n), hz(n) * 1.02, 0.17, 0.003, 4600, (i - 1.5) * 0.2, 0.35),
        );
        break;
      case 'ventFail':
        sfxVoice(t, 0.16, 'sawtooth', 165, 92, 0.22, 0.003, 920, 0, 0.1);
        sfxVoice(t + 0.06, 0.14, 'square', 130, 82, 0.16, 0.003, 780, 0, 0.1);
        break;
      case 'sniperLock':
        sfxVoice(t, 0.075, 'sine', 1320, 1760, 0.13, 0.002, 4800, 0, 0.15);
        break;
      case 'blink':
        // Crisp phase-warp teleport zip
        sfxVoice(t, 0.16, 'plasma', 260, 1480, 0.18, 0.004, 4200, 0, 0.25);
        sfxVoice(t, 0.11, 'noise', 0, 0, 0.14, 0.003, 3800, 0, 0.2);
        break;
      case 'gravity':
        // Deep cosmic gravitational well implosion hum
        sfxVoice(t, 0.65, 'sine', 145, 42, 0.42, 0.04, 650, 0, 0.35);
        sfxVoice(t + 0.04, 0.55, 'sawtooth', 96, 62, 0.16, 0.05, 820, 0, 0.35);
        break;
      case 'cluster':
        // Heavy mortar thump / cluster burst
        sfxVoice(t, 0.2, 'sine', 190, 62, 0.28, 0.004, 980, 0, 0.2);
        sfxVoice(t, 0.14, 'noise', 0, 0, 0.16, 0.004, 2100, 0, 0.2);
        break;
      case 'emp':
        // Industrial electric discharge pulse
        sfxVoice(t, 0.34, 'sawtooth', 520, 95, 0.2, 0.005, 2800, 0, 0.3);
        sfxVoice(t, 0.22, 'noise', 0, 0, 0.2, 0.004, 4200, 0, 0.25);
        break;
      case 'victory':
        // Triumphant heroic brass fanfare when a Flagship collapses!
        duckMusic(0.32, 0.7);
        [
          [0, 0.16, 62],
          [0.11, 0.16, 69],
          [0.22, 0.18, 74],
          [0.34, 0.45, 78],
          [0.34, 0.45, 81],
        ].forEach(([off, dur, note], i) => {
          sfxVoice(t + off, dur, 'sawtooth', hz(note), hz(note), 0.14, 0.008, 3200, (i % 2 ? 0.22 : -0.22), 0.45);
          sfxVoice(t + off, dur, 'triangle', hz(note + 12), hz(note + 12), 0.09, 0.01, 4200, 0, 0.35);
        });
        break;
      case 'warpExit':
        // Deep cinematic hyperspace arrival bass boom
        sfxVoice(t, 0.55, 'sine', 120, 32, 0.58, 0.005, 600, 0, 0.25);
        sfxVoice(t, 0.35, 'noise', 0, 0, 0.28, 0.01, 1600, 0, 0.35);
        break;
      case 'shield': {
        // Shield hit: music duck + energy shatter + warning chirp (extra drop when shield hits 0!)
        const broke = detail <= 0;
        duckMusic(0.32, 0.3);
        sfxVoice(t, 0.28, 'sine', 185, 42, 0.66, 0.002, 1100, 0, 0.2);
        sfxVoice(t, 0.22, 'noise', 0, 0, 0.48, 0.002, 3200, 0, 0.3);
        sfxVoice(t, 0.28, 'plasma', 860, 140, 0.44, 0.002, 4600, 0, 0.35);
        sfxVoice(t + 0.03, 0.16, 'triangle', 580, broke ? 190 : 320, 0.26, 0.004, 2600, -0.22, 0.25);
        if (broke) {
          sfxVoice(t + 0.14, 0.26, 'sawtooth', 390, 140, 0.28, 0.004, 2200, 0.22, 0.35);
        }
        break;
      }
      case 'hull': {
        // Direct red hull hit: heavy metallic crunch + deep sub thud + urgent red-alert alarm!
        const critical = detail <= 1;
        duckMusic(0.42, 0.22);
        sfxVoice(t, 0.38, 'sine', 165, 28, 0.82, 0.002, 800, 0, 0.2);
        sfxVoice(t, 0.3, 'noise', 0, 0, 0.68, 0.002, 1850, 0, 0.3);
        sfxVoice(t, 0.24, 'square', 220, 68, 0.38, 0.002, 1400, 0, 0.25);
        sfxVoice(t + 0.04, 0.16, 'sawtooth', 620, 310, 0.3, 0.004, 2800, -0.25, 0.25);
        sfxVoice(t + 0.18, 0.18, 'sawtooth', critical ? 740 : 480, critical ? 480 : 240, 0.32, 0.004, 3000, 0.25, 0.3);
        if (critical) {
          sfxVoice(t + 0.33, 0.2, 'square', 740, 480, 0.28, 0.004, 2800, 0, 0.25);
        }
        break;
      }
    }
  }

  function uiBuy() {
    if (!volume || sfxMuted || sfxVolume <= 0 || !init()) return;
    ctx.resume().catch(() => {});
    const b = ctx.createGain();
    b.connect(sfxMaster);
    const t = ctx.currentTime;
    [69, 76, 81, 88].forEach((n, i) =>
      sfxVoice(t + i * 0.045, 0.24, 'triangle', hz(n), hz(n), 0.16, 0.004, 4200, (i - 1.5) * 0.2, 0, b),
    );
    setTimeout(() => b.disconnect(), 600);
  }

  // A second selection fades out the previous mechanism, including its queued
  // clicks. All cues run through the player's effects gain and mute controls.
  const cueChannels = new Map();
  function cue(channel, duration) {
    if (!volume || sfxMuted || sfxVolume <= 0 || !init()) return null;
    ctx.resume().catch(() => {});
    const t = ctx.currentTime;
    const old = cueChannels.get(channel);
    if (old) old.gain.setTargetAtTime(0, t, 0.012);
    const bus = ctx.createGain();
    bus.connect(sfxMaster);
    cueChannels.set(channel, bus);
    setTimeout(() => {
      if (cueChannels.get(channel) === bus) cueChannels.delete(channel);
      bus.disconnect();
    }, duration * 1000 + 120);
    return (delay, len, shape, from, to, level, cutoff, pan = 0, attack = .002) =>
      sfxVoice(t + delay, len, shape, from, to, level, attack, cutoff, pan, 0, bus);
  }

  function uiInstall(part, id) {
    const play = cue('install', .62);
    if (!play) return;
    const pitch = [1.12, 1, .93, .86][id] || 1;
    const latch = (at, pan, base) => {
      const f = base * pitch;
      play(at, .11, 'triangle', f * 1.65, f * .46, .25, 1100, pan);
      play(at, .064, 'noise', 0, 0, .32, 2300 * pitch, pan);
      play(at + .016, .12, 'sine', f * 5.82, f * 5.77, .057, 4400, pan);
      play(at + .03, .055, 'noise', 0, 0, .17, 5600, pan);
    };
    play(0, .18, 'noise', 0, 0, .17, 1900, -.14, .038);
    if (part === 'wings') {
      play(0, .16, 'triangle', 230, 520, .095, 1100, 0, .06);
      latch(.094, -.62, 188);
      latch(.156, .62, 180);
    } else if (part === 'engine') {
      latch(.065, 0, 128);
      play(.08, .46, 'sine', 54, 139 * pitch, .26, 600, 0, .095);
      play(.09, .36, 'triangle', 114, 330 * pitch, .13, 1000, .17, .11);
      play(.1, .39, 'noise', 0, 0, .16, 1200, -.15, .1);
    } else {
      play(.005, .17, 'sawtooth', 85, 54, .095, 500, 0, .042);
      latch(.09, -.14, 138);
      play(.1, .3, 'sine', 122, 45, .33, 540);
      play(.162, .085, 'noise', 0, 0, .18, 1160, .24);
    }
  }

  function overclockOn() {
    const play = cue('clock', 1.15);
    if (!play) return;
    // A mechanical detent, rising twin turbines and a resolving fifth.
    play(0, .073, 'noise', 0, 0, .27, 3800);
    play(0, .16, 'triangle', 224, 65, .28, 960);
    for (const side of [-1, 1]) {
      play(.017, .42, 'triangle', 68 + side, 294 + side * 2, .17, 1800, side * .41, .235);
      play(.04, .38, 'noise', 0, 0, .13, 3200, side * .55, .21);
    }
    play(.225, .52, 'sine', 132, 42, .38, 530);
    play(.235, .45, 'plasma', 146.83, 147, .15, 1800, -.11);
    play(.255, .38, 'noise', 0, 0, .21, 1300, .12);
    play(.266, .56, 'triangle', 440, 440, .102, 2400, .32, .014);
    play(.316, .66, 'sine', 587.33, 587.33, .084, 2200, -.32, .012);
    play(.415, .55, 'sine', 880, 880, .036, 3200, .48);
  }

  function overclockOff() {
    const play = cue('clock', .56);
    if (!play) return;
    play(0, .08, 'noise', 0, 0, .22, 2200);
    play(.012, .35, 'triangle', 294, 69, .18, 1220, -.16, .015);
    play(.03, .38, 'noise', 0, 0, .17, 1650, .16, .06);
    play(.14, .21, 'sine', 147, 51, .26, 620);
  }

  function uiClick() {
    if (!volume || sfxMuted || sfxVolume <= 0 || !init()) return;
    ctx.resume().catch(() => {});
    const b = ctx.createGain();
    b.connect(sfxMaster);
    const t = ctx.currentTime;
    sfxVoice(t, 0.055, 'triangle', 640, 920, 0.14, 0.002, 4200, 0, 0, b);
    sfxVoice(t, 0.025, 'noise', 0, 0, 0.09, 0.001, 4800, 0, 0, b);
    setTimeout(() => b.disconnect(), 220);
  }

  function uiClose() {
    if (!volume || sfxMuted || sfxVolume <= 0 || !init()) return;
    ctx.resume().catch(() => {});
    const b = ctx.createGain();
    b.connect(sfxMaster);
    const t = ctx.currentTime;
    sfxVoice(t, 0.075, 'triangle', 520, 290, 0.14, 0.002, 2800, 0, 0, b);
    setTimeout(() => b.disconnect(), 240);
  }

  function uiLaunch(overclock = false) {
    if (!volume || sfxMuted || sfxVolume <= 0 || !init()) return;
    ctx.resume().catch(() => {});
    const b = ctx.createGain();
    b.connect(sfxMaster);
    const t = ctx.currentTime;
    if (overclock) {
      sfxVoice(t, 0.28, 'sawtooth', 98, 220, 0.24, 0.005, 2400, 0, 0, b);
      sfxVoice(t, 0.24, 'sine', 165, 58, 0.42, 0.003, 900, 0, 0, b);
      sfxVoice(t + 0.04, 0.22, 'plasma', 440, 880, 0.16, 0.005, 4200, 0, 0, b);
    } else {
      sfxVoice(t, 0.22, 'sine', 220, 440, 0.22, 0.004, 2400, 0, 0, b);
      sfxVoice(t + 0.03, 0.2, 'triangle', 523.25, 783.99, 0.18, 0.004, 4200, 0.15, 0, b);
      sfxVoice(t, 0.16, 'noise', 0, 0, 0.14, 0.006, 2600, 0, 0, b);
    }
    setTimeout(() => b.disconnect(), 480);
  }

  function uiRefund() {
    if (!volume || sfxMuted || sfxVolume <= 0 || !init()) return;
    ctx.resume().catch(() => {});
    const b = ctx.createGain();
    b.connect(sfxMaster);
    const t = ctx.currentTime;
    [81, 76, 72, 79].forEach((n, i) =>
      sfxVoice(t + i * 0.04, 0.14, 'triangle', hz(n), hz(n) * 0.98, 0.15, 0.003, 3600, (i - 1.5) * 0.18, 0, b),
    );
    setTimeout(() => b.disconnect(), 450);
  }

  // Realistic mechanical / propulsion spacecraft SFX for each playable ship (zero musical bee-boops!)
  function uiShip(rig = 'kestrel') {
    if (!volume || sfxMuted || sfxVolume <= 0 || !init()) return;
    ctx.resume().catch(() => {});
    const bus = ctx.createGain();
    bus.gain.value = 0.88;
    bus.connect(sfxMaster);
    const t = ctx.currentTime;
    const tempNodes = [bus];

    const sweptNoise = (start, dur, type, f0, f1, q, peak, atk = 0.015, panStart = 0, panEnd = panStart) => {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      src.loop = true;
      const flt = ctx.createBiquadFilter();
      flt.type = type;
      flt.Q.value = q;
      flt.frequency.setValueAtTime(Math.max(40, f0), start);
      flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), start + dur);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + atk);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      const pan = ctx.createStereoPanner();
      pan.pan.setValueAtTime(panStart, start);
      if (panEnd !== panStart) pan.pan.linearRampToValueAtTime(panEnd, start + dur);
      src.connect(flt).connect(env).connect(pan).connect(bus);
      src.start(start);
      src.stop(start + dur + 0.03);
      tempNodes.push(src, flt, env, pan);
    };

    const mechOsc = (start, dur, waveType, f0, f1, fltType, c0, c1, q, peak, atk = 0.006, panVal = 0) => {
      const osc = ctx.createOscillator();
      osc.type = waveType;
      osc.frequency.setValueAtTime(Math.max(22, f0), start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(22, f1), start + dur);
      const flt = ctx.createBiquadFilter();
      flt.type = fltType;
      flt.Q.value = q;
      flt.frequency.setValueAtTime(Math.max(50, c0), start);
      flt.frequency.exponentialRampToValueAtTime(Math.max(50, c1), start + dur);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + atk);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      const pan = ctx.createStereoPanner();
      pan.pan.value = panVal;
      osc.connect(flt).connect(env).connect(pan).connect(bus);
      osc.start(start);
      osc.stop(start + dur + 0.03);
      tempNodes.push(osc, flt, env, pan);
    };

    if (rig === 'falcon') {
      // FALCON (Striker Jet): Fast twin-afterburner flyby whoosh + crisp pneumatic wing-flap snaps
      sweptNoise(t, 0.34, 'bandpass', 240, 1950, 1.35, 0.34, 0.055, -0.45, 0.45);
      sweptNoise(t + 0.09, 0.28, 'bandpass', 1700, 420, 1.2, 0.24, 0.03, 0.25, -0.15);
      sweptNoise(t + 0.02, 0.16, 'highpass', 3200, 1600, 0.7, 0.14, 0.025, 0.15, 0.35);
      // Twin hydraulic vane lock snaps (pure mechanical impulse)
      sweptNoise(t + 0.01, 0.028, 'bandpass', 2600, 1900, 3.2, 0.28, 0.002, -0.2);
      mechOsc(t + 0.01, 0.045, 'triangle', 165, 58, 'lowpass', 720, 180, 1.0, 0.28, 0.002, -0.18);
      sweptNoise(t + 0.068, 0.024, 'bandpass', 3100, 2200, 3.6, 0.24, 0.002, 0.22);
      mechOsc(t + 0.068, 0.04, 'triangle', 195, 72, 'lowpass', 820, 220, 1.0, 0.22, 0.002, 0.2);
    } else if (rig === 'aegis') {
      // AEGIS (Heavy Armored Cruiser): 500-ton hydraulic bulkhead clamp + deep heavy reactor rumble + pressure hiss
      // Seismic sub-bass hull thump
      mechOsc(t, 0.32, 'sine', 96, 33, 'lowpass', 260, 85, 0.8, 0.56, 0.004, 0);
      // Deep detuned armored reactor growl (dark lowpass — heavy steel warship rumble)
      mechOsc(t + 0.015, 0.42, 'sawtooth', 52, 62, 'lowpass', 460, 155, 2.2, 0.22, 0.035, -0.25);
      mechOsc(t + 0.015, 0.42, 'sawtooth', 53.6, 63.8, 'lowpass', 440, 145, 2.2, 0.2, 0.035, 0.25);
      // Pneumatic bulkhead pressure vent hiss
      sweptNoise(t + 0.018, 0.22, 'bandpass', 1500, 420, 1.5, 0.26, 0.012, 0, 0);
      // Heavy steel deadbolt lock clunk
      mechOsc(t + 0.09, 0.075, 'triangle', 148, 48, 'lowpass', 620, 140, 1.2, 0.34, 0.002, 0);
      sweptNoise(t + 0.09, 0.045, 'bandpass', 980, 480, 2.6, 0.24, 0.002, 0);
    } else {
      // KESTREL (Rail-Lance Interceptor): Sleek precision jet-turbine intake spool-up + magnetic rail breech lock
      // Resonant turbine spool sweeping up through intake
      sweptNoise(t, 0.32, 'bandpass', 340, 2850, 5.2, 0.28, 0.06, -0.18, 0.18);
      sweptNoise(t + 0.02, 0.26, 'bandpass', 680, 1450, 1.4, 0.17, 0.04, 0.12, -0.12);
      // Subtle low-mid electromagnetic railgun coil whine (filtered sawtooth, mechanical not melodic)
      mechOsc(t + 0.01, 0.28, 'sawtooth', 128, 290, 'bandpass', 360, 1280, 3.8, 0.16, 0.04, 0);
      mechOsc(t + 0.01, 0.28, 'sawtooth', 130.5, 294, 'bandpass', 380, 1320, 3.6, 0.13, 0.04, 0.15);
      // Crisp titanium breech snap-lock at end of spool
      sweptNoise(t + 0.14, 0.032, 'bandpass', 3600, 1800, 2.8, 0.26, 0.002, 0);
      mechOsc(t + 0.14, 0.055, 'triangle', 220, 74, 'lowpass', 900, 200, 1.0, 0.26, 0.002, 0);
    }

    setTimeout(() => {
      for (const n of tempNodes) {
        try {
          n.disconnect();
        } catch {}
      }
    }, 620);
  }

  // Distinct live test-fire weapon previews inside Ship Forge (plays without needing an active gameplay session!)
  function uiWeaponPreview(kind = 'kestrel') {
    if (!volume || sfxMuted || sfxVolume <= 0 || !init()) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const t = ctx.currentTime;
    const tempNodes = [];

    const tone = (start, len, type, f0, f1, cut0, cut1, lvl, panVal = 0) => {
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const pan = ctx.createStereoPanner();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, f1), start + len);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(cut0, start);
      filt.frequency.exponentialRampToValueAtTime(Math.max(80, cut1), start + len);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(lvl, start + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + len);
      pan.pan.value = panVal;
      osc.connect(filt).connect(gain).connect(pan).connect(sfxMaster);
      osc.start(start);
      osc.stop(start + len + 0.02);
      tempNodes.push(osc, filt, gain, pan);
    };

    const burstNoise = (start, len, f0, f1, q, lvl, panVal = 0) => {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const filt = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const pan = ctx.createStereoPanner();
      filt.type = 'bandpass';
      filt.Q.value = q;
      filt.frequency.setValueAtTime(f0, start);
      filt.frequency.exponentialRampToValueAtTime(Math.max(90, f1), start + len);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(lvl, start + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + len);
      pan.pan.value = panVal;
      src.connect(filt).connect(gain).connect(pan).connect(sfxMaster);
      src.start(start);
      src.stop(start + len + 0.02);
      tempNodes.push(src, filt, gain, pan);
    };

    if (kind === 'aegis') {
      // Heavy Tri-Plasma blast: deep punchy sub + resonant plasma roar
      tone(t, 0.18, 'sine', 240, 48, 900, 140, 0.42, 0);
      tone(t, 0.16, 'sawtooth', 720, 115, 3600, 420, 0.24, -0.18);
      tone(t + 0.012, 0.16, 'sawtooth', 680, 108, 3400, 380, 0.22, 0.18);
      burstNoise(t, 0.11, 1600, 380, 1.4, 0.22, 0);
    } else if (kind === 'falcon') {
      // Fast needle fire + twin whistling seeker rocket ignition!
      tone(t, 0.08, 'triangle', 1080, 220, 4600, 900, 0.24, -0.1);
      tone(t, 0.06, 'sine', 240, 68, 1800, 300, 0.2, 0.1);
      burstNoise(t + 0.02, 0.22, 900, 3200, 1.8, 0.22, -0.25);
      burstNoise(t + 0.035, 0.22, 950, 3400, 1.8, 0.22, 0.25);
      tone(t + 0.025, 0.18, 'triangle', 420, 940, 3200, 4200, 0.14, 0);
    } else if (kind === 'pulse') {
      // Crisp double-tap Pulse Twin salvo
      for (const off of [0, 0.115]) {
        tone(t + off, 0.085, 'sawtooth', 980, 185, 4200, 750, 0.2, off ? 0.12 : -0.12);
        tone(t + off, 0.055, 'sine', 220, 66, 1600, 320, 0.22, 0);
      }
    } else {
      // Piercing Rail-Lance high-velocity electromagnetic crack
      tone(t, 0.12, 'sawtooth', 1420, 290, 5600, 920, 0.24, 0);
      tone(t, 0.09, 'sine', 380, 92, 2400, 340, 0.3, 0);
      burstNoise(t, 0.075, 4200, 1100, 2.2, 0.24, 0);
    }

    setTimeout(() => {
      for (const n of tempNodes) {
        try {
          n.disconnect();
        } catch {}
      }
    }, 520);
  }

  // Subtle, lush orbital synth-pad ambient suites for Main Menu (rotates across 3 distinct suites!)
  let ambientTimer = 0;
  let ambientBus = null;
  let ambientStep = 0;

  function stopAmbient() {
    clearInterval(ambientTimer);
    ambientTimer = 0;
    if (ambientBus && ctx) {
      const bus = ambientBus;
      ambientBus = null;
      const now = ctx.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), now);
      bus.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      setTimeout(() => bus.disconnect(), 450);
    }
  }

  function playAmbientBar() {
    if (!ambientBus || !ctx || session || !volume || musicMuted || musicVolume <= 0) return;
    const suite = AMBIENT_SUITES[ambientSuiteIndex % AMBIENT_SUITES.length];
    const chord = suite.chords[ambientStep++ % suite.chords.length];
    const t = ctx.currentTime + 0.05;
    chord.forEach((n, i) => {
      sfxVoice(
        t + i * 0.07,
        4.7,
        i === 0 ? 'sine' : i === 1 ? 'sawtooth' : 'triangle',
        hz(n),
        hz(n) * (i % 2 ? 1.003 : 0.997),
        i === 0 ? 0.28 : i === 1 ? 0.085 : 0.145,
        0.75,
        i === 1 ? 820 : 1750 + i * 260,
        (i - 2) * 0.3,
        0,
        ambientBus,
      );
    });
    // Gentle crystalline orbital arpeggio shimmer over the warm pad!
    [0, 1.05, 2.1, 3.15].forEach((off, idx) => {
      const note = chord[(idx + 2) % chord.length] + 12;
      sfxVoice(t + off + 0.25, 1.25, 'triangle', hz(note), hz(note) * 1.002, 0.085, 0.04, 3200, (idx % 2 ? 0.36 : -0.36), 0, ambientBus);
    });
  }

  function startAmbient() {
    if (ambientTimer || session || !volume || musicMuted || musicVolume <= 0 || !init()) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (!session && !ambientTimer) startAmbient();
      }).catch(() => {});
      return;
    }
    const suite = AMBIENT_SUITES[ambientSuiteIndex % AMBIENT_SUITES.length];
    ambientBus = ctx.createGain();
    ambientBus.gain.setValueAtTime(0.0001, ctx.currentTime);
    ambientBus.gain.exponentialRampToValueAtTime(0.78, ctx.currentTime + 0.85);
    ambientBus.connect(musicMaster);
    playAmbientBar();
    ambientTimer = setInterval(playAmbientBar, suite.interval || 4400);
  }

  function applyBossTrack(rank) {
    if (rank) {
      const idx = bossOrder[(rank - 1 + manualBossOffset) % bossOrder.length];
      const base = BOSS_SCORES[idx];
      bossSpec = {
        ...base,
        bpm: Math.min(176, base.bpm + Math.floor((rank - 1) / BOSS_SCORES.length) * 4),
      };
    } else {
      bossSpec = null;
    }
  }

  return {
    start() {
      inRunTrack = true;
      stopAmbient();
      start();
    },
    stop,
    startAmbient,
    stopAmbient,
    death,
    effect,
    uiBuy,
    uiClick,
    uiClose,
    uiLaunch,
    uiRefund,
    uiShip,
    uiInstall,
    uiWeaponPreview,
    overclockOn,
    overclockOff,
    shuffleRun(seed = Date.now()) {
      waveOrder = shuffleIndices(SECTOR_SCORES.length, seed * 13 + 7);
      bossOrder = shuffleIndices(BOSS_SCORES.length, seed * 29 + 19);
      manualTrackOffset = 0;
      manualBossOffset = 0;
      ambientSuiteIndex = (ambientSuiteIndex + 1) % AMBIENT_SUITES.length;
    },
    nextTrack() {
      if (bossSpec) {
        manualBossOffset++;
        applyBossTrack(bossRank);
        beat = 0;
        if (session && ctx) {
          session.delayNode.delayTime.setTargetAtTime(currentStepLen() * 3, ctx.currentTime, 0.05);
        }
      } else if (session || inRunTrack) {
        manualTrackOffset++;
        beat = 0;
        if (session && ctx) {
          session.delayNode.delayTime.setTargetAtTime(currentStepLen() * 3, ctx.currentTime, 0.05);
        }
      } else {
        ambientSuiteIndex = (ambientSuiteIndex + 1) % AMBIENT_SUITES.length;
        ambientStep = 0;
        if (ambientTimer) {
          stopAmbient();
          startAmbient();
        }
      }
      return this.getTrackInfo();
    },
    getTrackInfo() {
      if (bossSpec) {
        return { title: bossSpec.title, genre: bossSpec.genre, bpm: bossSpec.bpm + (bossFinalPhase ? 9 : 0), kind: 'boss' };
      }
      if (session || inRunTrack) {
        const s = activeSectorSpec();
        return { title: s.title, genre: s.genre, bpm: s.bpm, kind: 'wave' };
      }
      const amb = AMBIENT_SUITES[ambientSuiteIndex % AMBIENT_SUITES.length];
      return { title: amb.title, genre: 'Orbital Ambient', bpm: 0, kind: 'ambient' };
    },
    get catalogSize() {
      return { waves: SECTOR_SCORES.length, bosses: BOSS_SCORES.length, ambient: AMBIENT_SUITES.length };
    },
    setWave(value) {
      wave = value;
      const nextTrack = Math.max(0, Math.floor((value || 1) - 1));
      if (nextTrack !== sector) {
        sector = nextTrack;
        if (session && !bossSpec) {
          beat = 0;
          session.delayNode.delayTime.setTargetAtTime(currentStepLen() * 3, ctx.currentTime, 0.05);
        }
      }
    },
    setSector(index) {
      const next = Math.max(0, Math.floor(index || 0) * 2);
      if (next === sector) return;
      sector = next;
      if (session && !bossSpec) {
        beat = 0;
        session.delayNode.delayTime.setTargetAtTime(currentStepLen() * 3, ctx.currentTime, 0.05);
      }
    },
    setIntensity(value) {
      intensity = Math.max(0, Math.min(1, value));
    },
    setBossPhase(isFinal = false) {
      bossFinalPhase = Boolean(isFinal);
    },
    setBoss(rank) {
      const playing = Boolean(session);
      if (playing) stop();
      bossRank = rank || 0;
      bossFinalPhase = false;
      applyBossTrack(rank);
      beat = 0;
      if (playing) start();
    },
    rewind() {
      inRunTrack = false;
      bossRank = 0;
      bossSpec = null;
      bossFinalPhase = false;
      sector = 0;
      intensity = 0;
      beat = 0;
    },
    get volume() {
      return volume;
    },
    setVolume(value) {
      volume = Math.max(0, Math.min(100, value));
      if (master) master.gain.setTargetAtTime((volume / 100) * 0.9, ctx.currentTime, 0.018);
      if (volume > 0 && !session && !ambientTimer && !musicMuted && musicVolume > 0) startAmbient();
      try {
        localStorage.setItem('low-orbit-volume', String(volume));
      } catch {}
    },
    get musicVolume() {
      return musicVolume;
    },
    setMusicVolume(value) {
      musicVolume = Math.max(0, Math.min(100, value));
      if (musicMaster && ctx) musicMaster.gain.setTargetAtTime(targetMusicGain(), ctx.currentTime, 0.02);
      if (!musicMuted && musicVolume > 0 && !session && !ambientTimer && volume > 0) startAmbient();
      if (musicVolume <= 0) stopAmbient();
      try {
        localStorage.setItem('low-orbit-music-volume', String(musicVolume));
      } catch {}
    },
    get musicMuted() {
      return musicMuted;
    },
    setMusicMuted(muted) {
      musicMuted = Boolean(muted);
      if (musicMaster && ctx) musicMaster.gain.setTargetAtTime(targetMusicGain(), ctx.currentTime, 0.02);
      if (musicMuted) {
        stopAmbient();
      } else if (!session && volume > 0 && musicVolume > 0) {
        startAmbient();
      }
      try {
        localStorage.setItem('low-orbit-music-muted', musicMuted ? '1' : '0');
      } catch {}
    },
    get sfxVolume() {
      return sfxVolume;
    },
    setSfxVolume(value) {
      sfxVolume = Math.max(0, Math.min(100, value));
      if (sfxMaster && ctx) sfxMaster.gain.setTargetAtTime(targetSfxGain(), ctx.currentTime, 0.02);
      try {
        localStorage.setItem('low-orbit-sfx-volume', String(sfxVolume));
      } catch {}
    },
    get sfxMuted() {
      return sfxMuted;
    },
    setSfxMuted(muted) {
      sfxMuted = Boolean(muted);
      if (sfxMaster && ctx) sfxMaster.gain.setTargetAtTime(targetSfxGain(), ctx.currentTime, 0.02);
      try {
        localStorage.setItem('low-orbit-sfx-muted', sfxMuted ? '1' : '0');
      } catch {}
    },
  };
}
