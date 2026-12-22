{
  const C = window.CONTENT, A = window.ART, M = window.MAP, X = window.SCENE, N = window.SOUND, $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const usd = n => '$' + Math.round(n).toLocaleString('en-US');
  const KEY = 'chicago-stay-2';
  const S = { tab: 'stay', hotel: null, sight: null, hood: null, place: null, adults: 2, kids: 3, rooms: 'either', cars: 1, found: [], taste: null, sort: 'best', saved: [], onlySaved: false, done: [], sound: true, walk: 10, snow: true, last: null, layers: { hoods: true, trains: false, metra: false, food: false, sights: false, parking: false } };
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k of ['adults', 'kids', 'found', 'rooms', 'cars', 'sort', 'saved', 'done', 'snow', 'sound', 'last']) if (k in o) S[k] = o[k]; } catch { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ adults: S.adults, kids: S.kids, found: S.found, rooms: S.rooms, cars: S.cars, sort: S.sort, saved: S.saved, done: S.done, snow: S.snow, sound: S.sound, last: S.last })); } catch { } };
  const nights = C.nights === 1 ? 'one night' : `${C.nights} nights`;
  const byId = Object.fromEntries(C.hotels.map(h => [h.id, h])), sightById = Object.fromEntries(C.sights.map(s => [s.id, s]));
  const hoodOf = h => C.hoods[h.hood], stn = Object.fromEntries(CITY.stations.map(s => [s.id, s]));

  // Money
  // Google gives a price for two people and, at some hotels, one room for five. Other group sizes are estimated from those.
  const party = () => S.adults + S.kids, choice = () => party() > 2 && party() < 6;
  const cost = h => {
    const n = party(), one = n <= 2 ? h.two || h.one : n <= 4 ? h.two || h.one : n === 5 ? h.one : null, two = n > 2 && S.adults > 1 && h.two ? h.two * 2 : null, want = choice() ? S.rooms : 'either';
    const rate = want === 'one' ? one : want === 'two' ? two : one && two ? Math.min(one, two) : one || two;
    if (!rate) return null;
    const kind = rate === one ? 1 : 2, room = rate * C.nights, tax = room * C.tax[h.zone], park = (h.park ?? C.parkingGuess) * S.cars * C.nights;
    return { rate, kind, room, tax, park, total: room + tax + park, guess: S.cars > 0 && h.park == null, rough: kind === 1 ? n > 2 && rate === h.two : n > 4 };
  };
  const people = () => [S.adults && `${S.adults} adult${S.adults > 1 ? 's' : ''}`, S.kids && `${S.kids} kid${S.kids > 1 ? 's' : ''}`].filter(Boolean).join(' and ');
  const stopsOf = h => { const seen = new Set(); return CITY.near[h.id].st.map(([id, m]) => ({ ...stn[id], m })).filter(s => { const k = s.n + s.l; if (seen.has(k)) return false; seen.add(k); return true; }); };
  const score = (h, lo, hi) => { const c = cost(h); if (!c) return -9; const n = CITY.near[h.id]; return .42 * (1 - (c.total - lo) / ((hi - lo) || 1)) + .25 * (h.rate - 3.8) / .8 + .13 * (1 - Math.min(n.st[0][1], 15) / 15) + .1 * Math.min(1, n.food[0] / 200) + (c.kind === 1 ? .1 : 0); };
  const hotels = () => {
    let l = C.hotels.filter(h => (!S.hood || h.hood === S.hood) && (!S.onlySaved || S.saved.includes(h.id)));
    const t = C.hotels.map(cost).filter(Boolean).map(c => c.total), lo = Math.min(...t), hi = Math.max(...t);
    const f = { best: h => -score(h, lo, hi), cheap: h => cost(h)?.total ?? 1e9, rated: h => -h.rate, train: h => CITY.near[h.id].st[0][1], food: h => -CITY.near[h.id].food[0] }[S.sort];
    return l.sort((a, b) => !cost(a) - !cost(b) || f(a) - f(b));
  };

  // Small pieces
  const dots = l => `<span class="dots">${l.map(x => `<i style="background:${C.lines[x]}"></i>`).join('')}</span>`;
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const heart = h => `<button class="heart" data-love="${h.id}" aria-pressed="${S.saved.includes(h.id)}" aria-label="Save ${esc(h.name)}"><svg viewBox="0 0 24 24"><path d="M12 20.500C5 15.500 2.500 12 2.500 8.300 2.500 5.500 4.600 3.500 7.200 3.500c2 0 3.700 1.100 4.800 3 1.100-1.900 2.800-3 4.800-3 2.600 0 4.700 2 4.700 4.800 0 3.700-2.500 7.200-9.500 12.200z"/></svg></button>`;
  const step = (name, label, lo, hi) => `<div class="step"><span>${label}</span><div><button data-step="${name}" data-d="-1" aria-label="Fewer ${label.toLowerCase()}"${S[name] <= lo ? ' disabled' : ''}>−</button><b>${S[name]}</b><button data-step="${name}" data-d="1" aria-label="More ${label.toLowerCase()}"${S[name] >= hi || (name !== 'cars' && party() >= 8) ? ' disabled' : ''}>+</button></div></div>`;
  const pic = id => PHOTOS[id] && id, hotelPic = h => pic(h.id) || pic('hood-' + h.hood);
  const thumb = (id, icon) => `<span class="thumb">${id ? `<img src="photos/${id}.jpg" alt="" loading="lazy">` : ''}${icon}</span>`;
  const hero = (id, alt, note) => { if (!id) return ''; const p = PHOTOS[id]; return `<figure class="hero"><img src="photos/${id}.jpg" alt="${esc(alt)}"><figcaption>${note ? esc(note) + ' ' : ''}Photo: <a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.by)}</a>, ${esc(p.lic)}</figcaption></figure>`; };
  const seg = (name, opts) => `<div class="seg">${opts.map(([v, t]) => `<button data-set="${name}" data-v="${v}" aria-pressed="${String(S[name]) === String(v)}">${t}</button>`).join('')}</div>`;
  // Metra trips come from its timetable for the stay. They are listed only where Metra beats the L.
  const metraName = n => n.replace('Chicago OTC', 'Ogilvie').replace('Chicago Union Station', 'Union Station').replace(/ \(.*\)$/, '').replace(/ - /g, '/').replace(/ Street$/, ' St').replace(/\.$/, '');
  const metraLine = Object.fromEntries(METRA.lines.map(l => [l.id, l]));
  const metraTrip = (h, id) => METRA.trips[h.id]?.[id], best = (h, id) => metraTrip(h, id) || CITY.trips[h.id][id];
  const metraText = t => `<span class="dots">${t.l ? `<i style="background:${C.lines[t.l]}"></i>` : ''}<i style="background:${metraLine[t.r].color}"></i></span>${t.l ? `${cap(t.l)} Line to ${esc(t.lb)}, then ` : ''}${esc(metraLine[t.r].name)} from ${esc(metraName(t.a))}`;
  const metraSteps = t => [...(t.l ? [[`Walk to ${t.la}`, t.w1], [`${cap(t.l)} Line to ${t.lb}`, Math.max(1, t.t - t.w1 - t.w2 - t.ride - t.ew - 10)], [`Walk to ${metraName(t.a)}`, t.w2]] : [[`Walk to ${metraName(t.a)}`, t.w1]]), [`${metraLine[t.r].name} to ${metraName(t.b)}`, t.ride], ['Walk the rest', t.ew]];
  const tripText = t => t.r ? metraText(t) : t.t ? `${dots(t.l)}${t.l.map(cap).join(' then ')} Line from ${esc(t.a)}${t.ew > 14 ? `, then ${t.ew} min on foot` : ''}` : t.w > 45 ? 'Best by car or bus' : 'On foot';
  const tripTime = t => t.t ? `${t.t} min` : t.w > 45 ? 'Drive' : `${t.w} min`;

  // Food within the ten-minute walking shape, grouped by kind.
  const inside = (p, r) => { let q = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) q = !q; return q; };
  const memo = {}, tastes = h => { const l = memo[h.id] ||= (() => { const r = CITY.iso.features.find(f => f.properties.h === h.id && f.properties.m === 10).geometry.coordinates[0], n = {}; PLACES.food.forEach((p, i) => { if (inside(p, r)) n[EXTRAS.kinds[i]] = (n[EXTRAS.kinds[i]] || 0) + 1; }); return Object.entries(n).sort((a, b) => b[1] - a[1]); })(); return l.filter(([k]) => k !== 'bar' || !S.kids); };
  const trainsNear = h => METRA.stations.map(s => ({ ...s, m: Math.round(Math.hypot((s.ll[0] - h.ll[0]) * 82.9, (s.ll[1] - h.ll[1]) * 110.95) * 1250 / 78) })).sort((a, b) => a.m - b.m).slice(0, 2);
  const total = Object.keys(C.secrets).length + 4;

  const views = {
    stay() {
      const h = S.hotel && byId[S.hotel]; if (h) return views.hotel(h);
      const l = hotels(), hd = S.hood && C.hoods[S.hood];
      return `${hd ? `<div class="crumb"><div><h2>${hd.name}</h2><p>${hd.blurb}</p></div></div>` : ''}
      <div class="controls">
        <div class="steps">${step('adults', 'Adults', 1, 8)}${step('kids', 'Kids', 0, 6)}${step('cars', 'Cars', 0, 3)}</div>
        ${choice() ? `<div class="row"><span>Rooms</span>${seg('rooms', [['either', 'Cheapest'], ['one', 'One'], ['two', 'Two']])}</div>` : ''}
        <div class="row"><label for="sort"><b>Sort by</b></label><select id="sort">${[['best', 'Best overall'], ['cheap', 'Lowest total'], ['rated', 'Guest rating'], ['train', 'Closest train'], ['food', 'Most food nearby']].map(([v, t]) => `<option value="${v}"${S.sort === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
        ${S.saved.length || S.onlySaved ? `<div class="row"><button class="btn" data-act="saved">${S.onlySaved ? 'Show every hotel' : `Show ${S.saved.length} saved`}</button><button class="btn" data-act="copy">Copy list to share</button></div>` : ''}
      </div>
      <ul class="list" id="hotels">${l.map(h => { const c = cost(h); return `<li><button class="card" data-hotel="${h.id}">${thumb(hotelPic(h), A.house(hoodOf(h).color))}<strong>${esc(h.name)}</strong><em>${c ? usd(c.total) : ''}</em><small>${hoodOf(h).name}, rated ${h.rate}. ${c ? `${c.kind === 1 ? 'One room' : 'Two rooms'}${c.guess ? ', parking estimated' : ''}` : 'No price found for this group'}${PHOTOS[h.id] ? '' : '. Area photo'}</small></button>${heart(h)}</li>`; }).join('') || `<li style="padding:16px 0">${S.onlySaved ? 'Nothing saved yet. Tap a heart to keep a hotel.' : 'No hotel on our list here. Try a neighboring area.'}</li>`}</ul>
      <p class="note">Totals are for ${people()}, ${nights}, ${C.stay}, with hotel tax${S.cars ? ' and parking' : ''}. Prices are from the hotels and major booking sites, read on Google Hotels on ${C.checked} and will change. Rates for groups other than two, or five in one room, are estimates. “Best overall” weighs total cost most, then rating, trains, food, and fitting in one room.</p>`;
    },

    hotel(h) {
      const c = cost(h), n = CITY.near[h.id], tr = CITY.trips[h.id], st = stopsOf(h), g = 'https://www.google.com/travel/search?q=' + encodeURIComponent(h.full) + '&hl=en&gl=us&curr=USD&ts=' + C.search[party() === 5 && c?.kind === 1 ? 'five' : 'two'], gm = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(h.full);
      const picks = C.picks.map(p => ({ p, d: Math.hypot((p[1] - h.ll[0]) * 82.900, (p[2] - h.ll[1]) * 110.950) * 1000 * 1.250 / 78 })).filter(x => x.d < 22).sort((a, b) => a.d - b.d).slice(0, 5);
      return `${hero(hotelPic(h), PHOTOS[h.id] ? h.name : hoodOf(h).name, PHOTOS[h.id] ? '' : `The area, ${hoodOf(h).name}.`)}
      <div class="big"><h2>${esc(h.name)}</h2>${heart(h)}</div>
      <p class="note" style="margin-top:4px">${hoodOf(h).name}, ${h.stars}-star, rated ${h.rate} by ${h.reviews} guests</p>
      <p class="why">${esc(h.why)}</p>
      <div class="total">${c ? `<strong>${usd(c.total)}</strong><p>for ${people()}, ${nights}${c.guess ? ', with a parking estimate' : ''}</p>
        <dl><dt>${c.kind === 1 ? 'One room' : 'Two rooms'}, ${usd(c.rate)} a night</dt><dd>${usd(c.room)}</dd><dt>Hotel tax, about ${(C.tax[h.zone] * 100).toFixed(1)}%</dt><dd>${usd(c.tax)}</dd>${S.cars ? `<dt>Parking, ${S.cars} car${S.cars > 1 ? 's' : ''}${c.guess ? ` (guess, ${usd(C.parkingGuess)} a night)` : `, ${usd(h.park)} a night`}</dt><dd>${usd(c.park)}</dd>` : ''}</dl>` : `<strong>Call to ask</strong><p>Google showed no price for ${people()} this way. ${choice() ? 'Try “Cheapest” under Rooms.' : ''}</p>`}</div>
      <div class="btns"><a class="btn red" href="${g}" target="_blank" rel="noopener">Check today’s price</a><a class="btn" href="${gm}" target="_blank" rel="noopener">Google Maps</a></div>

      <section><h3>Room for ${party()}?</h3>
        ${party() <= 2 ? '<p>One standard room.</p>' : party() <= 4 ? '<p><b>Ask for two beds.</b> The price here is for two people, so check that it holds for your group.</p>' : party() > 5 ? '<p><b>Plan on two rooms.</b> The price is based on two people in each, so check the rate for more.</p>' : h.one ? `<p><b>Yes, in one room.</b> ${esc(h.bed)}, ${usd(h.one)} a night. ${esc(h.cancel)}.</p>` : h.maybe ? `<p><b>Possibly in one suite.</b> ${esc(h.maybe)}</p>` : `<p><b>Plan on two rooms.</b> Google showed no single room for five ${C.nights === 1 ? 'that night' : 'on those nights'}.</p>`}
        ${party() === 5 && h.two ? `<p>Two rooms are about ${usd(h.two * 2)} a night, based on two people in each. Check the rate for a third.</p>` : ''}
        ${h.perks.length ? `<p class="note">Also: ${h.perks.map(esc).join(', ')}</p>` : ''}</section>

      <section><h3>Parking</h3><p>${esc(h.parkNote)}</p>
        ${n.gar.length ? `<p class="note">Other lots and garages on the map:</p><ul class="plain">${n.gar.slice(0, 3).map(([i, m]) => `<li><span>${esc(PLACES.garages[i][2])}</span><span>${m} min</span></li>`).join('')}</ul>` : ''}
        <p class="note">Chicago adds up to 35.25% tax on parking. Most hotels do not say if theirs is included, so ask. Compare garages on <a href="https://spothero.com/chicago-parking" target="_blank" rel="noopener">SpotHero</a>.</p></section>

      <section><h3>What’s within a walk</h3>
        <div class="rings" role="group" aria-label="Walking time">${[5, 10, 15].map(m => `<button data-set="walk" data-v="${m}" aria-pressed="${S.walk === m}">${m} min</button>`).join('')}</div>
        <p class="note" style="margin:0 0 10px">The gold area follows real streets at an easy pace. Within ten minutes:</p>
        <div class="tastes">${tastes(h).map(([k, c]) => `<button data-taste="${k}" aria-pressed="${S.taste === k}">${A.food(k)}<span>${C.food[k][0]}</span><b>${c}</b></button>`).join('')}</div><p class="note">Tap one to see only those on the map.</p>
        ${picks.length ? `<ul class="plain" style="margin-top:12px">${picks.map(x => `<li><span><b>${esc(x.p[0])}</b><br>${esc(x.p[3])}</span><span>${Math.max(1, Math.round(x.d))} min</span></li>`).join('')}</ul>` : ''}</section>

      <section><h3>Nearest trains</h3><ul class="plain">${st.slice(0, 4).map(s => `<li><span>${dots(s.l)}${esc(s.n)}${s.ada ? '' : ' <span class="note">(stairs only)</span>'}</span><span>${s.m} min</span></li>`).join('')}</ul>
        <h4>Metra, for the suburbs and the south side</h4><ul class="plain">${trainsNear(h).map(s => `<li><span>${esc(metraName(s.n))}</span><span>${s.m > 45 ? 'far' : `about ${s.m} min`}</span></li>`).join('')}</ul></section>

      <section><h3>Getting to the good stuff</h3>
        ${['bean', 'zoolights', 'market', 'field', 'artinst', 'navypier'].map(k => `<button class="trip" data-way="${k}">${A.icon(sightById[k].icon)}<span><strong>${esc(sightById[k].name)}</strong><small>${tripText(tr[k])}</small></span><b>${tripTime(tr[k])}</b></button>`).join('')}
        <p class="note">Door to door, estimated with a five-minute wait for the train. Tap one to draw the way.</p></section>`;
    },

    do() {
      const h = S.last && byId[S.last], kinds = [['winter', 'Winter things'], ['see', 'Sights'], ['indoors', 'Warm and indoors'], ['night', 'After dark'], ['records', 'Record shops']];
      const s = S.sight && sightById[S.sight];
      if (s) { const t = h && CITY.trips[h.id][s.id], m = h && metraTrip(h, s.id), go = (t, by) => `<button class="trip" data-way="${s.id}" data-by="${by}">${A.icon(s.icon)}<span><strong>${by === 'metra' ? 'Draw the Metra way' : m ? 'Draw the L way' : 'Draw the way'}</strong><small>${tripText(t)}</small></span><b>${tripTime(t)}</b></button>`; return `${hero(pic(s.photo || s.id), s.name, s.id === 'market' ? 'The downtown market.' : '')}<div class="big"><h2>${esc(s.name)}</h2></div><p class="why">${esc(s.text)}</p><section><ul class="plain"><li><span>When</span><span style="flex:0 1 auto;text-align:right">${esc(s.when)}</span></li><li><span>Cost</span><span>${esc(s.price)}</span></li></ul></section>${t ? `<section><h3>From ${esc(h.name)}</h3>${m ? `${go(m, 'metra')}<ul class="plain">${metraSteps(m).map(([a, n]) => `<li><span>${esc(a)}</span><span>${n ? `${n} min` : ''}</span></li>`).join('')}</ul><p class="note">The total allows 5 minutes to wait for each train. Metra runs about every ${m.every} minutes here in the daytime, so <a href="https://metra.com/" target="_blank" rel="noopener">check the timetable</a> first. It needs its own ticket.</p>` : ''}${m && !t.t ? '' : go(t, 'l')}</section>` : '<p class="note">Pick a hotel first and this will show how to get here from it.</p>'}<div class="btns"><a class="btn red" href="${s.url}" target="_blank" rel="noopener">${s.book ? 'Reserve or buy tickets' : 'Details'}</a></div>`; }
      return `${h ? `<div class="crumb"><p>Times are from <b>${esc(h.name)}</b>.</p></div>` : '<p style="margin-top:0">Pick a hotel and travel times will appear here.</p>'}${kinds.map(([k, t]) => `<h3 style="font-size:20px;margin:18px 0 4px">${t}</h3>${C.sights.filter(x => x.kind === k).map(x => `<button class="trip" data-sight="${x.id}">${thumb(pic(x.photo || x.id), A.icon(x.icon))}<span><strong>${esc(x.name)}</strong><small>${esc(x.when)}</small></span><b>${h ? tripTime(best(h, x.id)) : ''}</b></button>`).join('')}`).join('')}<p class="note">Hours are from venue and city listings checked ${C.checked}. Holiday weeks change, so confirm before you go.</p><p class="secret">Psst. ${S.found.length} of ${total} secrets found on this map.</p>`;
    },

    // Food, garages and the smaller landmarks.
    place(p) {
      const h = S.last && byId[S.last], m = h && Math.max(1, Math.round(Math.hypot((p.ll[0] - h.ll[0]) * 82.9, (p.ll[1] - h.ll[1]) * 110.95) * 1250 / 78)), q = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.name + ' Chicago');
      return `<div class="place">${p.art || ''}<div><h2>${esc(p.name)}</h2><p>${esc(p.kind)}</p></div></div>${p.text ? `<p class="why">${esc(p.text)}</p>` : ''}${m && m <= 45 ? `<p class="note">About ${m} min on foot from ${esc(h.name)}, estimated.</p>` : ''}<div class="btns"><a class="btn red" href="${q}" target="_blank" rel="noopener">${p.link}</a></div>`;
    },

    plan() {
      const h = S.last && byId[S.last];
      return `<div class="sky">${C.weather.map(w => `<div><span>${w.day}</span><b>${w.hi}°</b>low ${w.lo}°<br>${w.sky}</div>`).join('')}</div>
      <section style="margin:0;padding:0 0 18px;border:0"><h3>Before you go</h3>${C.todo.map(([k, t]) => `<label class="check" for="todo-${k}"><input type="checkbox" id="todo-${k}" data-todo="${k}"${S.done.includes(k) ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</section>
      ${h ? '' : '<p class="note" style="margin-bottom:14px">Pick a hotel to add travel times.</p>'}
      ${C.plan.map(d => `<div class="day"><h2>${d.title}</h2><p class="note">${d.note}</p><ol>${d.steps.map(s => `<li><span>${s.t}</span><div>${s.at ? `<button data-sight="${s.at}">${esc(s.what)}</button>` : `<b>${esc(s.what)}</b>`}<p>${esc(s.how)}${s.at && h ? ` ${tripTime(best(h, s.at))} from ${esc(h.name)}.` : ''}</p></div></li>`).join('')}</ol></div>`).join('')}
      <p class="note">Forecast for ${C.stay} from Open-Meteo on ${C.checked}, with no snow expected.</p>`;
    }
  };

  // One X for everything. It closes the whole way out, to the list, layers and camera from before the first tap.
  let from = null;
  const kindOf = (s = S) => s.place ? 'place' : s.sight ? 'sight' : s.hotel ? 'hotel' : s.hood ? 'hood' : 'list';
  const enter = () => { if (kindOf() !== 'list') return; from = { tab: S.tab, layers: { ...S.layers }, y: $('#view').scrollTop, cam: M && { center: M.map.getCenter(), zoom: M.map.getZoom(), pitch: M.map.getPitch(), bearing: M.map.getBearing() } }; };
  const close = () => {
    if (kindOf() === 'list') return; N.play('close'); const o = from; from = null; hideBite();
    Object.assign(S, { tab: o ? o.tab : S.tab, hotel: null, sight: null, hood: null, place: null, taste: null });
    render(true); if (o) $('#view').scrollTop = o.y;
    layers(o ? o.layers : { trains: false, food: false }); if (!M) return;
    M.ready.then(() => { M.route(null); M.rings(null); stopLabels(); }); o ? M.fly({ ...o.cam, duration: 1100 }) : M.home();
  };
  const openPlace = p => { p.id ? N.land(p.id) : N.play(p.sound || 'pop'); enter(); S.place = p; render(true); sheet(false); layers(); };

  // Changes only what differs, so photos, focus and scrolling stay put. List rows are matched by hotel, so sorting moves them.
  const keyOf = e => e.nodeName === 'LI' ? e.querySelector('[data-hotel]')?.dataset.hotel : e.dataset?.key;
  const patch = (old, now) => {
    const rows = new Map([...old.childNodes].map(n => [keyOf(n), n])); rows.delete(undefined); let at = old.firstChild;
    for (const n of [...now.childNodes]) {
      const k = keyOf(n); let o = k ? rows.get(k) : at;
      if (!k) while (o && keyOf(o)) o = o.nextSibling;
      if (!o || o.nodeName !== n.nodeName || o.className !== n.className && o.parentNode.id === 'view') { old.insertBefore(n, at); continue; }
      if (o === at) at = at.nextSibling; else old.insertBefore(o, at);
      if (o.isEqualNode(n)) continue;
      if (o.nodeType !== 1) { o.nodeValue = n.nodeValue; continue; }
      for (const a of [...o.attributes]) if (!n.hasAttribute(a.name)) o.removeAttribute(a.name);
      for (const a of n.attributes) if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
      patch(o, n);
    }
    while (at) { const next = at.nextSibling; at.remove(); at = next; }
  };
  let shown = null, pressed = null;
  const render = top => {
    const v = $('#view'), html = S.place ? views.place(S.place) : views[S.tab](), screen = S.place ? 'place ' + S.place.name + S.place.ll : [S.tab, S.hotel, S.sight, S.hood].join();
    if (screen !== shown) { shown = screen; v.innerHTML = html; if (!top) v.scrollTop = 0; }
    else {
      const b = pressed && v.contains(pressed) ? pressed : null, y = b && b.getBoundingClientRect().top, t = document.createElement('template'); t.innerHTML = html; patch(v, t.content);
      // If something appeared or left above the button just pressed, keep that button under the finger.
      if (b && v.contains(b)) v.scrollTop += b.getBoundingClientRect().top - y;
    }
    if (top) v.scrollTop = 0; $('#back').hidden = kindOf() === 'list';
    document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === S.tab));
    syncPins(); keep();
  };

  // Map pieces
  const pins = {}, spots = {}; let stops = [], hintT, hideBite = () => {};
  const hint = t => { const e = $('#hint'); e.textContent = t; e.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => e.classList.remove('on'), 3200); };
  const mk = (cls, html, ll, label, fn, opt) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html; b.setAttribute('aria-label', label); b.addEventListener('click', e => { e.stopPropagation(); fn(); }); const m = new maplibregl.Marker({ element: b, ...opt }).setLngLat(ll); const add = m.addTo.bind(m); m.addTo = map => { add(map); b.setAttribute('aria-label', label); return m; }; return { b, m }; };
  const spot = id => (C.landmarks[id] || sightById[id]).ll;
  const secret = (id, say) => { const fresh = !S.found.includes(id); if (fresh) { S.found.push(id); keep(); N.play('secret', { wait: N.has(id) ? .7 : 0, keep: N.has(id) }); } hint(`${say}${fresh ? ` Secret ${S.found.length} of ${total}.` : ''}`); };
  const syncPins = () => {
    if (!M) return;
    if (X) { X.focus(S.place ? S.place.id : S.sight); }
    const list = new Set(hotels().map(h => h.id));
    for (const h of C.hotels) { const p = pins[h.id]; if (!p) continue; const c = cost(h); p.b.querySelector('b').textContent = c ? usd(c.total) : 'Call'; p.b.classList.toggle('on', S.hotel === h.id); p.b.classList.toggle('out', S.hotel ? S.hotel !== h.id : !list.has(h.id)); p.b.classList.toggle('loved', S.saved.includes(h.id)); }
    for (const k in spots) spots[k].b.classList.toggle('on', S.sight === k);
  };
  const LAYERS = [['hoods', 'Neighborhoods', A.house('#8a78d6')], ['trains', 'L trains', A.train('#c8102e')], ['metra', 'Metra', A.train('#1f3f8f')], ['food', 'Food', A.food('pizza')], ['sights', 'Things to do', A.icon('skate')], ['parking', 'Parking', '<svg viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="24" rx="6" fill="#2667b0"/><path d="M12 24V9h5.500a4.700 4.700 0 010 9.400H12" fill="none" stroke="#fff" stroke-width="3.500"/></svg>']];
  const drawLayers = () => { $('#layers').innerHTML = LAYERS.map(([k, t, i]) => `<button data-layer="${k}" aria-pressed="${S.layers[k]}">${i}${t}</button>`).join('') + `<button data-layer="snow" aria-pressed="${S.snow}"><svg viewBox="0 0 32 32"><path d="M16 4v24M5.600 10l20.800 12M26.400 10L5.600 22M12 6l4 4 4-4M12 26l4-4 4 4" fill="none" stroke="#3f8fce" stroke-width="2.500" stroke-linecap="round"/></svg>Snow</button>`; };
  const legend = () => {
    const e = $('#legend'), L = S.layers, h = [];
    if (L.trains) for (const l of ['red', 'blue', 'brown', 'green', 'orange', 'pink']) h.push([C.lines[l], cap(l) + ' Line']);
    e.hidden = !h.length || M.small(); e.innerHTML = h.map(([c, t]) => `<div><i style="background:${c}"></i>${t}</div>`).join('');
  };
  const stopLabels = () => {
    stops.forEach(m => m.remove()); stops = []; if (!S.hotel) return;
    stops = stopsOf(byId[S.hotel]).slice(0, 4).map((s, i) => { const d = document.createElement('div'); d.className = 'stop'; d.innerHTML = s.l.map(x => `<i style="background:${C.lines[x]}"></i>`).join('') + `${esc(s.n)}, ${s.m} min`; return new maplibregl.Marker({ element: d, anchor: i % 2 ? 'right' : 'left', offset: [i % 2 ? -10 : 10, 0] }).setLngLat(s.ll).addTo(M.map); });
  };
  // Names the two Metra stations on a drawn route.
  const metraStops = t => [t.a, t.b].forEach(n => { const d = document.createElement('div'); d.className = 'stop via'; d.innerHTML = `<i style="background:${metraLine[t.r].color}"></i>${esc(metraName(n))}`; stops.push(new maplibregl.Marker({ element: d, anchor: 'right', offset: [-12, 0] }).setLngLat(METRA.stations.find(s => s.n === n).ll).addTo(M.map)); });
  const layers = (o = {}) => {
    Object.assign(S.layers, o); drawLayers(); if (!M) return;
    M.ready.then(() => {
      M.show.hoods(S.layers.hoods, S.hood || (S.hotel && byId[S.hotel].hood)); for (const k of ['trains', 'metra', 'food', 'parking']) M.show[k](S.layers[k]); M.show.kinds(S.taste, !S.kids);
      for (const k in spots) S.layers.sights || S.sight === k ? spots[k].m.addTo(M.map) : spots[k].m.remove();
      if (!S.layers.food && !S.layers.parking) hideBite();
      legend(); zoomed();
    });
  };
  const zoomed = () => { const z = M.map.getZoom(), s = $('#stage'); s.classList.toggle('far', z < 13.300); s.classList.toggle('dim', !S.layers.hoods || !!S.hotel || z > 14.200); };
  const sheet = up => { $('#panel').classList.toggle('up', up); $('#grab').setAttribute('aria-expanded', up); $('#grab b').textContent = up ? 'Show the map' : 'Show more'; };

  const openHotel = id => {
    N.play('hotel'); enter(); hideBite(); const h = byId[id]; Object.assign(S, { tab: 'stay', hotel: id, last: id, sight: null, place: null, walk: 10, taste: null }); render(true); sheet(false); if (!M) return;
    layers({ trains: true }); M.ready.then(() => { M.route(null); M.rings(h, S.walk); stopLabels(); }); M.fly({ center: h.ll, zoom: M.small() ? 13.9 : 14.6, pitch: M.small() ? 48 : 54, bearing: -14 });
  };
  const closeHotel = () => { S.hotel = null; S.taste = null; if (M) M.ready.then(() => { M.rings(null); M.route(null); stopLabels(); }); };
  const openSight = id => { N.land(id); enter(); hideBite(); closeHotel(); Object.assign(S, { tab: 'do', sight: id, place: null }); render(true); sheet(false); if (!M) return; layers({ sights: true }); M.fly({ center: spot(id), ...(C.landmarks[id]?.real ? { zoom: 14.3, pitch: 56 } : { zoom: 15.3, pitch: 58 }), bearing: -16 }); };
  const openHood = id => { N.play('', { note: [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84][Object.keys(C.hoods).indexOf(id) % 11] }); enter(); hideBite(); closeHotel(); Object.assign(S, { tab: 'stay', hood: id, sight: null, place: null }); render(true); if (!M) return; layers({ hoods: true }); const f = CITY.hoods.features.find(f => f.properties.id === id), b = new maplibregl.LngLatBounds(); f.geometry.coordinates[0].forEach(p => b.extend(p)); M.map.fitBounds(b, { padding: { top: 90, bottom: 60, left: 50, right: 50 }, pitch: 45, bearing: -10, maxZoom: 14.500, duration: M.calm ? 0 : 1500 }); };
  const way = (id, by) => {
    const h = byId[S.hotel || S.last], s = sightById[id], m = by === 'metra' && metraTrip(h, id), t = m || CITY.trips[h.id][id]; if (!M) return; N.play(m ? 'metra' : t.t ? 'route' : 'tab'); sheet(false);
    let p = null; if (m) p = [...(m.l && M.slice(m.l, m.la, m.lb) || []), ...(M.metraSlice(m.r, m.a, m.b) || [])]; else if (t.t && t.l.length === 1) p = M.slice(t.l[0], t.a, t.b); const pts = [h.ll, ...(p || []), s.ll];
    layers({ trains: !m || !!m.l, metra: !!m, food: false }); spots[id].m.addTo(M.map); M.ready.then(() => { M.rings(null); M.route(pts, !!m); stopLabels(); if (m) metraStops(m); });
    const b = new maplibregl.LngLatBounds(); pts.forEach(q => b.extend(q)); M.map.fitBounds(b, { padding: M.small() ? { top: 175, bottom: 75, left: 50, right: 50 } : { top: 130, bottom: 130, left: 90, right: 90 }, pitch: 38, bearing: -6, maxZoom: 15, duration: M.calm ? 0 : 1500 });
    hint(m ? `${m.t} min: ${m.l ? `${cap(m.l)} Line, then ` : ''}${metraLine[m.r].name} to ${metraName(m.b)}` : t.t ? (t.l.length > 1 ? `${t.t} min: ${t.l.map(cap).join(' Line, then ')} Line` : `${t.t} min: ${cap(t.l[0])} Line, ${t.a} to ${t.b}`) : t.w > 45 ? 'Best by car or bus' : `${t.w} min on foot`);
  };
  const love = id => { const i = S.saved.indexOf(id); N.play(i < 0 ? 'save' : 'unsave'); if (i < 0) { S.saved.push(id); if (M && !M.calm) { const e = $('#sleigh'); e.classList.remove('fly'); void e.offsetWidth; e.classList.add('fly'); } hint(`${byId[id].name} saved`); } else S.saved.splice(i, 1); if (!S.saved.length) S.onlySaved = false; render(); };
  const copy = async () => { const t = `Chicago hotel shortlist, ${C.stay}:\n` + S.saved.map(id => { const h = byId[id], c = cost(h); return `${h.name} (${hoodOf(h).name}): ${c ? `about ${usd(c.total)} total, ${c.kind === 1 ? 'one room' : 'two rooms'}${S.cars ? `, parking for ${S.cars}` : ''}` : 'call for price'}`; }).join('\n'); try { await navigator.clipboard.writeText(t); hint('Copied. Paste it anywhere.'); } catch { hint('Copying was blocked by the browser.'); } };

  const sound = () => { N.set(S.sound); $('#sound').setAttribute('aria-pressed', S.sound); };
  let hadFood = false, flips = [], pizza = false, bulbs = 0, taps = {}, typed = '';

  // Clicks
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; pressed = b;
    if (d.step) N.play(+d.d > 0 ? 'up' : 'down'); else if (d.tab) N.play('tab'); else if (d.layer) N.play(S.layers[d.layer] || (d.layer === 'snow' && S.snow) ? 'tick' : { trains: 'trains', metra: 'metra', food: 'crunch', parking: 'parking', snow: 'snow' }[d.layer] || 'pop'); else if (d.taste || d.set || d.act || b.id === 'grab') N.play('tick');
    if (d.step) { S[d.step] = Math.max(0, S[d.step] + +d.d); render(); layers(); document.querySelector(`[data-step="${d.step}"][data-d="${d.d}"]`)?.focus(); }
    else if (d.taste) { if (!S.taste) hadFood = S.layers.food; S.taste = S.taste === d.taste ? null : d.taste; render(); layers({ food: !!S.taste || hadFood }); }
    else if (d.love) love(d.love);
    else if (d.hotel) openHotel(d.hotel);
    else if (d.way) way(d.way, d.by);
    else if (d.sight) openSight(d.sight);
    else if (d.set) { S[d.set] = isNaN(d.v) ? d.v : +d.v; render(); if (d.set === 'walk' && M) { const h = byId[S.hotel]; M.ready.then(() => { M.route(null); M.rings(h, S.walk); }); M.fly({ center: byId[S.hotel].ll, zoom: { 5: 15.200, 10: 14.500, 15: 13.900 }[S.walk], duration: 900 }); } }
    else if (d.tab) { from = null; hideBite(); closeHotel(); S.tab = d.tab; S.sight = S.place = S.hood = null; shown = null; render(true); layers({ food: false, trains: false, sights: d.tab !== 'stay' }); if (M) M.home(); }
    else if (d.layer === 'snow') { S.snow = !S.snow; flips = flips.filter(t => Date.now() - t < 5000).concat(Date.now()); if (flips.length > 4) { flips = []; S.snow = pizza = true; secret('pizza', 'Lake-effect deep dish.'); } drawLayers(); keep(); flakes(); }
    else if (d.layer) { const on = !S.layers[d.layer]; layers({ [d.layer]: on }); if (on && M) { if (d.layer === 'food' || d.layer === 'parking') { if (M.map.getZoom() < 13) M.fly({ center: S.hotel ? byId[S.hotel].ll : [-87.629, 41.889], zoom: 14, pitch: 40 }); hint(d.layer === 'food' ? (matchMedia('(hover:hover)').matches ? 'Click a place to see what it serves' : 'Tap a place to see what it serves') : 'Tap a P for the garage name'); }
      if (on && M && d.layer === 'metra') { if (!S.hotel) M.fly({ center: [-87.637, 41.878], zoom: 13.3, pitch: 52 }); hint('Metra runs from downtown to the south side and the suburbs'); } } }
    else if (b.id === 'grab') sheet(!$('#panel').classList.contains('up'));
    else if (b.id === 'back') close();
    else if (b.id === 'sound') { S.sound = !S.sound; sound(); keep(); N.play('up'); hint(S.sound ? 'Sound on' : 'Sound off'); }
    else if (d.act === 'saved') { S.onlySaved = !S.onlySaved; render(); }
    else if (d.act === 'copy') copy();
  });
  document.addEventListener('change', e => { if (e.target.id === 'sort') N.play('tick'); else if (e.target.dataset.todo && !e.target.checked) N.play('erase'); if (e.target.id === 'sort') { S.sort = e.target.value; render(); } const k = e.target.dataset.todo; if (k) { S.done = e.target.checked ? [...S.done, k] : S.done.filter(x => x !== k); keep(); } });

  // String lights
  { const n = 13, y = i => 10 + 11 * Math.sin((i % 1) * Math.PI), col = ['#ff5a5f', '#ffd36e', '#7fd1f0', '#8fd694']; let p = 'M0 10', o = ''; for (let k = 0; k < 4; k++) p += ` Q${k * 100 + 50} 34 ${k * 100 + 100} 10`; for (let i = 0; i < n; i++) { const x = 14 + i * 31, u = (x % 100) / 100, yy = 10 + 48 * u * (1 - u); o += `<g class="bulb" style="animation-delay:${-(i * .700) % 2.400}s"><path d="M${x - 1.500} ${yy}h3v4h-3z" fill="#0b3129"/><ellipse cx="${x}" cy="${yy + 9}" rx="4" ry="6" fill="${col[i % 4]}"/></g>`; } $('#lights').innerHTML = `<path d="${p}" fill="none" stroke="#0b3129" stroke-width="2"/>${o}`; }
  $('#sleigh').innerHTML = A.sleigh;
  $('#lights').addEventListener('click', e => { const b = e.target.closest('.bulb'); if (!b || b.dataset.lit) return; b.dataset.lit = 1; N.play('', { note: 72 + [0, 4, 7, 12, 16][bulbs % 5] }); b.querySelector('ellipse').setAttribute('fill', '#2fe06a'); if (++bulbs === 5 && M) { M.ready.then(() => M.show.river(true)); M.fly({ center: [-87.632, 41.8875], zoom: 14.4, pitch: 55 }); secret('river', 'They dye the river green for St. Patrick’s Day. You are early.'); } });
  addEventListener('keydown', e => { if (e.key === 'Escape') return close(); if (e.key.length !== 1) return; typed = (typed + e.key.toLowerCase()).slice(-7); if (typed === 'ketchup') secret('ketchup', 'Never on a Chicago hot dog.'); });

  // Snow
  const cv = $('#snow'), cx = cv.getContext('2d'); let fl = [], snowing = false;
  const size = () => { cv.width = cv.clientWidth; cv.height = cv.clientHeight; fl = Array.from({ length: Math.min(85, cv.width * cv.height / 9000 | 0) }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: 1.500 + Math.random() * 2.800, v: .35 + Math.random() * .8, p: Math.random() * 7 })); };
  const fall = t => { if (!S.snow) { cx.clearRect(0, 0, cv.width, cv.height); snowing = false; return; } cx.clearRect(0, 0, cv.width, cv.height); cx.fillStyle = '#fff'; cx.strokeStyle = 'rgba(90,150,180,.35)'; for (const f of fl) { f.y += f.v; f.x += Math.sin(t / 1400 + f.p) * .35; if (f.y > cv.height + 5) { f.y = -5; f.x = Math.random() * cv.width; } if (pizza) { cx.save(); cx.translate(f.x, f.y); cx.rotate(f.p + t / 1500); const r = f.r * 3.4; cx.fillStyle = '#c98a4a'; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.fillStyle = '#ffd36e'; cx.beginPath(); cx.arc(0, 0, r * .78, 0, 7); cx.fill(); cx.fillStyle = '#d4213d'; for (const [x, y] of [[-.3, -.2], [.32, -.1], [0, .38]]) { cx.beginPath(); cx.arc(x * r, y * r, r * .2, 0, 7); cx.fill(); } cx.restore(); cx.fillStyle = '#fff'; continue; } cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill(); cx.stroke(); } requestAnimationFrame(fall); };
  const flakes = () => { if (S.snow && !snowing && !(M && M.calm)) { snowing = true; requestAnimationFrame(fall); } };
  addEventListener('resize', size); size(); flakes();

  if (M) {
    CITY.hoods.features.forEach(f => { const k = f.properties.id, h = C.hoods[k], o = mk('hood', `<span>${h.name}</span>`, { loop: [-87.6095, 41.8785], westloop: [-87.6545, 41.8785], rivernorth: [-87.6445, 41.9035], magmile: [-87.6065, 41.8985], goldcoast: [-87.6155, 41.9075], chinatown: [-87.6365, 41.846], southloop: [-87.6175, 41.8585], wicker: [-87.679, 41.9195], lakeview: [-87.661, 41.9465], lincolnpark: [-87.653, 41.924] }[k] || f.properties.c, `${h.name}: ${h.blurb}`, () => openHood(k)); o.b.style.setProperty('--c', h.color); o.m.addTo(M.map); });
    C.hotels.forEach((h, i) => { const o = mk('pin', `<span>${A.house(hoodOf(h).color)}<b></b></span>`, h.ll, h.name, () => openHotel(h.id), { anchor: 'bottom' }); o.b.style.setProperty('--i', i); o.m.addTo(M.map); pins[h.id] = o; });
    C.sights.forEach((s, i) => { const o = mk('sight i-' + s.icon, `<span>${A.icon(s.icon)}</span>`, spot(s.id), s.name, () => openSight(s.id)); o.b.style.setProperty('--i', i); spots[s.id] = o; });
    M.map.on('zoom', zoomed); if (M.small()) document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
    if (X) X.watch.push(() => { for (const k in spots) if (X.by[k]) { const t = Math.round(X.by[k].g.visible ? X.tall(X.by[k]) : 0); if (spots[k].t !== t) { spots[k].t = t; spots[k].m.setOffset([0, -t - 20]); } } });
    // A small card marks the place on the map. The details are in the side menu.
    // The tapped food or parking icon, a bit bigger. Its details open in the side menu.
    const bite = document.createElement('div'); bite.id = 'bite'; bite.setAttribute('aria-hidden', 'true'); const bm = new maplibregl.Marker({ element: bite }); let at = null;
    const showBite = (ll, name, art, c) => { if (at !== name + ll) { at = name + ll; bite.innerHTML = `<div style="--c:${c}">${art}</div>`; bm.setLngLat(ll).addTo(M.map); } };
    hideBite = () => { if (at !== null) { at = null; bm.remove(); } };
    const near = (p, l, r) => { const on = l.filter(x => M.map.getLayoutProperty(x, 'visibility') !== 'none'); if (!on.length) return null; return M.map.queryRenderedFeatures([[p.x - r, p.y - r], [p.x + r, p.y + r]], { layers: on }).map(f => { const q = M.map.project(f.geometry.coordinates || [0, 0]); return [Math.hypot(q.x - p.x, q.y - p.y), f]; }).sort((a, b) => a[0] - b[0])[0]?.[1]; };
    let away; for (const k of ['dblclick', 'zoomstart', 'dragstart']) M.map.on(k, () => clearTimeout(away));
    const touch = e => {
      clearTimeout(away);
      const p = e.point, f = near(p, ['food', 'bites'], 12); if (f) { const { n, k, c } = f.properties, ll = f.geometry.coordinates; showBite(ll, n, A.food(k), c); return openPlace({ name: n, kind: C.food[k][0], ll, art: A.food(k), sound: { coffee: 'sip', tea: 'sip', cafe: 'sip', boba: 'sip', bar: 'clink', drinks: 'clink', pub: 'clink' }[k] || 'crunch', link: 'Menu and hours' }); }
      const id = X && X.pick(p);
      if (id && id.startsWith('egg:')) { X.jump(id); N.play(id.slice(4)); return secret(id.slice(4), C.secrets[id.slice(4)].say); }
      if (id) { X.jump(id); taps[id] = (taps[id] || 0) + 1; if (id === 'bean' && taps.bean === 3) return secret('bean', 'Magical fruit. The Bean likes to bounce.'); if (sightById[id]) return openSight(id); const l = C.landmarks[id]; hideBite(); return openPlace({ id, name: l.name, kind: 'Landmark', ll: l.ll, text: l.fact, link: 'Open in Google Maps' }); }
      const g = near(p, ['garages'], 12); if (g) { const ll = g.geometry.coordinates, n = g.properties.n, art = LAYERS.find(l => l[0] === 'parking')[2]; showBite(ll, n, art, '#2667b0'); return openPlace({ name: n, kind: 'Parking', sound: 'parking', ll, art, text: 'Check rates and height limits before you go.', link: 'Open in Google Maps' }); }
      const h = S.layers.hoods && M.map.queryRenderedFeatures(p, { layers: ['hoods'] })[0], area = h && h.properties.id, open = kindOf();
      if ((open === 'list' && M.map.getZoom() <= 14.2 || open === 'hood') && area && area !== S.hood) return openHood(area);
      // Blank map closes whatever is open. The short wait lets a double tap zoom instead.
      if (open !== 'list') { clearTimeout(away); away = setTimeout(close, 260); }
    };
    M.map.on('click', touch);
    M.map.on('mousemove', e => { if (!M.map.isMoving()) M.map.getCanvas().style.cursor = near(e.point, ['food', 'bites', 'garages'], 9) || (X && X.pick(e.point)) ? 'pointer' : ''; });
    M.ready.then(() => setTimeout(() => hint(M.small() ? 'Tap an area, a hotel or a landmark' : 'Click any neighborhood, hotel or landmark'), 1200));
  }
  sound(); render(true); layers();
}
