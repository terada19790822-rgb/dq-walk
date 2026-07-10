/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExpeditionHistory } from "../types";
import { calculateHeroLevel } from "./level";

export interface GeneratedAdventureLog {
  date: string;
  prefectureConquestText: string;
  distanceText: string;
  levelUpText: string;
  rankText: string;
  title: string;
  luidaMessage: string;
  formattedRawText: string;
}

/**
 * List of legendary titles based on keyword analysis.
 */
const SPECIAL_TITLES = [
  { keywords: ["にしんそば", "京都", "金閣", "清水寺", "宇治"], title: "『古都の雅を知る者』" },
  { keywords: ["たこ焼き", "串カツ", "大阪", "通天閣", "道頓堀"], title: "『浪速の食い倒れ勇者』" },
  { keywords: ["うどん", "香川", "讃岐"], title: "『讃岐うどんマスター』" },
  { keywords: ["岡山", "桃太郎", "きびだんご", "吉備"], title: "『吉備路の旅人』" },
  { keywords: ["東京", "浅草", "雷門", "スカイツリー", "タワー"], title: "『都の喧騒を征する者』" },
  { keywords: ["温泉", "湯", "草津", "別府", "箱根", "有馬"], title: "『極楽の温泉巡礼者』" },
  { keywords: ["ラーメン", "そば", "うどん", "寿司", "カツ", "丼"], title: "『ご当地グルメハンター』" },
  { keywords: ["富士", "静岡", "山梨"], title: "『霊峰を仰ぎし者』" },
  { keywords: ["北海道", "札幌", "函館"], title: "『北の大地の開拓者』" },
  { keywords: ["沖縄", "シーサー", "那覇"], title: "『南風に唄う風来坊』" },
];

export function generateAdventureLog(
  item: ExpeditionHistory,
  totalCompletedPrefectures: number,
  heroName: string = "ルビス"
): GeneratedAdventureLog {
  const dateFormatted = item.date.replace(/-/g, "/");
  
  // Try to determine which prefecture or region was conquered based on meal/memo
  let prefectureConquestText = "新たなるおみやげ獲得！";
  let detectedPref = "";

  // Common Japanese prefecture names helper
  const prefecturesJapan = [
    "北海道", "青森", "岩手", "宮城", "秋田", "山形", "福島", "茨城", "栃木", "群馬",
    "埼玉", "千葉", "東京", "神奈川", "新潟", "富山", "石川", "福井", "山梨", "長野",
    "岐阜", "静岡", "愛知", "三重", "滋賀", "京都", "大阪", "兵庫", "奈良", "和歌山",
    "鳥取", "島根", "岡山", "広島", "山口", "徳島", "香川", "愛媛", "高知", "福岡",
    "佐賀", "長崎", "熊本", "大分", "宮崎", "鹿児島", "沖縄"
  ];

  const onsenVal = item.onsen || item.温泉 || "";
  const obtainedNum = typeof item.obtainedCount === "number" ? item.obtainedCount : (item.obtainedLandmarks ? item.obtainedLandmarks.length : 0);

  for (const pref of prefecturesJapan) {
    if (item.memo.includes(pref) || item.meal.includes(pref) || (onsenVal && onsenVal.includes(pref))) {
      detectedPref = pref;
      break;
    }
  }

  if (detectedPref) {
    prefectureConquestText = `${detectedPref}${detectedPref.endsWith("都") || detectedPref.endsWith("府") || detectedPref.endsWith("県") ? "" : "県"}制覇！`;
  } else if (obtainedNum > 0) {
    prefectureConquestText = `おみやげ ${obtainedNum}カ所 獲得！`;
  }

  const distanceText = `走行距離 ${item.distance}km`;
  
  // Calculate dynamic level
  const currentLevel = calculateHeroLevel(totalCompletedPrefectures);
  const levelUpText = "レベルアップ！";
  const rankText = `勇者ランク Lv ${currentLevel}`;

  // Analyze title
  let title = "『さすらいの旅人』";
  let matched = false;

  // Search keyword matchers
  const searchText = `${item.meal} ${onsenVal} ${item.memo} ${detectedPref}`.toLowerCase();
  for (const entry of SPECIAL_TITLES) {
    if (entry.keywords.some(kw => searchText.includes(kw.toLowerCase()))) {
      title = entry.title;
      matched = true;
      break;
    }
  }

  // Fallbacks based on stats if no keywords matched
  if (!matched) {
    if (item.distance >= 500) {
      title = "『大陸横断 of the year』";
    } else if (item.distance >= 300) {
      title = "『千里を走る韋駄天』";
    } else if (obtainedNum >= 3) {
      title = "『おみやげコレクター』";
    } else if (onsenVal) {
      title = "『湯煙の風来坊』";
    } else if (item.meal) {
      title = "『美味を求めし美食家』";
    }
  }

  // Tavern messages customizer
  const LUIDA_MESSAGES = [
    `「よくぞ無事で戻られた、勇者 ${heroName} よ！ 旅の話をたっぷりと聞かせておくれ！」`,
    `「おや、旅慣れた顔つきになってきたね。今回の遠征も素晴らしい冒険だったようだ！」`,
    `「おかえり！ あなたの活躍は酒場でも大評判だよ。次の旅立ちも楽しみにしているよ！」`,
    `「ふふ、おみやげ話を楽しみに待っていたよ。さあ、乾杯といこうじゃないか！」`
  ];
  const luidaMessage = LUIDA_MESSAGES[Math.floor((item.distance + obtainedNum) % LUIDA_MESSAGES.length)];

  // Formatted Raw Text representation for easy clipboard copying
  const formattedRawText = `「ルイーダの酒場」冒険日誌
--------------------------------
[日付] ${dateFormatted}
[成果] ${prefectureConquestText}
[移動] ${distanceText}
${levelUpText}
[ランク] ${rankText}
[獲得称号] ${title}
--------------------------------
${luidaMessage}`;

  return {
    date: dateFormatted,
    prefectureConquestText,
    distanceText,
    levelUpText,
    rankText,
    title,
    luidaMessage,
    formattedRawText,
  };
}
