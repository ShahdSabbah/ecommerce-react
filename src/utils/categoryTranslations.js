/**
 * قاموس ومعالج ترجمة التصنيفات الثنائية (عربي / إنجليزي)
 * يدعم الترجمة التلقائية بالاتجاهين بدقة فائقة
 */

// قاموس الترجمة من العربي إلى الإنجليزي
export const AR_TO_EN = {
  "عطور": "Perfumes",
  "عطور وتجميل": "Perfumes & Beauty",
  "عطورات": "Perfumes",
  "ملابس": "Clothing",
  "أزياء": "Fashion",
  "ملابس وأزياء": "Clothing & Fashion",
  "ألبسة": "Clothing",
  "إكسسوارات": "Accessories",
  "اكسسوارات": "Accessories",
  "إلكترونيات": "Electronics",
  "الكترونيات": "Electronics",
  "أجهزة": "Devices",
  "أجهزة إلكترونية": "Electronic Devices",
  "أثاث": "Furniture",
  "اثاث": "Furniture",
  "أثاث وديكور": "Furniture & Decor",
  "أحذية": "Shoes",
  "احذية": "Shoes",
  "أحذية وحقائب": "Shoes & Bags",
  "ساعات": "Watches",
  "ساعات يد": "Watches",
  "حقائب": "Bags",
  "حقائب ومحافظ": "Bags & Wallets",
  "مجوهرات": "Jewelry",
  "مكياج": "Makeup",
  "عناية": "Personal Care",
  "عناية وتجميل": "Beauty & Care",
  "رياضة": "Sports",
  "ألعاب": "Toys & Games",
  "كتب": "Books",
  "صحة": "Health",
  "عام": "General",
  "أخرى": "Other",
};

// قاموس الترجمة من الإنجليزي إلى العربي
export const EN_TO_AR = {
  "perfumes": "عطور",
  "perfume": "عطور",
  "fragrances": "عطور",
  "clothing": "ملابس",
  "clothes": "ملابس",
  "fashion": "أزياء",
  "apparel": "ملابس",
  "accessories": "إكسسوارات",
  "electronics": "إلكترونيات",
  "electronic": "إلكترونيات",
  "devices": "أجهزة",
  "electronic devices": "أجهزة إلكترونية",
  "furniture": "أثاث",
  "shoes": "أحذية",
  "footwear": "أحذية",
  "watches": "ساعات",
  "bags": "حقائب",
  "jewelry": "مجوهرات",
  "makeup": "مكياج",
  "personal care": "عناية شخصية",
  "beauty": "تجميل",
  "sports": "رياضة",
  "toys": "ألعاب",
  "books": "كتب",
  "general": "عام",
  "other": "أخرى",
};

// أوصاف افتراضية مترجمة للتصنيفات
export const CATEGORY_DESCRIPTIONS = {
  "عطور": {
    ar: "تشكيلة حصرية من أرقى العطور العالمية والشرقية الفاخرة.",
    en: "Exclusive curated collection of luxury international and oriental perfumes."
  },
  "ملابس": {
    ar: "أرقى خطوط الموضة والأزياء العصرية المنتقاة بجودة استثنائية.",
    en: "Refined modern fashion and apparel crafted with exceptional quality."
  },
  "إكسسوارات": {
    ar: "إكسسوارات فاخرة وتفاصيل دقيقة تضفي لمسة من الأناقة والتميز.",
    en: "Luxury accessories and refined accents that elevate your personal style."
  },
  "إلكترونيات": {
    ar: "أحدث الأجهزة الإلكترونية والتقنيات الذكية بأعلى معايير الجودة.",
    en: "Latest consumer electronics, smart gadgets, and high-performance tech."
  },
  "أثاث": {
    ar: "قطع أثاث وديكور راقية تلائم المنازل العصرية والأذواق الرفيعة.",
    en: "Elegant modern furniture and interior decor designed for sophisticated living."
  },
  "أحذية": {
    ar: "تشكيلة أحذية مريحة وفاخرة تناسب كل المناسبات والنشاطات.",
    en: "Premium comfortable footwear tailored for every occasion and lifestyle."
  }
};

/**
 * فحص هل النص يحتوي على أحرف عربية
 */
function hasArabic(text) {
  return /[\u0600-\u06FF]/.test(text);
}

/**
 * ترجمة اسم التصنيف بناءً على اللغة المطلوبة ('ar' أو 'en')
 */
