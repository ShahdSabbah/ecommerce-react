import { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function OrdersManager({ token: propToken }) {
  const auth = useAuth();
  const token = propToken !== undefined ? propToken : auth.token;
  const [orders, setOrders] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // جلب جميع طلبات المتجر الحقيقية من السيرفر عبر Axios الموحد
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

  // تحديث حالة الطلب فورياً في الواجهة وإرسالها لقاعدة البيانات (Optimistic UI)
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
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    delivering: "bg-blue-50 text-blue-700 border-blue-200",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    cancelled: "bg-red-50 text-red-700 border-red-200",
  };

  const statusLabels = {
    pending: "قيد المراجعة ⏳",
    delivering: "قيد التوصيل 🚚",
    completed: "مكتمل ومسلّم ✅",
    cancelled: "ملغي ❌",
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. الترويسة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl font-black text-slate-950">إدارة ومتابعة الطلبات 🛍️</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            متابعة طلبات العملاء، تحديث الحالات، واستعراض وطباعة الفواتير
          </p>
        </div>

        {/* كبسولات فلترة الحالات */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold">
          {["all", "pending", "delivering", "completed", "cancelled"].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-4 py-2 rounded-full transition cursor-pointer whitespace-nowrap ${
                selectedStatus === st
                  ? "bg-slate-950 text-white shadow-sm font-black"
                  : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80"
              }`}
            >
              {st === "all" ? "الكل" : statusLabels[st]}
            </button>
          ))}
        </div>
      </div>

      {/* 2. جدول الطلبات */}
      <div className="bg-white rounded-[2rem] border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50/80 text-slate-500 font-black uppercase border-b border-slate-200/80">
              <tr>
                <th className="py-4 px-6">رقم الطلب</th>
                <th className="py-4 px-6">العميل والتواصل</th>
                <th className="py-4 px-6">العنوان</th>
                <th className="py-4 px-6">الإجمالي</th>
                <th className="py-4 px-6">حالة الطلب</th>
                <th className="py-4 px-6 text-center">الفاتورة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-6 font-black text-slate-950">
                      #{ord.id}
                    </td>

                    <td className="py-4 px-6">
                      <p className="font-black text-slate-950">{ord.customer_name}</p>
                      <p className="text-[11px] text-slate-400">{ord.customer_email || ord.customer_phone}</p>
                    </td>

                    <td className="py-4 px-6 text-slate-600">
                      {ord.address || "غير محدد"}
                    </td>

                    <td className="py-4 px-6 font-black text-slate-950 text-sm">
                      {Number(ord.total_price || 0).toFixed(2)} د.أ
                    </td>

                    {/* قائمة تغيير الحالة */}
                    <td className="py-4 px-6">
                      <select
                        value={ord.status || "pending"}
                        onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                        className={`px-3 py-1.5 rounded-full border text-xs font-bold outline-none cursor-pointer ${
                          statusColors[ord.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        <option value="pending">⏳ قيد المراجعة</option>
                        <option value="delivering">🚚 قيد التوصيل</option>
                        <option value="completed">✅ مكتمل</option>
                        <option value="cancelled">❌ ملغي</option>
                      </select>
                    </td>

                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => setSelectedOrderForInvoice(ord)}
                        className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-full transition cursor-pointer text-xs border border-slate-200/60"
                      >
                        📄 عرض الفاتورة
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    لا توجد طلبات مطابقة لهذه الحالة حالياً.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. نافذة الفاتورة التفصيلية (Invoice Modal) */}
      {selectedOrderForInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div>
                <span className="text-xs font-extrabold text-indigo-600">فاتورة رسمية</span>
                <h3 className="font-black text-slate-900 text-lg">طلب رقم #{selectedOrderForInvoice.id}</h3>
              </div>
              <button
                onClick={() => setSelectedOrderForInvoice(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2 text-xs mb-5">
              <div className="flex justify-between">
                <span className="text-slate-500">اسم العميل:</span>
                <span className="font-bold text-slate-900">{selectedOrderForInvoice.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">رقم الهاتف:</span>
                <span className="font-bold text-slate-900">{selectedOrderForInvoice.customer_phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">عنوان التوصيل:</span>
                <span className="font-bold text-slate-900">{selectedOrderForInvoice.address}</span>
              </div>
            </div>

            {/* تفاصيل المنتجات المشتراة */}
            <h4 className="text-xs font-black text-slate-700 mb-3">المنتجات المطلوبة:</h4>
            <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto mb-5 text-xs">
              {selectedOrderForInvoice.items?.map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800">{item.product?.name || "منتج"}</p>
                    <span className="text-[10px] text-slate-400">الكمية: {item.quantity}</span>
                  </div>
                  <span className="font-black text-slate-900">
                    {(item.price * item.quantity).toFixed(2)} ريال
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between font-black text-base mb-6">
              <span className="text-slate-900">المجموع الكلي:</span>
              <span className="text-indigo-600">{Number(selectedOrderForInvoice.total_price).toFixed(2)} ريال</span>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-indigo-600/20 cursor-pointer"
            >
              🖨️ طباعة الفاتورة للعميل
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default OrdersManager;