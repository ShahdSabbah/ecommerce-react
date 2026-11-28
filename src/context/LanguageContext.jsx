import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { translations } from "../translations/translations";
import {
  translateCategory,
  translateCategoryDescription,
  getCategoryIcon,
} from "../utils/categoryTranslations";

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem("zain_lang");
      return saved === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("zain_lang", lang);
    } catch (e) {
      console.warn("Could not save language to localStorage:", e);
    }

    const html = document.documentElement;
    html.setAttribute("lang", lang);
    html.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
  }, [lang]);

  const setLang = useCallback((newLang) => {
    if (newLang === "ar" || newLang === "en") {
      setLangState(newLang);
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === "ar" ? "en" : "ar"));
  }, []);

  // دالة t للترجمة الفورية مع دعم الاستبدال الديناميكي مثل t('store.showingCount', { count: 10, total: 50 })
  const t = useCallback(
    (keyPath, paramsOrFallback = null, fallback = "") => {
      let defaultText = typeof paramsOrFallback === "string" ? paramsOrFallback : fallback;
      const params = typeof paramsOrFallback === "object" && paramsOrFallback !== null ? paramsOrFallback : null;

      const keys = keyPath.split(".");
      let current = translations[lang];

      for (const k of keys) {
        if (current && typeof current === "object" && k in current) {
          current = current[k];
        } else {
          // Fallback to other language or default
          let fallbackObj = translations[lang === "ar" ? "en" : "ar"];
          for (const fbKey of keys) {
            if (fallbackObj && typeof fallbackObj === "object" && fbKey in fallbackObj) {
              fallbackObj = fallbackObj[fbKey];
            } else {
              fallbackObj = null;
              break;
            }
          }
          current = defaultText || fallbackObj || keyPath;
          break;
        }
      }

      if (typeof current !== "string") {
        return defaultText || keyPath;
      }

      let result = current;
      if (params) {
        for (const [pKey, pVal] of Object.entries(params)) {
          result = result.replace(new RegExp(`\\{${pKey}\\}`, "g"), String(pVal));
        }
      }

      return result;
    },
    [lang]
  );

  const isRTL = lang === "ar";

  const translateCat = useCallback(
    (name, overrideLang) => translateCategory(name, overrideLang || lang),
    [lang]
  );

  const translateCatDesc = useCallback(
    (desc, name, overrideLang) => translateCategoryDescription(desc, name, overrideLang || lang),
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isRTL,
        toggleLang,
        setLang,
        t,
        translateCategory: translateCat,
        translateCategoryDescription: translateCatDesc,
        getCategoryIcon,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

export default LanguageContext;
