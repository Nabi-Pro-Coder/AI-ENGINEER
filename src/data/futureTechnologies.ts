import { FutureTechnology, FutureTechCategoryId, RadarClassification } from '../types/academy';
import { FUTURE_TECH_CATEGORIES, RADAR_CLASSIFICATIONS } from './futureTechCategories';
import { FUTURE_TECH_PART_1 } from './futureTechPart1';
import { FUTURE_TECH_PART_2 } from './futureTechPart2';

export { FUTURE_TECH_CATEGORIES, RADAR_CLASSIFICATIONS };

export const FUTURE_TECHNOLOGIES: FutureTechnology[] = [
  ...FUTURE_TECH_PART_1,
  ...FUTURE_TECH_PART_2,
];

export const FUTURE_TECH_MAP: Record<string, FutureTechnology> = Object.fromEntries(
  FUTURE_TECHNOLOGIES.map((t) => [t.id, t])
);

export const FUTURE_TECH_CATEGORY_MAP = Object.fromEntries(
  FUTURE_TECH_CATEGORIES.map((c) => [c.id, c])
);

export function getTechnologiesByCategory(categoryId: FutureTechCategoryId): FutureTechnology[] {
  return FUTURE_TECHNOLOGIES.filter((t) => t.categoryId === categoryId);
}

export function getTechnologiesByRadar(classification: RadarClassification): FutureTechnology[] {
  return FUTURE_TECHNOLOGIES.filter((t) => t.radarClassification === classification);
}

export function buildYouTubeSearchUrl(searchQuery: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`;
}
