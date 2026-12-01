"use client";
import { useSyncExternalStore } from "react";

// Tiny global store for the hall: which exhibit is up, whether the ledger is tampered, camera yaw.
export type HallState = { exhibit: number; tampered: boolean; leaf: string; leafText: string; dive: number; reduced: boolean; linked: boolean; exportAt: number; exports: number };
let state: HallState = { exhibit: 0, tampered: false, leaf: "l0", leafText: "", dive: 0, reduced: false, linked: false, exportAt: 0, exports: 0 };
const subs = new Set<() => void>();
export const hall = {
  get: () => state,
  set: (p: Partial<HallState>) => { state = { ...state, ...p }; subs.forEach((f) => f()); },
  subscribe: (f: () => void) => { subs.add(f); return () => subs.delete(f); },
};
export function useHall<T>(sel: (s: HallState) => T): T {
  return useSyncExternalStore(hall.subscribe, () => sel(state), () => sel(state));
}
