import { useState, useEffect } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { useLanguage } from "../../context/LanguageContext";

function ProductsManager() {
  const { toast } = useToast();
  const { t, isRTL, translateCategory } = useLanguage();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    price: "",
    stock: "10",
    description: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      category_id: prod.category_id || (categories[0]?.id || ""),
      price: prod.price || "",
      stock: prod.stock || "0",
      description: prod.description || "",
    });
    setIsModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name.trim() || !formData.price) {
      toast.warning(isRTL ? "يرجى تعبئة الحقول المطلوبة!" : "Please fill in all required fields!");
      return;
    }

    try {
      setIsSubmitting(true);

      if (editingProduct) {
        const res = await api.put(`/admin/products/${editingProduct.id}`, formData);
        toast.success(isRTL ? (res.data?.message || "تم تحديث المنتج بنجاح!") : "Product updated successfully!");
      } else {
        const res = await api.post("/admin/products", formData);
        toast.success(isRTL ? (res.data?.message || "تمت إضافة المنتج بنجاح!") : "Product created successfully!");
      }

      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || (isRTL ? "فشل حفظ المنتج" : "Failed to save product"));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(prod) {
    if (!confirm(isRTL ? `هل أنت متأكد من حذف المنتج "${prod.name}"؟` : `Delete product "${prod.name}"?`)) return;

    try {
      await api.delete(`/admin/products/${prod.id}`);
      toast.success(isRTL ? "تم حذف المنتج بنجاح!" : "Product deleted successfully!");
      setProducts((prev) => prev.filter((p) => p.id !== prod.id));
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || (isRTL ? "فشل حذف المنتج" : "Failed to delete product"));
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200 transition-colors">
      
      {/* 1. الترويسة الرئيسية */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#12151e] p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm transition-colors">
        <div>
          <h1 className="text-xl font-black text-slate-950 dark:text-white">{t("admin.products")} 📦</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {isRTL ? "التحكم المباشر بكتالوج المنتجات والأسعار والمخزون" : "Manage product catalog, inventory, and pricing"}
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-6 py-3 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-black text-xs rounded-full transition shadow-sm cursor-pointer flex items-center gap-2 self-start sm:self-auto active:scale-95"
        >
          <span>➕</span>
          <span>{isRTL ? "إضافة منتج جديد" : "Add Product"}</span>
        </button>
      </div>

      {/* 2. شريط البحث والفلترة */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white dark:bg-[#12151e] p-4 sm:p-5 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm transition-colors">
        <div className="relative w-full md:w-80">
          <span className={`absolute ${isRTL ? "right-4" : "left-4"} top-1/2 -translate-y-1/2 text-slate-400 text-sm`}>🔍</span>
          <input
            type="text"
            placeholder={isRTL ? "ابحث باسم المنتج..." : "Search products..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full ${isRTL ? "pr-11 pl-4" : "pl-11 pr-4"} py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] rounded-full text-xs font-bold outline-none transition`}
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 rounded-full text-xs font-bold outline-none cursor-pointer"
          >
            <option value="all">{isRTL ? `جميع الأقسام (${products.length})` : `All Categories (${products.length})`}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {translateCategory(c.name)}
              </option>
            ))}
          </select>

          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap bg-slate-100 dark:bg-white/10 px-3.5 py-2 rounded-full border border-slate-200/60 dark:border-white/10">
            {isRTL ? `المعروض: ${filteredProducts.length} من ${products.length}` : `Showing ${filteredProducts.length} of ${products.length}`}
          </span>
        </div>
      </div>

      {/* حالة التحميل */}
      {isLoading ? (
        <div className="bg-white dark:bg-[#12151e] p-12 rounded-[2rem] border border-slate-200/80 dark:border-white/10 text-center text-slate-400 text-sm">
          <span className="inline-block animate-spin text-2xl mb-2">🔄</span>
          <p>{t("common.loading")}</p>
        </div>
      ) : (
        /* 3. جدول المنتجات الاحترافي */
        <div className="bg-white dark:bg-[#12151e] rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm overflow-hidden transition-colors">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-50/80 dark:bg-[#0e111a] text-slate-500 dark:text-slate-400 font-black uppercase border-b border-slate-200/80 dark:border-white/10">
                <tr>
                  <th className="py-4 px-6">{isRTL ? "المنتج" : "Product"}</th>
                  <th className="py-4 px-6">{isRTL ? "القسم" : "Category"}</th>
                  <th className="py-4 px-6">{isRTL ? "السعر" : "Price"}</th>
                  <th className="py-4 px-6">{isRTL ? "المخزون" : "Stock"}</th>
                  <th className="py-4 px-6 text-center">{t("admin.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((prod) => {
                    const rawCatName = prod.category?.name || categories.find((c) => String(c.id) === String(prod.category_id))?.name;
                    const categoryName = translateCategory(rawCatName);
                    const stockNumber = Number(prod.stock || 0);

                    return (
                      <tr key={prod.id} className="hover:bg-slate-50/60 dark:hover:bg-white/5 transition group">
                        {/* اسم وصورة المنتج */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                              {prod.image_url ? (
                                <img src={prod.image_url} alt={prod.name} className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-lg">📦</span>
                              )}
                            </div>
                            <div>
                              <p className="font-black text-slate-950 dark:text-white transition">
                                {prod.name}
                              </p>
                              <span className="text-[10px] text-slate-400">ID #{prod.id}</span>
                            </div>
                          </div>
                        </td>

                        {/* القسم */}
                        <td className="py-4 px-6">
                          <span className="px-3 py-1 bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 font-bold rounded-full border border-slate-200/60 dark:border-white/10">
                            {categoryName}
                          </span>
                        </td>

                        {/* السعر */}
                        <td className="py-4 px-6">
                          <span className="font-black text-slate-950 dark:text-white text-sm">
                            {Number(prod.price).toFixed(2)} {isRTL ? "د.أ" : "JOD"}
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
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {stockNumber} {isRTL ? "قطعة" : "items"}
                            </span>
                          </div>
                        </td>

                        {/* أزرار التعديل والحذف */}
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openEditModal(prod)}
                              title={t("admin.edit")}
                              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold transition cursor-pointer text-xs"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDelete(prod)}
                              title={t("admin.delete")}
                              className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold transition cursor-pointer text-xs"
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
                      {isRTL ? "لا توجد منتجات مطابقة للبحث أو القسم المختار." : "No matching products found."}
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
          <div className="bg-white dark:bg-[#12151e] rounded-[2.5rem] p-7 sm:p-9 max-w-lg w-full shadow-2xl border border-slate-200/90 dark:border-white/10 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-white/10">
              <h3 className="font-black text-slate-950 dark:text-white text-base sm:text-lg">
                {editingProduct ? (isRTL ? "✏️ تعديل بيانات المنتج" : "✏️ Edit Product") : (isRTL ? "➕ إضافة منتج جديد إلى ZAIN" : "➕ Add New Product")}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs transition cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{isRTL ? "اسم المنتج *" : "Product Name *"}</label>
                <input
                  type="text"
                  required
                  placeholder={isRTL ? "مثال: ساعة ذكية، عطر فاخر..." : "e.g. Smart Watch, Luxury Perfume..."}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] rounded-xl text-xs outline-none transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{isRTL ? "القسم *" : "Category *"}</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:border-slate-950 dark:focus:border-white/30 rounded-xl text-xs font-bold outline-none cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {translateCategory(c.name)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{isRTL ? "السعر *" : "Price *"}</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="99.99"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{isRTL ? "الكمية في المخزون *" : "Stock Quantity *"}</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="10"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] rounded-xl text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{isRTL ? "الوصف" : "Description"}</label>
                <textarea
                  rows="3"
                  placeholder={isRTL ? "تفاصيل المنتج ومواصفاته..." : "Product specifications and highlights..."}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] rounded-xl text-xs outline-none resize-none"
                ></textarea>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-white/10">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-black text-xs rounded-full transition shadow-sm disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmitting ? t("common.loading") : editingProduct ? `${t("admin.save")} 💾` : `${t("admin.add")} 🚀`}
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-3.5 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-full transition cursor-pointer border border-slate-200/60 dark:border-white/10"
                >
                  {t("admin.cancel")}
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
