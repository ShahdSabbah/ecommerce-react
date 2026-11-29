import { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

function OrdersManager({ token: propToken }) {
  const auth = useAuth();
  const token = propToken !== undefined ? propToken : auth.token;
  const { t, isRTL } = useLanguage();

  const [orders, setOrders] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  async function loadOrders() {
    try {
      setIsLoading(true);
      const res = await api.get("/admin/orders");
      if (res.data?.data) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.error("فشل جلب الطلبات من السيرفر:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, [token]);

  async function handleStatusChange(orderId, newStatus) {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status: newStatus });
    } catch (err) {
      console.error("فشل تحديث الحالة في قاعدة البيانات:", err);
    }
  }

  const filteredOrders = orders.filter((o) =>
    selectedStatus === "all" ? true : o.status === selectedStatus
  );

  const statusColors = {
    pending: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/40",
    delivering: "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/40",
    completed: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40",
    cancelled: "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-rose-400 border-red-200 dark:border-rose-800/40",
  };

  const statusLabels = {
    pending: isRTL ? "قيد المراجعة ⏳" : "Pending ⏳",
    delivering: isRTL ? "قيد التوصيل 🚚" : "In Transit 🚚",
    completed: isRTL ? "مكتمل ومسلّم ✅" : "Delivered ✅",
    cancelled: isRTL ? "ملغي ❌" : "Cancelled ❌",
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 transition-colors">
      
      {/* 1. الترويسة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#12151e] p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm transition-colors">
        <div>
          <h1 className="text-xl font-black text-slate-950 dark:text-white">{t("admin.orders")} 🛍️</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {isRTL ? "متابعة طلبات العملاء، وتحديث الحالات، واستعراض الفواتير" : "Monitor orders, update fulfillment status, and print receipts"}
          </p>
        </div>

        {/* كبسولات فلترة الحالات */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold scrollbar-none">
          {["all", "pending", "delivering", "completed", "cancelled"].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-4 py-2 rounded-full transition cursor-pointer whitespace-nowrap ${
                selectedStatus === st
                  ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 shadow-sm font-black"
                  : "bg-white dark:bg-[#181c28] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#202538] border border-slate-200/80 dark:border-white/10"
              }`}
            >
              {st === "all" ? (isRTL ? "الكل" : "All") : statusLabels[st]}
            </button>
          ))}
        </div>
      </div>

      {/* 2. جدول الطلبات */}
      <div className="bg-white dark:bg-[#12151e] rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50/80 dark:bg-[#0e111a] text-slate-500 dark:text-slate-400 font-black uppercase border-b border-slate-200/80 dark:border-white/10">
              <tr>
                <th className="py-4 px-6">{t("profile.orderId")}</th>
                <th className="py-4 px-6">{isRTL ? "العميل والتواصل" : "Customer & Contact"}</th>
                <th className="py-4 px-6">{t("checkout.address")}</th>
                <th className="py-4 px-6">{t("profile.total")}</th>
                <th className="py-4 px-6">{t("profile.status")}</th>
                <th className="py-4 px-6 text-center">{isRTL ? "الفاتورة" : "Invoice"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/60 dark:hover:bg-white/5 transition">
                    <td className="py-4 px-6 font-black text-slate-950 dark:text-white">
                      #{ord.id}
                    </td>

                    <td className="py-4 px-6">
                      <p className="font-black text-slate-950 dark:text-white">{ord.customer_name}</p>
                      <p className="text-[11px] text-slate-400">{ord.customer_email || ord.customer_phone}</p>
                    </td>

                    <td className="py-4 px-6 text-slate-600 dark:text-slate-300">
                      {ord.address || (isRTL ? "غير محدد" : "Not specified")}
                    </td>

                    <td className="py-4 px-6 font-black text-slate-950 dark:text-white text-sm">
                      {Number(ord.total_price || 0).toFixed(2)} {isRTL ? "د.أ" : "JOD"}
                    </td>

                    {/* قائمة تغيير الحالة */}
                    <td className="py-4 px-6">
                      <select
                        value={ord.status || "pending"}
                        onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                        className={`px-3 py-1.5 rounded-full border text-xs font-bold outline-none cursor-pointer ${
                          statusColors[ord.status] || "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        <option value="pending">⏳ {isRTL ? "قيد المراجعة" : "Pending"}</option>
                        <option value="delivering">🚚 {isRTL ? "قيد التوصيل" : "In Transit"}</option>
                        <option value="completed">✅ {isRTL ? "مكتمل" : "Delivered"}</option>
                        <option value="cancelled">❌ {isRTL ? "ملغي" : "Cancelled"}</option>
                      </select>
                    </td>

                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => setSelectedOrderForInvoice(ord)}
                        className="px-4 py-1.5 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-800 dark:text-slate-200 font-bold rounded-full transition cursor-pointer text-xs border border-slate-200/60 dark:border-white/10"
                      >
                        📄 {isRTL ? "عرض الفاتورة" : "View Invoice"}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    {isRTL ? "لا توجد طلبات مطابقة لهذه الحالة حالياً." : "No orders found for this status."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. نافذة الفاتورة التفصيلية (Invoice Modal) */}
      {selectedOrderForInvoice && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#12151e] rounded-[2.5rem] p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200/90 dark:border-white/10 transition-colors">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/10 mb-5">
              <div>
                <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{isRTL ? "فاتورة رسمية" : "Official Receipt"}</span>
                <h3 className="font-black text-slate-950 dark:text-white text-lg">{isRTL ? `طلب رقم #${selectedOrderForInvoice.id}` : `Order #${selectedOrderForInvoice.id}`}</h3>
              </div>
              <button
                onClick={() => setSelectedOrderForInvoice(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-[#181c28] p-4 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-2 text-xs mb-5">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">{isRTL ? "اسم العميل:" : "Customer Name:"}</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedOrderForInvoice.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">{isRTL ? "رقم الهاتف:" : "Phone:"}</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedOrderForInvoice.customer_phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">{isRTL ? "عنوان التوصيل:" : "Address:"}</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedOrderForInvoice.address}</span>
              </div>
            </div>

            {/* تفاصيل المنتجات المشتراة */}
            <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 mb-3">{isRTL ? "المنتجات المطلوبة:" : "Ordered Items:"}</h4>
            <div className="divide-y divide-slate-100 dark:divide-white/5 max-h-48 overflow-y-auto custom-scrollbar px-2 mb-5 text-xs">
              {selectedOrderForInvoice.items?.map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">{item.product?.name || (isRTL ? "منتج" : "Item")}</p>
                    <span className="text-[10px] text-slate-400">{isRTL ? `الكمية: ${item.quantity}` : `Qty: ${item.quantity}`}</span>
                  </div>
                  <span className="font-black text-slate-900 dark:text-white">
                    {(item.price * item.quantity).toFixed(2)} {isRTL ? "د.أ" : "JOD"}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between font-black text-base mb-6">
              <span className="text-slate-900 dark:text-white">{t("cart.grandTotal")}:</span>
              <span className="text-indigo-600 dark:text-indigo-400">{Number(selectedOrderForInvoice.total_price).toFixed(2)} {isRTL ? "د.أ" : "JOD"}</span>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold text-xs rounded-full transition shadow-md cursor-pointer flex items-center justify-center gap-2"
            >
              <span>🖨️</span>
              <span>{isRTL ? "طباعة الفاتورة للعميل" : "Print Invoice"}</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default OrdersManager;
