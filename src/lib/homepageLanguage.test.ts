import { describe, expect, it } from 'vitest';
import { getHomepageLanguage } from './homepageLanguage';

describe('Homepage language', () => {
  it('opens in English by default', () => {
    expect(getHomepageLanguage(null)).toBe('en');
    expect(getHomepageLanguage('invalid')).toBe('en');
  });
  it('keeps an explicitly selected French version available', () => {
    expect(getHomepageLanguage('fr')).toBe('fr');
    expect(getHomepageLanguage(null, 'fr')).toBe('fr');
    expect(getHomepageLanguage('fr', 'en')).toBe('en');
  });
});