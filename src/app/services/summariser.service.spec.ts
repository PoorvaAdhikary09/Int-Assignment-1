/**
 * Unit tests for the pure helpers in summariser.service.ts
 * (URL clean-up, AI reply parsing, error messages). Run with `npm test`.
 */

import { HttpErrorResponse } from '@angular/common/http';
import { normaliseUrl, parseSummary, toUserMessage } from './summariser.service';

describe('normaliseUrl', () => {
  it('adds https:// when missing', () => {
    expect(normaliseUrl('angular.dev')).toBe('https://angular.dev/');
  });

  it('keeps an existing protocol', () => {
    expect(normaliseUrl('  http://example.com/a?b=1 ')).toBe('http://example.com/a?b=1');
  });

  it('rejects empty and invalid input', () => {
    expect(normaliseUrl('')).toBeNull();
    expect(normaliseUrl('not a url')).toBeNull();
    expect(normaliseUrl('localhost')).toBeNull();
  });
});

describe('parseSummary', () => {
  it('parses a valid reply and drops non-string key points', () => {
    const raw = JSON.stringify({ title: 'T', summary: 'S', keyPoints: ['a', 1, 'b'] });
    expect(parseSummary(raw)).toEqual({ title: 'T', summary: 'S', keyPoints: ['a', 'b'] });
  });

  it('defaults keyPoints to an empty list', () => {
    expect(parseSummary('{"title":"T","summary":"S"}').keyPoints).toEqual([]);
  });

  it('throws on missing fields or bad JSON', () => {
    expect(() => parseSummary('{"title":"T"}')).toThrow();
    expect(() => parseSummary('not json')).toThrow(SyntaxError);
  });
});

describe('toUserMessage', () => {
  it('maps HTTP status codes to friendly messages', () => {
    expect(toUserMessage(new HttpErrorResponse({ status: 401 }))).toContain('API key');
    expect(toUserMessage(new HttpErrorResponse({ status: 429 }))).toContain('Rate limit');
    expect(toUserMessage(new HttpErrorResponse({ status: 451, url: 'https://r.jina.ai/x' }))).toContain(
      'Could not read',
    );
  });
});
