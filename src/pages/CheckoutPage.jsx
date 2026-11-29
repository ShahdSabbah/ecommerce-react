import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

function CheckoutPage({ user: propUser, token: propToken, onOpenLogin, onOrderPlaced }) {
  const navigate = useNavigate();
  const auth = useAuth();
  const { t, isRTL } = useLanguage();

  const user = propUser !== undefined ? propUser : auth.user;
  const token = propToken !== undefined ? propToken : auth.token;
  const handleOpenLogin = auth.openLoginModal || onOpenLogin;

  const [cartData, setCartData] = useState(() => {
    try {
      const cached = localStorage.getItem("cached_cart");
      return cached ? JSON.parse(cached) : { items: [], items_count: 0, total_price: 0 };
    } catch {
      return { items: [], items_count: 0, total_price: 0 };
    }
  });
  const [isLoadingCart, setIsLoadingCart] = useState(true);

  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("عمان");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!token) return;

    async function loadCart() {
      try {
        setIsLoadingCart(true);
        const res = await api.get("/cart");
        if (res.data?.data) {
          setCartData(res.data.data);
          localStorage.setItem("cached_cart", JSON.stringify(res.data.data));
        }
      } catch (err) {
        console.error("خطأ في قراءة السلة للـ Checkout:", err);
      } finally {
        setIsLoadingCart(false);
      }
    }

    loadCart();
  }, [token]);

  // حالة 1: المستخدم غير مسجل دخول
  if (!token || !user) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center transition-colors duration-300">
        <div className="bg-white dark:bg-[#12151e] p-10 sm:p-12 rounded-[2.5rem] border border-slate-200/80 dark:border-white/10 shadow-sm max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white flex items-center justify-center text-3xl mx-auto mb-4 border border-slate-200 dark:border-white/10">
            🔐
          </div>
          <h2 className="text-2xl font-black text-slate-950 dark:text-white mb-2">{isRTL ? "إتمام الطلب يتطلب تسجيل الدخول" : "Sign in to complete order"}</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mb-8 leading-relaxed max-w-xs mx-auto">
            {isRTL ? "لحفظ طلبك وإصدار فاتورتك ومتابعة شحنتك، يرجى تسجيل الدخول إلى حسابك أولاً." : "Please sign in to confirm your order, generate invoice, and track delivery."}
          </p>
          <div className="space-y-3">
            <button
              onClick={handleOpenLogin}
              className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold rounded-full text-xs transition shadow-sm cursor-pointer"
            >
              {t("nav.login")} 🔐
            </button>
            <Link
              to="/cart"
              className="block w-full py-3 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-800 dark:text-white font-bold rounded-full text-xs transition text-center border border-slate-200/60 dark:border-white/10"
            >
              {isRTL ? "العودة إلى السلة 🛍️" : "Return to Cart 🛍️"}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // حالة 2: شاشة النجاح عند إتمام الطلب رسمياً في الداتابيز
  if (isSuccess && placedOrder) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-12 transition-colors duration-300">
        <div className="bg-white dark:bg-[#12151e] rounded-[2.5rem] p-8 sm:p-12 border border-slate-200/80 dark:border-white/10 shadow-sm text-center animate-in fade-in zoom-in-95 duration-300">
          
          <div className="w-20 h-20 bg-slate-950 dark:bg-[#e2e8f0] text-white dark:text-slate-950 rounded-3xl flex items-center justify-center text-3xl mx-auto mb-6 shadow-md">
            ✓
          </div>

          <span className="px-4 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 text-xs font-black rounded-full mb-3 inline-block border border-emerald-200 dark:border-emerald-800/40">
            {t("checkout.successTitle")}
          </span>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white mb-2">
            {isRTL ? `شكراً لك، ${user.name} 🎉` : `Thank you, ${user.name} 🎉`}
          </h1>

          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm max-w-md mx-auto mb-8 leading-relaxed">
            {t("checkout.successSubtitle")}
          </p>

          {/* بطاقة معلومات الفاتورة والطلب */}
          <div className="bg-slate-50/80 dark:bg-[#181c28] rounded-[2rem] p-6 border border-slate-200/80 dark:border-white/10 text-start max-w-lg mx-auto mb-8 space-y-3.5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/70 dark:border-white/10 font-bold">
              <span className="text-slate-500 dark:text-slate-400">{t("checkout.orderNumber")}:</span>
              <span className="text-slate-950 dark:text-white font-black text-base">#{placedOrder.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">{t("profile.status")}:</span>
              <span className="px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 font-bold text-[11px] border border-amber-200 dark:border-amber-800/40 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                {t("profile.statuses.pending")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">{t("checkout.address")}:</span>
              <span className="font-bold text-slate-900 dark:text-white truncate max-w-[220px]">{placedOrder.address}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">{t("checkout.phone")}:</span>
              <span className="font-bold text-slate-900 dark:text-white">{placedOrder.customer_phone || phone}</span>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-white/10">
              <span className="text-slate-500 dark:text-slate-400 font-bold">{t("cart.grandTotal")}:</span>
              <span className="text-xl font-black text-slate-950 dark:text-white">
                {Number(placedOrder.total_price).toFixed(2)} <span className="text-xs font-normal text-slate-400">{isRTL ? "د.أ" : "JOD"}</span>
              </span>
            </div>
          </div>

          {/* أزرار الإجراءات التالية */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
            <Link
              to="/profile"
              className="flex-1 py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold text-xs rounded-full transition shadow-sm flex items-center justify-center gap-2"
            >
              <span>📦</span>
              <span>{t("checkout.trackInProfile")}</span>
            </Link>
            <Link
              to="/"
              className="py-3.5 px-7 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-800 dark:text-white font-bold text-xs rounded-full transition text-center border border-slate-200/60 dark:border-white/10"
            >
              {t("checkout.backToStore")} 🛍️
            </Link>
          </div>

        </div>
      </main>
    );
  }

  // حالة 3: السلة فارغة
  if (!isLoadingCart && (!cartData.items || cartData.items.length === 0)) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center transition-colors duration-300">
        <div className="bg-white dark:bg-[#12151e] p-10 sm:p-12 rounded-[2.5rem] border border-slate-200/80 dark:border-white/10 shadow-sm max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white flex items-center justify-center text-3xl mx-auto mb-4 border border-slate-200 dark:border-white/10">
            🛒
          </div>
          <h2 className="text-2xl font-black text-slate-950 dark:text-white mb-2">{t("cart.emptyTitle")}</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mb-8 leading-relaxed">
            {t("cart.emptySubtitle")}
          </p>
          <Link
            to="/"
            className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold rounded-full text-xs transition shadow-sm inline-block"
          >
            {t("cart.startShopping")}
          </Link>
        </div>
      </main>
    );
  }

  async function handleSubmitOrder(e) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (!phone.trim()) {
      setError(isRTL ? "يرجى إدخال رقم الهاتف للتواصل عند التوصيل" : "Please provide phone number for delivery");
      setIsSubmitting(false);
      return;
    }

    if (!address.trim()) {
      setError(isRTL ? "يرجى إدخال العنوان بالتفصيل" : "Please provide detailed shipping address");
      setIsSubmitting(false);
      return;
    }

    try {
      const fullAddress = `${city} - ${address} ${notes.trim() ? `[${notes.trim()}]` : ""}`;

      const response = await api.post("/orders", {
        customer_phone: phone,
        address: fullAddress,
      });

      localStorage.removeItem("cached_cart");
      localStorage.setItem("cart_count", "0");
      if (onOrderPlaced) {
        onOrderPlaced(0);
      }

      setPlacedOrder(response.data.data);
      setIsSuccess(true);

    } catch (err) {
      console.error("فشل إنشاء الطلب:", err);
      setError(err.response?.data?.message || err.message || (isRTL ? "حدث خطأ أثناء تأكيد الطلب، يرجى المحاولة ثانية" : "Failed to place order, please try again"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 pb-16 transition-colors duration-300">
      
      {/* 🧭 شريط مسار التنقل الكبسولي */}
      <nav className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-full bg-white dark:bg-[#12151e] border border-slate-200/80 dark:border-white/10 shadow-xs mb-6 text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-slate-950 dark:hover:text-white transition font-bold">{t("nav.home")}</Link>
        <span>/</span>
        <Link to="/cart" className="hover:text-slate-950 dark:hover:text-white transition font-bold">{t("nav.cart")}</Link>
        <span>/</span>
        <span className="text-slate-950 dark:text-white font-black">{t("checkout.title")}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* 1. الجانب الأيمن: نموذج جمع بيانات الشحن والدفع (7 أعمدة) */}
        <div className="lg:col-span-7 bg-white dark:bg-[#12151e] rounded-[2rem] p-6 sm:p-8 border border-slate-200/80 dark:border-white/10 shadow-sm transition-all">
          
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-white/10">
            <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-white/10 text-slate-950 dark:text-white border border-slate-200/60 dark:border-white/10 flex items-center justify-center text-lg font-black">
              🚚
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-950 dark:text-white">{t("checkout.shippingSection")}</h2>
              <p className="text-xs text-slate-400 dark:text-slate-400">{t("checkout.subtitle")}</p>
            </div>
          </div>

          {error && (
            <div className="p-4 mb-6 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-400 text-xs font-bold flex items-center gap-2">
              <span>⚠️ {error}</span>
            </div>
          )}

          <form onSubmit={handleSubmitOrder} className="space-y-4">
            
            {/* الاسم الكامل والبريد */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t("checkout.fullName")}:</label>
                <input
                  type="text"
                  disabled
                  value={user.name}
                  className="w-full px-4 py-3 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10 rounded-2xl text-xs font-bold cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t("checkout.email")}:</label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full px-4 py-3 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10 rounded-2xl text-xs font-bold cursor-not-allowed"
                />
              </div>
            </div>

            {/* رقم الهاتف والمدينة */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t("checkout.phone")}: <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder={isRTL ? "مثال: 0791234567" : "e.g. +962 79 1234567"}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] text-slate-900 dark:text-white rounded-2xl text-xs font-bold transition outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t("checkout.city")}:</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] text-slate-900 dark:text-white rounded-2xl text-xs font-bold transition outline-none cursor-pointer"
                >
                  <option value="عمان">{isRTL ? "عمان" : "Amman"}</option>
                  <option value="إربد">{isRTL ? "إربد" : "Irbid"}</option>
                  <option value="الزرقاء">{isRTL ? "الزرقاء" : "Zarqa"}</option>
                  <option value="العقبة">{isRTL ? "العقبة" : "Aqaba"}</option>
                  <option value="الرياض">{isRTL ? "الرياض" : "Riyadh"}</option>
                  <option value="جدة">{isRTL ? "جدة" : "Jeddah"}</option>
                  <option value="دبي">{isRTL ? "دبي" : "Dubai"}</option>
                  <option value="الدوحة">{isRTL ? "الدوحة" : "Doha"}</option>
                </select>
              </div>
            </div>

            {/* العنوان التفصيلي */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t("checkout.address")}: <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder={isRTL ? "اسم الشارع، رقم البناية، الطابق، أو معلم قريب" : "Street name, building number, apartment, landmark..."}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] text-slate-900 dark:text-white rounded-2xl text-xs font-bold transition outline-none"
              />
            </div>

            {/* ملاحظات التوصيل */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t("checkout.notes")}:</label>
              <textarea
                rows="2"
                placeholder={isRTL ? "أوقات مفضلة للتوصيل، أو تعليمات خاصة لموقع التوصيل..." : "Preferred delivery time or gate access notes..."}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] text-slate-900 dark:text-white rounded-2xl text-xs font-medium transition outline-none resize-none"
              ></textarea>
            </div>

            {/* طريقة الدفع ككبسولات */}
            <div className="pt-4 border-t border-slate-100 dark:border-white/10">
              <h3 className="text-xs font-black text-slate-950 dark:text-white mb-3">{t("checkout.paymentSection")}:</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => setPaymentMethod("cod")}
                  className={`p-4 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition ${
                    paymentMethod === "cod"
                      ? "border-slate-950 dark:border-[#e2e8f0] bg-slate-950 dark:bg-[#e2e8f0] text-white dark:text-slate-950 shadow-sm"
                      : "border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#181c28] text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/20"
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    paymentMethod === "cod" ? "border-white dark:border-slate-950" : "border-slate-300 dark:border-slate-600"
                  }`}>
                    {paymentMethod === "cod" && <div className="w-2 h-2 rounded-full bg-white dark:bg-slate-950"></div>}
                  </div>
                  <div>
                    <p className={`text-xs font-black ${paymentMethod === "cod" ? "text-white dark:text-slate-950" : "text-slate-950 dark:text-white"}`}>
                      💵 {t("checkout.cod")}
                    </p>
                    <p className={`text-[10px] ${paymentMethod === "cod" ? "text-slate-300 dark:text-slate-700" : "text-slate-400 dark:text-slate-400"}`}>
                      {t("checkout.codDesc")}
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => setPaymentMethod("card")}
                  className={`p-4 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition ${
                    paymentMethod === "card"
                      ? "border-slate-950 dark:border-[#e2e8f0] bg-slate-950 dark:bg-[#e2e8f0] text-white dark:text-slate-950 shadow-sm"
                      : "border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#181c28] text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/20"
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    paymentMethod === "card" ? "border-white dark:border-slate-950" : "border-slate-300 dark:border-slate-600"
                  }`}>
                    {paymentMethod === "card" && <div className="w-2 h-2 rounded-full bg-white dark:bg-slate-950"></div>}
                  </div>
                  <div>
                    <p className={`text-xs font-black ${paymentMethod === "card" ? "text-white dark:text-slate-950" : "text-slate-950 dark:text-white"}`}>
                      💳 {t("checkout.onlinePay")}
                    </p>
                    <p className={`text-[10px] ${paymentMethod === "card" ? "text-slate-300 dark:text-slate-700" : "text-slate-400 dark:text-slate-400"}`}>
                      {t("checkout.onlinePayDesc")}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* زر تأكيد الطلب النهائي */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-slate-950 hover:bg-slate-800 active:scale-98 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-black text-sm rounded-full transition shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{isSubmitting ? t("checkout.processing") : `🛍️ ${t("checkout.placeOrder")}`}</span>
              </button>
            </div>

          </form>

        </div>

        {/* 2. الجانب الأيسر: ملخص المنتجات والفاتورة (5 أعمدة) */}
        <div className="lg:col-span-5 bg-white dark:bg-[#12151e] rounded-[2rem] p-6 sm:p-7 border border-slate-200/80 dark:border-white/10 shadow-sm sticky top-24 transition-all">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/10 mb-4">
            <h3 className="font-black text-slate-950 dark:text-white text-sm">{t("checkout.orderSummary")}</h3>
            <span className="text-xs font-bold px-3 py-1 bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-200 rounded-full border border-slate-200/60 dark:border-white/10">
              {cartData.items_count} {t("cart.itemsCount")}
            </span>
          </div>

          {/* قائمة كروت المنتجات المصغرة في السلة */}
          <div className="max-h-72 overflow-y-auto custom-scrollbar space-y-3 mb-6 px-3 py-1 divide-y divide-slate-100 dark:divide-white/5">
            {cartData.items?.map((item) => (
              <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.product?.image_url || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80"}
                    alt={item.product?.name}
                    className="w-12 h-12 object-cover rounded-2xl bg-slate-100 dark:bg-[#181c28] border border-slate-200/60 dark:border-white/10 shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs font-black text-slate-950 dark:text-white truncate">{item.product?.name}</h4>
                    <p className="text-[11px] text-slate-400 dark:text-slate-400 whitespace-nowrap">
                      {isRTL ? `الكمية: ${item.quantity} × ${Number(item.product?.price || 0).toFixed(2)} د.أ` : `Qty: ${item.quantity} × ${Number(item.product?.price || 0).toFixed(2)} JOD`}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-black text-slate-950 dark:text-white shrink-0 ms-2">
                  {((item.product?.price || 0) * item.quantity).toFixed(2)} {isRTL ? "د.أ" : "JOD"}
                </span>
              </div>
            ))}
          </div>

          {/* تفاصيل الحساب المالي النهائي */}
          <div className="pt-4 border-t border-slate-100 dark:border-white/10 space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span>{t("cart.subtotal")}:</span>
              <span className="font-bold text-slate-950 dark:text-white">{Number(cartData.total_price || 0).toFixed(2)} {isRTL ? "د.أ" : "JOD"}</span>
            </div>

            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span>{t("cart.shippingFee")}:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/40">{t("cart.freeShipping")} 🎉</span>
            </div>

            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span>{t("cart.tax")}:</span>
              <span className="font-bold text-slate-950 dark:text-white">{isRTL ? "مشمولة" : "Included"}</span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/10 text-sm">
              <span className="font-black text-slate-950 dark:text-white">{t("cart.grandTotal")}:</span>
              <span className="font-black text-xl text-slate-950 dark:text-white">
                {Number(cartData.total_price || 0).toFixed(2)} <span className="text-xs font-normal text-slate-400">{isRTL ? "د.أ" : "JOD"}</span>
              </span>
            </div>
          </div>

          {/* شارة الأمان */}
          <div className="mt-6 p-3 rounded-2xl bg-slate-50 dark:bg-[#181c28] border border-slate-100 dark:border-white/10 text-center text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center justify-center gap-1.5">
            <span>🛡️</span>
            <span>{isRTL ? "معلوماتك وبيانات الشحن مشفرة ومحمية 100%" : "256-bit encrypted secure checkout"}</span>
          </div>

        </div>

      </div>

    </main>
  );
}

export default CheckoutPage;
