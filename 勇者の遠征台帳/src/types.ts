/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Landmark {
  id: string; // e.g. "tokyo_1", "tokyo_2"
  name: string; // Landmark name
  souvenirName: string; // Souvenir name
  season: 1 | 2;
  address: string;
  lat: number;
  lng: number;
  googleMapsUrl: string;
  obtained: boolean;
  obtainedDate?: string;
  photoUrl?: string;
  memo?: string;
}

export interface LocalMonster {
  name: string;
  obtained: boolean;
}

export interface Prefecture {
  id: number; // ISO code 1 to 47
  name: string; // e.g. "東京都"
  region: string; // e.g. "関東"
  season1Landmarks: Landmark[];
  season2Landmarks: Landmark[];
  completedSeason1: boolean;
  completedSeason2: boolean;
  difficulty: "EASY" | "NORMAL" | "HARD";
  memo: string;

  // Future-proof design: dynamic index signature to easily support any future season (e.g. season3Landmarks, completedSeason3)
  [key: `season${number}Landmarks`]: Landmark[] | undefined;
  [key: `completedSeason${number}`]: boolean | undefined;

  // Backward-compatible fields to preserve current application display & routing logic
  englishName: string; // e.g. "Tokyo"
  capitalLat: number;
  capitalLng: number;
  landmarks: Landmark[]; // All landmarks for ease of querying/rendering in current views
  localMonster: LocalMonster;
}

export interface ExpeditionHistory {
  id: string;
  date: string;
  distance: number; // km
  highwayFee: number; // yen
  gasolineFee: number; // yen
  obtainedLandmarks: string[]; // e.g. ["金閣寺", "清水寺"]
  completedPrefectures: string[]; // e.g. ["京都府"]
  visitedPrefectures: string[]; // e.g. ["京都府", "滋賀県"]
  photos: string[]; // array of photo URLs
  meal: string;
  onsen: string; // Hot spring visited
  memo: string;
  season1Obtained: number;
  season2Obtained: number;

  // Backward compatibility fields to prevent older components from failing
  obtainedCount?: number;
  photoUrl?: string;
  温泉?: string;
}

export interface ExpeditionStep {
  prefectureName: string;
  landmarkName: string;
  address: string;
}

export interface ExpeditionPlan {
  id: string;
  departure: string; // prefecture name
  steps: ExpeditionStep[];
  totalDistance: number;
  highwayFee: number;
  durationHours: number;
  expectedObtainedCount: number;
}

export interface Hero {
  name: string;
  level: number;
  experience: number; // e.g. total obtained souvenirs
  completedPrefectures: number; // number of completed prefectures
  titles: string[]; // List of earned/current titles
  totalDistance: number;
  totalHighwayFee: number;
  totalGasolineFee: number;
  expeditionCount: number;
  vocation?: string;
}
