import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * 🛡️ حارس المسارات (Protected Route Guard)
 * وظيفته حماية الصفحات الحساسة ومنع الدخول إليها إلا بالشروط المطلوبة:
 * - requireAdmin: هل الصفحة خاصة بالمدير فقط؟ (مثل /admin)
 * - أو تتطلب مجرد تسجيل دخول (مثل /checkout أو /profile)
 */
export default function ProtectedRoute({ requireAdmin = false, children }) {
  const { isAuthenticated, isAdmin, isLoadingAuth } = useAuth();

  // 1. في حال جاري فحص جلسة المستخدم
  if (isLoadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-950 rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-slate-500">جاري التحقق من الصلاحيات والأمان...</p>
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
        <div className="max-w-md w-full bg-white rounded-[2.5rem] p-8 sm:p-10 border border-slate-200/80 shadow-sm text-center animate-in fade-in zoom-in-95 duration-200">
          <span className="text-5xl block mb-3">⛔</span>
          <h2 className="text-xl font-black text-slate-950 mb-2">منطقة مخصصة للمدراء فقط</h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            عذراً، لا تمتلك صلاحيات الإدارة للوصول إلى لوحة التحكم الإدارية. يرجى تسجيل الدخول بحساب مدير.
          </p>
          <a
            href="/"
            className="inline-block px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs rounded-full transition shadow-sm"
          >
            العودة للمتجر الرئيسي 🛍️
          </a>
        </div>
      </div>
    );
  }

  // 4. الصلاحية مكتملة: اعرض الصفحة المحمية بأمان
  return children ? children : <Outlet />;
}
