import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";

function AuthPage({ initialMode = "login" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login: authLogin, user, token } = useAuth();
  const { toast } = useToast();
  const { t, isRTL } = useLanguage();

  const [mode, setMode] = useState(() => {
    if (location.pathname === "/register") return "register";
    return initialMode;
  });

  useEffect(() => {
    if (location.pathname === "/register") {
      setMode("register");
    } else if (location.pathname === "/login") {
      setMode("login");
    }
  }, [location.pathname]);

  useEffect(() => {
    if (token && user) {
      navigate("/", { replace: true });
    }
  }, [token, user, navigate]);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerPasswordConfirm, setRegisterPasswordConfirm] = useState("");
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirm, setShowRegisterConfirm] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  function switchMode(newMode) {
    setErrorMessage(null);
    setMode(newMode);
    if (newMode === "register") {
      navigate("/register", { replace: true });
    } else {
      navigate("/login", { replace: true });
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await api.post("/login", {
        email: loginEmail,
        password: loginPassword,
      });

      const authToken = response.data.access_token;
      const userData = response.data.user;

      authLogin(authToken, userData);
      toast.success(isRTL ? `مرحباً بك مجدداً، ${userData.name}! 👋` : `Welcome back, ${userData.name}! 👋`);

      const returnUrl = location.state?.from || "/";
      navigate(returnUrl, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || (isRTL ? "بيانات الدخول غير صحيحة، يرجى التحقق من البريد وكلمة المرور" : "Invalid email or password");
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    if (registerPassword.length < 8) {
      const msg = isRTL ? "كلمة المرور يجب أن تكون 8 أحرف أو أكثر للحفاظ على أمان حسابك." : "Password must be at least 8 characters.";
      setErrorMessage(msg);
      toast.warning(msg);
      setIsLoading(false);
      return;
    }

    if (registerPassword !== registerPasswordConfirm) {
      const msg = t("auth.errorPasswordMatch");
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

      const authToken = response.data.access_token;
      const userData = response.data.user;

      authLogin(authToken, userData);
      toast.success(isRTL ? `تم إنشاء حسابك بنجاح! أهلاً بك في ZAIN، ${userData.name} 🎉` : `Account created! Welcome to ZAIN, ${userData.name} 🎉`);

      navigate("/", { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || (isRTL ? "حدث خطأ أثناء إنشاء الحساب، قد يكون البريد الإلكتروني مسجلاً مسبقاً" : "Failed to create account");
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-[85vh] flex items-center justify-center px-4 py-12 transition-colors duration-300">
      
      {/* 🖤 الحاوية المزدوجة المقسمة إلى نصفين (Split Dual-Pane Card) بأسلوب Nixtio الفاخر */}
      <div className="w-full max-w-4xl bg-white dark:bg-[#12151e] rounded-[2.5rem] border border-slate-200/90 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col md:flex-row transition-all duration-300">
        
        {/* ============================================================== */}
        {/* النصف الأول: الجانب الداكن بنمط Nixtio Obsidian للنموذج */}
        {/* ============================================================== */}
        <div className="w-full md:w-1/2 bg-[#0d0f15] dark:bg-[#07090e] text-white p-8 sm:p-12 flex flex-col justify-between relative order-1 transition-colors duration-300">
          
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>

          <div>
            {/* الشعار والعنوان الترحيبي */}
            <div className="mb-8">
              <Link to="/" className="inline-flex items-center gap-2 mb-6 group">
                <img
                  src="/favicon.svg"
                  alt="ZAIN"
                  className="w-10 h-10 rounded-2xl shadow-md border border-slate-800 group-hover:scale-105 transition"
                />
                <span className="text-xl font-black text-white tracking-wider">ZAIN</span>
              </Link>

              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-2">
                {mode === "login" ? t("auth.welcomeBack") : t("auth.createAccount")}
              </h1>
              <p className="text-xs text-slate-400 leading-relaxed">
                {mode === "login" ? t("auth.loginDesc") : t("auth.registerDesc")}
              </p>
            </div>

            {/* رسالة الخطأ */}
            {errorMessage && (
              <div className="mb-6 p-3.5 bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-bold rounded-2xl flex items-center gap-2 animate-in fade-in">
                <span>⚠️</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {/* 1. نموذج تسجيل الدخول */}
            {mode === "login" ? (
              <form onSubmit={handleLoginSubmit} className="space-y-6">
                
                {/* حقل البريد */}
                <div className="relative border-b border-white/20 focus-within:border-white transition-colors pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-sm">✉️</span>
                    <input
                      type="email"
                      required
                      placeholder={t("auth.email")}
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
                        placeholder={t("auth.password")}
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
                      className="w-4 h-4 rounded-md bg-white/10 border-white/30 text-slate-950 focus:ring-0 cursor-pointer accent-white"
                    />
                    <span>{t("auth.rememberMe")}</span>
                  </label>

                  <a
                    href="#forgot"
                    onClick={(e) => {
                      e.preventDefault();
                      toast.info(isRTL ? "يرجى التواصل مع خدمة العملاء لاستعادة كلمة المرور." : "Please contact customer support to reset password.");
                    }}
                    className="text-slate-400 hover:text-white transition"
                  >
                    {t("auth.forgotPassword")}
                  </a>
                </div>

                {/* زر الدخول ككبسولة بيضاء عريضة */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-[#e2e8f0] hover:bg-[#cbd5e1] active:scale-98 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider rounded-full transition shadow-md cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin"></div>
                      <span>{t("common.loading")}</span>
                    </>
                  ) : (
                    <span>{t("auth.loginBtn")}</span>
                  )}
                </button>
              </form>
            ) : (
              /* 2. نموذج إنشاء حساب جديد */
              <form onSubmit={handleRegisterSubmit} className="space-y-5">
                
                {/* حقل الاسم الكامل */}
                <div className="relative border-b border-white/20 focus-within:border-white transition-colors pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-sm">👤</span>
                    <input
                      type="text"
                      required
                      placeholder={t("auth.name")}
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      className="w-full bg-transparent text-white placeholder:text-slate-500 text-xs sm:text-sm font-medium outline-none"
                    />
                  </div>
                </div>

                {/* حقل البريد الإلكتروني */}
                <div className="relative border-b border-white/20 focus-within:border-white transition-colors pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-sm">✉️</span>
                    <input
                      type="email"
                      required
                      placeholder={t("auth.email")}
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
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
                        type={showRegisterPassword ? "text" : "password"}
                        required
                        placeholder={`${t("auth.password")} (8+)`}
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

                {/* حقل تأكيد كلمة المرور */}
                <div className="relative border-b border-white/20 focus-within:border-white transition-colors pb-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1">
                      <span className="text-slate-400 text-sm">🔒</span>
                      <input
                        type={showRegisterConfirm ? "text" : "password"}
                        required
                        placeholder={t("auth.confirmPassword")}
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

                {/* زر إنشاء الحساب ككبسولة بيضاء */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-[#e2e8f0] hover:bg-[#cbd5e1] active:scale-98 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider rounded-full transition shadow-md cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin"></div>
                      <span>{t("common.loading")}</span>
                    </>
                  ) : (
                    <span>{t("auth.registerBtn")}</span>
                  )}
                </button>
              </form>
            )}

          </div>

          {/* تبديل سريع في الموبايل */}
          <div className="mt-8 pt-4 border-t border-white/10 text-center md:hidden">
            <span className="text-xs text-slate-400">
              {mode === "login" ? t("auth.noAccountText") : t("auth.haveAccountText")}
            </span>{" "}
            <button
              onClick={() => switchMode(mode === "login" ? "register" : "login")}
              className="text-xs font-bold text-white underline cursor-pointer"
            >
              {mode === "login" ? t("auth.registerNow") : t("auth.loginNow")}
            </button>
          </div>

        </div>

        {/* ============================================================== */}
        {/* النصف الثاني: الجانب المقابل للرسومات والتحويل */}
        {/* ============================================================== */}
        <div className="w-full md:w-1/2 bg-white dark:bg-[#141824] p-8 sm:p-12 flex flex-col items-center justify-center text-center order-2 border-s border-transparent dark:border-white/10 transition-colors duration-300">
          
          {/* الرسمة المتناغمة (SVG Illustration) */}
          <div className="w-48 h-48 sm:w-56 sm:h-56 mb-6 flex items-center justify-center">
            {mode === "login" ? (
              <svg viewBox="0 0 240 240" fill="none" className="w-full h-full drop-shadow-md">
                <circle cx="120" cy="120" r="100" fill="#f1f5f9" className="dark:fill-[#1e2333]" />
                <rect x="75" y="35" width="90" height="170" rx="18" fill="#0d0f15" />
                <rect x="80" y="45" width="80" height="150" rx="14" fill="#ffffff" />
                <rect x="105" y="40" width="30" height="4" rx="2" fill="#334155" />
                <circle cx="120" cy="85" r="22" fill="#0d0f15" />
                <circle cx="120" cy="80" r="10" fill="#ffffff" />
                <path d="M106 98c0-7.732 6.268-14 14-14s14 6.268 14 14" fill="#ffffff" />
                <rect x="92" y="118" width="56" height="8" rx="4" fill="#e2e8f0" />
                <rect x="92" y="132" width="56" height="8" rx="4" fill="#e2e8f0" />
                <circle cx="100" cy="136" r="2" fill="#0d0f15" />
                <circle cx="108" cy="136" r="2" fill="#0d0f15" />
                <circle cx="116" cy="136" r="2" fill="#0d0f15" />
                <circle cx="124" cy="136" r="2" fill="#0d0f15" />
                <rect x="96" y="148" width="48" height="10" rx="5" fill="#0d0f15" />
                <circle cx="55" cy="80" r="18" fill="#e2e8f0" className="dark:fill-[#2d3748]" />
                <text x="55" y="85" fontSize="16" textAnchor="middle" fill="#0d0f15">🔐</text>
                <circle cx="185" cy="150" r="16" fill="#e2e8f0" className="dark:fill-[#2d3748]" />
                <text x="185" y="155" fontSize="14" textAnchor="middle">✨</text>
              </svg>
            ) : (
              <svg viewBox="0 0 240 240" fill="none" className="w-full h-full drop-shadow-md">
                <circle cx="120" cy="120" r="100" fill="#f1f5f9" className="dark:fill-[#1e2333]" />
                <rect x="45" y="55" width="150" height="100" rx="14" fill="#0d0f15" />
                <rect x="50" y="60" width="140" height="90" rx="10" fill="#ffffff" />
                <rect x="110" y="155" width="20" height="25" fill="#334155" />
                <rect x="90" y="180" width="60" height="6" rx="3" fill="#0d0f15" />
                <rect x="60" y="72" width="45" height="65" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
                <circle cx="82" cy="90" r="12" fill="#0d0f15" />
                <circle cx="82" cy="87" r="5" fill="#ffffff" />
                <rect x="68" y="110" width="30" height="4" rx="2" fill="#0d0f15" />
                <rect x="72" y="118" width="20" height="3" rx="1.5" fill="#94a3b8" />
                <rect x="115" y="72" width="65" height="28" rx="6" fill="#0d0f15" />
                <text x="147" y="90" fontSize="11" textAnchor="middle" fill="#ffffff" fontWeight="bold">NEW USER</text>
                <rect x="115" y="106" width="65" height="12" rx="4" fill="#e2e8f0" />
                <rect x="115" y="122" width="45" height="10" rx="4" fill="#e2e8f0" />
                <circle cx="185" cy="55" r="16" fill="#e2e8f0" className="dark:fill-[#2d3748]" />
                <text x="185" y="60" fontSize="14" textAnchor="middle">🎉</text>
              </svg>
            )}
          </div>

          {/* العناوين والزر التفاعلي للتبديل */}
          <div className="max-w-xs">
            <h2 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white mb-2">
              {mode === "login" ? t("auth.noAccountText") : t("auth.haveAccountText")}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
              {mode === "login" ? t("auth.registerDesc") : t("auth.loginDesc")}
            </p>

            {/* الزر الكبسولي لتبديل الصفحة */}
            <button
              onClick={() => switchMode(mode === "login" ? "register" : "login")}
              className="px-8 py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] active:scale-98 font-black text-xs uppercase tracking-wider rounded-full transition shadow-md cursor-pointer inline-flex items-center gap-2"
            >
              <span>{mode === "login" ? `${t("auth.registerNow")} ✨` : `${t("auth.loginNow")} 🔐`}</span>
            </button>
          </div>

        </div>

      </div>

    </main>
  );
}

export default AuthPage;
