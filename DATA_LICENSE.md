# データのライセンス

このリポジトリは、**コード**と**データ**で異なるライセンスが適用されます。

| 対象 | ライセンス |
| --- | --- |
| ソースコード（`src/`, `tools/`, `index.html`, 設定ファイル） | MIT（[LICENSE](LICENSE)） |
| 3D 都市データ（`public/data/`, `data/` の PLATEAU 由来のもの） | CC BY 4.0（下記） |
| OpenStreetMap 由来のデータ（`data/osm/`, `data/rail.json` の `jr` と `shinkansen`） | ODbL 1.0（下記） |
| 経由地の紹介の看板の写真（`public/photos/`） | 写真ごとに異なる（下記。CC0・パブリックドメイン・CC BY・CC BY-SA） |

## 3D 都市データについて

`public/data/` および `data/` に含まれるデータは、以下を加工して作成したものです。

> 出典: 国土交通省「3D都市モデル（Project PLATEAU）広島市（2024年度）」
> https://www.mlit.go.jp/plateau/
> ライセンス: クリエイティブ・コモンズ 表示 4.0 国際 (CC BY 4.0)
> https://creativecommons.org/licenses/by/4.0/deed.ja

加工内容:

| ファイル | 元データ | 加工 |
| --- | --- | --- |
| `public/data/lod2.bin`, `lod2.json` | 建築物モデル `bldg` (LOD2) | CityGML から頂点・UV を抽出し、テクスチャアトラスの座標系へ変換。JR・新幹線の線路に掛かる建物を除去 |
| `public/data/lod2_atlas_*.jpg` | 建築物モデル `bldg` (LOD2) のテクスチャ | 1,490 棟分の個別画像を 4096px のアトラス 6 枚へ再配置。航空写真に写らずベタ塗りになっている壁面のみ合成テクスチャへ差し替え |
| `public/data/buildings.json` | 建築物モデル `bldg` (LOD1 Solid) | フットプリントと高さを抽出 |
| `public/data/roads.json` | 交通（道路）モデル `tran` (LOD1) | 道路面ポリゴンを抽出 |
| `public/data/terrain.bin`, `terrain.json` | 地形モデル `dem` (LOD1 TIN) | 5m グリッドの標高マップへリサンプル |
| `data/course_path.json` | 交通（道路）モデル `tran` (LOD1) | 道路面上を A* 探索して得た走行線 |
| `public/course.geojson`, `.kml`, `.gpx` | 同上 | 走行線を地図用フォーマットへ書き出し |

CC BY 4.0 は再配布・改変・商用利用を許諾しています。本リポジトリのデータを利用する場合は、上記の出典表示を継承してください。

## OpenStreetMap 由来のデータ

> © OpenStreetMap contributors
> https://www.openstreetmap.org/copyright
> ライセンス: Open Data Commons Open Database License (ODbL) 1.0

| ファイル | 使い方 |
| --- | --- |
| `data/osm/rail_raw.json` | 山陽本線・山陽新幹線の本線（側線を除く）。Geofabrik の中国地方の地域ファイルから抽出 |
| `data/rail.json` の `jr` と `shinkansen` | 上の線路から `tools/build_rail.mjs` が作った複線の中心線と橋の区間。高さは PLATEAU の地形モデルを使った計算値 |

`data/rail.json` の路面電車（`tram`）とランドマーク（`landmarks`）は、このリポジトリで置いたものです。

## 経由地の紹介の看板の写真（Wikimedia Commons）

地点を通るときに出す紹介の看板（`src/places.ts`）の写真は、Wikimedia Commons の自由ライセンスの写真を使っています。看板の下にも撮影者とライセンスを出しています。

