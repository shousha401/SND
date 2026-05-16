import { useState, useEffect, useCallback } from "react";
import { getLang, setLang as _setLang, toggleLang as _toggleLang, onLangChange, t, type Lang } from "@/i18n";

export function useI18n() {
  const [lang, setLangState] = useState<Lang>(getLang());

  useEffect(() => {
    return onLangChange(() => setLangState(getLang()));
  }, []);

  const setLang = useCallback((l: Lang) => {
    _setLang(l);
    setLangState(l);
  }, []);

  const toggleLang = useCallback(() => {
    _toggleLang();
    setLangState(getLang());
  }, []);

  return { lang, setLang, toggleLang, t, isRTL: lang === "ar" };
}
