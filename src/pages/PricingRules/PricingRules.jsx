import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Edit, Trash } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import { useDashboardLang } from "../../context/DashboardLangContext";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";

const emptyRule = {
    category: "procedure",
    code: "",
    label_ar: "",
    label_en: "",
    label_fr: "",
    unit_price_usd: "",
    unit_type: "fixed",
    is_active: true,
};

const PricingRules = () => {
    const { t } = useDashboardLang();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyRule);
    const [saving, setSaving] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await apiRequest("/admin/pricing-rules");
            setItems(res.data || []);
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
        setForm(emptyRule);
        setShowModal(true);
    };

    const openEdit = (row) => {
        setEditingId(row.id);
        setForm({
            category: row.category || "procedure",
            code: row.code || "",
            label_ar: row.label_ar || "",
            label_en: row.label_en || "",
            label_fr: row.label_fr || "",
            unit_price_usd: String(row.unit_price_usd ?? ""),
            unit_type: row.unit_type || "fixed",
            is_active: Boolean(row.is_active),
        });
        setShowModal(true);
    };

    const getCatLabel = (cat) => {
        const map = {
            procedure: t("إجراء طبي", "Medical Procedure", "Acte médical"),
            hotel: t("إقامة فندقية", "Hotel Stay", "Hébergement"),
            transport: t("انتقالات ومطار", "Transfers & Airport", "Transferts & Aéroport"),
            addon: t("خدمات إضافية", "Add-on Services", "Services additionnels"),
        };
        return map[cat] || cat;
    };

    const getUnitLabel = (unit) => {
        const map = {
            fixed: t("ثابت", "Fixed", "Fixe"),
            per_night: t("لكل ليلة", "Per Night", "Par nuit"),
            per_person: t("لكل شخص", "Per Person", "Par personne"),
        };
        return map[unit] || unit;
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                unit_price_usd: Number(form.unit_price_usd),
            };
            if (editingId) {
                await apiRequest(`/admin/pricing-rules/${editingId}`, {
                    method: "PUT",
                    body: payload,
                });
                toast.success(
                    t(
                        "تم تحديث السعر المرجعي للحاسبة.",
                        "Calculator reference price updated.",
                        "Tarif de référence mis à jour."
                    )
                );
            } else {
                await apiRequest("/admin/pricing-rules", {
                    method: "POST",
                    body: payload,
                });
                toast.success(
                    t(
                        "تم إضافة بند التسعير بنجاح.",
                        "Pricing rule added successfully.",
                        "Règle tarifaire ajoutée avec succès."
                    )
                );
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
        setDeleting(true);
        try {
            await apiRequest(`/admin/pricing-rules/${deleteTargetId}`, {
                method: "DELETE",
            });
            toast.success(
                t(
                    "تم حذف بند التسعير بنجاح.",
                    "Pricing rule deleted successfully.",
                    "Règle tarifaire supprimée avec succès."
                )
            );
            setDeleteTargetId(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setDeleting(false);
        }
    };

    const columns = [
        { name: t("الفئة", "Category", "Catégorie"), selector: (r) => getCatLabel(r.category), width: "145px" },
        { name: t("البند (عربي)", "Item (AR)", "Élément (AR)"), selector: (r) => r.label_ar, minWidth: "170px", wrap: true },
        { name: t("البند (EN)", "Item (EN)", "Élément (EN)"), selector: (r) => r.label_en || "—", minWidth: "160px", wrap: true },
        { name: t("البند (FR)", "Item (FR)", "Élément (FR)"), selector: (r) => r.label_fr || "—", minWidth: "160px", wrap: true },
        { name: t("السعر المرجعي (USD)", "Reference Price (USD)", "Tarif réf. (USD)"), selector: (r) => `$${r.unit_price_usd}`, width: "155px" },
        { name: t("وحدة التسعير", "Pricing Unit", "Unité"), selector: (r) => getUnitLabel(r.unit_type), width: "120px" },
        {
            name: t("الحالة", "Status", "Statut"),
            cell: (r) => (
                <span className={`mt-badge ${r.is_active ? "active" : "inactive"}`}>
                    {r.is_active ? t("مفعّل", "Active", "Actif") : t("موقوف", "Inactive", "Inactif")}
                </span>
            ),
            width: "95px",
        },
        {
            name: t("التحكم", "Actions", "Actions"),
            cell: (r) => (
                <div className="control">
                    <div className="list-more">
                        <button className="edit" title={t("تعديل", "Edit", "Modifier")} onClick={() => openEdit(r)}>
                            <Edit />
                        </button>
                        <button
                            className="del"
                            title={t("حذف", "Delete", "Supprimer")}
                            onClick={() => setDeleteTargetId(r.id)}
                        >
                            <Trash />
                        </button>
                    </div>
                </div>
            ),
            width: "110px",
        },
    ];

    return (
        <div className="pricing-rules-page">
            <div className="head-page">
                <h2>{t("أسعار حاسبة الباقة المخصصة", "Custom Package Calculator Pricing", "Tarifs du Calculateur")} ({items.length})</h2>
                <button onClick={openCreate}>{t("إضافة بند تسعير", "Add Pricing Rule", "Ajouter un tarif")}</button>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent={t("لا توجد قواعد تسعير", "No pricing rules found", "Aucune règle tarifaire")}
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
                                ? t("تحديث السعر المرجعي", "Update Reference Price", "Mettre à jour le tarif")
                                : t("إضافة بند تسعير جديد", "Add New Pricing Rule", "Ajouter une règle tarifaire")}
                        </h2>
                        <div className="grid-2">
                            <label>
                                {t("الفئة", "Category", "Catégorie")}
                                <select
                                    value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    disabled={Boolean(editingId)}
                                >
                                    <option value="procedure">{t("إجراء طبي (procedure)", "Medical Procedure (procedure)", "Acte médical (procedure)")}</option>
                                    <option value="hotel">{t("إقامة فندقية (hotel)", "Hotel Stay (hotel)", "Hébergement (hotel)")}</option>
                                    <option value="transport">{t("انتقالات ومطار (transport)", "Transfers & Airport (transport)", "Transferts (transport)")}</option>
                                    <option value="addon">{t("خدمات إضافية (addon)", "Add-on Services (addon)", "Services additionnels (addon)")}</option>
                                </select>
                            </label>
                            <label>
                                {t("الكود الفريد (مثل proc_cardio)", "Unique Code (e.g. proc_cardio)", "Code unique (ex. proc_cardio)")}
                                <input
                                    value={form.code}
                                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                                    disabled={Boolean(editingId)}
                                    required
                                />
                            </label>
                            <label>
                                {t("اسم البند (عربي)", "Item Name (AR)", "Nom (AR)")}
                                <input
                                    value={form.label_ar}
                                    onChange={(e) => setForm({ ...form, label_ar: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                {t("اسم البند (EN)", "Item Name (EN)", "Nom (EN)")}
                                <input
                                    value={form.label_en}
                                    onChange={(e) => setForm({ ...form, label_en: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                {t("اسم البند (FR)", "Item Name (FR)", "Nom (FR)")}
                                <input
                                    value={form.label_fr}
                                    onChange={(e) => setForm({ ...form, label_fr: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                {t("السعر بالدولار (USD)", "Price in USD", "Prix en USD")}
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={form.unit_price_usd}
                                    onChange={(e) => setForm({ ...form, unit_price_usd: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                {t("وحدة التسعير", "Pricing Unit", "Unité de tarification")}
                                <select
                                    value={form.unit_type}
                                    onChange={(e) => setForm({ ...form, unit_type: e.target.value })}
                                >
                                    <option value="fixed">{t("مبلغ ثابت (fixed)", "Fixed Amount (fixed)", "Montant fixe (fixed)")}</option>
                                    <option value="per_night">{t("لكل ليلة (per_night)", "Per Night (per_night)", "Par nuit (per_night)")}</option>
                                    <option value="per_person">{t("لكل شخص (per_person)", "Per Person (per_person)", "Par personne (per_person)")}</option>
                                </select>
                            </label>
                        </div>
                        <label className="checkbox-row">
                            <input
                                type="checkbox"
                                checked={form.is_active}
                                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                            />
                            {t("مفعّل داخل حاسبة الموقع", "Active in website calculator", "Actif dans le calculateur du site")}
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? t("جاري الحفظ...", "Saving...", "Enregistrement...") : t("حفظ", "Save", "Enregistrer")}
                        </button>
                    </form>
                </PopupModel>
            )}

            <ConfirmDialog
                open={Boolean(deleteTargetId)}
                title={t("تأكيد حذف بند التسعير", "Confirm Delete Pricing Rule", "Confirmer la suppression")}
                message={t(
                    "هل أنت متأكد من حذف بند التسعير هذا نهائياً؟",
                    "Are you sure you want to permanently delete this pricing rule?",
                    "Voulez-vous vraiment supprimer définitivement cette règle tarifaire ?"
                )}
                busy={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTargetId(null)}
            />
        </div>
    );
};

export default PricingRules;
