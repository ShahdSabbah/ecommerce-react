import { useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function LoginModal({ onClose, onLoginSuccess }) {
  const { login: authLogin, closeLoginModal } = useAuth();
  const { toast } = useToast();
  const handleClose = onClose || closeLoginModal;

  // 1. تحديد النمط: "login" أو "register"
  const [mode, setMode] = useState("login");

  // 2. ذواكر نموذج تسجيل الدخول
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // 3. ذواكر نموذج إنشاء الحساب
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerPasswordConfirm, setRegisterPasswordConfirm] = useState("");
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirm, setShowRegisterConfirm] = useState(false);

  // 4. حالات التحميل والخطأ
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // 5. إرسال تسجيل الدخول
  async function handleLoginSubmit(e) {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await api.post("/login", {
        email: loginEmail,
        password: loginPassword,
      });

      const token = response.data.access_token;
      const userData = response.data.user;

      authLogin(token, userData);
      toast.success(`مرحباً بك مجدداً، ${userData.name}! 👋`);

      if (onLoginSuccess) onLoginSuccess(token, userData);
      handleClose();
    } catch (err) {
      const msg = err.response?.data?.message || "بيانات الدخول غير صحيحة، يرجى المحاولة ثانية";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }

  // 6. إرسال إنشاء الحساب
  async function handleRegisterSubmit(e) {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    if (registerPassword.length < 8) {
      const msg = "كلمة المرور يجب أن تكون 8 أحرف أو أكثر للحفاظ على أمان حسابك.";
      setErrorMessage(msg);
      toast.warning(msg);
      setIsLoading(false);
      return;
    }

    if (registerPassword !== registerPasswordConfirm) {
      const msg = "كلمة المرور وتأكيدها غير متطابقين!";
      setErrorMessage(msg);
      toast.warning(msg);
      setIsLoading(false);
      return;
    }

    try {
      const response = await api.post("/register", {
        name: registerName,
        email: registerEmail,
        password: registerPassword,
        password_confirmation: registerPasswordConfirm,
      });

      const token = response.data.access_token;
      const userData = response.data.user;

      authLogin(token, userData);
      toast.success(`تم إنشاء حسابك بنجاح! أهلاً بك في ZAIN، ${userData.name} 🎉`);

      if (onLoginSuccess) onLoginSuccess(token, userData);
      handleClose();
    } catch (err) {
      const msg = err.response?.data?.message || "حدث خطأ أثناء إنشاء الحساب، قد يكون البريد الإلكتروني مسجلاً مسبقاً";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    // 1. الخلفية المعتمة الشفافة (Backdrop)
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      {/* 2. بطاقة المودال المزدوجة المقسمة إلى نصفين (Split Dual-Pane Card) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-white rounded-[2.5rem] border border-slate-200/90 shadow-2xl overflow-hidden flex flex-col md:flex-row relative animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto"
      >
        {/* زر الإغلاق ✕ الثابت في الزاوية */}
        <button
          onClick={handleClose}
          className="absolute top-5 left-5 z-20 w-9 h-9 rounded-full bg-slate-100/90 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-sm font-bold transition cursor-pointer border border-slate-200/60 shadow-xs"
          title="إغلاق"
        >
          ✕
        </button>

        {/* ============================================================== */}
        {/* النصف الأول: الجانب الداكن بنمط Nixtio Obsidian (#0d0f15) للنموذج */}
        {/* ============================================================== */}
        <div className="w-full md:w-1/2 bg-[#0d0f15] text-white p-7 sm:p-10 flex flex-col justify-between relative order-1">
          <div>
            {/* الشعار والعنوان */}
            <div className="mb-7">
              <div className="flex items-center gap-2 mb-4">
                <img
                  src="/favicon.svg"
                  alt="ZAIN"
                  className="w-9 h-9 rounded-2xl shadow-md border border-slate-800"
                />
                <span className="text-lg font-black text-white tracking-wider">ZAIN</span>
              </div>

              <h2 className="text-2xl font-black text-white tracking-tight mb-1.5">
                {mode === "login" ? "مرحباً بك مجدداً!" : "إنشاء حساب جديد"}
              </h2>
              <p className="text-xs text-slate-400">
                {mode === "login"
                  ? "أدخل بيانات حسابك للمتابعة والتسوق في ZAIN"
                  : "انضم إلينا واستمتع بتجربة تسوق ذكية وفائقة الفخامة"}
              </p>
            </div>

            {/* رسالة الخطأ */}
            {errorMessage && (
              <div className="mb-5 p-3 bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-bold rounded-2xl flex items-center gap-2">
                <span>⚠️</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {/* 1. نموذج تسجيل الدخول */}
            {mode === "login" ? (
              <form onSubmit={handleLoginSubmit} className="space-y-5">
                {/* حقل البريد مع خط سفلي */}
                <div className="relative border-b border-white/20 focus-within:border-white transition-colors pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-sm">✉️</span>
                    <input
                      type="email"
                      required
                      placeholder="البريد الإلكتروني"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full bg-transparent text-white placeholder:text-slate-500 text-xs sm:text-sm font-medium outline-none"
                    />
                  </div>
                </div>

                {/* حقل كلمة المرور */}
                <div className="relative border-b border-white/20 focus-within:border-white transition-colors pb-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1">
                      <span className="text-slate-400 text-sm">🔒</span>
                      <input
                        type={showLoginPassword ? "text" : "password"}
                        required
                        placeholder="كلمة المرور"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full bg-transparent text-white placeholder:text-slate-500 text-xs sm:text-sm font-medium outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="text-slate-400 hover:text-white text-xs transition cursor-pointer"
                    >
                      {showLoginPassword ? "👁️‍🗨️" : "👁️"}
                    </button>
                  </div>
                </div>

                {/* خيار تذكرني */}
                <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded-md bg-white/10 border-white/30 text-slate-950 cursor-pointer accent-white"
                    />
                    <span>تذكرني</span>
                  </label>

                  <a
                    href="#forgot"
                    onClick={(e) => {
                      e.preventDefault();
                      toast.info("يرجى التواصل مع الدعم لاستعادة كلمة المرور.");
                    }}
                    className="text-slate-400 hover:text-white transition"
                  >
                    نسيت كلمة المرور؟
                  </a>
                </div>

                {/* زر الدخول الأبيض الكبسولي */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-white hover:bg-slate-100 active:scale-98 text-slate-950 font-black text-xs uppercase tracking-wider rounded-full transition shadow-md cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin"></div>
                      <span>جاري تسجيل الدخول...</span>
                    </>
                  ) : (
                    <span>تسجيل الدخول</span>
                  )}
                </button>
              </form>
            ) : (
              /* 2. نموذج إنشاء حساب جديد */
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="relative border-b border-white/20 focus-within:border-white transition-colors pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-sm">👤</span>
                    <input
                      type="text"
                      required
                      placeholder="الاسم الكامل"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      className="w-full bg-transparent text-white placeholder:text-slate-500 text-xs sm:text-sm font-medium outline-none"
                    />
                  </div>
                </div>

                <div className="relative border-b border-white/20 focus-within:border-white transition-colors pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-sm">✉️</span>
                    <input
                      type="email"
                      required
                      placeholder="البريد الإلكتروني"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      className="w-full bg-transparent text-white placeholder:text-slate-500 text-xs sm:text-sm font-medium outline-none"
                    />
                  </div>
                </div>

                <div className="relative border-b border-white/20 focus-within:border-white transition-colors pb-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1">
                      <span className="text-slate-400 text-sm">🔒</span>
                      <input
                        type={showRegisterPassword ? "text" : "password"}
                        required
                        placeholder="كلمة المرور (8 أحرف فأكثر)"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        className="w-full bg-transparent text-white placeholder:text-slate-500 text-xs sm:text-sm font-medium outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                      className="text-slate-400 hover:text-white text-xs transition cursor-pointer"
                    >
                      {showRegisterPassword ? "👁️‍🗨️" : "👁️"}
                    </button>
                  </div>
                </div>

                <div className="relative border-b border-white/20 focus-within:border-white transition-colors pb-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1">
                      <span className="text-slate-400 text-sm">🔒</span>
                      <input
                        type={showRegisterConfirm ? "text" : "password"}
                        required
                        placeholder="تأكيد كلمة المرور"
                        value={registerPasswordConfirm}
                        onChange={(e) => setRegisterPasswordConfirm(e.target.value)}
                        className="w-full bg-transparent text-white placeholder:text-slate-500 text-xs sm:text-sm font-medium outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRegisterConfirm(!showRegisterConfirm)}
                      className="text-slate-400 hover:text-white text-xs transition cursor-pointer"
                    >
                      {showRegisterConfirm ? "👁️‍🗨️" : "👁️"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-white hover:bg-slate-100 active:scale-98 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider rounded-full transition shadow-md cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 mt-1"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin"></div>
                      <span>جاري إنشاء الحساب...</span>
                    </>
                  ) : (
                    <span>إنشاء الحساب</span>
                  )}
                </button>
              </form>
            )}

          </div>

          {/* تبديل سريع للموبايل */}
          <div className="mt-6 pt-3 border-t border-white/10 text-center md:hidden">
            <span className="text-xs text-slate-400">
              {mode === "login" ? "ليس لديك حساب؟" : "لديك حساب بالفعل؟"}
            </span>{" "}
            <button
              onClick={() => {
                setErrorMessage(null);
                setMode(mode === "login" ? "register" : "login");
              }}
              className="text-xs font-bold text-white underline cursor-pointer"
            >
              {mode === "login" ? "إنشاء حساب الآن" : "تسجيل الدخول"}
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* النصف الثاني: الجانب الأبيض النقي النظيف للرسومات والتحويل */}
        {/* ============================================================== */}
        <div className="w-full md:w-1/2 bg-white p-7 sm:p-10 flex flex-col items-center justify-center text-center order-2">
          
          {/* الرسمة المتناغمة (SVG Illustration) */}
          <div className="w-40 h-40 sm:w-48 sm:h-48 mb-5 flex items-center justify-center">
            {mode === "login" ? (
              <svg viewBox="0 0 240 240" fill="none" className="w-full h-full drop-shadow-sm">
                <circle cx="120" cy="120" r="95" fill="#f1f5f9" />
                <rect x="75" y="40" width="90" height="160" rx="18" fill="#0d0f15" />
                <rect x="80" y="48" width="80" height="144" rx="14" fill="#ffffff" />
                <circle cx="120" cy="85" r="20" fill="#0d0f15" />
                <circle cx="120" cy="80" r="9" fill="#ffffff" />
                <path d="M107 97c0-7.18 5.82-13 13-13s13 5.82 13 13" fill="#ffffff" />
                <rect x="92" y="115" width="56" height="7" rx="3.5" fill="#e2e8f0" />
                <rect x="92" y="128" width="56" height="7" rx="3.5" fill="#e2e8f0" />
                <rect x="96" y="145" width="48" height="10" rx="5" fill="#0d0f15" />
                <circle cx="55" cy="80" r="16" fill="#e2e8f0" />
                <text x="55" y="85" fontSize="14" textAnchor="middle">🔐</text>
                <circle cx="185" cy="150" r="15" fill="#e2e8f0" />
                <text x="185" y="155" fontSize="13" textAnchor="middle">✨</text>
              </svg>
            ) : (
              <svg viewBox="0 0 240 240" fill="none" className="w-full h-full drop-shadow-sm">
                <circle cx="120" cy="120" r="95" fill="#f1f5f9" />
                <rect x="45" y="60" width="150" height="95" rx="14" fill="#0d0f15" />
                <rect x="50" y="65" width="140" height="85" rx="10" fill="#ffffff" />
                <rect x="110" y="155" width="20" height="25" fill="#334155" />
                <rect x="90" y="180" width="60" height="6" rx="3" fill="#0d0f15" />
                <rect x="60" y="75" width="45" height="60" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
                <circle cx="82" cy="92" r="11" fill="#0d0f15" />
                <circle cx="82" cy="89" r="4.5" fill="#ffffff" />
                <rect x="115" y="75" width="65" height="26" rx="6" fill="#0d0f15" />
                <text x="147" y="92" fontSize="10" textAnchor="middle" fill="#ffffff" fontWeight="bold">NEW USER</text>
                <rect x="115" y="108" width="65" height="10" rx="3" fill="#e2e8f0" />
                <rect x="115" y="122" width="45" height="8" rx="3" fill="#e2e8f0" />
                <circle cx="185" cy="60" r="15" fill="#e2e8f0" />
                <text x="185" y="65" fontSize="13" textAnchor="middle">🎉</text>
              </svg>
            )}
          </div>

          {/* العناوين وزر التحويل */}
          <div className="max-w-xs">
            <h3 className="text-xl font-black text-slate-950 mb-1.5">
              {mode === "login" ? "ليس لديك حساب بعد؟" : "لديك حساب بالفعل؟"}
            </h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              {mode === "login"
                ? "أنشئ حسابك الآن للوصول إلى كافة المزايا وحفظ مشترياتك."
                : "سجل دخولك الآن واستكمل تسوقك والوصول إلى سلتك."}
            </p>

            <button
              onClick={() => {
                setErrorMessage(null);
                setMode(mode === "login" ? "register" : "login");
              }}
              className="px-7 py-3 bg-slate-950 hover:bg-slate-800 active:scale-98 text-white font-black text-xs uppercase tracking-wider rounded-full transition shadow-sm cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>{mode === "login" ? "إنشاء حساب جديد ✨" : "تسجيل الدخول 🔐"}</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}

export default LoginModal;
