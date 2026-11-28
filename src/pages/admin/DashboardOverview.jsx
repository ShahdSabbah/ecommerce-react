import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function DashboardOverview() {
  const [statsData, setStatsData] = useState({
    products_count: 0,
    categories_count: 0,
    orders_count: 0,
    users_count: 0,
    documents_count: 0,
    total_revenue: 0,
    recent_orders: [],
  });

  const [isLoading, setIsLoading] = useState(true);

  // جلب الإحصائيات الحقيقية المباشرة من قاعدة بيانات لارافيل عبر Axios الموحد
  useEffect(() => {
    async function loadStats() {
      try {
        setIsLoading(true);
        const res = await api.get("/admin/stats");
        if (res.data?.data) {
          setStatsData(res.data.data);
        }
      } catch (err) {
        console.error("فشل في قراءة الإحصائيات الحقيقية:", err);
      } finally {
        setIsLoading(false);
      }
    }

    loadStats();
  }, []);

  const stats = [
    {
      title: "إجمالي المنتجات",
      value: statsData.products_count,
      subtext: `${statsData.categories_count} أقسام رئيسية`,
      icon: "📦",
      color: "from-blue-600 to-indigo-600",
      lightBg: "bg-slate-100 text-slate-900 border-slate-200",
      link: "/admin/products",
    },
    {
      title: "إجمالي الإيرادات",
      value: `${Number(statsData.total_revenue).toFixed(2)} د.أ`,
      subtext: `من إجمالي ${statsData.orders_count} طلباً مسجلاً`,
      icon: "💰",
      color: "from-emerald-600 to-teal-600",
      lightBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
      link: "/admin/orders",
    },
    {
      title: "الطلبات المسجلة",
      value: statsData.orders_count,
      subtext: "طلبات الشراء في المتجر",
      icon: "🛍️",
      color: "from-amber-500 to-orange-600",
      lightBg: "bg-amber-50 text-amber-700 border-amber-200",
      link: "/admin/orders",
    },
    {
      title: "المستخدمين والمسؤولين",
      value: statsData.users_count,
      subtext: "حسابات مسجلة بالنظام",
      icon: "👥",
      color: "from-purple-600 to-violet-600",
      lightBg: "bg-slate-100 text-slate-900 border-slate-200",
      link: "/admin/users",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* 1. الترويسة الترحيبية بأسلوب Nixtio الفاخر */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0d0f15] p-6 md:p-8 rounded-[2.5rem] text-white shadow-lg border border-slate-800">
        <div>
          <span className="inline-block px-3 py-1 bg-white/10 text-slate-200 border border-white/20 rounded-full text-xs font-bold mb-3">
            مركز القيادة الفوري 🚀
          </span>
          <h1 className="text-2xl md:text-3xl font-black">
            نظرة عامة على متجر ZAIN
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
            متابعة فورية للمبيعات، مراقبة مستويات المخزون، إدارة الطلبات الواردة، وإصدار الفواتير والوثائق الرسمية.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          <Link
            to="/admin/products"
            className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-950 font-black text-xs rounded-full transition shadow-sm cursor-pointer flex items-center gap-2 active:scale-95"
          >
            <span>➕</span>
            <span>إضافة منتج جديد</span>
          </Link>
        </div>
      </div>

      {/* 2. بطاقات المؤشرات الرقمية الحقيقية (Real KPI Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => (
          <Link
            key={i}
            to={stat.link}
            className="group bg-white p-6 rounded-[2rem] border border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500">{stat.title}</span>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-xs border ${stat.lightBg} group-hover:scale-105 transition-transform`}>
                {stat.icon}
              </div>
            </div>

            <div>
              <p className="text-2xl sm:text-3xl font-black text-slate-950 mb-1 tracking-tight">
                {stat.value}
              </p>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{stat.subtext}</span>
                <span className="text-slate-950 font-black group-hover:translate-x-1 transition-transform">
                  ←
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* 3. إجراءات سريعة + أحدث عمليات الشراء الحقيقية */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* قسم الوصول السريع */}
        <div className="lg:col-span-2 bg-white p-6 md:p-7 rounded-[2rem] border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-black text-slate-950">إجراءات الإدارة السريعة</h3>
              <p className="text-xs text-slate-400">اختصارات مباشرة للوظائف الأكثر استخداماً</p>
            </div>
            <span className="text-xs font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded-full border border-slate-200/60">
              6 وحدات إدارية
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              to="/admin/categories"
              className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 hover:border-slate-300 transition group text-right block"
            >
              <span className="text-2xl block mb-2">📁</span>
              <h4 className="font-black text-slate-950 text-sm group-hover:text-slate-700 transition">
                إدارة التصنيفات ({statsData.categories_count})
              </h4>
              <p className="text-[11px] text-slate-400 mt-1">إضافة أقسام وتعديلها وحذفها</p>
            </Link>

            <Link
              to="/admin/orders"
              className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 hover:border-slate-300 transition group text-right block"
            >
              <span className="text-2xl block mb-2">🛍️</span>
              <h4 className="font-black text-slate-950 text-sm group-hover:text-slate-700 transition">
                متابعة الطلبات ({statsData.orders_count})
              </h4>
              <p className="text-[11px] text-slate-400 mt-1">تحديث حالات الطلبات والفواتير</p>
            </Link>

            <Link
              to="/admin/documents"
              className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 hover:border-slate-300 transition group text-right block"
            >
              <span className="text-2xl block mb-2">📄</span>
              <h4 className="font-black text-slate-950 text-sm group-hover:text-slate-700 transition">
                الوثائق والفواتير ({statsData.documents_count})
              </h4>
              <p className="text-[11px] text-slate-400 mt-1">تحميل وإدارة المستندات الرسمية</p>
            </Link>
          </div>
        </div>

        {/* قسم أحدث عمليات الشراء الحقيقية من قاعدة البيانات */}
        <div className="bg-white p-6 md:p-7 rounded-[2rem] border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-950">أحدث طلبات الشراء 🛍️</h3>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                مباشر
              </span>
            </div>

            <div className="space-y-3 text-xs">
              {statsData.recent_orders && statsData.recent_orders.length > 0 ? (
                statsData.recent_orders.slice(0, 4).map((order) => (
                  <div key={order.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-200/70 flex items-center justify-between">
                    <div>
                      <p className="font-black text-slate-950">طلب #{order.id}</p>
                      <span className="text-[10px] text-slate-400 truncate block max-w-[140px]">
                        {order.customer_name} • {order.customer_email || "عميل"}
                      </span>
                    </div>
                    <span className="font-black text-slate-950 text-xs">
                      {Number(order.total_price).toFixed(2)} د.أ
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-center py-4">جاري قراءة أحدث الطلبات...</p>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <Link
              to="/admin/orders"
              className="text-xs font-bold text-slate-800 hover:text-slate-950 inline-flex items-center gap-1 transition"
            >
              <span>استعراض جميع الطلبات الـ {statsData.orders_count}</span>
              <span>←</span>
            </Link>
          </div>
        </div>

      </div>

    </div>
  );
}

export default DashboardOverview;