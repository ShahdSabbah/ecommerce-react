import { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useLanguage } from "../../context/LanguageContext";

// أدوار النظام الافتراضية
const ROLE_CONFIG = {
  "super-admin": {
    labelAr: "مدير عام (Super Admin)",
    labelEn: "Super Admin",
    icon: "👑",
    colorClass: "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 border border-slate-800 dark:border-white/20",
    defaultPerms: ["manage-products", "delete-products", "view-orders", "manage-users", "manage-categories"],
  },
  admin: {
    labelAr: "مسؤول (Admin)",
    labelEn: "Admin",
    icon: "🛡️",
    colorClass: "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/40",
    defaultPerms: ["manage-products", "view-orders"],
  },
  "category-manager": {
    labelAr: "مدير التصنيفات (Category Manager)",
    labelEn: "Category Manager",
    icon: "🏷️",
    colorClass: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/40",
    defaultPerms: ["manage-products", "manage-categories"],
  },
  customer: {
    labelAr: "عميل (Customer)",
    labelEn: "Customer",
    icon: "👤",
    colorClass: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/40",
    defaultPerms: [],
  },
};

// صلاحيات النظام
const PERMISSION_CONFIG = {
  "manage-products": { ar: "إدارة المنتجات", en: "Manage Products", icon: "📦" },
  "delete-products": { ar: "حذف المنتجات", en: "Delete Products", icon: "🗑️" },
  "view-orders": { ar: "مشاهدة الطلبات", en: "View Orders", icon: "📋" },
  "manage-users": { ar: "إدارة المستخدمين", en: "Manage Users", icon: "👥" },
  "manage-categories": { ar: "إدارة التصنيفات", en: "Manage Categories", icon: "🏷️" },
};

