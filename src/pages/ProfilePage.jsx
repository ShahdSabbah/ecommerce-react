import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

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

  // البيانات تُقرأ تلقائياً من خزان AuthContext
  const user = propUser !== undefined ? propUser : auth.user;
  const token = propToken !== undefined ? propToken : auth.token;
  const handleLogout = auth.logout || propOnLogout;

  // 1. التبويب النشط: "profile" أو "favorites" أو "security" أو "orders" (مع قراءة الرابط ?tab=...)
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => {
    const tabParam = new URLSearchParams(window.location.search).get("tab");
    return ["profile", "favorites", "security", "orders"].includes(tabParam)
      ? tabParam
      : "profile";
  });

  // مزامنة التبويب تلقائياً عند النقر على روابط الفوتر
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && ["profile", "favorites", "security", "orders"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // 2. ذواكر تعديل الملف الشخصي
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState(null);
  const [profileError, setProfileError] = useState(null);

  // 3. ذواكر تغيير كلمة المرور
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  // 4. ذواكر الطلبات السابقة للمستخدم
  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  // تحديث القيم عند تغير المستخدم
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [user]);

  // جلب الطلبات السابقة للمستخدم عند فتح تبويب الطلبات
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

  // إذا لم يكن المستخدم مسجل دخول، نوجهه للمتجر
  if (!token || !user) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white p-10 sm:p-12 rounded-[2.5rem] border border-slate-200/80 shadow-sm max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-900 flex items-center justify-center text-3xl mx-auto mb-4 border border-slate-200">
            🔐
          </div>
          <h2 className="text-2xl font-black text-slate-950 mb-2">الملف الشخصي مقفل</h2>
          <p className="text-slate-500 text-xs sm:text-sm mb-8 leading-relaxed max-w-xs mx-auto">
            يرجى تسجيل الدخول إلى حسابك أولاً لتتمكن من إدارة ملفك الشخصي ومفضلاتك.
          </p>
          <button
            onClick={() => navigate("/")}
            className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-bold rounded-full text-xs transition shadow-sm cursor-pointer"
          >
            الذهاب لتسجيل الدخول في المتجر
          </button>
        </div>
      </main>
    );
  }

  const isAdmin = user.role === "admin" || user.is_super_admin;

  // استخراج المنتجات المفضلة من مصفوفة المنتجات العامة
  const favoriteProducts = products.filter((p) => favoriteIds.includes(p.id));

  // 1. معالجة حفظ تعديل الملف الشخصي
  async function handleUpdateProfileSubmit(e) {
    e.preventDefault();
    setIsUpdatingProfile(true);
    setProfileMessage(null);
    setProfileError(null);

    try {
      // 🚀 استدعاء الـ API الجديد الذي برمجناه في لارافيل!
      const res = await api.put("/user/profile", { name, email });

      const updatedUser = res.data.user;
      setProfileMessage("✅ تم تحديث بياناتك الشخصية بنجاح!");
      toast.success("تم تحديث بياناتك الشخصية بنجاح!");
      auth.updateUser(updatedUser);

      if (onUserUpdated) {
        onUserUpdated(updatedUser);
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "فشل تحديث البيانات";
      setProfileError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsUpdatingProfile(false);
    }
  }

  // 2. معالجة تغيير كلمة المرور
  async function handleChangePasswordSubmit(e) {
    e.preventDefault();
    setIsChangingPassword(true);
    setPasswordMessage(null);
    setPasswordError(null);

    if (newPassword.length < 8) {
      const msg = "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل.";
      setPasswordError(msg);
      toast.warning(msg);
      setIsChangingPassword(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      const msg = "كلمة المرور الجديدة وتأكيدها غير متطابقين.";
      setPasswordError(msg);
      toast.warning(msg);
      setIsChangingPassword(false);
      return;
    }

    try {
      // 🚀 استدعاء الـ API الجديد لتغيير كلمة المرور في لارافيل!
      const res = await api.post("/user/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      });

      setPasswordMessage("🎉 تم تغيير كلمة المرور بنجاح! احتفظ بكلمة مرورك الجديدة بأمان.");
      toast.success("تم تغيير كلمة المرور بنجاح!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const errMsg = err.response?.data?.message || "فشل تغيير كلمة المرور، يرجى التأكد من كلمة المرور الحالية";
      setPasswordError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsChangingPassword(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 pb-16">
      
      {/* 1. ترويسة بطاقة البروفايل العلوية بأسلوب Nixtio الفاخر */}
      <section className="bg-[#0d0f15] rounded-[2.5rem] p-6 sm:p-8 text-white shadow-lg mb-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-slate-800">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white text-slate-950 flex items-center justify-center text-2xl sm:text-3xl font-black shadow-md border border-white/20">
            {user.name ? user.name.charAt(0).toUpperCase() : "👤"}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black">{user.name}</h1>
              {isAdmin ? (
                <span className="px-3 py-1 bg-white/10 text-white border border-white/20 text-xs font-bold rounded-full flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                  مسؤول النظام (Admin)
                </span>
              ) : (
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold rounded-full flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  عميل معتمد
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">{user.email}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              عضو لدى ZAIN منذ: {user.created_at ? new Date(user.created_at).toLocaleDateString("ar-EG") : "2026"}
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
              <span>لوحة التحكم الإدارية</span>
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="px-5 py-2.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>🚪</span>
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </section>

      {/* 2. أزرار التبويبات ككبسولات ناعمة (Pill Navigation) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8">
        <button
          onClick={() => setActiveTab("profile")}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "profile"
              ? "bg-slate-950 text-white shadow-sm"
              : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80"
          }`}
        >
          <span>👤</span>
          <span>البيانات الشخصية</span>
        </button>

        <button
          onClick={() => setActiveTab("favorites")}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "favorites"
              ? "bg-slate-950 text-white shadow-sm"
              : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80"
          }`}
        >
          <span>❤️</span>
          <span>قائمة المفضلة ({favoriteIds.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "security"
              ? "bg-slate-950 text-white shadow-sm"
              : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80"
          }`}
        >
          <span>🔑</span>
          <span>تغيير كلمة المرور</span>
        </button>

        <button
          onClick={() => setActiveTab("orders")}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "orders"
              ? "bg-slate-950 text-white shadow-sm"
              : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80"
          }`}
        >
          <span>📦</span>
          <span>سجل طلباتي</span>
        </button>
      </div>

      {/* 3. محتوى التبويب المختار */}
      
      {/* 👤 تبويب 1: البيانات الشخصية */}
      {activeTab === "profile" && (
        <section className="bg-white rounded-[2rem] p-6 sm:p-8 border border-slate-200/80 shadow-sm max-w-2xl animate-in fade-in duration-200">
          <h2 className="text-base sm:text-lg font-black text-slate-950 mb-1">تعديل بيانات الحساب</h2>
          <p className="text-xs text-slate-400 mb-6">
            يمكنك تحديث اسمك وعنوان بريدك الإلكتروني المستخدم في متجر ZAIN.
          </p>

          {profileMessage && (
            <div className="p-4 mb-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <span>{profileMessage}</span>
            </div>
          )}

          {profileError && (
            <div className="p-4 mb-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
              <span>⚠️ {profileError}</span>
            </div>
          )}

          <form onSubmit={handleUpdateProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">الاسم الكامل:</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-xs font-bold outline-none focus:border-slate-950 focus:bg-white transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">البريد الإلكتروني:</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-xs font-bold outline-none focus:border-slate-950 focus:bg-white transition"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isUpdatingProfile}
                className="px-7 py-3.5 bg-slate-950 hover:bg-slate-800 active:scale-98 text-white font-black rounded-full text-xs transition shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                <span>{isUpdatingProfile ? "جاري الحفظ..." : "💾 حفظ التعديلات"}</span>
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
              <h2 className="text-base sm:text-lg font-black text-slate-950">المنتجات المفضلة لديك</h2>
              <p className="text-xs text-slate-400">قائمتكِ الخاصة للرجوع للمنتجات وشرائها في أي وقت.</p>
            </div>
            <span className="px-3.5 py-1.5 bg-rose-50 text-rose-600 text-xs font-black rounded-full border border-rose-200">
              ❤️ {favoriteProducts.length} منتجات
            </span>
          </div>

          {favoriteProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {favoriteProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-[2rem] border border-slate-200/80 shadow-sm hover:shadow-md transition p-3.5 flex flex-col justify-between"
                >
                  <div className="relative w-full h-48 rounded-[1.5rem] overflow-hidden bg-slate-100 mb-3">
                    <Link to={`/product/${p.id}`} className="block w-full h-full">
                      <img
                        src={p.image_url || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80"}
                        alt={p.name}
                        className="w-full h-full object-cover hover:scale-105 transition"
                      />
                    </Link>
                    <button
                      onClick={() => onToggleFavorite(p.id)}
                      title="إزالة من المفضلة"
                      className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 shadow-sm flex items-center justify-center text-xs hover:scale-110 transition cursor-pointer"
                    >
                      ❤️
                    </button>
                  </div>

                  <div className="px-1 flex-1 flex flex-col justify-between">
                    <div>
                      <Link to={`/product/${p.id}`}>
                        <h3 className="font-black text-slate-950 text-sm mb-1 line-clamp-1 hover:text-slate-700 transition">
                          {p.name}
                        </h3>
                      </Link>
                      <p className="text-[11px] text-slate-400 line-clamp-1 mb-2">
                        {p.category?.name || "عام"}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 mt-2">
                      <div className="flex items-baseline justify-between mb-2">
                        <span className="text-xs text-slate-400">السعر:</span>
                        <span className="text-base font-black text-slate-950">
                          {Number(p.price).toFixed(2)} <span className="text-xs font-normal text-slate-400">د.أ</span>
                        </span>
                      </div>
                      <button
                        onClick={() => onAddToCart(p)}
                        className="w-full py-2.5 bg-slate-950 hover:bg-slate-800 text-white font-bold rounded-full text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <span>🛒 أضف للسلة</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[2.5rem] p-12 border border-slate-200/80 shadow-sm text-center max-w-lg mx-auto">
              <span className="text-6xl block mb-3">🤍</span>
              <h3 className="text-lg font-black text-slate-950 mb-1">لا توجد منتجات في المفضلة بعد</h3>
              <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                اضغط على علامة القلب الموجودة على أي منتج في المتجر وسيتم حفظه في هذه القائمة فوراً!
              </p>
              <Link
                to="/"
                className="px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-bold rounded-full text-xs transition shadow-sm inline-block"
              >
                تصفح المنتجات الآن 🛍️
              </Link>
            </div>
          )}
        </section>
      )}

      {/* 🔑 تبويب 3: تغيير كلمة المرور */}
      {activeTab === "security" && (
        <section className="bg-white rounded-[2rem] p-6 sm:p-8 border border-slate-200/80 shadow-sm max-w-xl animate-in fade-in duration-200">
          <h2 className="text-base sm:text-lg font-black text-slate-950 mb-1">أمان الحساب وكلمة المرور</h2>
          <p className="text-xs text-slate-400 mb-6">
            قم بتحديث كلمة المرور الخاصة بك بشكل دوري للحفاظ على أمان حسابك في متجر ZAIN.
          </p>

          {passwordMessage && (
            <div className="p-4 mb-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              <span>{passwordMessage}</span>
            </div>
          )}

          {passwordError && (
            <div className="p-4 mb-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
              <span>⚠️ {passwordError}</span>
            </div>
          )}

          <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">كلمة المرور الحالية:</label>
              <input
                type="password"
                required
                placeholder="أدخل كلمة المرور الحالية للتأكيد"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-xs font-bold outline-none focus:border-slate-950 focus:bg-white transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">كلمة المرور الجديدة:</label>
              <input
                type="password"
                required
                placeholder="8 أحرف على الأقل"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-xs font-bold outline-none focus:border-slate-950 focus:bg-white transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">تأكيد كلمة المرور الجديدة:</label>
              <input
                type="password"
                required
                placeholder="أعد كتابة كلمة المرور الجديدة"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-xs font-bold outline-none focus:border-slate-950 focus:bg-white transition"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isChangingPassword}
                className="px-7 py-3.5 bg-slate-950 hover:bg-slate-800 active:scale-98 text-white font-black rounded-full text-xs transition shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                <span>{isChangingPassword ? "جاري التحديث..." : "🔒 تغيير كلمة المرور الآن"}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* 📦 تبويب 4: سجل طلباتي */}
      {activeTab === "orders" && (
        <section className="bg-white rounded-[2rem] p-6 sm:p-8 border border-slate-200/80 shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-950">تاريخ طلباتي ومشترياتي</h2>
              <p className="text-xs text-slate-400">متابعة حالة الطلبات وتفاصيل الفواتير السابقة.</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-slate-100 text-slate-700 rounded-full border border-slate-200/60">
              {orders.length} طلبات مسجلة
            </span>
          </div>

          {isLoadingOrders ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-950 rounded-full animate-spin mx-auto mb-3"></div>
              <span>جاري تحميل طلباتك من السيرفر...</span>
            </div>
          ) : orders.length > 0 ? (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="p-5 rounded-2xl border border-slate-200/80 hover:border-slate-300 transition bg-slate-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-black text-slate-950 text-sm">طلب رقم #{order.id}</span>
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                          order.status === "completed"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : order.status === "cancelled"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {order.status === "completed"
                          ? "✅ مكتمل"
                          : order.status === "cancelled"
                          ? "❌ ملغي"
                          : "⏳ قيد المراجعة"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      التاريخ: {new Date(order.created_at).toLocaleDateString("ar-EG")} | إجمالي المنتجات:{" "}
                      {order.items?.length || 1} منتجات
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">الإجمالي:</span>
                    <span className="text-lg font-black text-slate-950">
                      {Number(order.total_price).toFixed(2)} <span className="text-xs font-normal text-slate-400">د.أ</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 text-sm">
              <span className="text-5xl block mb-2">🛍️</span>
              <p className="font-bold text-slate-800 mb-1">لم تقم بإجراء أي طلبات حتى الآن</p>
              <p className="text-xs text-slate-400 mb-4">أضف منتجاتك المفضلة إلى السلة وأكمل طلبك الأول!</p>
              <Link
                to="/"
                className="px-7 py-3 bg-slate-950 hover:bg-slate-800 text-white rounded-full text-xs font-bold transition shadow-sm inline-block"
              >
                ابدأ التسوق الآن
              </Link>
            </div>
          )}
        </section>
      )}

    </main>
  );
}

export default ProfilePage;
