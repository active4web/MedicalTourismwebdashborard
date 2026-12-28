import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Edit, Globe2, Trash } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import { useDashboardLang } from "../../context/DashboardLangContext";

const emptyForm = {
    record_type: "contract",
    entity_type: "insurance",
    region_scope: "outside_egypt",
    country: "",
    city: "",
    organization_name_ar: "",
    organization_name_en: "",
    organization_name_fr: "",
    contact_person: "",
    contact_email: "",
    contact_phone: "",
    commission_rate: "0",
    contract_terms: "",
    office_address: "",
    starts_at: "",
    ends_at: "",
    status: "active",
    is_public: false,
};

const InternationalContracts = () => {
    const { lang, t } = useDashboardLang();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [recordFilter, setRecordFilter] = useState("");
    const [entityFilter, setEntityFilter] = useState("");
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState(null);

    const entityLabels = {
        insurance: t("شركة تأمين دولي", "International Insurer", "Assureur international"),
        hospital: t("مستشفى خارج مصر", "Hospital (Outside Egypt)", "Hôpital (Hors Égypte)"),
        center: t("مركز طبي", "Medical Center", "Centre médical"),
        clinic: t("عيادة", "Clinic", "Clinique"),
        doctor: t("طبيب متعاقد", "Contracted Doctor", "Médecin partenaire"),
        nursing: t("تمريض", "Nursing", "Soins infirmiers"),
        radiology: t("أشعة", "Radiology", "Radiologie"),
        lab: t("معامل تحاليل", "Laboratory", "Laboratoire"),
        broker: t("وسيط / وكيل طبي", "Broker / Agent", "Courtier / Agent"),
        tourism_company: t("شركة سياحة", "Tourism Company", "Agence de tourisme"),
        direct_patient: t("اتفاقية مريض مباشر", "Direct Patient Agreement", "Accord patient direct"),
        rep_office: t("مكتب تمثيل", "Representative Office", "Bureau de représentation"),
    };

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (recordFilter) params.set("record_type", recordFilter);
            if (entityFilter) params.set("entity_type", entityFilter);
            if (search.trim()) params.set("search", search.trim());
            const qs = params.toString() ? `?${params.toString()}` : "";
            const res = await apiRequest(`/admin/international-contracts${qs}`);
            setItems(res.data || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [recordFilter, entityFilter, search]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const openCreate = () => {
        setEditingId(null);
        setForm(emptyForm);
        setShowModal(true);
    };

    const openEdit = (row) => {
        setEditingId(row.id);
        setForm({
            record_type: row.record_type || "contract",
            entity_type: row.entity_type || "insurance",
            region_scope: row.region_scope || "outside_egypt",
            country: row.country || "",
            city: row.city || "",
            organization_name_ar: row.organization_name_ar || "",
            organization_name_en: row.organization_name_en || "",
            organization_name_fr: row.organization_name_fr || "",
            contact_person: row.contact_person || "",
            contact_email: row.contact_email || "",
            contact_phone: row.contact_phone || "",
            commission_rate: String(row.commission_rate ?? "0"),
            contract_terms: row.contract_terms || "",
            office_address: row.office_address || "",
            starts_at: row.starts_at ? String(row.starts_at).slice(0, 10) : "",
            ends_at: row.ends_at ? String(row.ends_at).slice(0, 10) : "",
            status: row.status || "active",
            is_public: Boolean(row.is_public),
        });
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                commission_rate: Number(form.commission_rate || 0),
                starts_at: form.starts_at || null,
                ends_at: form.ends_at || null,
            };
            if (editingId) {
                await apiRequest(`/admin/international-contracts/${editingId}`, { method: "PUT", body: payload });
                toast.success(t("تم تحديث التعاقد / مكتب التمثيل.", "International contract/office updated.", "Contrat / bureau mis à jour."));
            } else {
                await apiRequest("/admin/international-contracts", { method: "POST", body: payload });
                toast.success(t("تم إضافة التعاقد / مكتب التمثيل بنجاح.", "International contract/office created.", "Contrat / bureau ajouté."));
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
            await apiRequest(`/admin/international-contracts/${deleteTargetId}`, { method: "DELETE" });
            toast.success(t("تم الحذف بنجاح.", "Deleted successfully.", "Supprimé avec succès."));
            setDeleteTargetId(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        }
    };

    const columns = [
        { name: t("الكود", "Code", "Code"), selector: (r) => r.contract_code, width: "145px" },
        {
            name: t("النوع", "Record", "Type"),
            selector: (r) =>
                r.record_type === "representative_office"
                    ? t("مكتب تمثيل", "Rep. Office", "Bureau rép.")
                    : t("تعاقد دولي", "Contract", "Contrat"),
            width: "120px",
        },
        {
            name: t("الجهة", "Organization", "Organisation"),
            selector: (r) => (lang === "en" ? r.organization_name_en || r.organization_name_ar : lang === "fr" ? r.organization_name_fr || r.organization_name_en || r.organization_name_ar : r.organization_name_ar),
            minWidth: "180px",
            wrap: true,
        },
        { name: t("التصنيف", "Entity Type", "Catégorie"), selector: (r) => entityLabels[r.entity_type] || r.entity_type, minWidth: "140px", wrap: true },
        { name: t("الدولة / المدينة", "Country / City", "Pays / Ville"), selector: (r) => [r.country, r.city].filter(Boolean).join(" — "), minWidth: "140px", wrap: true },
        { name: t("العمولة %", "Commission %", "Comm. %"), selector: (r) => `${r.commission_rate || 0}%`, width: "100px" },
        {
            name: t("الحالة", "Status", "Statut"),
            cell: (r) => (
                <span className={`mt-badge ${r.status === "active" ? "active" : "inactive"}`}>
                    {r.status}
                </span>
            ),
            width: "100px",
        },
        {
            name: t("التحكم", "Actions", "Actions"),
            cell: (r) => (
                <div className="control">
                    <div className="list-more">
                        <button className="edit" title={t("تعديل", "Edit", "Modifier")} onClick={() => openEdit(r)}>
                            <Edit />
                        </button>
                        <button className="del" title={t("حذف", "Delete", "Supprimer")} onClick={() => setDeleteTargetId(r.id)}>
                            <Trash />
                        </button>
                    </div>
                </div>
            ),
            width: "110px",
        },
    ];

    return (
        <div className="international-contracts-page">
            <div className="head-page">
                <h2>
                    <Globe2 size={20} style={{ verticalAlign: "middle", marginInlineEnd: 8 }} />
                    {t("تعاقدات خارج مصر ومكاتب التمثيل", "International Contracts & Rep Offices", "Contrats Internationaux & Bureaux")} ({items.length})
                </h2>
                <button onClick={openCreate}>
                    {t("إضافة تعاقد / مكتب تمثيل", "Add Contract / Rep Office", "Ajouter contrat / bureau")}
                </button>
            </div>

            <div className="mt-filters">
                <input
                    type="text"
                    placeholder={t("بحث باسم الجهة أو الدولة أو الكود...", "Search organization, country, or code...", "Rechercher...")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select value={recordFilter} onChange={(e) => setRecordFilter(e.target.value)}>
                    <option value="">{t("كل السجلات", "All Records", "Tous")}</option>
                    <option value="contract">{t("تعاقدات خارج مصر", "External Contracts", "Contrats externes")}</option>
                    <option value="representative_office">{t("مكاتب التمثيل", "Representative Offices", "Bureaux de représentation")}</option>
                </select>
                <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)}>
                    <option value="">{t("كل الجهات", "All Entities", "Toutes entités")}</option>
                    {Object.entries(entityLabels).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                    ))}
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent={t("لا توجد تعاقدات دولية أو مكاتب تمثيل مسجلة بعد.", "No international contracts or offices recorded yet.", "Aucun contrat international enregistré.")}
                    columns={columns}
                    data={items}
                    pagination
                    customStyles={customStyles}
                />
            </div>

            {showModal && (
                <PopupModel closePopup={() => setShowModal(false)}>
                    <form className="mt-modal-form" onSubmit={handleSave}>
                        <h2>
                            {editingId
                                ? t("تعديل تعاقد / مكتب تمثيل", "Edit Contract / Office", "Modifier contrat / bureau")
                                : t("إضافة تعاقد خارج مصر / مكتب تمثيل", "Add International Contract / Office", "Ajouter contrat / bureau")}
                        </h2>
                        <div className="grid-2">
                            <label>
                                {t("نوع السجل", "Record Type", "Type")}
                                <select value={form.record_type} onChange={(e) => setForm({ ...form, record_type: e.target.value })}>
                                    <option value="contract">{t("تعاقد دولي", "External Contract", "Contrat externe")}</option>
                                    <option value="representative_office">{t("مكتب تمثيل داخل الدولة", "Representative Office", "Bureau de représentation")}</option>
                                </select>
                            </label>
                            <label>
                                {t("فئة الجهة المتعاقدة", "Entity Category", "Catégorie")}
                                <select value={form.entity_type} onChange={(e) => setForm({ ...form, entity_type: e.target.value })}>
                                    {Object.entries(entityLabels).map(([k, v]) => (
                                        <option key={k} value={k}>{v}</option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                {t("الدولة *", "Country *", "Pays *")}
                                <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} required />
                            </label>
                            <label>
                                {t("المدينة", "City", "Ville")}
                                <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                            </label>
                            <label>
                                {t("اسم الجهة / المكتب (عربي) *", "Organization Name (AR) *", "Nom (AR) *")}
                                <input value={form.organization_name_ar} onChange={(e) => setForm({ ...form, organization_name_ar: e.target.value })} required />
                            </label>
                            <label>
                                {t("اسم الجهة / المكتب (EN)", "Organization Name (EN)", "Nom (EN)")}
                                <input value={form.organization_name_en} onChange={(e) => setForm({ ...form, organization_name_en: e.target.value })} />
                            </label>
                            <label>
                                {t("اسم الجهة / المكتب (FR)", "Organization Name (FR)", "Nom (FR)")}
                                <input value={form.organization_name_fr} onChange={(e) => setForm({ ...form, organization_name_fr: e.target.value })} />
                            </label>
                            <label>
                                {t("نسبة العمولة (%)", "Commission Rate (%)", "Commission (%)")}
                                <input type="number" step="0.5" min="0" max="100" value={form.commission_rate} onChange={(e) => setForm({ ...form, commission_rate: e.target.value })} />
                            </label>
                            <label>
                                {t("مسؤول التواصل", "Contact Person", "Contact")}
                                <input value={form.contact_person} onChange={(e) => setForm({ ...form, contact_person: e.target.value })} />
                            </label>
                            <label>
                                {t("البريد الإلكتروني", "Contact Email", "E-mail")}
                                <input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} />
                            </label>
                            <label>
                                {t("الهاتف", "Phone", "Téléphone")}
                                <input value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} />
                            </label>
                            <label>
                                {t("الحالة", "Status", "Statut")}
                                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                                    <option value="draft">{t("مسودة", "Draft", "Brouillon")}</option>
                                    <option value="active">{t("نشط", "Active", "Actif")}</option>
                                    <option value="suspended">{t("موقوف", "Suspended", "Suspendu")}</option>
                                    <option value="expired">{t("منتهي", "Expired", "Expiré")}</option>
                                </select>
                            </label>
                            <label>
                                {t("تاريخ بداية العقد", "Start Date", "Date début")}
                                <input type="date" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
                            </label>
                            <label>
                                {t("تاريخ نهاية العقد", "End Date", "Date fin")}
                                <input type="date" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
                            </label>
                        </div>
                        <label>
                            {t("عنوان مكتب التمثيل (إن وجد)", "Representative Office Address", "Adresse du bureau")}
                            <textarea value={form.office_address} onChange={(e) => setForm({ ...form, office_address: e.target.value })} />
                        </label>
                        <label>
                            {t("شروط وبنود التعاقد", "Contract Terms & Conditions", "Conditions du contrat")}
                            <textarea value={form.contract_terms} onChange={(e) => setForm({ ...form, contract_terms: e.target.value })} />
                        </label>
                        <label className="checkbox-row">
                            <input type="checkbox" checked={form.is_public} onChange={(e) => setForm({ ...form, is_public: e.target.checked })} />
                            {t("إظهار كمكتب تمثيل/شريك دولي عام في الموقع", "Show publicly as international office/partner on website", "Afficher publiquement sur le site")}
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? t("جاري الحفظ...", "Saving...", "Enregistrement...") : t("حفظ", "Save", "Enregistrer")}
                        </button>
                    </form>
                </PopupModel>
            )}

            <ConfirmDialog
                open={Boolean(deleteTargetId)}
                title={t("تأكيد الحذف", "Confirm Deletion", "Confirmer la suppression")}
                message={t("هل أنت متأكد من حذف هذا السجل؟", "Are you sure you want to delete this record?", "Voulez-vous vraiment supprimer cet enregistrement ?")}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTargetId(null)}
            />
        </div>
    );
};

export default InternationalContracts;
