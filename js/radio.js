// A small Christmas radio. It plays a live station from laut.fm, whose API is open to other pages. Where a page may not load outside audio,
// such as a claude.ai artifact, it plays carols on a built-in music box instead.
{
  const $ = s => document.querySelector(s), box = $('#radio'), btn = $('#radio button'), track = $('#radio .track'), from = $('#radio small');
  // To change the station, use any name from laut.fm. The second is a backup.
  const STATIONS = [['christmasjazz', 'Christmas Jazz'], ['christmashits', 'Christmas Hits']];
  const LABELS = ['#d4213d', '#1f8a5c', '#e0a92e', '#2f6fd0', '#8a4fb0'];
  // Each note is a letter and its length in beats. ' is an octave up and , an octave down. All are old enough to be free to play.
  const CAROLS = [
    ['Jingle Bells', 'James Lord Pierpont', 190, 'E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4'],
    ['Deck the Halls', 'Welsh carol', 150, "G1.5 F.5 E1 D1 C1 D1 E1 C1 D.5 E.5 F.5 D.5 E1.5 D.5 C1 B,1 C2 G1.5 F.5 E1 D1 C1 D1 E1 C1 D.5 E.5 F.5 D.5 E1.5 D.5 C1 B,1 C2 D1.5 E.5 F1 D1 E1.5 F.5 G1 D1 E.5 F#.5 G1 A.5 B.5 C'1 B1 A1 G2 G1.5 F.5 E1 D1 C1 D1 E1 C1 A.5 A.5 A.5 A.5 G1.5 F.5 E1 D1 C2"],
    ['Silent Night', 'Franz Xaver Gruber', 100, "G1.5 A.5 G1 E3 G1.5 A.5 G1 E3 D'2 D'1 B3 C'2 C'1 G3 A2 A1 C'1.5 B.5 A1 G1.5 A.5 G1 E3 A2 A1 C'1.5 B.5 A1 G1.5 A.5 G1 E3 D'2 D'1 F'1.5 D'.5 B1 C'3 E'3 C'1 G1 E1 G1.5 F.5 D1 C5"],
    ['Joy to the World', 'Lowell Mason', 130, "C'2 B1.5 A.5 G3 F1 E2 D2 C3 G1 A3 A1 B3 B1 C'3 C'1 C'1 B1 A1 G1 G1.5 F.5 E1 C'1 C'1 B1 A1 G1 G1.5 F.5 E1 E1 E1 E1 E1 E.5 F.5 G3 F.5 E.5 D1 D1 D1 D.5 E.5 F3 E.5 D.5 C1 C'2 A1 G1.5 F.5 E1 F1 E2 D2 C4"],
    ['God Rest Ye Merry, Gentlemen', 'English carol', 150, "E1 E1 B1 B1 A1 G1 F#1 E1 D1 E1 F#1 G1 A1 B3 E1 E1 B1 B1 A1 G1 F#1 E1 D1 E1 F#1 G1 A1 B3 B1 C'1 A1 B1 C'1 D'1 E'1 B1 A1 G1 E1 F#1 G1 A2 G1 A1 B2 C'1 B1 B1 A1 G1 F#1 E2 G.5 F#.5 E1 A2 G1 A1 B1 C'1 D'1 E'1 B1 A1 G1 F#1 E4"],
    ['We Wish You a Merry Christmas', 'English carol', 170, 'G,1 C1 C.5 D.5 C.5 B,.5 A,1 A,1 A,1 D1 D.5 E.5 D.5 C.5 B,1 G,1 G,1 E1 E.5 F.5 E.5 D.5 C1 A,1 G,.5 G,.5 A,1 D1 B,1 C2 G,1 C1 C1 C1 B,2 B,1 C1 B,1 A,1 G,2 D1 E1 D1 C1 G1 G,1 G,.5 G,.5 A,1 D1 B,1 C3']
  ];
  let on = false, run = 0, audio = null, poll = 0, ctx = null, out = null, next = Math.floor(Math.random() * CAROLS.length), pick = 0, now = '';

  const show = (title, by) => {
    const text = by ? `${title} by ${by}` : title; if (text === now) return; now = text;
    // Two copies side by side make the ticker loop without a gap. The second is hidden from screen readers.
    track.replaceChildren(...[0, 1].map(i => { const s = document.createElement('span'); s.textContent = text; if (i) s.setAttribute('aria-hidden', 'true'); return s; }));
    track.style.animationDuration = Math.max(7, text.length * .28) + 's';
    if (by) box.style.setProperty('--label', LABELS[pick++ % LABELS.length]);
  };
  const source = id => { from.innerHTML = id ? `Live from <a href="https://laut.fm/${id}" target="_blank" rel="noopener">laut.fm</a>` : on ? 'Music box' : 'Tap to play'; };
  const look = () => { box.classList.toggle('on', on); btn.setAttribute('aria-pressed', on); };

  const stop = () => {
    on = false; run++; clearTimeout(poll);
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); audio = null; } // stops the download too
    if (out) { out.gain.setTargetAtTime(0, ctx.currentTime, .05); out = null; }
    look(); show('Christmas radio'); source();
  };

  // Live station
  const titles = async (id, [st, name]) => {
    let s = null; try { s = await (await fetch(`https://api.laut.fm/station/${st}/current_song`)).json(); } catch { }
    if (id !== run) return; s && s.type === 'song' && s.title && s.artist?.name ? show(s.title, s.artist.name) : show(name);
    poll = setTimeout(titles, 20000, id, [st, name]);
  };
  const tune = (id, i = 0) => {
    if (id !== run) return; if (i >= STATIONS.length) return musicBox(id);
    const st = STATIONS[i], a = audio = new Audio('https://stream.laut.fm/' + st[0]); let done = false, live = false; a.volume = .6;
    const fail = () => { if (done || id !== run) return; done = true; clearTimeout(slow); clearTimeout(poll); a.pause(); a.removeAttribute('src'); audio = null; tune(id, i + 1); };
    const slow = setTimeout(fail, 9000);
    a.addEventListener('playing', () => { clearTimeout(slow); if (id === run && !done && !live) { live = true; source(st[0]); titles(id, st); } });
    a.addEventListener('error', fail); a.addEventListener('ended', fail); a.play().catch(fail);
  };

  // Music box
  const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pluck = (n, t, v) => { const f = 440 * 2 ** ((n - 69) / 12); for (const [m, w, d] of [[1, 1, 1.5], [3, .22, .5], [6.2, .08, .2]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * w, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); } };
  const musicBox = id => {
    if (id !== run) return; if (!ctx) { stop(); return show('Radio is not available here'); }
    if (!out) { out = ctx.createGain(); out.gain.value = .5; out.connect(ctx.destination); }
    source(); const [title, by, bpm, notes] = CAROLS[next++ % CAROLS.length], beat = 60 / bpm; let t = ctx.currentTime + .25; show(title, by);
    for (const w of notes.split(' ')) { const [, k, sharp, oct, len] = w.match(/^([A-G])(#?)([',]?)([\d.]+)$/), n = 72 + STEP[k] + (sharp ? 1 : 0) + (oct === "'" ? 12 : oct ? -12 : 0); pluck(n, t, .22); if (len >= 1) pluck(n - 12, t, .07); t += len * beat; }
    poll = setTimeout(musicBox, (t - ctx.currentTime + 1.6) * 1000, id);
  };

  btn.addEventListener('click', () => {
    if (on) return stop(); on = true; const id = ++run;
    // Sound has to be allowed during the tap, so the music box gets ready now even if it is not needed.
    try { const A = window.AudioContext || window.webkitAudioContext; ctx = ctx || new A(); ctx.resume().catch(() => { }); } catch { }
    look(); show('Tuning in'); from.textContent = 'One moment'; tune(id);
  });
  stop();
}
