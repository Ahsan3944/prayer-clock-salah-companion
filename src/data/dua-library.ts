import { DuaCategoryId, DuaEntry, DuaRoutineId } from '../types';
import { DUA_LIBRARY_PART1 } from './dua-library-part1';
import { DUA_LIBRARY_PART2 } from './dua-library-part2';

export const DUA_LIBRARY: DuaEntry[] = [...DUA_LIBRARY_PART1, ...DUA_LIBRARY_PART2];

export function getDuaById(id: string): DuaEntry | undefined {
  return DUA_LIBRARY.find((d) => d.id === id);
}

export function getDuasByCategory(categoryId: DuaCategoryId): DuaEntry[] {
  return DUA_LIBRARY.filter((d) => d.categoryId === categoryId);
}

export function getDuasByRoutine(routineId: DuaRoutineId): DuaEntry[] {
  return DUA_LIBRARY.filter((d) => d.routines?.includes(routineId));
}

export function getCategoryCountMap(): Record<DuaCategoryId, number> {
  const counts = {} as Record<DuaCategoryId, number>;
  for (const d of DUA_LIBRARY) {
    counts[d.categoryId] = (counts[d.categoryId] || 0) + 1;
  }
  return counts;
}
