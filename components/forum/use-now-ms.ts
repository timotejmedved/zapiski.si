"use client";

import { useSyncExternalStore } from "react";

let cachedNow = 0;
let intervalId: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  if (typeof window !== "undefined" && cachedNow === 0) {
    cachedNow = Date.now();
  }
  listeners.add(callback);
  if (typeof window !== "undefined" && intervalId === null) {
    intervalId = setInterval(() => {
      cachedNow = Date.now();
      listeners.forEach((cb) => cb());
    }, 30_000);
  }
  return () => {
    listeners.delete(callback);
    if (listeners.size === 0 && intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };
}

function getSnapshot() {
  if (typeof window === "undefined") return 0;
  if (cachedNow === 0) {
    cachedNow = Date.now();
  }
  return cachedNow;
}

function getServerSnapshot() {
  return 0;
}

export function useNowMs(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
