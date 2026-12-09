/**
 * URL input form (presentational component).
 *
 * - Validates the URL as the user types; "https://" is optional.
 * - Emits `submitted` with the cleaned-up URL. It does not call any API itself;
 *   App decides what to do with it.
 * - "Try one" example buttons fill the field and submit in one click.
 * - `loading` input disables submitting while a summary is in progress.
 */

import { Component, input, output } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { normaliseUrl } from '../../services/summariser.service';

const validUrl = (c: AbstractControl) => (!c.value || normaliseUrl(c.value) ? null : { url: true });

@Component({
  selector: 'app-url-form',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  templateUrl: './url-form.html',
  styleUrl: './url-form.scss',
})
export class UrlForm {
  readonly loading = input(false);
  readonly submitted = output<string>();

  readonly url = new FormControl('', { nonNullable: true, validators: [Validators.required, validUrl] });
  // [formGroup] on the <form> is what makes (ngSubmit) prevent the browser's page-reloading submit.
  readonly form = new FormGroup({ url: this.url });

  readonly examples = [
    { label: 'Angular', url: 'https://angular.dev/overview' },
    { label: 'Wikipedia: AI', url: 'https://en.wikipedia.org/wiki/Artificial_intelligence' },
    { label: 'Indus Net Technologies', url: 'https://www.intglobal.com' },
  ];

  tryExample(url: string) {
    this.url.setValue(url);
    this.submit();
  }

  submit() {
    const url = normaliseUrl(this.url.value);
    if (!url || this.loading()) {
      this.url.markAsTouched();
      return;
    }
    this.submitted.emit(url);
  }
}
