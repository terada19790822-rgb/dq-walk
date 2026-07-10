/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Calculates the hero's level based on the number of completed prefectures.
 * thresholds:
 * - 5 completed prefectures: Lv 5
 * - 10 completed prefectures: Lv 10
 * - 20 completed prefectures: Lv 20
 * - 47 completed prefectures: Lv 99
 */
export function calculateHeroLevel(completedPrefecturesCount: number): number {
  if (completedPrefecturesCount >= 47) {
    return 99;
  }
  if (completedPrefecturesCount >= 20) {
    // 20 completed -> Lv 20
    // 46 completed -> Lv 98
    // Interpolation: 20 + Math.floor(((C - 20) / 26) * 78) = 20 + (C - 20) * 3
    return 20 + (completedPrefecturesCount - 20) * 3;
  }
  if (completedPrefecturesCount >= 10) {
    // 10 completed -> Lv 10
    // 19 completed -> Lv 19
    return completedPrefecturesCount;
  }
  if (completedPrefecturesCount >= 5) {
    // 5 completed -> Lv 5
    // 9 completed -> Lv 9
    return completedPrefecturesCount;
  }
  
  // 0 -> Lv 1, 1 -> Lv 2, 2 -> Lv 3, 3 -> Lv 4, 4 -> Lv 4
  if (completedPrefecturesCount === 0) return 1;
  if (completedPrefecturesCount === 1) return 2;
  if (completedPrefecturesCount === 2) return 3;
  return 4;
}

/**
 * Returns details about progress to the next level milestone.
 */
export interface LevelProgressDetails {
  currentLevel: number;
  nextMilestonePrefectures: number;
  nextMilestoneLevel: number;
  prefecturesToNextMilestone: number;
  progressPercent: number;
}

export function getLevelProgress(completedPrefecturesCount: number): LevelProgressDetails {
  const currentLevel = calculateHeroLevel(completedPrefecturesCount);
  
  if (completedPrefecturesCount >= 47) {
    return {
      currentLevel: 99,
      nextMilestonePrefectures: 47,
      nextMilestoneLevel: 99,
      prefecturesToNextMilestone: 0,
      progressPercent: 100,
    };
  }

  let nextMilestonePrefectures = 5;
  let nextMilestoneLevel = 5;
  let currentMilestonePrefectures = 0;
  
  if (completedPrefecturesCount >= 20) {
    nextMilestonePrefectures = 47;
    nextMilestoneLevel = 99;
    currentMilestonePrefectures = 20;
  } else if (completedPrefecturesCount >= 10) {
    nextMilestonePrefectures = 20;
    nextMilestoneLevel = 20;
    currentMilestonePrefectures = 10;
  } else if (completedPrefecturesCount >= 5) {
    nextMilestonePrefectures = 10;
    nextMilestoneLevel = 10;
    currentMilestonePrefectures = 5;
  } else {
    nextMilestonePrefectures = 5;
    nextMilestoneLevel = 5;
    currentMilestonePrefectures = 0;
  }
  
  const totalInInterval = nextMilestonePrefectures - currentMilestonePrefectures;
  const completedInInterval = completedPrefecturesCount - currentMilestonePrefectures;
  const progressPercent = totalInInterval > 0 ? (completedInInterval / totalInInterval) * 100 : 0;
  
  return {
    currentLevel,
    nextMilestonePrefectures,
    nextMilestoneLevel,
    prefecturesToNextMilestone: nextMilestonePrefectures - completedPrefecturesCount,
    progressPercent,
  };
}
