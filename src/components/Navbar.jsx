import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import ThemeLanguageToggle from "./ThemeLanguageToggle";

function Navbar({ cartCount = 0, user: propUser, onLogout }) {
  const auth = useAuth();
  const { t, isRTL } = useLanguage();
  const user = propUser !== undefined ? propUser : auth.user;
  const isAdmin = auth.isAdmin;
  const handleLogout = auth.logout || onLogout;

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // إغلاق القائمة المنسدلة تلقائياً عند النقر خارجها
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 pt-3 pb-2 px-4 transition-all">
      <div className="max-w-6xl mx-auto bg-white/85 dark:bg-[#12151e]/90 backdrop-blur-xl border border-slate-200/90 dark:border-white/10 rounded-3xl px-4 sm:px-6 h-18 flex items-center justify-between gap-3 shadow-sm shadow-slate-200/40 dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-colors duration-300">
        
        {/* 1. شعار واسم المتجر بنمط نكستيو النظيف المينيمال */}
        <Link to="/" className="flex items-center gap-3 group cursor-pointer shrink-0">
          <img
            src="/favicon.svg"
            alt="ZAIN"
            className="w-9 h-9 rounded-2xl shadow-sm shadow-slate-950/20 group-hover:scale-105 transition-transform duration-200"
          />
          <div className="flex items-center gap-2">
            <span className="font-black text-slate-950 dark:text-white text-xl tracking-tight leading-none group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              ZAIN
            </span>
            <span
              className="w-2 h-2 rounded-full bg-emerald-500 shadow-xs shadow-emerald-500/60 animate-pulse"
              title={t("brand.badge")}
            ></span>
          </div>
        </Link>

        {/* 2. شريط الإجراءات: متناسق ومريح بدون أي زحمة */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* كبسولة التبديل المزدوج للثيم واللغة */}
          <ThemeLanguageToggle />

          {/* فاصل رأسي هادئ */}
          <div className="w-[1px] h-5 bg-slate-200 dark:bg-white/10 hidden xs:block"></div>

          {/* زر سلة التسوق - كبسولة أنيقة وذكية بلون لؤلؤي هادئ */}
          <Link
            to="/cart"
            className="h-10 px-3.5 bg-[#f1f5f9] dark:bg-[#181c28] hover:bg-[#e2e8f0] dark:hover:bg-[#202538] text-slate-900 dark:text-white rounded-full border border-slate-200/90 dark:border-white/10 shadow-2xs flex items-center gap-2 transition-all cursor-pointer active:scale-95"
            title={t("nav.cart")}
          >
            <svg
              className="w-4 h-4 text-slate-700 dark:text-slate-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <span
              className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-black flex items-center justify-center transition-all ${
                cartCount > 0
                  ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950"
                  : "bg-slate-200/80 dark:bg-white/15 text-slate-600 dark:text-slate-400"
              }`}
            >
              {cartCount}
            </span>
          </Link>

          {/* حالة المستخدم: كبسولة البروفايل بالقائمة المنسدلة vs زر الدخول */}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 h-10 ps-1.5 pe-3 bg-[#f1f5f9] dark:bg-[#181c28] hover:bg-[#e2e8f0] dark:hover:bg-[#202538] rounded-full border border-slate-200/90 dark:border-white/10 transition shadow-2xs cursor-pointer active:scale-95"
                title={user.name}
              >
                <div className="w-7 h-7 rounded-full bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
                  {user.name ? user.name.charAt(0).toUpperCase() : "👤"}
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-white max-w-[75px] sm:max-w-[110px] truncate hidden xs:inline">
                  {user.name}
                </span>
                <svg
                  className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* القائمة المنسدلة للبروفايل بأسلوب Nixtio الفاخر */}
              {isDropdownOpen && (
                <div
                  className={`absolute top-full mt-2.5 ${isRTL ? "left-0" : "right-0"} w-52 bg-white dark:bg-[#141824] rounded-2xl p-2 border border-slate-200/90 dark:border-white/10 shadow-xl dark:shadow-[0_15px_35px_rgba(0,0,0,0.6)] animate-in fade-in zoom-in-95 duration-150 z-50`}
                >
                  {/* رأس القائمة */}
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-white/10 mb-1">
                    <p className="text-xs font-black text-slate-950 dark:text-white truncate">{user.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                  </div>

                  {/* الروابط */}
                  <Link
                    to="/profile"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition"
                  >
                    <span>👤</span>
                    <span>{t("nav.profile")}</span>
                  </Link>

                  <Link
                    to="/profile?tab=orders"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition"
                  >
                    <span>📦</span>
                    <span>{t("profile.tabOrders")}</span>
                  </Link>

                  <Link
                    to="/profile?tab=favorites"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition"
                  >
                    <span>❤️</span>
                    <span>{t("profile.tabWishlist")}</span>
                  </Link>

                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition"
                    >
                      <span>⚡</span>
                      <span>{t("nav.admin")}</span>
                    </Link>
                  )}

                  <div className="border-t border-slate-100 dark:border-white/10 my-1"></div>

                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer text-start"
                  >
                    <span>🚪</span>
                    <span>{t("nav.logout")}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="h-10 px-4 sm:px-5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#d0d8e4] font-bold text-xs rounded-full transition-all shadow-sm cursor-pointer flex items-center gap-1.5 active:scale-95"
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
