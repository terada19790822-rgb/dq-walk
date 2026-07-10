/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Prefecture, Landmark } from "../types";

// Prefecture coordinates and metadata
export const PREFECTURE_BASES = [
  { id: 1, name: "北海道", english: "Hokkaido", region: "北海道", lat: 43.0642, lng: 141.3468, monster: "メーダプリンス" },
  { id: 2, name: "青森県", english: "Aomori", region: "東北", lat: 40.8244, lng: 140.7473, monster: "ジョーカー" },
  { id: 3, name: "岩手県", english: "Iwate", region: "東北", lat: 39.7036, lng: 141.1527, monster: "スウィートバッグ" },
  { id: 4, name: "宮城県", english: "Miyagi", region: "東北", lat: 38.2688, lng: 140.8719, monster: "ピンキーパンサー" },
  { id: 5, name: "秋田県", english: "Akita", region: "東北", lat: 39.7186, lng: 140.1024, monster: "ちょうろうじゅ" },
  { id: 6, name: "山形県", english: "Yamagata", region: "東北", lat: 38.2554, lng: 140.3396, monster: "レッドバロン" },
  { id: 7, name: "福島県", english: "Fukushima", region: "東北", lat: 37.7503, lng: 140.4676, monster: "ゴールドバロン" },
  { id: 8, name: "茨城県", english: "Ibaraki", region: "関東", lat: 36.3418, lng: 140.4468, monster: "ハートナイト" },
  { id: 9, name: "栃木県", english: "Tochigi", region: "関東", lat: 36.5658, lng: 139.8836, monster: "ももいろ三姉妹" },
  { id: 10, name: "群馬県", english: "Gunma", region: "関東", lat: 36.3907, lng: 139.0604, monster: "マーブルン" },
  { id: 11, name: "埼玉県", english: "Saitama", region: "関東", lat: 35.8574, lng: 139.6489, monster: "マッドスミス" },
  { id: 12, name: "千葉県", english: "Chiba", region: "関東", lat: 35.6051, lng: 140.1233, monster: "アルケミストン" },
  { id: 13, name: "東京都", english: "Tokyo", region: "関東", lat: 35.6895, lng: 139.6917, monster: "チョコヌーバ" },
  { id: 14, name: "神奈川県", english: "Kanagawa", region: "関東", lat: 35.4478, lng: 139.6425, monster: "シャドーノーブル" },
  { id: 15, name: "新潟県", english: "Niigata", region: "中部", lat: 37.9022, lng: 139.0236, monster: "クイーンマミー" },
  { id: 16, name: "富山県", english: "Toyama", region: "中部", lat: 36.6953, lng: 137.2113, monster: "エンゼルスライム" },
  { id: 17, name: "石川県", english: "Ishikawa", region: "中部", lat: 36.5947, lng: 136.6256, monster: "ガチャコッコ" },
  { id: 18, name: "福井県", english: "Fukui", region: "中部", lat: 36.0652, lng: 136.2216, monster: "サボテンゴールド" },
  { id: 19, name: "山梨県", english: "Yamanashi", region: "中部", lat: 35.6639, lng: 138.5683, monster: "キラーピッケル" },
  { id: 20, name: "長野県", english: "Nagano", region: "中部", lat: 36.6513, lng: 138.1810, monster: "ツンツンアラウニ" },
  { id: 21, name: "岐阜県", english: "Gifu", region: "中部", lat: 35.3912, lng: 136.7224, monster: "ゴールデンコーン" },
  { id: 22, name: "静岡県", english: "Shizuoka", region: "中部", lat: 34.9756, lng: 138.3828, monster: "とげこんぼう" },
  { id: 23, name: "愛知県", english: "Aichi", region: "中部", lat: 35.1802, lng: 136.9066, monster: "シールドこぞう" },
  { id: 24, name: "三重県", english: "Mie", region: "近畿", lat: 34.7303, lng: 136.5086, monster: "アストロン" },
  { id: 25, name: "滋賀県", english: "Shiga", region: "近畿", lat: 35.0045, lng: 135.8686, monster: "おにこぞう" },
  { id: 26, name: "京都府", english: "Kyoto", region: "近畿", lat: 35.0116, lng: 135.7681, monster: "みずたまドラゴン" },
  { id: 27, name: "大阪府", english: "Osaka", region: "近畿", lat: 34.6863, lng: 135.5200, monster: "ゴールデンスライム" },
  { id: 28, name: "兵庫県", english: "Hyogo", region: "近畿", lat: 34.6913, lng: 135.1830, monster: "キラーパンサー" },
  { id: 29, name: "奈良県", english: "Nara", region: "近畿", lat: 34.6853, lng: 135.8327, monster: "せんとくん？" },
  { id: 30, name: "和歌山県", english: "Wakayama", region: "近畿", lat: 34.2260, lng: 135.1675, monster: "マポレーナ" },
  { id: 31, name: "鳥取県", english: "Tottori", region: "中国", lat: 35.5011, lng: 134.2351, monster: "すなスライム" },
  { id: 32, name: "島根県", english: "Shimane", region: "中国", lat: 35.4723, lng: 133.0505, monster: "しまねこ" },
  { id: 33, name: "岡山県", english: "Okayama", region: "中国", lat: 34.6618, lng: 133.9344, monster: "ももたろうスライム" },
  { id: 34, name: "広島県", english: "Hiroshima", region: "中国", lat: 34.3963, lng: 132.4594, monster: "お好みナイト" },
  { id: 35, name: "山口県", english: "Yamaguchi", region: "中国", lat: 34.1860, lng: 131.4705, monster: "ふぐちょうちん" },
  { id: 36, name: "徳島県", english: "Tokushima", region: "四国", lat: 34.0702, lng: 134.5548, monster: "すだちスライム" },
  { id: 37, name: "香川県", english: "Kagawa", region: "四国", lat: 34.3402, lng: 134.0433, monster: "うどんナイト" },
  { id: 38, name: "愛媛県", english: "Ehime", region: "四国", lat: 33.8417, lng: 132.7657, monster: "みかんスライム" },
  { id: 39, name: "高知県", english: "Kochi", region: "四国", lat: 33.5597, lng: 133.5311, monster: "かつおタタキ" },
  { id: 40, name: "福岡県", english: "Fukuoka", region: "九州", lat: 33.6064, lng: 130.4182, monster: "めんたいこスライム" },
  { id: 41, name: "佐賀県", english: "Saga", region: "九州", lat: 33.2635, lng: 130.3009, monster: "ツボクラ" },
  { id: 42, name: "長崎県", english: "Nagasaki", region: "九州", lat: 32.7501, lng: 129.8777, monster: "カステラスライム" },
  { id: 43, name: "熊本県", english: "Kumamoto", region: "九州", lat: 32.7898, lng: 130.7417, monster: "からしレンコンスライム" },
  { id: 44, name: "大分県", english: "Oita", region: "九州", lat: 33.2382, lng: 131.6126, monster: "おんせんスライム" },
  { id: 45, name: "宮崎県", english: "Miyazaki", region: "九州", lat: 31.9077, lng: 131.4202, monster: "マンゴースライム" },
  { id: 46, name: "鹿児島県", english: "Kagoshima", region: "九州", lat: 31.5966, lng: 130.5571, monster: "くろぶたスライム" },
  { id: 47, name: "沖縄県", english: "Okinawa", region: "九州", lat: 26.2124, lng: 127.6809, monster: "シーサースライム" }
];

