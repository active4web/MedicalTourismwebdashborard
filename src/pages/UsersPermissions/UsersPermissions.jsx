import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Edit, Power, Trash } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import SmallLoad from "../../components/SmallLoad/SmallLoad";
import { useDashboardLang } from "../../context/DashboardLangContext";

const emptyForm = {
    name: "",
    email: "",
    phone: "",
    country: "",
    region_scope: "inside_egypt",
    password: "",
    role: "editor",
    permissions: [],
    is_active: true,
};

const UsersPermissions = () => {
    const { lang, t } = useDashboardLang();
    const [items, setItems] = useState([]);
    const [permGroups, setPermGroups] = useState({ admin: [], providers: [], finance: [], content: [] });
    const [roleDefaults, setRoleDefaults] = useState({});
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [showPopup, setShowPopup] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    const roleLabels = {
        admin: t("سوبر أدمن (كامل الصلاحيات)", "Super Admin (Full Access)", "Super Admin (Accès complet)"),
        manager: t("مدير منصة", "Platform Manager", "Responsable plateforme"),
        coordinator: t("منسق عام", "General Coordinator", "Coordinateur général"),
        case_manager: t("مدير حالة طبية", "Medical Case Manager", "Gestionnaire de cas"),
        accountant: t("محاسب (مالية وعمولات فقط)", "Accountant (Finance Only)", "Comptable"),
        support: t("دعم فني", "Technical Support", "Support technique"),
        provider_reviewer: t("مراجع مقدمي خدمة", "Provider Reviewer", "Évaluateur prestataires"),
        editor: t("محرر محتوى", "Content Editor", "Éditeur de contenu"),
        user: t("مريض / مستخدم", "Patient / User", "Patient / Utilisateur"),
        provider: t("مقدم خدمة طبية", "Medical Provider", "Prestataire médical"),
        broker: t("وسيط / وكالة", "Broker / Agency", "Courtier / Agence"),
        insurance_company: t("شركة تأمين", "Insurance Company", "Compagnie d'assurance"),
        complementary_provider: t("مقدم خدمات مكملة", "Complementary Services Provider", "Services complémentaires"),
        transport_provider: t("مقدم انتقالات وإسعاف", "Transport & Transfer Provider", "Prestataire transport"),
        nursing_provider: t("مقدم خدمات تمريض", "Nursing Services Provider", "Prestataire soins infirmiers"),
        translation_provider: t("مقدم ترجمة طبية", "Medical Translation Provider", "Traduction médicale"),
    };

    const regionScopeLabels = {
        inside_egypt: t("داخل مصر", "Inside Egypt", "En Égypte"),
        outside_egypt: t("خارج مصر", "Outside Egypt", "Hors d'Égypte"),
        both: t("داخل وخارج مصر", "Inside & Outside Egypt", "Égypte & International"),
    };

    const permissionLabels = {
        view_overview: t("عرض الإحصائيات الرئيسية", "View Overview KPIs", "Voir le tableau de bord"),
        manage_consultations: t("إدارة الاستشارات والحالات", "Manage Consultations & Cases", "Gérer les consultations"),
        assign_cases: t("توزيع الحالات ومشاركة الملفات الطبية", "Assign Cases & Share Medical Files", "Attribuer dossiers & fichiers"),
        manage_messages: t("إدارة رسائل التواصل", "Manage Contact Messages", "Gérer les messages"),
        manage_support_tickets: t("إدارة تذاكر الدعم الفني والمالي", "Manage Support Tickets", "Gérer les tickets support"),
        manage_users: t("إدارة المستخدمين والأدوار", "Manage Users & Roles", "Gérer utilisateurs & rôles"),
        manage_settings: t("إعدادات المنصة", "Platform Settings", "Paramètres plateforme"),
        manage_notifications: t("إشعارات التطبيق", "App Notifications", "Notifications app"),
        view_audit_logs: t("عرض سجل التدقيق الشامل", "View Full Audit Logs", "Voir journaux d'audit"),
        export_data: t("تصدير التقارير والبيانات", "Export Reports & Data", "Exporter les données"),
        hard_delete_records: t("حذف نهائي للسجلات (سوبر أدمن فقط)", "Hard Delete Records (Super Admin)", "Suppression définitive"),
        view_providers: t("عرض مقدمي الخدمة", "View Providers", "Voir les prestataires"),
        approve_providers: t("اعتماد / رفض / طلب مستندات مقدمي الخدمة", "Approve / Reject Providers", "Approuver les prestataires"),
        suspend_providers: t("إيقاف / أرشفة مقدمي الخدمة", "Suspend / Archive Providers", "Suspendre les prestataires"),
        manage_provider_types: t("إدارة تصنيفات وأنواع مقدمي الخدمة", "Manage Provider Types", "Gérer les types de prestataires"),
        approve_packages: t("اعتماد باقات وأسعار مقدمي الخدمة", "Approve Provider Packages", "Approuver les forfaits"),
        view_finance: t("عرض المحاسبة والعمولات والتسويات", "View Finance & Settlements", "Voir la comptabilité"),
        manage_finance: t("إدارة العمولات والتسويات والمرتجعات", "Manage Finance & Settlements", "Gérer la comptabilité"),
        manage_categories: t("إدارة الأقسام الرئيسية", "Manage Categories", "Gérer les catégories"),
        manage_services: t("إدارة الخدمات الطبية", "Manage Medical Services", "Gérer les services"),
        manage_partners: t("إدارة الشركاء والمستشفيات", "Manage Partners & Hospitals", "Gérer les partenaires"),
        manage_packages: t("إدارة الباقات العلاجية", "Manage Treatment Packages", "Gérer les forfaits"),
        manage_faqs: t("إدارة الأسئلة الشائعة", "Manage FAQs", "Gérer les FAQ"),
        manage_testimonials: t("إدارة آراء المرضى", "Manage Testimonials", "Gérer les témoignages"),
        manage_sliders: t("إدارة السلايدر الرئيسي", "Manage Sliders", "Gérer les bannières"),
    };

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await apiRequest("/admin/users");
            setItems(res.data?.items || []);
            const hiddenPerms = new Set(["manage_categories", "manage_testimonials", "manage_sliders"]);
            const rawGroups = res.data?.permission_groups || { admin: [], providers: [], finance: [], content: [] };
            setPermGroups({
                admin: (rawGroups.admin || []).filter((p) => !hiddenPerms.has(p)),
                providers: (rawGroups.providers || []).filter((p) => !hiddenPerms.has(p)),
                finance: (rawGroups.finance || []).filter((p) => !hiddenPerms.has(p)),
                content: (rawGroups.content || []).filter((p) => !hiddenPerms.has(p)),
            });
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
            country: row.country || "",
            region_scope: row.region_scope || "inside_egypt",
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
                toast.success(
                    t("تم تحديث المستخدم والصلاحيات.", "User & permissions updated.", "Utilisateur et permissions mis à jour.")
                );
            } else {
                await apiRequest("/admin/users", { method: "POST", body: payload });
                toast.success(
                    t("تم إنشاء المستخدم بنجاح.", "User created successfully.", "Utilisateur créé avec succès.")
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
            minWidth: "205px",
        },
        { name: t("الدور", "Role", "Rôle"), selector: (r) => roleLabels[r.role] || r.role, minWidth: "145px", wrap: true },
        {
            name: t("النطاق الجغرافي", "Region Scope", "Zone"),
            selector: (r) => regionScopeLabels[r.region_scope] || regionScopeLabels.inside_egypt,
            width: "130px",
            wrap: true,
        },
        {
            name: t("الصلاحيات", "Permissions", "Permissions"),
            selector: (r) => r.effective_permissions?.length || 0,
            width: "110px",
            center: true,
        },
        {
            name: t("الحالة", "Status", "Statut"),
            cell: (r) => (
                <span className={`mt-badge ${r.is_active ? "active" : "inactive"}`}>
                    {r.is_active ? t("نشط", "Active", "Actif") : t("معطّل", "Disabled", "Inactif")}
                </span>
            ),
            width: "90px",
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
                <h2>{t("المستخدمين والصلاحيات", "Users & Permissions", "Utilisateurs & Permissions")} ({items.length})</h2>
                <button onClick={openCreate}>{t("إضافة مستخدم", "Add User", "Ajouter un utilisateur")}</button>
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
                                ? t("تعديل المستخدم والصلاحيات", "Edit User & Permissions", "Modifier utilisateur & permissions")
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
                        </div>

                        <div className="grid-2">
                            <label>
                                {t("الدور الوظيفي", "Role", "Rôle")}
                                <select
                                    value={form.role}
                                    onChange={(e) => handleRoleChange(e.target.value)}
                                >
                                    {Object.entries(roleLabels).map(([k, v]) => (
                                        <option key={k} value={k}>
                                            {v}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                {t("النطاق الجغرافي (داخل / خارج مصر)", "Geographic Scope (Inside / Outside Egypt)", "Portée géographique")}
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
                        </div>

                        {isAdminRole && (
                            <>
                                <div className="perm-group">
                                    <h4>{t("صلاحيات الإدارة", "Admin Permissions", "Permissions admin")}</h4>
                                    <div className="perm-grid">
                                        {permGroups.admin.map((p) => (
                                            <label className="checkbox-row" key={p}>
                                                <input
                                                    type="checkbox"
                                                    disabled={form.role === "admin"}
                                                    checked={form.role === "admin" || form.permissions.includes(p)}
                                                    onChange={() => togglePerm(p)}
                                                />
                                                {permissionLabels[p] || p}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="perm-group">
                                    <h4>{t("صلاحيات مقدمي الخدمة والباقات", "Providers & Packages Permissions", "Permissions prestataires & forfaits")}</h4>
                                    <div className="perm-grid">
                                        {(permGroups.providers || []).map((p) => (
                                            <label className="checkbox-row" key={p}>
                                                <input
                                                    type="checkbox"
                                                    disabled={form.role === "admin"}
                                                    checked={form.role === "admin" || form.permissions.includes(p)}
                                                    onChange={() => togglePerm(p)}
                                                />
                                                {permissionLabels[p] || p}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="perm-group">
                                    <h4>{t("صلاحيات المحاسبة والعمولات", "Finance & Commissions Permissions", "Permissions comptabilité")}</h4>
                                    <div className="perm-grid">
                                        {(permGroups.finance || []).map((p) => (
                                            <label className="checkbox-row" key={p}>
                                                <input
                                                    type="checkbox"
                                                    disabled={form.role === "admin"}
                                                    checked={form.role === "admin" || form.permissions.includes(p)}
                                                    onChange={() => togglePerm(p)}
                                                />
                                                {permissionLabels[p] || p}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="perm-group">
                                    <h4>{t("صلاحيات إدارة المحتوى", "Content Management Permissions", "Permissions contenu")}</h4>
                                    <div className="perm-grid">
                                        {permGroups.content.map((p) => (
                                            <label className="checkbox-row" key={p}>
                                                <input
                                                    type="checkbox"
                                                    disabled={form.role === "admin"}
                                                    checked={form.role === "admin" || form.permissions.includes(p)}
                                                    onChange={() => togglePerm(p)}
                                                />
                                                {permissionLabels[p] || p}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}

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
