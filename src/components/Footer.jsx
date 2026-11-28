import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { t, isRTL, lang } = useLanguage();

  return (
    <footer className="bg-[#0d0f15] dark:bg-[#06070a] text-white border-t border-slate-800/80 dark:border-white/10 mt-20 transition-colors duration-300 shadow-2xl">
      <div className="max-w-6xl mx-auto px-4">
        
        {/* 1. شريط ميزات وخدمات المتجر العلوية (Trust Features) - بطاقات داكنة عصرية مطابقة لثيم Nixtio */}
        <div className="py-8 border-b border-slate-800/80 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#161821] dark:bg-[#0f1118] border border-slate-800/80 dark:border-white/10 shadow-xs">
            <div className="w-11 h-11 rounded-2xl bg-white/10 text-white flex items-center justify-center text-xl shrink-0">
              🚚
            </div>
            <div>
              <h4 className="text-sm font-black text-white">{isRTL ? "توصيل فوري" : "Express Delivery"}</h4>
              <p className="text-xs text-slate-400 mt-0.5 font-medium">{t("footer.badges.shipping")}</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#161821] dark:bg-[#0f1118] border border-slate-800/80 dark:border-white/10 shadow-xs">
            <div className="w-11 h-11 rounded-2xl bg-white/10 text-white flex items-center justify-center text-xl shrink-0">
              🛡️
            </div>
            <div>
              <h4 className="text-sm font-black text-white">{isRTL ? "منتجات أصلية 100%" : "100% Authentic"}</h4>
              <p className="text-xs text-slate-400 mt-0.5 font-medium">{t("footer.badges.quality")}</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#161821] dark:bg-[#0f1118] border border-slate-800/80 dark:border-white/10 shadow-xs">
            <div className="w-11 h-11 rounded-2xl bg-white/10 text-white flex items-center justify-center text-xl shrink-0">
              💳
            </div>
            <div>
              <h4 className="text-sm font-black text-white">{isRTL ? "دفع آمن ومشفر" : "Secure Payment"}</h4>
              <p className="text-xs text-slate-400 mt-0.5 font-medium">{t("footer.badges.secure")}</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#161821] dark:bg-[#0f1118] border border-slate-800/80 dark:border-white/10 shadow-xs">
            <div className="w-11 h-11 rounded-2xl bg-white/10 text-white flex items-center justify-center text-xl shrink-0">
              💬
            </div>
            <div>
              <h4 className="text-sm font-black text-white">{isRTL ? "دعم متواصل 24/7" : "24/7 Support"}</h4>
              <p className="text-xs text-slate-400 mt-0.5 font-medium">{t("footer.badges.support")}</p>
            </div>
          </div>

        </div>

        {/* 2. الأعمدة الرئيسية للفوتر - أسلوب Nixtio المودرن والأنيق */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* العمود 1: هوية المتجر والنبذة */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3.5 group shrink-0 inline-block">
              <img
                src="/favicon.svg"
                alt="ZAIN"
                className="w-11 h-11 rounded-2xl shadow-md shadow-black group-hover:scale-105 transition-transform duration-200"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-white text-2xl tracking-tight leading-none group-hover:text-slate-300 transition-colors">
                    ZAIN
                  </span>
                  <span className="px-2.5 py-0.5 bg-white text-black text-[10px] font-black rounded-full shadow-xs tracking-wider">
                    PRO
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-bold mt-1">{t("brand.tagline")}</p>
              </div>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              {t("footer.aboutDesc")}
            </p>

            {/* أيقونات التواصل الاجتماعي الدائرية */}
            <div className="flex items-center gap-2.5 pt-1">
              <span className="w-9 h-9 rounded-full bg-[#161821] dark:bg-[#0f1118] hover:bg-white text-slate-300 hover:text-black border border-slate-700/80 dark:border-white/10 flex items-center justify-center text-sm cursor-pointer transition shadow-2xs">
                🌐
              </span>
              <span className="w-9 h-9 rounded-full bg-[#161821] dark:bg-[#0f1118] hover:bg-white text-slate-300 hover:text-black border border-slate-700/80 dark:border-white/10 flex items-center justify-center text-sm cursor-pointer transition shadow-2xs">
                📸
              </span>
              <span className="w-9 h-9 rounded-full bg-[#161821] dark:bg-[#0f1118] hover:bg-white text-slate-300 hover:text-black border border-slate-700/80 dark:border-white/10 flex items-center justify-center text-sm cursor-pointer transition shadow-2xs">
                💬
              </span>
            </div>
          </div>

          {/* العمود 2: روابط الأقسام */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-black text-white uppercase tracking-wider border-s-2 border-white ps-2.5">
              {isRTL ? "أقسام المتجر" : "Categories"}
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300 font-bold">
              <li>
                <Link to="/" className="hover:text-white transition flex items-center gap-2">
                  <span className="text-slate-500 font-bold">{isRTL ? "←" : "→"}</span> {t("store.allCategories")}
                </Link>
              </li>
              <li>
                <Link to={`/?category=${encodeURIComponent(isRTL ? "عطور" : "Perfumes")}`} className="hover:text-white transition flex items-center gap-2">
                  <span className="text-slate-500 font-bold">{isRTL ? "←" : "→"}</span> {isRTL ? "قسم العطور الفاخرة" : "Luxury Fragrances"}
                </Link>
              </li>
              <li>
                <Link to={`/?category=${encodeURIComponent(isRTL ? "إلكترونيات" : "Electronics")}`} className="hover:text-white transition flex items-center gap-2">
                  <span className="text-slate-500 font-bold">{isRTL ? "←" : "→"}</span> {isRTL ? "الإلكترونيات الذكية" : "Smart Electronics"}
                </Link>
              </li>
              <li>
                <Link to={`/?category=${encodeURIComponent(isRTL ? "ملابس" : "Clothing")}`} className="hover:text-white transition flex items-center gap-2">
                  <span className="text-slate-500 font-bold">{isRTL ? "←" : "→"}</span> {isRTL ? "الأزياء والملابس" : "Fashion & Apparel"}
                </Link>
              </li>
              <li>
                <Link to={`/?category=${encodeURIComponent(isRTL ? "أثاث" : "Furniture")}`} className="hover:text-white transition flex items-center gap-2">
                  <span className="text-slate-500 font-bold">{isRTL ? "←" : "→"}</span> {isRTL ? "الأثاث والديكور" : "Home & Furniture"}
                </Link>
              </li>
            </ul>
          </div>

          {/* العمود 3: الحساب والخدمات */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-black text-white uppercase tracking-wider border-s-2 border-white ps-2.5">
              {t("footer.quickLinks")}
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300 font-bold">
              <li>
                <Link to="/cart" className="hover:text-white transition flex items-center gap-2">
                  <span className="text-slate-500 font-bold">{isRTL ? "←" : "→"}</span> {t("cart.title")}
                </Link>
              </li>
              <li>
                <Link to="/profile?tab=profile" className="hover:text-white transition flex items-center gap-2">
                  <span className="text-slate-500 font-bold">{isRTL ? "←" : "→"}</span> {t("profile.personalInfo")}
                </Link>
              </li>
              <li>
                <Link to="/profile?tab=orders" className="hover:text-white transition flex items-center gap-2">
                  <span className="text-slate-500 font-bold">{isRTL ? "←" : "→"}</span> {t("profile.tabOrders")}
                </Link>
              </li>
              <li>
                <Link to="/profile?tab=favorites" className="hover:text-white transition flex items-center gap-2">
                  <span className="text-slate-500 font-bold">{isRTL ? "←" : "→"}</span> {t("profile.tabWishlist")}
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-white transition flex items-center gap-2">
                  <span className="text-slate-500 font-bold">{isRTL ? "←" : "→"}</span> {t("checkout.title")}
                </Link>
              </li>
            </ul>
          </div>

          {/* العمود 4: معلومات التواصل */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-black text-white uppercase tracking-wider border-s-2 border-white ps-2.5">
              {t("footer.customerService")}
            </h3>
            <ul className="space-y-3 text-xs text-slate-300 font-medium">
              <li className="flex items-center gap-2.5">
                <span className="text-base text-slate-400">📍</span>
                <span className="text-white font-bold">{isRTL ? "عمان، المملكة الأردنية الهاشمية" : "Amman, Jordan"}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-base text-slate-400">📞</span>
                <span dir="ltr" className="font-bold text-white text-sm">+962 79 000 0000</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-base text-slate-400">✉️</span>
                <span className="text-slate-300 font-medium">support@zain-store.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-base text-slate-400">⏰</span>
                <span className="text-slate-400">{isRTL ? "السبت - الخميس (9:00 ص - 10:00 م)" : "Sat - Thu (9:00 AM - 10:00 PM)"}</span>
              </li>
            </ul>
          </div>

        </div>

        {/* 3. شريط حقوق النشر وطرق الدفع السفلي */}
        <div className="py-6 border-t border-slate-800/80 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p className="font-semibold text-slate-400">
            {t("footer.rights")}
          </p>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3.5 py-1.5 bg-[#161821] dark:bg-[#0f1118] border border-slate-800 dark:border-white/10 rounded-full text-slate-300 font-bold text-[11px]">
              💳 Visa / Mastercard
            </span>
            <span className="px-3.5 py-1.5 bg-[#161821] dark:bg-[#0f1118] border border-slate-800 dark:border-white/10 rounded-full text-slate-300 font-bold text-[11px]">
              💵 Cash on Delivery
            </span>
            <span className="px-3.5 py-1.5 bg-white text-black rounded-full font-black text-[11px] shadow-sm">
              🔒 256-bit SSL
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
}
