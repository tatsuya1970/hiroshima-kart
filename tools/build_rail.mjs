// OpenStreetMap の線路 (data/osm/rail_raw.json) から data/rail.json の jr・shinkansen を作り直す。
//   node tools/build_rail.mjs   (tram と landmarks はそのまま残す)
//
// 平面の位置: 上り線と下り線の way をそれぞれ端から端までたどり、その真ん中を複線の中心にする。
//
// 高さ (y = 線路を敷く面の標高 T.P. m): OSM に高さは無いので、次の条件を全部満たすいちばん低い線にする。
//   ・地面より上。DEM に盛土が残っている所 (白島から二葉の里にかけて) は、その盛土の上に載る
//   ・橋 (bridge=yes) の所は、その下の地面から CLEAR m 上
//   ・勾配は GRADE まで。DEM から盛土が消されている区間 (横川から白島) も、これで前後とつながる
//   ・新幹線は街の地面から viaductHeight m 上で、在来線と重なる所ではその列車の上を越える
// データは © OpenStreetMap contributors (ODbL)。
import { readFileSync, writeFileSync } from 'node:fs';

const json = p => JSON.parse(readFileSync(p, 'utf8'));
const { origin } = json('data/course.json');
const rail = json('data/rail.json');
const { ways } = json('data/osm/rail_raw.json');

const KY = 110950, KX = 111320 * Math.cos(origin.lat * Math.PI / 180);
const toXZ = ([lat, lon]) => [(lon - origin.lon) * KX, -(lat - origin.lat) * KY];
const toLL = (x, z) => ({ lat: +(origin.lat - z / KY).toFixed(6), lon: +(origin.lon + x / KX).toFixed(6) });
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// ---- 地形 ----
const tm = json('public/data/terrain.json');
const tb = readFileSync('public/data/terrain.bin');
const cells = new Int16Array(tb.buffer, tb.byteOffset, tm.w * tm.h);
/** 標高 (水面と範囲の外は null) */
function ground(x, z) {
  const i = Math.round((x - tm.x0) / tm.cell), j = Math.round((z - tm.z0) / tm.cell);
  if (i < 0 || j < 0 || i >= tm.w || j >= tm.h) return null;
  const v = cells[j * tm.w + i];
  return v === tm.water ? null : v * tm.scale;
}

// ---- way をたどって 1 本の線にする ----
/** 名前が合う way の網で、start と end に最も近い点の間を最短でたどる。結果は STEP m 間隔の {x, z, bridge} */
const STEP = 5;
function trace(name, start, end) {
  const xy = new Map(), adj = new Map();
  const link = (a, b, way) => { if (!adj.has(a)) adj.set(a, []); adj.get(a).push({ to: b, d: dist(xy.get(a), xy.get(b)), way }); };
  for (const way of ways.filter(w => w.tags.name.includes(name))) {
    const keys = way.pts.map(p => p.join(','));
    way.pts.forEach((p, i) => xy.set(keys[i], toXZ(p)));
    for (let i = 0; i + 1 < keys.length; i++) { link(keys[i], keys[i + 1], way); link(keys[i + 1], keys[i], way); }
  }
  const near = p => [...xy.keys()].reduce((a, b) => (dist(xy.get(b), p) < dist(xy.get(a), p) ? b : a));
  const from = near(toXZ(start)), to = near(toXZ(end));
  const best = new Map([[from, 0]]), prev = new Map(), open = new Set([from]);
  while (open.size) {
    const u = [...open].reduce((a, b) => (best.get(b) < best.get(a) ? b : a));
    if (u === to) break;
    open.delete(u);
    for (const e of adj.get(u)) {
      const d = best.get(u) + e.d;
      if (d < (best.get(e.to) ?? Infinity)) { best.set(e.to, d); prev.set(e.to, { from: u, way: e.way }); open.add(e.to); }
    }
  }
  if (!prev.has(to)) throw new Error(`${name} の線がつながりません: ${start} → ${end}`);
  const chain = [];
  for (let k = to; k !== from; k = prev.get(k).from) chain.unshift({ a: xy.get(prev.get(k).from), b: xy.get(k), way: prev.get(k).way });
  const out = [];
  let left = 0;
  for (const { a, b, way } of chain) {
    const d = dist(a, b);
    for (; left < d; left += STEP) {
      const t = left / d;
      out.push({ x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, bridge: way.tags.bridge === 'yes' ? way.id : 0 });
    }
    left -= d;
  }
  return out;
}

