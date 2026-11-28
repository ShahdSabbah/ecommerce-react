import { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

function UsersManager({ currentUser: propUser }) {
  const auth = useAuth();
  const { toast } = useToast();
  const currentUser = propUser !== undefined ? propUser : auth.user;
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // جلب المستخدمين الحقيقيين من قاعدة بيانات لارافيل عبر Axios الموحد
  useEffect(() => {
    async function loadUsers() {
      try {
        setIsLoading(true);
        const res = await api.get("/admin/users");
        if (res.data?.data) {
          setUsers(res.data.data);
        }
      } catch (err) {
        console.error("فشل جلب المستخدمين:", err);
      } finally {
        setIsLoading(false);
      }
    }

    loadUsers();
  }, []);

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  async function toggleAdminRole(userId) {
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return;

    if (targetUser.is_super_admin) {
      toast.warning("لا يمكن تعديل صلاحيات المدير العام للنظام!");
      return;
    }

    const nextRole = targetUser.role === "admin" ? "customer" : "admin";

    // تحديث متفائل فوري في الواجهة (Optimistic UI)
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
    );

    try {
      // 🚀 حفظ التغيير الحقيقي في جدول users بقاعدة بيانات MySQL!
      await api.patch(`/admin/users/${userId}/role`, { role: nextRole });
      toast.success(`تم تحديث صلاحية "${targetUser.name}" إلى ${nextRole === "admin" ? "مدير 👑" : "عميل 👤"}`);
    } catch (err) {
      console.error("فشل حفظ الصلاحية في السيرفر:", err);
      // التراجع في حال الفشل
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: targetUser.role } : u))
      );
      toast.error("حدث خطأ أثناء تحديث الصلاحية في قاعدة البيانات!");
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. الترويسة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl font-black text-slate-950">إدارة المستخدمين والصلاحيات 👥</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            التحكم في حسابات العملاء، ترقية المسؤولين، ومراقبة المستخدمين المسجلين
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
          <input
            type="text"
            placeholder="ابحث بالاسم أو البريد..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pr-11 pl-4 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-slate-950 focus:bg-white rounded-full text-xs font-bold outline-none transition"
          />
        </div>
      </div>

      {/* 2. جدول المستخدمين */}
      <div className="bg-white rounded-[2rem] border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50/80 text-slate-500 font-black uppercase border-b border-slate-200/80">
              <tr>
                <th className="py-4 px-6">المستخدم</th>
                <th className="py-4 px-6">البريد الإلكتروني</th>
                <th className="py-4 px-6">الدور / الصلاحية</th>
                <th className="py-4 px-6">تاريخ الانضمام</th>
                <th className="py-4 px-6 text-center">التحكم بالصلاحية</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/60 transition">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-950 text-white flex items-center justify-center font-black text-xs shadow-xs">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-black text-slate-950">{u.name}</span>
                    </div>
                  </td>

                  <td className="py-4 px-6 text-slate-500">{u.email}</td>

                  <td className="py-4 px-6">
                    {u.is_super_admin ? (
                      <span className="px-3 py-1 bg-slate-950 text-white font-extrabold rounded-full inline-flex items-center gap-1.5">
                        <span>👑</span>
                        <span>مدير عام (Super Admin)</span>
                      </span>
                    ) : u.role === "admin" ? (
                      <span className="px-3 py-1 bg-slate-100 text-slate-800 border border-slate-200/80 font-bold rounded-full inline-flex items-center gap-1.5">
                        <span>🛡️</span>
                        <span>مسؤول (Admin)</span>
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-bold rounded-full inline-flex items-center gap-1.5">
                        <span>👤</span>
                        <span>عميل (Customer)</span>
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-6 text-slate-400">{u.created_at}</td>

                  <td className="py-4 px-6 text-center">
                    {!u.is_super_admin ? (
                      <button
                        onClick={() => toggleAdminRole(u.id)}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                          u.role === "admin"
                            ? "bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200"
                            : "bg-slate-950 hover:bg-slate-800 text-white shadow-xs"
                        }`}
                      >
                        {u.role === "admin" ? "سحب الصلاحية ⬇️" : "ترقية لمسؤول ⬆️"}
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400 font-bold">صلاحية مطلقة</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default UsersManager;