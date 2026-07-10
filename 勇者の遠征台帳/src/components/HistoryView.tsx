/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ExpeditionHistory } from "../types";
import { DQBox, DQButton, DQBadge } from "./DQBox";
import { sound } from "../utils/audio";
import { generateAdventureLog } from "../utils/adventureLog";
import { Plus, Trash2, Calendar, Map, CreditCard, Droplets, Utensils, Bath, FileText, Camera, X, AlertTriangle, Beer, Copy, Check, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface HistoryViewProps {
  historyList: ExpeditionHistory[];
  onAddHistory: (item: Omit<ExpeditionHistory, "id">) => void;
  onDeleteHistory: (id: string) => void;
  completedPrefecturesCount: number;
  heroName: string;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  historyList,
  onAddHistory,
  onDeleteHistory,
  completedPrefecturesCount,
  heroName,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedLogItem, setSelectedLogItem] = useState<ExpeditionHistory | null>(null);
  const [copiedState, setCopiedState] = useState(false);

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [distance, setDistance] = useState<number>(120);
  const [highwayFee, setHighwayFee] = useState<number>(3000);
  const [gasolineFee, setGasolineFee] = useState<number>(1800);
  const [obtainedCount, setObtainedCount] = useState<number>(1);
  const [photoUrl, setPhotoUrl] = useState("");
  const [meal, setMeal] = useState("");
  const [onsen, setOnsen] = useState("");
  const [memo, setMemo] = useState("");

  // Handle Photo upload to base64
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddHistory({
      date,
      distance: Number(distance),
      highwayFee: Number(highwayFee),
      gasolineFee: Number(gasolineFee),
      obtainedLandmarks: [],
      completedPrefectures: [],
      visitedPrefectures: [],
      photos: photoUrl ? [photoUrl] : [],
      meal,
      onsen,
      memo,
      season1Obtained: Number(obtainedCount),
      season2Obtained: 0,
      // Compatibility fields
      obtainedCount: Number(obtainedCount),
      photoUrl,
      温泉: onsen,
    });
    
    // Reset fields
    setDate(new Date().toISOString().split("T")[0]);
    setDistance(120);
    setHighwayFee(3000);
    setGasolineFee(1800);
    setObtainedCount(1);
    setPhotoUrl("");
    setMeal("");
    setOnsen("");
    setMemo("");
    
    setShowAddForm(false);
    sound.playLandmarkObtained();
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Bar with Action Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold font-mono text-white tracking-wide">
          ■ 遠征の軌跡（遠征履歴一覧）
        </h2>
        <DQButton
          variant="dq"
          onClick={() => {
            sound.playClick();
            setShowAddForm(true);
          }}
          className="text-sm py-2 px-4 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> 遠征を新しく記録する
        </DQButton>
      </div>

      {/* 2. Add New History Form Modal */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg max-h-[90vh] overflow-y-auto my-8"
            >
              <DQBox type="blue" title="新たな遠征の記録" className="p-1">
                <form onSubmit={handleFormSubmit} className="space-y-4 p-2 text-sm font-mono text-white">
                  <p className="text-xs text-gray-300">
                    旅先での走行距離、高速道路、食事処や温泉の思い出を勇者の台帳に記録しましょう。
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Date */}
                    <div>
                      <label className="block text-xs text-[#d4af37] font-bold mb-1">遠征日:</label>
                      <input
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full bg-black text-white border border-white/20 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    {/* Obtained Count */}
                    <div>
                      <label className="block text-xs text-[#d4af37] font-bold mb-1">獲得おみやげ数:</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={obtainedCount}
                        onChange={(e) => setObtainedCount(Number(e.target.value))}
                        className="w-full bg-black text-white border border-white/20 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    {/* Distance */}
                    <div>
                      <label className="block text-xs text-[#d4af37] font-bold mb-1">走行距離 (km):</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={distance}
                        onChange={(e) => setDistance(Number(e.target.value))}
                        className="w-full bg-black text-white border border-white/20 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    {/* Highway Fee */}
                    <div>
                      <label className="block text-xs text-[#d4af37] font-bold mb-1">高速道路代 (円):</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={highwayFee}
                        onChange={(e) => setHighwayFee(Number(e.target.value))}
                        className="w-full bg-black text-white border border-white/20 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    {/* Gasoline Fee */}
                    <div>
                      <label className="block text-xs text-[#d4af37] font-bold mb-1">ガソリン代 (円):</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={gasolineFee}
                        onChange={(e) => setGasolineFee(Number(e.target.value))}
                        className="w-full bg-black text-white border border-white/20 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    {/* Meal */}
                    <div>
                      <label className="block text-xs text-[#d4af37] font-bold mb-1">お食事情報:</label>
                      <input
                        type="text"
                        value={meal}
                        onChange={(e) => setMeal(e.target.value)}
                        placeholder="例: 博多豚骨ラーメン"
                        className="w-full bg-black text-white border border-white/20 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    {/* Onsen */}
                    <div>
                      <label className="block text-xs text-[#d4af37] font-bold mb-1">温泉・銭湯:</label>
                      <input
                        type="text"
                        value={onsen}
                        onChange={(e) => setOnsen(e.target.value)}
                        placeholder="例: 別府温泉 泥湯"
                        className="w-full bg-black text-white border border-white/20 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    {/* Photo upload */}
                    <div>
                      <label className="block text-xs text-[#d4af37] font-bold mb-1">思い出の写真:</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="w-full text-xs text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-bold file:bg-gray-800 file:text-white hover:file:bg-gray-700 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Memo */}
                  <div>
                    <label className="block text-xs text-[#d4af37] font-bold mb-1">旅日記（メモ）:</label>
                    <textarea
                      value={memo}
                      onChange={(e) => setMemo(e.target.value)}
                      placeholder="旅全体の感想や思い出、トラブル、アドバイスなどを残そう..."
                      rows={3}
                      className="w-full bg-black text-white border border-white/20 rounded p-2.5 focus:outline-none focus:border-[#d4af37] resize-none"
                    />
                  </div>

                  {/* Photo Preview inside Form */}
                  {photoUrl && (
                    <div className="relative h-28 w-32 rounded overflow-hidden border border-white/20">
                      <img
                        src={photoUrl}
                        alt="Upload preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setPhotoUrl("")}
                        className="absolute top-1 right-1 bg-red-600 rounded-full p-0.5 text-white cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  {/* Submit and Close Buttons */}
                  <div className="flex gap-4 pt-2">
                    <DQButton
                      variant="dq"
                      type="submit"
                      className="flex-1 text-sm bg-green-800 hover:bg-green-700 border-green-500"
                    >
                      冒険の書にきろくする
                    </DQButton>
                    <DQButton
                      variant="secondary"
                      type="button"
                      className="flex-1 text-sm"
                      onClick={() => setShowAddForm(false)}
                    >
                      やめる
                    </DQButton>
                  </div>
                </form>
              </DQBox>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Empty State */}
      {historyList.length === 0 ? (
        <DQBox type="black" className="p-12 text-center text-gray-400 font-mono">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-[#d4af37] animate-pulse" />
          <h3 className="text-lg font-bold text-white mb-1">まだ遠征履歴の記録はありません</h3>
          <p className="text-xs text-gray-400">
            「遠征を新しく記録する」ボタンから最初の旅路を冒険の書に刻みましょう！
          </p>
        </DQBox>
      ) : (
        /* 4. History Journal List */
        <div className="space-y-4">
          {historyList.map((item) => {
            const activeOnsen = item.onsen || item.温泉 || "";
            const activeObtainedCount = typeof item.obtainedCount === "number" ? item.obtainedCount : (item.obtainedLandmarks ? item.obtainedLandmarks.length : 0);
            const activePhotoUrl = (item.photos && item.photos.length > 0) ? item.photos[0] : item.photoUrl;

            return (
              <motion.div
                key={item.id}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <DQBox type="black" className="p-4 relative hover:border-white/40 transition-all">
                  {/* Delete button */}
                  <button
                    onClick={() => {
                      if (window.confirm("この遠征履歴を本当に削除しますか？（冒険の書から消えます）")) {
                        sound.playClick();
                        onDeleteHistory(item.id);
                      }
                    }}
                    className="absolute top-4 right-4 text-red-500 hover:text-red-400 p-1 bg-black/60 rounded border border-white/10 hover:border-red-500/50 cursor-pointer"
                    title="削除"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="space-y-4 font-mono">
                    {/* Top line with Date and total souvenir count */}
                    <div className="flex justify-between items-baseline pr-8 border-b border-white/10 pb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#d4af37]" />
                        <span className="text-base font-bold text-white">{item.date}</span>
                      </div>
                      <DQBadge color="bg-[#d4af37]">おみやげ ＋{activeObtainedCount} 個</DQBadge>
                    </div>

                    {/* Main Grid Content */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Stats details */}
                      <div className="space-y-2 border-r border-white/5 pr-4">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-400 flex items-center gap-1">
                            <Map className="w-3.5 h-3.5 text-blue-400" /> 走行距離:
                          </span>
                          <span className="text-white font-bold">{item.distance} km</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-400 flex items-center gap-1">
                            <CreditCard className="w-3.5 h-3.5 text-yellow-400" /> 高速代:
                          </span>
                          <span className="text-white font-bold">¥{item.highwayFee.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-400 flex items-center gap-1">
                            <Droplets className="w-3.5 h-3.5 text-green-400" /> ガソリン代:
                          </span>
                          <span className="text-white font-bold">¥{item.gasolineFee.toLocaleString()}</span>
                        </div>
                        <div className="pt-2 border-t border-white/5 flex justify-between text-xs font-bold">
                          <span className="text-gray-300">合計旅費:</span>
                          <span className="text-green-400">¥{(item.highwayFee + item.gasolineFee).toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Meal / Onsen memories */}
                      <div className="space-y-2 border-r border-white/5 pr-4">
                        {item.meal && (
                          <div className="flex gap-2 items-start text-xs">
                            <Utensils className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                            <div>
                              <span className="text-gray-400 block text-[10px]">食べたもの:</span>
                              <span className="text-white font-bold">{item.meal}</span>
                            </div>
                          </div>
                        )}
                        {activeOnsen && (
                          <div className="flex gap-2 items-start text-xs">
                            <Bath className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                            <div>
                              <span className="text-gray-400 block text-[10px]">立ち寄り湯:</span>
                              <span className="text-white font-bold">{activeOnsen}</span>
                            </div>
                          </div>
                        )}
                        {!item.meal && !activeOnsen && (
                          <p className="text-xs text-gray-500 italic py-2">
                            食事や温泉の記録はありません。
                          </p>
                        )}
                      </div>

                      {/* Image / Diary Memo */}
                      <div className="space-y-3">
                        {activePhotoUrl && (
                          <div className="h-28 w-full rounded overflow-hidden border border-white/10 bg-black/40">
                            <img
                              src={activePhotoUrl}
                              alt="Travel"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        {item.memo && (
                          <div className="flex gap-1.5 items-start text-xs">
                            <FileText className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                            <p className="text-gray-300 italic whitespace-pre-wrap leading-relaxed">
                              "{item.memo}"
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                  {/* Luida's Tavern button */}
                  <div className="mt-4 pt-3 border-t border-white/10 flex justify-end">
                    <DQButton
                      variant="secondary"
                      onClick={() => {
                        sound.playClick();
                        setSelectedLogItem(item);
                        setCopiedState(false);
                      }}
                      className="text-xs py-1.5 px-3 flex items-center gap-1.5 border-white/20 hover:border-[#d4af37] text-gray-300 hover:text-white"
                    >
                      <Beer className="w-3.5 h-3.5 text-yellow-400" />
                      ルイーダの酒場 冒険日誌をみる
                    </DQButton>
                  </div>
                </div>
              </DQBox>
            </motion.div>
          );
        })}
        </div>
      )}

      {/* 5. Luida's Tavern Adventure Log Modal */}
      <AnimatePresence>
        {selectedLogItem && (() => {
          const log = generateAdventureLog(selectedLogItem, completedPrefecturesCount, heroName);
          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
              <motion.div
                initial={{ scale: 0.9, y: 20, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.9, y: 20, opacity: 0 }}
                transition={{ type: "spring", duration: 0.4 }}
                className="w-full max-w-md my-8"
              >
                <DQBox type="blue" title="◆ ルイーダの酒場 冒険日誌 ◆" className="p-1">
                  <div className="p-4 space-y-4 font-mono text-white text-sm">
                    {/* Character Header Style */}
                    <div className="flex items-center gap-3 bg-black/40 p-3 rounded-lg border border-white/10">
                      <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center text-blue-950 font-bold border-2 border-white text-lg shrink-0">
                        🍺
                      </div>
                      <div>
                        <span className="text-xs text-[#d4af37] font-bold">酒場の女主人 ルイーダ</span>
                        <p className="text-[11px] text-gray-300 leading-tight">
                          {log.luidaMessage}
                        </p>
                      </div>
                    </div>

                    {/* Adventure Log Details */}
                    <div className="bg-black/60 border border-white/20 p-4 rounded-lg space-y-3 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-1 bg-[#d4af37] text-black text-[9px] font-bold">
                        LOG BOOK
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-gray-400">遠征日付:</span>
                          <span className="text-white font-bold">{log.date}</span>
                        </div>

                        <div className="flex justify-between items-center text-xs">
                          <span className="text-gray-400">遠征成果:</span>
                          <span className="text-[#d4af37] font-extrabold flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 animate-spin" /> {log.prefectureConquestText}
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-xs">
                          <span className="text-gray-400">走行距離:</span>
                          <span className="text-white font-bold">{log.distanceText}</span>
                        </div>

                        <div className="flex justify-between items-center text-xs">
                          <span className="text-gray-400">成長記録:</span>
                          <span className="text-green-400 font-extrabold">{log.levelUpText}</span>
                        </div>

                        <div className="flex justify-between items-center text-xs">
                          <span className="text-gray-400">勇者ランク:</span>
                          <span className="text-[#d4af37] font-extrabold bg-black px-2 py-0.5 rounded border border-white/10">
                            {log.rankText}
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-xs border-t border-white/10 pt-2">
                          <span className="text-gray-400">獲得称号:</span>
                          <span className="text-cyan-400 font-extrabold text-sm tracking-wider">
                            {log.title}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Plain Text Scroll block */}
                    <div className="space-y-1">
                      <label className="block text-[11px] text-[#d4af37] font-bold">酒場の掲示板 (コピー用テキスト):</label>
                      <textarea
                        readOnly
                        value={log.formattedRawText}
                        className="w-full h-32 bg-black text-gray-300 text-xs font-mono p-2.5 rounded border border-white/10 focus:outline-none resize-none"
                      />
                    </div>

                    {/* Copy and Close buttons */}
                    <div className="flex gap-3 pt-1">
                      <DQButton
                        variant="dq"
                        className="flex-1 text-xs py-2 px-3 flex items-center justify-center gap-1.5 bg-green-800 border-green-500 hover:bg-green-700"
                        onClick={() => {
                          navigator.clipboard.writeText(log.formattedRawText);
                          setCopiedState(true);
                          sound.playLandmarkObtained();
                          setTimeout(() => setCopiedState(false), 2000);
                        }}
                      >
                        {copiedState ? (
                          <>
                            <Check className="w-4 h-4 text-green-300" />
                            コピーしました！
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            日誌をコピー
                          </>
                        )}
                      </DQButton>
                      <DQButton
                        variant="secondary"
                        className="flex-1 text-xs py-2 px-3"
                        onClick={() => {
                          sound.playClick();
                          setSelectedLogItem(null);
                        }}
                      >
                        酒場を出る (閉じる)
                      </DQButton>
                    </div>
                  </div>
                </DQBox>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
};
