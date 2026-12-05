import { SupportedLanguageCode } from './languages';
import { enUS, TranslationDictionary } from './locales/en-US';
import { taIN } from './locales/ta-IN';

const DICTIONARIES: Partial<Record<SupportedLanguageCode, TranslationDictionary>> = {
  'en-US': enUS,
  'ta-IN': taIN,
};

export function getDictionary(code: SupportedLanguageCode): TranslationDictionary {
  return DICTIONARIES[code] || enUS;
}

function resolvePath(obj: unknown, path: string): string | undefined {
  if (!obj || typeof obj !== 'object') return undefined;
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (!current || typeof current !== 'object' || !(part in current)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' ? current : undefined;
}

function interpolate(
  template: string,
  vars?: Record<string, string | number | undefined>
): string {
  if (!vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    const val = vars[key];
    return val !== undefined && val !== null ? String(val) : '';
  });
}

export function translateKey(
  langCode: SupportedLanguageCode,
  key: string,
  vars?: Record<string, string | number | undefined>,
  fallback?: string
): string {
  const dict = getDictionary(langCode);
  const resolved = resolvePath(dict, key) ?? resolvePath(enUS, key) ?? fallback ?? key;
  return interpolate(resolved, vars);
}

export { enUS, taIN };
export type { TranslationDictionary };
