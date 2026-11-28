import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";

export default function ThemeLanguageToggle({ showLabels = false, compact = false }) {
  const { theme, isDark, toggleTheme } = useTheme();
  const { lang, isRTL, toggleLang, t } = useLanguage();

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {/* 1. زر تبديل الوضع الليلي / النهاري (Dark / Light Theme Toggle) */}
      <button
        type="button"
        onClick={toggleTheme}
        title={isDark ? t("nav.lightMode") : t("nav.darkMode")}
        aria-label="Toggle Theme"
        className={`relative inline-flex items-center justify-center rounded-full transition-all duration-300 cursor-pointer active:scale-90 border ${
          compact ? "w-8 h-8 text-xs" : "w-10 h-10 text-sm"
        } ${
          isDark
            ? "bg-[#181c28] border-white/10 text-amber-300 hover:bg-[#202536] shadow-sm shadow-amber-500/10"
            : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-950 shadow-2xs"
        }`}
      >
        <span
          className={`inline-block transform transition-transform duration-500 ${
            isDark ? "rotate-[360deg] scale-110" : "rotate-0 scale-100"
          }`}
        >
          {isDark ? (
            // أيقونة شمس مضيئة للوضع الليلي
            <svg className="w-4 h-4 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            // أيقونة هلال للقمر للوضع النهاري
            <svg className="w-4 h-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </span>
        {showLabels && (
          <span className="text-xs font-bold mr-1.5 ml-1.5">
            {isDark ? t("nav.lightMode") : t("nav.darkMode")}
          </span>
        )}
      </button>

      {/* 2. زر تبديل اللغة (عربي / English Language Switcher) */}
      <button
        type="button"
        onClick={toggleLang}
        title={lang === "ar" ? "Switch to English" : "التحويل للغة العربية"}
        aria-label="Switch Language"
        className={`inline-flex items-center justify-center font-black rounded-full transition-all duration-200 cursor-pointer active:scale-95 border ${
          compact ? "h-8 px-2.5 text-[11px]" : "h-10 px-3 text-xs"
        } ${
          isDark
            ? "bg-[#181c28] border-white/10 text-white hover:bg-[#202536] hover:border-white/20 shadow-sm"
            : "bg-white border-slate-200 text-slate-900 hover:bg-slate-50 shadow-2xs"
        }`}
      >
        <span className="flex items-center gap-1">
          <span className="opacity-60 text-[10px]">🌐</span>
          <span className="tracking-wide uppercase font-bold">{lang === "ar" ? "EN" : "عربي"}</span>
        </span>
      </button>
    </div>
  );
}
