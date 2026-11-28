import { useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";

function LoginModal({ onClose, onLoginSuccess }) {
  const { login: authLogin, closeLoginModal } = useAuth();
  const { toast } = useToast();
  const { t, isRTL } = useLanguage();
  const handleClose = onClose || closeLoginModal;

  const [mode, setMode] = useState("login");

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
      toast.success(isRTL ? `مرحباً بك مجدداً، ${userData.name}! 👋` : `Welcome back, ${userData.name}! 👋`);

      if (onLoginSuccess) onLoginSuccess(token, userData);
      handleClose();
    } catch (err) {
      const msg = err.response?.data?.message || (isRTL ? "بيانات الدخول غير صحيحة، يرجى المحاولة ثانية" : "Invalid login credentials");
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

      const token = response.data.access_token;
      const userData = response.data.user;

      authLogin(token, userData);
      toast.success(isRTL ? `تم إنشاء حسابك بنجاح! أهلاً بك في ZAIN، ${userData.name} 🎉` : `Account created! Welcome, ${userData.name} 🎉`);

      if (onLoginSuccess) onLoginSuccess(token, userData);
      handleClose();
    } catch (err) {
      const msg = err.response?.data?.message || (isRTL ? "حدث خطأ أثناء إنشاء الحساب، قد يكون البريد مسجلاً مسبقاً" : "Failed to create account");
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      
      {/* الحاوية المنقسمة المزدوجة بأسلوب Nixtio */}
      <div className="relative w-full max-w-3xl bg-white dark:bg-[#12151e] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row border border-slate-200/90 dark:border-white/10 animate-in zoom-in-95 duration-200">
        
        {/* زر الإغلاق الأنيق */}
        <button
          onClick={handleClose}
          className={`absolute top-4 ${isRTL ? "left-4" : "right-4"} z-20 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center text-xs transition cursor-pointer`}
          title={t("common.close")}
        >
          ✕
        </button>

        {/* النصف الأول: الجانب الداكن بنمط Nixtio للنموذج */}
        <div className="w-full md:w-1/2 bg-[#0d0f15] dark:bg-[#07090e] text-white p-7 sm:p-9 flex flex-col justify-between order-1">
          <div>
            <div className="mb-6">
              <span className="text-xl font-black text-white tracking-wider block mb-2">ZAIN</span>
              <h2 className="text-xl sm:text-2xl font-black text-white mb-1">
                {mode === "login" ? t("auth.welcomeBack") : t("auth.createAccount")}
              </h2>
              <p className="text-[11px] text-slate-400">
                {mode === "login" ? t("auth.loginDesc") : t("auth.registerDesc")}
              </p>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-bold rounded-xl">
                ⚠️ {errorMessage}
              </div>
            )}

            {mode === "login" ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="border-b border-white/20 focus-within:border-white pb-2 flex items-center gap-2">
                  <span className="text-slate-400 text-xs">✉️</span>
                  <input
                    type="email"
                    required
                    placeholder={t("auth.email")}
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-transparent text-white text-xs font-medium outline-none placeholder:text-slate-500"
                  />
                </div>

                <div className="border-b border-white/20 focus-within:border-white pb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-slate-400 text-xs">🔒</span>
                    <input
                      type={showLoginPassword ? "text" : "password"}
                      required
                      placeholder={t("auth.password")}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-transparent text-white text-xs font-medium outline-none placeholder:text-slate-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="text-slate-400 hover:text-white text-xs cursor-pointer"
                  >
                    {showLoginPassword ? "👁️‍🗨️" : "👁️"}
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <label className="flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-3.5 h-3.5 rounded bg-white/10 accent-white"
                    />
                    <span>{t("auth.rememberMe")}</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-[#e2e8f0] hover:bg-[#cbd5e1] text-slate-950 font-black text-xs uppercase tracking-wider rounded-full transition cursor-pointer flex items-center justify-center gap-2 shadow-md mt-2 disabled:opacity-50"
                >
                  {isLoading ? t("common.loading") : t("auth.loginBtn")}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div className="border-b border-white/20 focus-within:border-white pb-1.5 flex items-center gap-2">
                  <span className="text-slate-400 text-xs">👤</span>
                  <input
                    type="text"
                    required
                    placeholder={t("auth.name")}
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    className="w-full bg-transparent text-white text-xs font-medium outline-none placeholder:text-slate-500"
                  />
                </div>

                <div className="border-b border-white/20 focus-within:border-white pb-1.5 flex items-center gap-2">
                  <span className="text-slate-400 text-xs">✉️</span>
                  <input
                    type="email"
                    required
                    placeholder={t("auth.email")}
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    className="w-full bg-transparent text-white text-xs font-medium outline-none placeholder:text-slate-500"
                  />
                </div>

                <div className="border-b border-white/20 focus-within:border-white pb-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-slate-400 text-xs">🔒</span>
                    <input
                      type={showRegisterPassword ? "text" : "password"}
                      required
                      placeholder={`${t("auth.password")} (8+)`}
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      className="w-full bg-transparent text-white text-xs font-medium outline-none placeholder:text-slate-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                    className="text-slate-400 hover:text-white text-xs cursor-pointer"
                  >
                    {showRegisterPassword ? "👁️‍🗨️" : "👁️"}
                  </button>
                </div>

                <div className="border-b border-white/20 focus-within:border-white pb-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-slate-400 text-xs">🔒</span>
                    <input
                      type={showRegisterConfirm ? "text" : "password"}
                      required
                      placeholder={t("auth.confirmPassword")}
                      value={registerPasswordConfirm}
                      onChange={(e) => setRegisterPasswordConfirm(e.target.value)}
                      className="w-full bg-transparent text-white text-xs font-medium outline-none placeholder:text-slate-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRegisterConfirm(!showRegisterConfirm)}
                    className="text-slate-400 hover:text-white text-xs cursor-pointer"
                  >
                    {showRegisterConfirm ? "👁️‍🗨️" : "👁️"}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-[#e2e8f0] hover:bg-[#cbd5e1] text-slate-950 font-black text-xs uppercase tracking-wider rounded-full transition cursor-pointer flex items-center justify-center gap-2 shadow-md mt-2 disabled:opacity-50"
                >
                  {isLoading ? t("common.loading") : t("auth.registerBtn")}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* النصف الثاني: الجانب المقابل للتبديل والرسوم */}
        <div className="w-full md:w-1/2 bg-white dark:bg-[#141824] p-7 sm:p-9 flex flex-col items-center justify-center text-center order-2 border-s border-transparent dark:border-white/10 transition-colors duration-300">
          <div className="w-36 h-36 mb-4 flex items-center justify-center">
            <span className="text-6xl">{mode === "login" ? "📱" : "✨"}</span>
          </div>

          <h3 className="text-lg font-black text-slate-950 dark:text-white mb-2">
            {mode === "login" ? t("auth.noAccountText") : t("auth.haveAccountText")}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 max-w-xs">
            {mode === "login" ? t("auth.registerDesc") : t("auth.loginDesc")}
          </p>

          <button
            onClick={() => {
              setErrorMessage(null);
              setMode(mode === "login" ? "register" : "login");
            }}
            className="px-7 py-3 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-black text-xs uppercase tracking-wider rounded-full transition shadow-md cursor-pointer inline-flex items-center gap-2"
          >
            <span>{mode === "login" ? `${t("auth.registerNow")} ✨` : `${t("auth.loginNow")} 🔐`}</span>
          </button>
        </div>

      </div>

    </div>
  );
}

export default LoginModal;
