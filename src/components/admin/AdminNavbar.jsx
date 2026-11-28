import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import ThemeLanguageToggle from "../ThemeLanguageToggle";

function AdminNavbar({ user, setIsMobileOpen }) {
  const { t, isRTL } = useLanguage();

  return (
    <header className="h-20 bg-white/80 dark:bg-[#12151e]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10 sticky top-0 z-30 px-6 flex items-center justify-between transition-colors duration-300">
      
      {/* الجانب الأيمن: زر الهامبرغر للموبايل + ترحيب المسؤول */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl transition"
          aria-label="Open Menu"
        >
          <span className="text-xl">☰</span>
        </button>

        {/* رابط الترحيب ينقل لصفحة البروفايل */}
        <Link to="/profile" className="group" title={t("profile.personalInfo")}>
          <h2 className="text-base sm:text-lg font-black text-slate-950 dark:text-white group-hover:text-slate-700 dark:group-hover:text-slate-300 transition flex items-center gap-1.5">
            <span>{isRTL ? `مرحباً بك، ${user?.name || "المسؤول"}` : `Welcome, ${user?.name || "Admin"}`}</span>
            <span className="text-sm">👋</span>
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-400 group-hover:text-slate-500 transition">
            {t("admin.subtitle")}
          </p>
        </Link>
      </div>

      {/* الجانب الأيسر: تبديل الثيم واللغة + شارة الحالة + زر البروفايل + زر المتجر */}
      <div className="flex items-center gap-2 sm:gap-3">
        
        {/* زر التبديل المزدوج للثيم واللغة */}
        <ThemeLanguageToggle compact={true} />

        {/* شارة حالة المتجر */}
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/40 rounded-full text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>{isRTL ? "المتجر متاح للزبائن" : "Store Online"}</span>
        </div>

        {/* زر الانتقال إلى البروفايل */}
        <Link
          to="/profile"
          className="flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-[#181c28] hover:bg-slate-100 dark:hover:bg-[#202536] text-slate-800 dark:text-white text-xs font-bold rounded-full transition border border-slate-200/80 dark:border-white/10 shadow-xs"
          title={t("profile.personalInfo")}
        >
          <span>👤</span>
          <span className="hidden md:inline">{t("nav.profile")}</span>
        </Link>

        {/* زر الانتقال لواجهة المتجر ككبسولة سوداء ناعمة */}
        <Link
          to="/"
          className="flex items-center gap-2 px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] text-xs font-bold rounded-full transition shadow-xs active:scale-95"
          title={t("admin.backToStore")}
        >
          <span>🏪</span>
          <span className="hidden sm:inline">{t("nav.store")}</span>
        </Link>
      </div>

    </header>
  );
}

export default AdminNavbar;
