import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

function ProductCard({
  product,
  onAddToCart,
  isFavorite = false,
  onToggleFavorite,
  isCategoryHighlighted = false,
}) {
  const { id, name, price, description, image_url, category, stock } = product;
  const { t, isRTL, translateCategory } = useLanguage();

  return (
    <div className="bg-white dark:bg-[#12151e] rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm dark:shadow-[0_8px_25px_rgba(0,0,0,0.4)] hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 p-3.5 flex flex-col justify-between overflow-hidden group">
      
      {/* 1. صورة المنتج مع رابط يفتح صفحة تفاصيل المنتج */}
      <div className="relative w-full h-52 rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#1a1e2d] mb-3.5">
        <Link to={`/product/${id}`} className="block w-full h-full" title={`${t("store.viewDetails")}: ${name}`}>
          <img
            src={image_url || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80"}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {/* زر القلب في زاوية الصورة (المفضلة الدائمة) */}
        <button
          onClick={() => onToggleFavorite && onToggleFavorite(id)}
          title={isFavorite ? (isRTL ? "إزالة من المفضلة" : "Remove from Wishlist") : (isRTL ? "إضافة إلى المفضلة" : "Add to Wishlist")}
          className={`absolute top-3 ${isRTL ? "right-3" : "left-3"} w-9 h-9 rounded-full bg-[#f1f5f9]/90 dark:bg-[#181c28]/90 backdrop-blur-md border border-slate-200/90 dark:border-white/10 shadow-xs flex items-center justify-center text-sm hover:scale-110 active:scale-90 transition cursor-pointer ${
            isFavorite ? "scale-105" : ""
          }`}
        >
          {isFavorite ? "❤️" : "🤍"}
        </button>
      </div>

      {/* 2. بيانات المنتج وشارات المخزون */}
      <div className="px-1 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-1 mb-2.5">
            
            {/* شارة التصنيف ككبسولة ناعمة وتظهر معلّمة ومميزة عند مطابقة البحث */}
            <span
              className={`text-[11px] font-bold px-3 py-1 rounded-full transition-all flex items-center gap-1 ${
                isCategoryHighlighted || product.isCategoryHighlighted
                  ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 border border-slate-950 dark:border-white/20 shadow-xs ring-2 ring-slate-950/20 dark:ring-white/20 font-black"
                  : "bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-200 border border-slate-200/60 dark:border-white/10"
              }`}
            >
              {(isCategoryHighlighted || product.isCategoryHighlighted) && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              )}
              {translateCategory(category?.name)}
            </span>

            {/* شارات المخزون الدائرية الذكية */}
            {stock > 5 ? (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>{isRTL ? `متوفر (${stock})` : `In Stock (${stock})`}</span>
              </span>
            ) : stock > 0 ? (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                <span>{isRTL ? `قليل (${stock})` : `Low (${stock})`}</span>
              </span>
            ) : (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10">
                {t("store.outOfStock")}
              </span>
            )}

          </div>

          {/* اسم المنتج ووصفه مع رابط لصفحة المنتج */}
          <Link to={`/product/${id}`}>
            <h3 className="font-black text-slate-950 dark:text-white text-base mb-1 line-clamp-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              {name}
            </h3>
          </Link>
          <p className="text-xs text-slate-400 dark:text-slate-400 line-clamp-2 leading-relaxed mb-3 font-medium">
            {description}
          </p>
        </div>

        {/* 3. السعر وزر السلة ككبسولة سوداء فخمة (Nixtio Solid Pill) */}
        <div className="pt-3 border-t border-slate-100 dark:border-white/10 mt-2">
          <div className="flex items-baseline justify-between mb-3">
            <span className="text-xs text-slate-400 dark:text-slate-400 font-medium">
              {isRTL ? "السعر:" : "Price:"}
            </span>
            <div className="text-xl font-black text-slate-950 dark:text-white">
              {Number(price).toFixed(2)} <span className="text-xs text-slate-400 font-normal">{isRTL ? "د.أ" : "JOD"}</span>
            </div>
          </div>

          {/* زر السلة الأسود الكبسولي المودرن */}
          {stock > 0 ? (
            <button
              onClick={() => onAddToCart(product)}
              className="w-full py-2.5 bg-slate-950 hover:bg-slate-800 active:scale-98 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#d0d8e4] font-bold rounded-full text-xs transition shadow-sm cursor-pointer flex items-center justify-center gap-2"
            >
              <span>🛒</span>
              <span>{t("store.addToCart")}</span>
            </button>
          ) : (
            <button
              disabled
              className="w-full py-2.5 bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-slate-500 font-bold rounded-full text-xs cursor-not-allowed"
            >
              {t("store.outOfStock")}
            </button>
          )}
        </div>

      </div>

    </div>
  );
}

export default ProductCard;
