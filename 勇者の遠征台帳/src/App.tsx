/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { calculateHeroLevel } from "./utils/level";
import { Prefecture, Landmark, ExpeditionHistory, ExpeditionPlan, Hero } from "./types";
import { generateAllPrefectures } from "./data/prefectures";
import { HomeView } from "./components/HomeView";
import { PrefecturesView } from "./components/PrefecturesView";
import { PlannerView } from "./components/PlannerView";
import { HistoryView } from "./components/HistoryView";
import { StatsView } from "./components/StatsView";
import { DQBox, DQButton } from "./components/DQBox";
import { LevelUpModal } from "./components/LevelUpModal";
import { sound } from "./utils/audio";
import { Shield, Home, Map, Compass, History, BarChart3, Volume2, VolumeX, Sparkles, Star } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const LOCAL_STORAGE_PREF_KEY = "dq_walk_prefectures_v1";
const LOCAL_STORAGE_HIST_KEY = "dq_walk_history_v1";
const LOCAL_STORAGE_HERO_KEY = "dq_walk_hero_v1";

const INITIAL_HISTORIES: ExpeditionHistory[] = [
  {
    id: "hist_1",
    date: "2026-05-10",
    distance: 180,
    highwayFee: 3200,
    gasolineFee: 2100,
    obtainedLandmarks: ["金閣寺", "京都タワー"],
    completedPrefectures: [],
    visitedPrefectures: ["京都府"],
    photos: ["https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&q=80&w=600"],
    meal: "京都名物 にしんそば",
    onsen: "鞍馬温泉",
    memo: "天気が良く絶好の遠征日和だった。京都タワー周辺は混雑していたが、無事におみやげを確保できた。",
    season1Obtained: 2,
    season2Obtained: 0,
    // compatibility
    obtainedCount: 2,
    photoUrl: "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&q=80&w=600",
    温泉: "鞍馬温泉"
  },
  {
    id: "hist_2",
    date: "2026-06-21",
    distance: 350,
    highwayFee: 6500,
    gasolineFee: 4200,
    obtainedLandmarks: ["通天閣", "道頓堀", "大阪城"],
    completedPrefectures: ["大阪府"],
    visitedPrefectures: ["大阪府"],
    photos: ["https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&q=80&w=600"],
    meal: "本場大阪のたこ焼き・串カツ",
    onsen: "スパワールド 世界の大温泉",
    memo: "大阪への大遠征！道頓堀を観光しながら通天閣などの名所を巡回。高速道路も順調だった。",
    season1Obtained: 3,
    season2Obtained: 0,
    // compatibility
    obtainedCount: 3,
    photoUrl: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&q=80&w=600",
    温泉: "スパワールド 世界の大温泉"
  }
];

