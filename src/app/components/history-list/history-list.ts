/**
 * "Recent summaries" list under the result.
 *
 * - Lists saved summaries newest first; clicking one emits `opened` so App can
 *   show it again instantly, with no new API calls.
 * - Highlights the summary currently on screen (`activeUrl`).
 * - Remove a single entry, or "Clear all" with an Undo snackbar in case of mistakes.
 */

import { DatePipe } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { HistoryEntry, HistoryService } from '../../services/history.service';

@Component({
  selector: 'app-history-list',
  imports: [DatePipe, MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './history-list.html',
  styleUrl: './history-list.scss',
})
export class HistoryList {
  readonly activeUrl = input('');
  readonly opened = output<HistoryEntry>();

  protected readonly history = inject(HistoryService);
  private readonly snackBar = inject(MatSnackBar);

  hostname(url: string) {
    return new URL(url).hostname.replace(/^www\./, '');
  }

  clearAll() {
    const previous = this.history.entries();
    this.history.set([]);
    this.snackBar
      .open('History cleared', 'Undo', { duration: 5000 })
      .onAction()
      .subscribe(() => this.history.set(previous));
  }
}
