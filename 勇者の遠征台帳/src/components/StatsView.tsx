/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Prefecture, ExpeditionHistory } from "../types";
import { DQBox } from "./DQBox";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { Trophy, Coins, Compass, Activity, Calendar } from "lucide-react";

interface StatsViewProps {
  prefectures: Prefecture[];
  historyList: ExpeditionHistory[];
}

export const StatsView: React.FC<StatsViewProps> = ({
  prefectures,
  historyList,
}) => {
  // --- 1. Total Acquisition Calculation ---
  const totalLandmarks = prefectures.reduce((acc, p) => acc + p.landmarks.length, 0);
  const obtainedLandmarks = prefectures.reduce(
    (acc, p) => acc + p.landmarks.filter((l) => l.obtained).length,
    0
  );
  const unobtainedLandmarks = totalLandmarks - obtainedLandmarks;

  const acquisitionPieData = [
    { name: "獲得済み", value: obtainedLandmarks, color: "#d4af37" },
    { name: "未獲得", value: unobtainedLandmarks, color: "#162a4d" },
  ];

  // --- 2. Regional Completion Rate (地方別達成率) ---
  const regionStatsMap: Record<string, { total: number; obtained: number }> = {};
  prefectures.forEach((p) => {
    if (!regionStatsMap[p.region]) {
      regionStatsMap[p.region] = { total: 0, obtained: 0 };
    }
    regionStatsMap[p.region].total += p.landmarks.length;
    regionStatsMap[p.region].obtained += p.landmarks.filter((l) => l.obtained).length;
  });

  const regionData = Object.keys(regionStatsMap).map((region) => {
    const stats = regionStatsMap[region];
    const rate = stats.total > 0 ? Math.round((stats.obtained / stats.total) * 100) : 0;
    return {
      name: region,
      "達成率 (%)": rate,
      "獲得数": stats.obtained,
      "総数": stats.total,
    };
  });

  // --- 3. Prefecture Completion Rate Top List (Top 10 / custom breakdown) ---
  const prefectureRateData = prefectures
    .map((p) => {
      const total = p.landmarks.length;
      const obtained = p.landmarks.filter((l) => l.obtained).length;
      const rate = Math.round((obtained / total) * 100);
      return {
        name: p.name,
        "達成率 (%)": rate,
      };
    })
    .filter((item) => item["達成率 (%)"] > 0) // Only show prefectures with some progress
    .sort((a, b) => b["達成率 (%)"] - a["達成率 (%)"])
    .slice(0, 8); // Top 8 active prefectures

  // Fallback if none are checked yet
  const prefChartData = prefectureRateData.length > 0 
    ? prefectureRateData 
    : [
        { name: "東京都", "達成率 (%)": 0 },
        { name: "大阪府", "達成率 (%)": 0 },
        { name: "京都府", "達成率 (%)": 0 },
        { name: "北海道", "達成率 (%)": 0 }
      ];

  // --- 4. Monthly Acquisition Trend (年間取得数) ---
  // Build a realistic monthly dataset based on actual obtained dates
  const monthlyMap: Record<string, number> = {
    "1月": 0, "2月": 0, "3月": 0, "4月": 0, "5月": 0, "6月": 0,
    "7月": 0, "8月": 0, "9月": 0, "10月": 0, "11月": 0, "12月": 0,
  };

  prefectures.forEach((p) => {
    p.landmarks.forEach((l) => {
      if (l.obtained && l.obtainedDate) {
        try {
          const month = new Date(l.obtainedDate).getMonth() + 1;
          monthlyMap[`${month}月`] += 1;
        } catch (e) {
          // Ignore parse errors
        }
      }
    });
  });

  // If there are no checked dates, populate placeholder 0s
  const monthlyData = Object.keys(monthlyMap).map((month) => ({
    name: month,
    "獲得おみやげ数": monthlyMap[month],
  }));

  // --- 5. Expense Metrics ---
  const totalDistance = historyList.reduce((acc, h) => acc + h.distance, 0);
  const totalHighway = historyList.reduce((acc, h) => acc + h.highwayFee, 0);
  const totalGasoline = historyList.reduce((acc, h) => acc + h.gasolineFee, 0);

  // Travel expense accumulation trend (last 6 trips)
  const expenseTrendData = historyList
    .slice(-6)
    .map((item) => ({
      date: item.date.substring(5), // Just MM-DD
      "高速代 (円)": item.highwayFee,
      "ガソリン代 (円)": item.gasolineFee,
      "走行距離 (km)": item.distance,
    }));

  return (
    <div className="space-y-6">
      {/* Overview Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core Progression Rate */}
        <DQBox type="blue" title="おみやげ収集の進捗" className="p-4 flex flex-col justify-between">
          <div className="flex flex-col items-center py-2">
            <div className="h-44 w-full flex justify-center items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={acquisitionPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {acquisitionPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0b0c10", borderColor: "#fff" }}
                    itemStyle={{ color: "#fff" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="text-center font-mono">
              <p className="text-2xl font-bold text-[#d4af37]">
                {totalLandmarks > 0 ? ((obtainedLandmarks / totalLandmarks) * 100).toFixed(1) : 0}%
              </p>
              <p className="text-xs text-gray-300 mt-1">
                獲得: {obtainedLandmarks} / 未獲得: {unobtainedLandmarks} (総数: {totalLandmarks})
              </p>
            </div>
          </div>
        </DQBox>

        {/* Expenses Overview Cards */}
        <DQBox type="black" title="遠征費用サマリー" className="p-4 col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full items-center">
            <div className="bg-black/40 p-4 border border-white/10 rounded font-mono text-center">
              <Trophy className="w-6 h-6 text-blue-400 mx-auto mb-1" />
              <p className="text-[11px] text-gray-400">総走行距離</p>
              <p className="text-xl font-bold text-white mt-1">{totalDistance.toLocaleString()} km</p>
            </div>

            <div className="bg-black/40 p-4 border border-white/10 rounded font-mono text-center">
              <Coins className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
              <p className="text-[11px] text-gray-400">総高速道路代</p>
              <p className="text-xl font-bold text-yellow-400 mt-1">¥{totalHighway.toLocaleString()}</p>
            </div>

            <div className="bg-black/40 p-4 border border-white/10 rounded font-mono text-center">
              <Activity className="w-6 h-6 text-green-400 mx-auto mb-1" />
              <p className="text-[11px] text-gray-400">総ガソリン代</p>
              <p className="text-xl font-bold text-green-400 mt-1">¥{totalGasoline.toLocaleString()}</p>
            </div>
          </div>
        </DQBox>
      </div>

      {/* Main Stats Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Region Bar Chart */}
        <DQBox type="black" title="地方別の達成状況">
          <div className="p-2 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2b36" />
                <XAxis dataKey="name" stroke="#a1a1aa" style={{ fontSize: 10 }} />
                <YAxis stroke="#a1a1aa" style={{ fontSize: 10 }} unit="%" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0b0c10", border: "1px solid #fff", borderRadius: 4 }}
                  labelStyle={{ color: "#d4af37", fontWeight: "bold" }}
                  itemStyle={{ color: "#fff" }}
                />
                <Bar dataKey="達成率 (%)" fill="#d4af37" radius={[4, 4, 0, 0]}>
                  {regionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "#d4af37" : "#e5c158"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </DQBox>

        {/* Prefecture Rate Chart */}
        <DQBox type="black" title="都道府県別の達成率（Top 8 進捗）">
          <div className="p-2 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={prefChartData} layout="vertical" margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2b36" />
                <XAxis type="number" stroke="#a1a1aa" style={{ fontSize: 10 }} unit="%" />
                <YAxis dataKey="name" type="category" stroke="#a1a1aa" style={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0b0c10", border: "1px solid #fff", borderRadius: 4 }}
                  labelStyle={{ color: "#d4af37", fontWeight: "bold" }}
                  itemStyle={{ color: "#fff" }}
                />
                <Bar dataKey="達成率 (%)" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </DQBox>

        {/* Monthly Trend Chart */}
        <DQBox type="black" title="月間・年間のおみやげ取得数トレンド">
          <div className="p-2 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2b36" />
                <XAxis dataKey="name" stroke="#a1a1aa" style={{ fontSize: 10 }} />
                <YAxis stroke="#a1a1aa" style={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0b0c10", border: "1px solid #fff", borderRadius: 4 }}
                  labelStyle={{ color: "#d4af37", fontWeight: "bold" }}
                  itemStyle={{ color: "#fff" }}
                />
                <Line
                  type="monotone"
                  dataKey="獲得おみやげ数"
                  stroke="#d4af37"
                  strokeWidth={3}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </DQBox>

        {/* Expense Trend Chart */}
        <DQBox type="black" title="遠征費用の推移（直近6回の冒険）">
          <div className="p-2 h-72">
            {expenseTrendData.length === 0 ? (
              <div className="flex justify-center items-center h-full font-mono text-xs text-gray-500 italic">
                遠征履歴が記録されると、ここに高速道路代とガソリン代の推移が表示されます。
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expenseTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2b36" />
                  <XAxis dataKey="date" stroke="#a1a1aa" style={{ fontSize: 10 }} />
                  <YAxis stroke="#a1a1aa" style={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0b0c10", border: "1px solid #fff", borderRadius: 4 }}
                    labelStyle={{ color: "#d4af37", fontWeight: "bold" }}
                    itemStyle={{ color: "#fff" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Bar dataKey="高速代 (円)" fill="#e5c158" stackId="expense" />
                  <Bar dataKey="ガソリン代 (円)" fill="#10b981" stackId="expense" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </DQBox>
      </div>
    </div>
  );
};
