import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";

function CartPage({ token: propToken, onOpenLogin: propOpenLogin, onCartUpdated }) {
  const auth = useAuth();
  const token = propToken !== undefined ? propToken : auth.token;
  const onOpenLogin = propOpenLogin || auth.openLoginModal;
  const { toast } = useToast();

  // 1. تقنية Cache-First: عرض فوري لمحتويات السلة من الكاش بدون انتظار السيرفر!
  const [cartData, setCartData] = useState(() => {
    try {
      const cached = localStorage.getItem("cached_cart");
      return cached ? JSON.parse(cached) : { items: [], items_count: 0, total_price: 0 };
    } catch {
      return { items: [], items_count: 0, total_price: 0 };
    }
  });

  // إذا كانت بيانات السلة مخزنة مسبقاً، لا داعي للانتظار وشاشة التحميل تفتح فوراً!
  const [isLoading, setIsLoading] = useState(() => {
    return !localStorage.getItem("cached_cart");
  });

  const [error, setError] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // 1. جلب محتويات السلة من السيرفر (مع خيار silent للتحديث في الخلفية بدون وميض)
  async function fetchCart(silent = false) {
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      if (!silent) setIsLoading(true);
      setError(null);

      // 🚀 جلب السلة عبر Axios الموحد
      const response = await api.get("/cart");
      const data = response.data?.data || { items: [], items_count: 0, total_price: 0 };
      setCartData(data);
      localStorage.setItem("cached_cart", JSON.stringify(data));

      // تحديث العداد العام في النافبار
      if (onCartUpdated) {
        onCartUpdated(data.items_count || 0);
      }
    } catch (err) {
      if (!silent) setError(err.response?.data?.message || err.message || "تعذر جلب بيانات السلة");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const hasCache = !!localStorage.getItem("cached_cart");
    // إذا كان هناك كاش، اطلب السيرفر بصمت في الخلفية لتحديث البيانات دون وميض
    fetchCart(hasCache);
  }, [token]);

  // 2. تحديث كمية منتج فورياً في 0 ثانية (Optimistic UI) ثم إرسال الطلب للسيرفر
  async function handleUpdateQuantity(itemId, type) {
    const itemToUpdate = cartData.items.find((i) => i.id === itemId);
    if (!itemToUpdate) return;

    const oldCartData = cartData;
    const oldQty = itemToUpdate.quantity;
    const newQty = type === "increase" ? oldQty + 1 : oldQty - 1;

    // فحص المخزون محلياً قبل أي شيء
    if (type === "increase" && itemToUpdate.product?.stock && newQty > itemToUpdate.product.stock) {
      toast.warning(`عذراً، أقصى كمية متوفرة في المخزون هي: ${itemToUpdate.product.stock}`);
      return;
    }

    // 🚀 تحديث الواجهة فوراً في 1 مللي ثانية (Optimistic Update)
    let newItems;
    if (newQty <= 0) {
      newItems = cartData.items.filter((i) => i.id !== itemId);
    } else {
      newItems = cartData.items.map((i) =>
        i.id === itemId ? { ...i, quantity: newQty } : i
      );
    }

    const newTotalPrice = newItems.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);
    const newItemsCount = newItems.reduce((sum, i) => sum + i.quantity, 0);

    const optimisticCart = {
      items: newItems,
      items_count: newItemsCount,
      total_price: Number(newTotalPrice.toFixed(2)),
    };

    setCartData(optimisticCart);
    localStorage.setItem("cached_cart", JSON.stringify(optimisticCart));
    if (onCartUpdated) onCartUpdated(newItemsCount);

    // 📡 إرسال الطلب للسيرفر بهدوء في الخلفية عبر Axios
    try {
      setActionLoadingId(itemId);
      await api.put(`/cart/${itemId}`, { type });

      // إذا نجح، نحدّث السلة بصمت في الخلفية لضمان تطابق البيانات
      fetchCart(true);
    } catch (err) {
      // إذا رفض السيرفر الطلب، نتراجع عن التحديث التفاؤلي
      setCartData(oldCartData);
      localStorage.setItem("cached_cart", JSON.stringify(oldCartData));
      if (onCartUpdated) onCartUpdated(oldCartData.items_count);
      toast.error(err.response?.data?.message || err.message || "فشل تحديث الكمية");
    } finally {
      setActionLoadingId(null);
    }
  }

  // 3. حذف عنصر فورياً من الشاشة (Optimistic UI)
  async function handleRemoveItem(itemId) {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج من سلتك؟")) return;

    const oldCartData = cartData;
    const newItems = cartData.items.filter((i) => i.id !== itemId);
    const newTotalPrice = newItems.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);
    const newItemsCount = newItems.reduce((sum, i) => sum + i.quantity, 0);

    const optimisticCart = {
      items: newItems,
      items_count: newItemsCount,
      total_price: Number(newTotalPrice.toFixed(2)),
    };

    // إخفاء المنتج فوراً في 0 ثانية من الشاشة
    setCartData(optimisticCart);
    localStorage.setItem("cached_cart", JSON.stringify(optimisticCart));
    if (onCartUpdated) onCartUpdated(newItemsCount);

    try {
      setActionLoadingId(itemId);
      // 🚀 إرسال طلب الحذف عبر Axios الموحد
      await api.delete(`/cart/${itemId}`);

      toast.success("تم حذف المنتج من السلة بنجاح!");
      fetchCart(true);
    } catch (err) {
      setCartData(oldCartData);
      localStorage.setItem("cached_cart", JSON.stringify(oldCartData));
      if (onCartUpdated) onCartUpdated(oldCartData.items_count);
      toast.error(err.response?.data?.message || err.message || "تعذر حذف المنتج");
    } finally {
      setActionLoadingId(null);
    }
  }

  // 4. إفراغ السلة بالكامل
  async function handleClearCart() {
    if (!confirm("هل تريد تفريغ سلة التسوق بالكامل؟")) return;

    try {
      setIsLoading(true);
      await api.delete("/cart");
      toast.success("تم إفراغ السلة بالكامل بنجاح!");
      await fetchCart();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "تعذر تفريغ السلة");
    } finally {
      setIsLoading(false);
    }
  }

  // حالة 1: المستخدم غير مسجل دخول
  if (!token) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white p-10 sm:p-12 rounded-[2.5rem] border border-slate-200/80 shadow-sm max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-900 flex items-center justify-center text-3xl mx-auto mb-4 border border-slate-200">
            🔐
          </div>
          <h2 className="text-2xl font-black text-slate-950 mb-2">سلة المشتريات مقفلة</h2>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed max-w-sm mx-auto">
            يرجى تسجيل الدخول إلى حسابك أولاً حتى تتمكن من استعراض المنتجات المحفوظة في سلتك وإتمام طلبك.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={onOpenLogin}
              className="px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-bold rounded-full text-xs transition shadow-sm cursor-pointer"
            >
              تسجيل الدخول الآن
            </button>
            <Link
              to="/"
              className="px-7 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-full text-xs transition text-center border border-slate-200/60"
            >
              العودة للمتجر 🛍️
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // حالة 2: جاري التحميل
  if (isLoading) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-slate-950 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-900 font-bold text-sm">جاري تحميل سلة المشتريات...</p>
      </main>
    );
  }

  // حالة 3: حدوث خطأ
  if (error) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-rose-200 p-8 sm:p-10 rounded-[2.5rem] max-w-md mx-auto shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-2xl mx-auto mb-3">
            ⚠️
          </div>
          <p className="text-rose-700 font-bold mb-5 text-sm">{error}</p>
          <button
            onClick={fetchCart}
            className="px-6 py-3 bg-rose-600 text-white rounded-full font-bold text-xs hover:bg-rose-700 transition cursor-pointer shadow-sm"
          >
            إعادة المحاولة 🔄
          </button>
        </div>
      </main>
    );
  }

  // حالة 4: السلة فارغة
  if (!cartData.items || cartData.items.length === 0) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white p-10 sm:p-12 rounded-[2.5rem] border border-slate-200/80 shadow-sm max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-900 flex items-center justify-center text-3xl mx-auto mb-4 border border-slate-200">
            🛒
          </div>
          <h2 className="text-2xl font-black text-slate-950 mb-2">سلتك فارغة حالياً!</h2>
          <p className="text-slate-400 text-xs sm:text-sm mb-8 leading-relaxed">
            لم تقم بإضافة أي منتج بعد، تصفح أرقى التشكيلات واختر ما يناسبك.
          </p>
          <Link
            to="/"
            className="inline-block px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-bold rounded-full text-xs transition shadow-sm cursor-pointer"
          >
            استكشف المنتجات الآن 🛍️
          </Link>
        </div>
      </main>
    );
  }

  // حالة 5: السلة تحتوي على منتجات!
  return (
    <main className="max-w-6xl mx-auto px-4 pb-16">
      
      {/* رأس الصفحة وزر العودة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 text-xs font-bold text-slate-600 hover:text-slate-950 shadow-xs mb-3 transition"
          >
            <span>←</span> العودة للمتجر
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black text-slate-950">سلة المشتريات</h1>
            <span className="px-3 py-1 rounded-full bg-slate-950 text-white font-bold text-xs">
              {cartData.items_count} قطعة
            </span>
          </div>
        </div>
        <button
          onClick={handleClearCart}
          className="self-start sm:self-auto text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/60 px-4 py-2 rounded-full transition cursor-pointer"
        >
          🗑️ إفراغ السلة بالكامل
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* قائمة المنتجات في السلة (العمود العريض) */}
        <div className="lg:col-span-2 space-y-4">
          {cartData.items.map((item) => {
            const product = item.product || {};
            const itemTotal = (product.price || 0) * item.quantity;
            const isBusy = actionLoadingId === item.id;

            return (
              <div
                key={item.id}
                className="bg-white p-4 sm:p-5 rounded-[2rem] border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 transition hover:border-slate-300"
              >
                {/* صورة وبيانات المنتج */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-20 h-20 rounded-2xl bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200/70 flex items-center justify-center">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl">📦</span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-950 text-base leading-tight mb-1">
                      {product.name || "منتج غير معروف"}
                    </h3>
                    <p className="text-xs text-slate-900 font-extrabold mb-1">
                      {Number(product.price || 0).toFixed(2)} د.أ
                    </p>
                    <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      المتوفر: {product.stock}
                    </span>
                  </div>
                </div>

                {/* أزرار زيادة ونقصان الكمية + الحذف */}
                <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  
                  {/* عداد الكمية ككبسولة ناعمة */}
                  <div className="flex items-center gap-1.5 bg-slate-100/90 p-1 rounded-full border border-slate-200/70">
                    <button
                      onClick={() => handleUpdateQuantity(item.id, "decrease")}
                      disabled={isBusy}
                      className="w-7 h-7 rounded-full bg-white hover:bg-slate-200 text-slate-900 font-bold flex items-center justify-center transition shadow-xs disabled:opacity-50 cursor-pointer text-xs"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-black text-slate-950 text-xs">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleUpdateQuantity(item.id, "increase")}
                      disabled={isBusy || item.quantity >= product.stock}
                      className="w-7 h-7 rounded-full bg-white hover:bg-slate-200 text-slate-900 font-bold flex items-center justify-center transition shadow-xs disabled:opacity-40 cursor-pointer text-xs"
                      title={item.quantity >= product.stock ? "وصلت لأقصى كمية بالمخزون" : ""}
                    >
                      +
                    </button>
                  </div>

                  {/* الإجمالي الفرعي وحذف المنتج */}
                  <div className="text-left min-w-[70px]">
                    <p className="text-sm font-black text-slate-950">
                      {itemTotal.toFixed(2)} <span className="text-[10px] text-slate-400 font-normal">د.أ</span>
                    </p>
                  </div>

                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    disabled={isBusy}
                    title="حذف هذا المنتج"
                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-400 border border-slate-200/60 flex items-center justify-center transition cursor-pointer text-xs"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* بطاقة ملخص الفاتورة الإجمالية (Sidebar) */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 shadow-sm sticky top-24">
            <h2 className="text-base font-black text-slate-950 mb-4 pb-3 border-b border-slate-100">
              ملخص الفاتورة 📋
            </h2>

            <div className="space-y-3 text-xs mb-6">
              <div className="flex justify-between text-slate-600">
                <span>عدد المنتجات:</span>
                <span className="font-bold text-slate-950">{cartData.items_count} قطعة</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>الشحن والتوصيل:</span>
                <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">مجاني 🎉</span>
              </div>
              <div className="flex justify-between items-baseline text-sm font-black text-slate-950 pt-3 border-t border-slate-100">
                <span>الإجمالي النهائي:</span>
                <span className="text-xl font-black text-slate-950">
                  {Number(cartData.total_price || 0).toFixed(2)} <span className="text-xs font-normal text-slate-400">د.أ</span>
                </span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 active:scale-98 text-white font-black text-xs rounded-full transition shadow-sm cursor-pointer text-center block mb-3"
            >
              متابعة إتمام الطلب 💳
            </Link>

            <Link
              to="/"
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-full transition text-center block border border-slate-200/60"
            >
              متابعة التسوق 🛍️
            </Link>
          </div>
        </div>

      </div>

    </main>
  );
}

export default CartPage;