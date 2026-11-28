import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";

function ProfilePage({
  user: propUser,
  token: propToken,
  onUserUpdated,
  onLogout: propOnLogout,
  products = [],
  favoriteIds = [],
  onToggleFavorite,
  onAddToCart,
}) {
  const navigate = useNavigate();
  const auth = useAuth();
  const { toast } = useToast();
  const { t, isRTL, translateCategory } = useLanguage();

  const user = propUser !== undefined ? propUser : auth.user;
  const token = propToken !== undefined ? propToken : auth.token;
  const handleLogout = auth.logout || propOnLogout;

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => {
    const tabParam = new URLSearchParams(window.location.search).get("tab");
    return ["profile", "favorites", "security", "orders"].includes(tabParam)
      ? tabParam
      : "profile";
  });

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && ["profile", "favorites", "security", "orders"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState(null);
  const [profileError, setProfileError] = useState(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === "orders" && token) {
      async function loadUserOrders() {
        try {
          setIsLoadingOrders(true);
          const res = await api.get("/orders");
          setOrders(res.data?.data || []);
        } catch (err) {
          console.error("فشل جلب طلبات المستخدم:", err);
        } finally {
          setIsLoadingOrders(false);
        }
      }
      loadUserOrders();
    }
  }, [activeTab, token]);

  if (!token || !user) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center transition-colors duration-300">
        <div className="bg-white dark:bg-[#12151e] p-10 sm:p-12 rounded-[2.5rem] border border-slate-200/80 dark:border-white/10 shadow-sm max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white flex items-center justify-center text-3xl mx-auto mb-4 border border-slate-200 dark:border-white/10">
            🔐
          </div>
          <h2 className="text-2xl font-black text-slate-950 dark:text-white mb-2">{isRTL ? "الملف الشخصي مقفل" : "Profile Locked"}</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mb-8 leading-relaxed max-w-xs mx-auto">
            {isRTL ? "يرجى تسجيل الدخول إلى حسابك أولاً لتتمكن من إدارة ملفك الشخصي ومفضلاتك." : "Please sign in to view your profile, manage favorites, and track orders."}
          </p>
          <button
            onClick={() => navigate("/login")}
            className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold rounded-full text-xs transition shadow-sm cursor-pointer"
          >
            {t("nav.login")}
          </button>
        </div>
      </main>
    );
  }

  const isAdmin = user.role === "admin" || user.is_super_admin;
  const favoriteProducts = products.filter((p) => favoriteIds.includes(p.id));

  async function handleUpdateProfileSubmit(e) {
    e.preventDefault();
    setIsUpdatingProfile(true);
    setProfileMessage(null);
    setProfileError(null);

    try {
      const res = await api.put("/user/profile", { name, email });
      const updatedUser = res.data.user;
      const successText = isRTL ? "تم تحديث بياناتك الشخصية بنجاح!" : "Profile updated successfully!";
      setProfileMessage(`✅ ${successText}`);
      toast.success(successText);
      auth.updateUser(updatedUser);

      if (onUserUpdated) {
        onUserUpdated(updatedUser);
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || (isRTL ? "فشل تحديث البيانات" : "Update failed");
      setProfileError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsUpdatingProfile(false);
    }
  }

  async function handleChangePasswordSubmit(e) {
    e.preventDefault();
    setIsChangingPassword(true);
    setPasswordMessage(null);
    setPasswordError(null);

    if (newPassword.length < 8) {
      const msg = isRTL ? "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل." : "Password must be at least 8 characters.";
      setPasswordError(msg);
      toast.warning(msg);
      setIsChangingPassword(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      const msg = isRTL ? "كلمة المرور الجديدة وتأكيدها غير متطابقين." : "Passwords do not match.";
      setPasswordError(msg);
      toast.warning(msg);
      setIsChangingPassword(false);
      return;
    }

    try {
      await api.post("/user/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      });

      const successText = t("profile.passwordSuccess");
      setPasswordMessage(`🎉 ${successText}`);
      toast.success(successText);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const errMsg = err.response?.data?.message || (isRTL ? "فشل تغيير كلمة المرور، يرجى التأكد من كلمة المرور الحالية" : "Failed to change password");
      setPasswordError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsChangingPassword(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 pb-16 transition-colors duration-300">
      
      {/* 1. ترويسة بطاقة البروفايل العلوية بأسلوب Nixtio الفاخر */}
      <section className="bg-[#0d0f15] dark:bg-[#07090e] rounded-[2.5rem] p-6 sm:p-8 text-white shadow-lg mb-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-slate-800 dark:border-white/10 transition-colors duration-300">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white dark:bg-[#181c28] text-slate-950 dark:text-white flex items-center justify-center text-2xl sm:text-3xl font-black shadow-md border border-white/20 dark:border-white/10">
            {user.name ? user.name.charAt(0).toUpperCase() : "👤"}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black">{user.name}</h1>
              {isAdmin ? (
                <span className="px-3 py-1 bg-white/10 text-white border border-white/20 text-xs font-bold rounded-full flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                  {isRTL ? "مسؤول النظام (Admin)" : "System Admin"}
                </span>
              ) : (
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold rounded-full flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  {isRTL ? "عميل معتمد" : "Verified Customer"}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">{user.email}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {t("profile.joinedAt")}: {user.created_at ? new Date(user.created_at).toLocaleDateString(isRTL ? "ar-EG" : "en-US") : "2026"}
            </p>
          </div>
        </div>

        {/* إجراءات سريعة */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          {isAdmin && (
            <Link
              to="/admin"
              className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-bold transition border border-white/20 flex items-center gap-2"
            >
              <span>⚙️</span>
              <span>{t("nav.admin")}</span>
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="px-5 py-2.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>🚪</span>
            <span>{t("nav.logout")}</span>
          </button>
        </div>
      </section>

      {/* 2. أزرار التبويبات ككبسولات ناعمة (Pill Navigation) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 scrollbar-none">
        <button
          onClick={() => setActiveTab("profile")}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "profile"
              ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 shadow-sm"
              : "bg-white dark:bg-[#181c28] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#202536] border border-slate-200/80 dark:border-white/10"
          }`}
        >
          <span>👤</span>
          <span>{t("profile.personalInfo")}</span>
        </button>

        <button
          onClick={() => setActiveTab("favorites")}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "favorites"
              ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 shadow-sm"
              : "bg-white dark:bg-[#181c28] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#202536] border border-slate-200/80 dark:border-white/10"
          }`}
        >
          <span>❤️</span>
          <span>{t("profile.tabWishlist")} ({favoriteIds.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "security"
              ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 shadow-sm"
              : "bg-white dark:bg-[#181c28] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#202536] border border-slate-200/80 dark:border-white/10"
          }`}
        >
          <span>🔑</span>
          <span>{t("profile.tabSecurity")}</span>
        </button>

        <button
          onClick={() => setActiveTab("orders")}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "orders"
              ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 shadow-sm"
              : "bg-white dark:bg-[#181c28] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#202536] border border-slate-200/80 dark:border-white/10"
          }`}
        >
          <span>📦</span>
          <span>{t("profile.tabOrders")}</span>
        </button>
      </div>

      {/* 3. محتوى التبويب المختار */}
      
      {/* 👤 تبويب 1: البيانات الشخصية */}
      {activeTab === "profile" && (
        <section className="bg-white dark:bg-[#12151e] rounded-[2rem] p-6 sm:p-8 border border-slate-200/80 dark:border-white/10 shadow-sm max-w-2xl animate-in fade-in duration-200">
          <h2 className="text-base sm:text-lg font-black text-slate-950 dark:text-white mb-1">{t("profile.personalInfo")}</h2>
          <p className="text-xs text-slate-400 dark:text-slate-400 mb-6">
            {isRTL ? "يمكنك تحديث اسمك وعنوان بريدك الإلكتروني المستخدم في متجر ZAIN." : "Update your profile details and primary contact email."}
          </p>

          {profileMessage && (
            <div className="p-4 mb-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
              <span>{profileMessage}</span>
            </div>
          )}

          {profileError && (
            <div className="p-4 mb-5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-xs font-bold">
              <span>⚠️ {profileError}</span>
            </div>
          )}

          <form onSubmit={handleUpdateProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t("profile.name")}:</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl text-xs font-bold outline-none focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t("profile.email")}:</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl text-xs font-bold outline-none focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] transition"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isUpdatingProfile}
                className="px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] active:scale-98 font-black rounded-full text-xs transition shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                <span>{isUpdatingProfile ? t("common.loading") : `💾 ${t("admin.save")}`}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* ❤️ تبويب 2: قائمة المفضلة */}
      {activeTab === "favorites" && (
        <section className="animate-in fade-in duration-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-950 dark:text-white">{t("profile.wishlistTitle")}</h2>
              <p className="text-xs text-slate-400">{isRTL ? "قائمتكِ الخاصة للرجوع للمنتجات وشرائها في أي وقت." : "Your personal saved wishlist."}</p>
            </div>
            <span className="px-3.5 py-1.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-black rounded-full border border-rose-200 dark:border-rose-900/40">
              ❤️ {favoriteProducts.length} {isRTL ? "منتجات" : "items"}
            </span>
          </div>

          {favoriteProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {favoriteProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-[#12151e] rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm hover:shadow-md transition p-3.5 flex flex-col justify-between"
                >
                  <div className="relative w-full h-48 rounded-[1.5rem] overflow-hidden bg-slate-100 dark:bg-[#181c28] mb-3">
                    <Link to={`/product/${p.id}`} className="block w-full h-full">
                      <img
                        src={p.image_url || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80"}
                        alt={p.name}
                        className="w-full h-full object-cover hover:scale-105 transition"
                      />
                    </Link>
                    <button
                      onClick={() => onToggleFavorite(p.id)}
                      title={isRTL ? "إزالة من المفضلة" : "Remove"}
                      className={`absolute top-2.5 ${isRTL ? "right-2.5" : "left-2.5"} w-8 h-8 rounded-full bg-[#f1f5f9]/90 dark:bg-[#181c28]/90 border border-slate-200/70 dark:border-white/10 shadow-sm flex items-center justify-center text-xs hover:scale-110 transition cursor-pointer`}
                    >
                      ❤️
                    </button>
                  </div>

                  <div className="px-1 flex-1 flex flex-col justify-between">
                    <div>
                      <Link to={`/product/${p.id}`}>
                        <h3 className="font-black text-slate-950 dark:text-white text-sm mb-1 line-clamp-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition">
                          {p.name}
                        </h3>
                      </Link>
                      <p className="text-[11px] text-slate-400 dark:text-slate-400 line-clamp-1 mb-2">
                        {translateCategory(p.category?.name)}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-white/10 mt-2">
                      <div className="flex items-baseline justify-between mb-2">
                        <span className="text-xs text-slate-400">{isRTL ? "السعر:" : "Price:"}</span>
                        <span className="text-base font-black text-slate-950 dark:text-white">
                          {Number(p.price).toFixed(2)} <span className="text-xs font-normal text-slate-400">{isRTL ? "د.أ" : "JOD"}</span>
                        </span>
                      </div>
                      <button
                        onClick={() => onAddToCart(p)}
                        className="w-full py-2.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold rounded-full text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <span>🛒 {t("store.addToCart")}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#12151e] rounded-[2.5rem] p-12 border border-slate-200/80 dark:border-white/10 shadow-sm text-center max-w-lg mx-auto">
              <span className="text-6xl block mb-3">🤍</span>
              <h3 className="text-lg font-black text-slate-950 dark:text-white mb-1">{t("profile.emptyWishlist")}</h3>
              <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                {isRTL ? "اضغط على علامة القلب الموجودة على أي منتج في المتجر وسيتم حفظه في هذه القائمة فوراً!" : "Click the heart button on any product to save it here!"}
              </p>
              <Link
                to="/"
                className="px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold rounded-full text-xs transition shadow-sm inline-block"
              >
                {t("cart.startShopping")} 🛍️
              </Link>
            </div>
          )}
        </section>
      )}

      {/* 🔑 تبويب 3: تغيير كلمة المرور */}
      {activeTab === "security" && (
        <section className="bg-white dark:bg-[#12151e] rounded-[2rem] p-6 sm:p-8 border border-slate-200/80 dark:border-white/10 shadow-sm max-w-xl animate-in fade-in duration-200">
          <h2 className="text-base sm:text-lg font-black text-slate-950 dark:text-white mb-1">{t("profile.securityTitle")}</h2>
          <p className="text-xs text-slate-400 mb-6">
            {isRTL ? "قم بتحديث كلمة المرور الخاصة بك بشكل دوري للحفاظ على أمان حسابك في متجر ZAIN." : "Keep your account safe by updating your credentials periodically."}
          </p>

          {passwordMessage && (
            <div className="p-4 mb-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-400 text-xs font-bold">
              <span>{passwordMessage}</span>
            </div>
          )}

          {passwordError && (
            <div className="p-4 mb-5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-xs font-bold">
              <span>⚠️ {passwordError}</span>
            </div>
          )}

          <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t("profile.currentPassword")}:</label>
              <input
                type="password"
                required
                placeholder={isRTL ? "أدخل كلمة المرور الحالية للتأكيد" : "Enter current password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl text-xs font-bold outline-none focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t("profile.newPassword")}:</label>
              <input
                type="password"
                required
                placeholder={isRTL ? "8 أحرف على الأقل" : "At least 8 characters"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl text-xs font-bold outline-none focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t("profile.confirmNewPassword")}:</label>
              <input
                type="password"
                required
                placeholder={isRTL ? "أعد كتابة كلمة المرور الجديدة" : "Confirm new password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl text-xs font-bold outline-none focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] transition"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isChangingPassword}
                className="px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] active:scale-98 font-black rounded-full text-xs transition shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                <span>{isChangingPassword ? t("common.loading") : `🔒 ${t("profile.updatePasswordBtn")}`}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* 📦 تبويب 4: سجل طلباتي */}
      {activeTab === "orders" && (
        <section className="bg-white dark:bg-[#12151e] rounded-[2rem] p-6 sm:p-8 border border-slate-200/80 dark:border-white/10 shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-950 dark:text-white">{t("profile.ordersTitle")}</h2>
              <p className="text-xs text-slate-400">{isRTL ? "متابعة حالة الطلبات وتفاصيل الفواتير السابقة." : "Track your previous orders and delivery status."}</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 rounded-full border border-slate-200/60 dark:border-white/10">
              {orders.length} {t("profile.ordersTitle")}
            </span>
          </div>

          {isLoadingOrders ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              <div className="w-8 h-8 border-4 border-slate-200 dark:border-slate-800 border-t-slate-950 dark:border-t-white rounded-full animate-spin mx-auto mb-3"></div>
              <span>{t("common.loading")}</span>
            </div>
          ) : orders.length > 0 ? (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition bg-slate-50/50 dark:bg-[#181c28] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-black text-slate-950 dark:text-white text-sm">{t("profile.orderId")} #{order.id}</span>
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                          order.status === "completed"
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40"
                            : order.status === "cancelled"
                            ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40"
                            : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40"
                        }`}
                      >
                        {order.status === "completed"
                          ? `✅ ${t("profile.statuses.completed")}`
                          : order.status === "cancelled"
                          ? `❌ ${t("profile.statuses.cancelled")}`
                          : `⏳ ${t("profile.statuses.pending")}`}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {t("checkout.orderDate")}: {new Date(order.created_at).toLocaleDateString(isRTL ? "ar-EG" : "en-US")} | {isRTL ? "إجمالي المنتجات:" : "Items count:"}{" "}
                      {order.items?.length || 1}
                    </p>
                  </div>

                  <div className="text-start sm:text-end">
                    <span className="text-xs text-slate-400 block">{t("profile.total")}:</span>
                    <span className="text-lg font-black text-slate-950 dark:text-white">
                      {Number(order.total_price).toFixed(2)} <span className="text-xs font-normal text-slate-400">{isRTL ? "د.أ" : "JOD"}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 text-sm">
              <span className="text-5xl block mb-2">🛍️</span>
              <p className="font-bold text-slate-800 dark:text-slate-200 mb-1">{t("profile.noOrders")}</p>
              <p className="text-xs text-slate-400 mb-4">{t("profile.noOrdersDesc")}</p>
              <Link
                to="/"
                className="px-7 py-3 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] rounded-full text-xs font-bold transition shadow-sm inline-block"
              >
                {t("cart.startShopping")}
              </Link>
            </div>
          )}
        </section>
      )}

    </main>
  );
}

export default ProfilePage;
