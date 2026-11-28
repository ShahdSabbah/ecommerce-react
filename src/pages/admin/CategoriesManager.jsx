import { useState, useEffect } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { useLanguage } from "../../context/LanguageContext";

function CategoriesManager() {
  const { toast } = useToast();
  const { t, isRTL, translateCategory, translateCategoryDescription } = useLanguage();

  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function loadCategories() {
    try {
      setIsLoading(true);
      const res = await api.get("/admin/categories");
      if (res.data?.data) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error("فشل في جلب الأقسام من قاعدة البيانات:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  const filteredCategories = categories.filter((cat) => {
    const q = searchTerm.toLowerCase();
    const catEn = translateCategory(cat.name, "en").toLowerCase();
    const catAr = translateCategory(cat.name, "ar").toLowerCase();
    return (
      cat.name?.toLowerCase().includes(q) ||
      catEn.includes(q) ||
      catAr.includes(q)
    );
  });

  function openCreateModal() {
    setEditingCategory(null);
    setName("");
    setDescription("");
    setIsModalOpen(true);
  }

  function openEditModal(cat) {
    setEditingCategory(cat);
    setName(cat.name || "");
    setDescription(cat.description || "");
    setIsModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      toast.warning(isRTL ? "يرجى كتابة اسم القسم!" : "Please provide category name!");
      return;
    }

    try {
      setIsSubmitting(true);

      if (editingCategory) {
        const res = await api.put(`/admin/categories/${editingCategory.id}`, { name, description });
        toast.success(isRTL ? (res.data?.message || "تم تحديث القسم بنجاح!") : "Category updated successfully!");
      } else {
        const res = await api.post("/admin/categories", { name, description });
        toast.success(isRTL ? (res.data?.message || "تم حفظ القسم الجديد بنجاح!") : "Category created successfully!");
      }

      setIsModalOpen(false);
      await loadCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || (isRTL ? "حدث خطأ أثناء الحفظ" : "Failed to save category"));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(cat) {
    if (!confirm(isRTL ? `هل أنت متأكد من حذف قسم "${cat.name}"؟` : `Delete category "${cat.name}"?`)) return;

    try {
      await api.delete(`/admin/categories/${cat.id}`);
      toast.success(isRTL ? "تم حذف القسم بنجاح!" : "Category deleted successfully!");
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || (isRTL ? "فشل حذف القسم" : "Failed to delete"));
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200 transition-colors">
      
      {/* 1. الترويسة وأزرار التحكم */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#12151e] p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm transition-colors">
        <div>
          <h1 className="text-xl font-black text-slate-950 dark:text-white">{t("admin.categories")} 📁</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {isRTL ? "عرض وتنظيم وتعديل أقسام المتجر المحفوظة مباشرة في قاعدة البيانات" : "Manage product categories and catalog structure"}
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-6 py-3 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-black text-xs rounded-full transition shadow-sm cursor-pointer flex items-center gap-2 self-start sm:self-auto active:scale-95"
        >
          <span>➕</span>
          <span>{isRTL ? "إضافة قسم جديد" : "Add Category"}</span>
        </button>
      </div>

      {/* 2. شريط البحث وإجمالي العدد */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <span className={`absolute ${isRTL ? "right-4" : "left-4"} top-1/2 -translate-y-1/2 text-slate-400 text-sm`}>🔍</span>
          <input
            type="text"
            placeholder={isRTL ? "ابحث عن اسم القسم..." : "Search categories..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full ${isRTL ? "pr-11 pl-4" : "pl-11 pr-4"} py-2.5 bg-white dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:border-slate-950 dark:focus:border-white/30 rounded-full text-xs font-bold outline-none transition shadow-xs`}
          />
        </div>

        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-[#181c28] px-4 py-2 rounded-full border border-slate-200/80 dark:border-white/10 shadow-xs">
          {isRTL ? `إجمالي الأقسام: ${filteredCategories.length}` : `Total Categories: ${filteredCategories.length}`}
        </span>
      </div>

      {/* حالة التحميل من السيرفر */}
      {isLoading ? (
        <div className="bg-white dark:bg-[#12151e] p-12 rounded-[2rem] border border-slate-200/80 dark:border-white/10 text-center text-slate-400 text-sm">
          <span className="inline-block animate-spin text-2xl mb-2">🔄</span>
          <p>{t("common.loading")}</p>
        </div>
      ) : filteredCategories.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCategories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white dark:bg-[#12151e] p-6 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm hover:border-slate-300 dark:hover:border-white/20 transition flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white border border-slate-200/60 dark:border-white/10 flex items-center justify-center text-base font-black">
                    📁
                  </span>
                  <span className="text-[11px] font-black px-3 py-1 bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 rounded-full border border-slate-200/60 dark:border-white/10">
                    {cat.products_count ?? 0} {isRTL ? "منتج" : "items"}
                  </span>
                </div>

                <h3 className="font-black text-slate-950 dark:text-white text-sm mb-1 flex items-center gap-1.5">
                  <span>{translateCategory(cat.name)}</span>
                  {!isRTL && cat.name && translateCategory(cat.name) !== cat.name && (
                    <span className="text-[11px] font-normal text-slate-400">({cat.name})</span>
                  )}
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {translateCategoryDescription(cat.description, cat.name)}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 mt-4 border-t border-slate-100 dark:border-white/10">
                <button
                  onClick={() => openEditModal(cat)}
                  className="px-4 py-1.5 bg-slate-50 dark:bg-[#181c28] hover:bg-slate-100 dark:hover:bg-[#202538] text-slate-700 dark:text-slate-300 text-xs font-bold rounded-full transition border border-slate-200/80 dark:border-white/10 cursor-pointer"
                >
                  {t("admin.edit")} ✏️
                </button>
                <button
                  onClick={() => handleDelete(cat)}
                  className="px-4 py-1.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 text-xs font-bold rounded-full transition border border-rose-200/60 dark:border-rose-900/40 cursor-pointer"
                >
                  {t("admin.delete")} 🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#12151e] p-12 rounded-[2rem] border border-slate-200/80 dark:border-white/10 text-center text-slate-400 text-sm">
          {isRTL ? "لم يتم العثور على أي قسم يطابق بحثك." : "No matching categories found."}
        </div>
      )}

      {/* 4. نافذة منبثقة لإضافة / تعديل قسم (Modal) */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#12151e] rounded-[2.5rem] p-7 sm:p-9 max-w-md w-full shadow-2xl border border-slate-200/90 dark:border-white/10 relative animate-in fade-in zoom-in-95 duration-200"
          >
            <button
              onClick={() => setIsModalOpen(false)}
              className={`absolute top-6 ${isRTL ? "left-6" : "right-6"} w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-white/10 flex items-center justify-center text-sm font-bold transition cursor-pointer`}
            >
              ✕
            </button>

            <h2 className="text-base font-black text-slate-950 dark:text-white mb-1">
              {editingCategory ? (isRTL ? "تعديل بيانات القسم ✏️" : "Edit Category ✏️") : (isRTL ? "إضافة قسم جديد ➕" : "Add New Category ➕")}
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              {editingCategory ? (isRTL ? "سيتم تحديث البيانات مباشرة في قاعدة البيانات" : "Changes will be saved to database") : (isRTL ? "سيتم حفظ القسم الجديد مباشرة في جدول categories" : "New category will be created in database")}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{isRTL ? "اسم القسم:" : "Category Name:"}</label>
                <input
                  type="text"
                  required
                  placeholder={isRTL ? "مثال: أحذية وإكسسوارات" : "e.g. Shoes & Accessories"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] rounded-2xl text-xs font-bold transition outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">{isRTL ? "وصف القسم (اختياري):" : "Description (Optional):"}</label>
                <textarea
                  rows="3"
                  placeholder={isRTL ? "اكتب نبذة مختصرة عن نوعية المنتجات..." : "Brief summary of category products..."}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] rounded-2xl text-xs font-medium transition outline-none resize-none"
                ></textarea>
              </div>

              <div className="flex items-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 font-bold rounded-full text-xs transition cursor-pointer border border-slate-200/60 dark:border-white/10"
                >
                  {t("admin.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-black rounded-full text-xs transition shadow-sm disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmitting ? t("common.loading") : editingCategory ? `${t("admin.save")} 💾` : `${t("admin.add")} 🚀`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default CategoriesManager;
