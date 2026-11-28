import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { useLanguage } from "../context/LanguageContext";

function StorePage({
  products,
  categories,
  uniqueCategories,
  isLoading,
  error,
  onAddToCart,
  handleLoadMore,
  currentPage,
  lastPage,
  isLoadingMore,
  totalProducts,
  favoriteIds = [],
  onToggleFavorite,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { t, isRTL, lang, translateCategory, getCategoryIcon } = useLanguage();

  // 1. حالات الفلترة والبحث الخاصة بصفحة المتجر فقط (Local UI State)
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // 2. جميع المنتجات المطابقة للبحث في عموم الكتالوج مع دعم البحث بالعربي والإنجليزي
  const searchResultsAll = searchQuery.trim()
    ? products.filter((p) => {
        const q = searchQuery.toLowerCase().trim();
        const catName = categories.find((c) => c.id === p.category_id)?.name || "";
        const catNameEn = translateCategory(catName, "en");
        const catNameAr = translateCategory(catName, "ar");
        return (
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          catName.toLowerCase().includes(q) ||
          catNameEn.toLowerCase().includes(q) ||
          catNameAr.toLowerCase().includes(q)
        );
      })
    : [];

  // 3. التصنيفات المرتبطة بالمنتجات المكتشفة في البحث
  const detectedCategoryNames = searchQuery.trim()
    ? Array.from(
        new Set(
          searchResultsAll
            .map((p) => categories.find((c) => c.id === p.category_id)?.name)
            .filter(Boolean)
        )
      )
    : [];

  // 4. التحديد والتعليم التلقائي للتصنيف عند البحث عن منتج
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) return;

    if (detectedCategoryNames.length === 1) {
      const targetCat = detectedCategoryNames[0];
      if (selectedCategory !== targetCat) {
        setSelectedCategory(targetCat);
      }
    }
  }, [searchQuery, detectedCategoryNames.join(",")]);

  // 5. مزامنة القسم المختار مع معلمات الرابط
  useEffect(() => {
    const catParam = searchParams.get("category");
    if (catParam) {
      const found = categories.find(
        (c) =>
          String(c.id) === catParam ||
          c.name === catParam ||
          c.name?.toLowerCase() === catParam.toLowerCase() ||
          translateCategory(c.name, "en").toLowerCase() === catParam.toLowerCase() ||
          translateCategory(c.name, "ar").toLowerCase() === catParam.toLowerCase()
      );
      if (found) {
        setSelectedCategory(found.name);
      } else {
        setSelectedCategory(catParam);
      }
    } else if (!searchQuery.trim()) {
      setSelectedCategory("all");
    }
  }, [searchParams, categories]);

  function handleSelectCategory(catName) {
    if (catName === "all") {
      searchParams.delete("category");
      setSearchParams(searchParams);
      setSelectedCategory("all");
    } else {
      setSearchParams({ category: catName });
      setSelectedCategory(catName);
    }
  }

  // 6. تصفية المنتجات بحسب القسم المختار ونص البحث
  const filteredProducts = products.filter((p) => {
    const productCatName = categories.find((c) => c.id === p.category_id)?.name;
    const q = searchQuery.toLowerCase().trim();

    if (!q) {
      return selectedCategory === "all" || productCatName === selectedCategory;
    }

    const productCatNameEn = translateCategory(productCatName, "en");
    const productCatNameAr = translateCategory(productCatName, "ar");

    const matchesSearch =
      p.name?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      productCatName?.toLowerCase().includes(q) ||
      productCatNameEn.toLowerCase().includes(q) ||
      productCatNameAr.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (selectedCategory !== "all") {
      return productCatName === selectedCategory;
    }

    return true;
  });

  return (
    <main className="max-w-6xl mx-auto px-4 pt-4 transition-colors duration-300">
      
      {/* 🚀 شريط الروابط والمعلومات العلوي البسيط (مثل شريط Nixtio العلوي) */}
      <div className="flex flex-wrap items-center gap-2.5 py-2 text-xs text-slate-500 dark:text-slate-400 mb-4 px-2">
        <span className="flex items-center gap-1.5 px-3 py-1 bg-white/80 dark:bg-[#12151e]/80 backdrop-blur-md rounded-full border border-slate-200/80 dark:border-white/10 shadow-2xs">
          🌐 zain-store.com
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1 bg-white/80 dark:bg-[#12151e]/80 backdrop-blur-md rounded-full border border-slate-200/80 dark:border-white/10 shadow-2xs">
          ✉️ support@zain-store.com
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1 bg-white/80 dark:bg-[#12151e]/80 backdrop-blur-md rounded-full border border-slate-200/80 dark:border-white/10 shadow-2xs">
          📞 +962 79 000 0000
        </span>
      </div>

      {/* 🖤 كونسول البحث والأقسام الأيقوني (مستوحى 100% من بطاقة Nixtio) */}
      <section className="bg-white dark:bg-[#12151e] rounded-[2.5rem] border-2 border-slate-950 dark:border-white/15 shadow-2xl shadow-slate-900/10 dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden mb-12 transition-all">
        
        {/* الشريط العلوي الأسود داخل البطاقة */}
        <div className="bg-slate-950 dark:bg-[#0a0c12] text-white px-6 py-3.5 flex items-center justify-between text-xs font-bold border-b border-slate-800 dark:border-white/10">
          <div className="flex items-center gap-2">
            <span className="text-amber-300 text-sm">✦</span>
            <span>{isRTL ? "تسوق ذكي مع ZAIN PRO" : "Smart Shopping with ZAIN PRO"}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300 dark:text-slate-400 text-[11px] font-medium hidden sm:flex">
            <span>❄️</span>
            <span>{isRTL ? "منتجات أصلية 100% · توصيل سريع لكافة المحافظات" : "100% Authentic Products · Express Delivery"}</span>
          </div>
        </div>

        {/* جسم الإدخال والبحث */}
        <div className="p-5 sm:p-6">
          <div className="relative flex items-center bg-slate-50 dark:bg-[#181c28] border border-slate-200 dark:border-white/10 rounded-2xl px-4 py-3 mb-4 focus-within:border-slate-950 dark:focus-within:border-white/30 focus-within:bg-white dark:focus-within:bg-[#1e2333] transition-all shadow-inner">
            <span className="text-slate-400 font-bold mx-1 shrink-0">+</span>
            <input
              type="text"
              placeholder={isRTL ? 'ابحث عن المنتجات: "عطر رجالي"، "سماعات بلوتوث"، "فستان سهرة"...' : 'Search products: "Perfume", "Bluetooth Earbuds", "Watch"...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-white bg-slate-200/60 dark:bg-white/10 w-6 h-6 rounded-full flex items-center justify-center mx-1.5 transition cursor-pointer"
                title={isRTL ? "تفريغ البحث" : "Clear search"}
              >
                ✕
              </button>
            )}
            <div className="flex items-center gap-2 mx-1 shrink-0">
              <span className="text-slate-400 text-sm hidden sm:inline" title={isRTL ? "بحث صوتي" : "Voice search"}>🎙️</span>
              <button
                className="w-9 h-9 rounded-full bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#d0d8e4] flex items-center justify-center transition active:scale-95 shadow-sm cursor-pointer"
                title={isRTL ? "بحث" : "Search"}
              >
                <span className={`transform transition-transform ${isRTL ? "" : "rotate-180"}`}>←</span>
              </button>
            </div>
          </div>

          {/* 🏷️ شريط كشف وتعليم التصنيف المرتبط بكلمة البحث */}
          {searchQuery.trim() && (
            <div className="mb-5 p-3.5 bg-slate-50 dark:bg-[#181c28]/60 rounded-2xl border border-slate-200/80 dark:border-white/10 animate-in fade-in slide-in-from-top-2">
              {detectedCategoryNames.length > 0 ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 shrink-0">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>{isRTL ? "التصنيف المرتبط بالمنتج:" : "Related Category:"}</span>
                    </span>
                    {detectedCategoryNames.map((catName) => {
                      const isSelected = selectedCategory === catName;
                      const count = searchResultsAll.filter(
                        (p) => (categories.find((c) => c.id === p.category_id)?.name || "") === catName
                      ).length;

                      return (
                        <button
                          key={catName}
                          onClick={() => handleSelectCategory(catName)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black transition cursor-pointer shadow-xs active:scale-95 ${
                            isSelected
                              ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 border border-slate-950 dark:border-white/20"
                              : "bg-[#f1f5f9] dark:bg-[#12151e] text-slate-800 dark:text-slate-200 border border-slate-200/90 dark:border-white/10 hover:bg-[#e2e8f0] dark:hover:bg-[#1e2333]"
                          }`}
                        >
                          <span>{getCategoryIcon(catName)}</span>
                          <span>{translateCategory(catName)}</span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              isSelected ? "bg-white/25 text-white dark:bg-black/10 dark:text-slate-950" : "bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {count} {isRTL ? "منتج" : "items"}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {detectedCategoryNames.length === 1 && (
                    <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/40 flex items-center gap-1 self-start sm:self-auto">
                      <span>✓</span>
                      <span>{isRTL ? "تم تحديد وتظليل القسم تلقائياً" : "Category auto-selected"}</span>
                    </span>
                  )}
                </div>
              ) : (
                <div className="text-xs text-slate-400 dark:text-slate-500 font-medium flex items-center gap-2">
                  <span>🔍</span>
                  <span>{t("store.noProducts")}</span>
                </div>
              )}
            </div>
          )}

          {/* أزرار الإجراءات السفلية ككبسولات Nixtio السوداء والبيضاء مع تعليم القسم المطابق */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 text-xs font-bold scrollbar-none">
            <button
              onClick={() => handleSelectCategory("all")}
              className={`px-5 py-2.5 rounded-full transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 active:scale-95 ${
                selectedCategory === "all"
                  ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 shadow-md border border-slate-950 dark:border-white/20"
                  : "bg-[#f1f5f9] dark:bg-[#181c28] text-slate-800 dark:text-slate-200 border border-slate-200/90 dark:border-white/10 hover:bg-[#e2e8f0] dark:hover:bg-[#222738]"
              }`}
            >
              <span>✨</span>
              <span>{t("store.allCategories")}</span>
            </button>

            {uniqueCategories.map((cat) => {
              const isMatched = detectedCategoryNames.includes(cat.name);
              const isSelected = selectedCategory === cat.name;

              return (
                <button
                  key={cat.id}
                  onClick={() => handleSelectCategory(cat.name)}
                  className={`relative px-5 py-2.5 rounded-full transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 active:scale-95 ${
                    isSelected
                      ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 shadow-md border border-slate-950 dark:border-white/20 ring-2 ring-slate-950/20 dark:ring-white/10"
                      : isMatched
                      ? "bg-[#f1f5f9] dark:bg-[#181c28] text-slate-950 dark:text-white border-2 border-slate-950 dark:border-[#e2e8f0] font-black shadow-sm ring-2 ring-emerald-400/40"
                      : "bg-[#f1f5f9] dark:bg-[#181c28] text-slate-800 dark:text-slate-200 border border-slate-200/90 dark:border-white/10 hover:bg-[#e2e8f0] dark:hover:bg-[#222738]"
                  }`}
                >
                  <span>{getCategoryIcon(cat.name)}</span>
                  <span>{translateCategory(cat.name)}</span>
                  {isMatched && (
                    <span className="inline-flex items-center text-[10px] px-2 py-0.5 rounded-full bg-emerald-500 text-white font-black shadow-xs">
                      {isRTL ? "🎯 مطابق" : "🎯 Matched"}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

        </div>

      </section>

      {/* 🏷️ شريط عدد المنتجات المتاحة */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-black text-slate-900 dark:text-white">
          {isRTL ? "أحدث المنتجات المعروضة" : "Featured Products Collection"}
        </h2>
        <span className="text-xs font-bold px-3 py-1 bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-300 rounded-full border border-transparent dark:border-white/10">
          {filteredProducts.length} {t("store.productsFound")}
        </span>
      </div>

      {/* 🌟 معالجة الحالات: خطأ، جاري التحميل، أو عرض الكروت */}
      {error ? (
        <div className="flex flex-col items-center justify-center py-16 bg-red-50/70 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-3xl p-6 text-center">
          <span className="text-4xl mb-3">⚠️</span>
          <h3 className="text-lg font-bold text-red-800 dark:text-red-400 mb-1">{isRTL ? "حدث خطأ في جلب البيانات" : "Error loading data"}</h3>
          <p className="text-sm text-red-600 dark:text-red-300 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-bold transition shadow-sm cursor-pointer"
          >
            🔄 {isRTL ? "إعادة المحاولة" : "Retry"}
          </button>
        </div>
      ) : isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-[#12151e] rounded-3xl border border-slate-200/70 dark:border-white/10 shadow-xs">
          <div className="w-12 h-12 border-4 border-slate-300 dark:border-slate-700 border-t-slate-950 dark:border-t-white rounded-full animate-spin mb-4"></div>
          <p className="text-slate-800 dark:text-slate-200 font-bold text-base">{t("common.loading")}</p>
        </div>
      ) : filteredProducts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((p) => {
              const categoryName = categories.find((c) => c.id === p.category_id)?.name || (isRTL ? "عام" : "General");
              const isCatMatched = searchQuery.trim().length > 0 && detectedCategoryNames.includes(categoryName);
              return (
                <ProductCard
                  key={p.id}
                  product={{ ...p, category: { name: categoryName } }}
                  onAddToCart={onAddToCart}
                  isFavorite={favoriteIds.includes(p.id)}
                  onToggleFavorite={onToggleFavorite}
                  isCategoryHighlighted={isCatMatched}
                />
              );
            })}
          </div>

          {/* 🔽 زر تحميل المزيد (Load More الـ 79 منتجاً) */}
          {filteredProducts.length > 0 && currentPage < lastPage && (
            <div className="text-center mt-12 mb-6">
              <button
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="px-8 py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-black text-xs rounded-full transition shadow-sm cursor-pointer inline-flex items-center gap-2.5 active:scale-98 disabled:opacity-50"
              >
                {isLoadingMore ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 dark:border-black/30 border-t-white dark:border-t-black rounded-full animate-spin"></div>
                    <span>{t("store.loadingMore")}</span>
                  </>
                ) : (
                  <>
                    <span>{t("store.loadMore")} 🔽</span>
                    <span className="text-[10px] bg-white/20 dark:bg-black/10 text-white dark:text-slate-950 px-2.5 py-0.5 rounded-full font-bold">
                      {isRTL ? `معروض ${products.length} من ${totalProducts}` : `Showing ${products.length} of ${totalProducts}`}
                    </span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* 🎉 شارة إتمام استعراض جميع المنتجات */}
          {filteredProducts.length > 0 && currentPage >= lastPage && totalProducts > 10 && (
            <div className="text-center mt-12 mb-6 py-4 px-6 bg-slate-100/70 dark:bg-[#12151e] rounded-2xl border border-slate-200/60 dark:border-white/10 max-w-md mx-auto">
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                🎉 {isRTL ? `رائع! لقد استعرضت جميع المنتجات المتاحة في المتجر (${totalProducts} منتج)` : `You have viewed all ${totalProducts} products!`}
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16 bg-white dark:bg-[#12151e] rounded-3xl border border-dashed border-slate-200 dark:border-white/10">
          <p className="text-4xl mb-2">🔍</p>
          <h3 className="font-bold text-slate-700 dark:text-slate-200 text-lg">{t("store.noProducts")}</h3>
          <p className="text-slate-400 dark:text-slate-400 text-xs mt-1">{t("store.resetSearch")}</p>
        </div>
      )}

    </main>
  );
}

export default StorePage;
