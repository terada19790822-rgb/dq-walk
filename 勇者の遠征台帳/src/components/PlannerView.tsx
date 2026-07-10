/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Prefecture, ExpeditionPlan, Landmark, ExpeditionStep } from "../types";
import { DQBox, DQButton, DQBadge } from "./DQBox";
import { sound } from "../utils/audio";
import { Compass, Sparkles, MapPin, DollarSign, Activity, Eye, Play, ArrowRight, RotateCw, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PlannerViewProps {
  prefectures: Prefecture[];
  onAddHistoryFromPlan: (plan: ExpeditionPlan) => void;
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  prefectures,
  onAddHistoryFromPlan,
}) => {
  const [departurePrefId, setDeparturePrefId] = useState<number>(13); // Default: 東京都 (id 13)
  const [currentPlan, setCurrentPlan] = useState<ExpeditionPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const departurePrefName = prefectures.find((p) => p.id === departurePrefId)?.name || "東京都";

  // Calculate Haversine or simple flat-earth distance between coordinates
  const calculateDistanceKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371; // Earth radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    // Multiply by 1.3 to simulate real-world driving route winding
    return R * c * 1.3;
  };

  const generatePlan = () => {
    setIsLoading(true);
    sound.playClick();

    // Simulate retro search algorithm (typing, scanning, etc.)
    setTimeout(() => {
      const departurePref = prefectures.find((p) => p.id === departurePrefId);
      if (!departurePref) return;

      // 1. Gather all unobtained landmarks
      const allUnobtained: { pref: Prefecture; landmark: Landmark }[] = [];
      prefectures.forEach((p) => {
        p.landmarks.forEach((l) => {
          if (!l.obtained) {
            allUnobtained.push({ pref: p, landmark: l });
          }
        });
      });

      if (allUnobtained.length === 0) {
        // No unobtained landmarks!
        setIsLoading(false);
        setCurrentPlan(null);
        return;
      }

      // 2. Nearest Neighbor algorithm from departure
      let currentLat = departurePref.capitalLat;
      let currentLng = departurePref.capitalLng;
      const routeSteps: ExpeditionStep[] = [];
      const visitedLandmarkIds = new Set<string>();

      // Chain up to 4 nearby unobtained landmarks
      const maxSteps = Math.min(4, allUnobtained.length);
      let cumulativeDistance = 0;

      for (let i = 0; i < maxSteps; i++) {
        // Find closest unobtained landmark that wasn't already added
        let closestIndex = -1;
        let minDistance = Infinity;

        allUnobtained.forEach((item, idx) => {
          if (visitedLandmarkIds.has(item.landmark.id)) return;

          const dist = calculateDistanceKm(
            currentLat,
            currentLng,
            item.landmark.lat,
            item.landmark.lng
          );

          if (dist < minDistance) {
            minDistance = dist;
            closestIndex = idx;
          }
        });

        if (closestIndex !== -1) {
          const nextTarget = allUnobtained[closestIndex];
          visitedLandmarkIds.add(nextTarget.landmark.id);
          routeSteps.push({
            prefectureName: nextTarget.pref.name,
            landmarkName: nextTarget.landmark.name,
            address: nextTarget.landmark.address,
          });

          cumulativeDistance += minDistance;
          // Move current position to the landmark
          currentLat = nextTarget.landmark.lat;
          currentLng = nextTarget.landmark.lng;
        }
      }

      // Add final step returning to departure prefecture
      const returnDistance = calculateDistanceKm(
        currentLat,
        currentLng,
        departurePref.capitalLat,
        departurePref.capitalLng
      );
      cumulativeDistance += returnDistance;

      // Estimate highway fees and gasoline
      // Flat-rate estimation: ¥24 per km for highway + ¥150 base toll (typical Japan highway cost estimation)
      const isShortTrip = cumulativeDistance < 50;
      const highwayFee = isShortTrip ? 0 : Math.round(cumulativeDistance * 20 + 200);
      const durationHours = Math.round((cumulativeDistance / 55) * 10) / 10; // Averaging 55 km/h driving

      setCurrentPlan({
        id: `plan_${Date.now()}`,
        departure: departurePref.name,
        steps: routeSteps,
        totalDistance: Math.round(cumulativeDistance),
        highwayFee: highwayFee,
        durationHours: durationHours,
        expectedObtainedCount: routeSteps.length,
      });

      setIsLoading(false);
      sound.playLandmarkObtained();
    }, 1200);
  };

  // Generate plan automatically on mount or when departure changes
  useEffect(() => {
    generatePlan();
  }, [departurePrefId]);

  const handleRegisterPlanToHistory = () => {
    if (!currentPlan) return;
    onAddHistoryFromPlan(currentPlan);
    setSuccessMessage("この計画を「遠征履歴」に登録しました！お疲れ様でした！");
    sound.playPrefectureConquered();
    setTimeout(() => {
      setSuccessMessage("");
    }, 4000);
  };

  return (
    <div className="space-y-6">
      {/* 1. Configuration Box */}
      <DQBox type="black" title="おすすめ遠征計画作成">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-2">
          <div className="space-y-2">
            <h3 className="text-lg font-bold font-mono text-white flex items-center gap-1.5">
              <Compass className="w-5 h-5 text-[#d4af37]" />
              出発地（遠征の起点）を選択
            </h3>
            <p className="text-xs text-gray-400 font-mono">
              あなたの現在地や拠点の都道府県を選択してください。未取得の近隣おみやげから最も効率的な遠征ルートを算出します。
            </p>
          </div>

          <div className="w-full md:w-64">
            <select
              value={departurePrefId}
              onChange={(e) => setDeparturePrefId(Number(e.target.value))}
              className="w-full bg-black text-white border border-white/30 rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#d4af37] cursor-pointer"
            >
              {prefectures.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </DQBox>

      {/* 2. Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <RotateCw className="w-12 h-12 text-[#d4af37] animate-spin" />
          <p className="text-sm font-mono text-gray-400 animate-pulse">
            勇者よ、しばし待て。最善の遠征ルート（おみやげ・時間・費用）を電算中である...
          </p>
        </div>
      )}

      {/* 3. Empty State (All Obtained) */}
      {!isLoading && !currentPlan && (
        <DQBox type="blue" className="p-8 text-center">
          <Sparkles className="w-12 h-12 text-[#d4af37] mx-auto mb-4" />
          <h3 className="text-xl font-bold font-mono text-white mb-2">
            全国のおみやげをコンプリートしました！
          </h3>
          <p className="text-sm text-gray-300 font-mono">
            未取得のランドマークが存在しないため、おすすめ遠征ルートを作成する必要がありません。あなたは真の勇者です！
          </p>
        </DQBox>
      )}

      {/* 4. Generated Plan Display */}
      {!isLoading && currentPlan && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Plan Summary details */}
          <div className="lg:col-span-1 space-y-4">
            <DQBox type="blue" title="遠征計画の概要" className="h-full">
              <div className="space-y-4 pt-2">
                <div className="bg-black/40 p-4 border border-white/10 rounded">
                  <p className="text-xs text-gray-400 font-mono">想定走行距離</p>
                  <p className="text-3xl font-extrabold font-mono text-white">
                    {currentPlan.totalDistance} <span className="text-sm font-normal text-gray-400">km</span>
                  </p>
                </div>

                <div className="bg-black/40 p-4 border border-white/10 rounded">
                  <p className="text-xs text-gray-400 font-mono">想定高速道路代</p>
                  <p className="text-2xl font-extrabold font-mono text-yellow-400">
                    ¥{currentPlan.highwayFee.toLocaleString()}
                  </p>
                </div>

                <div className="bg-black/40 p-4 border border-white/10 rounded">
                  <p className="text-xs text-gray-400 font-mono">想定ガソリン代（目安）</p>
                  <p className="text-xl font-extrabold font-mono text-green-400">
                    ¥{Math.round(currentPlan.totalDistance * 14).toLocaleString()}
                  </p>
                  <p className="text-[10px] text-gray-400 font-mono mt-0.5">※1Lあたり¥150、燃費11km/Lで換算</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="bg-black/40 p-3 border border-white/10 rounded">
                    <p className="text-gray-400 mb-1">想定所要時間</p>
                    <p className="text-base font-bold text-white">
                      約 {currentPlan.durationHours} 時間
                    </p>
                  </div>
                  <div className="bg-black/40 p-3 border border-white/10 rounded">
                    <p className="text-gray-400 mb-1">獲得おみやげ数</p>
                    <p className="text-base font-bold text-[#d4af37]">
                      {currentPlan.expectedObtainedCount} 個
                    </p>
                  </div>
                </div>

                {successMessage ? (
                  <div className="bg-green-950/50 border border-green-500/50 rounded p-3 text-xs font-mono text-green-300 flex items-center gap-2 animate-pulse">
                    <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                    <span>{successMessage}</span>
                  </div>
                ) : (
                  <DQButton
                    variant="dq"
                    className="w-full text-sm py-3 bg-gradient-to-r from-blue-900 to-indigo-900 border-[#d4af37]"
                    onClick={handleRegisterPlanToHistory}
                  >
                    この遠征計画を完了（履歴に登録）
                  </DQButton>
                )}
              </div>
            </DQBox>
          </div>

          {/* Path Flow / Timeline */}
          <div className="lg:col-span-2">
            <DQBox type="black" title="遠征巡回ルート一覧">
              <div className="space-y-6 py-4">
                {/* Visual line */}
                <div className="relative">
                  {/* Vertical connector line */}
                  <div className="absolute left-[27px] top-4 bottom-4 w-1 bg-gradient-to-b from-[#d4af37] via-white to-[#d4af37] border-l border-white/10" />

                  {/* 1. Start Step */}
                  <div className="relative flex gap-6 items-start">
                    <div className="z-10 w-14 h-14 rounded-full bg-blue-950 border-4 border-[#d4af37] flex items-center justify-center font-bold text-xs font-mono shrink-0 shadow-md">
                      出発
                    </div>
                    <div className="bg-black/30 p-3 rounded border border-white/10 flex-1">
                      <p className="text-xs text-[#d4af37] font-bold font-mono">遠征の拠点</p>
                      <h4 className="text-base font-bold font-mono text-white mt-1">
                        {departurePrefName}
                      </h4>
                      <p className="text-xs text-gray-400 font-mono mt-0.5">
                        ここから冒険が始まります。車の点検、ガソリン満タンを確認して出発せよ！
                      </p>
                    </div>
                  </div>

                  {/* 2. Intermediate Steps */}
                  <div className="space-y-6 my-6">
                    {currentPlan.steps.map((step, idx) => (
                      <div key={idx} className="relative flex gap-6 items-start">
                        {/* Dot indicator */}
                        <div className="z-10 w-14 h-14 rounded-full bg-black border-4 border-white flex flex-col items-center justify-center font-bold font-mono shrink-0 shadow-md text-xs">
                          <span className="text-[10px] text-gray-400">第 {idx + 1} 宿</span>
                          <span className="text-[#d4af37] font-extrabold">獲得</span>
                        </div>
                        <div className="bg-black/50 p-4 rounded border border-yellow-500/30 flex-1 hover:border-yellow-500/50 transition-all">
                          <div className="flex justify-between items-baseline mb-1">
                            <h5 className="text-base font-bold font-mono text-white">
                              {step.landmarkName}
                            </h5>
                            <span className="text-xs text-[#d4af37] font-bold bg-yellow-950/50 border border-yellow-800/40 px-1.5 py-0.5 rounded">
                              {step.prefectureName}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400 font-mono flex items-center gap-1 mt-1">
                            <MapPin className="w-3.5 h-3.5 shrink-0" /> {step.address}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 3. End Return Step */}
                  <div className="relative flex gap-6 items-start">
                    <div className="z-10 w-14 h-14 rounded-full bg-green-950 border-4 border-green-400 flex items-center justify-center font-bold text-xs font-mono shrink-0 shadow-md">
                      帰還
                    </div>
                    <div className="bg-black/30 p-3 rounded border border-white/10 flex-1">
                      <p className="text-xs text-green-400 font-bold font-mono">旅路の果て</p>
                      <h4 className="text-base font-bold font-mono text-white mt-1">
                        {departurePrefName} へ帰還
                      </h4>
                      <p className="text-xs text-gray-400 font-mono mt-0.5">
                        おみやげをたくさん抱えて、無事に我が家（拠点）へと帰り着きました。お疲れ様でした！
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </DQBox>
          </div>
        </div>
      )}
    </div>
  );
};
