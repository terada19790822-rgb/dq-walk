/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Prefecture, ExpeditionHistory, Hero } from "../types";
import { DQBox, DQButton, DQBadge } from "./DQBox";
import { sound } from "../utils/audio";
import { getLevelProgress } from "../utils/level";
import { Trophy, Compass, Flag, Navigation, Activity, ArrowRight, User, Edit2, Shield } from "lucide-react";
import { motion } from "motion/react";

interface HomeViewProps {
  prefectures: Prefecture[];
  history: ExpeditionHistory[];
  hero: Hero;
  onUpdateHero: (name: string, vocation: string) => void;
  onNavigate: (view: "prefectures" | "planner" | "history" | "stats") => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  prefectures,
  history,
  hero,
  onUpdateHero,
  onNavigate,
}) => {
  const [isEditingHero, setIsEditingHero] = useState(false);
  const [tempName, setTempName] = useState(hero.name);
  const [tempVocation, setTempVocation] = useState(hero.vocation || "伝説の勇者");

  // Statistics calculation
  const totalLandmarks = prefectures.reduce((acc, p) => acc + p.landmarks.length, 0);
  const obtainedLandmarks = hero.experience;

  const nationalRate = totalLandmarks > 0 ? (obtainedLandmarks / totalLandmarks) * 100 : 0;

  const completedPrefecturesCount = hero.completedPrefectures;

  const totalS1 = prefectures.reduce(
    (acc, p) => acc + p.landmarks.filter((l) => l.season === 1).length,
    0
  );
  const obtainedS1 = prefectures.reduce(
    (acc, p) => acc + p.landmarks.filter((l) => l.season === 1 && l.obtained).length,
    0
  );
  const s1Rate = totalS1 > 0 ? (obtainedS1 / totalS1) * 100 : 0;

  const totalS2 = prefectures.reduce(
    (acc, p) => acc + p.landmarks.filter((l) => l.season === 2).length,
    0
  );
  const obtainedS2 = prefectures.reduce(
    (acc, p) => acc + p.landmarks.filter((l) => l.season === 2 && l.obtained).length,
    0
  );
  const s2Rate = totalS2 > 0 ? (obtainedS2 / totalS2) * 100 : 0;

  // Level & XP based on completed prefectures
  const progressDetails = getLevelProgress(completedPrefecturesCount);
  const currentLevel = hero.level;
  const prefecturesToNextMilestone = progressDetails.prefecturesToNextMilestone;
  const progressPercent = progressDetails.progressPercent;

  // Travel stats
  const totalDistance = hero.totalDistance;
  const totalHighway = hero.totalHighwayFee;
  const totalGasoline = hero.totalGasolineFee;

  const handleSaveHero = () => {
    if (tempName.trim()) {
      onUpdateHero(tempName, tempVocation);
      setIsEditingHero(false);
      sound.playClick();
    }
  };

  // Find nearest incomplete prefecture for recommended expedition preview
  const incompletePrefectures = prefectures.filter((p) => p.landmarks.some((l) => !l.obtained));
  const nextRecommendedPref = incompletePrefectures.length > 0 ? incompletePrefectures[0] : null;

  return (
    <div className="space-y-6">
      {/* 1. Character Status Sheet (RPG Character Info) */}
      <DQBox type="blue" className="relative p-1" title="勇者のステータス">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center p-2">
          {/* Column 1: Avatar / Profile Info */}
          <div className="flex items-center gap-4 border-b md:border-b-0 md:border-r border-white/20 pb-4 md:pb-0 md:pr-6">
            <div className="w-16 h-16 rounded-full bg-black/40 border-2 border-[#d4af37] flex items-center justify-center text-[#d4af37] shadow-inner">
              <User className="w-8 h-8" />
            </div>
            <div className="flex-1">
              {isEditingHero ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    className="w-full bg-black text-white border border-[#d4af37] px-2 py-1 text-sm rounded font-mono focus:outline-none"
                    placeholder="なまえ"
                    maxLength={10}
                  />
                  <select
                    value={tempVocation}
                    onChange={(e) => setTempVocation(e.target.value)}
                    className="w-full bg-black text-white border border-white/40 px-2 py-1 text-sm rounded font-mono focus:outline-none"
                  >
                    <option value="伝説の勇者">伝説の勇者</option>
                    <option value="バトルマスター">バトルマスター</option>
                    <option value="賢者">賢者</option>
                    <option value="魔法戦士">魔法戦士</option>
                    <option value="パラディン">パラディン</option>
                    <option value="レンジャー">レンジャー</option>
                  </select>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveHero}
                      className="px-2 py-1 bg-green-700 hover:bg-green-600 border border-white text-xs rounded text-white font-mono cursor-pointer"
                    >
                      きめる
                    </button>
                    <button
                      onClick={() => setIsEditingHero(false)}
                      className="px-2 py-1 bg-gray-700 hover:bg-gray-600 border border-white/60 text-xs rounded text-white font-mono cursor-pointer"
                    >
                      もどる
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white tracking-wide font-mono">
                      {hero.name}
                    </h2>
                    <button
                      onClick={() => {
                        setTempName(hero.name);
                        setTempVocation(hero.vocation || "伝説の勇者");
                        setIsEditingHero(true);
                        sound.playClick();
                      }}
                      className="p-1 hover:text-[#d4af37] text-white/60 cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#d4af37] font-bold font-mono tracking-wider">
                    職業: {hero.vocation || "伝説の勇者"}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#d4af37]/20 text-[#e5c158] border border-[#d4af37]/40">
                    <Shield className="w-3.5 h-3.5" />
                    おみやげ収集数: {obtainedLandmarks} / {totalLandmarks}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Column 2: Level & Experience */}
          <div className="flex flex-col justify-center border-b md:border-b-0 md:border-r border-white/20 pb-4 md:pb-0 md:pr-6">
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-sm font-bold text-gray-400 font-mono">レベル（県コンプ）</span>
              <span className="text-3xl font-extrabold text-[#d4af37] font-mono">Lv {currentLevel}</span>
            </div>
            <div className="w-full bg-black/40 h-2.5 rounded-full overflow-hidden border border-white/10 mb-2">
              <div
                className="bg-gradient-to-r from-yellow-500 to-[#d4af37] h-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            {progressDetails.nextMilestonePrefectures === completedPrefecturesCount ? (
              <p className="text-xs text-right text-[#d4af37] font-mono font-bold animate-pulse">
                👑 全47都道府県コンプリート達成！
              </p>
            ) : (
              <p className="text-xs text-right text-gray-400 font-mono">
                次の目標: <span className="text-[#d4af37] font-bold">{progressDetails.nextMilestonePrefectures}県コンプ (Lv {progressDetails.nextMilestoneLevel})</span> まで
                あと <span className="text-white font-bold">{prefecturesToNextMilestone}</span> 県
              </p>
            )}
          </div>

          {/* Column 3: Travel Summary Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-left">
              <p className="text-xs text-gray-400 font-mono">総走行距離</p>
              <p className="text-lg font-bold font-mono text-white">
                {totalDistance.toLocaleString()} <span className="text-xs text-gray-400 font-normal">km</span>
              </p>
            </div>
            <div className="text-left">
              <p className="text-xs text-gray-400 font-mono">遠征回数</p>
              <p className="text-lg font-bold font-mono text-[#d4af37]">
                {history.length} <span className="text-xs text-gray-400 font-normal">回</span>
              </p>
            </div>
            <div className="text-left col-span-2 pt-2 border-t border-white/10">
              <p className="text-xs text-gray-400 font-mono">総遠征費用 (高速+ガソリン)</p>
              <p className="text-base font-bold font-mono text-green-400">
                ¥{(totalHighway + totalGasoline).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </DQBox>

      {/* 2. Core Achievement Grid (全国制覇率 cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* National Conquest */}
        <DQBox type="black" className="p-4 flex flex-col justify-between min-h-[140px] hover:border-[#d4af37] transition-all cursor-pointer group" onClick={() => onNavigate("prefectures")}>
          <div className="flex justify-between items-start mb-2">
            <div className="p-2 rounded bg-blue-950/40 text-blue-400 border border-blue-800/30">
              <Flag className="w-5 h-5" />
            </div>
            <DQBadge color="bg-[#d4af37]">全国制覇率</DQBadge>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold font-mono text-white mb-1">
              {nationalRate.toFixed(1)}%
            </h3>
            <p className="text-[10px] text-gray-400 font-mono">
              取得: {obtainedLandmarks} / {totalLandmarks} 個
            </p>
          </div>
        </DQBox>

        {/* Prefectures Completed */}
        <DQBox type="black" className="p-4 flex flex-col justify-between min-h-[140px] hover:border-[#d4af37] transition-all cursor-pointer group" onClick={() => onNavigate("prefectures")}>
          <div className="flex justify-between items-start mb-2">
            <div className="p-2 rounded bg-yellow-950/40 text-yellow-400 border border-yellow-800/30">
              <Trophy className="w-5 h-5" />
            </div>
            <DQBadge color="bg-yellow-500">制覇都府県</DQBadge>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold font-mono text-[#d4af37] mb-1">
              {completedPrefecturesCount} <span className="text-xs font-normal text-gray-400">/ 47</span>
            </h3>
            <p className="text-[10px] text-gray-400 font-mono">王冠マーク獲得数</p>
          </div>
        </DQBox>

        {/* Season 1 Completed */}
        <DQBox type="black" className="p-4 flex flex-col justify-between min-h-[140px] hover:border-[#d4af37] transition-all cursor-pointer" onClick={() => onNavigate("prefectures")}>
          <div className="flex justify-between items-start mb-2">
            <div className="p-2 rounded bg-green-950/40 text-green-400 border border-green-800/30">
              <Compass className="w-5 h-5" />
            </div>
            <DQBadge color="bg-green-600">シーズン1</DQBadge>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold font-mono text-white mb-1">
              {s1Rate.toFixed(1)}%
            </h3>
            <p className="text-[10px] text-gray-400 font-mono">
              取得: {obtainedS1} / {totalS1} 個
            </p>
          </div>
        </DQBox>

        {/* Season 2 Completed */}
        <DQBox type="black" className="p-4 flex flex-col justify-between min-h-[140px] hover:border-[#d4af37] transition-all cursor-pointer" onClick={() => onNavigate("prefectures")}>
          <div className="flex justify-between items-start mb-2">
            <div className="p-2 rounded bg-purple-950/40 text-purple-400 border border-purple-800/30">
              <Navigation className="w-5 h-5" />
            </div>
            <DQBadge color="bg-purple-600">シーズン2</DQBadge>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold font-mono text-white mb-1">
              {s2Rate.toFixed(1)}%
            </h3>
            <p className="text-[10px] text-gray-400 font-mono">
              取得: {obtainedS2} / {totalS2} 個
            </p>
          </div>
        </DQBox>
      </div>

      {/* 3. Next Recommended Expedition Widget */}
      <DQBox type="black" title="次のおすすめ遠征計画" className="p-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2 text-white">
              <Compass className="w-5 h-5 text-[#d4af37]" />
              <h4 className="text-lg font-bold font-mono">
                近隣のおみやげを収集せよ！
              </h4>
            </div>
            {nextRecommendedPref ? (
              <p className="text-sm text-gray-300 font-mono leading-relaxed">
                まだおみやげをコンプリートしていない「<span className="text-[#d4af37] font-bold">{nextRecommendedPref.name}</span>」への遠征がおすすめです。
                {nextRecommendedPref.name}には、合計 <span className="text-white font-bold">{nextRecommendedPref.landmarks.length}つ</span> のランドマークが存在します。
              </p>
            ) : (
              <p className="text-sm text-gray-300 font-mono">
                おめでとうございます！全国すべてのおみやげをコンプリートしました！伝説の勇者として永遠に語り継がれるでしょう。
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-xs bg-black border border-white/20 px-2 py-1 rounded font-mono text-gray-400">
                目安距離: 約120km〜
              </span>
              <span className="text-xs bg-black border border-white/20 px-2 py-1 rounded font-mono text-gray-400">
                対象: ランドマーク巡回
              </span>
            </div>
          </div>
          <div className="w-full md:w-auto shrink-0">
            <DQButton
              variant="dq"
              onClick={() => onNavigate("planner")}
              className="w-full md:w-auto font-bold text-sm"
            >
              遠征計画の自動作成へ <ArrowRight className="w-4 h-4 ml-1 inline" />
            </DQButton>
          </div>
        </div>
      </DQBox>

      {/* 4. Action Shortcuts & Guides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Latest Activity logs list preview */}
        <DQBox type="black" title="最近の遠征履歴" className="p-4">
          <div className="space-y-4">
            {history.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-xs text-gray-400 font-mono mb-4">
                  まだ記録された遠征履歴はありません。
                </p>
                <DQButton variant="dq" onClick={() => onNavigate("history")} className="text-xs">
                  最初の遠征を記録する
                </DQButton>
              </div>
            ) : (
              <div className="space-y-3">
                {history.slice(0, 2).map((item) => (
                  <div key={item.id} className="p-3 bg-black/40 border border-white/10 rounded-md flex justify-between items-center hover:border-white/30 transition-all">
                    <div>
                      <p className="text-xs text-[#d4af37] font-bold font-mono">{item.date}</p>
                      <p className="text-sm font-semibold font-mono text-white mt-1">
                        走行距離: {item.distance}km / 獲得: {item.obtainedCount}個
                      </p>
                      <p className="text-[11px] text-gray-400 font-mono truncate max-w-[200px] mt-0.5">
                        メモ: {item.memo || "なし"}
                      </p>
                    </div>
                    <DQButton variant="dq" onClick={() => onNavigate("history")} className="text-xs px-3 py-1">
                      詳細
                    </DQButton>
                  </div>
                ))}
                <div className="text-right pt-2 border-t border-white/5">
                  <button
                    onClick={() => {
                      sound.playClick();
                      onNavigate("history");
                    }}
                    className="text-xs text-[#d4af37] font-bold font-mono hover:underline flex items-center gap-1 justify-end ml-auto cursor-pointer"
                  >
                    全ての履歴をみる <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </DQBox>

        {/* Dragon Quest Lore Guide */}
        <DQBox type="black" title="遠征心得" className="p-4 text-xs font-mono space-y-3 leading-relaxed text-gray-300">
          <p>
            一、おみやげは 47都道府県の 各名所に 眠っている。
          </p>
          <p>
            二、ランドマークに たどり着いたら、チェックを入れて 取得日 と 写真 を 台帳 に 刻むべし。
          </p>
          <p>
            三、道中の 食事 や 温泉 も また 遠征 の 醍醐味 である。履歴 に 残して 思い出 と せよ。
          </p>
          <p>
            四、次の 行き先 に 迷わば、おみやげの 密集度 や 高速代 を 考慮 する「遠征計画」を 頼るがよい。
          </p>
        </DQBox>
      </div>
    </div>
  );
};
