import { createContext, useContext, useMemo, useState } from 'react';
import { translations } from './data/translations.js';

const I18nContext = createContext(null);

/** Minimal i18next-compatible `t()` with {{var}} interpolation + `<tag>` components. */
function interpolate(str, vars) {
  if (!vars) return str;
  return str.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => (vars[k] === undefined ? '' : String(vars[k])));
}

export function I18nProvider({ locale: initialLocale = 'en', children }) {
  const [locale, setLocale] = useState(initialLocale);

  const value = useMemo(() => {
    const dict = translations[locale] || translations.en;
    const fallback = translations.en;
    const t = (key, vars) => {
      const raw = dict[key] !== undefined ? dict[key] : fallback[key] !== undefined ? fallback[key] : key;
      return interpolate(raw, vars);
    };
    return { locale, setLocale, t, dict };
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useTranslation must be used inside I18nProvider');
  return ctx;
}

/** Renders a translation containing <underline>…</underline> / <fade>…</fade> markup. */
export function Trans({ i18nKey, components = {} }) {
  const { t } = useTranslation();
  const raw = t(i18nKey);
  const parts = [];
  const re = /<(\w+)>([\s\S]*?)<\/\1>/g;
  let last = 0;
  let m;
  let i = 0;
  while ((m = re.exec(raw))) {
    if (m.index > last) parts.push(raw.slice(last, m.index));
    const [full, tag, inner] = m;
    const comp = components[tag];
    parts.push(comp ? <span key={`t${i++}`} className={comp.props.className}>{inner}</span> : full);
    last = m.index + full.length;
  }
  if (last < raw.length) parts.push(raw.slice(last));
  return <>{parts}</>;
}
