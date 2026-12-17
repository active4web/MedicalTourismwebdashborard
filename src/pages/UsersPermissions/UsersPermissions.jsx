import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Edit, Power, Trash } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import SmallLoad from "../../components/SmallLoad/SmallLoad";

const PERMISSION_LABELS = {
    view_overview: "عرض الإحصائيات الرئيسية",
    manage_consultations: "إدارة الاستشارات",
    manage_messages: "إدارة رسائل التواصل",
    manage_users: "إدارة المستخدمين والصلاحيات",
    manage_settings: "إعدادات المنصة",
    manage_notifications: "إشعارات التطبيق",
    manage_categories: "إدارة الأقسام الرئيسية",
    manage_services: "إدارة الخدمات الطبية",
    manage_partners: "إدارة الشركاء والمستشفيات",
    manage_packages: "إدارة الباقات العلاجية",
    manage_faqs: "إدارة الأسئلة الشائعة",
    manage_testimonials: "إدارة آراء المرضى",
    manage_sliders: "إدارة السلايدر الرئيسي",
};

const ROLE_LABELS = {
    admin: "مدير عام (كامل الصلاحيات)",
    manager: "مدير عمليات",
    editor: "محرر محتوى",
    coordinator: "منسق طبي",
    user: "مريض / مستخدم",
    provider: "مزود خدمة / مستشفى",
    broker: "وسيط / وكالة",
};

const emptyForm = {
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "editor",
    permissions: [],
    is_active: true,
};

