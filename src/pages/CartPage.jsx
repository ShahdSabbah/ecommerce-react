import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

function CartPage({ token: propToken, onOpenLogin: propOpenLogin, onCartUpdated }) {
  const auth = useAuth();
  const token = propToken !== undefined ? propToken : auth.token;
  const onOpenLogin = propOpenLogin || auth.openLoginModal;
  const { toast } = useToast();
  const { t, isRTL } = useLanguage();

  const [cartData, setCartData] = useState(() => {
    try {
      const cached = localStorage.getItem("cached_cart");
      return cached ? JSON.parse(cached) : { items: [], items_count: 0, total_price: 0 };
    } catch {
      return { items: [], items_count: 0, total_price: 0 };
    }
  });

  const [isLoading, setIsLoading] = useState(() => {
    return !localStorage.getItem("cached_cart");
  });

  const [error, setError] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  async function fetchCart(silent = false) {
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      if (!silent) setIsLoading(true);
      setError(null);

      const response = await api.get("/cart");
      const data = response.data?.data || { items: [], items_count: 0, total_price: 0 };
      setCartData(data);
      localStorage.setItem("cached_cart", JSON.stringify(data));

      if (onCartUpdated) {
        onCartUpdated(data.items_count || 0);
      }
    } catch (err) {
      if (!silent) setError(err.response?.data?.message || err.message || (isRTL ? "تعذر جلب بيانات السلة" : "Could not load cart"));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const hasCache = !!localStorage.getItem("cached_cart");
    fetchCart(hasCache);
  }, [token]);

  async function handleUpdateQuantity(itemId, type) {
    const itemToUpdate = cartData.items.find((i) => i.id === itemId);
    if (!itemToUpdate) return;

    const oldCartData = cartData;
    const oldQty = itemToUpdate.quantity;
    const newQty = type === "increase" ? oldQty + 1 : oldQty - 1;

    if (type === "increase" && itemToUpdate.product?.stock && newQty > itemToUpdate.product.stock) {
      toast.warning(isRTL ? `عذراً، أقصى كمية متوفرة في المخزون هي: ${itemToUpdate.product.stock}` : `Maximum available stock is: ${itemToUpdate.product.stock}`);
      return;
    }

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

    try {
      setActionLoadingId(itemId);
      await api.put(`/cart/${itemId}`, { type });
      fetchCart(true);
    } catch (err) {
      setCartData(oldCartData);
      localStorage.setItem("cached_cart", JSON.stringify(oldCartData));
      if (onCartUpdated) onCartUpdated(oldCartData.items_count);
      toast.error(err.response?.data?.message || err.message || (isRTL ? "فشل تحديث الكمية" : "Quantity update failed"));
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleRemoveItem(itemId) {
    if (!confirm(isRTL ? "هل أنت متأكد من حذف هذا المنتج من سلتك؟" : "Remove this item from cart?")) return;

    const oldCartData = cartData;
    const newItems = cartData.items.filter((i) => i.id !== itemId);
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

    try {
      setActionLoadingId(itemId);
      await api.delete(`/cart/${itemId}`);
      toast.success(isRTL ? "تم حذف المنتج من السلة بنجاح!" : "Item removed from cart!");
      fetchCart(true);
    } catch (err) {
      setCartData(oldCartData);
      localStorage.setItem("cached_cart", JSON.stringify(oldCartData));
      if (onCartUpdated) onCartUpdated(oldCartData.items_count);
      toast.error(err.response?.data?.message || err.message || (isRTL ? "تعذر حذف المنتج" : "Could not remove item"));
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleClearCart() {
    if (!confirm(isRTL ? "هل تريد تفريغ سلة التسوق بالكامل؟" : "Empty entire shopping cart?")) return;

    try {
      setIsLoading(true);
      await api.delete("/cart");
      toast.success(isRTL ? "تم إفراغ السلة بالكامل بنجاح!" : "Cart emptied successfully!");
      await fetchCart();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || (isRTL ? "تعذر تفريغ السلة" : "Could not empty cart"));
    } finally {
      setIsLoading(false);
    }
  }

  // حالة 1: المستخدم غير مسجل دخول
  if (!token) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center transition-colors duration-300">
        <div className="bg-white dark:bg-[#12151e] p-10 sm:p-12 rounded-[2.5rem] border border-slate-200/80 dark:border-white/10 shadow-sm max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white flex items-center justify-center text-3xl mx-auto mb-4 border border-slate-200 dark:border-white/10">
            🔐
          </div>
          <h2 className="text-2xl font-black text-slate-950 dark:text-white mb-2">{isRTL ? "سلة المشتريات مقفلة" : "Sign In Required"}</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed max-w-sm mx-auto">
            {isRTL ? "يرجى تسجيل الدخول إلى حسابك أولاً حتى تتمكن من استعراض المنتجات المحفوظة في سلتك وإتمام طلبك." : "Please sign in to view your shopping cart and complete checkout."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={onOpenLogin}
              className="px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold rounded-full text-xs transition shadow-sm cursor-pointer"
            >
              {t("nav.login")}
            </button>
            <Link
              to="/"
              className="px-7 py-3.5 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-800 dark:text-white font-bold rounded-full text-xs transition text-center border border-slate-200/60 dark:border-white/10"
            >
              {isRTL ? "العودة للمتجر 🛍️" : "Back to Store 🛍️"}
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
        <div className="w-12 h-12 border-4 border-slate-200 dark:border-slate-800 border-t-slate-950 dark:border-t-white rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-900 dark:text-white font-bold text-sm">{t("common.loading")}</p>
      </main>
    );
  }

  // حالة 3: حدوث خطأ
  if (error) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white dark:bg-[#12151e] border border-rose-200 dark:border-rose-900/40 p-8 sm:p-10 rounded-[2.5rem] max-w-md mx-auto shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center text-2xl mx-auto mb-3">
            ⚠️
          </div>
          <p className="text-rose-700 dark:text-rose-400 font-bold mb-5 text-sm">{error}</p>
          <button
            onClick={fetchCart}
            className="px-6 py-3 bg-rose-600 text-white rounded-full font-bold text-xs hover:bg-rose-700 transition cursor-pointer shadow-sm"
          >
            {isRTL ? "إعادة المحاولة 🔄" : "Retry 🔄"}
          </button>
        </div>
      </main>
    );
  }

  // حالة 4: السلة فارغة
  if (!cartData.items || cartData.items.length === 0) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center transition-colors duration-300">
        <div className="bg-white dark:bg-[#12151e] p-10 sm:p-12 rounded-[2.5rem] border border-slate-200/80 dark:border-white/10 shadow-sm max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white flex items-center justify-center text-3xl mx-auto mb-4 border border-slate-200 dark:border-white/10">
            🛒
          </div>
          <h2 className="text-2xl font-black text-slate-950 dark:text-white mb-2">{t("cart.emptyTitle")}</h2>
          <p className="text-slate-400 dark:text-slate-400 text-xs sm:text-sm mb-8 leading-relaxed">
            {t("cart.emptySubtitle")}
          </p>
          <Link
            to="/"
            className="inline-block px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold rounded-full text-xs transition shadow-sm cursor-pointer"
          >
            {t("cart.startShopping")} 🛍️
          </Link>
        </div>
      </main>
    );
  }

  // حالة 5: السلة تحتوي على منتجات
  return (
    <main className="max-w-6xl mx-auto px-4 pb-16 transition-colors duration-300">
      
      {/* رأس الصفحة وزر العودة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#12151e] border border-slate-200/80 dark:border-white/10 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white shadow-xs mb-3 transition"
          >
            <span>{isRTL ? "←" : "→"}</span> {isRTL ? "العودة للمتجر" : "Back to Store"}
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black text-slate-950 dark:text-white">{t("cart.title")}</h1>
            <span className="px-3 py-1 rounded-full bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 font-bold text-xs">
              {cartData.items_count} {t("cart.itemsCount")}
            </span>
          </div>
        </div>
        <button
          onClick={handleClearCart}
          className="self-start sm:self-auto text-xs font-bold text-rose-600 dark:text-rose-400 hover:text-rose-700 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200/60 dark:border-rose-900/40 px-4 py-2 rounded-full transition cursor-pointer"
        >
          🗑️ {t("cart.clearCart")}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* قائمة المنتجات في السلة */}
        <div className="lg:col-span-2 space-y-4">
          {cartData.items.map((item) => {
            const product = item.product || {};
            const itemTotal = (product.price || 0) * item.quantity;
            const isBusy = actionLoadingId === item.id;

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-[#12151e] p-4 sm:p-5 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 transition hover:border-slate-300 dark:hover:border-white/20"
              >
                {/* صورة وبيانات المنتج */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-[#181c28] overflow-hidden flex-shrink-0 border border-slate-200/70 dark:border-white/10 flex items-center justify-center">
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
                    <h3 className="font-black text-slate-950 dark:text-white text-base leading-tight mb-1">
                      {product.name || (isRTL ? "منتج غير معروف" : "Unknown Item")}
                    </h3>
                    <p className="text-xs text-slate-900 dark:text-slate-200 font-extrabold mb-1">
                      {Number(product.price || 0).toFixed(2)} {isRTL ? "د.أ" : "JOD"}
                    </p>
                    <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                      {isRTL ? `المتوفر: ${product.stock}` : `Stock: ${product.stock}`}
                    </span>
                  </div>
                </div>

                {/* أزرار زيادة ونقصان الكمية + الحذف */}
                <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-white/10">
                  
                  {/* عداد الكمية ككبسولة ناعمة */}
                  <div className="flex items-center gap-1.5 bg-slate-100/90 dark:bg-[#181c28] p-1 rounded-full border border-slate-200/70 dark:border-white/10">
                    <button
                      onClick={() => handleUpdateQuantity(item.id, "decrease")}
                      disabled={isBusy}
                      className="w-7 h-7 rounded-full bg-[#f1f5f9] dark:bg-[#252b3d] hover:bg-[#e2e8f0] dark:hover:bg-[#2f374d] text-slate-900 dark:text-white font-bold flex items-center justify-center transition shadow-xs disabled:opacity-50 cursor-pointer text-xs"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-black text-slate-950 dark:text-white text-xs">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleUpdateQuantity(item.id, "increase")}
                      disabled={isBusy || item.quantity >= product.stock}
                      className="w-7 h-7 rounded-full bg-[#f1f5f9] dark:bg-[#252b3d] hover:bg-[#e2e8f0] dark:hover:bg-[#2f374d] text-slate-900 dark:text-white font-bold flex items-center justify-center transition shadow-xs disabled:opacity-40 cursor-pointer text-xs"
                      title={item.quantity >= product.stock ? (isRTL ? "وصلت لأقصى كمية بالمخزون" : "Max stock reached") : ""}
                    >
                      +
                    </button>
                  </div>

                  {/* الإجمالي الفرعي وحذف المنتج */}
                  <div className="text-left min-w-[70px]">
                    <p className="text-sm font-black text-slate-950 dark:text-white">
                      {itemTotal.toFixed(2)} <span className="text-[10px] text-slate-400 font-normal">{isRTL ? "د.أ" : "JOD"}</span>
                    </p>
                  </div>

                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    disabled={isBusy}
                    title={isRTL ? "حذف هذا المنتج" : "Remove item"}
                    className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 text-slate-400 border border-slate-200/60 dark:border-white/10 flex items-center justify-center transition cursor-pointer text-xs"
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
          <div className="bg-white dark:bg-[#12151e] p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm sticky top-24">
            <h2 className="text-base font-black text-slate-950 dark:text-white mb-4 pb-3 border-b border-slate-100 dark:border-white/10">
              {t("cart.summary")} 📋
            </h2>

            <div className="space-y-3 text-xs mb-6">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>{isRTL ? "عدد المنتجات:" : "Total Items:"}</span>
                <span className="font-bold text-slate-950 dark:text-white">{cartData.items_count} {isRTL ? "قطعة" : "items"}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>{t("cart.shippingFee")}:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/40">{t("cart.freeShipping")} 🎉</span>
              </div>
              <div className="flex justify-between items-baseline text-sm font-black text-slate-950 dark:text-white pt-3 border-t border-slate-100 dark:border-white/10">
                <span>{t("cart.grandTotal")}:</span>
                <span className="text-xl font-black text-slate-950 dark:text-white">
                  {Number(cartData.total_price || 0).toFixed(2)} <span className="text-xs font-normal text-slate-400">{isRTL ? "د.أ" : "JOD"}</span>
                </span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] active:scale-98 font-black text-xs rounded-full transition shadow-sm cursor-pointer text-center block mb-3"
            >
              {t("cart.proceedCheckout")} 💳
            </Link>

            <Link
              to="/"
              className="w-full py-3 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-full transition text-center block border border-slate-200/60 dark:border-white/10"
            >
              {t("cart.continueShopping")} 🛍️
            </Link>
          </div>
        </div>

      </div>

    </main>
  );
}

export default CartPage;
