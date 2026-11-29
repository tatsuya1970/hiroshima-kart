// 経由地の紹介の看板。地点を通るとき、写真と短い紹介文を載せたカードを画面に出す (hud.ts の showPlace)。
//
// 写真は Wikimedia Commons の自由ライセンスのもの (撮影者とライセンスはカードの下と DATA_LICENSE.md に記す)。
// 地点名が停留場や通りの名前で、その場所だと確かめられる今の写真が Commons に無い銀山町・合同庁舎東・二葉の里は
// ゲーム画面で代えている。どれも 800x450 (16:9) の JPEG で、public/photos/ に置く。
// キーは data/course.json の経由地の name (日本語)。
import { assetUrl } from './geo';

export interface PlaceInfo {
  /** public/photos/ の中のファイル名 */
  photo: string;
  /** 紹介文 (日本語・英語) */
  ja: string;
  en: string;
  /** 写真の撮影者とライセンス。null はゲーム画面 */
  credit: { by: string; license: string } | null;
}

export const PLACES: Record<string, PlaceInfo> = {
  '広島駅': {
    photo: 'station.jpg',
    ja: 'JR 山陽本線・山陽新幹線と広電が集まる駅。コースは駅の 2 階を高さ 7m のデッキで抜け、南側は広電の電車が乗り入れる高架を走る。',
    en: 'Where the JR Sanyo Line, the Sanyo Shinkansen and Hiroden trams meet. The course cuts through the station on a deck 7 m up, sharing the tram viaduct on the south side.',
    credit: { by: 'ノボホショコロトソ', license: 'CC BY 4.0' },
  },
  '銀山町': {
    photo: 'kanayama.jpg',
    ja: '広電の銀山町停留場のあたり。ここから十日市まで、道の真ん中を走る路面電車と並んで西へ進む。電車に触れるとスピンする。',
    en: "Around Hiroden's Kanayama-cho tram stop. From here to Tokaichi the course runs west beside the streetcars in the middle of the road. Touch one and you spin out.",
    credit: null,
  },
  '八丁堀': {
    photo: 'hatchobori.jpg',
    ja: '広電の八丁堀停留場のあたり。写真はそのホームから見た八丁堀交差点。コースは相生通りを西へ、紙屋町へ向かう。',
    en: "Around Hiroden's Hatchobori stop; the photo shows Hatchobori crossing from its platform. The course follows Aioi-dori west toward Kamiya-cho.",
    credit: { by: 'そらみみ', license: 'CC BY-SA 4.0' },
  },
  '紙屋町': {
    photo: 'kamiyacho.jpg',
    ja: '広電の紙屋町東と紙屋町西、2 つの停留場があるあたり。写真は紙屋町東の電車。この先は原爆ドーム前。',
    en: 'Home to two Hiroden stops, Kamiya-cho-higashi and Kamiya-cho-nishi; the photo shows a tram at Kamiya-cho-higashi. The A-Bomb Dome is next.',
    credit: { by: 'TU official', license: 'CC BY-SA 4.0' },
  },
  '原爆ドーム前': {
    photo: 'dome.jpg',
    ja: '原爆ドーム（旧広島県産業奨励館）。1945 年 8 月 6 日の原子爆弾で被爆した姿のまま保存されている。写真は西の相生橋から。',
    en: 'The A-Bomb Dome, formerly the Hiroshima Prefectural Industrial Promotion Hall, preserved as it stood after the atomic bombing of 6 August 1945. Seen from the Aioi Bridge to the west.',
    credit: { by: 'DXR', license: 'CC BY-SA 4.0' },
  },
  '十日市': {
    photo: 'tokaichi.jpg',
    ja: '広電の十日市町停留場のあたり（写真は歩道橋から）。横川線の電車はここから北へ分かれ、コースもこの先で北へ曲がって寺町へ向かう。',
    en: "Around Hiroden's Tokaichi-machi stop, seen from a footbridge. The Yokogawa Line branches off north here, and the course soon turns north too, toward Tera-machi.",
    credit: { by: '菅野崇', license: 'CC BY-SA 3.0' },
  },
  '寺町': {
    photo: 'teramachi.jpg',
    ja: '十日市から北へ上ったところ。写真は寺町にある寺、報専坊。コースはここで東へ曲がり、空鞘橋で川を渡って中央公園へ向かう。',
    en: 'North of Tokaichi; the photo shows Hosenbo, a temple in Tera-machi. Here the course turns east and crosses the river on the Sorazaya Bridge into Chuo Park.',
    credit: { by: 'Psjk2106', license: 'CC BY-SA 4.0' },
  },
  'エディオンピースウィング': {
    photo: 'peacewing.jpg',
    ja: '2024 年 2 月に開業したサッカー専用スタジアム。PLATEAU の建物データに無いので独自に作り、コースはその南 126m を通る。写真は空鞘橋から。',
    en: 'A football stadium opened in February 2024. It is not in the PLATEAU building data, so the game models it separately; the course passes 126 m to the south. Seen from the Sorazaya Bridge.',
    credit: { by: 'Bsx', license: 'CC0' },
  },
  '警察署前': {
    photo: 'police.jpg',
    ja: '広島中央警察署（写真）の前で、その南には広島県警察本部もある。コースはここで北へ曲がり、合同庁舎の東を走る。',
    en: 'In front of Hiroshima Central Police Station (photo), with the Hiroshima Prefectural Police headquarters just to the south. The course turns north here, along the east side of the joint government building.',
    credit: { by: 'Taisyo', license: 'CC BY 3.0' },
  },
  '合同庁舎東': {
    photo: 'godo.jpg',
    ja: '合同庁舎の東の通りを北へ。奥に見えるのは広島城の天守で、コースは城の東を回って白島へ向かう。',
    en: 'Heading north along the east side of the joint government building, with the keep of Hiroshima Castle ahead. The course rounds the east side of the castle toward Hakushima.',
    credit: null,
  },
  '白島': {
    photo: 'hakushima.jpg',
    ja: '広電白島線の白島停留場のあたり。コースはここで北へ曲がり、川を渡って二葉の里へ向かう。',
    en: "Around Hakushima stop on Hiroden's Hakushima Line. The course turns north here, then crosses the river toward Futaba-no-sato.",
    credit: { by: 'Taisyo', license: 'CC BY 3.0' },
  },
  '二葉の里': {
    photo: 'futaba.jpg',
    ja: '広島駅の北にある二葉の里。コースはここから南東へ走り、広島駅北口へ向かう。',
    en: "Futaba-no-sato, just north of Hiroshima Station. From here the course runs southeast to the station's north exit.",
    credit: null,
  },
  '広島駅北口': {
    photo: 'north.jpg',
    ja: '広島駅の北口。コースはここから坂を上り、駅の 2 階を貫くデッキで南側へ抜けて、次の周回に入る。',
    en: "Hiroshima Station's north exit. The course climbs onto a deck that cuts through the station's second floor to the south side, where the next lap begins.",
    credit: { by: 'Nryate', license: 'CC BY-SA 4.0' },
  },
};

export function placePhotoUrl(p: PlaceInfo): string {
  return assetUrl(`photos/${p.photo}`);
}

/** 写真を先に読んでおく (地点を通ったときに、カードの写真が空のまま出ないように) */
export function preloadPlacePhotos(): void {
  for (const p of Object.values(PLACES)) {
    const img = new Image();
    img.decoding = 'async';
    img.src = placePhotoUrl(p);
  }
}
