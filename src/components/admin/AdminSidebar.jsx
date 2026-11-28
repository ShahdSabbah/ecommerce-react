import { NavLink, Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";

function AdminSidebar({ user, onLogout, isMobileOpen, setIsMobileOpen }) {
  const { t, isRTL } = useLanguage();

  const navItems = [
    { to: "/admin", label: t("admin.overview"), icon: "📊", end: true },
    { to: "/admin/categories", label: t("admin.categories"), icon: "📁" },
    { to: "/admin/products", label: t("admin.products"), icon: "📦" },
    { to: "/admin/orders", label: t("admin.orders"), icon: "🛍️" },
    { to: "/admin/users", label: t("admin.users"), icon: "👥" },
    { to: "/admin/documents", label: t("admin.documents"), icon: "📄" },
  ];

  return (
    <>
      {/* خلفية معتمة للهواتف عند فتح القائمة */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 ${isRTL ? "right-0 border-l" : "left-0 border-r"} h-screen w-72 bg-[#0d0f15] dark:bg-[#07090e] text-slate-200 z-50 flex flex-col justify-between transition-transform duration-300 ease-in-out border-slate-800 dark:border-white/10 shadow-2xl ${
          isMobileOpen
            ? "translate-x-0"
            : isRTL
            ? "translate-x-full lg:translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* 1. شعار لوحة التحكم وعنوانها */}
        <div>
          <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800 dark:border-white/10 bg-[#0d0f15] dark:bg-[#07090e]">
            <div className="flex items-center gap-3">
              <img
                src="/favicon.svg"
                alt="ZAIN"
                className="w-10 h-10 rounded-2xl shadow-md border border-slate-800"
              />
              <div>
                <h1 className="font-black text-white text-lg tracking-tight">ZAIN</h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t("admin.title")} PRO</p>
              </div>
            </div>

            {/* زر إغلاق للموبايل */}
            <button
              onClick={() => setIsMobileOpen(false)}
              className="lg:hidden p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10"
            >
              ✕
            </button>
          </div>

          {/* 2. روابط التنقل الرئيسية */}
          <nav className="p-4 space-y-1.5 overflow-y-auto max-h-[calc(100vh-220px)] scrollbar-none">
            <p className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              {isRTL ? "القائمة الرئيسية" : "Main Navigation"}
            </p>

            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setIsMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-4 py-2.5 rounded-full text-xs font-bold transition-all duration-200 ${
                    isActive
                      ? "bg-white text-slate-950 font-black shadow-md scale-102"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`
                }
              >
                <span className="text-base">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* 3. الجزء السفلي: معلومات المسؤول وزر العودة للمتجر */}
        <div className="p-4 border-t border-slate-800 dark:border-white/10 bg-[#0d0f15] dark:bg-[#07090e] space-y-3">
          
          {/* رابط العودة لواجهة المتجر للزبائن */}
          <Link
            to="/"
            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-full text-xs font-bold transition border border-white/10"
          >
            <span>🏪</span>
            <span>{t("admin.backToStore")}</span>
          </Link>

          {/* بطاقة المستخدم المسجل مع رابط يفتح الملف الشخصي */}
          <div className="flex items-center justify-between p-3 bg-[#161821] dark:bg-[#0f1118] rounded-2xl border border-slate-800 dark:border-white/10">
            <Link
              to="/profile"
              className="flex items-center gap-2.5 overflow-hidden group hover:opacity-90 transition cursor-pointer flex-1"
              title={t("profile.personalInfo")}
            >
              <div className="w-9 h-9 rounded-full bg-white text-slate-950 font-black text-xs flex items-center justify-center shrink-0 transition shadow-xs">
                {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
              </div>
              <div className="overflow-hidden text-start">
                <p className="text-xs font-bold text-white transition truncate">
                  {user?.name || (isRTL ? "مسؤول النظام" : "Admin")}
                </p>
                <span className="inline-block text-[9px] font-extrabold text-slate-300 bg-white/10 px-2 py-0.5 rounded-full border border-white/10">
                  {user?.is_super_admin ? (isRTL ? "مدير عام 👑" : "Super Admin 👑") : (isRTL ? "مسؤول 🛡️" : "Admin 🛡️")}
                </span>
              </div>
            </Link>

            <button
              onClick={onLogout}
              title={t("nav.logout")}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-full transition cursor-pointer shrink-0"
            >
              🚪
            </button>
          </div>

        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
