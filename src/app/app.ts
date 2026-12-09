/**
 * Root component: the page shell, and the only place that holds app state.
 *
 * What it does:
 * - Runs a summary: fetch the page text (Jina), then ask the AI (Groq) to summarise it.
 * - Tracks progress in one `status` signal (idle → fetching → summarising → done | error).
 *   The template reads that signal to show the steps, the error card or the result.
 * - Saves each new summary to history, and reopens past ones from the history list.
 *
 * Child components (UrlForm, SummaryCard, HistoryList) only take inputs and emit
 * events; all API calls live in SummariserService.
 */

import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { HistoryList } from './components/history-list/history-list';
import { SummaryCard } from './components/summary-card/summary-card';
import { UrlForm } from './components/url-form/url-form';
import { HistoryEntry, HistoryService } from './services/history.service';
import { Summary, SummariserService, toUserMessage } from './services/summariser.service';

type Status = 'idle' | 'fetching' | 'summarising' | 'done' | 'error';

@Component({
  selector: 'app-root',
  imports: [MatIconModule, MatCardModule, MatButtonModule, MatProgressBarModule, UrlForm, SummaryCard, HistoryList],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly summariser = inject(SummariserService);
  private readonly history = inject(HistoryService);

  readonly status = signal<Status>('idle');
  readonly summary = signal<Summary | null>(null);
  readonly error = signal('');
  readonly url = signal('');
  /** Fresh summaries type themselves out; ones reopened from history appear instantly. */
  readonly animate = signal(true);

  readonly loading = computed(() => this.status() === 'fetching' || this.status() === 'summarising');

  async summarise(url: string) {
    this.url.set(url);
    this.summary.set(null);
    this.error.set('');

    try {
      this.status.set('fetching');
      const text = await this.summariser.fetchPageText(url);

      this.status.set('summarising');
      const summary = await this.summariser.summarise(text);
      this.animate.set(true);
      this.summary.set(summary);
      this.history.add(url, summary);
      this.status.set('done');
    } catch (err) {
      this.error.set(toUserMessage(err));
      this.status.set('error');
    }
  }

  openFromHistory(entry: HistoryEntry) {
    if (this.loading()) return;
    this.animate.set(false);
    this.url.set(entry.url);
    this.summary.set(entry.summary);
    this.error.set('');
    this.status.set('done');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