export function translateCategory(catNameOrObj, targetLang = "ar") {
  if (!catNameOrObj) {
    return targetLang === "en" ? "General" : "عام";
  }

  const name = typeof catNameOrObj === "object" ? catNameOrObj.name : catNameOrObj;
  if (!name || typeof name !== "string") {
    return targetLang === "en" ? "General" : "عام";
  }

  const cleanName = name.trim();
  const lowerName = cleanName.toLowerCase();

  // 1. إذا كانت اللغة المطلوبة هي الإنجليزية
  if (targetLang === "en") {
    // إذا كان الاسم بالإنجليزية أصلاً ولا يحتوي على أحرف عربية
    if (!hasArabic(cleanName)) {
      // تنسيق الحرف الأول كبيراً
      return cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
    }

    // فحص المطابقة المباشرة في قاموس العربي -> إنجليزي
    if (AR_TO_EN[cleanName]) return AR_TO_EN[cleanName];

    // فحص الكلمات الجزئية الذكية بالعربي
    if (cleanName.includes("عطور") || cleanName.includes("عطر")) return "Perfumes";
    if (cleanName.includes("ملابس") || cleanName.includes("أزياء") || cleanName.includes("البسة")) return "Clothing";
    if (cleanName.includes("إكسسوار") || cleanName.includes("اكسسوار")) return "Accessories";
    if (cleanName.includes("إلكترون") || cleanName.includes("الكترون") || cleanName.includes("أجهزة") || cleanName.includes("اجهزة")) return "Electronics";
    if (cleanName.includes("أثاث") || cleanName.includes("اثاث") || cleanName.includes("ديكور")) return "Furniture";
    if (cleanName.includes("أحذية") || cleanName.includes("احذية") || cleanName.includes("حذاء")) return "Shoes";
    if (cleanName.includes("ساعات") || cleanName.includes("ساعة")) return "Watches";
    if (cleanName.includes("حقائب") || cleanName.includes("حقيبة")) return "Bags";
    if (cleanName.includes("مجوهر")) return "Jewelry";
    if (cleanName.includes("مكياج") || cleanName.includes("تجميل")) return "Beauty & Makeup";
    if (cleanName.includes("عام")) return "General";

    return cleanName;
  }

  // 2. إذا كانت اللغة المطلوبة هي العربية
  if (targetLang === "ar") {
    // إذا كان الاسم بالعربية أصلاً ويحتوي على أحرف عربية، أعده كما هو فوراً!
    if (hasArabic(cleanName)) {
      return cleanName;
    }

    // إذا كان الاسم بالإنجليزية، ترجمه إلى العربية
    if (EN_TO_AR[lowerName]) return EN_TO_AR[lowerName];

    // فحص الكلمات الجزئية بالإنجليزية
    if (lowerName.includes("perfume") || lowerName.includes("fragrance")) return "عطور";
    if (lowerName.includes("cloth") || lowerName.includes("fashion") || lowerName.includes("apparel")) return "ملابس";
    if (lowerName.includes("accessori")) return "إكسسوارات";
    if (lowerName.includes("elect") || lowerName.includes("device") || lowerName.includes("tech")) return "إلكترونيات";
    if (lowerName.includes("furnit") || lowerName.includes("decor")) return "أثاث";
    if (lowerName.includes("shoe") || lowerName.includes("footwear")) return "أحذية";
    if (lowerName.includes("watch")) return "ساعات";
    if (lowerName.includes("bag")) return "حقائب";
    if (lowerName.includes("jewel")) return "مجوهرات";
    if (lowerName.includes("beauty") || lowerName.includes("makeup")) return "تجميل";
    if (lowerName.includes("general")) return "عام";

    return cleanName;
  }

  return cleanName;
}

/**
 * ترجمة وصف التصنيف للإنجليزية أو العربية
 */
export function translateCategoryDescription(desc, catName, targetLang = "ar") {
  const normCat = translateCategory(catName, "ar");
  if (CATEGORY_DESCRIPTIONS[normCat]) {
    // إذا كان الوصف فارغاً أو الوصف الافتراضي
    if (!desc || desc.includes("لا يوجد وصف") || desc.includes("No description")) {
      return CATEGORY_DESCRIPTIONS[normCat][targetLang] || desc;
    }
    if (targetLang === "en") {
      return CATEGORY_DESCRIPTIONS[normCat].en || desc;
    }
    if (targetLang === "ar") {
      return desc || CATEGORY_DESCRIPTIONS[normCat].ar;
    }
  }

  if (targetLang === "en") {
    if (!desc || desc.includes("لا يوجد وصف مدخل لهذا القسم حالياً")) {
      return "No description provided for this category.";
    }
  }

  return desc || (targetLang === "en" ? "No description provided." : "لا يوجد وصف مدخل لهذا القسم حالياً.");
}

/**
 * الحصول على أيقونة التصنيف المتوافقة مع العربي والإنجليزي
 */
export function getCategoryIcon(name) {
  if (!name) return "🏷️";
  const str = String(name).toLowerCase();
  if (str.includes("عطور") || str.includes("تجميل") || str.includes("perfume") || str.includes("fragrance")) return "🌸";
  if (str.includes("إلكترونيات") || str.includes("الكترونيات") || str.includes("أجهزة") || str.includes("elect") || str.includes("tech")) return "⚡";
  if (str.includes("ملابس") || str.includes("أزياء") || str.includes("cloth") || str.includes("fashion")) return "👗";
  if (str.includes("أثاث") || str.includes("اثاث") || str.includes("ديكور") || str.includes("furn")) return "🛋️";
  if (str.includes("أحذية") || str.includes("احذية") || str.includes("shoe")) return "👟";
  if (str.includes("ساعات") || str.includes("watch")) return "⌚";
  if (str.includes("حقائب") || str.includes("bag")) return "👜";
  if (str.includes("مجوهر") || str.includes("jewel")) return "💎";
  if (str.includes("all") || str.includes("الكل") || str.includes("جميع")) return "✨";
  return "🏷️";
}
