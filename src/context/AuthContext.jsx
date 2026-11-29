import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

/**
 * 1. إنشاء الخزان المركزي للمستخدم (The Context)
 * هذا هو "الراوتر أو القناة الصوتية" التي ستشترك فيها الصفحات.
 */
const AuthContext = createContext();

/**
 * 2. المكون الموزّع للبث (The Provider)
 * هو المظلة التي تلف الموقع، ويحفظ الذواكر في قلبه ويبثها للجميع عبر {children}.
 */
export function AuthProvider({ children }) {
  // ذاكرة التوكن: نقرأها أول ما يفتح الموقع من localStorage
  const [token, setToken] = useState(() => {
    return localStorage.getItem("auth_token") || null;
  });

  // ذاكرة بيانات المستخدم: نقرأها ككائن JSON مخزن أو null
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user_profile");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // ذاكرة لمعرفة هل ما زلنا نتأكد من التوكن مع السيرفر؟
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);

  // نافذة تسجيل الدخول المنبثقة: نتحكم بفتحها وإغلاقها من أي مكان بالمتجر!
  const [showLoginModal, setShowLoginModal] = useState(false);

  // دالة تسجيل الدخول الناجح
  function login(newToken, userData) {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem("auth_token", newToken);
    if (userData) {
      localStorage.setItem("user_profile", JSON.stringify(userData));
    }
    setShowLoginModal(false); // إغلاق المودال تلقائياً عند النجاح
  }

  // دالة تسجيل الخروج الرسمية
  async function logout() {
    try {
      if (token) {
        // إبلاغ لارافيل بإلغاء التوكن من قاعدة البيانات
        await api.post("/logout");
      }
    } catch (err) {
      console.error("خطأ أثناء تسجيل الخروج من السيرفر:", err);
    } finally {
      // تنظيف كامل للذاكرة والـ localStorage محلياً
      setToken(null);
      setUser(null);
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_profile");
      localStorage.removeItem("cart_count");
    }
  }

  // دالة تحديث بيانات المستخدم (عند تعديل اسمه أو إيميله في البروفايل)
  function updateUser(updatedUserData) {
    setUser(updatedUserData);
    localStorage.setItem("user_profile", JSON.stringify(updatedUserData));
  }

  // قيم مساعدة ذكية مشتقة تلقائياً
  const isAuthenticated = !!token && !!user;
  const isSuperAdmin = !!(
    user && (
      user.is_super_admin || 
      user.role === "super-admin" || 
      user.roles?.some(r => (typeof r === "string" ? r : r.name) === "super-admin")
    )
  );
  const isAdmin = user && (user.role === "admin" || user.is_super_admin || isSuperAdmin || user.roles?.some(r => ["admin", "super-admin", "category-manager"].includes(typeof r === "string" ? r : r.name)));

  // حقيبة البيانات التي سنبثها في الفضاء لكل المتجر
  const value = {
    user,
    token,
    isAuthenticated,
    isAdmin,
    isSuperAdmin,
    isLoadingAuth,
    showLoginModal,
    setShowLoginModal,
    openLoginModal: () => setShowLoginModal(true),
    closeLoginModal: () => setShowLoginModal(false),
    login,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * 3. الحنفية السحرية (Custom Hook)
 * بدلاً من أن تكتب الصفحات useContext(AuthContext) في كل مكان،
 * تصبح قادرة على استدعاء useAuth() بكلمة واحدة!
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