// Famous real landmarks/souvenirs mapped to select prefectures to make it super authentic
// For others, we generate plausible names programmatically to save file size.
const PREDEFINED_LANDMARKS: Record<string, { s1: { n: string, s: string, a: string }[], s2: { n: string, s: string, a: string }[] }> = {
  "北海道": {
    s1: [
      { n: "さっぽろテレビ塔", s: "テレビ塔スライム", a: "北海道札幌市中央区大通西1丁目" },
      { n: "宗谷岬", s: "最北端の碑キーホルダー", a: "北海道稚内市宗谷岬" },
      { n: "五稜郭", s: "星形のお城フィギュア", a: "北海道函館市五稜郭町44" },
      { n: "旭山動物園", s: "あざらしスライムぬいぐるみ", a: "北海道旭川市東旭川町倉沼" }
    ],
    s2: [
      { n: "小樽運河", s: "ガス灯のガラス細工", a: "北海道小樽市港町" },
      { n: "美瑛の青い池", s: "青い池スライムボトル", a: "北海道上川郡美瑛町白金" }
    ]
  },
  "東京都": {
    s1: [
      { n: "東京タワー", s: "東京タワーの置物", a: "東京都港区芝公園4丁目2-8" },
      { n: "浅草寺 雷門", s: "ミニちょうちん", a: "東京都台東区浅草2丁目3-1" },
      { n: "高尾山 山頂", s: "高尾山の天狗お面", a: "東京都八王子市高尾町" },
      { n: "SHIBUYA 109", s: "ギャル風スライム人形", a: "東京都渋谷区道玄坂2丁目29-1" }
    ],
    s2: [
      { n: "上野動物園", s: "パンダ帽子スライム", a: "東京都台東区上野公園9-83" },
      { n: "レインボーブリッジ", s: "お台場のイルミネーション", a: "東京都港区海岸3丁目" }
    ]
  },
  "三重県": {
    s1: [
      { n: "鬼ケ城", s: "鬼の石碑フィギュア", a: "三重県熊野市木本町1835-7" },
      { n: "夫婦岩", s: "しめ縄夫婦スライム", a: "三重県伊勢市二見町江575" },
      { n: "伊勢神宮 内宮", s: "お伊勢参りのしゃくぎ", a: "三重県伊勢市宇治館町1" },
      { n: "鈴鹿サーキット", s: "チェッカーフラッグ", a: "三重県鈴鹿市稲生町7992" }
    ],
    s2: [
      { n: "志摩スペイン村", s: "ひまわりの首飾り", a: "三重県志摩市磯部町坂崎" },
      { n: "鳥羽水族館", s: "ラッコのぬいぐるみ", a: "三重県鳥羽市鳥羽3丁目3-6" }
    ]
  },
  "滋賀県": {
    s1: [
      { n: "甲賀の里忍者村", s: "忍者の手裏剣", a: "滋賀県甲賀市甲賀町隠岐394" },
      { n: "マキノ高原のメタセコイア並木", s: "紅葉 of the メタセコイアの葉", a: "滋賀県高島市マキノ町蛭口" },
      { n: "彦根城", s: "ひこにゃん風兜", a: "滋賀県彦根市金亀町1-1" },
      { n: "びわ湖バレイ", s: "びわ湖テラスクッキー", a: "滋賀県大津市木戸1547-1" }
    ],
    s2: [
      { n: "比叡山延暦寺", s: "根本中堂の不滅の法灯", a: "滋賀県大津市坂本本町4220" },
      { n: "近江神宮", s: "ちはやふる百人一首", a: "滋賀県大津市神宮町1-1" }
    ]
  },
  "京都府": {
    s1: [
      { n: "天橋立", s: "股のぞきスライム", a: "京都府宮津市文珠" },
      { n: "かやぶきの里北集落", s: "かやぶき屋根の置物", a: "京都府南丹市美山町北" },
      { n: "平等院鳳凰堂", s: "鳳凰のお守り", a: "京都府宇治市宇治蓮華116" },
      { n: "金閣寺", s: "黄金の金閣寺の置物", a: "京都府京都市北区金閣寺町1" }
    ],
    s2: [
      { n: "清水寺", s: "清水の舞台フィギュア", a: "京都府京都市東山区清水1丁目294" },
      { n: "伏見稲荷大社", s: "千本鳥居ミニチュア", a: "京都府京都市伏見区深草薮之内町68" }
    ]
  },
  "大阪府": {
    s1: [
      { n: "大阪城天守閣", s: "豊臣秀吉の兜", a: "大阪府大阪市中央区大阪城1-1" },
      { n: "通天閣", s: "ビリケンさんスライム", a: "大阪府大阪市浪速区恵美須東1丁目18-6" },
      { n: "万博記念公園", s: "太陽の塔スライム", a: "大阪府吹田市千里万博公園1-1" },
      { n: "海遊館", s: "ジンベエザメのぬいぐるみ", a: "大阪府大阪市港区海岸通1丁目1-10" }
    ],
    s2: [
      { n: "道頓堀 グリコサイン", s: "たこ焼きスライム棒", a: "大阪府大阪市中央区道頓堀1丁目10-4" },
      { n: "四天王寺", s: "聖徳太子のしゃく", a: "大阪府大阪市天王寺区四天王寺1丁目11-18" }
    ]
  },
  "兵庫県": {
    s1: [
      { n: "有馬温泉", s: "温泉の湯けむりボトル", a: "兵庫県神戸市北区有馬町" },
      { n: "神戸ポートタワー", s: "ポートタワーの置物", a: "兵庫県神戸市中央区波止場町5-5" },
      { n: "ドラゴンクエスト記念碑", s: "ロトの剣のミニ記念碑", a: "兵庫県洲本市山手1丁目1-50" },
      { n: "姫路城", s: "白鷺城フィギュア", a: "兵庫県姫路市本町68" }
    ],
    s2: [
      { n: "淡路島ニジゲンノモリ", s: "たまねぎスライム", a: "兵庫県淡路市楠本2425-2" },
      { n: "明石海峡大橋", s: "吊り橋模型", a: "兵庫県神戸市垂水区東舞子町" }
    ]
  },
  "奈良県": {
    s1: [
      { n: "平城宮跡", s: "朱雀門ミニフィギュア", a: "奈良県奈良市佐紀町" },
      { n: "東大寺慮舎那仏像", s: "大仏スライム像", a: "奈良県奈良市雑司町406-1" },
      { n: "谷瀬のつり橋", s: "スリル満点吊り橋の模型", a: "奈良県吉野郡十津川村上野地" },
      { n: "長谷寺", s: "花の寺のぼたん扇子", a: "奈良県桜井市初瀬731-1" }
    ],
    s2: [
      { n: "吉野山", s: "桜吹雪の和傘", a: "奈良県吉野郡吉野町吉野山" },
      { n: "橿原神宮", s: "金の鵄のお守り", a: "奈良県橿原市久米町934" }
    ]
  },
  "和歌山県": {
    s1: [
      { n: "高野山根本大塔", s: "弘法大師の五鈷杵", a: "和歌山県伊都郡高野町高野山152" },
      { n: "和歌山城", s: "お城の鯱鉾スライム", a: "和歌山県和歌山市一番丁3" },
      { n: "アドベンチャーワールド", s: "パンダコプターのトイ", a: "和歌山県西牟婁郡白浜町堅田2399" },
      { n: "那智の滝", s: "那智黒石のスライム", a: "和歌山県東牟婁郡那智勝浦町那智山" }
    ],
    s2: [
      { n: "白良浜", s: "白い砂浜のスノードーム", a: "和歌山県西牟婁郡白浜町" },
      { n: "熊野古道", s: "八咫烏の木彫り", a: "和歌山県田辺市本宮町" }
    ]
  },
  "福井県": {
    s1: [
      { n: "恐竜の化石", s: "恐竜の骨格模型", a: "福井県勝山市村岡町寺尾51-11" },
      { n: "氣比神宮", s: "大鳥居の絵馬", a: "福井県敦賀市曙町11-68" },
      { n: "一乗谷朝倉氏遺跡", s: "朝倉館の唐門フィギュア", a: "福井県福井市城戸ノ内町" },
      { n: "東尋坊", s: "岩壁スライムストラップ", a: "福井県坂井市三国町東尋坊" }
    ],
    s2: [
      { n: "永平寺", s: "座禅スライムこけし", a: "福井県吉田郡永平寺町志比5-15" },
      { n: "三方五湖", s: "五色のレインボーラムネ", a: "福井県三方上中郡若狭町" }
    ]
  },
  "愛知県": {
    s1: [
      { n: "名古屋城", s: "金シャチホコのスライム", a: "愛知県名古屋市中区本丸1-1" },
      { n: "熱田神宮", s: "草薙剣のミニお守り", a: "愛知県名古屋市熱田区神宮1丁目1-1" },
      { n: "豊田スタジアム", s: "サッカーボールスライム", a: "愛知県豊田市千石町7丁目2" },
      { n: "犬山城", s: "国宝城下町団子", a: "愛知県犬山市犬山北古券65-2" }
    ],
    s2: [
      { n: "オアシス21", s: "水の宇宙船ミニプレート", a: "愛知県名古屋市東区東桜1丁目11-1" },
      { n: "香嵐渓", s: "もみじの葉のブローチ", a: "愛知県豊田市足助町飯盛" }
    ]
  },
  "徳島県": {
    s1: [
      { n: "阿波踊りホール", s: "阿波踊りスライム笠", a: "徳島県徳島市新町橋2丁目20" },
      { n: "祖谷のかずら橋", s: "かずら橋のミニハシゴ", a: "徳島県三好市西祖谷山村今久保390" },
      { n: "なると大橋", s: "うずしおスライムキャンディ", a: "徳島県鳴門市鳴門町土佐泊浦" },
      { n: "大歩危小歩危", s: "渓谷の川下り舟", a: "徳島県三好市山城町西宇" }
    ],
    s2: [
      { n: "眉山ロープウェイ", s: "すだちサイダー", a: "徳島県徳島市新町橋2丁目" },
      { n: "薬王寺", s: "厄除けスライム錫杖", a: "徳島県海部郡美波町奥河内寺前285" }
    ]
  },
  "香川県": {
    s1: [
      { n: "丸亀城", s: "石垣スライムマグネット", a: "香川県丸亀市一番丁" },
      { n: "琴電琴平駅", s: "金毘羅宮の黄色いお守り", a: "香川県仲多度郡琴平町" },
      { n: "栗林公園", s: "一歩一景の抹茶椀", a: "香川県高松市栗林町1丁目20-16" },
      { n: "小豆島オリーブ公園", s: "ギリシャ風車の置物", a: "香川県小豆郡小豆島町西村甲1941-1" }
    ],
    s2: [
      { n: "屋島", s: "瓦投げスライムミニかわら", a: "香川県高松市屋島東町" },
      { n: "銭形砂絵", s: "寛永通宝の砂時計", a: "香川県観音寺市有明町" }
    ]
  },
  "鳥取県": {
    s1: [
      { n: "三朝温泉", s: "ラジウム温泉たまご", a: "鳥取県東伯郡三朝町三朝" },
      { n: "鳥取砂丘", s: "砂スライムの置物", a: "鳥取県鳥取市福部町湯山" },
      { n: "青山剛昌ふるさと館", s: "名探偵スライムの虫眼鏡", a: "鳥取県東伯郡北栄町由良宿1414" },
      { n: "水木しげるロード", s: "ゲゲゲの目玉風お守り", a: "鳥取県境港市大正町" }
    ],
    s2: [
      { n: "大山", s: "白バラ牛乳スライムマスコット", a: "鳥取県西伯郡大山町大山" },
      { n: "白兎神社", s: "因幡の白うさぎ饅頭", a: "鳥取県鳥取市白兎592" }
    ]
  },
  "岡山県": {
    s1: [
      { n: "岡山城", s: "烏城のお札", a: "岡山県岡山市北区丸の内2丁目3-1" },
      { n: "倉敷美観地区", s: "ジーンズ素材のスライム", a: "岡山県倉敷市中央" },
      { n: "鷲羽山第二展望台", s: "瀬戸大橋のジグソーパズル", a: "岡山県倉敷市下津井田之浦" },
      { n: "備中松山城", s: "天空の山城スライム瓦", a: "岡山県高梁市内山下1" }
    ],
    s2: [
      { n: "瀬戸大橋", s: "マリンライナー模型", a: "岡山県都窪郡早島町" },
      { n: "湯郷温泉", s: "おもちゃのオルゴール", a: "岡山県美作市湯郷" }
    ]
  }
};

