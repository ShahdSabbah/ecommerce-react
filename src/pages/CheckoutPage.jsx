import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function CheckoutPage({ user: propUser, token: propToken, onOpenLogin, onOrderPlaced }) {
  const navigate = useNavigate();
  const auth = useAuth();

  // قراءة بيانات المستخدم والتوكن مباشرة من خزان AuthContext
  const user = propUser !== undefined ? propUser : auth.user;
  const token = propToken !== undefined ? propToken : auth.token;
  const handleOpenLogin = auth.openLoginModal || onOpenLogin;

  // 1. ذواكر السلة والتحميل
  const [cartData, setCartData] = useState(() => {
    try {
      const cached = localStorage.getItem("cached_cart");
      return cached ? JSON.parse(cached) : { items: [], items_count: 0, total_price: 0 };
    } catch {
      return { items: [], items_count: 0, total_price: 0 };
    }
  });
  const [isLoadingCart, setIsLoadingCart] = useState(true);

  // 2. ذواكر نموذج الشحن والتوصيل
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("غزة");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod"); // cod = Cash on Delivery

  // 3. ذواكر حالة إرسال الطلب والنجاح
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // جلب أحدث محتويات السلة من السيرفر عند فتح الصفحة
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
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white p-10 sm:p-12 rounded-[2.5rem] border border-slate-200/80 shadow-sm max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-900 flex items-center justify-center text-3xl mx-auto mb-4 border border-slate-200">
            🔐
          </div>
          <h2 className="text-2xl font-black text-slate-950 mb-2">إتمام الطلب يتطلب تسجيل الدخول</h2>
          <p className="text-slate-500 text-xs sm:text-sm mb-8 leading-relaxed max-w-xs mx-auto">
            لحفظ طلبك وإصدار فاتورتك ومتابعة شحنتك، يرجى تسجيل الدخول إلى حسابك أولاً.
          </p>
          <div className="space-y-3">
            <button
              onClick={handleOpenLogin}
              className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-bold rounded-full text-xs transition shadow-sm cursor-pointer"
            >
              تسجيل الدخول للمتابعة 🔐
            </button>
            <Link
              to="/cart"
              className="block w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-full text-xs transition text-center border border-slate-200/60"
            >
              العودة إلى السلة 🛍️
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // حالة 2: شاشة النجاح عند إتمام الطلب رسمياً في الداتابيز! 🎉
  if (isSuccess && placedOrder) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-[2.5rem] p-8 sm:p-12 border border-slate-200/80 shadow-sm text-center animate-in fade-in zoom-in-95 duration-300">
          
          <div className="w-20 h-20 bg-slate-950 text-white rounded-3xl flex items-center justify-center text-3xl mx-auto mb-6 shadow-md">
            ✓
          </div>

          <span className="px-4 py-1.5 bg-emerald-50 text-emerald-800 text-xs font-black rounded-full mb-3 inline-block border border-emerald-200">
            تم تسجيل طلبك بنجاح
          </span>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 mb-2">
            شكراً لك، {user.name} 🎉
          </h1>

          <p className="text-slate-500 text-xs sm:text-sm max-w-md mx-auto mb-8 leading-relaxed">
            تم استلام طلبك وهو الآن قيد التجهيز من قبل فريق متجر ZAIN. رقم الطلب الخاص بك للمتابعة هو:
          </p>

          {/* بطاقة معلومات الفاتورة والطلب */}
          <div className="bg-slate-50/80 rounded-[2rem] p-6 border border-slate-200/80 text-right max-w-lg mx-auto mb-8 space-y-3.5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/70 font-bold">
              <span className="text-slate-500">رقم الطلب (Order ID):</span>
              <span className="text-slate-950 font-black text-base">#{placedOrder.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">حالة الطلب:</span>
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 font-bold text-[11px] border border-amber-200 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                قيد المراجعة والتجهيز
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">عنوان التوصيل:</span>
              <span className="font-bold text-slate-900 truncate max-w-[220px]">{placedOrder.address}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">رقم هاتف المستلم:</span>
              <span className="font-bold text-slate-900">{placedOrder.customer_phone || phone}</span>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-200/70">
              <span className="text-slate-500 font-bold">المبلغ الإجمالي للدفع:</span>
              <span className="text-xl font-black text-slate-950">
                {Number(placedOrder.total_price).toFixed(2)} <span className="text-xs font-normal text-slate-400">د.أ</span>
              </span>
            </div>
          </div>

          {/* أزرار الإجراءات التالية */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
            <Link
              to="/profile"
              className="flex-1 py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs rounded-full transition shadow-sm flex items-center justify-center gap-2"
            >
              <span>📦</span>
              <span>متابعة حالة الطلب في بروفايلي</span>
            </Link>
            <Link
              to="/"
              className="py-3.5 px-7 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-full transition text-center border border-slate-200/60"
            >
              العودة للمتجر 🛍️
            </Link>
          </div>

        </div>
      </main>
    );
  }

  // حالة 3: السلة فارغة
  if (!isLoadingCart && (!cartData.items || cartData.items.length === 0)) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white p-10 sm:p-12 rounded-[2.5rem] border border-slate-200/80 shadow-sm max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-900 flex items-center justify-center text-3xl mx-auto mb-4 border border-slate-200">
            🛒
          </div>
          <h2 className="text-2xl font-black text-slate-950 mb-2">سلتك فارغة حالياً!</h2>
          <p className="text-slate-500 text-xs sm:text-sm mb-8 leading-relaxed">
            لا توجد منتجات في سلتك لإتمام الدفع عليها. تصفح متجرنا وأضف ما يعجبك أولاً!
          </p>
          <Link
            to="/"
            className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-bold rounded-full text-xs transition shadow-sm inline-block"
          >
            تصفح المنتجات الآن
          </Link>
        </div>
      </main>
    );
  }

  // 4. دالة إرسال الطلب إلى لارافيل (POST /api/orders)
  async function handleSubmitOrder(e) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (!phone.trim()) {
      setError("يرجى إدخال رقم الهاتف للتواصل عند التوصيل");
      setIsSubmitting(false);
      return;
    }

    if (!address.trim()) {
      setError("يرجى إدخال العنوان بالتفصيل (الشارع / رقم البناية)");
      setIsSubmitting(false);
      return;
    }

    try {
      const fullAddress = `مدينة ${city} - ${address} ${notes.trim() ? `[ملاحظات: ${notes.trim()}]` : ""}`;

      // 🚀 إرسال طلب إنشاء الطلب إلى Laravel API عبر Axios الموحد
      const response = await api.post("/orders", {
        customer_phone: phone,
        address: fullAddress,
      });

      // تنظيف السلة محلياً في الذاكرة والكاش
      localStorage.removeItem("cached_cart");
      localStorage.setItem("cart_count", "0");
      if (onOrderPlaced) {
        onOrderPlaced(0);
      }

      setPlacedOrder(response.data.data);
      setIsSuccess(true);

    } catch (err) {
      console.error("فشل إنشاء الطلب:", err);
      setError(err.response?.data?.message || err.message || "حدث خطأ أثناء تأكيد الطلب، يرجى المحاولة ثانية");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 pb-16">
      
      {/* 🧭 شريط مسار التنقل الكبسولي */}
      <nav className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-full bg-white border border-slate-200/80 shadow-xs mb-6 text-slate-500">
        <Link to="/" className="hover:text-slate-950 transition font-bold">الرئيسية</Link>
        <span>/</span>
        <Link to="/cart" className="hover:text-slate-950 transition font-bold">السلة</Link>
        <span>/</span>
        <span className="text-slate-950 font-black">إتمام الطلب والدفع</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* 1. الجانب الأيمن: نموذج جمع بيانات الشحن والدفع (7 أعمدة) */}
        <div className="lg:col-span-7 bg-white rounded-[2rem] p-6 sm:p-8 border border-slate-200/80 shadow-sm">
          
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
            <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-950 border border-slate-200/60 flex items-center justify-center text-lg font-black">
              🚚
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-950">عنوان الشحن والتوصيل</h2>
              <p className="text-xs text-slate-400">أدخل بياناتك بدقة لضمان وصول الشحنة في الموعد المحدد</p>
            </div>
          </div>

          {error && (
            <div className="p-4 mb-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <span>⚠️ {error}</span>
            </div>
          )}

          <form onSubmit={handleSubmitOrder} className="space-y-4">
            
            {/* الاسم الكامل والبريد (تلقائي من المستخدم) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">اسم المستلم:</label>
                <input
                  type="text"
                  disabled
                  value={user.name}
                  className="w-full px-4 py-3 bg-slate-100 text-slate-500 border border-slate-200 rounded-2xl text-xs font-bold cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">البريد الإلكتروني:</label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full px-4 py-3 bg-slate-100 text-slate-500 border border-slate-200 rounded-2xl text-xs font-bold cursor-not-allowed"
                />
              </div>
            </div>

            {/* رقم الهاتف والمدينة */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  رقم الهاتف للتواصل: <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="مثال: 0599123456"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 focus:border-slate-950 focus:bg-white rounded-2xl text-xs font-bold transition outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">المدينة / المنطقة:</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 focus:border-slate-950 focus:bg-white rounded-2xl text-xs font-bold transition outline-none cursor-pointer"
                >
                  <option value="غزة">غزة</option>
                  <option value="رام الله">رام الله</option>
                  <option value="القدس">القدس</option>
                  <option value="نابلس">نابلس</option>
                  <option value="الخليل">الخليل</option>
                  <option value="عمان">عمان</option>
                  <option value="أخرى">منطقة أخرى</option>
                </select>
              </div>
            </div>

            {/* العنوان التفصيلي */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                العنوان بالتفصيل: <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="اسم الشارع، رقم البناية، الطابق، أو معلم قريب"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 focus:border-slate-950 focus:bg-white rounded-2xl text-xs font-bold transition outline-none"
              />
            </div>

            {/* ملاحظات التوصيل */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">ملاحظات للمندوب (اختياري):</label>
              <textarea
                rows="2"
                placeholder="أوقات مفضلة للتوصيل، أو تعليمات خاصة لموقع التوصيل..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 focus:border-slate-950 focus:bg-white rounded-2xl text-xs font-medium transition outline-none resize-none"
              ></textarea>
            </div>

            {/* طريقة الدفع ككبسولات / بطاقات ناعمة */}
            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-xs font-black text-slate-950 mb-3">اختر طريقة الدفع:</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => setPaymentMethod("cod")}
                  className={`p-4 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition ${
                    paymentMethod === "cod"
                      ? "border-slate-950 bg-slate-950 text-white shadow-sm"
                      : "border-slate-200/80 bg-white text-slate-800 hover:border-slate-300"
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    paymentMethod === "cod" ? "border-white" : "border-slate-300"
                  }`}>
                    {paymentMethod === "cod" && <div className="w-2 h-2 rounded-full bg-white"></div>}
                  </div>
                  <div>
                    <p className={`text-xs font-black ${paymentMethod === "cod" ? "text-white" : "text-slate-950"}`}>
                      💵 الدفع عند الاستلام
                    </p>
                    <p className={`text-[10px] ${paymentMethod === "cod" ? "text-slate-300" : "text-slate-400"}`}>
                      ادفع نقداً عند استلام شحنتك
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => setPaymentMethod("card")}
                  className={`p-4 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition ${
                    paymentMethod === "card"
                      ? "border-slate-950 bg-slate-950 text-white shadow-sm"
                      : "border-slate-200/80 bg-white text-slate-800 hover:border-slate-300"
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    paymentMethod === "card" ? "border-white" : "border-slate-300"
                  }`}>
                    {paymentMethod === "card" && <div className="w-2 h-2 rounded-full bg-white"></div>}
                  </div>
                  <div>
                    <p className={`text-xs font-black ${paymentMethod === "card" ? "text-white" : "text-slate-950"}`}>
                      💳 بطاقة بنكية (تجريبي)
                    </p>
                    <p className={`text-[10px] ${paymentMethod === "card" ? "text-slate-300" : "text-slate-400"}`}>
                      دفع إلكتروني فوري وآمن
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
                className="w-full py-4 bg-slate-950 hover:bg-slate-800 active:scale-98 text-white font-black text-sm rounded-full transition shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{isSubmitting ? "جاري تسجيل طلبك في السيرفر..." : "🛍️ تأكيد الطلب والدفع الآن"}</span>
              </button>
            </div>

          </form>

        </div>

        {/* 2. الجانب الأيسر: ملخص المنتجات والفاتورة (5 أعمدة) */}
        <div className="lg:col-span-5 bg-white rounded-[2rem] p-6 sm:p-7 border border-slate-200/80 shadow-sm sticky top-24">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <h3 className="font-black text-slate-950 text-sm">ملخص المنتجات في سلتك</h3>
            <span className="text-xs font-bold px-3 py-1 bg-slate-100 text-slate-800 rounded-full border border-slate-200/60">
              {cartData.items_count} عناصر
            </span>
          </div>

          {/* قائمة كروت المنتجات المصغرة في السلة */}
          <div className="max-h-64 overflow-y-auto space-y-3 mb-6 pr-1 divide-y divide-slate-100">
            {cartData.items?.map((item) => (
              <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={item.product?.image_url || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80"}
                    alt={item.product?.name}
                    className="w-12 h-12 object-cover rounded-2xl bg-slate-100 border border-slate-200/60 shrink-0"
                  />
                  <div>
                    <h4 className="text-xs font-black text-slate-950 line-clamp-1">{item.product?.name}</h4>
                    <p className="text-[11px] text-slate-400">
                      الكمية: {item.quantity} × {Number(item.product?.price || 0).toFixed(2)} د.أ
                    </p>
                  </div>
                </div>
                <span className="text-xs font-black text-slate-950 shrink-0">
                  {((item.product?.price || 0) * item.quantity).toFixed(2)} د.أ
                </span>
              </div>
            ))}
          </div>

          {/* تفاصيل الحساب المالي النهائي */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>المجموع الفرعي للمنتجات:</span>
              <span className="font-bold text-slate-950">{Number(cartData.total_price || 0).toFixed(2)} د.أ</span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>تكلفة التوصيل والشحن:</span>
              <span className="font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">مجاناً 🎉</span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>الضريبة المضافة:</span>
              <span className="font-bold text-slate-950">مشمولة في السعر</span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-sm">
              <span className="font-black text-slate-950">المجموع الإجمالي:</span>
              <span className="font-black text-xl text-slate-950">
                {Number(cartData.total_price || 0).toFixed(2)} <span className="text-xs font-normal text-slate-400">د.أ</span>
              </span>
            </div>
          </div>

          {/* شارة الأمان */}
          <div className="mt-6 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-center text-[11px] text-slate-500 font-medium flex items-center justify-center gap-1.5">
            <span>🛡️</span>
            <span>معلوماتك وبيانات الشحن مشفرة ومحمية 100%</span>
          </div>

        </div>

      </div>

    </main>
  );
}

export default CheckoutPage;
