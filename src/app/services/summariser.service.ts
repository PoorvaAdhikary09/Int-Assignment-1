/**
 * All talk with the outside world happens here, so components never touch HttpClient.
 *
 * Flow: URL → Jina Reader (gets readable page text, avoids CORS) → Groq LLM (JSON summary).
 *
 * Also holds the small pure helpers the UI relies on:
 * - normaliseUrl: cleans up what the user typed into a valid http(s) URL.
 * - parseSummary: checks the AI's JSON before we trust it.
 * - toUserMessage: turns any failure into a plain-English message.
 * These are plain functions so they can be unit-tested without Angular.
 */

import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Summary {
  title: string;
  summary: string;
  keyPoints: string[];
}

const READER_URL = 'https://r.jina.ai/';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
// ponytail: plain character cap keeps us under the model's context window; use token-aware chunking for very long pages.
const MAX_CHARS = 12000;

const SYSTEM_PROMPT = `You summarise web pages. Reply ONLY with JSON of the shape:
{"title": string, "summary": string, "keyPoints": string[]}
- title: a short, clear title for the page
- summary: 2-4 sentences in plain English
- keyPoints: 3-5 short bullet points with the most important facts
Ignore navigation menus, cookie banners, ads and footers.`;

/** Adds https:// if the user left it out, then checks the result is a real http(s) URL. */
export function normaliseUrl(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withProtocol);
    return url.hostname.includes('.') ? url.href : null;
  } catch {
    return null;
  }
}

/** Parses the model's JSON reply and rejects anything that isn't a usable summary. */
export function parseSummary(raw: string): Summary {
  const data = JSON.parse(raw);
  if (typeof data?.title !== 'string' || typeof data?.summary !== 'string') {
    throw new Error('The AI returned an unexpected response. Please try again.');
  }
  const keyPoints = Array.isArray(data.keyPoints)
    ? data.keyPoints.filter((p: unknown): p is string => typeof p === 'string')
    : [];
  return { title: data.title, summary: data.summary, keyPoints };
}

/** Turns HTTP and parsing failures into a message a user can act on. */
export function toUserMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    const fromReader = err.url?.startsWith(READER_URL);
    if (err.status === 0) return 'Network error. Check your connection and try again.';
    if (err.status === 401) return 'Invalid Groq API key. Check src/environments/environment.ts.';
    if (err.status === 429) return 'Rate limit reached. Wait a moment and try again.';
    if (fromReader) return 'Could not read that page. It may be private, blocked, or offline.';
    return `The AI service returned an error (${err.status}). Please try again.`;
  }
  if (err instanceof SyntaxError) return 'The AI returned an unexpected response. Please try again.';
  return err instanceof Error ? err.message : 'Something went wrong. Please try again.';
}

@Injectable({ providedIn: 'root' })
export class SummariserService {
  private readonly http = inject(HttpClient);

  /** Jina Reader fetches the page server-side and returns its readable text, which avoids CORS. */
  async fetchPageText(url: string): Promise<string> {
    const text = await firstValueFrom(this.http.get(READER_URL + url, { responseType: 'text' }));
    if (!text.trim()) throw new Error('That page has no readable text to summarise.');
    return text.slice(0, MAX_CHARS);
  }

  async summarise(pageText: string): Promise<Summary> {
    const res = await firstValueFrom(
      this.http.post<{ choices: { message: { content: string } }[] }>(
        GROQ_URL,
        {
          model: environment.groqModel,
          temperature: 0.3,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: pageText },
          ],
        },
        { headers: { Authorization: `Bearer ${environment.groqApiKey}` } },
      ),
    );
    return parseSummary(res.choices[0]?.message.content ?? '');
  }
}