/** 2 本の線の真ん中。広島駅の東のように上下線が離れていく所では、a のほうへなだらかに寄せる */
function middle(a, b) {
  return a.map(p => {
    const q = b.reduce((m, r) => (Math.hypot(r.x - p.x, r.z - p.z) < Math.hypot(m.x - p.x, m.z - p.z) ? r : m));
    const d = Math.hypot(q.x - p.x, q.z - p.z);
    const w = 0.5 * Math.min(1, Math.max(0, (24 - d) / 16));
    return { x: p.x + (q.x - p.x) * w, z: p.z + (q.z - p.z) * w, bridge: p.bridge || (d < 8 ? q.bridge : 0) };
  });
}

/** 範囲の外を落とし、距離 s と横向きの単位ベクトルを付ける */
function measure(pts) {
  const M = 15; // 地形の端からの余白
  const inside = p => p.x > tm.x0 + M && p.x < tm.x0 + (tm.w - 1) * tm.cell - M && p.z > tm.z0 + M && p.z < tm.z0 + (tm.h - 1) * tm.cell - M;
  const out = pts.filter(inside);
  let s = 0;
  out.forEach((p, i) => {
    if (i) s += Math.hypot(p.x - out[i - 1].x, p.z - out[i - 1].z);
    const a = out[Math.max(0, i - 2)], b = out[Math.min(out.length - 1, i + 2)], l = Math.hypot(b.x - a.x, b.z - a.z);
    p.s = s; p.nx = (b.z - a.z) / l; p.nz = -(b.x - a.x) / l;
  });
  return out;
}

const across = (p, offsets) => offsets.map(o => ground(p.x + p.nx * o, p.z + p.nz * o)).filter(v => v !== null);
const median = v => [...v].sort((a, b) => a - b)[v.length >> 1];

/** low (点ごとの下限、無ければ null) を下回らず、勾配が grade を超えない、いちばん低い線。前後 smooth m でならす */
function profile(pts, low, grade, smooth) {
  const y = pts.map(p => Math.max(...pts.map((q, j) => (low[j] === null ? -Infinity : low[j] - grade * Math.abs(p.s - q.s)))));
  const R = Math.round(smooth / STEP);
  return y.map((_, i) => { const w = y.slice(Math.max(0, i - R), i + R + 1); return w.reduce((a, b) => a + b, 0) / w.length; });
}

// ---- 山陽本線 ----
// 東は天神川の手前、西は新井口側へ抜ける太田川放水路まで。地形の範囲の外は measure が落とす
const CLEAR = 5;
const jr = measure(middle(
  trace('山陽本線', [34.40454, 132.43505], [34.39104, 132.49471]),
  trace('山陽本線', [34.40452, 132.43508], [34.39063, 132.49355])));
const underBridge = new Map();
for (const p of jr) if (p.bridge) underBridge.set(p.bridge, [...(underBridge.get(p.bridge) ?? []), ...across(p, [0])]);
const jrLow = jr.map(p => {
  if (p.bridge) { const g = underBridge.get(p.bridge); return g.length ? median(g) + CLEAR : null; }
  const g = across(p, [-5, 0, 5]);
  return g.length ? Math.max(...g) + 0.5 : null;
});
const jrY = profile(jr, jrLow, 0.011, 30);

// ---- 山陽新幹線 ----
const TRAIN_TOP = 4.9;   // 在来線のパンタグラフの高さ (src/rail.ts の TRAIN.jr)
const GIRDER = 2.2;      // 新幹線の桁の厚さ (src/rail.ts の buildViaduct)
const sk = measure(middle(
  trace('山陽新幹線', [34.40849, 132.43517], [34.39264, 132.49495]),
  trace('山陽新幹線', [34.40844, 132.43519], [34.39260, 132.49493])));
