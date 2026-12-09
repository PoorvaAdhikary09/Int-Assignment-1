/**
 * Shows one AI summary as an INT. letterhead page (presentational component).
 *
 * - Typewriter effect: fresh summaries type themselves out, so the result feels
 *   like the AI writing it. Skipped for items reopened from history and for users
 *   who prefer reduced motion. "Show all" skips to the end.
 * - Copy button puts the summary on the clipboard as plain text.
 * - "Open page" links to the original source.
 */

import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Summary } from '../../services/summariser.service';

const CHARS_PER_TICK = 2;
const TICK_MS = 16;

@Component({
  selector: 'app-summary-card',
  imports: [MatCardModule, MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './summary-card.html',
  styleUrl: './summary-card.scss',
})
export class SummaryCard {
  readonly summary = input.required<Summary>();
  readonly sourceUrl = input.required<string>();
  /** Type the summary out like the AI is writing it. Off for items reopened from history. */
  readonly animate = input(true);

  private readonly snackBar = inject(MatSnackBar);

  readonly hostname = computed(() => new URL(this.sourceUrl()).hostname.replace(/^www\./, ''));

  // Typewriter: everything is one stream of text (title, summary, then each key point),
  // and `typed` is how many characters of that stream are visible so far.
  private readonly segments = computed(() => {
    const s = this.summary();
    return [s.title, s.summary, ...s.keyPoints];
  });
  private readonly total = computed(() => this.segments().reduce((n, text) => n + text.length, 0));
  readonly typed = signal(0);
  readonly done = computed(() => this.typed() >= this.total());

  /** The visible part of each segment. */
  readonly visible = computed(() => {
    let left = this.typed();
    return this.segments().map((text) => {
      const shown = text.slice(0, Math.max(0, left));
      left -= text.length;
      return shown;
    });
  });

  /** Index of the segment currently being typed, where the cursor sits. */
  readonly cursorAt = computed(() => {
    let left = this.typed();
    return this.segments().findIndex((text) => (left -= text.length) < 0);
  });

  constructor() {
    effect((onCleanup) => {
      this.summary(); // re-run whenever a new summary arrives
      const total = untracked(this.total);
      const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!untracked(this.animate) || reduceMotion) {
        this.typed.set(total);
        return;
      }

      this.typed.set(0);
      const id = setInterval(() => {
        const next = untracked(this.typed) + CHARS_PER_TICK;
        this.typed.set(Math.min(next, total));
        if (next >= total) clearInterval(id);
      }, TICK_MS);
      onCleanup(() => clearInterval(id));
    });
  }

  showAll() {
    this.typed.set(this.total());
  }

  async copy() {
    const { title, summary, keyPoints } = this.summary();
    const text = [title, '', summary, '', ...keyPoints.map((p) => `• ${p}`), '', this.sourceUrl()].join('\n');
    await navigator.clipboard.writeText(text);
    this.snackBar.open('Summary copied', undefined, { duration: 2000 });
  }
}
