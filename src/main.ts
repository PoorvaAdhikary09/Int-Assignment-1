/**
 * Entry point: starts the Angular app.
 * Boots the standalone root component (App) with the providers in app.config.ts.
 * There is no NgModule; the app uses standalone components throughout.
 */

import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
