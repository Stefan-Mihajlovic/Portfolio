// Menu sounds share one short, filtered room return. Dry signals retain their
// stereo position through the same effects mixer as the rest of the game.
export function createMenuAudio(ctx, output, noise, impulse) {
  const room = ctx.createConvolver();
  room.buffer = impulse;
  const highPass = ctx.createBiquadFilter();
  highPass.type = 'highpass';
  highPass.frequency.value = 320;
  const wet = ctx.createGain();
  wet.gain.value = .13;
  room.connect(highPass).connect(wet).connect(output);

  const channels = new Map();
  function fade(...names) {
    for (const name of names) {
      const old = channels.get(name);
      if (old) old.gain.setTargetAtTime(0, ctx.currentTime, .009);
    }
  }

  // Values are evenly spaced over the voice. Pitch and filter motion use
  // logarithmic sweeps, while pan moves linearly.
  function sweep(param, values, t, duration, linear = false) {
    if (!Array.isArray(values)) {
      param.value = values;
      return;
    }
    param.setValueAtTime(values[0], t);
    for (let i = 1; i < values.length; i++) {
      const at = t + duration * i / (values.length - 1);
      if (linear) param.linearRampToValueAtTime(values[i], at);
      else param.exponentialRampToValueAtTime(values[i], at);
    }
  }

  function cue(name) {
    fade(name);
    const start = ctx.currentTime;
    const bus = ctx.createGain();
    bus.connect(output);
    bus.connect(room);
    channels.set(name, bus);
    let active = 0;

    function layer(at, len, shape, pitch, level, pan, attack, cutoff, q = .7) {
      const t = start + at;
      const air = shape === 'noise';
      const source = air ? ctx.createBufferSource() : ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      if (air) {
        source.buffer = noise;
        source.loop = true;
        filter.type = 'bandpass';
      } else {
        source.type = shape;
        sweep(source.frequency, pitch, t, len);
      }
      filter.Q.value = q;
      sweep(filter.frequency, cutoff, t, len);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(level, t + attack);
      const decay = len - attack;
      gain.gain.linearRampToValueAtTime(level * .6, t + attack + decay * .21);
      gain.gain.exponentialRampToValueAtTime(.0001, t + len);
      const stereo = ctx.createStereoPanner();
      sweep(stereo.pan, pan, t, len, true);
      source.connect(filter).connect(gain).connect(stereo).connect(bus);
      active++;
      source.onended = () => {
        source.disconnect();
        filter.disconnect();
        gain.disconnect();
        stereo.disconnect();
        if (--active === 0) {
          if (channels.get(name) === bus) channels.delete(name);
          bus.disconnect();
        }
      };
      if (air) source.start(t, Math.random() * noise.duration);
      else source.start(t);
      source.stop(t + len);
    }

    const tone = (at, len, pitch, level, pan = 0, attack = .003, shape = 'sine', cutoff = 3800) =>
      layer(at, len, shape, pitch, level, pan, attack, cutoff);
    const air = (at, len, cutoff, level, pan = 0, attack = .002, q = .85) =>
      layer(at, len, 'noise', null, level, pan, attack, cutoff, q);

    function lock(at, pitch = 185, weight = 1, pan = 0) {
      tone(at, .095, [pitch * 1.95, pitch * .62, pitch * .5], .21 * weight, pan, .002, 'triangle', 1450);
      air(at, .048, [3400, 950], .26 * weight, pan);
      tone(at + .012, .085, pitch * 4.04, .046 * weight, pan);
      air(at + .016, .044, [5100, 1700], .12 * weight, pan);
    }

    function glass(at, f, level, pan) {
      tone(at, .42, f, level, pan, .006);
      tone(at, .24, f * 2.01, level * .32, pan);
      tone(at, .092, f * 3.68, level * .14, pan, .002, 'sine', 6500);
    }
    return { tone, air, lock, glass };
  }

  const driveNotes = [123.47, 110, 146.83, 98];
  function engineNote(rig, drive) {
    if (rig === 'aegis') return 98;
    if (rig === 'falcon') return 130.81;
    if (rig === 'custom') return driveNotes[drive] ?? 123.47;
    return 110;
  }

  function select(rig, drive) {
    const { tone } = cue('select');
    const f = engineNote(rig, drive);
    // Soft key contact, with just enough upper harmonics for small speakers.
    tone(0, .083, [f * 2.5, f * 1.7], .108, 0, .003, 'triangle', 1050);
    tone(.004, .114, f * 4, .039, .06, .004);
  }

  function ship(from, to, drive, elapsed = 0) {
    select(to, drive);
    // One continuous motor envelope across the handoff. A retarget during
    // take-off changes the selection note without restarting the motor.
    if (elapsed > 0) return;
    const { tone } = cue('flyby');
    const f = engineNote(to, drive);
    const pan = [.12, -.09, .06, .08];
    const timbre = [engineNote(from, drive) * 4, 610, 360, 230];
    tone(.012, .94, [f * .987, f * 1.012, f, f], .079, pan, .153, 'triangle', timbre);
    tone(.02, .86, [f * 2.018, f * 2.01, f * 2], .038, pan, .195);
    tone(.04, .72, f * 3.005, .016, -.08, .137);
  }

  function open(scene) {
    fade('flyby');
    const { tone, air, lock, glass } = cue('nav');
    if (scene === 'forge') {
      lock(0, 144);
      air(.01, .54, [240, 1460, 380], .48, [.6, -.06, 0], .2);
      tone(.015, .47, [54, 127, 136, 48], .19, [.44, 0], .14, 'sawtooth', [390, 1100, 240]);
      tone(.04, .37, [164, 392, 185], .072, -.19, .125, 'triangle');
      lock(.283, 156, 1.04, -.48);
      lock(.339, 122, 1.12, .48);
      tone(.341, .47, [129, 61, 45], .27);
      glass(.36, 440, .054, -.2);
    } else if (scene === 'shop') {
      lock(0, 230, .82);
      air(.006, .36, [420, 2600, 750], .24, [-.46, .46], .1);
      tone(.02, .31, [98, 196, 196], .135, 0, .065, 'triangle');
      glass(.072, 659.26, .1, -.32);
      glass(.159, 987.77, .084, .32);
    } else if (scene === 'menu') {
      air(0, .62, [1600, 450, 120], .29, [.54, -.2], .094);
      tone(0, .58, [245, 110, 110], .18, 0, .05, 'triangle');
      glass(.09, 440, .088, .21);
      glass(.176, 659.26, .065, -.21);
    } else {
      lock(0, 207, .68);
      air(0, .23, [580, 2500, 860], .19, [-.28, .25], .062);
      if (scene === 'ranks') {
        glass(.035, 523.25, .08, -.2);
        glass(.106, 783.99, .068, .2);
      } else if (scene === 'guide') {
        air(.042, .22, [4200, 780], .16, [.27, -.32], .035);
        glass(.067, 587.33, .063, -.16);
      } else {
        lock(.066, 310, .54, .21);
      }
    }
  }

  function clock(on) {
    const { tone, air, lock, glass } = cue('clock');
    lock(0, on ? 172 : 237);
    if (!on) {
      air(.012, .51, [3650, 1040, 260], .32, [.46, -.38], .06);
      tone(.01, .47, [330, 165, 62, 45], .17, 0, .026, 'sawtooth', [1240, 220]);
      tone(.028, .47, [660, 220, 110], .083, -.12, .021);
      lock(.25, 128, .74);
      return;
    }
    // Wind the two coils apart, then hit the Play button's ignition.
    for (const side of [-1, 1]) {
      const pan = [0, side * .35, side * .84];
      tone(.01, .34, [69, 114, 228, 455].map(f => f + side * 2), .115, pan, .22, 'sawtooth', [280, 1150, 2860]);
      air(.008, .33, [380, 1400, 5900], .255, pan, .221);
      air(.251, .63, [2900, 680, 120], .32, [side * .24, side * .85], .013);
      tone(.25, .83, [110 + side, 110, 110], .112, side * .41, .029, 'sawtooth', [1600, 460, 170]);
    }
    tone(.242, .62, [156, 58, 55, 50, 45], .34);
    lock(.247, 139, .95);
    glass(.27, 329.63, .113, -.33);
    glass(.328, 659.26, .072, .35);
    air(.35, .74, [600, 2900, 4400], .145, [.35, -.5], .08);
  }

  function launch(boost) {
    fade('nav', 'flyby', 'clock', 'install');
    const { tone, air, lock } = cue('launch');
    lock(0, 141);
    tone(0, .41, [148, 61, 44], .29);
    tone(.012, .54, [72, 126, 291, 390], .19, 0, .14, 'sawtooth', [360, 1480, 550]);
    air(.015, .56, [140, 1340, 2700, 220], .51, [-.25, .44], .16);
    if (boost) {
      tone(.03, .49, [110, 220, 660], .13, [.4, -.4], .17, 'triangle');
      air(.09, .49, [860, 4700, 360], .25, [.57, -.52], .14);
    }
  }

  function install(part, id) {
    const { lock, tone, air } = cue('install');
    const pitch = [1.12, 1, .93, .86][id] || 1;
    air(0, .19, [770, 2400, 800], .21, -.14, .057);
    if (part === 'wings') {
      tone(0, .19, [230, 460], .092, 0, .068, 'triangle');
      lock(.094, 188 * pitch, 1, -.62);
      lock(.156, 180 * pitch, 1, .62);
    } else if (part === 'engine') {
      lock(.065, 128 * pitch);
      tone(.08, .46, [54, 139 * pitch], .21, 0, .095);
      tone(.09, .36, [114, 330 * pitch], .108, .17, .11, 'triangle');
      air(.1, .39, [400, 1640, 430], .28, -.15, .1);
    } else {
      tone(.005, .17, [85, 54], .095, 0, .042, 'sawtooth', 500);
      lock(.09, 138 * pitch);
      tone(.1, .3, [122, 45], .25);
      air(.162, .085, 1160, .18, .24);
    }
  }

  function transaction(refund) {
    const { lock, glass, tone } = cue('purchase');
    lock(0, 208, .83);
    tone(.012, .26, [148, 82], .16);
    const notes = refund ? [1108.73, 830.61, 554.37] : [659.26, 987.77, 1318.51];
    notes.forEach((f, i) => glass(.032 + i * .061, f, .091 - i * .01, (i - 1) * .27));
  }

  return {
    ship, select, open, launch, install,
    overclockOn: () => clock(true),
    overclockOff: () => clock(false),
    buy: () => transaction(false),
    refund: () => transaction(true),
    click(on = true) {
      cue('button').lock(0, on ? 273 : 175, .94);
    },
    close() {
      const { lock, air } = cue('nav');
      air(0, .2, [2300, 430], .2, [.32, -.23], .032);
      lock(.048, 162, .8);
    },
    slot(left) {
      const { air, lock } = cue('nav');
      const pan = left ? -.44 : .44;
      air(0, .22, [510, 2410, 1230], .22, [pan, 0], .062);
      lock(.076, 236, .67, pan);
    },
    paint(id) {
      const { air, tone } = cue('paint');
      air(0, .21, [1500, 5400, 1300], .187, [-.42, .42], .039);
      tone(.008, .125, 330 + 33 * id, .061, 0, .013);
    },
    save() {
      const { lock, glass } = cue('install');
      lock(0, 136);
      glass(.043, 493.88, .103, -.16);
      glass(.107, 739.99, .081, .16);
    },
    error() {
      const { lock, tone } = cue('button');
      lock(0, 150, .64);
      tone(0, .185, [147, 98], .14, 0, .005, 'sawtooth', 590);
    },
  };
}
