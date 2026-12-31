'use client';

import { useEffect } from 'react';

/**
 * Sets <html lang> on the client for the active locale. The static root layout
 * emits lang="en"; this keeps the attribute in sync per language route.
 */
export function LangSetter({ lang }: { lang: string }) {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}
