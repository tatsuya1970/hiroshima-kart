// できあがった LOD2 (public/data/lod2.bin) から、いまの線路 (data/rail.json) に掛かる建物だけを抜く。
//   node tools/trim_lod2.mjs [--dry]
//
// 線路を動かしたときに使う。convert_lod2.mjs で作り直しても同じ建物が除かれるが、
// PLATEAU の元データとテクスチャの取り直し、アトラスの並べ替えまで要る。線路をふさぐ建物を
// 減らすだけなら、アトラスはそのままで三角形を落とせば足りる。
//
// LOD2 は 1 棟 1 枚の画像なので、同じアトラスの同じマスを使う三角形をまとめると 1 棟になる。
// lod2.json の skipIds (LOD1 で描かない建物) は変えない。抜いた建物は LOD1 でも線路をふさぐため。
import { readFileSync, writeFileSync } from 'node:fs';

const CELL = 256; // convert_lod2.mjs のマスの大きさ
const { origin } = JSON.parse(readFileSync('data/course.json', 'utf8'));
const rail = JSON.parse(readFileSync('data/rail.json', 'utf8'));
const meta = JSON.parse(readFileSync('public/data/lod2.json', 'utf8'));
const bin = readFileSync('public/data/lod2.bin');
const n = meta.vertexCount;
const f32 = new Float32Array(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length));
const pos = f32.subarray(0, n * 3), uv = f32.subarray(n * 3, n * 5);

const KX = 111320 * Math.cos(origin.lat * Math.PI / 180), KY = 110950;
// 線路の中心からの幅 (m)。山陽本線は盛土の裾まで、高架の新幹線は列車の幅まで。
// 広く取ると、線路のすぐ脇に建つ広島駅新幹線口のビル (高さ 87m、中心から 3.9m) まで消える
const LINES = [['jr', 7.1], ['shinkansen', 3.85]].map(([k, margin]) => ({
  k, margin, pts: rail[k].path.map(p => [(p.lon - origin.lon) * KX, -(p.lat - origin.lat) * KY]),
}));
function near(x, z) {
  for (const { k, margin, pts } of LINES) for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i], dx = pts[i + 1][0] - ax, dz = pts[i + 1][1] - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    if (Math.hypot(x - ax - dx * t, z - az - dz * t) < margin) return k;
  }
  return null;
}

// 三角形を建物ごとにまとめる
const per = meta.atlasSize / CELL, houses = new Map();
for (const g of meta.groups) for (let v = g.start; v < g.start + g.count; v += 3) {
  const key = `${g.atlas}/${Math.floor(uv[v * 2] * per)}/${Math.floor(uv[v * 2 + 1] * per)}`;
  if (!houses.has(key)) houses.set(key, []);
  houses.get(key).push(v);
}
// 頂点だけでなく辺の途中も見る (線路をまたぐ大きな建物は、頂点が線路から遠い)
const drop = new Set(), count = {};
for (const tris of houses.values()) {
  let hit = null;
  for (const v of tris) {
    for (let e = 0; e < 3 && !hit; e++) {
      const a = v + e, b = v + (e + 1) % 3;
      const ax = pos[a * 3], az = pos[a * 3 + 2], bx = pos[b * 3], bz = pos[b * 3 + 2];
      const m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 8));
      for (let i = 0; i < m && !hit; i++) hit = near(ax + (bx - ax) * i / m, az + (bz - az) * i / m);
    }
    if (hit) break;
  }
  if (!hit) continue;
  count[hit] = (count[hit] ?? 0) + 1;
  for (const v of tris) drop.add(v);
}
console.log(`LOD2 ${houses.size} 棟のうち線路に掛かるもの: ${JSON.stringify(count)} / 三角形 ${drop.size} 枚`);
if (process.argv.includes('--dry') || !drop.size) process.exit(0);

const outPos = [], outUv = [], groups = [];
for (const g of meta.groups) {
  const start = outPos.length / 3;
  for (let v = g.start; v < g.start + g.count; v += 3) {
    if (drop.has(v)) continue;
    for (let i = v; i < v + 3; i++) { outPos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); outUv.push(uv[i * 2], uv[i * 2 + 1]); }
  }
  groups.push({ ...g, start, count: outPos.length / 3 - start });
}
writeFileSync('public/data/lod2.bin', Buffer.concat([Buffer.from(new Float32Array(outPos).buffer), Buffer.from(new Float32Array(outUv).buffer)]));
writeFileSync('public/data/lod2.json', JSON.stringify({ ...meta, vertexCount: outPos.length / 3, groups }));
console.log(`public/data/lod2.bin を書き直しました (${n} → ${outPos.length / 3} 頂点)`);
