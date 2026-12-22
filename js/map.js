// The map: drawn from local data, no outside tile service.
window.MAP = (() => {
  const C = window.CONTENT, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.getElementById('map');
  if (!window.maplibregl) { el.innerHTML = '<p style="padding:90px 24px">The map could not load. Check the internet connection and refresh. The hotel list still works.</p>'; return null; }
  const empty = { type: 'FeatureCollection', features: [] };
  const line = c => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c } });
  const small = () => innerWidth <= 860;
  const home = () => small() ? { center: [-87.632, 41.898], zoom: 11, pitch: 42, bearing: -8 } : { center: [-87.63, 41.893], zoom: 12.45, pitch: 48, bearing: -10 };

  // Real buildings step aside where a landmark model stands.
  const spots = Object.values(C.landmarks).map(l => l.ll);
  // A fixed-size tower clears every building that touches its footprint, however big or oddly shaped.
  const holds = (r, x, y) => r.reduce((c, a, i) => { const b = r[i ? i - 1 : r.length - 1]; return (a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] ? !c : c; }, false);
  const towers = Object.values(C.landmarks).filter(l => l.clears), grid = [-1, -.75, -.5, -.25, 0, .25, .5, .75, 1];
  const under = ring => towers.some(({ ll, clears: [w, d] }) => { if (Math.abs(ring[0][0] - ll[0]) > .006 || Math.abs(ring[0][1] - ll[1]) > .005) return false; const r = ring.map(p => [(p[0] - ll[0]) * 82900, (p[1] - ll[1]) * 111000]); return r.some(p => Math.abs(p[0]) < w && Math.abs(p[1]) < d) || grid.some(a => grid.some(b => holds(r, a * w, b * d))); });
  const clear = set => ({ type: 'FeatureCollection', features: set.features.filter(f => { const p = f.geometry.coordinates[0][0]; return !under(f.geometry.coordinates[0]) && !spots.some(q => Math.hypot((p[0] - q[0]) * 82900, (p[1] - q[1]) * 111000) < 65); }) });
  const dots = C.food, kind = PLACES.food.map((_, i) => EXTRAS.kinds[i]);
  const map = new maplibregl.Map({
    container: el, ...home(), minZoom: 10, maxZoom: 17, maxPitch: 62, attributionControl: false,
    maxBounds: [[-87.86, 41.72], [-87.44, 42.03]],
    style: {
      version: 8,
      sources: {
        water: { type: 'geojson', data: BASE.water }, green: { type: 'geojson', data: BASE.green }, sand: { type: 'geojson', data: BASE.sand },
        roads: { type: 'geojson', data: BASE.roads }, buildings: { type: 'geojson', data: clear(BUILDINGS) }, blocks: { type: 'geojson', data: clear(BLOCKS.buildings) },
        lanes: { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: BLOCKS.roads } } },
        trees: { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'MultiPoint', coordinates: BASE.trees } } },
        hoods: { type: 'geojson', data: { ...CITY.hoods, features: CITY.hoods.features.map((f, i) => ({ ...f, id: i, properties: { ...f.properties, color: C.hoods[f.properties.id].color } })) } },
        rings: { type: 'geojson', data: empty },
        tracks: { type: 'geojson', data: { type: 'FeatureCollection', features: Object.entries(CITY.tracks).map(([k, c]) => ({ ...line(c), properties: { l: k, color: C.lines[k] } })) } },
        stations: { type: 'geojson', data: { type: 'FeatureCollection', features: CITY.stations.map(s => ({ type: 'Feature', properties: { id: s.id }, geometry: { type: 'Point', coordinates: s.ll } })) } },
        trains: { type: 'geojson', data: empty },
        food: { type: 'geojson', data: { type: 'FeatureCollection', features: PLACES.food.map(([x, y, t, n], i) => ({ type: 'Feature', id: i, properties: { t, n, k: kind[i], c: dots[kind[i]][1] }, geometry: { type: 'Point', coordinates: [x, y] } })) } },
        garages: { type: 'geojson', data: { type: 'FeatureCollection', features: PLACES.garages.map(([x, y, n]) => ({ type: 'Feature', properties: { n }, geometry: { type: 'Point', coordinates: [x, y] } })) } },
        river: { type: 'geojson', data: EXTRAS.river },
        metra: { type: 'geojson', data: { type: 'FeatureCollection', features: METRA.lines.map(m => ({ ...line(m.path), properties: { color: m.color } })) } },
        route: { type: 'geojson', data: empty }
      },
      layers: [
        { id: 'land', type: 'background', paint: { 'background-color': '#f7fbfd' } },
        { id: 'sand', type: 'fill', source: 'sand', paint: { 'fill-color': '#f6ecd2' } },
        { id: 'green', type: 'fill', source: 'green', paint: { 'fill-color': '#d3eadb' } },
        { id: 'hoods', type: 'fill', source: 'hoods', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0, 'fill-opacity-transition': { duration: 500 } } },
        { id: 'road3', type: 'line', source: 'roads', minzoom: 12.8, filter: ['==', ['get', 'k'], 3], paint: { 'line-color': '#c9dbe4', 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 13, .5, 17, 9] } },
        { id: 'road4', type: 'line', source: 'lanes', minzoom: 12.8, paint: { 'line-color': '#c9dbe4', 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 13, .5, 17, 9] } },
        { id: 'road2', type: 'line', source: 'roads', filter: ['==', ['get', 'k'], 2], paint: { 'line-color': '#c3d7e1', 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 11, .4, 17, 13] } },
        { id: 'road1', type: 'line', source: 'roads', filter: ['==', ['get', 'k'], 1], paint: { 'line-color': '#b4ccd9', 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 10, .5, 17, 16] } },
        { id: 'water', type: 'fill', source: 'water', paint: { 'fill-color': '#8ecbe6' } },
        { id: 'river', type: 'fill', source: 'river', paint: { 'fill-color': '#1fc45a', 'fill-opacity': 0, 'fill-opacity-transition': { duration: 1800 } } },
        { id: 'shore', type: 'line', source: 'water', paint: { 'line-color': '#fff', 'line-width': 2.5, 'line-opacity': .8 } },
        { id: 'road0', type: 'line', source: 'roads', filter: ['==', ['get', 'k'], 0], paint: { 'line-color': '#9ab9c9', 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 10, 1, 17, 15] } },
        { id: 'hoodline', type: 'line', source: 'hoods', layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 2.5, 'line-opacity': 0, 'line-opacity-transition': { duration: 500 } } },
        { id: 'ring', type: 'fill', source: 'rings', paint: { 'fill-color': '#ffb52e', 'fill-opacity': ['match', ['get', 'm'], 5, .34, 10, .24, .17] } },
        { id: 'ringline', type: 'line', source: 'rings', layout: { 'line-join': 'round' }, paint: { 'line-color': '#e08a00', 'line-width': ['match', ['get', 'm'], 5, 2.5, 1.8] } },
        { id: 'metrabed', type: 'line', source: 'metra', layout: { visibility: 'none' }, paint: { 'line-color': '#4a5a62', 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 3, 15, 8] } },
        { id: 'metra', type: 'line', source: 'metra', layout: { visibility: 'none' }, paint: { 'line-color': '#fff', 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1.4, 15, 5], 'line-dasharray': [.5, .9] } },
        { id: 'trackbed', type: 'line', source: 'tracks', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': 6, 'line-opacity': 0 } },
        { id: 'tracks', type: 'line', source: 'tracks', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2.2, 15, 4.5], 'line-offset': ['match', ['get', 'l'], 'red', -2, 'blue', 0, 'brown', -4.5, 'green', 2.5, 'orange', 5, 'pink', 0, 0], 'line-opacity': 0, 'line-opacity-transition': { duration: 400 } } },
        { id: 'trees', type: 'symbol', source: 'trees', minzoom: 12, layout: { 'icon-image': 'tree', 'icon-allow-overlap': false, 'icon-padding': 5, 'icon-anchor': 'bottom', 'icon-size': ['interpolate', ['linear'], ['zoom'], 12, .16, 16, .62] } },
        { id: 'blocks', type: 'fill-extrusion', source: 'blocks', minzoom: 12.8, paint: { 'fill-extrusion-color': ['interpolate', ['linear'], ['get', 'h'], 6, '#ecd9cd', 14, '#efe3d8', 28, '#eff5f8', 90, '#dbe8ef'], 'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, ['*', 1.25, ['get', 'h']]], 'fill-extrusion-base': ['get', 'm'], 'fill-extrusion-opacity': .8 } },
        { id: 'buildings', type: 'fill-extrusion', source: 'buildings', minzoom: 12.3, paint: { 'fill-extrusion-color': ['interpolate', ['linear'], ['get', 'h'], 28, '#eff5f8', 90, '#dbe8ef', 220, '#bfd6e3', 440, '#9fc0d3'], 'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 12.3, 0, 13.4, ['get', 'h']], 'fill-extrusion-base': ['interpolate', ['linear'], ['zoom'], 12.3, 0, 13.4, ['get', 'm']], 'fill-extrusion-opacity': .62 } },
        { id: 'food', type: 'circle', source: 'food', layout: { visibility: 'none' }, paint: { 'circle-color': ['get', 'c'], 'circle-radius': 0, 'circle-radius-transition': { duration: 500 }, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.2 } },
        { id: 'bites', type: 'symbol', source: 'food', minzoom: 14.1, layout: { visibility: 'none', 'icon-image': ['concat', 'food-', ['get', 'k']], 'icon-size': ['interpolate', ['linear'], ['zoom'], 14.1, .3, 16.5, .52], 'icon-padding': 1 } },
        { id: 'garages', type: 'symbol', source: 'garages', layout: { visibility: 'none', 'icon-image': 'garage', 'icon-size': .5, 'icon-allow-overlap': true } },
        { id: 'stations', type: 'circle', source: 'stations', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 2.4, 15, 6], 'circle-color': '#fff', 'circle-stroke-color': '#14302a', 'circle-stroke-width': 2, 'circle-opacity': 0, 'circle-stroke-opacity': 0 } },
        { id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#d4213d', 'line-width': 5, 'line-dasharray': [0, 2] } },
        { id: 'trains', type: 'symbol', source: 'trains', layout: { visibility: 'none', 'icon-image': ['concat', 'train-', ['get', 'l']], 'icon-rotate': ['get', 'r'], 'icon-rotation-alignment': 'map', 'icon-allow-overlap': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 11, .4, 15, .85] } }
      ]
    }
  });
  map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: '© OpenStreetMap contributors, OpenFreeMap, City of Chicago, Metra' }), 'bottom-right');
  // Shift and drag turns the camera. The map already does this for Ctrl and drag, so pass it on as that.
  map.boxZoom.disable();
  map.getCanvasContainer().addEventListener('mousedown', e => {
    if (!e.shiftKey || e.ctrlKey || e.button) return; e.preventDefault(); e.stopPropagation(); map.getCanvas().focus({ preventScroll: true });
    e.target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window, detail: e.detail, button: 0, buttons: 1, clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY, ctrlKey: true }));
  }, true);
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');

  const draw = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x); return x.getImageData(0, 0, w, h); };
  const tri = (x, c, a, b, d, e) => { x.fillStyle = c; x.beginPath(); x.moveTo(a, b); x.lineTo(a - d, e); x.lineTo(a + d, e); x.fill(); };
  const img = (n, d) => map.hasImage(n) || map.addImage(n, d, { pixelRatio: 1 });
  const ready = new Promise(res => map.on('load', () => {
    img('tree', draw(40, 52, x => { x.fillStyle = '#8a6242'; x.fillRect(17, 42, 6, 10); tri(x, '#2f7d5d', 20, 14, 19, 44); tri(x, '#3b9170', 20, 4, 14, 30); tri(x, '#fff', 20, 2, 7, 15); tri(x, '#fff', 13, 24, 5, 31); }));
    img('garage', draw(44, 44, x => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(0, 0, 44, 44, 11); x.fill(); x.fillStyle = '#2667b0'; x.beginPath(); x.roundRect(4, 4, 36, 36, 8); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 29px sans-serif'; x.textAlign = 'center'; x.fillText('P', 22, 33); }));
    for (const [k, c] of Object.entries(C.lines)) img('train-' + k, draw(24, 62, x => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(0, 0, 24, 62, 8); x.fill(); x.fillStyle = c; x.beginPath(); x.roundRect(3, 3, 18, 56, 6); x.fill(); x.fillStyle = '#fff'; for (const y of [15, 28, 41]) x.fillRect(7, y, 10, 8); x.fillStyle = '#ffe08a'; x.fillRect(5, 5, 5, 4); x.fillRect(14, 5, 5, 4); }));
    Promise.all(Object.entries(C.food).map(([k, [, c]]) => new Promise(ok => { const i = new Image(); i.onload = () => { img('food-' + k, draw(88, 88, x => { x.fillStyle = '#fff'; x.beginPath(); x.arc(44, 44, 42, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = c; x.stroke(); x.drawImage(i, 18, 18, 52, 52); })); ok(); }; i.onerror = ok; i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="104" height="104" viewBox="0 0 32 32">${ART.foodRaw[k]}</svg>`); }))).then(res);
  }));

  // Trains run back and forth along the real track shapes.
  const K = 0.744;
  const runs = Object.entries(CITY.tracks).map(([l, c]) => { let d = 0; const s = c.map((p, i) => i ? (d += Math.hypot((p[0] - c[i - 1][0]) * K, p[1] - c[i - 1][1])) : 0); return { l, c, s, len: d }; });
  const at = (r, d) => { let lo = 0, hi = r.s.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; r.s[m] <= d ? lo = m : hi = m; } const a = r.c[lo], b = r.c[hi], t = (d - r.s[lo]) / ((r.s[hi] - r.s[lo]) || 1); return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], r: Math.atan2((b[0] - a[0]) * K, b[1] - a[1]) * 180 / Math.PI }; };
  let trains = false, last = 0;
  const N = 5;
  const place = now => {
    const f = [];
    for (const r of runs) for (let i = 0; i < N; i++) { const q = ((now * .0000011 / r.len) + i * 2 / N) % 2, back = q > 1, o = at(r, (back ? 2 - q : q) * r.len); f.push({ type: 'Feature', properties: { l: r.l, r: o.r + (back ? 180 : 0) }, geometry: { type: 'Point', coordinates: o.p } }); }
    map.getSource('trains').setData({ type: 'FeatureCollection', features: f });
  };
  const tick = now => { if (!trains) return; if (now - last > 45 && !document.hidden) { last = now; place(now); } requestAnimationFrame(tick); };

  // Walking areas grow outward from the hotel.
  let ringRun = 0;
  const rings = (h, max) => {
    const id = ++ringRun, src = map.getSource('rings');
    if (!h) return src.setData(empty);
    const fs = CITY.iso.features.filter(f => f.properties.h === h.id && f.properties.m <= max), t0 = performance.now();
    const step = now => {
      if (id !== ringRun) return;
      const e = now - t0; let done = true;
      src.setData({ type: 'FeatureCollection', features: fs.map(f => { let t = calm ? 1 : Math.min(1, Math.max(0, (e - (f.properties.m / 5 - 1) * 260) / 800)); if (t < 1) done = false; t = 1 - (1 - t) ** 3; return { ...f, geometry: { type: 'Polygon', coordinates: f.geometry.coordinates.map(r => r.map(p => [h.ll[0] + (p[0] - h.ll[0]) * t, h.ll[1] + (p[1] - h.ll[1]) * t])) } }; }) });
      if (!done) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  let routeRun = 0;
  const route = (pts, wide) => {
    const id = ++routeRun, src = map.getSource('route');
    if (!pts) return src.setData(empty); map.setPaintProperty('route', 'line-width', wide ? 8 : 5); map.setPaintProperty('route', 'line-dasharray', wide ? [0, 1.3] : [0, 2]); // wide enough to cover the Metra track
    let d = 0; const s = pts.map((p, i) => i ? (d += Math.hypot((p[0] - pts[i - 1][0]) * K, p[1] - pts[i - 1][1])) : 0), r = { c: pts, s, len: d }, t0 = performance.now();
    const step = now => {
      if (id !== routeRun) return;
      const t = calm ? 1 : Math.min(1, (now - t0) / 1600), k = d * t, c = pts.filter((_, i) => s[i] < k); c.push(at(r, k).p);
      if (c.length > 1) src.setData(line(c));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  // Slice of track between two named stations on one line.
  const slice = (l, a, b) => {
    const pt = n => CITY.stations.filter(s => s.n === n && s.l.includes(l))[0], c = CITY.tracks[l], A = pt(a), B = pt(b); if (!A || !B) return null;
    const near = q => c.reduce((m, p, i) => { const d = Math.hypot((p[0] - q[0]) * K, p[1] - q[1]); return d < m[0] ? [d, i] : m; }, [9, 0])[1], i = near(A.ll), j = near(B.ll);
    return i <= j ? c.slice(i, j + 1) : c.slice(j, i + 1).reverse();
  };

  // The same for Metra. Its path has few points, so the ends are cut at the exact spot beside each station.
  const metraSlice = (r, a, b) => {
    const pt = n => METRA.stations.find(s => s.n === n && s.l.includes(r))?.ll, c = METRA.lines.find(l => l.id === r).path, A = pt(a), B = pt(b); if (!A || !B) return null;
    const on = q => c.slice(1).reduce((m, e, i) => { const s = c[i], dx = (e[0] - s[0]) * K, dy = e[1] - s[1], t = Math.max(0, Math.min(1, ((q[0] - s[0]) * K * dx + (q[1] - s[1]) * dy) / (dx * dx + dy * dy || 1))), p = [s[0] + (e[0] - s[0]) * t, s[1] + dy * t], d = Math.hypot((p[0] - q[0]) * K, p[1] - q[1]); return d < m.d ? { d, k: i + t, p } : m; }, { d: 9 });
    const i = on(A), j = on(B), [u, v] = i.k <= j.k ? [i, j] : [j, i], o = [u.p, ...c.slice(Math.floor(u.k) + 1, Math.floor(v.k) + 1), v.p]; return i.k <= j.k ? o : o.reverse();
  };

  const set = (l, p, v) => map.setPaintProperty(l, p, v);
  const show = {
    hoods(on, focus) { { const v = k => focus ? ['case', ['==', ['get', 'id'], focus], .3 * k, .08 * k] : .42 * k; set('hoods', 'fill-opacity', on ? ['interpolate', ['linear'], ['zoom'], 13.2, v(1), 14.8, v(.35)] : 0); }; set('hoodline', 'line-opacity', on ? (focus ? ['case', ['==', ['get', 'id'], focus], 1, .25] : .9) : 0); },
    trains(on) { const flat = v => !on ? 0 : window.SCENE ? ['interpolate', ['linear'], ['zoom'], 13, v, 13.5, 0] : v; set('tracks', 'line-opacity', flat(1)); set('trackbed', 'line-opacity', flat(.85)); set('stations', 'circle-opacity', flat(1)); set('stations', 'circle-stroke-opacity', flat(1)); if (window.SCENE) return SCENE.trains(on); map.setLayoutProperty('trains', 'visibility', on ? 'visible' : 'none'); if (on && !trains) { trains = !calm; place(0); if (!calm) requestAnimationFrame(tick); } else if (!on) trains = false; },
    metra(on) { for (const l of ['metrabed', 'metra']) map.setLayoutProperty(l, 'visibility', on ? 'visible' : 'none'); if (window.SCENE) SCENE.metra(on); },
    river(on) { set('river', 'fill-opacity', on ? .95 : 0); },
    kinds(k, bars) { const f = k ? ['==', ['get', 'k'], k] : bars ? null : ['!=', ['get', 'k'], 'bar']; map.setFilter('food', f); map.setFilter('bites', f); },
    food(on) { map.setLayoutProperty('bites', 'visibility', on ? 'visible' : 'none'); if (on) map.setLayoutProperty('food', 'visibility', 'visible'); requestAnimationFrame(() => set('food', 'circle-radius', on ? ['interpolate', ['linear'], ['zoom'], 11, 1.6, 14, 4, 17, 9] : 0)); if (!on) setTimeout(() => map.getPaintProperty('food', 'circle-radius') === 0 && map.setLayoutProperty('food', 'visibility', 'none'), 500); },
    parking(on) { map.setLayoutProperty('garages', 'visibility', on ? 'visible' : 'none'); }
  };
  const fly = o => map[calm ? 'jumpTo' : 'flyTo']({ duration: 1700, ...o });
  return { map, ready, rings, route, slice, metraSlice, show, fly, home: () => fly(home()), small, calm };
})();
