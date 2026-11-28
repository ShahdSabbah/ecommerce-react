import { createContext, useContext, useState, useCallback } from "react";
import { useLanguage } from "./LanguageContext";
import { translateToastMessage } from "../utils/toastTranslations";

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  
  let currentLang = "ar";
  try {
    const langCtx = useLanguage();
    if (langCtx && langCtx.lang) {
      currentLang = langCtx.lang;
    }
  } catch {
    currentLang = typeof window !== "undefined" && localStorage.getItem("zain_lang") === "en" ? "en" : "ar";
  }

  // دالة حذف التوست بمعرفه
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // دالة إظهار التوست مع مؤقت تلقائي للاختفاء ودعم الترجمة التلقائية
  const showToast = useCallback(
    (message, type = "success", duration = 3000) => {
      const activeLang = typeof window !== "undefined" && localStorage.getItem("zain_lang") === "en" ? "en" : currentLang;
      const finalMessage = translateToastMessage(message, activeLang);
      const id = Date.now() + Math.random();
      const newToast = { id, message: finalMessage, type };

      setToasts((prev) => [...prev, newToast]);

      // مؤقت اختفاء ذاتي بعد المدة المحددة (3 ثوانٍ افتراضياً)
      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast, currentLang]
  );

  // اختصارات مريحة وسريعة الاستخدام
  const toast = {
    success: (msg, duration) => showToast(msg, "success", duration),
    error: (msg, duration) => showToast(msg, "error", duration),
    warning: (msg, duration) => showToast(msg, "warning", duration),
    info: (msg, duration) => showToast(msg, "info", duration),
  };

  // إعدادات الألوان والأيقونات بحسب نوع التنبيه
  const typeStyles = {
    success: {
      bg: "bg-emerald-600/95 text-white shadow-emerald-600/25 border-emerald-500",
      icon: "🎉",
    },
    error: {
      bg: "bg-red-600/95 text-white shadow-red-600/25 border-red-500",
      icon: "⚠️",
    },
    warning: {
      bg: "bg-amber-500/95 text-white shadow-amber-500/25 border-amber-400",
      icon: "🔔",
    },
    info: {
      bg: "bg-slate-950/95 text-white shadow-slate-950/25 border-slate-800",
      icon: "ℹ️",
    },
  };

  return (
    <ToastContext.Provider value={{ toast, showToast, removeToast }}>
      {children}

      {/* 🚀 الحاوية العائمة للكبسولات أعلى منتصف الشاشة */}
      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2.5 pointer-events-none w-full max-w-md px-4">
        {toasts.map((t) => {
          const style = typeStyles[t.type] || typeStyles.info;
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center justify-between gap-3 px-5 py-3 rounded-full backdrop-blur-md border shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-top-4 ${style.bg} w-full`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-base shrink-0">{style.icon}</span>
                <p className="text-xs font-bold leading-relaxed truncate">{t.message}</p>
              </div>

              <button
                onClick={() => removeToast(t.id)}
                className="text-white/80 hover:text-white text-xs font-bold p-1 shrink-0 cursor-pointer transition"
                title="إغلاق التنبيه"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

// الصنارة المخصصة (Custom Hook) لسحب التوست واستدعائه بكلمة واحدة
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
