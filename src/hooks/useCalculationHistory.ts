"use client";

import * as React from "react";
import type { CalculationHistoryEntry, CalculationResult } from "@/types/calculator";
import { toLocalIsoDate } from "@/lib/date-utils";

const STORAGE_KEY = "noticeperiod:history:v1";
const MAX_HISTORY_ITEMS = 5;
const EMPTY_HISTORY: CalculationHistoryEntry[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedEntries: CalculationHistoryEntry[] = EMPTY_HISTORY;

function emitHistoryChange() {
  listeners.forEach((listener) => listener());
}

function parseHistory(raw: string | null): CalculationHistoryEntry[] {
  if (!raw) return EMPTY_HISTORY;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_HISTORY;
    return parsed
      .filter(
        (item): item is CalculationHistoryEntry =>
          Boolean(item) &&
          typeof item.id === "string" &&
          (item.mode === "find-resignation-date" || item.mode === "find-lwd") &&
          typeof item.selectedDateIso === "string" &&
          typeof item.noticePeriodDays === "number" &&
          (item.calculationMethod === "calendar" || item.calculationMethod === "working") &&
          (item.countingConvention === "exclude-submission" ||
            item.countingConvention === "include-submission") &&
          typeof item.resultDateIso === "string" &&
          typeof item.resignationDateIso === "string" &&
          typeof item.expectedLwdIso === "string" &&
          typeof item.createdAtIso === "string"
      )
      .slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return EMPTY_HISTORY;
  }
}

function getSnapshot(): CalculationHistoryEntry[] {
  if (typeof window === "undefined") return EMPTY_HISTORY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedEntries = parseHistory(raw);
    }
    return cachedEntries;
  } catch {
    return EMPTY_HISTORY;
  }
}

function getServerSnapshot(): CalculationHistoryEntry[] {
  return EMPTY_HISTORY;
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(callback);
    };
  }
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function writeHistoryToStorage(entries: CalculationHistoryEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(entries);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedEntries = entries;
  } catch {
    // Gracefully ignore storage quota / privacy mode failures.
  }
  emitHistoryChange();
}

const emptySubscribe = () => () => {};

export function useCalculationHistory() {
  const history = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const isLoaded = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const addEntry = React.useCallback((result: CalculationResult) => {
    const current = getSnapshot();
    const resignationDateIso = toLocalIsoDate(result.resignationDate);
    const expectedLwdIso = toLocalIsoDate(result.expectedLwd);
    const selectedDateIso =
      result.mode === "find-resignation-date" ? expectedLwdIso : resignationDateIso;
    const resultDateIso =
      result.mode === "find-resignation-date" ? resignationDateIso : expectedLwdIso;

    const newEntry: CalculationHistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      mode: result.mode,
      selectedDateIso,
      noticePeriodDays: result.noticePeriodDays,
      calculationMethod: result.calculationMethod,
      countingConvention: result.countingConvention,
      resultDateIso,
      resignationDateIso,
      expectedLwdIso,
      createdAtIso: new Date().toISOString(),
    };

    const deduped = current.filter(
      (item) =>
        !(
          item.mode === newEntry.mode &&
          item.selectedDateIso === newEntry.selectedDateIso &&
          item.noticePeriodDays === newEntry.noticePeriodDays &&
          item.calculationMethod === newEntry.calculationMethod &&
          item.countingConvention === newEntry.countingConvention
        )
    );
    const next = [newEntry, ...deduped].slice(0, MAX_HISTORY_ITEMS);
    writeHistoryToStorage(next);
  }, []);

  const removeEntry = React.useCallback((id: string) => {
    const current = getSnapshot();
    const next = current.filter((item) => item.id !== id);
    writeHistoryToStorage(next);
  }, []);

  const clearHistory = React.useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      cachedRaw = null;
      cachedEntries = EMPTY_HISTORY;
    } catch {
      // Gracefully ignore storage failures.
    }
    emitHistoryChange();
  }, []);

  return {
    history,
    isLoaded,
    addEntry,
    removeEntry,
    clearHistory,
  };
}