export default function App() {
  const [prefectures, setPrefectures] = useState<Prefecture[]>([]);
  const [history, setHistory] = useState<ExpeditionHistory[]>([]);
  const [heroName, setHeroName] = useState("ルビス");
  const [vocation, setVocation] = useState("伝説の勇者");
  const [activeView, setActiveView] = useState<"home" | "prefectures" | "planner" | "history" | "stats">("home");
  const [isMuted, setIsMuted] = useState(false);

  // Level & Conquest Events Modals
  const [modalEvent, setModalEvent] = useState<{
    level: number;
    type: "levelUp" | "conquest";
    prefectureName?: string;
  } | null>(null);

  // Initialize data from LocalStorage or default generators
  useEffect(() => {
    // List of obtained landmarks requested by the user
    const defaultObtained = [
      "さっぽろテレビ塔", "鬼ケ城", "夫婦岩", "甲賀の里忍者村", "マキノ高原のメタセコイア並木",
      "彦根城", "びわ湖バレイ", "天橋立", "かやぶきの里北集落", "平等院鳳凰堂", "通天閣",
      "万博記念公園", "有馬温泉", "神戸ポートタワー", "ドラゴンクエスト記念碑", "姫路城",
      "平城宮跡", "東大寺慮舎那仏像", "谷瀬のつり橋", "長谷寺", "高野山根本大塔", "和歌山城",
      "アドベンチャーワールド", "那智の滝", "恐竜の化石", "氣比神宮", "一乗谷朝倉氏遺跡",
      "東尋坊", "名古屋城", "熱田神宮", "豊田スタジアム", "犬山城", "阿波踊りホール",
      "祖谷のかずら橋", "なると大橋", "丸亀城", "琴電琴平駅", "栗林公園", "三朝温泉",
      "鳥取砂丘", "青山剛昌ふるさと館", "水木しげるロード", "岡山城", "倉敷美観地区",
      "鷲羽山第二展望台"
    ];

    // 1. Prefectures
    const storedPref = localStorage.getItem(LOCAL_STORAGE_PREF_KEY);
    if (storedPref) {
      try {
        const parsed: any[] = JSON.parse(storedPref);
        const normalized: Prefecture[] = parsed.map((p: any) => {
          // Force set default obtained landmarks to true
          p.landmarks.forEach((l: any) => {
            if (defaultObtained.includes(l.name)) {
              l.obtained = true;
              if (!l.obtainedDate) {
                l.obtainedDate = "2026-06-01";
              }
              if (!l.memo) {
                l.memo = "初期制覇済み";
              }
            }
          });

          const season1Landmarks = p.landmarks.filter((l: any) => l.season === 1);
          const season2Landmarks = p.landmarks.filter((l: any) => l.season === 2);
          const completedSeason1 = season1Landmarks.every((l: any) => l.obtained);
          const completedSeason2 = season2Landmarks.every((l: any) => l.obtained);
          const difficulty = p.difficulty || (p.id % 3 === 0 ? "HARD" : p.id % 3 === 1 ? "EASY" : "NORMAL");

          return {
            ...p,
            season1Landmarks,
            season2Landmarks,
            completedSeason1,
            completedSeason2,
            difficulty,
            memo: p.memo || "",
          };
        });
        setPrefectures(normalized);
        localStorage.setItem(LOCAL_STORAGE_PREF_KEY, JSON.stringify(normalized));
      } catch (e) {
        const initial = generateAllPrefectures();
        // Force set default obtained landmarks to true
        initial.forEach((p) => {
          p.landmarks.forEach((l) => {
            if (defaultObtained.includes(l.name)) {
              l.obtained = true;
              l.obtainedDate = "2026-06-01";
              l.memo = "初期制覇済み";
            }
          });
          p.season1Landmarks = p.landmarks.filter((l) => l.season === 1);
          p.season2Landmarks = p.landmarks.filter((l) => l.season === 2);
          p.completedSeason1 = p.season1Landmarks.every((l) => l.obtained);
          p.completedSeason2 = p.season2Landmarks.every((l) => l.obtained);
        });
        setPrefectures(initial);
        localStorage.setItem(LOCAL_STORAGE_PREF_KEY, JSON.stringify(initial));
      }
    } else {
      const initial = generateAllPrefectures();
      
      initial.forEach((p) => {
        p.landmarks.forEach((l) => {
          if (defaultObtained.includes(l.name)) {
            l.obtained = true;
            l.obtainedDate = "2026-06-01";
            l.memo = "初期制覇済み";
          }
        });
        p.season1Landmarks = p.landmarks.filter((l) => l.season === 1);
        p.season2Landmarks = p.landmarks.filter((l) => l.season === 2);
        p.completedSeason1 = p.season1Landmarks.every((l) => l.obtained);
        p.completedSeason2 = p.season2Landmarks.every((l) => l.obtained);
      });

      setPrefectures(initial);
      localStorage.setItem(LOCAL_STORAGE_PREF_KEY, JSON.stringify(initial));
    }

    // 2. History
    const storedHist = localStorage.getItem(LOCAL_STORAGE_HIST_KEY);
    if (storedHist) {
      try {
        const parsed: any[] = JSON.parse(storedHist);
        const normalized: ExpeditionHistory[] = parsed.map((h: any) => {
          return {
            id: h.id || `hist_${Date.now()}_${Math.random()}`,
            date: h.date || new Date().toISOString().split("T")[0],
            distance: typeof h.distance === "number" ? h.distance : 0,
            highwayFee: typeof h.highwayFee === "number" ? h.highwayFee : 0,
            gasolineFee: typeof h.gasolineFee === "number" ? h.gasolineFee : 0,
            obtainedLandmarks: h.obtainedLandmarks || (h.obtainedCount ? Array(h.obtainedCount).fill("おみやげ") : []),
            completedPrefectures: h.completedPrefectures || [],
            visitedPrefectures: h.visitedPrefectures || [],
            photos: h.photos || (h.photoUrl ? [h.photoUrl] : []),
            meal: h.meal || "",
            onsen: h.onsen || h.温泉 || "",
            memo: h.memo || "",
            season1Obtained: typeof h.season1Obtained === "number" ? h.season1Obtained : (h.obtainedCount || 0),
            season2Obtained: typeof h.season2Obtained === "number" ? h.season2Obtained : 0,
            // legacy fields
            obtainedCount: typeof h.obtainedCount === "number" ? h.obtainedCount : (h.obtainedLandmarks ? h.obtainedLandmarks.length : 0),
            photoUrl: h.photoUrl || (h.photos && h.photos.length > 0 ? h.photos[0] : ""),
            温泉: h.温泉 || h.onsen || ""
          };
        });
        setHistory(normalized);
        localStorage.setItem(LOCAL_STORAGE_HIST_KEY, JSON.stringify(normalized));
      } catch (e) {
        setHistory(INITIAL_HISTORIES);
        localStorage.setItem(LOCAL_STORAGE_HIST_KEY, JSON.stringify(INITIAL_HISTORIES));
      }
    } else {
      setHistory(INITIAL_HISTORIES);
      localStorage.setItem(LOCAL_STORAGE_HIST_KEY, JSON.stringify(INITIAL_HISTORIES));
    }

    // 3. Hero Profile
    const storedHero = localStorage.getItem(LOCAL_STORAGE_HERO_KEY);
    if (storedHero) {
      try {
        const hero = JSON.parse(storedHero);
        setHeroName(hero.name || "ルビス");
        setVocation(hero.vocation || "伝説の勇者");
      } catch (e) {
        // use default
      }
    }
  }, []);

  // Save changes to LocalStorage helper
  const savePrefecturesToStorage = (updated: Prefecture[]) => {
    setPrefectures(updated);
    localStorage.setItem(LOCAL_STORAGE_PREF_KEY, JSON.stringify(updated));
  };

  const saveHistoryToStorage = (updated: ExpeditionHistory[]) => {
    setHistory(updated);
    localStorage.setItem(LOCAL_STORAGE_HIST_KEY, JSON.stringify(updated));
  };

  const saveHeroToStorage = (name: string, voc: string) => {
    setHeroName(name);
    setVocation(voc);
    localStorage.setItem(LOCAL_STORAGE_HERO_KEY, JSON.stringify({ name, vocation: voc }));
  };

  // Helper to calculate total obtained souvenirs
  const getObtainedCount = (prefList: Prefecture[]) => {
    return prefList.reduce((acc, p) => acc + p.landmarks.filter((l) => l.obtained).length, 0);
  };

  // Toggle Landmark (Obtain / Lose)
  const handleToggleLandmark = (prefId: number, landmarkId: string, updates: Partial<Landmark> = {}) => {
    const currentObtainedTotal = getObtainedCount(prefectures);

    const updated = prefectures.map((p) => {
      if (p.id === prefId) {
        const updatedLandmarks = p.landmarks.map((l) => {
          if (l.id === landmarkId) {
            const isNowObtained = updates.obtained !== undefined ? updates.obtained : !l.obtained;
            
            // Play landmark sound if newly obtained
            if (isNowObtained && !l.obtained && !isMuted) {
              sound.playLandmarkObtained();
            }

            return {
              ...l,
              obtained: isNowObtained,
              obtainedDate: isNowObtained ? (updates.obtainedDate || new Date().toISOString().split("T")[0]) : undefined,
              memo: isNowObtained ? (updates.memo || l.memo) : undefined,
              photoUrl: isNowObtained ? (updates.photoUrl || l.photoUrl) : undefined,
            };
          }
          return l;
        });

        const season1Landmarks = updatedLandmarks.filter((l) => l.season === 1);
        const season2Landmarks = updatedLandmarks.filter((l) => l.season === 2);
        const completedSeason1 = season1Landmarks.every((l) => l.obtained);
        const completedSeason2 = season2Landmarks.every((l) => l.obtained);

        return {
          ...p,
          landmarks: updatedLandmarks,
          season1Landmarks,
          season2Landmarks,
          completedSeason1,
          completedSeason2,
        };
      }
      return p;
    });

    const currentCompleted = prefectures.filter((p) => p.landmarks.every((l) => l.obtained)).length;
    const newCompleted = updated.filter((p) => p.landmarks.every((l) => l.obtained)).length;

    // Check Level Up trigger based on completed prefectures
    const oldLevel = calculateHeroLevel(currentCompleted);
    const newLevel = calculateHeroLevel(newCompleted);

    const targetPref = updated.find((p) => p.id === prefId);
    const wasConquered = targetPref ? targetPref.landmarks.every((l) => l.obtained) : false;
    const previouslyConquered = prefectures.find((p) => p.id === prefId)?.landmarks.every((l) => l.obtained) || false;

    // Save state
    savePrefecturesToStorage(updated);

    // Trigger Fanfare Events
    if (newLevel > oldLevel) {
      setTimeout(() => {
        if (!isMuted) sound.playLevelUp();
        setModalEvent({ level: newLevel, type: "levelUp" });
      }, 500);
    } else if (wasConquered && !previouslyConquered) {
      setTimeout(() => {
        if (!isMuted) sound.playPrefectureConquered();
        setModalEvent({ level: newLevel, type: "conquest", prefectureName: targetPref?.name });
      }, 500);
    }
  };

  // Bulk update landmarks obtained statuses for a prefecture
  const handleBulkUpdateLandmarks = (prefId: number, landmarkObtainedMap: Record<string, boolean>) => {
    const currentObtainedTotal = getObtainedCount(prefectures);

    const updated = prefectures.map((p) => {
      if (p.id === prefId) {
        const updatedLandmarks = p.landmarks.map((l) => {
          if (landmarkObtainedMap[l.id] !== undefined) {
            const isNowObtained = landmarkObtainedMap[l.id];
            return {
              ...l,
              obtained: isNowObtained,
              obtainedDate: isNowObtained ? (l.obtainedDate || new Date().toISOString().split("T")[0]) : undefined,
              memo: isNowObtained ? (l.memo || "一括登録にて取得済み") : undefined,
            };
          }
          return l;
        });

        const season1Landmarks = updatedLandmarks.filter((l) => l.season === 1);
        const season2Landmarks = updatedLandmarks.filter((l) => l.season === 2);
        const completedSeason1 = season1Landmarks.every((l) => l.obtained);
        const completedSeason2 = season2Landmarks.every((l) => l.obtained);

        return {
          ...p,
          landmarks: updatedLandmarks,
          season1Landmarks,
          season2Landmarks,
          completedSeason1,
          completedSeason2,
        };
      }
      return p;
    });

    const currentCompleted = prefectures.filter((p) => p.landmarks.every((l) => l.obtained)).length;
    const newCompleted = updated.filter((p) => p.landmarks.every((l) => l.obtained)).length;

    // Check Level Up trigger based on completed prefectures
    const oldLevel = calculateHeroLevel(currentCompleted);
    const newLevel = calculateHeroLevel(newCompleted);

    const targetPref = updated.find((p) => p.id === prefId);
    const wasConquered = targetPref ? targetPref.landmarks.every((l) => l.obtained) : false;
    const previouslyConquered = prefectures.find((p) => p.id === prefId)?.landmarks.every((l) => l.obtained) || false;

    // Save state
    savePrefecturesToStorage(updated);

    // Trigger Fanfare Events
    if (!isMuted) {
      sound.playLandmarkObtained();
    }
    if (newLevel > oldLevel) {
      setTimeout(() => {
        if (!isMuted) sound.playLevelUp();
        setModalEvent({ level: newLevel, type: "levelUp" });
      }, 500);
    } else if (wasConquered && !previouslyConquered) {
      setTimeout(() => {
        if (!isMuted) sound.playPrefectureConquered();
        setModalEvent({ level: newLevel, type: "conquest", prefectureName: targetPref?.name });
      }, 500);
    }
  };

  // Toggle Local Monster obtained status
  const handleToggleLocalMonster = (prefId: number) => {
    const updated = prefectures.map((p) => {
      if (p.id === prefId) {
        const isObtained = !p.localMonster.obtained;
        if (isObtained && !isMuted) {
          sound.playLandmarkObtained();
        }
        return {
          ...p,
          localMonster: {
            ...p.localMonster,
            obtained: isObtained,
          },
        };
      }
      return p;
    });
    savePrefecturesToStorage(updated);
  };

  // Update Prefecture general memo
  const handleUpdatePrefectureMemo = (prefId: number, memo: string) => {
    const updated = prefectures.map((p) => {
      if (p.id === prefId) {
        return { ...p, memo };
      }
      return p;
    });
    savePrefecturesToStorage(updated);
  };

  // Record manual/custom Expedition History
  const handleAddHistory = (item: Omit<ExpeditionHistory, "id">) => {
    const newEntry: ExpeditionHistory = {
      ...item,
      id: `hist_${Date.now()}`,
    };
    const updated = [...history, newEntry];
    saveHistoryToStorage(updated);
  };

  // Create History log directly from Expedition Plan completion
  const handleAddHistoryFromPlan = (plan: ExpeditionPlan) => {
    const newEntry: ExpeditionHistory = {
      id: `hist_${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      distance: plan.totalDistance,
      highwayFee: plan.highwayFee,
      gasolineFee: Math.round(plan.totalDistance * 14), // automatic gasoline cost estimate
      obtainedLandmarks: plan.steps.map((s) => s.landmarkName),
      completedPrefectures: [],
      visitedPrefectures: [plan.departure],
      photos: [],
      meal: `${plan.departure}周辺のご当地グルメ`,
      onsen: `${plan.departure}周辺の温泉`,
      memo: `自動生成されたおすすめ遠征（${plan.departure}発・巡回ルート）を無事達成！`,
      season1Obtained: plan.expectedObtainedCount,
      season2Obtained: 0,
      // Compatibility fields
      obtainedCount: plan.expectedObtainedCount,
      photoUrl: "",
      温泉: `${plan.departure}周辺の温泉`
    };
    const updated = [...history, newEntry];
    saveHistoryToStorage(updated);
  };

  // Delete History
  const handleDeleteHistory = (id: string) => {
    const updated = history.filter((h) => h.id !== id);
    saveHistoryToStorage(updated);
  };

  // Nav actions
  const handleNavChange = (view: typeof activeView) => {
    if (!isMuted) sound.playClick();
    setActiveView(view);
  };

  const completedCount = prefectures.filter((p) => p.landmarks.every((l) => l.obtained)).length;
  const currentLevel = calculateHeroLevel(completedCount);

  const obtainedLandmarksCount = prefectures.reduce(
    (acc, p) => acc + p.landmarks.filter((l) => l.obtained).length,
    0
  );
  const totalDistance = history.reduce((acc, h) => acc + h.distance, 0);
  const totalHighway = history.reduce((acc, h) => acc + h.highwayFee, 0);
  const totalGasoline = history.reduce((acc, h) => acc + h.gasolineFee, 0);

  // Dynamic titles list for the hero (extensible in the future)
  const heroTitles = ["伝説の勇者"];
  if (completedCount >= 5) heroTitles.push("都府県の開拓者");
  if (completedCount >= 10) heroTitles.push("韋駄天の旅人");
  if (completedCount >= 20) heroTitles.push("遠征の達人");
  if (completedCount >= 47) heroTitles.push("天下統一覇者");

  const hero: Hero = {
    name: heroName,
    level: currentLevel,
    experience: obtainedLandmarksCount,
    completedPrefectures: completedCount,
    titles: heroTitles,
    totalDistance,
    totalHighwayFee: totalHighway,
    totalGasolineFee: totalGasoline,
    expeditionCount: history.length,
    vocation,
  };

  return (
    <div className="min-h-screen bg-[#0c1b33] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(30,58,109,0.55),rgba(12,27,51,1))] text-white pb-16 flex flex-col justify-between selection:bg-[#d4af37]/30 selection:text-[#d4af37]">
      {/* 1. Header (High Density border-4 gold and shadow-glow) */}
      <header className="sticky top-0 z-30 bg-[#162a4d]/90 backdrop-blur-md border-b-4 border-[#d4af37] py-3.5 shadow-[0_0_15px_rgba(255,215,0,0.25)] px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="bg-[#d4af37] text-black font-extrabold px-2.5 py-1 rounded text-sm tracking-wider font-mono shadow-[0_0_8px_rgba(212,175,55,0.4)] flex items-center gap-1">
              <Star className="w-4 h-4 fill-black" />
              DQ WALK
            </div>
            <div>
              <h1 className="text-lg font-extrabold font-mono text-white tracking-wider">
                勇者の遠征台帳
              </h1>
              <p className="text-[10px] text-[#d4af37] font-mono tracking-widest uppercase">
                Souvenir Expedition Ledger
              </p>
            </div>
          </div>

          {/* Quick Hero Banner in Header */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-black/60 border border-white/20 rounded font-mono text-xs">
            <Shield className="w-3.5 h-3.5 text-[#d4af37]" />
            <span className="text-gray-400">勇者:</span>
            <span className="text-[#d4af37] font-bold">{hero.name}</span>
            <span className="text-gray-400 ml-1.5">Lv:</span>
            <span className="text-[#e5c158] font-extrabold">{hero.level}</span>
          </div>

          {/* Sound toggle */}
          <button
            onClick={() => {
              setIsMuted(!isMuted);
              sound.playClick();
            }}
            className="p-2 rounded bg-black/50 border border-white/10 hover:border-[#d4af37]/40 text-gray-300 hover:text-[#d4af37] flex items-center gap-1.5 text-xs font-mono cursor-pointer transition-colors"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-red-500" />
                おんせい OFF
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-green-400" />
                おんせい ON
              </>
            )}
          </button>
        </div>
      </header>

      {/* 2. Main Content view router */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 md:py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {activeView === "home" && (
              <HomeView
                prefectures={prefectures}
                history={history}
                hero={hero}
                onUpdateHero={(name, voc) => saveHeroToStorage(name, voc)}
                onNavigate={handleNavChange}
              />
            )}

            {activeView === "prefectures" && (
              <PrefecturesView
                prefectures={prefectures}
                onToggleLandmark={handleToggleLandmark}
                onBulkUpdateLandmarks={handleBulkUpdateLandmarks}
                onUpdatePrefectureMemo={handleUpdatePrefectureMemo}
                onToggleLocalMonster={handleToggleLocalMonster}
              />
            )}

            {activeView === "planner" && (
              <PlannerView
                prefectures={prefectures}
                onAddHistoryFromPlan={handleAddHistoryFromPlan}
              />
            )}

            {activeView === "history" && (
              <HistoryView
                historyList={history}
                onAddHistory={handleAddHistory}
                onDeleteHistory={handleDeleteHistory}
                completedPrefecturesCount={completedCount}
                heroName={heroName}
              />
            )}

            {activeView === "stats" && (
              <StatsView
                prefectures={prefectures}
                historyList={history}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 3. Level Up & Conquest Typewriter modals */}
      {modalEvent && (
        <LevelUpModal
          level={modalEvent.level}
          type={modalEvent.type}
          prefectureName={modalEvent.prefectureName}
          onClose={() => setModalEvent(null)}
        />
      )}

      {/* 4. Sticky Bottom Navigation Bar (Mobile First/Responsive) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-[#162a4d]/95 border-t-4 border-[#d4af37] shadow-[0_-4px_20px_rgba(0,0,0,0.5)] md:py-1.5">
        <div className="max-w-md mx-auto grid grid-cols-5 text-center gap-1">
          {/* Home button */}
          <button
            onClick={() => handleNavChange("home")}
            className={`flex flex-col items-center justify-center py-2.5 transition-all cursor-pointer ${
              activeView === "home"
                ? "text-[#d4af37] font-bold border-t-2 border-[#d4af37]"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-mono tracking-tight">ホーム</span>
          </button>

          {/* Prefectures button */}
          <button
            onClick={() => handleNavChange("prefectures")}
            className={`flex flex-col items-center justify-center py-2.5 transition-all cursor-pointer ${
              activeView === "prefectures"
                ? "text-[#d4af37] font-bold border-t-2 border-[#d4af37]"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Map className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-mono tracking-tight">都府県</span>
          </button>

          {/* Planner button */}
          <button
            onClick={() => handleNavChange("planner")}
            className={`flex flex-col items-center justify-center py-2.5 transition-all cursor-pointer ${
              activeView === "planner"
                ? "text-[#d4af37] font-bold border-t-2 border-[#d4af37]"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Compass className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-mono tracking-tight">遠征計画</span>
          </button>

          {/* History button */}
          <button
            onClick={() => handleNavChange("history")}
            className={`flex flex-col items-center justify-center py-2.5 transition-all cursor-pointer ${
              activeView === "history"
                ? "text-[#d4af37] font-bold border-t-2 border-[#d4af37]"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <History className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-mono tracking-tight">遠征履歴</span>
          </button>

          {/* Stats button */}
          <button
            onClick={() => handleNavChange("stats")}
            className={`flex flex-col items-center justify-center py-2.5 transition-all cursor-pointer ${
              activeView === "stats"
                ? "text-[#d4af37] font-bold border-t-2 border-[#d4af37]"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <BarChart3 className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-mono tracking-tight">統計</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
