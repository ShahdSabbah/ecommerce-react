import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";

export default function ThemeLanguageToggle({ showLabels = false }) {
  const { isDark, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();

  return (
    <div className="flex items-center gap-1 bg-[#f1f5f9] dark:bg-[#181c28] p-1 rounded-full border border-slate-200/90 dark:border-white/10 shadow-2xs">
      {/* 1. زر تبديل الوضع الليلي / النهاري */}
      <button
        type="button"
        onClick={toggleTheme}
        title={isDark ? t("nav.lightMode") : t("nav.darkMode")}
        aria-label="Toggle Theme"
        className="w-8 h-8 rounded-full hover:bg-white dark:hover:bg-[#222738] text-slate-700 dark:text-slate-300 flex items-center justify-center transition-all duration-300 cursor-pointer active:scale-90"
      >
        <span
          className={`inline-block transform transition-transform duration-500 ${
            isDark ? "rotate-[360deg] text-amber-300 scale-105" : "rotate-0 text-slate-700 scale-100"
          }`}
        >
          {isDark ? (
            <svg className="w-4 h-4 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-4 h-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </span>
      </button>

      {/* فاصل داخلي ناعم */}
      <div className="w-[1px] h-4 bg-slate-200 dark:bg-white/10"></div>

      {/* 2. زر تبديل اللغة */}
      <button
        type="button"
        onClick={toggleLang}
        title={lang === "ar" ? "Switch to English" : "التحويل للغة العربية"}
        aria-label="Switch Language"
        className="h-8 px-2.5 rounded-full hover:bg-white dark:hover:bg-[#222738] text-slate-800 dark:text-slate-200 font-black text-xs transition cursor-pointer active:scale-95 flex items-center gap-1"
      >
        <span className="text-[10px] opacity-60">🌐</span>
        <span className="font-bold">{lang === "ar" ? "EN" : "عربي"}</span>
      </button>
    </div>
  );
}
