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
      <h3 className="text-base font-black text-slate-950 mb-4 flex items-center gap-2">
        <span>➕</span> إضافة منتج جديد للمتجر
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        
        {/* 1. حقل اسم المنتج */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">اسم المنتج:</label>
          <input
            type="text"
            placeholder="مثال: عطر زَيْن الفاخر"
            value={name} // يقرأ من الذاكرة
            onChange={(e) => setName(e.target.value)} // يحدث الذاكرة مع كل حرف!
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-slate-950 focus:bg-white rounded-2xl text-xs font-bold outline-none transition"
          />
        </div>

        {/* 2. حقل السعر */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">السعر (د.أ):</label>
          <input
            type="number"
            placeholder="مثال: 45"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-slate-950 focus:bg-white rounded-2xl text-xs font-bold outline-none transition"
          />
        </div>

        {/* 3. اختيار الأيقونة */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">أيقونة المنتج:</label>
          <select
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-slate-950 rounded-2xl text-xs font-bold outline-none transition cursor-pointer"
          >
            <option value="💻">💻 لابتوب</option>
            <option value="📱">📱 هاتف</option>
            <option value="🎧">🎧 سماعة</option>
            <option value="⌚">⌚ ساعة</option>
            <option value="🖥️">🖥️ شاشة</option>
            <option value="📷">📷 كاميرا</option>
            <option value="🎮">🎮 ألعاب</option>
            <option value="📦">📦 عام</option>
          </select>
        </div>

        {/* 4. حقل الوصف */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">الوصف المختصر:</label>
          <input
            type="text"
            placeholder="مواصفات سريعة..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-slate-950 focus:bg-white rounded-2xl text-xs font-medium outline-none transition"
          />
        </div>

      </div>

      {/* زر الإرسال */}
      <div className="flex justify-end">
        <button
          type="submit"
          className="px-7 py-3 bg-slate-950 hover:bg-slate-800 text-white font-bold rounded-full text-xs transition shadow-sm cursor-pointer"
        >
          حفظ وإضافة إلى المعرض 🚀
        </button>
      </div>
    </form>
  );
}

export default AddProductForm;
