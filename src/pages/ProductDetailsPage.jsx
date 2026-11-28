import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

function ProductDetailsPage({ onAddToCart, favoriteIds = [], onToggleFavorite }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, isRTL, translateCategory } = useLanguage();

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isAddedSuccess, setIsAddedSuccess] = useState(false);

  useEffect(() => {
    async function fetchProductDetails() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await api.get(`/products/${id}`);

        if (response.data && response.data.data) {
          setProduct(response.data.data);
        } else {
          throw new Error(isRTL ? "لم يتم العثور على بيانات هذا المنتج" : "Product data not found");
        }
      } catch (err) {
        console.error("خطأ في جلب تفاصيل المنتج:", err);
        setError(err.response?.data?.message || err.message || (isRTL ? "المنتج غير موجود أو تم حذفه" : "Product not found"));
      } finally {
        setIsLoading(false);
      }
    }

    fetchProductDetails();
    setQuantity(1);
  }, [id, isRTL]);

  function handleIncrease() {
    if (product && quantity < (product.stock || 99)) {
      setQuantity((prev) => prev + 1);
    }
  }

  function handleDecrease() {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  }

  function handleAddToCartClick() {
    if (!product || product.stock <= 0) return;

    if (onAddToCart) {
      onAddToCart(product, quantity);
    }

    setIsAddedSuccess(true);
    setTimeout(() => setIsAddedSuccess(false), 2500);
  }

  // 1. حالة التحميل (Loading State)
  if (isLoading) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="bg-white dark:bg-[#12151e] rounded-[2.5rem] p-8 border border-slate-200/80 dark:border-white/10 shadow-sm flex flex-col md:flex-row gap-8 animate-pulse">
          <div className="w-full md:w-1/2 h-96 bg-slate-100 dark:bg-white/5 rounded-[2rem]"></div>
          <div className="w-full md:w-1/2 space-y-4">
            <div className="h-5 bg-slate-100 dark:bg-white/5 rounded-full w-1/4"></div>
            <div className="h-9 bg-slate-100 dark:bg-white/5 rounded-2xl w-3/4"></div>
            <div className="h-7 bg-slate-100 dark:bg-white/5 rounded-xl w-1/3"></div>
            <div className="h-28 bg-slate-100 dark:bg-white/5 rounded-2xl w-full"></div>
            <div className="h-12 bg-slate-100 dark:bg-white/5 rounded-full w-full"></div>
          </div>
        </div>
      </main>
    );
  }

  // 2. حالة الخطأ (Error State)
  if (error || !product) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white dark:bg-[#12151e] p-10 sm:p-12 rounded-[2.5rem] border border-slate-200/80 dark:border-white/10 shadow-sm max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white flex items-center justify-center text-3xl mx-auto mb-4 border border-slate-200 dark:border-white/10">
            🔍
          </div>
          <h2 className="text-2xl font-black text-slate-950 dark:text-white mb-2">
            {isRTL ? "عذراً، المنتج غير متوفر!" : "Product Not Found!"}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mb-8">{error || (isRTL ? "لم نتمكن من العثور على هذا المنتج في المتجر" : "Could not find this product in our catalog")}</p>
          <button
            onClick={() => navigate("/")}
            className="px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold rounded-full text-xs transition shadow-sm cursor-pointer"
          >
            {isRTL ? "← العودة إلى المتجر العام" : "← Back to Store"}
          </button>
        </div>
      </main>
    );
  }

  // 3. حالة النجاح وعرض تفاصيل المنتج بالكامل
  return (
    <main className="max-w-6xl mx-auto px-4 pb-16 transition-colors duration-300">
      
      {/* 🧭 شريط مسار التنقل الكبسولي (Breadcrumb) */}
      <nav className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-full bg-white dark:bg-[#12151e] border border-slate-200/80 dark:border-white/10 shadow-xs mb-6 text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-slate-950 dark:hover:text-white transition font-bold">
          {t("nav.home")}
        </Link>
        <span>/</span>
        <span className="text-slate-400 dark:text-slate-500">{t("nav.store")}</span>
        <span>/</span>
        <span className="text-slate-950 dark:text-white font-black truncate max-w-xs">{product.name}</span>
      </nav>

      {/* 📦 بطاقة تفاصيل المنتج الفاخرة */}
      <div className="bg-white dark:bg-[#12151e] rounded-[2.5rem] border border-slate-200/80 dark:border-white/10 shadow-sm dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden p-6 md:p-10 transition-all">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          
          {/* العمود الأول: صورة المنتج الكبيرة */}
          <div className="relative rounded-[2rem] overflow-hidden bg-slate-50 dark:bg-[#181c28] border border-slate-200/60 dark:border-white/10 flex items-center justify-center min-h-[380px] group">
            <img
              src={
                product.image_url ||
                "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"
              }
              alt={product.name}
              className="w-full h-full max-h-[460px] object-contain p-6 group-hover:scale-105 transition-transform duration-300"
            />

            {/* زر المفضلة الدائري الفاخر */}
            <button
              onClick={() => onToggleFavorite && onToggleFavorite(product.id)}
              className={`absolute top-4 ${isRTL ? "right-4" : "left-4"} w-11 h-11 rounded-full bg-[#f1f5f9]/95 dark:bg-[#12151e]/95 backdrop-blur-sm shadow-sm flex items-center justify-center text-base hover:scale-110 active:scale-90 transition cursor-pointer border border-slate-200/80 dark:border-white/10`}
              title={favoriteIds.includes(product.id) ? (isRTL ? "إزالة من المفضلة" : "Remove from Wishlist") : (isRTL ? "إضافة للمفضلة" : "Add to Wishlist")}
            >
              {favoriteIds.includes(product.id) ? "❤️" : "🤍"}
            </button>
            {product.stock <= 0 && (
              <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center">
                <span className="px-5 py-2.5 bg-slate-950 text-white font-black text-xs rounded-full border border-white/20 shadow-lg">
                  ❌ {t("store.outOfStock")}
                </span>
              </div>
            )}
          </div>

          {/* العمود الثاني: بيانات ومواصفات المنتج وإجراء الشراء */}
          <div className="flex flex-col justify-between">
            <div>
              {/* شارة القسم وشارات المخزون ككبسولات */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-3.5 py-1 bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-full border border-slate-200/60 dark:border-white/10">
                  {translateCategory(product.category?.name)}
                </span>

                {product.stock > 5 ? (
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    {isRTL ? `متوفر في المخزن (${product.stock} قطعة)` : `In Stock (${product.stock} pieces)`}
                  </span>
                ) : product.stock > 0 ? (
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    {isRTL ? `متبقي (${product.stock} قطع)` : `Low Stock (${product.stock} left)`}
                  </span>
                ) : (
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10">
                    {t("store.outOfStock")}
                  </span>
                )}
              </div>

              {/* اسم المنتج */}
              <h1 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white leading-tight mb-3">
                {product.name}
              </h1>

              {/* السعر في بطاقة ناعمة */}
              <div className="flex items-baseline gap-2 mb-6 p-4 bg-slate-50/80 dark:bg-[#181c28] rounded-[1.5rem] border border-slate-200/70 dark:border-white/10">
                <span className="text-xs text-slate-400 dark:text-slate-400 font-bold">{isRTL ? "السعر:" : "Price:"}</span>
                <span className="text-3xl font-black text-slate-950 dark:text-white">
                  {Number(product.price).toFixed(2)}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{isRTL ? "د.أ" : "JOD"}</span>
              </div>

              {/* وصف المنتج */}
              <div className="mb-6">
                <h3 className="text-xs font-black text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                  {t("product.description")}:
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed whitespace-pre-line bg-slate-50/50 dark:bg-[#181c28]/60 p-4 rounded-2xl border border-slate-200/60 dark:border-white/10">
                  {product.description || (isRTL ? "لا يوجد وصف إضافي متوفر لهذا المنتج حالياً." : "No additional description available for this product.")}
                </p>
              </div>
            </div>

            {/* محدد الكمية وزر الإضافة للسلة ككبسولات Nixtio */}
            <div className="pt-6 border-t border-slate-100 dark:border-white/10 space-y-4">
              
              {product.stock > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{t("product.quantity")}:</span>
                  <div className="flex items-center gap-2 bg-slate-100/90 dark:bg-[#181c28] p-1.5 rounded-full border border-slate-200/70 dark:border-white/10">
                    <button
                      onClick={handleDecrease}
                      disabled={quantity <= 1}
                      className="w-8 h-8 rounded-full bg-[#f1f5f9] dark:bg-[#252b3d] hover:bg-[#e2e8f0] dark:hover:bg-[#2f374d] text-slate-900 dark:text-white font-black text-xs flex items-center justify-center transition disabled:opacity-40 cursor-pointer shadow-xs"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-black text-xs text-slate-950 dark:text-white">
                      {quantity}
                    </span>
                    <button
                      onClick={handleIncrease}
                      disabled={quantity >= product.stock}
                      className="w-8 h-8 rounded-full bg-[#f1f5f9] dark:bg-[#252b3d] hover:bg-[#e2e8f0] dark:hover:bg-[#2f374d] text-slate-900 dark:text-white font-black text-xs flex items-center justify-center transition disabled:opacity-40 cursor-pointer shadow-xs"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* زر الشراء والإضافة للسلة ككبسولة سوداء صلبة */}
              <div className="flex flex-col sm:flex-row gap-3">
                {product.stock > 0 ? (
                  <button
                    onClick={handleAddToCartClick}
                    className="flex-1 py-4 bg-slate-950 hover:bg-slate-800 active:scale-98 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-black rounded-full text-xs sm:text-sm transition shadow-sm cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>🛍️</span>
                    <span>{isAddedSuccess ? (isRTL ? "✅ تمت الإضافة إلى سلتك بنجاح!" : "✅ Added to Cart!") : `${t("store.addToCart")} (${quantity})`}</span>
                  </button>
                ) : (
                  <button
                    disabled
                    className="flex-1 py-4 bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-slate-500 font-bold rounded-full text-xs sm:text-sm cursor-not-allowed text-center border border-slate-200/60 dark:border-white/10"
                  >
                    {t("store.outOfStock")}
                  </button>
                )}

                <Link
                  to="/"
                  className="px-6 py-4 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-800 dark:text-white font-bold rounded-full text-xs sm:text-sm transition text-center border border-slate-200/60 dark:border-white/10"
                >
                  {isRTL ? "← متابعة التسوق" : "← Continue Shopping"}
                </Link>
              </div>

              {/* مميزات سريعة لراحة المشتري */}
              <div className="grid grid-cols-3 gap-2.5 pt-4 text-center text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                <div className="p-3 bg-slate-50/80 dark:bg-[#181c28] rounded-2xl border border-slate-200/60 dark:border-white/10">
                  <span className="block text-base mb-1">🚚</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{isRTL ? "شحن سريع" : "Fast Delivery"}</span>
                </div>
                <div className="p-3 bg-slate-50/80 dark:bg-[#181c28] rounded-2xl border border-slate-200/60 dark:border-white/10">
                  <span className="block text-base mb-1">🛡️</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{isRTL ? "ضمان ZAIN" : "ZAIN Guarantee"}</span>
                </div>
                <div className="p-3 bg-slate-50/80 dark:bg-[#181c28] rounded-2xl border border-slate-200/60 dark:border-white/10">
                  <span className="block text-base mb-1">💳</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{isRTL ? "دفع آمن 100%" : "100% Secure"}</span>
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>

    </main>
  );
}

export default ProductDetailsPage;
