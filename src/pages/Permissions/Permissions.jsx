import { useCallback, useEffect, useState } from "react";
import { CheckSquare, Edit, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import { toast } from "react-toastify";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import { useDashboardLang } from "../../context/DashboardLangContext";
import "./Permissions.scss";

const emptyGroupForm = {
    name_ar: "",
    name_en: "",
    name_fr: "",
    description: "",
    permissions: [],
    is_active: true,
};

const Permissions = () => {
    const { lang, t } = useDashboardLang();
    const [groups, setGroups] = useState([]);
    const [catalog, setCatalog] = useState({ admin: [], providers: [], finance: [], content: [] });
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyGroupForm);
    const [saving, setSaving] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState(null);

    const permissionLabels = {
        view_overview: t("عرض الإحصائيات الرئيسية", "View Overview KPIs", "Voir le tableau de bord"),
        manage_consultations: t("إدارة الاستشارات والحالات و CRM", "Manage Consultations, Cases & CRM", "Gérer consultations & CRM"),
        assign_cases: t("توزيع الحالات ومشاركة الملفات", "Assign Cases & Share Files", "Attribuer dossiers & fichiers"),
        manage_messages: t("إدارة رسائل التواصل", "Manage Contact Messages", "Gérer les messages"),
        manage_support_tickets: t("إدارة تذاكر الدعم", "Manage Support Tickets", "Gérer les tickets"),
        manage_users: t("إدارة المستخدمين والمجموعات", "Manage Users & Groups", "Gérer utilisateurs & groupes"),
        manage_settings: t("إعدادات المنصة", "Platform Settings", "Paramètres plateforme"),
        manage_notifications: t("إشعارات التطبيق", "App Notifications", "Notifications app"),
        view_audit_logs: t("سجل التدقيق الشامل", "View Audit Logs", "Journaux d'audit"),
        export_data: t("تصدير التقارير والبيانات", "Export Reports & Data", "Exporter les données"),
        hard_delete_records: t("حذف نهائي للسجلات", "Hard Delete Records", "Suppression définitive"),
        view_providers: t("عرض مقدمي الخدمة", "View Providers", "Voir prestataires"),
        approve_providers: t("اعتماد / رفض مقدمي الخدمة", "Approve / Reject Providers", "Approuver prestataires"),
        suspend_providers: t("إيقاف / أرشفة مقدمي الخدمة", "Suspend / Archive Providers", "Suspendre prestataires"),
        manage_provider_types: t("تصنيفات مقدمي الخدمة", "Manage Provider Sectors", "Gérer secteurs"),
        approve_packages: t("اعتماد باقات المقدمين", "Approve Provider Packages", "Approuver forfaits"),
        view_finance: t("عرض المحاسبة والتسويات", "View Finance & Settlements", "Voir la comptabilité"),
        manage_finance: t("إدارة العمولات والتسويات", "Manage Finance & Settlements", "Gérer la comptabilité"),
        manage_services: t("إدارة الخدمات الطبية", "Manage Medical Services", "Gérer les services"),
        manage_partners: t("الشركاء والأطباء والتعاقدات الدولية", "Partners, Doctors & Intl. Contracts", "Partenaires & contrats"),
        manage_packages: t("إدارة الباقات والتسعير", "Manage Packages & Pricing", "Gérer forfaits & tarifs"),
        manage_faqs: t("إدارة الأسئلة الشائعة", "Manage FAQs", "Gérer les FAQ"),
    };

    const hiddenPerms = new Set(["manage_categories", "manage_testimonials", "manage_sliders"]);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await apiRequest("/admin/permission-groups");
            setGroups(res.data?.items || []);
            const raw = res.data?.permission_catalog || {};
            setCatalog({
                admin: (raw.admin || []).filter((p) => !hiddenPerms.has(p)),
                providers: (raw.providers || []).filter((p) => !hiddenPerms.has(p)),
                finance: (raw.finance || []).filter((p) => !hiddenPerms.has(p)),
                content: (raw.content || []).filter((p) => !hiddenPerms.has(p)),
            });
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
        setForm(emptyGroupForm);
        setShowModal(true);
    };

    const openEdit = (g) => {
        setEditingId(g.id);
        setForm({
            name_ar: g.name_ar || "",
            name_en: g.name_en || "",
            name_fr: g.name_fr || "",
            description: g.description || "",
            permissions: Array.isArray(g.permissions) ? g.permissions : [],
            is_active: Boolean(g.is_active),
        });
        setShowModal(true);
    };

    const togglePerm = (perm) => {
        setForm((prev) => ({
            ...prev,
            permissions: prev.permissions.includes(perm)
                ? prev.permissions.filter((p) => p !== perm)
                : [...prev.permissions, perm],
        }));
    };

    const toggleCategoryAll = (permsList) => {
        const allSelected = permsList.every((p) => form.permissions.includes(p));
        setForm((prev) => ({
            ...prev,
            permissions: allSelected
                ? prev.permissions.filter((p) => !permsList.includes(p))
                : Array.from(new Set([...prev.permissions, ...permsList])),
        }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.permissions.length) {
            toast.error(t("يرجى اختيار صلاحية واحدة على الأقل للمجموعة.", "Please select at least one permission.", "Veuillez sélectionner au moins une permission."));
            return;
        }
        setSaving(true);
        try {
            if (editingId) {
                await apiRequest(`/admin/permission-groups/${editingId}`, { method: "PUT", body: form });
                toast.success(t("تم تحديث مجموعة الصلاحيات بنجاح.", "Permission group updated.", "Groupe de permissions mis à jour."));
            } else {
                await apiRequest("/admin/permission-groups", { method: "POST", body: form });
                toast.success(t("تم إنشاء مجموعة الصلاحيات بنجاح.", "Permission group created.", "Groupe de permissions créé."));
            }
            setShowModal(false);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTargetId) return;
        try {
            await apiRequest(`/admin/permission-groups/${deleteTargetId}`, { method: "DELETE" });
            toast.success(t("تم حذف مجموعة الصلاحيات.", "Permission group deleted.", "Groupe supprimé."));
            setDeleteTargetId(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        }
    };

    const getGroupName = (g) => (lang === "en" ? g.name_en || g.name_ar : lang === "fr" ? g.name_fr || g.name_en || g.name_ar : g.name_ar);

    const sections = [
        { key: "admin", title: t("صلاحيات الإدارة والنظام و CRM", "System, Operations & CRM", "Système, Opérations & CRM"), items: catalog.admin },
        { key: "providers", title: t("مقدمو الخدمة والباقات", "Providers & Packages", "Prestataires & Forfaits"), items: catalog.providers },
        { key: "finance", title: t("المحاسبة والمالية والعمولات", "Finance & Commissions", "Finances & Commissions"), items: catalog.finance },
        { key: "content", title: t("المحتوى والكتالوج والأسئلة", "Content, Catalog & FAQs", "Contenu & Catalogue"), items: catalog.content },
    ];

    return (
        <div className="permissions-page">
            <div className="head-page">
                <h2>
                    <ShieldCheck size={20} style={{ verticalAlign: "middle", marginInlineEnd: 8 }} />
                    {t("مجموعات الصلاحيات", "Permission Groups", "Groupes de Permissions")} ({groups.length})
                </h2>
                <button onClick={openCreate} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Plus size={16} />
                    {t("إنشاء مجموعة صلاحيات", "Create Permission Group", "Nouveau groupe")}
                </button>
            </div>

            {loading ? (
                <p style={{ color: "#64748b", padding: 20 }}>{t("جاري تحميل مجموعات الصلاحيات...", "Loading permission groups...", "Chargement...")}</p>
            ) : (
                <div className="perm-groups-grid">
                    {groups.map((g) => (
                        <article key={g.id} className="perm-group-card">
                            <div>
                                <div className="pg-card-head">
                                    <div className="pg-title-wrap">
                                        <div className="pg-icon-badge">
                                            <ShieldCheck size={20} />
                                        </div>
                                        <div>
                                            <h3 className="pg-name">{getGroupName(g)}</h3>
                                            <span style={{ fontSize: 11.5, color: "#94a3b8" }}>{g.slug}</span>
                                        </div>
                                    </div>
                                    <span className={`pg-pill ${g.is_active ? "active" : "inactive"}`}>
                                        {g.is_active ? t("نشطة", "Active", "Actif") : t("موقوفة", "Inactive", "Inactif")}
                                    </span>
                                </div>
                                {g.description && <p className="pg-desc">{g.description}</p>}
                            </div>

                            <div className="pg-metrics">
                                <span className="pg-pill primary">
                                    <CheckSquare size={13} />
                                    {(g.permissions || []).length} {t("صلاحية", "permissions", "permissions")}
                                </span>
                                <span className="pg-pill">
                                    <Users size={13} />
                                    {g.users_count || 0} {t("مستخدم مرتبط", "linked users", "utilisateurs")}
                                </span>
                            </div>

                            <div className="pg-card-actions">
                                <button type="button" className="edit-btn" onClick={() => openEdit(g)}>
                                    <Edit size={14} /> {t("تعديل الصلاحيات", "Edit Permissions", "Modifier")}
                                </button>
                                <button type="button" className="del-btn" onClick={() => setDeleteTargetId(g.id)}>
                                    <Trash2 size={14} /> {t("حذف", "Delete", "Supprimer")}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {showModal && (
                <PopupModel closePopup={() => setShowModal(false)}>
                    <form className="mt-modal-form" onSubmit={handleSave}>
                        <h2>
                            {editingId
                                ? t("تعديل مجموعة الصلاحيات", "Edit Permission Group", "Modifier le groupe")
                                : t("إنشاء مجموعة صلاحيات جديدة", "Create New Permission Group", "Créer un groupe")}
                        </h2>
                        <div className="grid-2">
                            <label>
                                {t("اسم المجموعة (عربي) *", "Group Name (AR) *", "Nom du groupe (AR) *")}
                                <input value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} required />
                            </label>
                            <label>
                                {t("اسم المجموعة (EN)", "Group Name (EN)", "Nom du groupe (EN)")}
                                <input value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} />
                            </label>
                            <label>
                                {t("اسم المجموعة (FR)", "Group Name (FR)", "Nom du groupe (FR)")}
                                <input value={form.name_fr} onChange={(e) => setForm({ ...form, name_fr: e.target.value })} />
                            </label>
                            <label className="checkbox-row" style={{ alignSelf: "end" }}>
                                <input
                                    type="checkbox"
                                    checked={form.is_active}
                                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                                />
                                {t("مجموعة مفعّلة", "Group Active", "Groupe actif")}
                            </label>
                        </div>

                        <label>
                            {t("وصف المجموعة", "Group Description", "Description")}
                            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                        </label>

                        {sections.map((sec) => (
                            <div key={sec.key} className="perm-matrix-section">
                                <div className="pm-sec-head">
                                    <h4>{sec.title} ({sec.items.filter((p) => form.permissions.includes(p)).length}/{sec.items.length})</h4>
                                    <button type="button" onClick={() => toggleCategoryAll(sec.items)}>
                                        {sec.items.every((p) => form.permissions.includes(p))
                                            ? t("إلغاء الكل", "Clear All", "Tout désélectionner")
                                            : t("تحديد الكل", "Select All", "Tout sélectionner")}
                                    </button>
                                </div>
                                <div className="pm-chips-grid">
                                    {sec.items.map((p) => {
                                        const checked = form.permissions.includes(p);
                                        return (
                                            <label key={p} className={`pm-chip ${checked ? "selected" : ""}`}>
                                                <input type="checkbox" checked={checked} onChange={() => togglePerm(p)} />
                                                <span>{permissionLabels[p] || p}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}

                        <button type="submit" disabled={saving}>
                            {saving ? t("جاري الحفظ...", "Saving...", "Enregistrement...") : t("حفظ المجموعة", "Save Group", "Enregistrer")}
                        </button>
                    </form>
                </PopupModel>
            )}

            <ConfirmDialog
                open={Boolean(deleteTargetId)}
                title={t("تأكيد حذف مجموعة الصلاحيات", "Confirm Delete Permission Group", "Confirmer la suppression")}
                message={t(
                    "هل أنت متأكد من حذف هذه المجموعة؟ سيبقى المستخدمون المرتبطون بها دون حذف وتعود صلاحياتهم للافتراضي.",
                    "Delete this permission group? Linked users will remain intact and fall back to default permissions.",
                    "Supprimer ce groupe ? Les utilisateurs liés resteront intacts."
                )}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTargetId(null)}
            />
        </div>
    );
};

export default Permissions;
