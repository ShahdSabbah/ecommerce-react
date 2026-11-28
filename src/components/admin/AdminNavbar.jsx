import { Link } from "react-router-dom";

function AdminNavbar({ user, setIsMobileOpen }) {
  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 px-6 flex items-center justify-between">
      
      {/* الجانب الأيمن: زر الهامبرغر للموبايل + ترحيب المسؤول */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition"
          aria-label="فتح القائمة"
        >
          <span className="text-xl">☰</span>
        </button>

        {/* رابط الترحيب ينقل لصفحة البروفايل */}
        <Link to="/profile" className="group" title="عرض وتعديل الملف الشخصي والأمان">
          <h2 className="text-base sm:text-lg font-black text-slate-950 group-hover:text-slate-700 transition flex items-center gap-1.5">
            <span>مرحباً بك، {user?.name || "المسؤول"}</span>
            <span className="text-sm">👋</span>
          </h2>
          <p className="text-xs text-slate-400 group-hover:text-slate-500 transition">
            مركز القيادة وإدارة متجر ZAIN
          </p>
        </Link>
      </div>

      {/* الجانب الأيسر: حالة السيرفر + زر البروفايل + زر فتح المتجر للزبائن */}
      <div className="flex items-center gap-2.5">
        
        {/* شارة حالة المتجر */}
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-full text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>المتجر متاح للزبائن</span>
        </div>

        {/* زر الانتقال إلى البروفايل */}
        <Link
          to="/profile"
          className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-full transition border border-slate-200/80 shadow-xs"
          title="عرض وتعديل الملف الشخصي"
        >
          <span>👤</span>
          <span className="hidden md:inline">الملف الشخصي</span>
        </Link>

        {/* زر الانتقال لواجهة المتجر ككبسولة سوداء ناعمة */}
        <Link
          to="/"
          className="flex items-center gap-2 px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold rounded-full transition shadow-xs active:scale-95"
          title="الانتقال إلى واجهة متجر الزبائن"
        >
          <span>🏪</span>
          <span>زيارة المتجر</span>
        </Link>
      </div>

    </header>
  );
}

export default AdminNavbar;