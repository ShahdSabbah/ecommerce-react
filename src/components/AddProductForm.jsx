import { useState } from "react";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";

// المكون يستقبل دالة من الأب اسمها onAddProduct ليخبره بالمنتج الجديد
function AddProductForm({ onAddProduct }) {
  const { toast } = useToast();
  const { isRTL } = useLanguage();
  
  // 1. ذاكرة لحفظ ما يكتبه المستخدم في كل حقل
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("📦"); // أيقونة افتراضية

  // 2. دالة إرسال النموذج عند الضغط على الزر
  function handleSubmit(e) {
    // أ) منع المتصفح من إعادة تحميل الصفحة (السر الأول!)
    e.preventDefault();

    // ب) فحص بسيط: التأكد من أن المستخدم لم يترك الاسم أو السعر فارغاً
    if (!name.trim() || !price) {
      toast.warning(isRTL ? "يرجى ملء اسم المنتج وسعره أولاً!" : "Please provide product name and price!");
      return;
    }

    // ج) تجهيز كائن المنتج الجديد ببيانات كاملة
    const newProduct = {
      id: Date.now(), // رقم فريد بالمللي ثانية ليكون هو الـ key
      name: name,
      price: Number(price), // تحويل السعر من نص إلى رقم
      description: description || "منتج تقني مميز ومضمون الجودة.",
      icon: icon,
      inStock: true, // نجعله متوفراً بالمخزن افتراضياً
      discount: 0,
    };

    // د) إرسال المنتج الجديد إلى المكون الأب ليضيفه للمصفوفة
    onAddProduct(newProduct);

    // هـ) تنظيف وتفريغ الحقول لتعود فارغة بعد الإضافة
    setName("");
    setPrice("");
    setDescription("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 shadow-sm mb-8"
    >
      <h3 className="text-base font-black text-slate-950 dark:text-white mb-4 flex items-center gap-2">
        <span>➕</span> {isRTL ? "إضافة منتج جديد للمتجر" : "Add New Store Product"}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        
        {/* 1. حقل اسم المنتج */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{isRTL ? "اسم المنتج:" : "Product Name:"}</label>
          <input
            type="text"
            placeholder={isRTL ? "مثال: عطر زَيْن الفاخر" : "e.g. ZAIN Luxury Perfume"}
            value={name} // يقرأ من الذاكرة
            onChange={(e) => setName(e.target.value)} // يحدث الذاكرة مع كل حرف!
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-950 dark:text-white focus:border-slate-950 focus:bg-white rounded-2xl text-xs font-bold outline-none transition"
          />
        </div>

        {/* 2. حقل السعر */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{isRTL ? "السعر (د.أ):" : "Price (JOD):"}</label>
          <input
            type="number"
            placeholder="مثال: 45"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-950 dark:text-white focus:border-slate-950 focus:bg-white rounded-2xl text-xs font-bold outline-none transition"
          />
        </div>

        {/* 3. اختيار الأيقونة */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{isRTL ? "أيقونة المنتج:" : "Product Icon:"}</label>
          <select
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#12151e] border border-slate-200/80 dark:border-white/10 text-slate-950 dark:text-white focus:border-slate-950 rounded-2xl text-xs font-bold outline-none transition cursor-pointer"
          >
            <option value="💻">{isRTL ? "💻 لابتوب" : "💻 Laptop"}</option>
            <option value="📱">{isRTL ? "📱 هاتف" : "📱 Phone"}</option>
            <option value="🎧">{isRTL ? "🎧 سماعة" : "🎧 Headphones"}</option>
            <option value="⌚">{isRTL ? "⌚ ساعة" : "⌚ Watch"}</option>
            <option value="🖥️">{isRTL ? "🖥️ شاشة" : "🖥️ Monitor"}</option>
            <option value="📷">{isRTL ? "📷 كاميرا" : "📷 Camera"}</option>
            <option value="🎮">{isRTL ? "🎮 ألعاب" : "🎮 Gaming"}</option>
            <option value="📦">{isRTL ? "📦 عام" : "📦 General"}</option>
          </select>
        </div>

        {/* 4. حقل الوصف */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{isRTL ? "الوصف المختصر:" : "Brief Description:"}</label>
          <input
            type="text"
            placeholder={isRTL ? "مواصفات سريعة..." : "Quick specifications..."}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-950 dark:text-white focus:border-slate-950 focus:bg-white rounded-2xl text-xs font-medium outline-none transition"
          />
        </div>

      </div>

      {/* زر الإرسال */}
      <div className="flex justify-end">
        <button
          type="submit"
          className="px-7 py-3 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold rounded-full text-xs transition shadow-sm cursor-pointer"
        >
          {isRTL ? "حفظ وإضافة إلى المعرض 🚀" : "Save & Add to Showcase 🚀"}
        </button>
      </div>
    </form>
  );
}

export default AddProductForm;
