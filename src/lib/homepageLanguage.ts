/** Homepage defaults independently from the browser's detected language. */
export function getHomepageLanguage(savedLanguage: string | null, requestedLanguage: string | null = null): 'en' | 'fr' {
  if (requestedLanguage === 'fr' || requestedLanguage === 'en') return requestedLanguage;
  return savedLanguage === 'fr' ? 'fr' : 'en';
}