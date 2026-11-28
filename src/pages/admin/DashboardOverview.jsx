import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useLanguage } from "../../context/LanguageContext";

function DashboardOverview() {
  const { t, isRTL } = useLanguage();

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
      title: t("admin.kpis.totalProducts"),
      value: statsData.products_count,
      subtext: isRTL ? `${statsData.categories_count} أقسام رئيسية` : `${statsData.categories_count} main categories`,
      icon: "📦",
      lightBg: "bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white border-slate-200 dark:border-white/10",
      link: "/admin/products",
    },
    {
      title: t("admin.kpis.totalRevenue"),
      value: `${Number(statsData.total_revenue).toFixed(2)} ${isRTL ? "د.أ" : "JOD"}`,
      subtext: isRTL ? `من إجمالي ${statsData.orders_count} طلباً` : `Across ${statsData.orders_count} orders`,
      icon: "💰",
      lightBg: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40",
      link: "/admin/orders",
    },
    {
      title: t("admin.kpis.totalOrders"),
      value: statsData.orders_count,
      subtext: isRTL ? "طلبات الشراء في المتجر" : "Completed store purchases",
      icon: "🛍️",
      lightBg: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/40",
      link: "/admin/orders",
    },
    {
      title: t("admin.kpis.totalUsers"),
      value: statsData.users_count,
      subtext: isRTL ? "حسابات مسجلة بالنظام" : "Registered user accounts",
      icon: "👥",
      lightBg: "bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white border-slate-200 dark:border-white/10",
      link: "/admin/users",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300 transition-colors">
      
      {/* 1. الترويسة الترحيبية بأسلوب Nixtio الفاخر */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0d0f15] dark:bg-[#07090e] p-6 md:p-8 rounded-[2.5rem] text-white shadow-lg border border-slate-800 dark:border-white/10 transition-colors">
        <div>
          <span className="inline-block px-3 py-1 bg-white/10 text-slate-200 border border-white/20 rounded-full text-xs font-bold mb-3">
            {isRTL ? "مركز القيادة الفوري 🚀" : "Live Command Center 🚀"}
          </span>
          <h1 className="text-2xl md:text-3xl font-black">
            {isRTL ? "نظرة عامة على متجر ZAIN" : "ZAIN Store Overview"}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
            {isRTL ? "متابعة فورية للمبيعات، مراقبة مستويات المخزون، إدارة الطلبات الواردة، وإصدار الفواتير والوثائق الرسمية." : "Real-time sales tracking, inventory monitoring, order management, and invoices."}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          <Link
            to="/admin/products"
            className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-950 font-black text-xs rounded-full transition shadow-sm cursor-pointer flex items-center gap-2 active:scale-95"
          >
            <span>➕</span>
            <span>{isRTL ? "إضافة منتج جديد" : "Add New Product"}</span>
          </Link>
        </div>
      </div>

      {/* 2. بطاقات المؤشرات الرقمية الحقيقية (Real KPI Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => (
          <Link
            key={i}
            to={stat.link}
            className="group bg-white dark:bg-[#12151e] p-6 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-white/20 transition-all duration-300 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{stat.title}</span>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-xs border ${stat.lightBg} group-hover:scale-105 transition-transform`}>
                {stat.icon}
              </div>
            </div>

            <div>
              <p className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white mb-1 tracking-tight">
                {stat.value}
              </p>
              <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-400">
                <span>{stat.subtext}</span>
                <span className={`text-slate-950 dark:text-white font-black group-hover:translate-x-1 transition-transform ${isRTL ? "" : "rotate-180"}`}>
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
        <div className="lg:col-span-2 bg-white dark:bg-[#12151e] p-6 md:p-7 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-white/10">
            <div>
              <h3 className="text-base font-black text-slate-950 dark:text-white">{isRTL ? "إجراءات الإدارة السريعة" : "Quick Operations"}</h3>
              <p className="text-xs text-slate-400">{isRTL ? "اختصارات مباشرة للوظائف الأكثر استخداماً" : "Instant shortcuts to common actions"}</p>
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-white/10 px-3 py-1 rounded-full border border-slate-200/60 dark:border-white/10">
              {isRTL ? "6 وحدات إدارية" : "6 Admin Modules"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              to="/admin/categories"
              className="p-4 rounded-2xl bg-slate-50 dark:bg-[#181c28] hover:bg-slate-100/80 dark:hover:bg-[#202538] border border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition group text-start block"
            >
              <span className="text-2xl block mb-2">📁</span>
              <h4 className="font-black text-slate-950 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                {t("admin.categories")} ({statsData.categories_count})
              </h4>
              <p className="text-[11px] text-slate-400 mt-1">{isRTL ? "إضافة أقسام وتعديلها وحذفها" : "Create & manage categories"}</p>
            </Link>

            <Link
              to="/admin/orders"
              className="p-4 rounded-2xl bg-slate-50 dark:bg-[#181c28] hover:bg-slate-100/80 dark:hover:bg-[#202538] border border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition group text-start block"
            >
              <span className="text-2xl block mb-2">🛍️</span>
              <h4 className="font-black text-slate-950 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                {t("admin.orders")} ({statsData.orders_count})
              </h4>
              <p className="text-[11px] text-slate-400 mt-1">{isRTL ? "تحديث حالات الطلبات والفواتير" : "Update order status & shipments"}</p>
            </Link>

            <Link
              to="/admin/documents"
              className="p-4 rounded-2xl bg-slate-50 dark:bg-[#181c28] hover:bg-slate-100/80 dark:hover:bg-[#202538] border border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition group text-start block"
            >
              <span className="text-2xl block mb-2">📄</span>
              <h4 className="font-black text-slate-950 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                {t("admin.documents")} ({statsData.documents_count})
              </h4>
              <p className="text-[11px] text-slate-400 mt-1">{isRTL ? "تحميل وإدارة المستندات الرسمية" : "Download invoices & reports"}</p>
            </Link>
          </div>
        </div>

        {/* قسم أحدث عمليات الشراء الحقيقية */}
        <div className="bg-white dark:bg-[#12151e] p-6 md:p-7 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm flex flex-col justify-between transition-colors">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-white/10">
              <h3 className="text-base font-black text-slate-950 dark:text-white">{t("admin.recentOrders")} 🛍️</h3>
              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/40">
                {isRTL ? "مباشر" : "Live"}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              {statsData.recent_orders && statsData.recent_orders.length > 0 ? (
                statsData.recent_orders.slice(0, 4).map((order) => (
                  <div key={order.id} className="p-3 bg-slate-50 dark:bg-[#181c28] rounded-2xl border border-slate-200/70 dark:border-white/10 flex items-center justify-between">
                    <div>
                      <p className="font-black text-slate-950 dark:text-white">{t("profile.orderId")} #{order.id}</p>
                      <span className="text-[10px] text-slate-400 truncate block max-w-[140px]">
                        {order.customer_name} • {order.customer_email || "Customer"}
                      </span>
                    </div>
                    <span className="font-black text-slate-950 dark:text-white text-xs">
                      {Number(order.total_price).toFixed(2)} {isRTL ? "د.أ" : "JOD"}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-center py-4">{isRTL ? "جاري قراءة أحدث الطلبات..." : "Reading recent orders..."}</p>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/10 text-center">
            <Link
              to="/admin/orders"
              className="text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white inline-flex items-center gap-1 transition"
            >
              <span>{isRTL ? `استعراض جميع الطلبات الـ ${statsData.orders_count}` : `View all ${statsData.orders_count} orders`}</span>
              <span className={`${isRTL ? "" : "rotate-180"}`}>←</span>
            </Link>
          </div>
        </div>

      </div>

    </div>
  );
}

export default DashboardOverview;