| ファイル | 地点 | 元の写真 | 撮影者 | ライセンス |
| --- | --- | --- | --- | --- |
| `public/photos/station.jpg` | 広島駅 | [Hiroshima Station South 03.jpg](https://commons.wikimedia.org/wiki/File:Hiroshima_Station_South_03.jpg) | ノボホショコロトソ | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `public/photos/kanayama.jpg` | 銀山町 | このゲームの画面（その場所だと確かめられる今の写真が Commons に無いため） | — | 上の PLATEAU のデータ（CC BY 4.0）から描画したもの |
| `public/photos/hatchobori.jpg` | 八丁堀 | [Hatchobori Crossroads from platform of Hatchobori Station (Main Line).jpg](https://commons.wikimedia.org/wiki/File:Hatchobori_Crossroads_from_platform_of_Hatchobori_Station_%28Main_Line%29.jpg) | そらみみ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `public/photos/kamiyacho.jpg` | 紙屋町 | [Hiroden 5100 5106 Kamiyacho Higashi.jpg](https://commons.wikimedia.org/wiki/File:Hiroden_5100_5106_Kamiyacho_Higashi.jpg) | TU official | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `public/photos/dome.jpg` | 原爆ドーム前 | [Atomic Bomb Dome, Hiroshima, West view 20190417 2.jpg](https://commons.wikimedia.org/wiki/File:Atomic_Bomb_Dome,_Hiroshima,_West_view_20190417_2.jpg) | DXR | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `public/photos/tokaichi.jpg` | 十日市 | [歩道橋から十日市町駅を臨む - panoramio.jpg](https://commons.wikimedia.org/wiki/File:%E6%AD%A9%E9%81%93%E6%A9%8B%E3%81%8B%E3%82%89%E5%8D%81%E6%97%A5%E5%B8%82%E7%94%BA%E9%A7%85%E3%82%92%E8%87%A8%E3%82%80_-_panoramio.jpg) | 菅野崇（Panoramio から転載） | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| `public/photos/teramachi.jpg` | 寺町 | [Hosenbo Hiroshima.jpg](https://commons.wikimedia.org/wiki/File:Hosenbo_Hiroshima.jpg) | Psjk2106 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `public/photos/peacewing.jpg` | エディオンピースウィング | [Edion-PeaceWing-Hiroshima-from-Sorazaya-Bridge.jpg](https://commons.wikimedia.org/wiki/File:Edion-PeaceWing-Hiroshima-from-Sorazaya-Bridge.jpg) | Bsx | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/photos/police.jpg` | 警察署前 | [広島中央警察署.JPG](https://commons.wikimedia.org/wiki/File:%E5%BA%83%E5%B3%B6%E4%B8%AD%E5%A4%AE%E8%AD%A6%E5%AF%9F%E7%BD%B2.JPG) | Taisyo | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| `public/photos/godo.jpg` | 合同庁舎東 | このゲームの画面（どの建物が合同庁舎かを写真の説明で確かめられないため） | — | 上の PLATEAU のデータ（CC BY 4.0）から描画したもの |
| `public/photos/hakushima.jpg` | 白島 | [Hiroden Hakushima Sta 20130224-3.JPG](https://commons.wikimedia.org/wiki/File:Hiroden_Hakushima_Sta_20130224-3.JPG) | Taisyo | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| `public/photos/futaba.jpg` | 二葉の里 | このゲームの画面（コース沿いを写した写真が Commons に無いため） | — | 上の PLATEAU のデータ（CC BY 4.0）から描画したもの |
| `public/photos/north.jpg` | 広島駅北口 | [North entrance of Hiroshima Station20210330.jpg](https://commons.wikimedia.org/wiki/File:North_entrance_of_Hiroshima_Station20210330.jpg) | Nryate | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

加工内容: Commons の写真は、どれも 800×450（16:9）に切り抜いて縮め、JPEG で書き出しています（色や中身は変えていません）。切り抜いた写真は元の写真と同じライセンスです。CC BY-SA の写真を使う場合は、同じライセンスで公開してください。

## PLATEAU・OpenStreetMap 由来ではない要素

以下はこのリポジトリの独自実装であり、MIT ライセンスの対象です。

- 原爆ドームのモデル（`src/landmarks.ts`）— 実在の位置・向きを参照した独自モデリング
- 広島電鉄の軌道（`data/rail.json` の `tram`）— 停留場の座標は概略値で、コースの道の上ではその中央に沿わせています
- 車両・盛土・高架橋・駅のモデル（`src/rail.ts`）
- プロシージャルテクスチャ（`src/textures.ts`）
- カート物理・アイテム・HUD・効果音
