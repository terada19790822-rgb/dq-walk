/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Prefecture, Landmark } from "../types";
import { DQBox, DQButton, DQBadge } from "./DQBox";
import { sound } from "../utils/audio";
import { Search, Crown, CheckSquare, Square, MapPin, Calendar, FileText, Camera, Check, Sparkles, X, ChevronDown, ChevronUp, List, Grid, ArrowUpDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PrefecturesViewProps {
  prefectures: Prefecture[];
  onToggleLandmark: (prefId: number, landmarkId: string, updates: Partial<Landmark>) => void;
  onBulkUpdateLandmarks: (prefId: number, landmarkObtainedMap: Record<string, boolean>) => void;
  onUpdatePrefectureMemo: (prefId: number, memo: string) => void;
  onToggleLocalMonster: (prefId: number) => void;
}

export const PrefecturesView: React.FC<PrefecturesViewProps> = ({
  prefectures,
  onToggleLandmark,
  onBulkUpdateLandmarks,
  onUpdatePrefectureMemo,
  onToggleLocalMonster,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string>("すべて");
  const [selectedStatus, setSelectedStatus] = useState<string>("すべて"); // "すべて", "コンプリート", "未完"
  const [activePrefId, setActivePrefId] = useState<number | null>(null);

  const [viewMode, setViewMode] = useState<"card" | "list">("list"); // Default to list view
  const [sortBy, setSortBy] = useState<"id" | "rate" | "remaining">("rate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const handleSort = (field: "id" | "rate" | "remaining") => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
    sound.playClick();
  };

  // For editing landmark extra details in Detail Modal
  const [editingLandmarkId, setEditingLandmarkId] = useState<string | null>(null);
  const [landmarkObtainedDate, setLandmarkObtainedDate] = useState("");
  const [landmarkMemo, setLandmarkMemo] = useState("");
  const [landmarkPhoto, setLandmarkPhoto] = useState("");

  // Bulk registration state
  const [regPrefId, setRegPrefId] = useState<number>(1);
  const [regSeason, setRegSeason] = useState<1 | 2>(1);
  const [regObtainedMap, setRegObtainedMap] = useState<Record<string, boolean>>({});
  const [bulkSaveFeedback, setBulkSaveFeedback] = useState<string | null>(null);

  // Sync regObtainedMap when selected prefecture, season or prefectures list changes
  useEffect(() => {
    const targetPref = prefectures.find((p) => p.id === regPrefId);
    if (targetPref) {
      const landmarks = targetPref.landmarks.filter((l) => l.season === regSeason);
      const initialMap: Record<string, boolean> = {};
      landmarks.forEach((l) => {
        initialMap[l.id] = l.obtained;
      });
      setRegObtainedMap(initialMap);
    }
  }, [regPrefId, regSeason, prefectures]);

  const handleToggleRegCheckbox = (landmarkId: string) => {
    setRegObtainedMap((prev) => ({
      ...prev,
      [landmarkId]: !prev[landmarkId],
    }));
    sound.playClick();
  };

  const regions = ["すべて", "北海道", "東北", "関東", "中部", "近畿", "中国", "四国", "九州・沖縄"];

  // Handle Photo upload to base64
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLandmarkPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Filter prefectures
  const filteredPrefectures = prefectures.filter((p) => {
    const matchesSearch = p.name.includes(searchTerm) || p.englishName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = selectedRegion === "すべて" || p.region === selectedRegion;
    
    const isCompleted = p.landmarks.every((l) => l.obtained);
    const matchesStatus =
      selectedStatus === "すべて" ||
      (selectedStatus === "コンプリート" && isCompleted) ||
      (selectedStatus === "未完" && !isCompleted);

    return matchesSearch && matchesRegion && matchesStatus;
  });

  // Sort and process prefectures
  const processedPrefectures = [...filteredPrefectures].sort((a, b) => {
    const aTotal = a.landmarks.length;
    const aObtained = a.landmarks.filter((l) => l.obtained).length;
    const aRate = aTotal > 0 ? (aObtained / aTotal) * 100 : 0;
    const aRemaining = aTotal - aObtained;

    const bTotal = b.landmarks.length;
    const bObtained = b.landmarks.filter((l) => l.obtained).length;
    const bRate = bTotal > 0 ? (bObtained / bTotal) * 100 : 0;
    const bRemaining = bTotal - bObtained;

    if (sortBy === "rate") {
      if (aRate !== bRate) {
        return sortOrder === "desc" ? bRate - aRate : aRate - bRate;
      }
      return a.id - b.id; // secondary sort by standard id
    } else if (sortBy === "remaining") {
      if (aRemaining !== bRemaining) {
        return sortOrder === "desc" ? bRemaining - aRemaining : aRemaining - bRemaining;
      }
      return a.id - b.id; // secondary sort by standard id
    } else {
      return sortOrder === "desc" ? b.id - a.id : a.id - b.id;
    }
  });

  const activePref = prefectures.find((p) => p.id === activePrefId);

  // Helper to open details for a landmark
  const handleOpenLandmarkDetails = (landmark: Landmark) => {
    setEditingLandmarkId(landmark.id);
    setLandmarkObtainedDate(landmark.obtainedDate || new Date().toISOString().split("T")[0]);
    setLandmarkMemo(landmark.memo || "");
    setLandmarkPhoto(landmark.photoUrl || "");
  };

  const handleSaveLandmarkDetails = (landmark: Landmark) => {
    if (!activePrefId) return;
    onToggleLandmark(activePrefId, landmark.id, {
      obtained: true, // Auto obtain when details saved
      obtainedDate: landmarkObtainedDate,
      memo: landmarkMemo,
      photoUrl: landmarkPhoto,
    });
    setEditingLandmarkId(null);
    sound.playLandmarkObtained();
  };

  return (
    <div className="space-y-6">
      {/* 1. Filter Section */}
      <DQBox type="black" title="都道府県検索" className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search Input */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="都府県名を入力..."
              className="w-full bg-black text-white border border-white/30 rounded pl-9 pr-3 py-2 text-sm font-mono focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          {/* Region Select */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 font-mono shrink-0">地方:</span>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="w-full bg-black text-white border border-white/30 rounded px-2 py-2 text-sm font-mono focus:outline-none focus:border-[#d4af37]"
            >
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Status Select */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 font-mono shrink-0">状況:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-black text-white border border-white/30 rounded px-2 py-2 text-sm font-mono focus:outline-none focus:border-[#d4af37]"
            >
              <option value="すべて">すべて表示</option>
              <option value="コンプリート">制覇済み（王冠）</option>
              <option value="未完">未制覇のみ</option>
            </select>
          </div>
        </div>

        {/* Toggle View Mode & Sorting info */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-3 border-t border-white/10 mt-4 font-mono text-xs">
          <div className="flex items-center gap-2">
            <span className="text-gray-400">表示形式:</span>
            <button
              onClick={() => {
                setViewMode("list");
                sound.playClick();
              }}
              className={`px-3 py-1.5 rounded border transition-all flex items-center gap-1.5 cursor-pointer font-bold ${
                viewMode === "list"
                  ? "bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_8px_rgba(212,175,55,0.3)]"
                  : "bg-black/50 text-gray-400 border-white/10 hover:border-white/30"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              一覧表示
            </button>
            <button
              onClick={() => {
                setViewMode("card");
                sound.playClick();
              }}
              className={`px-3 py-1.5 rounded border transition-all flex items-center gap-1.5 cursor-pointer font-bold ${
                viewMode === "card"
                  ? "bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_8px_rgba(212,175,55,0.3)]"
                  : "bg-black/50 text-gray-400 border-white/10 hover:border-white/30"
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              カード表示
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-gray-400">並べ替え:</span>
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split("-") as [any, any];
                setSortBy(field);
                setSortOrder(order);
                sound.playClick();
              }}
              className="bg-black text-white border border-white/30 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-[#d4af37] font-mono cursor-pointer"
            >
              <option value="rate-desc">取得率の高い順 (降順)</option>
              <option value="rate-asc">取得率の低い順 (昇順)</option>
              <option value="remaining-asc">残りスポットの少ない順 (昇順)</option>
              <option value="remaining-desc">残りスポットの多い順 (降順)</option>
              <option value="id-asc">標準順 (北から順)</option>
              <option value="id-desc">標準順 (南から順)</option>
            </select>
          </div>
        </div>
      </DQBox>

      {/* 1.5 Bulk Landmark Registration Card */}
      <DQBox type="blue" title="取得済みランドマーク登録" className="border-2 border-[#d4af37] shadow-[0_0_15px_rgba(212,175,55,0.15)] p-4">
        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Prefecture Select */}
            <div className="space-y-1">
              <label className="text-xs text-gray-300 font-mono block">■ 都道府県を選択</label>
              <select
                value={regPrefId}
                onChange={(e) => {
                  setRegPrefId(Number(e.target.value));
                  sound.playClick();
                }}
                className="w-full bg-black text-white border-2 border-white/20 rounded-md px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#d4af37]"
              >
                {prefectures.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.region})
                  </option>
                ))}
              </select>
            </div>

            {/* Season Selection */}
            <div className="space-y-1">
              <label className="text-xs text-gray-300 font-mono block">■ シーズンを選択</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRegSeason(1);
                    sound.playClick();
                  }}
                  className={`py-2 text-xs font-mono font-bold rounded border-2 transition-all cursor-pointer ${
                    regSeason === 1
                      ? "bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_8px_rgba(212,175,55,0.3)]"
                      : "bg-black/50 text-gray-300 border-white/10 hover:border-white/40"
                  }`}
                >
                  シーズン1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRegSeason(2);
                    sound.playClick();
                  }}
                  className={`py-2 text-xs font-mono font-bold rounded border-2 transition-all cursor-pointer ${
                    regSeason === 2
                      ? "bg-purple-600 text-white border-purple-400 shadow-[0_0_8px_rgba(147,51,234,0.3)]"
                      : "bg-black/50 text-gray-300 border-white/20 hover:border-white/40"
                  }`}
                >
                  シーズン2
                </button>
              </div>
            </div>
          </div>

          {/* Landmarks List */}
          <div className="space-y-2">
            <label className="text-xs text-gray-300 font-mono block">■ ランドマーク一覧</label>
            <div className="bg-black/40 border border-white/10 rounded-md divide-y divide-white/5 max-h-60 overflow-y-auto">
              {prefectures
                .find((p) => p.id === regPrefId)
                ?.landmarks.filter((l) => l.season === regSeason)
                .map((l) => (
                  <div
                    key={l.id}
                    onClick={() => handleToggleRegCheckbox(l.id)}
                    className="flex items-center justify-between p-3 hover:bg-white/5 cursor-pointer transition-colors animate-fadeIn"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-white hover:text-[#d4af37]">
                        {regObtainedMap[l.id] ? (
                          <CheckSquare className="w-5 h-5 text-yellow-400 fill-yellow-400/20" />
                        ) : (
                          <Square className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                      <div>
                        <h5 className="text-sm font-bold font-mono text-white">{l.name}</h5>
                        <p className="text-[11px] text-gray-400 font-mono flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gray-500" /> {l.address}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 pl-2">
                      <span className="inline-block px-1.5 py-0.5 rounded bg-black/40 border border-[#d4af37]/30 text-[10px] text-[#d4af37] font-mono">
                        {l.souvenirName}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={() => {
                onBulkUpdateLandmarks(regPrefId, regObtainedMap);
                const pref = prefectures.find((p) => p.id === regPrefId);
                if (pref) {
                  setBulkSaveFeedback(`「${pref.name}（シーズン${regSeason}）」の取得状況を保存しました！`);
                  setTimeout(() => {
                    setBulkSaveFeedback(null);
                  }, 4000);
                }
              }}
              className="w-full bg-[#d4af37] text-black font-extrabold hover:bg-yellow-400 border-2 border-white text-sm py-2.5 rounded-md shadow-[0_0_12px_rgba(255,215,0,0.3)] transition-all flex items-center justify-center gap-2 font-mono cursor-pointer"
            >
              <Sparkles className="w-4 h-4 animate-pulse" />
              この都府県の取得状況を保存する
            </button>

            <AnimatePresence>
              {bulkSaveFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="bg-green-950/60 border border-green-500/40 text-green-300 px-3 py-2 rounded text-xs font-mono text-center flex items-center justify-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5 text-green-400 shrink-0" />
                  {bulkSaveFeedback}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </DQBox>

      {/* 2. Main List of Prefectures */}
      {viewMode === "list" ? (
        <div className="overflow-hidden">
          <DQBox type="black" className="p-0 overflow-visible border-2 border-white/20">
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono border-collapse bg-black/60 min-w-[750px]">
                <thead>
                  <tr className="border-b-2 border-white/20 bg-[#162a4d]/75 text-xs text-gray-300">
                    <th
                      className="p-3 font-bold select-none cursor-pointer hover:text-[#d4af37] transition-colors"
                      onClick={() => handleSort("id")}
                    >
                      <div className="flex items-center gap-1">
                        都府県名
                        {sortBy === "id" ? (
                          sortOrder === "asc" ? <ChevronUp className="w-3.5 h-3.5 text-[#d4af37]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#d4af37]" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-gray-500 opacity-50" />
                        )}
                      </div>
                    </th>
                    <th className="p-3 font-bold">地方</th>
                    <th
                      className="p-3 font-bold select-none cursor-pointer hover:text-[#d4af37] transition-colors"
                      onClick={() => handleSort("rate")}
                    >
                      <div className="flex items-center gap-1">
                        シーズン1達成率
                        {sortBy === "rate" ? (
                          sortOrder === "asc" ? <ChevronUp className="w-3.5 h-3.5 text-[#d4af37]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#d4af37]" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-gray-500 opacity-50" />
                        )}
                      </div>
                    </th>
                    <th className="p-3 font-bold text-center">シーズン2達成率</th>
                    <th
                      className="p-3 font-bold select-none cursor-pointer hover:text-[#d4af37] transition-colors"
                      onClick={() => handleSort("remaining")}
                    >
                      <div className="flex items-center gap-1">
                        あと何か所
                        {sortBy === "remaining" ? (
                          sortOrder === "asc" ? <ChevronUp className="w-3.5 h-3.5 text-[#d4af37]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#d4af37]" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-gray-500 opacity-50" />
                        )}
                      </div>
                    </th>
                    <th className="p-3 font-bold text-center">コンプリート状態</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-xs">
                  {processedPrefectures.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-500 italic">
                        該当する都府県が見つかりませんでした。
                      </td>
                    </tr>
                  ) : (
                    processedPrefectures.map((p) => {
                      const s1Total = p.landmarks.filter((l) => l.season === 1).length;
                      const s1Obtained = p.landmarks.filter((l) => l.season === 1 && l.obtained).length;
                      const s2Total = p.landmarks.filter((l) => l.season === 2).length;
                      const s2Obtained = p.landmarks.filter((l) => l.season === 2 && l.obtained).length;

                      const s1Rate = s1Total > 0 ? (s1Obtained / s1Total) * 100 : 0;
                      const s2Rate = s2Total > 0 ? (s2Obtained / s2Total) * 100 : 0;

                      const isCompleted = p.landmarks.every((l) => l.obtained);
                      const totalObtained = p.landmarks.filter((l) => l.obtained).length;
                      const totalCount = p.landmarks.length;
                      const remainingSpots = totalCount - totalObtained;

                      return (
                        <tr
                          key={p.id}
                          onClick={() => {
                            sound.playClick();
                            setActivePrefId(p.id);
                          }}
                          className={`hover:bg-white/10 cursor-pointer transition-colors ${
                            isCompleted ? "bg-yellow-500/5 text-yellow-100" : ""
                          }`}
                        >
                          {/* Name Column */}
                          <td className="p-3 font-bold text-white">
                            <div className="flex items-center gap-2">
                              <span className="text-gray-400 text-[10px] bg-black/40 px-1 py-0.5 rounded border border-white/5">
                                {p.id.toString().padStart(2, "0")}
                              </span>
                              <span className="text-sm">{p.name}</span>
                              {isCompleted && (
                                <Crown className="w-4 h-4 fill-yellow-500 text-yellow-400 filter drop-shadow-[0_0_2px_rgba(234,179,8,0.5)] animate-pulse" />
                              )}
                            </div>
                          </td>

                          {/* Region Column */}
                          <td className="p-3 text-gray-300 font-bold">{p.region}</td>

                          {/* Season 1 Column */}
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-black/50 border border-white/10 h-2 rounded-full overflow-hidden shrink-0">
                                <div
                                  className="bg-yellow-500 h-full transition-all duration-300"
                                  style={{ width: `${s1Rate}%` }}
                                />
                              </div>
                              <span className="text-[11px] font-bold">
                                {s1Rate.toFixed(0)}% <span className="text-gray-400">({s1Obtained}/{s1Total})</span>
                              </span>
                            </div>
                          </td>

                          {/* Season 2 Column */}
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-black/50 border border-white/10 h-2 rounded-full overflow-hidden shrink-0">
                                <div
                                  className="bg-purple-500 h-full transition-all duration-300"
                                  style={{ width: `${s2Rate}%` }}
                                />
                              </div>
                              <span className="text-[11px] font-bold">
                                {s2Rate.toFixed(0)}% <span className="text-gray-400">({s2Obtained}/{s2Total})</span>
                              </span>
                            </div>
                          </td>

                          {/* Remaining Spots Column */}
                          <td className="p-3">
                            {remainingSpots === 0 ? (
                              <span className="text-green-400 font-bold">制覇！</span>
                            ) : (
                              <span className="text-[#e5c158] font-bold">
                                あと <span className="text-base text-white">{remainingSpots}</span> か所
                              </span>
                            )}
                          </td>

                          {/* Complete Status Column */}
                          <td className="p-3 text-center">
                            {isCompleted ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 text-[10px] font-bold font-mono shadow-[0_0_4px_rgba(234,179,8,0.2)]">
                                ★ 完全制覇 ★
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-black/40 text-gray-400 border border-white/10 text-[10px] font-mono">
                                遠征中 ({totalObtained}/{totalCount})
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </DQBox>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {processedPrefectures.map((p) => {
            const s1Total = p.landmarks.filter((l) => l.season === 1).length;
            const s1Obtained = p.landmarks.filter((l) => l.season === 1 && l.obtained).length;
            const s2Total = p.landmarks.filter((l) => l.season === 2).length;
            const s2Obtained = p.landmarks.filter((l) => l.season === 2 && l.obtained).length;

            const isCompleted = p.landmarks.every((l) => l.obtained);
            const totalObtained = p.landmarks.filter((l) => l.obtained).length;
            const completionRate = (totalObtained / p.landmarks.length) * 100;

            return (
              <motion.div
                key={p.id}
                layout
                whileHover={{ scale: 1.02 }}
                onClick={() => {
                  sound.playClick();
                  setActivePrefId(p.id);
                }}
                className="cursor-pointer"
              >
                <DQBox
                  type={isCompleted ? "blue" : "black"}
                  className={`p-4 h-full relative overflow-hidden border-2 transition-all ${
                    isCompleted ? "border-[#d4af37]" : "border-white/20 hover:border-white"
                  }`}
                >
                  {/* Crown badge for completion */}
                  {isCompleted && (
                    <div className="absolute top-2 right-2 text-yellow-400 filter drop-shadow-[0_0_4px_rgba(234,179,8,0.6)] animate-bounce">
                      <Crown className="w-6 h-6 fill-yellow-500" />
                    </div>
                  )}

                  <div className="space-y-3">
                    {/* Top: Prefecture Title and Rate */}
                    <div className="flex justify-between items-baseline">
                      <div>
                        <span className="text-xs text-gray-400 font-mono tracking-wider mr-1.5">{p.region}</span>
                        <h3 className="text-lg font-bold font-mono inline-block">
                          {p.name}
                        </h3>
                      </div>
                      <span className="text-sm font-bold font-mono text-[#d4af37]">
                        {completionRate.toFixed(0)}%
                      </span>
                    </div>

                    {/* Season Status Slots (Squares) */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {/* Season 1 (4 Slots) */}
                      <div>
                        <p className="text-[10px] text-gray-400 font-mono mb-1">シーズン1</p>
                        <div className="flex gap-1.5">
                          {p.landmarks
                            .filter((l) => l.season === 1)
                            .map((l) => (
                              <div
                                key={l.id}
                                className={`w-4 h-4 rounded-sm border ${
                                  l.obtained
                                    ? "bg-yellow-500 border-yellow-300"
                                    : "bg-black/40 border-white/20"
                                }`}
                                title={l.name}
                              />
                            ))}
                        </div>
                      </div>

                      {/* Season 2 (2 Slots) */}
                      <div>
                        <p className="text-[10px] text-gray-400 font-mono mb-1">シーズン2</p>
                        <div className="flex gap-1.5">
                          {p.landmarks
                            .filter((l) => l.season === 2)
                            .map((l) => (
                              <div
                                key={l.id}
                                className={`w-4 h-4 rounded-sm border ${
                                  l.obtained
                                    ? "bg-purple-500 border-purple-300"
                                    : "bg-black/40 border-white/20"
                                }`}
                                title={l.name}
                              />
                            ))}
                        </div>
                      </div>
                    </div>

                    {/* Local Monster & Memo Preview */}
                    <div className="pt-2 border-t border-white/10 space-y-1.5 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400 font-mono">ご当地モンスター:</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playClick();
                            onToggleLocalMonster(p.id);
                          }}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                            p.localMonster.obtained
                              ? "bg-green-600/30 text-green-300 border border-green-500/50"
                              : "bg-black/40 text-gray-500 border border-white/10 hover:border-white/30"
                          }`}
                        >
                          {p.localMonster.name} {p.localMonster.obtained ? "★ 討伐済" : "未遭遇"}
                        </button>
                      </div>

                      {p.memo && (
                        <p className="text-[11px] text-gray-300 font-mono italic truncate mt-1">
                          メモ: {p.memo}
                        </p>
                      )}
                    </div>
                  </div>
                </DQBox>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* 3. Prefecture Detail Modal */}
      <AnimatePresence>
        {activePrefId && activePref && (
          <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto my-8"
            >
              <DQBox
                type="blue"
                title={`${activePref.name}の遠征詳細`}
                className="overflow-visible"
              >
                {/* Header Actions */}
                <div className="absolute top-2 right-2 flex items-center gap-2">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setActivePrefId(null);
                    }}
                    className="p-1 rounded bg-black/60 border border-white/20 hover:border-white text-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-6 pt-4">
                  {/* Title Bar */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 pb-4 border-b border-white/20">
                    <div>
                      <h2 className="text-2xl font-bold font-mono text-white flex items-center gap-2">
                        {activePref.name}
                        {activePref.landmarks.every((l) => l.obtained) && (
                          <Crown className="w-6 h-6 fill-yellow-500 text-yellow-400 animate-bounce" />
                        )}
                      </h2>
                      <p className="text-xs text-gray-300 font-mono">
                        地方: {activePref.region} | 達成率:{" "}
                        {((activePref.landmarks.filter((l) => l.obtained).length / activePref.landmarks.length) * 100).toFixed(0)}%
                      </p>
                    </div>

                    {/* Local Monster quick toggle */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 font-mono">ご当地魔物:</span>
                      <button
                        onClick={() => {
                          sound.playClick();
                          onToggleLocalMonster(activePref.id);
                        }}
                        className={`px-3 py-1 rounded text-xs font-bold font-mono flex items-center gap-1 cursor-pointer ${
                          activePref.localMonster.obtained
                            ? "bg-green-600 text-white"
                            : "bg-gray-800 text-gray-400 border border-white/20"
                        }`}
                      >
                        {activePref.localMonster.name}{" "}
                        {activePref.localMonster.obtained ? "✓ 討伐済" : "未遭遇"}
                      </button>
                    </div>
                  </div>

                  {/* Landmark List */}
                  <div>
                    <h4 className="text-sm font-bold font-mono text-[#d4af37] mb-3">
                      ■ 眠るおみやげ（ランドマーク一覧）
                    </h4>
                    <div className="space-y-4">
                      {activePref.landmarks.map((l) => (
                        <div
                          key={l.id}
                          className={`p-4 rounded-xl border transition-all duration-200 ${
                            l.obtained
                              ? "bg-white/10 border-white/30 shadow-inner"
                              : "bg-black/40 border-dashed border-white/20 opacity-80 hover:opacity-100"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            {/* Checkbox */}
                            <button
                              onClick={() => {
                                onToggleLandmark(activePref.id, l.id, { obtained: !l.obtained });
                              }}
                              className="mt-0.5 text-white hover:text-[#d4af37] cursor-pointer"
                            >
                              {l.obtained ? (
                                <CheckSquare className="w-5 h-5 text-yellow-400 fill-yellow-400/20" />
                              ) : (
                                <Square className="w-5 h-5 text-gray-400" />
                              )}
                            </button>

                            {/* Details */}
                            <div className="flex-1 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h5 className={`text-base font-bold font-mono ${l.obtained ? "text-white" : "text-gray-400"}`}>
                                  {l.name}
                                </h5>
                                <div className="flex gap-2">
                                  <DQBadge color={l.season === 1 ? "bg-yellow-600" : "bg-purple-600"}>
                                    S{l.season}おみやげ
                                  </DQBadge>
                                </div>
                              </div>

                              <p className="text-xs text-[#d4af37] font-bold font-mono">
                                獲得おみやげ: {l.souvenirName}
                              </p>

                              <p className="text-xs text-gray-400 font-mono flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" /> {l.address}
                              </p>

                              {/* Google Maps Link */}
                              <a
                                href={l.googleMapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-xs text-blue-400 hover:underline gap-1 font-mono pt-1"
                              >
                                Googleマップで開く ↗
                              </a>

                              {/* Obtained Extra info */}
                              {l.obtained && (
                                <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                                  <div>
                                    <p className="text-gray-400 flex items-center gap-1 mb-1">
                                      <Calendar className="w-3.5 h-3.5" /> 取得日:
                                    </p>
                                    <p className="text-white bg-black/40 px-2 py-1 rounded">
                                      {l.obtainedDate || "記録なし"}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-gray-400 flex items-center gap-1 mb-1">
                                      <FileText className="w-3.5 h-3.5" /> メモ:
                                    </p>
                                    <p className="text-white bg-black/40 px-2 py-1 rounded italic truncate">
                                      {l.memo || "メモなし"}
                                    </p>
                                  </div>
                                  {l.photoUrl && (
                                    <div className="col-span-1 md:col-span-2">
                                      <p className="text-gray-400 flex items-center gap-1 mb-1">
                                        <Camera className="w-3.5 h-3.5" /> 写真:
                                      </p>
                                      <div className="relative w-full max-h-40 overflow-hidden rounded border border-white/20">
                                        <img
                                          src={l.photoUrl}
                                          alt={l.name}
                                          referrerPolicy="no-referrer"
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Customize button */}
                              <div className="text-right mt-1">
                                <button
                                  onClick={() => handleOpenLandmarkDetails(l)}
                                  className="text-xs text-[#d4af37] hover:underline font-bold font-mono cursor-pointer"
                                >
                                  {l.obtained ? "詳細を編集する" : "詳細を入力して獲得"}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Prefecture Memo Box */}
                  <div className="pt-4 border-t border-white/20">
                    <h4 className="text-sm font-bold font-mono text-[#d4af37] mb-2 flex items-center gap-1">
                      <FileText className="w-4 h-4" /> この県の遠征メモ
                    </h4>
                    <textarea
                      value={activePref.memo}
                      onChange={(e) => onUpdatePrefectureMemo(activePref.id, e.target.value)}
                      placeholder="遠征時の注意点、おすすめルート、グルメ情報などを記録できます..."
                      rows={3}
                      className="w-full bg-black text-white border border-white/20 rounded p-3 text-sm font-mono focus:outline-none focus:border-[#d4af37] resize-none"
                    />
                  </div>

                  {/* Footer Action */}
                  <div className="pt-2">
                    <DQButton
                      variant="dq"
                      className="w-full text-sm"
                      onClick={() => {
                        sound.playClick();
                        setActivePrefId(null);
                      }}
                    >
                      とじる
                    </DQButton>
                  </div>
                </div>
              </DQBox>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Landmark Detail Editor Modal */}
      <AnimatePresence>
        {editingLandmarkId && activePrefId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md"
            >
              <DQBox type="black" title="ランドマーク詳細の記録">
                <div className="space-y-4 pt-2">
                  <p className="text-xs text-gray-400 font-mono">
                    チェックポイントの詳細情報、取得日や証拠写真を台帳に記録します。
                  </p>

                  {/* Date Input */}
                  <div>
                    <label className="block text-xs text-[#d4af37] font-bold font-mono mb-1">
                      取得日:
                    </label>
                    <input
                      type="date"
                      value={landmarkObtainedDate}
                      onChange={(e) => setLandmarkObtainedDate(e.target.value)}
                      className="w-full bg-black text-white border border-white/30 rounded px-2 py-1.5 text-sm font-mono focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>

                  {/* Memo Input */}
                  <div>
                    <label className="block text-xs text-[#d4af37] font-bold font-mono mb-1">
                      遠征メモ:
                    </label>
                    <input
                      type="text"
                      value={landmarkMemo}
                      onChange={(e) => setLandmarkMemo(e.target.value)}
                      placeholder="例: 早朝に到着。景色が綺麗だった！"
                      className="w-full bg-black text-white border border-white/30 rounded px-2 py-1.5 text-sm font-mono focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>

                  {/* Photo Input (Base64/File or URL) */}
                  <div>
                    <label className="block text-xs text-[#d4af37] font-bold font-mono mb-1">
                      証拠写真:
                    </label>
                    <div className="space-y-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="w-full text-xs text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-gray-800 file:text-white hover:file:bg-gray-700 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={landmarkPhoto}
                        onChange={(e) => setLandmarkPhoto(e.target.value)}
                        placeholder="または写真URLを直接入力..."
                        className="w-full bg-black text-white border border-white/30 rounded px-2 py-1.5 text-sm font-mono focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>
                  </div>

                  {/* Photo Preview */}
                  {landmarkPhoto && (
                    <div className="relative h-32 w-full rounded overflow-hidden border border-white/20 bg-black/40">
                      <img
                        src={landmarkPhoto}
                        alt="Preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => setLandmarkPhoto("")}
                        className="absolute top-1 right-1 bg-red-600 p-1 rounded-full text-white hover:bg-red-500 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Buttons */}
                  <div className="flex gap-3 pt-2">
                    <DQButton
                      variant="dq"
                      className="flex-1 text-sm bg-green-800 hover:bg-green-700 border-green-400"
                      onClick={() => {
                        const targetL = activePref.landmarks.find((l) => l.id === editingLandmarkId);
                        if (targetL) handleSaveLandmarkDetails(targetL);
                      }}
                    >
                      保存して記録する
                    </DQButton>
                    <DQButton
                      variant="secondary"
                      className="flex-1 text-sm"
                      onClick={() => setEditingLandmarkId(null)}
                    >
                      キャンセル
                    </DQButton>
                  </div>
                </div>
              </DQBox>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
