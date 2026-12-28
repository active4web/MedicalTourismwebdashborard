import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Edit, Power, ShieldCheck, Trash } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import SmallLoad from "../../components/SmallLoad/SmallLoad";
import { useDashboardLang } from "../../context/DashboardLangContext";
import { getRegionScopeLabels, getUserRoleLabels } from "../../constants/platformTaxonomy";

const emptyForm = {
    name: "",
    email: "",
    phone: "",
    country: "",
    region_scope: "inside_egypt",
    password: "",
    role: "editor",
    permission_group_id: "",
    is_active: true,
};

const UsersPermissions = () => {
    const { lang, t } = useDashboardLang();
    const [items, setItems] = useState([]);
    const [availableGroups, setAvailableGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [showPopup, setShowPopup] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    const roleLabels = getUserRoleLabels(t);
    const regionScopeLabels = getRegionScopeLabels(t);

    const getGroupName = (g) => {
        if (!g) return "—";
        if (lang === "en") return g.name_en || g.name_ar;
        if (lang === "fr") return g.name_fr || g.name_en || g.name_ar;
        return g.name_ar;
    };

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await apiRequest("/admin/users");
            setItems(res.data?.items || []);
            setAvailableGroups(res.data?.available_permission_groups || []);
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
        setForm(emptyForm);
        setShowPopup(true);
    };

    const openEdit = (row) => {
        setEditingId(row.id);
        setForm({
            name: row.name || "",
            email: row.email || "",
            phone: row.phone || "",
            country: row.country || "",
            region_scope: row.region_scope || "inside_egypt",
            password: "",
            role: row.role || "editor",
            permission_group_id: row.permission_group_id ? String(row.permission_group_id) : "",
            is_active: Boolean(row.is_active),
        });
        setShowPopup(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                permission_group_id: form.permission_group_id ? Number(form.permission_group_id) : null,
            };
            if (editingId && !payload.password) delete payload.password;

            if (editingId) {
                await apiRequest(`/admin/users/${editingId}`, {
                    method: "PUT",
                    body: payload,
                });
                toast.success(
                    t("تم تحديث بيانات المستخدم ومجموعة الصلاحيات.", "User & permission group updated.", "Utilisateur mis à jour.")
                );
            } else {
                await apiRequest("/admin/users", { method: "POST", body: payload });
                toast.success(
                    t("تم إنشاء المستخدم وربطه بالمجموعة بنجاح.", "User created and linked to group.", "Utilisateur créé avec succès.")
                );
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
            toast.success(
                t("تم تحديث حالة الحساب.", "Account status updated.", "Statut du compte mis à jour.")
            );
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTargetId) return;
        const id = deleteTargetId;
        setBusyId(id);
        try {
            await apiRequest(`/admin/users/${id}`, { method: "DELETE" });
            toast.success(
                t("تم حذف المستخدم.", "User deleted successfully.", "Utilisateur supprimé.")
            );
            setDeleteTargetId(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const isAdminRole = ["admin", "manager", "coordinator", "case_manager", "accountant", "support", "provider_reviewer", "editor"].includes(form.role);

    const columns = [
        { name: t("الاسم", "Name", "Nom"), selector: (r) => r.name, minWidth: "130px", wrap: true },
        {
            name: t("البريد الإلكتروني", "Email", "E-mail"),
            cell: (r) => (
                <span dir="ltr" style={{ whiteSpace: "nowrap", fontSize: "14px" }}>
                    {r.email}
                </span>
            ),
            minWidth: "200px",
        },
        { name: t("الدور", "Role", "Rôle"), selector: (r) => roleLabels[r.role] || r.role, minWidth: "140px", wrap: true },
        {
            name: t("مجموعة الصلاحيات", "Permission Group", "Groupe de permissions"),
            cell: (r) =>
                r.permission_group ? (
                    <span style={{ padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, background: "#eff6ff", color: "#1d4ed8" }}>
                        {getGroupName(r.permission_group)}
                    </span>
                ) : (
                    <span style={{ color: "#94a3b8", fontSize: 12.5 }}>
                        {r.role === "admin" ? t("كامل الصلاحيات", "Full Access", "Complet") : t("افتراضي الدور", "Role Default", "Par défaut")}
                    </span>
                ),
            minWidth: "165px",
            wrap: true,
        },
        {
            name: t("النطاق الجغرافي", "Region Scope", "Zone"),
            selector: (r) => regionScopeLabels[r.region_scope] || regionScopeLabels.inside_egypt,
            width: "125px",
            wrap: true,
        },
        {
            name: t("الحالة", "Status", "Statut"),
            cell: (r) => (
                <span className={`mt-badge ${r.is_active ? "active" : "inactive"}`}>
                    {r.is_active ? t("نشط", "Active", "Actif") : t("معطّل", "Disabled", "Inactif")}
                </span>
            ),
            width: "85px",
        },
        {
            name: t("التحكم", "Actions", "Actions"),
            cell: (r) => (
                <div className="control">
                    {busyId === r.id ? (
                        <SmallLoad />
                    ) : (
                        <div className="list-more">
                            <button
                                className="show"
                                title={t("تفعيل / تعطيل", "Enable / Disable", "Activer / Désactiver")}
                                onClick={() => handleToggle(r.id)}
                            >
                                <Power />
                            </button>
                            <button className="edit" title={t("تعديل", "Edit", "Modifier")} onClick={() => openEdit(r)}>
                                <Edit />
                            </button>
                            <button className="del" title={t("حذف", "Delete", "Supprimer")} onClick={() => setDeleteTargetId(r.id)}>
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
                <h2>{t("إدارة المستخدمين", "Users Management", "Gestion des Utilisateurs")} ({items.length})</h2>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <Link
                        to="/permissions"
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "9px 14px",
                            borderRadius: 10,
                            background: "#eff6ff",
                            color: "#00204a",
                            border: "1px solid #bfdbfe",
                            textDecoration: "none",
                            fontWeight: 700,
                            fontSize: 13.5,
                        }}
                    >
                        <ShieldCheck size={16} />
                        {t("إدارة مجموعات الصلاحيات", "Manage Permission Groups", "Groupes de permissions")}
                    </Link>
                    <button onClick={openCreate}>{t("إضافة مستخدم", "Add User", "Ajouter un utilisateur")}</button>
                </div>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent={t("لا يوجد مستخدمون", "No users found", "Aucun utilisateur")}
                    columns={columns}
                    data={items}
                    pagination
                    customStyles={customStyles}
                />
            </div>

            {showPopup && (
                <PopupModel closePopup={setShowPopup}>
                    <form className="mt-modal-form" onSubmit={handleSave}>
                        <h2>
                            {editingId
                                ? t("تعديل المستخدم وربط المجموعة", "Edit User & Permission Group", "Modifier l'utilisateur")
                                : t("إضافة مستخدم جديد", "Add New User", "Ajouter un utilisateur")}
                        </h2>
                        <div className="grid-2">
                            <label>
                                {t("الاسم", "Name", "Nom")}
                                <input
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                {t("البريد الإلكتروني", "Email", "E-mail")}
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                {t("الهاتف", "Phone", "Téléphone")}
                                <input
                                    type="tel"
                                    dir="ltr"
                                    style={{ textAlign: lang === "ar" ? "right" : "left" }}
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                />
                            </label>
                            <label>
                                {t("كلمة المرور", "Password", "Mot de passe")}{" "}
                                {editingId ? t("(اتركها فارغة للإبقاء)", "(leave blank to keep)", "(laisser vide pour conserver)") : ""}
                                <input
                                    type="password"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    required={!editingId}
                                />
                            </label>
                            <label>
                                {t("الدور الوظيفي", "Role", "Rôle")}
                                <select
                                    value={form.role}
                                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                                >
                                    {Object.entries(roleLabels).map(([k, v]) => (
                                        <option key={k} value={k}>
                                            {v}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                {t("النطاق الجغرافي (داخل / خارج مصر)", "Geographic Scope", "Portée géographique")}
                                <select
                                    value={form.region_scope}
                                    onChange={(e) => setForm({ ...form, region_scope: e.target.value })}
                                >
                                    {Object.entries(regionScopeLabels).map(([k, v]) => (
                                        <option key={k} value={k}>
                                            {v}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                {t("الدولة", "Country", "Pays")}
                                <input
                                    value={form.country}
                                    placeholder={t("مثلاً: مصر / السعودية / ألمانيا", "e.g. Egypt / KSA / Germany", "ex. Égypte / France")}
                                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                                />
                            </label>
                            {isAdminRole && (
                                <label>
                                    {t("اسم مجموعة الصلاحيات", "Permission Group Name", "Groupe de permissions")}
                                    <select
                                        value={form.permission_group_id}
                                        disabled={form.role === "admin"}
                                        onChange={(e) => setForm({ ...form, permission_group_id: e.target.value })}
                                    >
                                        <option value="">
                                            {form.role === "admin"
                                                ? t("سوبر أدمن — كامل الصلاحيات تلقائياً", "Super Admin — Full Access", "Super Admin — Accès complet")
                                                : t("— اختر مجموعة صلاحيات —", "— Select Permission Group —", "— Choisir un groupe —")}
                                        </option>
                                        {availableGroups.map((g) => (
                                            <option key={g.id} value={g.id}>
                                                {getGroupName(g)} ({(g.permissions || []).length})
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            )}
                        </div>

                        <button type="submit" disabled={saving}>
                            {saving ? t("جاري الحفظ...", "Saving...", "Enregistrement...") : t("حفظ", "Save", "Enregistrer")}
                        </button>
                    </form>
                </PopupModel>
            )}

            <ConfirmDialog
                open={Boolean(deleteTargetId)}
                title={t("تأكيد حذف المستخدم", "Confirm Delete User", "Confirmer la suppression")}
                message={t(
                    "هل أنت متأكد من حذف هذا المستخدم نهائياً؟",
                    "Are you sure you want to permanently delete this user?",
                    "Voulez-vous vraiment supprimer définitivement cet utilisateur ?"
                )}
                busy={busyId === deleteTargetId}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTargetId(null)}
            />
        </div>
    );
};

export default UsersPermissions;