function UsersManager({ currentUser: propUser }) {
  const auth = useAuth();
  const { toast } = useToast();
  const { t, isRTL } = useLanguage();

  const currentUser = propUser !== undefined ? propUser : auth.user;
  
  // هل المستخدم الحالي هو سوبر أدمن؟
  const isSuperAdmin = Boolean(
    auth.isSuperAdmin ||
    currentUser?.is_super_admin ||
    currentUser?.role === "super-admin" ||
    currentUser?.roles?.some((r) => (typeof r === "string" ? r : r.name) === "super-admin")
  );

  const [users, setUsers] = useState([]);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [availablePermissions, setAvailablePermissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // حالات النوافذ المنبثقة
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // نموذج البيانات (إضافة / تعديل)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
    permissions: [],
  });

  // جلب المستخدمين والصلاحيات من السيرفر
  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const res = await api.get("/admin/users");
      if (res.data?.data) {
        setUsers(res.data.data);
      }
      if (res.data?.available_roles) {
        setAvailableRoles(res.data.available_roles);
      }
      if (res.data?.available_permissions) {
        setAvailablePermissions(res.data.available_permissions);
      }
    } catch (err) {
      console.error("فشل جلب المستخدمين:", err);
      toast.error(isRTL ? "فشل جلب بيانات المستخدمين من السيرفر" : "Failed to load users from server");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // استخراج الدور الفعلي للمستخدم
  const getUserRoleKey = (u) => {
    if (u.is_super_admin) return "super-admin";
    const spatieRole = u.roles?.[0]?.name || (typeof u.roles?.[0] === "string" ? u.roles[0] : null);
    if (spatieRole && ROLE_CONFIG[spatieRole]) return spatieRole;
    if (u.role && ROLE_CONFIG[u.role]) return u.role;
    return "customer";
  };

  // استخراج الصلاحيات الفعلية للمستخدم
  const getUserPermissions = (u) => {
    const roleKey = getUserRoleKey(u);
    if (roleKey === "super-admin") {
      return Object.keys(PERMISSION_CONFIG);
    }
    const permsSet = new Set();
    // صلاحيات الدور الموروثة
    if (ROLE_CONFIG[roleKey]?.defaultPerms) {
      ROLE_CONFIG[roleKey].defaultPerms.forEach((p) => permsSet.add(p));
    }
    // الصلاحيات المباشرة
    if (u.permissions && Array.isArray(u.permissions)) {
      u.permissions.forEach((p) => {
        const name = typeof p === "string" ? p : p.name;
        if (name) permsSet.add(name);
      });
    }
    return Array.from(permsSet);
  };

  // فتح نافذة الإضافة
  const handleOpenAddModal = () => {
    if (!isSuperAdmin) {
      toast.warning(isRTL ? "عذراً، إضافة مستخدمين مخصصة لمدير عام النظام (Super Admin) فقط" : "Only Super Admins can add new users");
      return;
    }
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "customer",
      permissions: [],
    });
    setIsAddModalOpen(true);
  };

  // فتح نافذة التعديل والصلاحيات
  const handleOpenEditModal = (u) => {
    if (!isSuperAdmin) {
      toast.warning(isRTL ? "عذراً، التحكم بالصلاحيات متاح فقط لمدير عام النظام (Super Admin)" : "Only Super Admins can modify user permissions");
      return;
    }
    setSelectedUser(u);
    const roleKey = getUserRoleKey(u);
    const directPerms = (u.permissions || []).map((p) => (typeof p === "string" ? p : p.name));
    setFormData({
      name: u.name,
      email: u.email,
      password: "", // فارغة لعدم التغيير إلا عند رغبة المستخدم
      role: roleKey,
      permissions: directPerms.length > 0 ? directPerms : (ROLE_CONFIG[roleKey]?.defaultPerms || []),
    });
    setIsEditModalOpen(true);
  };

  // تغيير الدور وضبط الصلاحيات الافتراضية له
  const handleRoleChange = (newRole) => {
    const defaultPerms = ROLE_CONFIG[newRole]?.defaultPerms || [];
    setFormData((prev) => ({
      ...prev,
      role: newRole,
      permissions: defaultPerms,
    }));
  };

  // تبديل اختيار صلاحية معينة
  const handleTogglePermission = (permKey) => {
    setFormData((prev) => {
      const exists = prev.permissions.includes(permKey);
      const updated = exists
        ? prev.permissions.filter((p) => p !== permKey)
        : [...prev.permissions, permKey];
      return { ...prev, permissions: updated };
    });
  };

  // إرسال إنشاء مستخدم جديد
  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin) return;

    if (!formData.name || !formData.email || !formData.password) {
      toast.warning(isRTL ? "يرجى تعبئة جميع الحقول المطلوبة!" : "Please fill all required fields!");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api.post("/admin/users", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        permissions: formData.permissions,
      });

      if (res.data?.status) {
        toast.success(isRTL ? `تمت إضافة المستخدم "${formData.name}" بنجاح!` : `User "${formData.name}" created successfully!`);
        setIsAddModalOpen(false);
        fetchUsers();
      }
    } catch (err) {
      console.error("فشل إنشاء المستخدم:", err);
      const msg = err.response?.data?.message || (isRTL ? "حدث خطأ أثناء إضافة المستخدم!" : "Failed to create user");
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // حفظ التعديلات على المستخدم والصلاحيات
  const handleSaveEditUser = async (e) => {
    e.preventDefault();
    if (!selectedUser || !isSuperAdmin) return;

    try {
      setIsSubmitting(true);
      const payload = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        permissions: formData.permissions,
      };
      if (formData.password && formData.password.trim() !== "") {
        payload.password = formData.password;
      }

      const res = await api.put(`/admin/users/${selectedUser.id}`, payload);

      if (res.data?.status) {
        toast.success(isRTL ? `تم تحديث صلاحيات وبيانات "${formData.name}" بنجاح!` : `Updated permissions for "${formData.name}"!`);
        setIsEditModalOpen(false);
        setSelectedUser(null);
        fetchUsers();
      }
    } catch (err) {
      console.error("فشل تحديث المستخدم:", err);
      const msg = err.response?.data?.message || (isRTL ? "حدث خطأ أثناء تحديث الصلاحيات!" : "Failed to update permissions");
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // حذف مستخدم
  const handleDeleteUser = async (userId) => {
    if (!isSuperAdmin) return;
    try {
      setIsSubmitting(true);
      const res = await api.delete(`/admin/users/${userId}`);
      if (res.data?.status) {
        toast.success(isRTL ? "تم حذف المستخدم بنجاح" : "User deleted successfully");
        setDeleteConfirmId(null);
        if (isEditModalOpen) setIsEditModalOpen(false);
        fetchUsers();
      }
    } catch (err) {
      console.error("فشل حذف المستخدم:", err);
      const msg = err.response?.data?.message || (isRTL ? "فشل حذف المستخدم!" : "Failed to delete user");
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // تصفية المستخدمين
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (roleFilter === "all") return true;

    const userRole = getUserRoleKey(u);
    return userRole === roleFilter;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200 transition-colors">
      {/* 1. ترويسة الصفحة مع شريط البحث وزر إضافة مستخدم */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#12151e] p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm transition-colors">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-black text-slate-950 dark:text-white">{t("admin.users")} 👥</h1>
            {isSuperAdmin && (
              <span className="px-3 py-0.5 rounded-full text-[11px] font-black bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-700/50 flex items-center gap-1 shadow-xs">
                <span>👑</span>
                <span>{isRTL ? "صلاحيات Super Admin كاملة" : "Super Admin Full Access"}</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {isRTL
              ? "إدارة حسابات الفريق والعملاء، تعيين الأدوار والصلاحيات المخصصة، وإضافة مستخدمين جدد"
              : "Manage user accounts, assign custom roles and permissions, and add team members"}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* حقل البحث */}
          <div className="relative w-full sm:w-64">
            <span className={`absolute ${isRTL ? "right-4" : "left-4"} top-1/2 -translate-y-1/2 text-slate-400 text-sm`}>
              🔍
            </span>
            <input
              type="text"
              placeholder={isRTL ? "ابحث بالاسم أو البريد..." : "Search name or email..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full ${isRTL ? "pr-11 pl-4" : "pl-11 pr-4"} py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:border-slate-950 dark:focus:border-white/30 focus:bg-white dark:focus:bg-[#1e2333] rounded-full text-xs font-bold outline-none transition`}
            />
          </div>

          {/* زر إضافة مستخدم (متاح للسوبر أدمن) */}
          {isSuperAdmin ? (
            <button
              onClick={handleOpenAddModal}
              className="px-5 py-2.5 bg-slate-950 hover:bg-slate-800 active:scale-95 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] text-xs font-black rounded-full transition shadow-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <span>➕</span>
              <span>{isRTL ? "إضافة مستخدم جديد" : "Add New User"}</span>
            </button>
          ) : (
            <div
              title={isRTL ? "إضافة المستخدمين محصورة بمدير عام النظام" : "Only Super Admins can add users"}
              className="px-4 py-2.5 bg-slate-100 dark:bg-white/5 text-slate-400 text-xs font-bold rounded-full border border-slate-200/60 dark:border-white/5 flex items-center justify-center gap-1.5 cursor-not-allowed shrink-0"
            >
              <span>🔒</span>
              <span>{isRTL ? "إضافة مستخدم (Super Admin)" : "Add User (Super Admin)"}</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. شريط فلترة الأدوار السريعة ككبسولات */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold scrollbar-none">
        <button
          onClick={() => setRoleFilter("all")}
          className={`px-4 py-2 rounded-full transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            roleFilter === "all"
              ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 shadow-sm"
              : "bg-white dark:bg-[#12151e] text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5"
          }`}
        >
          <span>👥</span>
          <span>{isRTL ? "جميع المستخدمين" : "All Users"} ({users.length})</span>
        </button>

        {Object.entries(ROLE_CONFIG).map(([roleKey, conf]) => {
          const count = users.filter((u) => getUserRoleKey(u) === roleKey).length;
          const isSelected = roleFilter === roleKey;
          return (
            <button
              key={roleKey}
              onClick={() => setRoleFilter(roleKey)}
              className={`px-4 py-2 rounded-full transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                isSelected
                  ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 shadow-sm"
                  : "bg-white dark:bg-[#12151e] text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5"
              }`}
            >
              <span>{conf.icon}</span>
              <span>{isRTL ? conf.labelAr : conf.labelEn}</span>
              <span className="text-[10px] opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      {/* 3. جدول المستخدمين */}
      <div className="bg-white dark:bg-[#12151e] rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50/80 dark:bg-[#0e111a] text-slate-500 dark:text-slate-400 font-black uppercase border-b border-slate-200/80 dark:border-white/10">
              <tr>
                <th className="py-4 px-6">{isRTL ? "المستخدم" : "User"}</th>
                <th className="py-4 px-6">{t("profile.email")}</th>
                <th className="py-4 px-6">{t("profile.role")}</th>
                <th className="py-4 px-6">{isRTL ? "الصلاحيات النشطة" : "Active Permissions"}</th>
                <th className="py-4 px-6">{isRTL ? "تاريخ الانضمام" : "Joined"}</th>
                <th className="py-4 px-6 text-center">{isRTL ? "إدارة الصلاحيات" : "Role & Permissions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <div className="inline-block animate-spin text-2xl mb-2">⏳</div>
                    <p>{isRTL ? "جاري تحميل المستخدمين..." : "Loading users..."}</p>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <p className="text-2xl mb-1">🔍</p>
                    <p className="font-bold">{isRTL ? "لم يتم العثور على أي مستخدمين!" : "No users found"}</p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const roleKey = getUserRoleKey(u);
                  const roleConf = ROLE_CONFIG[roleKey] || ROLE_CONFIG.customer;
                  const perms = getUserPermissions(u);

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/60 dark:hover:bg-white/5 transition">
                      {/* المستخدم */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 flex items-center justify-center font-black text-xs shadow-xs shrink-0">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-black text-slate-950 dark:text-white">{u.name}</span>
                              {u.id === currentUser?.id && (
                                <span className="text-[10px] px-2 py-0.2 bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-400 rounded-full font-bold">
                                  {isRTL ? "أنت" : "You"}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400">ID #{u.id}</span>
                          </div>
                        </div>
                      </td>

                      {/* البريد */}
                      <td className="py-4 px-6 text-slate-500 dark:text-slate-400 font-medium">{u.email}</td>

                      {/* الدور */}
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 font-bold rounded-full inline-flex items-center gap-1.5 text-xs shadow-xs ${roleConf.colorClass}`}>
                          <span>{roleConf.icon}</span>
                          <span>{isRTL ? roleConf.labelAr : roleConf.labelEn}</span>
                        </span>
                      </td>

                      {/* الصلاحيات النشطة */}
                      <td className="py-4 px-6">
                        {roleKey === "super-admin" ? (
                          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                            <span>✨</span>
                            <span>{isRTL ? "جميع الصلاحيات (مطلقة)" : "All Permissions (Full)"}</span>
                          </span>
                        ) : perms.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 max-w-xs">
                            {perms.map((pKey) => {
                              const pConf = PERMISSION_CONFIG[pKey];
                              return (
                                <span
                                  key={pKey}
                                  className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-white/10 flex items-center gap-1"
                                >
                                  <span>{pConf?.icon || "•"}</span>
                                  <span>{pConf ? (isRTL ? pConf.ar : pConf.en) : pKey}</span>
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            {isRTL ? "لا توجد صلاحيات إدارية" : "No admin permissions"}
                          </span>
                        )}
                      </td>

                      {/* تاريخ الانضمام */}
                      <td className="py-4 px-6 text-slate-400">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString(isRTL ? "ar-EG" : "en-US") : "—"}
                      </td>

                      {/* إجراءات التحكم بالصلاحية */}
                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {isSuperAdmin ? (
                            <button
                              onClick={() => handleOpenEditModal(u)}
                              className="px-4 py-1.5 rounded-full text-xs font-bold bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] transition shadow-xs flex items-center gap-1 cursor-pointer"
                              title={isRTL ? "تعديل الصلاحيات والدور" : "Edit Role & Permissions"}
                            >
                              <span>⚙️</span>
                              <span>{isRTL ? "الصلاحيات" : "Permissions"}</span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 font-medium">
                              {isRTL ? "للمشاهدة فقط" : "View Only"}
                            </span>
                          )}

                          {isSuperAdmin && u.id !== 1 && u.id !== currentUser?.id && (
                            <button
                              onClick={() => setDeleteConfirmId(u.id)}
                              className="w-7 h-7 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800/40 flex items-center justify-center text-xs transition cursor-pointer"
                              title={isRTL ? "حذف المستخدم" : "Delete user"}
                            >
                              🗑️
                            </button>
                          )}
                        </div>

                        {/* تأكيد الحذف السريع */}
                        {deleteConfirmId === u.id && (
                          <div className="mt-2 p-2 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-xl text-[11px] text-rose-800 dark:text-rose-200 flex items-center justify-between gap-2 animate-in fade-in">
                            <span>{isRTL ? "تأكيد حذف الحساب؟" : "Confirm delete?"}</span>
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="px-2 py-0.5 bg-rose-600 text-white rounded-md font-bold hover:bg-rose-700 cursor-pointer"
                              >
                                {isRTL ? "نعم" : "Yes"}
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-2 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-md font-bold hover:bg-slate-300 cursor-pointer"
                              >
                                {isRTL ? "إلغاء" : "No"}
                              </button>
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. نافذة منبثقة: إضافة مستخدم جديد (Super Admin Modal) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#12151e] rounded-[2.5rem] p-7 sm:p-9 max-w-lg w-full shadow-2xl border border-slate-200/90 dark:border-white/10 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto custom-scrollbar">
            {/* الترويسة */}
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xl">➕</span>
                <h3 className="font-black text-slate-950 dark:text-white text-base sm:text-lg">
                  {isRTL ? "إضافة مستخدم جديد إلى ZAIN" : "Add New User to ZAIN"}
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              {/* الاسم الكامل */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isRTL ? "اسم المستخدم *" : "Full Name *"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isRTL ? "مثال: مريم خالد" : "e.g. Maryam Khaled"}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl text-xs font-bold outline-none focus:border-slate-950 dark:focus:border-white/30"
                />
              </div>

              {/* البريد الإلكتروني */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isRTL ? "البريد الإلكتروني *" : "Email Address *"}
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl text-xs font-bold outline-none focus:border-slate-950 dark:focus:border-white/30"
                />
              </div>

              {/* كلمة المرور */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isRTL ? "كلمة المرور (6 خانات على الأقل) *" : "Password (min 6 characters) *"}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl text-xs font-bold outline-none focus:border-slate-950 dark:focus:border-white/30"
                />
              </div>

              {/* اختيار الدور */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  {isRTL ? "الدور الأساسي للمستخدم *" : "Primary User Role *"}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.entries(ROLE_CONFIG).map(([roleKey, conf]) => {
                    const isSelected = formData.role === roleKey;
                    return (
                      <button
                        type="button"
                        key={roleKey}
                        onClick={() => handleRoleChange(roleKey)}
                        className={`p-3 rounded-2xl border text-start transition cursor-pointer flex items-center gap-2.5 ${
                          isSelected
                            ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 border-slate-950 dark:border-white/20 shadow-sm"
                            : "bg-slate-50 dark:bg-[#181c28] text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-[#202535]"
                        }`}
                      >
                        <span className="text-lg">{conf.icon}</span>
                        <div>
                          <p className="font-black text-xs">{isRTL ? conf.labelAr : conf.labelEn}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* الصلاحيات المخصصة */}
              {formData.role !== "super-admin" && (
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {isRTL ? "تخصيص الصلاحيات الفردية (اختياري):" : "Custom Permissions (Optional):"}
                    </label>
                    <span className="text-[10px] text-slate-400">
                      {formData.permissions.length} {isRTL ? "محددة" : "selected"}
                    </span>
                  </div>

                  <div className="space-y-2 bg-slate-50 dark:bg-[#181c28] p-3.5 rounded-2xl border border-slate-200/80 dark:border-white/10">
                    {Object.entries(PERMISSION_CONFIG).map(([pKey, pConf]) => {
                      const isChecked = formData.permissions.includes(pKey);
                      return (
                        <label
                          key={pKey}
                          className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-200/60 dark:hover:bg-white/5 cursor-pointer transition text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span>{pConf.icon}</span>
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {isRTL ? pConf.ar : pConf.en}
                            </span>
                          </div>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleTogglePermission(pKey)}
                            className="w-4 h-4 rounded text-slate-950 dark:accent-[#e2e8f0] cursor-pointer"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* أزرار الحفظ والإلغاء */}
              <div className="pt-4 flex gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-black text-xs rounded-full transition shadow-sm cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <span>⏳ {isRTL ? "جاري الإضافة..." : "Adding..."}</span>
                  ) : (
                    <span>✓ {isRTL ? "إضافة المستخدم وتثبيت الصلاحيات" : "Add User & Assign Roles"}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-full transition cursor-pointer"
                >
                  {isRTL ? "إلغاء" : "Cancel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. نافذة منبثقة: إدارة صلاحيات المستخدم المحدد (Edit Permissions Modal) */}
      {isEditModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#12151e] rounded-[2.5rem] p-7 sm:p-9 max-w-lg w-full shadow-2xl border border-slate-200/90 dark:border-white/10 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto custom-scrollbar">
            {/* الترويسة */}
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">⚙️</span>
                <div>
                  <h3 className="font-black text-slate-950 dark:text-white text-base sm:text-lg">
                    {isRTL ? "التحكم بالصلاحيات والأدوار" : "Manage Role & Permissions"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {selectedUser.name} ({selectedUser.email})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditUser} className="space-y-4">
              {/* الاسم الكامل */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isRTL ? "الاسم الكامل" : "Full Name"}
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl text-xs font-bold outline-none focus:border-slate-950 dark:focus:border-white/30"
                />
              </div>

              {/* البريد الإلكتروني */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isRTL ? "البريد الإلكتروني" : "Email Address"}
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl text-xs font-bold outline-none focus:border-slate-950 dark:focus:border-white/30"
                />
              </div>

              {/* كلمة مرور جديدة (اختيارية) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isRTL ? "تعيين كلمة مرور جديدة (اتركها فارغة إذا لم ترغب بتغييرها)" : "New Password (leave blank to keep current)"}
                </label>
                <input
                  type="password"
                  minLength={6}
                  placeholder={isRTL ? "اتركه فارغاً للحفاظ على القديمة" : "Leave blank to keep unchanged"}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl text-xs font-bold outline-none focus:border-slate-950 dark:focus:border-white/30"
                />
              </div>

              {/* اختيار الدور */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  {isRTL ? "الدور الرئيسي" : "Primary Role"}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.entries(ROLE_CONFIG).map(([roleKey, conf]) => {
                    const isSelected = formData.role === roleKey;
                    const isPrimarySuperAdmin = selectedUser.id === 1 && roleKey !== "super-admin";

                    return (
                      <button
                        type="button"
                        key={roleKey}
                        disabled={isPrimarySuperAdmin}
                        onClick={() => handleRoleChange(roleKey)}
                        className={`p-3 rounded-2xl border text-start transition flex items-center gap-2.5 ${
                          isPrimarySuperAdmin
                            ? "opacity-40 cursor-not-allowed bg-slate-100 dark:bg-white/5 border-transparent"
                            : "cursor-pointer"
                        } ${
                          isSelected
                            ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 border-slate-950 dark:border-white/20 shadow-sm"
                            : "bg-slate-50 dark:bg-[#181c28] text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-[#202535]"
                        }`}
                      >
                        <span className="text-lg">{conf.icon}</span>
                        <div>
                          <p className="font-black text-xs">{isRTL ? conf.labelAr : conf.labelEn}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* الصلاحيات المخصصة */}
              {formData.role !== "super-admin" && (
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {isRTL ? "تخصيص الصلاحيات الفردية للمستخدم:" : "Individual Permissions:"}
                    </label>
                    <span className="text-[10px] text-slate-400">
                      {formData.permissions.length} {isRTL ? "صلاحيات نشطة" : "active permissions"}
                    </span>
                  </div>

                  <div className="space-y-2 bg-slate-50 dark:bg-[#181c28] p-3.5 rounded-2xl border border-slate-200/80 dark:border-white/10">
                    {Object.entries(PERMISSION_CONFIG).map(([pKey, pConf]) => {
                      const isChecked = formData.permissions.includes(pKey);
                      return (
                        <label
                          key={pKey}
                          className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-200/60 dark:hover:bg-white/5 cursor-pointer transition text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span>{pConf.icon}</span>
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {isRTL ? pConf.ar : pConf.en}
                            </span>
                          </div>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleTogglePermission(pKey)}
                            className="w-4 h-4 rounded text-slate-950 dark:accent-[#e2e8f0] cursor-pointer"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* أزرار الحفظ والإلغاء */}
              <div className="pt-4 flex gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-black text-xs rounded-full transition shadow-sm cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <span>⏳ {isRTL ? "جاري الحفظ..." : "Saving..."}</span>
                  ) : (
                    <span>✓ {isRTL ? "حفظ التعديلات والصلاحيات" : "Save Changes"}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-full transition cursor-pointer"
                >
                  {isRTL ? "إلغاء" : "Cancel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UsersManager;
