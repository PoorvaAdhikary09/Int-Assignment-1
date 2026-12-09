/**
 * App-wide providers, shared by every component.
 * - HttpClient (fetch-based) for the Jina Reader and Groq API calls.
 * - Material icons set to the Material Symbols font that index.html loads.
 */

import { provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { MAT_ICON_DEFAULT_OPTIONS } from '@angular/material/icon';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withFetch()),
    // index.html loads the Material Symbols font, so tell <mat-icon> to use it.
    { provide: MAT_ICON_DEFAULT_OPTIONS, useValue: { fontSet: 'material-symbols-outlined' } },
  ],
};
