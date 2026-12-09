/**
 * Summary history: keeps past summaries so users can reopen them without
 * calling the APIs again.
 *
 * - Stored in this browser's localStorage only; nothing is sent anywhere.
 * - `entries` is a signal; an effect writes it to localStorage on every change.
 * - loadHistory / addEntry are plain functions so they can be unit-tested.
 */

import { Injectable, effect, signal } from '@angular/core';
import { Summary } from './summariser.service';

export interface HistoryEntry {
  url: string;
  summary: Summary;
  createdAt: number;
}

const STORAGE_KEY = 'website-summariser.history';
// ponytail: fixed cap keeps localStorage small; make it a setting if people want more.
const MAX_ENTRIES = 20;

/** Reads saved history, ignoring anything corrupted or edited by hand. */
export function loadHistory(raw: string | null): HistoryEntry[] {
  try {
    const data = JSON.parse(raw ?? '[]');
    return Array.isArray(data)
      ? data.filter((e) => typeof e?.url === 'string' && typeof e?.summary?.title === 'string')
      : [];
  } catch {
    return [];
  }
}

/** Puts the newest entry first, replaces an older summary of the same URL, and trims to the cap. */
export function addEntry(list: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  return [entry, ...list.filter((e) => e.url !== entry.url)].slice(0, MAX_ENTRIES);
}

/** Past summaries, saved in this browser's localStorage. */
@Injectable({ providedIn: 'root' })
export class HistoryService {
  readonly entries = signal(loadHistory(localStorage.getItem(STORAGE_KEY)));

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.entries()));
      } catch {
        // Storage full or blocked (e.g. private mode): history just won't persist.
      }
    });
  }

  add(url: string, summary: Summary) {
    this.entries.update((list) => addEntry(list, { url, summary, createdAt: Date.now() }));
  }

  remove(url: string) {
    this.entries.update((list) => list.filter((e) => e.url !== url));
  }

  /** Replaces the whole list. Used by clear and its undo. */
  set(entries: HistoryEntry[]) {
    this.entries.set(entries);
  }
}
