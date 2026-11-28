import { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useLanguage } from "../../context/LanguageContext";

function UsersManager({ currentUser: propUser }) {
  const auth = useAuth();
  const { toast } = useToast();
  const { t, isRTL } = useLanguage();

  const currentUser = propUser !== undefined ? propUser : auth.user;
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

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
      toast.warning(isRTL ? "لا يمكن تعديل صلاحيات المدير العام للنظام!" : "Super Admin permissions cannot be modified!");
      return;
    }

    const nextRole = targetUser.role === "admin" ? "customer" : "admin";

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
    );

    try {
      await api.patch(`/admin/users/${userId}/role`, { role: nextRole });
      toast.success(isRTL ? `تم تحديث صلاحية "${targetUser.name}" إلى ${nextRole === "admin" ? "مسؤول 👑" : "عميل 👤"}` : `Updated role for "${targetUser.name}" to ${nextRole}`);
    } catch (err) {
      console.error("فشل حفظ الصلاحية في السيرفر:", err);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: targetUser.role } : u))
      );
      toast.error(isRTL ? "حدث خطأ أثناء تحديث الصلاحية في قاعدة البيانات!" : "Failed to update role in database");
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200 transition-colors">
      
      {/* 1. الترويسة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#12151e] p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm transition-colors">
        <div>
          <h1 className="text-xl font-black text-slate-950 dark:text-white">{t("admin.users")} 👥</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {isRTL ? "التحكم في حسابات العملاء، ترقية المسؤولين، ومراقبة المستخدمين المسجلين" : "Manage customer accounts, roles, and administrative access"}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <span className={`absolute ${isRTL ? "right-4" : "left-4"} top-1/2 -translate-y-1/2 text-slate-400 text-sm`}>🔍</span>
          <input
            type="text"
            placeholder={isRTL ? "ابحث بالاسم أو البريد..." : "Search name or email..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full ${isRTL ? "pr-11 pl-4" : "pl-11 pr-4"} py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] rounded-full text-xs font-bold outline-none transition`}
          />
        </div>
      </div>

      {/* 2. جدول المستخدمين */}
      <div className="bg-white dark:bg-[#12151e] rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50/80 dark:bg-[#0e111a] text-slate-500 dark:text-slate-400 font-black uppercase border-b border-slate-200/80 dark:border-white/10">
              <tr>
                <th className="py-4 px-6">{isRTL ? "المستخدم" : "User"}</th>
                <th className="py-4 px-6">{t("profile.email")}</th>
                <th className="py-4 px-6">{t("profile.role")}</th>
                <th className="py-4 px-6">{isRTL ? "تاريخ الانضمام" : "Joined"}</th>
                <th className="py-4 px-6 text-center">{isRTL ? "التحكم بالصلاحية" : "Role Control"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/60 dark:hover:bg-white/5 transition">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 flex items-center justify-center font-black text-xs shadow-xs">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-black text-slate-950 dark:text-white">{u.name}</span>
                    </div>
                  </td>

                  <td className="py-4 px-6 text-slate-500 dark:text-slate-400">{u.email}</td>

                  <td className="py-4 px-6">
                    {u.is_super_admin ? (
                      <span className="px-3 py-1 bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 font-extrabold rounded-full inline-flex items-center gap-1.5">
                        <span>👑</span>
                        <span>{isRTL ? "مدير عام (Super Admin)" : "Super Admin"}</span>
                      </span>
                    ) : u.role === "admin" ? (
                      <span className="px-3 py-1 bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-white/10 font-bold rounded-full inline-flex items-center gap-1.5">
                        <span>🛡️</span>
                        <span>{isRTL ? "مسؤول (Admin)" : "Admin"}</span>
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/40 font-bold rounded-full inline-flex items-center gap-1.5">
                        <span>👤</span>
                        <span>{isRTL ? "عميل (Customer)" : "Customer"}</span>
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
                            ? "bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40"
                            : "bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] shadow-xs"
                        }`}
                      >
                        {u.role === "admin" ? (isRTL ? "سحب الصلاحية ⬇️" : "Revoke Admin ⬇️") : (isRTL ? "ترقية لمسؤول ⬆️" : "Make Admin ⬆️")}
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400 font-bold">{isRTL ? "صلاحية مطلقة" : "Full Access"}</span>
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
