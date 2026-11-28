import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

/**
 * 🛡️ حارس المسارات (Protected Route Guard)
 * وظيفته حماية الصفحات الحساسة ومنع الدخول إليها إلا بالشروط المطلوبة:
 * - requireAdmin: هل الصفحة خاصة بالمدير فقط؟ (مثل /admin)
 * - أو تتطلب مجرد تسجيل دخول (مثل /checkout أو /profile)
 */
export default function ProtectedRoute({ requireAdmin = false, children }) {
  const { isAuthenticated, isAdmin, isLoadingAuth } = useAuth();
  const { isRTL } = useLanguage();

  // 1. في حال جاري فحص جلسة المستخدم
  if (isLoadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-950 dark:border-white/20 dark:border-t-white rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {isRTL ? "جاري التحقق من الصلاحيات والأمان..." : "Verifying credentials..."}
          </p>
        </div>
      </div>
    );
  }

  // 2. إذا كان المسار يتطلب تسجيل دخول والمستخدم غير مسجل
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // 3. إذا كان المسار مخصص للمدير فقط، والمستخدم عميل عادي (Forbidden 403)
  if (requireAdmin && !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent p-4">
        <div className="max-w-md w-full bg-white dark:bg-[#12151e] rounded-[2.5rem] p-8 sm:p-10 border border-slate-200/80 dark:border-white/10 shadow-sm text-center animate-in fade-in zoom-in-95 duration-200">
          <span className="text-5xl block mb-3">⛔</span>
          <h2 className="text-xl font-black text-slate-950 dark:text-white mb-2">
            {isRTL ? "منطقة مخصصة للمدراء فقط" : "Administrator Area Restricted"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
            {isRTL
              ? "عذراً، لا تمتلك صلاحيات الإدارة للوصول إلى لوحة التحكم الإدارية. يرجى تسجيل الدخول بحساب مدير."
              : "Access restricted. You need administrator privileges to view this section."}
          </p>
          <a
            href="/"
            className="inline-block px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold text-xs rounded-full transition shadow-sm"
          >
            {isRTL ? "العودة للمتجر الرئيسي 🛍️" : "Back to Store 🛍️"}
          </a>
        </div>
      </div>
    );
  }

  // 4. الصلاحية مكتملة: اعرض الصفحة المحمية بأمان
  return children ? children : <Outlet />;
}