const UsersPermissions = () => {
    const [items, setItems] = useState([]);
    const [permGroups, setPermGroups] = useState({ admin: [], content: [] });
    const [roleDefaults, setRoleDefaults] = useState({});
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [showPopup, setShowPopup] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await apiRequest("/admin/users");
            setItems(res.data?.items || []);
            setPermGroups(res.data?.permission_groups || { admin: [], content: [] });
            setRoleDefaults(res.data?.role_defaults || {});
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const openCreate = () => {
        setEditingId(null);
        setForm({
            ...emptyForm,
            permissions: roleDefaults.editor || [],
        });
        setShowPopup(true);
    };

    const openEdit = (row) => {
        setEditingId(row.id);
        setForm({
            name: row.name || "",
            email: row.email || "",
            phone: row.phone || "",
            password: "",
            role: row.role || "editor",
            permissions: row.effective_permissions || [],
            is_active: Boolean(row.is_active),
        });
        setShowPopup(true);
    };

    const handleRoleChange = (nextRole) => {
        const defaults = roleDefaults[nextRole] || [];
        setForm((prev) => ({ ...prev, role: nextRole, permissions: defaults }));
    };

    const togglePerm = (perm) => {
        setForm((prev) => {
            const exists = prev.permissions.includes(perm);
            return {
                ...prev,
                permissions: exists
                    ? prev.permissions.filter((p) => p !== perm)
                    : [...prev.permissions, perm],
            };
        });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form };
            if (editingId && !payload.password) delete payload.password;

            if (editingId) {
                await apiRequest(`/admin/users/${editingId}`, {
                    method: "PUT",
                    body: payload,
                });
                toast.success("تم تحديث المستخدم والصلاحيات.");
            } else {
                await apiRequest("/admin/users", { method: "POST", body: payload });
                toast.success("تم إنشاء المستخدم بنجاح.");
            }
            setShowPopup(false);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = async (id) => {
        setBusyId(id);
        try {
            await apiRequest(`/admin/users/${id}/toggle`, { method: "PATCH" });
            toast.success("تم تحديث حالة الحساب.");
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("هل تريد حذف هذا المستخدم نهائياً؟")) return;
        setBusyId(id);
        try {
            await apiRequest(`/admin/users/${id}`, { method: "DELETE" });
            toast.success("تم حذف المستخدم.");
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const isAdminRole = ["admin", "manager", "editor", "coordinator"].includes(form.role);

    const columns = [
        { name: "الاسم", selector: (r) => r.name, minWidth: "130px", wrap: true },
        {
            name: "البريد الإلكتروني",
            cell: (r) => (
                <span dir="ltr" style={{ whiteSpace: "nowrap", fontSize: "14px" }}>
                    {r.email}
                </span>
            ),
            minWidth: "205px",
        },
        { name: "الدور", selector: (r) => ROLE_LABELS[r.role] || r.role, minWidth: "135px", wrap: true },
        {
            name: "الصلاحيات",
            selector: (r) => r.effective_permissions?.length || 0,
            width: "105px",
            center: true,
        },
        {
            name: "الحالة",
            cell: (r) => (
                <span className={`mt-badge ${r.is_active ? "active" : "inactive"}`}>
                    {r.is_active ? "نشط" : "معطّل"}
                </span>
            ),
            width: "85px",
        },
        {
            name: "التحكم",
            cell: (r) => (
                <div className="control">
                    {busyId === r.id ? (
                        <SmallLoad />
                    ) : (
                        <div className="list-more">
                            <button
                                className="show"
                                title="تفعيل / تعطيل"
                                onClick={() => handleToggle(r.id)}
                            >
                                <Power />
                            </button>
                            <button className="edit" title="تعديل" onClick={() => openEdit(r)}>
                                <Edit />
                            </button>
                            <button className="del" title="حذف" onClick={() => handleDelete(r.id)}>
                                <Trash />
                            </button>
                        </div>
                    )}
                </div>
            ),
            width: "130px",
        },
    ];

    return (
        <div className="users-permissions-page">
            <div className="head-page">
                <h2>المستخدمين والصلاحيات ({items.length})</h2>
                <button onClick={openCreate}>إضافة مستخدم</button>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent="لا يوجد مستخدمون"
                    columns={columns}
                    data={items}
                    pagination
                    customStyles={customStyles}
                />
            </div>

            {showPopup && (
                <PopupModel closePopup={setShowPopup}>
                    <form className="mt-modal-form" onSubmit={handleSave}>
                        <h2>{editingId ? "تعديل المستخدم والصلاحيات" : "إضافة مستخدم جديد"}</h2>
                        <div className="grid-2">
                            <label>
                                الاسم
                                <input
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                البريد الإلكتروني
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                الهاتف
                                <input
                                    type="tel"
                                    dir="ltr"
                                    style={{ textAlign: "right" }}
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                />
                            </label>
                            <label>
                                كلمة المرور {editingId ? "(اتركها فارغة للإبقاء)" : ""}
                                <input
                                    type="password"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    required={!editingId}
                                />
                            </label>
                        </div>

                        <label>
                            الدور الوظيفي
                            <select
                                value={form.role}
                                onChange={(e) => handleRoleChange(e.target.value)}
                            >
                                {Object.entries(ROLE_LABELS).map(([k, v]) => (
                                    <option key={k} value={k}>
                                        {v}
                                    </option>
                                ))}
                            </select>
                        </label>

                        {isAdminRole && (
                            <>
                                <div className="perm-group">
                                    <h4>صلاحيات الإدارة</h4>
                                    <div className="perm-grid">
                                        {permGroups.admin.map((p) => (
                                            <label className="checkbox-row" key={p}>
                                                <input
                                                    type="checkbox"
                                                    disabled={form.role === "admin"}
                                                    checked={
                                                        form.role === "admin" ||
                                                        form.permissions.includes(p)
                                                    }
                                                    onChange={() => togglePerm(p)}
                                                />
                                                {PERMISSION_LABELS[p] || p}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="perm-group">
                                    <h4>صلاحيات إدارة المحتوى</h4>
                                    <div className="perm-grid">
                                        {permGroups.content.map((p) => (
                                            <label className="checkbox-row" key={p}>
                                                <input
                                                    type="checkbox"
                                                    disabled={form.role === "admin"}
                                                    checked={
                                                        form.role === "admin" ||
                                                        form.permissions.includes(p)
                                                    }
                                                    onChange={() => togglePerm(p)}
                                                />
                                                {PERMISSION_LABELS[p] || p}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}

                        <button type="submit" disabled={saving}>
                            {saving ? "جاري الحفظ..." : "حفظ"}
                        </button>
                    </form>
                </PopupModel>
            )}
        </div>
    );
};

export default UsersPermissions;
