// Puts the 3D models on the map, keeps them a readable size at every zoom (a few well-known towers stay life-size), and moves the trains.
window.SCENE = window.THREE && window.MAP && (() => {
  const T = THREE, C = window.CONTENT, { map, calm } = MAP, O = [-87.63, 41.89], mo = maplibregl.MercatorCoordinate.fromLngLat(O, 0), mu = mo.meterInMercatorCoordinateUnits();
  const loc = ll => { const m = maplibregl.MercatorCoordinate.fromLngLat(ll, 0); return [(m.x - mo.x) / mu, (m.y - mo.y) / mu]; };
  const base = new T.Matrix4().makeTranslation(mo.x, mo.y, 0).scale(new T.Vector3(mu, -mu, mu)).multiply(new T.Matrix4().makeRotationX(Math.PI / 2));
  const scene = new T.Scene(), cam = new T.Camera(), full = new T.Matrix4(); let gl3;
  scene.add(new T.HemisphereLight('#ffffff', '#b9cfe0', .78)); const sun = new T.DirectionalLight('#fff2dc', .5); sun.position.set(-.7, 1, .8); scene.add(sun);
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const shadow = new T.MeshBasicMaterial({ color: '#3b6c86', transparent: true, opacity: .2, depthWrite: false }), disc = new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2);
  const items = [];
  const put = (id, group, ll, o) => { const [x, z] = loc(ll), s = new T.Mesh(disc, shadow); s.scale.set(o.w * .62, 1, o.w * .5); s.position.set(o.w * .07, .3, o.w * -.05); group.add(s); group.position.set(x, 0, z); scene.add(group); const it = { id, g: group, ll, x, z, k: 1, want: 1, n: items.length, ...o }; items.push(it); return it; };

  const alive = (g, id) => { if (window.MOVES && MOVES[id]) MOVES[id](g); return g; };
  for (const [id, m] of Object.entries(C.landmarks)) { const d = MODELS.land[m.model || id]; if (d) put(id, alive(d.build(), m.model || id), m.ll, { w: d.w, h: d.h * (m.foot?.[2] || 1), px: m.px, real: m.real, foot: m.foot || [1, 1], small: !m.main, kind: 'land' }); }

  for (const [id, m] of Object.entries(C.secrets)) { const d = MODELS.eggs[id]; put('egg:' + id, alive(d.build(), id), m.ll, { w: d.w, h: d.h, px: m.px, small: id !== 'monster', kind: 'egg' }); }

  // Trees
  const pts = BASE.trees.concat(BLOCKS.trees).filter((_, i) => i % 2 === 0).map(loc).filter(p => !items.some(t => t.kind !== 'egg' && Math.hypot(p[0] - t.x, p[1] - t.z) < 85)), pine = MODELS.pine(), forest = new T.InstancedMesh(pine.geo(pine.a), MODELS.solid, pts.length); forest.frustumCulled = false; scene.add(forest);
  let treeS = 0; const treeSize = s => { if (Math.abs(s / treeS - 1) < .04) return; treeS = s; const m = new T.Matrix4(); pts.forEach(([x, z], i) => { const q = s * (.75 + (i * 37 % 50) / 100); m.makeScale(q, q, q).setPosition(x, 0, z); forest.setMatrixAt(i, m); }); forest.instanceMatrix.needsUpdate = true; };

  // Tracks: raised above the street, or at street level where the real line is a subway.
  const under = { red: ['North/Clybourn', 'Clark/Division', 'Chicago', 'Grand', 'Lake', 'Monroe', 'Jackson', 'Harrison'], blue: ['Logan Square', 'Belmont', 'Division', 'Chicago', 'Grand', 'Clark/Lake', 'Washington', 'Monroe', 'Jackson', 'LaSalle', 'Clinton'] };
  const isUnder = s => s.l.some(l => under[l] && under[l].includes(s.n)) && s.l.every(l => under[l] && under[l].includes(s.n));
  const rail = new T.Group(), fleet = [], stops = []; rail.visible = false; scene.add(rail); const deckG = new T.Group(); rail.add(deckG);
  const lines = Object.entries(CITY.tracks).map(([l, c]) => {
    const p = c.map(loc), st = CITY.stations.filter(s => s.l.includes(l)).map(s => ({ p: loc(s.ll), u: under[l] && under[l].includes(s.n) }));
    let e = p.map(q => { let b = 1e12, u = false; for (const s of st) { const d = (s.p[0] - q[0]) ** 2 + (s.p[1] - q[1]) ** 2; if (d < b) { b = d; u = s.u; } } return u ? 0 : 1; });
    for (let r = 0; r < 3; r++) e = e.map((v, i) => (v + (e[i - 1] ?? v) + (e[i + 1] ?? v)) / 3);
    let d = 0; const s = p.map((q, i) => i ? (d += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1])) : 0);
    const k = new MODELS.Kit(), col = new T.Color(C.lines[l]), dark = new T.Color('#6f8089'), W = 8, L = MODELS.LIFT; let next = 0;
    const quad = (a, b, c2, d2, n, co) => { for (const v of [a, b, c2, a, c2, d2]) { k.a[0].push(...v); k.a[1].push(...n); k.a[2].push(co.r, co.g, co.b); } };
    // Lines that share a structure each get their own stripe on it, so colors never overlap.
    const lane = CITY.lanes[l], nrm = p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], g = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / g, -(b[0] - a[0]) / g]; });
    const half = lane.map(q => .55 + .45 * Math.min(1, (1 - q[1]) * 2)); // one line alone gets a slimmer deck
    const edge = (i, t, y) => [p[i][0] + nrm[i][0] * t * half[i], y, p[i][1] + nrm[i][1] * t * half[i]], up = i => e[i] * L + .6;
    for (let i = 1; i < p.length; i++) {
      const a = i - 1, [oa, wa] = lane[a], [ob, wb] = lane[i], y = up(a), Y = up(i);
      quad(edge(a, 2 * W * (oa - wa / 2), y), edge(i, 2 * W * (ob - wb / 2), Y), edge(i, 2 * W * (ob + wb / 2), Y), edge(a, 2 * W * (oa + wa / 2), y), [0, 1, 0], col);
      for (const q of [W, -W]) quad(edge(a, q, y - .1), edge(i, q, Y - .1), edge(i, q, Math.max(0, Y - 3)), edge(a, q, Math.max(0, y - 3)), [nrm[i][0] * q / W, 0, nrm[i][1] * q / W], dark);
      for (; next < s[i]; next += 70) if (e[i] * L > 5) for (const q of [.8 * W, -.8 * W]) { const c = edge(i, q, 0); k.box(1.8, e[i] * L, 1.8, '#6f8089', c[0], 0, c[2]); }
    }
    deckG.add(k.done()); return { l, p, e, s, len: d };
  });
  const along = (r, d) => { d = Math.max(0, Math.min(r.len, d)); let a = 0, b = r.s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; r.s[m] <= d ? a = m : b = m; } const t = (d - r.s[a]) / ((r.s[b] - r.s[a]) || 1), A = r.p[a], B = r.p[b]; return [A[0] + (B[0] - A[0]) * t, r.e[a] + (r.e[b] - r.e[a]) * t, A[1] + (B[1] - A[1]) * t]; };
  const add = (r, make, n, v, gap) => { for (let i = 0; i < n; i++) { const cars = make().map(c => { r.g.add(c); return c; }); fleet.push({ r, cars, v, gap, at: i / n * 2 }); } };
  for (const r of lines) { r.g = rail; const proto = MODELS.car(C.lines[r.l]), n = Math.max(4, Math.round(r.len / 7000)); add(r, () => [0, 1, 2].map(() => proto.clone()), n, 75, 59); }
  const metra = new T.Group(); metra.visible = false; scene.add(metra);
  { const loco = MODELS.metraLoco(), big = MODELS.depot(true), sm = MODELS.depot(false), depots = metra.userData.d = [];
    for (const m of METRA.lines) { const p = m.path.map(loc); let d = 0; const s = p.map((q, i) => i ? (d += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1])) : 0), car = MODELS.metraCar(m.color); add({ p, s, e: p.map(() => 0), len: d, g: metra }, () => [loco.clone(), car.clone(), car.clone(), car.clone()], Math.max(2, Math.round(d / 11000)), 120, 65); }
    for (const s of METRA.stations) { const g = (/Union Station|OTC|Millennium|LaSalle/.test(s.n) ? big : sm).clone(), [x, z] = loc(s.ll); g.position.set(x, 0, z); metra.add(g); depots.push(g); } }
  { const up = MODELS.elevated().done(), dn = MODELS.subway().done(), bead = {}; for (const [l, c] of Object.entries(C.lines)) bead[l] = new T.Mesh(new T.CylinderGeometry(6, 6, 3, 18).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: c }));
    for (const s of CITY.stations) { const u = isUnder(s), g = new T.Group(); g.add((u ? dn : up).clone()); s.l.forEach((l, i) => { if (!bead[l]) return; const b = bead[l].clone(); b.position.set(26 - (i % 3) * 13, (u ? 32 : MODELS.LIFT + 36) + Math.floor(i / 3) * 13, u ? -10 : 30); g.add(b); }); const [x, z] = loc(s.ll); const r = lines.find(q => s.l.includes(q.l)); let j = 1; if (r) { let m = 1e12; r.p.forEach((q, i) => { const d = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (i && d < m) { m = d; j = i; } }); g.rotation.y = Math.atan2(r.p[j][0] - r.p[j - 1][0], r.p[j][1] - r.p[j - 1][1]); if (Math.cos(g.rotation.y) < 0) g.rotation.y += Math.PI; } g.position.set(x, 0, z); rail.add(g); stops.push(g); } }

  let was = 0, born = 0, focus = null; const watch = [], clock = () => performance.now() / 1000;
  const mpp = z => 40075016.7 * Math.cos(O[1] * Math.PI / 180) / (512 * 2 ** z);
  const project = (x, y, z) => { const v = new T.Vector4(x, y, z, 1).applyMatrix4(full), c = map.getCanvas(); return [(v.x / v.w + 1) / 2 * c.clientWidth, (1 - v.y / v.w) / 2 * c.clientHeight, v.w]; };
  const layer = {
    id: 'models', type: 'custom', renderingMode: '3d',
    onAdd(m, gl) { gl3 = new T.WebGLRenderer({ canvas: m.getCanvas(), context: gl, antialias: true }); gl3.autoClear = false; born = clock(); },
    render(gl, matrix) {
      const t = calm ? 9 : clock(), age = calm ? 99 : t - born, z = map.getZoom(), px = mpp(z), k = 2 ** ((z - 14.5) * .34);
      full.fromArray(matrix).multiply(base); cam.projectionMatrix.copy(full); cam.projectionMatrixInverse.copy(full).invert();
      const dt = Math.min(.1, t - was); was = t;
      for (const it of items) {
        const want = it.want * (it.id === focus ? 1.35 : 1) * (it.small && it.id !== focus && !it.force ? smooth(12.75, 13.25, z) : 1);
        it.k = calm ? want : it.k + (want - it.k) * .16;
        let a = Math.min(1, Math.max(0, (age - .3 - it.n * .035) / .7)); a = a >= 1 ? 1 : 1 + 2.7 * (a - 1) ** 3 + 1.7 * (a - 1) ** 2;
        const s = it.s = Math.max(.001, it.real ? it.real * a : it.px * k * px / it.w * it.k * a); it.g.visible = s > .02; it.real ? it.g.scale.set(s * it.foot[0], s * (it.foot[2] || 1), s * it.foot[1]) : it.g.scale.setScalar(s);
        if (it.jump) { const e = (t - it.jump) / 1.6; if (e > 1) { it.jump = 0; it.g.position.y = 0; it.g.rotation.set(0, 0, 0); } else { it.g.position.y = Math.abs(Math.sin(e * 9.42)) * (1 - e) * 70 * s; it.g.rotation.y = e * 6.283; } }
        // Each landmark keeps its own clock. A tap speeds it up, then it settles.
        const hot = it.hot ? Math.max(0, 1 - (t - it.hot) / 3.5) : 0; it.t = calm ? 9 : (it.t ?? it.n * 1.7) + dt * (1 + 3 * hot);
        if (!it.g.visible || !it.real && it.s * it.w / px < 9) continue; const u = it.g.userData;
        if (u.spin && !calm) for (const q of u.spin) q.o.rotation[q.axis] = it.t * q.v % 6.2832;
        if (u.live) for (const f of u.live) f(it.t);
      }
      treeSize(Math.max(.9, 12.5 * k * px / 16)); forest.visible = z > 12; forest.count = z < 13 ? pts.length >> 1 : pts.length;
      if (rail.visible || metra.visible) {
        const s = 30 * k * px / 56, near = smooth(12.9, 13.5, z); deckG.visible = near > 0; deckG.scale.y = Math.max(.001, s * near); const lift = MODELS.LIFT * s * near + 1;
        for (const f of fleet) { if (!f.r.g.visible) continue; const v = 2 * f.r.len, d = ((t * f.v + f.at * f.r.len) % v), back = d > f.r.len, m = back ? v - d : d; f.cars.forEach((c, i) => { const o = m + (back ? 1 : -1) * i * f.gap * s, a = along(f.r, o + 12 * s), b = along(f.r, o - 12 * s); const r = Math.atan2(a[0] - b[0], a[2] - b[2]), w = (back ? 1 : -1) * 5 * s; c.position.set((a[0] + b[0]) / 2 + Math.cos(r) * w, (a[1] + b[1]) / 2 * lift + .6, (a[2] + b[2]) / 2 - Math.sin(r) * w); c.rotation.y = r; c.scale.setScalar(s); }); }
        for (const g of metra.userData.d) g.scale.setScalar(s * smooth(11.6, 12.6, z) * .9 + .001);
        for (const g of stops) { g.visible = z > 12.9; g.scale.set(s * near + .001, s * near + .001, s * near + .001); }
      }
      gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl3.resetState(); gl3.render(scene, cam); gl3.resetState();
      for (const f of watch) f();
    }
  };
  const tall = it => { const a = project(it.x, 0, it.z), b = project(it.x, it.h * it.s, it.z); return b[2] > 0 ? Math.min(map.getCanvas().clientHeight, Math.max(8, a[1] - b[1])) : map.getCanvas().clientHeight; };
  const pick = p => { let best = null, bd = 1e9; for (const it of items) { if (!it.g.visible || !it.real && it.s * it.w / mpp(map.getZoom()) < 12) continue; const a = project(it.x, 0, it.z), h = tall(it), w = Math.max(14, it.w * it.s / mpp(map.getZoom()) * .5); const lean = it.real ? (project(it.x, it.h * it.s, it.z)[0] - a[0]) * Math.min(1, Math.max(0, (a[1] - p.y) / h)) : 0, off = Math.abs(p.x - a[0] - lean); if (off < w && p.y < a[1] + w * .5 && p.y > a[1] - h - 4) { const d = off + Math.abs(p.y - (a[1] - h / 2)) * .4; if (d < bd) { bd = d; best = it.id; } } } return best; };
  let last = 0; const loop = n => { if (!document.hidden && n - last > 30) { last = n; map.triggerRepaint(); } requestAnimationFrame(loop); };
  MAP.ready.then(() => { map.addLayer(layer); map.setLayoutProperty('trees', 'visibility', 'none'); document.getElementById('stage').classList.add('solid'); if (!calm) requestAnimationFrame(loop); });
  const by = Object.fromEntries(items.map(i => [i.id, i])), poke = () => map.triggerRepaint();
  return { pick, by, tall, project, watch, jump(id) { if (by[id] && !calm) by[id].jump = by[id].hot = clock(); poke(); }, trains(on) { rail.visible = on; poke(); }, metra(on) { metra.visible = on; poke(); }, size(id, v) { if (by[id]) by[id].want = v; poke(); }, focus(id) { focus = id; poke(); } };
})();
