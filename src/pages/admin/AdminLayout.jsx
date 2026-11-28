import { useState } from "react";
import { Outlet, Link } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

function AdminLayout({ user: propUser, token: propToken, onOpenLogin, onLogout: propOnLogout }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const auth = useAuth();
  const { t, isRTL } = useLanguage();

  const user = propUser !== undefined ? propUser : auth.user;
  const token = propToken !== undefined ? propToken : auth.token;
  const handleLogout = auth.logout || propOnLogout;
  const handleOpenLogin = auth.openLoginModal || onOpenLogin;

  if (!token) {
    return (
      <div className="min-h-screen bg-[#0d0f15] flex items-center justify-center p-4">
        <div className="bg-[#161821] border border-slate-800 p-8 sm:p-10 rounded-[2.5rem] max-w-md w-full text-center shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-3xl mx-auto mb-4 text-white">
            🛡️
          </div>
          <h2 className="text-xl font-black text-white mb-2">{isRTL ? "منطقة الإدارة محمية" : "Admin Area Protected"}</h2>
          <p className="text-slate-400 text-xs sm:text-sm mb-8 leading-relaxed max-w-xs mx-auto">
            {isRTL ? "للوصول إلى لوحة تحكم ZAIN وتعديل المنتجات والأقسام والطلبات، يرجى تسجيل الدخول بحساب مسؤول." : "Please sign in with administrator credentials to access store controls."}
          </p>
          <div className="space-y-3">
            <button
              onClick={handleOpenLogin}
              className="w-full py-3.5 bg-white hover:bg-slate-100 text-slate-950 font-black rounded-full text-xs transition shadow-sm cursor-pointer"
            >
              {t("nav.login")} 🔐
            </button>
            <Link
              to="/"
              className="block w-full py-3 bg-white/5 hover:bg-white/10 text-slate-300 font-bold rounded-full text-xs transition text-center border border-white/10"
            >
              {t("admin.backToStore")} 🏪
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-sans text-slate-800 dark:text-slate-100 flex flex-col bg-transparent transition-colors duration-300">
      {/* 1. الشريط الجانبي */}
      <AdminSidebar
        user={user}
        onLogout={handleLogout}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* 2. منطقة المحتوى الرئيسي */}
      <div className={`${isRTL ? "lg:mr-72" : "lg:ml-72"} flex-1 flex flex-col min-w-0 transition-all duration-300`}>
        
        {/* شريط الإدارة العلوي */}
        <AdminNavbar
          user={user}
          setIsMobileOpen={setIsMobileOpen}
        />

        {/* مساحة عرض الشاشات الإدارية الفرعية */}
        <main className="p-6 md:p-8 flex-1 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
