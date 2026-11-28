import { useState, useEffect } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";

function ProductsManager() {
  const { toast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // حقول النموذج
  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    price: "",
    stock: "10",
    description: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. جلب جميع المنتجات والأقسام الحقيقية من قاعدة بيانات لارافيل عبر Axios الموحد
  async function loadData() {
    try {
      setIsLoading(true);
      const [prodsRes, catsRes] = await Promise.all([
        api.get("/admin/products"),
        api.get("/admin/categories"),
      ]);

      if (prodsRes.data?.data) {
        setProducts(prodsRes.data.data);
      }
      if (catsRes.data?.data) {
        setCategories(catsRes.data.data);
      }
    } catch (err) {
      console.error("فشل في جلب المنتجات أو الأقسام من السيرفر:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // تصفية المنتجات حسب البحث والقسم
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === "all" || String(p.category_id) === String(selectedCategory);
    return matchesSearch && matchesCat;
  });

  function openCreateModal() {
    setEditingProduct(null);
    setFormData({
      name: "",
      category_id: categories[0]?.id || "",
      price: "",
      stock: "10",
      description: "",
    });
    setIsModalOpen(true);
  }

  function openEditModal(prod) {
    setEditingProduct(prod);
    setFormData({
      name: prod.name || "",
      category_id: prod.category_id || categories[0]?.id || "",
      price: prod.price || "",
      stock: prod.stock || "",
      description: prod.description || "",
    });
    setIsModalOpen(true);
  }

  // 2. الحفظ المباشر للمنتج في قاعدة بيانات MySQL
  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.category_id) {
      toast.warning("يرجى ملء جميع الحقول الإلزامية!");
      return;
    }

    try {
      setIsSubmitting(true);

      const payload = {
        name: formData.name,
        category_id: Number(formData.category_id),
        price: Number(formData.price),
        stock: Number(formData.stock),
        description: formData.description || "",
      };

      if (editingProduct) {
        // تحديث المنتج الحالي في MySQL عبر PUT
        const res = await api.put(`/admin/products/${editingProduct.id}`, payload);
        toast.success(res.data?.message || "تم تحديث المنتج في قاعدة البيانات بنجاح!");
      } else {
        // إضافة منتج جديد في MySQL عبر POST
        const res = await api.post("/admin/products", payload);
        toast.success(res.data?.message || "تمت إضافة المنتج إلى قاعدة البيانات بنجاح!");
      }

      setIsModalOpen(false);
      // إعادة تحميل المنتجات فوراً لضمان مزامنة الواجهة مع قاعدة البيانات
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "حدث خطأ أثناء حفظ المنتج");
    } finally {
      setIsSubmitting(false);
    }
  }

  // 3. الحذف المباشر للمنتج من قاعدة بيانات MySQL
  async function handleDelete(prod) {
    if (!confirm(`هل أنت متأكد من حذف المنتج "${prod.name}" نهائياً من قاعدة البيانات؟`)) return;

    try {
      await api.delete(`/admin/products/${prod.id}`);
      toast.success("تم حذف المنتج من قاعدة البيانات بنجاح!");
      setProducts((prev) => prev.filter((p) => p.id !== prod.id));
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "فشل حذف المنتج من قاعدة البيانات");
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. الترويسة الرئيسية */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl font-black text-slate-950">إدارة المنتجات والكتالوج 📦</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            التحكم المباشر بكتالوج المنتجات والأسعار والمخزون في قاعدة بيانات MySQL
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-6 py-3 bg-slate-950 hover:bg-slate-800 text-white font-black text-xs rounded-full transition shadow-sm cursor-pointer flex items-center gap-2 self-start sm:self-auto active:scale-95"
        >
          <span>➕</span>
          <span>إضافة منتج جديد</span>
        </button>
      </div>

      {/* 2. شريط البحث والفلترة */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-[2rem] border border-slate-200/80 shadow-sm">
        <div className="relative w-full md:w-80">
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
          <input
            type="text"
            placeholder="ابحث باسم المنتج..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pr-11 pl-4 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-slate-950 focus:bg-white rounded-full text-xs font-bold outline-none transition"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-slate-950 rounded-full text-xs font-bold text-slate-700 outline-none cursor-pointer"
          >
            <option value="all">جميع الأقسام ({products.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <span className="text-xs font-bold text-slate-600 whitespace-nowrap bg-slate-100 px-3.5 py-2 rounded-full border border-slate-200/60">
            المعروض: {filteredProducts.length} من {products.length}
          </span>
        </div>
      </div>

      {/* حالة التحميل */}
      {isLoading ? (
        <div className="bg-white p-12 rounded-[2rem] border border-slate-200/80 text-center text-slate-400 text-sm">
          <span className="inline-block animate-spin text-2xl mb-2">🔄</span>
          <p>جاري تحميل قائمة المنتجات الحقيقية مباشرة من قاعدة البيانات...</p>
        </div>
      ) : (
        /* 3. جدول المنتجات الاحترافي */
        <div className="bg-white rounded-[2rem] border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-black uppercase border-b border-slate-200/80">
                <tr>
                  <th className="py-4 px-6">المنتج</th>
                  <th className="py-4 px-6">القسم</th>
                  <th className="py-4 px-6">السعر</th>
                  <th className="py-4 px-6">المخزون</th>
                  <th className="py-4 px-6 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((prod) => {
                    const categoryName = prod.category?.name || categories.find((c) => String(c.id) === String(prod.category_id))?.name || "عام";
                    const stockNumber = Number(prod.stock || 0);

                    return (
                      <tr key={prod.id} className="hover:bg-slate-50/60 transition group">
                        {/* اسم وصورة المنتج */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200/80 overflow-hidden shrink-0 flex items-center justify-center">
                              {prod.image_url ? (
                                <img src={prod.image_url} alt={prod.name} className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-lg">📦</span>
                              )}
                            </div>
                            <div>
                              <p className="font-black text-slate-950 transition">
                                {prod.name}
                              </p>
                              <span className="text-[10px] text-slate-400">معرف #{prod.id}</span>
                            </div>
                          </div>
                        </td>

                        {/* القسم */}
                        <td className="py-4 px-6">
                          <span className="px-3 py-1 bg-slate-100 text-slate-700 font-bold rounded-full border border-slate-200/60">
                            {categoryName}
                          </span>
                        </td>

                        {/* السعر */}
                        <td className="py-4 px-6">
                          <span className="font-black text-slate-950 text-sm">
                            {Number(prod.price).toFixed(2)} د.أ
                          </span>
                        </td>

                        {/* المخزون وحالته */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full ${
                                stockNumber > 5
                                    ? "bg-emerald-500"
                                    : stockNumber > 0
                                    ? "bg-amber-500"
                                    : "bg-rose-500"
                              }`}
                            ></span>
                            <span className="font-bold text-slate-800">
                              {stockNumber} قطعة
                            </span>
                          </div>
                        </td>

                        {/* أزرار التعديل والحذف */}
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openEditModal(prod)}
                              title="تعديل المنتج"
                              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold transition cursor-pointer text-xs"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDelete(prod)}
                              title="حذف المنتج"
                              className="w-8 h-8 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center font-bold transition cursor-pointer text-xs"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-slate-400">
                      لا توجد منتجات مطابقة للبحث أو القسم المختار.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. نافذة الإضافة أو التعديل (Modal) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] p-7 sm:p-9 max-w-lg w-full shadow-2xl border border-slate-200/90 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
              <h3 className="font-black text-slate-950 text-base sm:text-lg">
                {editingProduct ? "✏️ تعديل بيانات المنتج" : "➕ إضافة منتج جديد إلى ZAIN"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs transition cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">اسم المنتج *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: ساعة ذكية، عطر فاخر..."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs outline-none transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">القسم *</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs font-bold text-slate-700 outline-none cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">السعر (بالريال) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="99.99"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الكمية في المخزون *</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="10"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الوصف</label>
                <textarea
                  rows="3"
                  placeholder="تفاصيل المنتج ومواصفاته..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs outline-none resize-none"
                ></textarea>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-black text-xs rounded-full transition shadow-sm disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmitting ? "جاري الحفظ في MySQL..." : editingProduct ? "تحديث المنتج في قاعدة البيانات 💾" : "حفظ المنتج في قاعدة البيانات 🚀"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-full transition cursor-pointer border border-slate-200/60"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default ProductsManager;
