import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import ThemeLanguageToggle from "./ThemeLanguageToggle";

function Navbar({ cartCount = 0, user: propUser, onOpenLogin, onLogout }) {
  const auth = useAuth();
  const { t, isRTL } = useLanguage();
  const user = propUser !== undefined ? propUser : auth.user;
  const isAdmin = auth.isAdmin;
  const handleLogout = auth.logout || onLogout;

  return (
    <header className="sticky top-0 z-50 pt-3 pb-2 px-4 transition-all">
      <div className="max-w-6xl mx-auto bg-white/85 dark:bg-[#12151e]/90 backdrop-blur-xl border border-slate-200/90 dark:border-white/10 rounded-3xl px-4 sm:px-6 h-18 flex items-center justify-between gap-3 shadow-sm shadow-slate-200/40 dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-colors duration-300">
        
        {/* 1. شعار واسم المتجر (مستوحى من تصميم Nixtio) */}
        <Link to="/" className="flex items-center gap-3 group cursor-pointer shrink-0">
          <img
            src="/favicon.svg"
            alt="ZAIN"
            className="w-10 h-10 rounded-2xl shadow-md shadow-slate-950/20 group-hover:scale-105 transition-transform duration-200"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-black text-slate-950 dark:text-white text-xl tracking-tight leading-none group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                ZAIN
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/40 text-[10px] font-bold rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{t("brand.badge")}</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-400 font-medium mt-0.5">
              {t("brand.tagline")}
            </p>
          </div>
        </Link>

        {/* 2. شريط الإجراءات: تبديل الثيم واللغة + أزرار السلة والحساب */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          
          {/* زر التبديل المزدوج للثيم (Dark/Light) واللغة (عربي/EN) */}
          <ThemeLanguageToggle />

          <div className="w-[1px] h-6 bg-slate-200 dark:bg-white/10 mx-0.5 sm:mx-1 hidden xs:block"></div>

          {/* زر لوحة التحكم الإدارية للأدمن */}
          {isAdmin && (
            <Link
              to="/admin"
              className="h-10 px-3.5 sm:px-4 bg-slate-950 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 font-bold text-xs rounded-full transition-all flex items-center gap-1.5 active:scale-95 shadow-sm"
              title={t("nav.admin")}
            >
              <span className="text-xs">⚡</span>
              <span className="hidden md:inline">{t("nav.admin")}</span>
            </Link>
          )}

          {/* زر سلة التسوق - كبسولة أنيقة */}
          <Link
            to="/cart"
            className="h-10 px-3 sm:px-4 bg-white dark:bg-[#181c28] hover:bg-slate-50 dark:hover:bg-[#222738] text-slate-900 dark:text-white font-bold text-xs rounded-full transition-all border border-slate-200 dark:border-white/10 shadow-2xs flex items-center gap-2 active:scale-95"
            title={t("nav.cart")}
          >
            <svg
              className="w-4 h-4 text-slate-700 dark:text-slate-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="hidden sm:inline">{t("nav.cart")}</span>
            
            <span
              className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-black flex items-center justify-center transition-all ${
                cartCount > 0
                  ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 shadow-2xs"
                  : "bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400"
              }`}
            >
              {cartCount}
            </span>
          </Link>

          {/* زر المفضلة الدائري */}
          <Link
            to="/profile?tab=favorites"
            className="w-10 h-10 rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-[#181c28] hover:bg-slate-50 dark:hover:bg-[#222738] flex items-center justify-center text-slate-700 dark:text-slate-300 hover:text-red-500 transition shadow-2xs"
            title={t("profile.tabWishlist")}
          >
            <span className="text-sm">❤️</span>
          </Link>

          {/* حالة المستخدم: مسجل دخول vs ضيف */}
          {user ? (
            <div className="flex items-center gap-1.5 px-2 h-10 bg-white dark:bg-[#181c28] rounded-full border border-slate-200 dark:border-white/10 transition-all shadow-2xs">
              <Link
                to="/profile"
                className="flex items-center gap-2 group cursor-pointer"
                title={t("nav.profile")}
              >
                <div className="w-7 h-7 rounded-full bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
                  {user.name ? user.name.charAt(0).toUpperCase() : "👤"}
                </div>
                <div className={`text-start hidden sm:block max-w-[90px]`}>
                  <p className="text-xs font-bold text-slate-900 dark:text-white leading-none truncate">{user.name}</p>
                </div>
              </Link>
              <button
                onClick={handleLogout}
                title={t("nav.logout")}
                className="w-6 h-6 rounded-full text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center transition cursor-pointer"
              >
                <svg className={`w-3.5 h-3.5 ${!isRTL ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="h-10 px-4 sm:px-5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 font-bold text-xs rounded-full transition-all shadow-sm cursor-pointer flex items-center gap-1.5 active:scale-95"
            >
              <span>{t("nav.login")}</span>
              <span className={`transition-transform ${!isRTL ? "" : "rotate-180"}`}>→</span>
            </Link>
          )}

        </div>

      </div>
    </header>
  );
}

export default Navbar;