export function generateAllPrefectures(): Prefecture[] {
  return PREFECTURE_BASES.map((b) => {
    const predefined = PREDEFINED_LANDMARKS[b.name];
    let s1Landmarks: Landmark[] = [];
    let s2Landmarks: Landmark[] = [];

    if (predefined) {
      s1Landmarks = predefined.s1.map((item, idx) => ({
        id: `${b.english.toLowerCase()}_s1_${idx + 1}`,
        name: item.n,
        souvenirName: item.s,
        season: 1,
        address: item.a,
        lat: b.lat + (idx - 1.5) * 0.05,
        lng: b.lng + (idx - 1.5) * 0.05,
        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.n + " " + b.name)}`,
        obtained: false,
      }));

      s2Landmarks = predefined.s2.map((item, idx) => ({
        id: `${b.english.toLowerCase()}_s2_${idx + 1}`,
        name: item.n,
        souvenirName: item.s,
        season: 2,
        address: item.a,
        lat: b.lat + (idx - 0.5) * 0.08,
        lng: b.lng - (idx - 0.5) * 0.08,
        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.n + " " + b.name)}`,
        obtained: false,
      }));
    } else {
      // Procedurally generate plausible landmarks based on prefecture name
      const s1Names = [
        `${b.name}城`,
        `霊峰${b.name}岳`,
        `大都市${b.name}中央駅`,
        `${b.name}大社`
      ];
      const s1Souvenirs = [
        `ご当地お城の置物`,
        `名物山のぼり木彫り`,
        `電車のパスケース`,
        `招福スライム絵馬`
      ];
      const s2Names = [
        `${b.name}温泉郷`,
        `${b.name}海浜公園`
      ];
      const s2Souvenirs = [
        `温泉スライム手ぬぐい`,
        `南国サーフボード`
      ];

      s1Landmarks = s1Names.map((n, idx) => ({
        id: `${b.english.toLowerCase()}_s1_${idx + 1}`,
        name: n,
        souvenirName: s1Souvenirs[idx],
        season: 1,
        address: `${b.name}中央通${idx + 1}丁目`,
        lat: b.lat + (idx - 1.5) * 0.06,
        lng: b.lng + (idx - 1.5) * 0.06,
        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(n + " " + b.name)}`,
        obtained: false,
      }));

      s2Landmarks = s2Names.map((n, idx) => ({
        id: `${b.english.toLowerCase()}_s2_${idx + 1}`,
        name: n,
        souvenirName: s2Souvenirs[idx],
        season: 2,
        address: `${b.name}海岸町${idx + 1}番地`,
        lat: b.lat + (idx - 0.5) * 0.09,
        lng: b.lng - (idx - 0.5) * 0.09,
        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(n + " " + b.name)}`,
        obtained: false,
      }));
    }

    const completedSeason1 = s1Landmarks.every((l) => l.obtained);
    const completedSeason2 = s2Landmarks.every((l) => l.obtained);
    const difficulty: "EASY" | "NORMAL" | "HARD" = b.id % 3 === 0 ? "HARD" : b.id % 3 === 1 ? "EASY" : "NORMAL";

    return {
      id: b.id,
      name: b.name,
      englishName: b.english,
      region: b.region,
      capitalLat: b.lat,
      capitalLng: b.lng,
      season1Landmarks: s1Landmarks,
      season2Landmarks: s2Landmarks,
      completedSeason1,
      completedSeason2,
      difficulty,
      memo: "",
      landmarks: [...s1Landmarks, ...s2Landmarks],
      localMonster: {
        name: b.monster,
        obtained: false,
      },
    };
  });
}