const skLow = sk.map(p => {
  const g = across(p, [-40, -30, -20, -10, 0, 10, 20, 30, 40]);
  let v = g.length ? Math.min(...g) + rail.shinkansen.viaductHeight : null;
  jr.forEach((q, i) => { if (Math.hypot(p.x - q.x, p.z - q.z) < 10) v = Math.max(v ?? 0, jrY[i] + TRAIN_TOP + 0.5 + GIRDER); });
  return v;
});
const skY = profile(sk, skLow, 0.008, 100);

// ---- 書き出し ----
/** 20m ごとの点と、橋の区間 (始点からの距離 m) */
function pack(pts, y) {
  const path = [];
  pts.forEach((p, i) => { if (i % 4 === 0 || i === pts.length - 1) path.push({ ...toLL(p.x, p.z), y: +y[i].toFixed(2) }); });
  const bridges = [];
  for (const p of pts) {
    if (!p.bridge) continue;
    const last = bridges[bridges.length - 1];
    if (last && p.s - last[1] < STEP * 2.5) last[1] = p.s; else bridges.push([p.s, p.s]);
  }
  return { path, bridges: bridges.map(([a, b]) => [Math.round(a), Math.round(b + STEP)]) };
}
rail.comment = '広島市内の鉄道・軌道の位置 (緯度経度)。jr と shinkansen の path と bridges は OpenStreetMap (© OpenStreetMap contributors, ODbL) の線路から tools/build_rail.mjs が書き出したもの。y は線路を敷く面の標高 (T.P. m)、bridges は橋の区間 (始点からの距離 m)。';
delete rail.jr.embankment;
Object.assign(rail.jr, pack(jr, jrY));
rail.jr.stations = [
  { name: '広島駅', lat: 34.39754, lon: 132.47560 },
  { name: '新白島駅', lat: 34.40867, lon: 132.46086 },
  { name: '横川駅', lat: 34.41028, lon: 132.45031 },
];
Object.assign(rail.shinkansen, pack(sk, skY));
delete rail.shinkansen.bridges; // 全線が高架
rail.shinkansen.stations = [{ name: '広島駅', lat: 34.39863, lon: 132.47527 }];

const { comment, tram, jr: J, shinkansen, landmarks } = rail;
const text = JSON.stringify({ comment, tram, jr: J, shinkansen, landmarks }, null, 2)
  .replace(/\{\s+"lat": ([\d.]+),\s+"lon": ([\d.]+),\s+"y": ([\d.]+)\s+\}/g, '{ "lat": $1, "lon": $2, "y": $3 }')
  .replace(/\[\s+(\d+),\s+(\d+)\s+\]/g, '[$1, $2]');
writeFileSync('data/rail.json', text + '\n');
for (const [n, l] of [['山陽本線', J], ['山陽新幹線', shinkansen]]) {
  const ys = l.path.map(p => p.y);
  console.log(`${n}: ${l.path.length} 点 / 標高 ${Math.min(...ys)}〜${Math.max(...ys)}m / 橋 ${l.bridges?.length ?? '全線'}`);
}

if (process.argv.includes('--print')) {
  for (const [n, pts, y, low] of [['山陽本線', jr, jrY, jrLow], ['山陽新幹線', sk, skY, skLow]]) {
    console.log(n);
    for (let i = 0; i < pts.length; i += 6) console.log(`${pts[i].s.toFixed(0)}m (${pts[i].x.toFixed(0)},${pts[i].z.toFixed(0)}) 地面 ${ground(pts[i].x, pts[i].z)?.toFixed(1) ?? '水'} 下限 ${low[i]?.toFixed(1) ?? '-'} 線路 ${y[i].toFixed(1)}${pts[i].bridge ? ' 橋' : ''}`);
  }
}
