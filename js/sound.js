// Every sound is made in the browser when you tap, so there are no audio files. Nothing plays until the first tap.
window.SOUND = (() => {
  let ctx, last, on = true, c, out, T0, hiss;
  const hz = n => 440 * 2 ** ((n - 69) / 12); // note numbers, 60 is middle C

  // Building blocks. Times are seconds from the tap.
  const env = (t, d, v, a) => { const g = c.createGain(), s = T0 + t; g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + Math.min(a, d / 2)); g.gain.exponentialRampToValueAtTime(.0001, s + d); g.connect(out); return g; };
  const tone = (f, t, d, { type = 'sine', v = .3, to, a = .006, wob = 0, rate = 6, cut } = {}) => {
    const o = c.createOscillator(), s = T0 + t; let g = env(t, d, v, a); o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
    if (wob) { const l = c.createOscillator(), w = c.createGain(); l.frequency.value = rate; w.gain.value = f * wob; l.connect(w).connect(o.frequency); l.start(s); l.stop(s + d); }
    if (cut) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = cut; q.connect(g); g = q; }
    o.connect(g); o.start(s); o.stop(s + d + .02);
  };
  const noise = (t, d, { f = 1000, to, q = 1, type = 'bandpass', v = .3, a = .005 } = {}) => {
    if (!hiss || hiss.rate !== c.sampleRate) { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; hiss = { b, rate: c.sampleRate }; }
    const n = c.createBufferSource(), k = c.createBiquadFilter(), s = T0 + t; n.buffer = hiss.b; n.loop = true; k.type = type; k.Q.value = q; k.frequency.setValueAtTime(f, s); if (to) k.frequency.exponentialRampToValueAtTime(to, s + d);
    n.connect(k).connect(env(t, d, v, a)); n.start(s, Math.random()); n.stop(s + d + .02);
  };
  const bell = (n, t, d = 1, v = .2) => [[1, 1], [2.76, .4], [5.4, .18]].forEach(([m, w]) => tone(hz(n) * m, t, d / Math.sqrt(m), { v: v * w }));
  const wood = (n, t, v = .3) => { tone(hz(n), t, .28, { v }); tone(hz(n) * 4, t, .07, { v: v * .3 }); };
  const organ = (n, t, d, v = .1) => [1, 2, 3].forEach(m => tone(hz(n) * m, t, d, { type: 'triangle', v: v / m, a: .02, wob: .006 }));
  const brass = (n, t, d, v = .12) => tone(hz(n), t, d, { type: 'sawtooth', v, a: .03, cut: 1700, wob: .005 });
  const thump = (t, v = .5, f = 130) => tone(f, t, .22, { to: 42, v });
  const boom = t => { thump(t, .5, 110); noise(t, .7, { f: 900, to: 120, type: 'lowpass', v: .4 }); for (let i = 0; i < 9; i++) noise(t + .15 + i * .055, .03, { f: 3500 + i * 260, q: 3, v: .2 }); };
  const rocket = t => { tone(500, t, .42, { to: 1900, v: .07 }); boom(t + .42); };
  const splash = t => noise(t, .6, { f: 2600, to: 600, q: .6, v: .35, a: .02 });
  const cheer = (t, d = 1.1) => { noise(t, d, { f: 900, to: 1300, q: .7, v: .28, a: .3 }); noise(t, d, { f: 2300, q: 1.5, v: .1, a: .35 }); };
  const roar = (f, t, d, v = .22) => { tone(f, t, d, { type: 'sawtooth', to: f * .55, v, a: .09, wob: .13, rate: 27, cut: 850 }); noise(t, d, { f: 480, to: 230, v: v * 1.3, a: .09 }); };
  const jingle = (t, v = .1) => [5200, 6350, 7900].forEach(f => tone(f, t, .13, { v: v * .4 })) || noise(t, .07, { f: 8200, q: 2, v });
  const skate = (t, v = .28) => noise(t, .3, { f: 2600, to: 6200, q: 2.4, v, a: .09 });
  const chirp = (t, f) => tone(f, t, .1, { to: f * 1.45, v: .11, a: .02 });

  const S = {
    // Buttons
    tick: () => wood(84, 0, .16), up: () => { wood(76, 0, .2); wood(83, .06, .2); }, down: () => { wood(83, 0, .2); wood(76, .06, .2); },
    tab: () => { noise(0, .13, { f: 1400, to: 3600, v: .13, a: .04 }); wood(79, .05, .14); },
    close: () => { noise(0, .2, { f: 2600, to: 500, v: .15, a: .03 }); wood(67, .08, .18); },
    pop: () => tone(380, 0, .13, { to: 920, v: .28 }),
    hotel: () => { bell(88, 0, .9, .22); bell(88, .16, 1.1, .17); },
    save: () => [0, .13, .26, .39, .52, .65].forEach((t, i) => jingle(t, i % 2 ? .1 : .18)),
    unsave: () => tone(500, 0, .18, { to: 240, v: .2 }),
    // Four quick rubs of an eraser, back and forth
    erase: () => [[0, 1500, 2500], [.1, 2400, 1300], [.19, 1500, 2600], [.29, 2300, 1100]].forEach(([t, f, to], i) => { noise(t, .1, { f, to, q: 1.3, v: .4 - i * .05, a: .03 }); noise(t, .09, { f: 480, q: 1, v: .22, a: .03 }); }),
    secret: () => [72, 76, 79, 84, 88].forEach((n, i) => bell(n, i * .075, .8, .16)),
    snow: () => [96, 91, 88, 84].forEach((n, i) => bell(n, i * .08, .6, .09)),
    trains: () => { bell(76, 0, .7, .22); bell(72, .3, .9, .22); },
    metra: () => [62, 66, 69, 71].forEach(n => tone(hz(n), 0, .8, { type: 'sawtooth', v: .06, a: .06, cut: 1500 })),
    route: () => { S.trains(); for (let i = 0; i < 6; i++) noise(.65 + i * .13 + (i % 2) * -.05, .05, { f: 420, q: 2, v: .4 }); },
    parking: () => [0, .16].forEach(t => [65, 69].forEach(n => tone(hz(n), t, .11, { type: 'square', v: .06, cut: 1800 }))),
    crunch: () => [0, .09, .2].forEach((t, i) => noise(t, .07, { f: 2100 - i * 420, q: .9, v: .42 })),
    sip: () => { noise(0, .3, { f: 700, to: 2300, q: 6, v: .4, a: .12 }); tone(330, .36, .12, { to: 520, v: .18 }); },
    clink: () => { bell(95, 0, .7, .16); bell(98, .04, .7, .13); },

    // Landmarks
    skydeck: () => { tone(180, 0, .75, { to: 760, v: .12, a: .1 }); noise(0, .75, { f: 400, to: 2600, v: .13, a: .2 }); bell(88, .75, .9, .22); },
    c360: () => { tone(300, 0, .55, { type: 'triangle', to: 150, v: .2, wob: .05, rate: 15 }); noise(.35, 1, { f: 500, to: 1500, q: 1.6, v: .25, a: .4 }); },
    bean: () => { tone(150, 0, .75, { to: 430, v: .3, wob: .3, rate: 13 }); tone(300, 0, .5, { to: 860, v: .08, wob: .3, rate: 13 }); },
    navypier: () => { rocket(0); rocket(.5); },
    wrigley: () => { noise(0, .06, { f: 1700, q: 1.4, v: .8 }); tone(900, 0, .06, { to: 300, v: .4 }); [60, 64, 67, 72].forEach((n, i) => organ(n, .3 + i * .13, i === 3 ? .5 : .15)); cheer(.35, 1.2); },
    rate: () => { [67, 71, 74].forEach((n, i) => organ(n, i * .13, .18)); rocket(.25); },
    // Jingle Bells, 1857
    market: () => [[76, 0], [76, .2], [76, .4], [76, .8], [76, 1], [76, 1.2]].forEach(([n, t]) => { bell(n, t, .5, .17); jingle(t, .1); }),
    daley: () => [[76, 0], [79, .2], [72, .4], [74, .7], [76, .8]].forEach(([n, t], i) => { bell(n, t, i === 4 ? 1 : .5, .17); jingle(t, .1); }),
    zoolights: () => [0, .17, .34, .56, .7].forEach((t, i) => tone(i < 3 ? 330 + i * 50 : 720, t, i < 3 ? .15 : .12, { type: 'triangle', to: i < 3 ? 480 + i * 70 : 480, v: .3, a: .03 })),
    rink: () => { skate(0); skate(.3); skate(.6, .2); [84, 88, 91].forEach((n, i) => bell(n, .1 + i * .3, .6, .08)); },
    ribbon: () => { skate(0); skate(.42); [79, 83, 86, 91].forEach((n, i) => bell(n, i * .2, .6, .08)); },
    macys: () => [76, 72, 74, 67].forEach((n, i) => bell(n, i * .3, 1.2, .2)),
    artinst: () => roar(170, 0, .95),
    field: () => { thump(0, .6, 90); thump(.28, .6, 90); roar(115, .5, 1.1, .28); tone(620, .5, .9, { type: 'sawtooth', to: 270, v: .06, a: .1, wob: .06, rate: 19, cut: 1500 }); },
    shedd: () => { tone(240, 0, .8, { to: 560, v: .2, a: .15, wob: .03 }); tone(560, .75, .6, { to: 310, v: .18, a: .1, wob: .03 }); splash(1.2); },
    msi: () => [[0, .24], [.5, .1]].forEach(([t, v]) => tone(1150, t, 1.1, { to: 1110, v })),
    driehaus: () => [84, 88, 91, 88, 93, 91].forEach((n, i) => bell(n, i * .15, .5, .13)),
    obama: () => { [0, .34, .6, .8].forEach((t, i) => { thump(t, .55 - i * .07, 190); noise(t, .03, { f: 900, v: .2 }); }); noise(1.1, .3, { f: 3200, to: 1800, q: 1.2, v: .25, a: .06 }); },
    record: () => { [[0, 900, 2600], [.12, 2600, 700], [.24, 900, 3000]].forEach(([t, f, to]) => noise(t, .11, { f, to, q: 4, v: .55, a: .02 })); thump(.45); noise(.65, .1, { f: 2400, v: .3 }); thump(.85); thump(.95, .35); noise(1.05, .1, { f: 2400, v: .3 }); [48, 51, 55].forEach((n, i) => tone(hz(n), .45 + i * .2, .18, { type: 'triangle', v: .25 })); },
    robie: () => { for (let i = 0; i < 12; i++) noise(i * .09 + Math.random() * .05, .025, { f: 1200 + Math.random() * 2600, q: 3, v: .15 + Math.random() * .35 }); noise(0, 1.2, { f: 260, type: 'lowpass', v: .16, a: .3 }); },
    chapel: () => { bell(55, 0, 2, .28); bell(60, .55, 1.8, .22); },
    greenmill: () => { [[43, 0], [47, .2], [50, .4], [52, .6]].forEach(([n, t]) => tone(hz(n), t, .2, { type: 'triangle', v: .35 })); [0, .4, .53, .8].forEach(t => noise(t, .06, { f: 7000, q: 1, v: .13 })); [[71, .4, .12], [74, .53, .15], [77, .8, .45]].forEach(([n, t, d]) => brass(n, t, d)); },
    history: () => { for (let i = 0; i < 9; i++) noise(i * .055, .045, { f: 1900, q: .8, v: .1 + i * .02 }); [79, 84, 88].forEach((n, i) => tone(hz(n), .5 + i * .14, i === 2 ? .4 : .13, { v: .16, a: .02, wob: .008 })); },
    secondcity: () => { thump(0, .5, 210); thump(.16, .5, 150); noise(.42, .8, { f: 6500, q: .6, v: .32 }); thump(.42, .3); },
    conserv: () => [[0, 2300], [.12, 2700], [.24, 2300], [.55, 3100], [.65, 3100], [.75, 3300]].forEach(([t, f]) => chirp(t, f)),
    chinatown: () => { [0, .15, .3].forEach(t => thump(t, .45, 170)); [92, 139, 211, 338].forEach((f, i) => tone(f, .45, 1.7 - i * .25, { to: f * .97, v: .17 / (i * .6 + 1), a: .02 })); noise(.45, .7, { f: 2400, v: .1 }); },
    milwaukee: () => [0, .3].forEach(s => { for (let i = 0; i < 5; i++) bell(93 + i % 2, s + i * .04, .35, .11); }),
    watertower: () => [[0, 420], [.18, 620], [.32, 500], [.55, 820]].forEach(([t, f]) => tone(f, t, .11, { to: f * 1.9, v: .24, a: .01 })),
    marina: () => { tone(95, 0, .8, { type: 'sawtooth', to: 210, v: .13, a: .1, cut: 600, wob: .04, rate: 24 }); [.8, .96].forEach(t => [67, 71].forEach(n => tone(hz(n), t, .1, { type: 'square', v: .055, cut: 1900 }))); },
    fountain: () => { splash(0); [[.15, 700], [.28, 950], [.4, 800], [.56, 1150]].forEach(([t, f]) => tone(f, t, .09, { to: f * 1.7, v: .13 })); },
    theatre: () => { [[67, 0, .12], [67, .15, .12], [72, .3, .7], [76, .3, .7], [79, .3, .7]].forEach(([n, t, d]) => brass(n, t, d, .1)); noise(.3, .8, { f: 6800, q: .6, v: .12 }); },
    stregis: () => [79, 83, 86, 90, 93, 98].forEach((n, i) => bell(n, i * .09, 1, .11)),
    mart: () => [60, 67, 72, 76, 79, 84].forEach((n, i) => tone(hz(n), i * .1, .4, { type: 'triangle', v: .17, a: .02 })),
    soldier: () => { tone(2350, 0, .35, { v: .13, a: .02, wob: .05, rate: 32 }); cheer(.4, 1.3); },
    adler: () => { tone(420, 0, .7, { to: 940, v: .17, a: .1, wob: .03 }); tone(940, .65, .8, { to: 560, v: .15, a: .06, wob: .035 }); },
    lighthouse: () => [58, 65].forEach(n => tone(hz(n) / 2, 0, 1.4, { type: 'sawtooth', v: .17, a: .16, cut: 520 })),
    goat: () => tone(430, 0, .75, { type: 'sawtooth', to: 350, v: .17, a: .05, wob: .09, rate: 11, cut: 2100 }),
    dibs: () => [0, .28].forEach(t => { noise(t, .22, { f: 650, to: 1100, q: 5, v: .5, a: .05 }); tone(210, t, .2, { type: 'sawtooth', to: 290, v: .08, a: .04, cut: 1300 }); }),
    monster: () => [0, .17, .32, .5, .62].forEach((t, i) => tone(110 + i * 28, t, .17, { to: 260 + i * 45, v: .3, a: .03 }))
  };

  // Evens out the volume, from measured levels.
  const LEVEL = { tick: 1.6, erase: 2, pop: 2.5, unsave: 2, metra: 2, parking: 2.2, crunch: 1.7, save: 1.3, c360: 2.2, robie: 3, fountain: 2.2, marina: 1.8, soldier: 2, goat: 1.9, dibs: 2.2, conserv: 1.9, wrigley: 1.5, rink: 1.6, ribbon: 1.6, field: .7, record: .6, obama: .7, secondcity: .75, chinatown: .75, navypier: .8, rate: .8 };

  const make = (name, at, wait, note) => {
    c = at; T0 = c.currentTime + .01 + wait; out = c.createGain();
    const lim = c.createDynamicsCompressor(), vol = c.createGain(); vol.gain.value = .55 * (LEVEL[name] || 1); out.connect(vol).connect(lim).connect(c.destination);
    note ? wood(note, 0, .3) : S[name](); return out;
  };
  const play = (name, { wait = 0, keep = false, note } = {}) => {
    const A = window.AudioContext || window.webkitAudioContext; if (!on || !A || !(note || S[name])) return;
    try {
      ctx = ctx || new A(); if (ctx.state !== 'running') ctx.resume().catch(() => { });
      // A new sound fades out the one before, so quick taps never pile up.
      if (last && !keep) { last.gain.cancelScheduledValues(ctx.currentTime); last.gain.setTargetAtTime(0, ctx.currentTime, .03); }
      last = make(name, ctx, wait, note);
    } catch { }
  };
  return {
    play, make, names: Object.keys(S), has: n => n in S,
    set(v) { on = v; if (!v && last && ctx) last.gain.setTargetAtTime(0, ctx.currentTime, .02); },
    land(id) { const m = CONTENT.landmarks[id]; play(S[id] ? id : m && S[m.model] ? m.model : 'pop'); }
  };
})();
