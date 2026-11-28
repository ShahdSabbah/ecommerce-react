import { useState, useEffect } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";

function CategoriesManager() {
  const { toast } = useToast();
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. جلب الأقسام الحقيقية مباشرة من قاعدة بيانات لارافيل عبر Axios الموحد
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

  // 2. تصفية الأقسام حسب البحث
  const filteredCategories = categories.filter((cat) =>
    cat.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

  // 3. الحفظ المباشر في قاعدة بيانات MySQL
  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      toast.warning("يرجى كتابة اسم القسم!");
      return;
    }

    try {
      setIsSubmitting(true);

      if (editingCategory) {
        // تعديل في قاعدة البيانات عبر PUT
        const res = await api.put(`/admin/categories/${editingCategory.id}`, { name, description });
        toast.success(res.data?.message || "تم تحديث القسم في قاعدة البيانات بنجاح!");
      } else {
        // إنشاء جديد في قاعدة البيانات عبر POST
        const res = await api.post("/admin/categories", { name, description });
        toast.success(res.data?.message || "تم حفظ القسم الجديد في قاعدة البيانات بنجاح!");
      }

      setIsModalOpen(false);
      // إعادة تحميل الأقسام فوراً من السيرفر للتأكد من المزامنة
      await loadCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "حدث خطأ أثناء الحفظ في قاعدة البيانات");
    } finally {
      setIsSubmitting(false);
    }
  }

  // 4. الحذف المباشر من قاعدة بيانات MySQL
  async function handleDelete(cat) {
    if (!confirm(`هل أنت متأكد من حذف قسم "${cat.name}" من قاعدة البيانات؟`)) return;

    try {
      await api.delete(`/admin/categories/${cat.id}`);
      toast.success("تم حذف القسم من قاعدة البيانات بنجاح!");
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "فشل حذف القسم");
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. الترويسة وأزرار التحكم */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl font-black text-slate-950">إدارة التصنيفات والأقسام 📁</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            عرض وتنظيم وتعديل أقسام المتجر المحفوظة مباشرة في قاعدة بيانات MySQL
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-6 py-3 bg-slate-950 hover:bg-slate-800 text-white font-black text-xs rounded-full transition shadow-sm cursor-pointer flex items-center gap-2 self-start sm:self-auto active:scale-95"
        >
          <span>➕</span>
          <span>إضافة قسم جديد</span>
        </button>
      </div>

      {/* 2. شريط البحث وإجمالي العدد */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
          <input
            type="text"
            placeholder="ابحث عن اسم القسم..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pr-11 pl-4 py-2.5 bg-white border border-slate-200/80 focus:border-slate-950 rounded-full text-xs font-bold outline-none transition shadow-xs"
          />
        </div>

        <span className="text-xs font-bold text-slate-700 bg-white px-4 py-2 rounded-full border border-slate-200/80 shadow-xs">
          إجمالي الأقسام: {filteredCategories.length}
        </span>
      </div>

      {/* حالة التحميل من السيرفر */}
      {isLoading ? (
        <div className="bg-white p-12 rounded-[2rem] border border-slate-200/80 text-center text-slate-400 text-sm">
          <span className="inline-block animate-spin text-2xl mb-2">🔄</span>
          <p>جاري قراءة الأقسام مباشرة من قاعدة البيانات...</p>
        </div>
      ) : filteredCategories.length > 0 ? (
        /* 3. شبكة كروت الأقسام */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCategories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white p-6 rounded-[2rem] border border-slate-200/80 shadow-sm hover:border-slate-300 transition flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-900 border border-slate-200/60 flex items-center justify-center text-base font-black">
                    📁
                  </span>
                  <span className="text-[11px] font-black px-3 py-1 bg-slate-100 text-slate-700 rounded-full border border-slate-200/60">
                    {cat.products_count ?? 0} منتج
                  </span>
                </div>

                <h3 className="font-black text-slate-950 text-sm mb-1">{cat.name}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {cat.description || "لا يوجد وصف مدخل لهذا القسم حالياً."}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 mt-4 border-t border-slate-100">
                <button
                  onClick={() => openEditModal(cat)}
                  className="px-4 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-full transition border border-slate-200/80 cursor-pointer"
                >
                  تعديل ✏️
                </button>
                <button
                  onClick={() => handleDelete(cat)}
                  className="px-4 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-full transition border border-rose-200/60 cursor-pointer"
                >
                  حذف 🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-12 rounded-[2rem] border border-slate-200/80 text-center text-slate-400 text-sm">
          لم يتم العثور على أي قسم يطابق بحثك.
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
            className="bg-white rounded-[2.5rem] p-7 sm:p-9 max-w-md w-full shadow-2xl border border-slate-200/90 relative animate-in fade-in zoom-in-95 duration-200"
          >
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 left-6 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/60 flex items-center justify-center text-sm font-bold transition cursor-pointer"
            >
              ✕
            </button>

            <h2 className="text-base font-black text-slate-950 mb-1">
              {editingCategory ? "تعديل بيانات القسم ✏️" : "إضافة قسم جديد ➕"}
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              {editingCategory ? "سيتم تحديث البيانات مباشرة في قاعدة البيانات" : "سيتم حفظ القسم الجديد مباشرة في جدول categories"}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">اسم القسم:</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: أحذية وإكسسوارات"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 focus:border-slate-950 focus:bg-white rounded-2xl text-xs font-bold transition outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">وصف القسم (اختياري):</label>
                <textarea
                  rows="3"
                  placeholder="اكتب نبذة مختصرة عن نوعية المنتجات..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 focus:border-slate-950 focus:bg-white rounded-2xl text-xs font-medium transition outline-none resize-none"
                ></textarea>
              </div>

              <div className="flex items-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-full text-xs transition cursor-pointer border border-slate-200/60"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-slate-950 hover:bg-slate-800 text-white font-black rounded-full text-xs transition shadow-sm disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmitting ? "جاري الحفظ..." : editingCategory ? "تحديث القسم 💾" : "حفظ القسم 🚀"}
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
