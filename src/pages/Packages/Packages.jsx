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
    category: "checkup",
    partner_id: "",
    title_ar: "",
    title_en: "",
    title_fr: "",
    description_ar: "",
    description_en: "",
    description_fr: "",
    price_amount: "",
    duration_ar: "",
    duration_en: "",
    duration_fr: "",
    inclusions_ar: "",
    inclusions_en: "",
    inclusions_fr: "",
    is_featured: true,
    is_active: true,
};

const Packages = () => {
    const { lang, t } = useDashboardLang();
    const [items, setItems] = useState([]);
    const [partners, setPartners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [showPopup, setShowPopup] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [page, setPage] = useState(1);
    const perPage = 10;

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [res, pRes] = await Promise.all([
                apiRequest("/admin/packages"),
                apiRequest("/admin/partners").catch(() => ({ data: [] })),
            ]);
            setItems(res.data || []);
            setPartners(pRes.data || []);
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
            category: row.category || "checkup",
            partner_id: row.partner_id ? String(row.partner_id) : "",
            title_ar: row.title_ar || "",
            title_en: row.title_en || "",
            title_fr: row.title_fr || "",
            description_ar: row.description_ar || "",
            description_en: row.description_en || "",
            description_fr: row.description_fr || "",
            price_amount: row.price_amount ?? (row.price_display ? String(row.price_display).replace(/[^0-9.]/g, "") : ""),
            duration_ar: row.duration_ar || "",
            duration_en: row.duration_en || "",
            duration_fr: row.duration_fr || "",
            inclusions_ar: Array.isArray(row.base_inclusions_ar) ? row.base_inclusions_ar.join("\n") : "",
            inclusions_en: Array.isArray(row.base_inclusions_en) ? row.base_inclusions_en.join("\n") : "",
            inclusions_fr: Array.isArray(row.base_inclusions_fr) ? row.base_inclusions_fr.join("\n") : "",
            is_featured: Boolean(row.is_featured),
            is_active: Boolean(row.is_active),
        });
        setShowPopup(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        const numericPrice = Number(form.price_amount);
        if (form.price_amount === "" || !Number.isFinite(numericPrice) || numericPrice < 0) {
            toast.error(
                t(
                    "يرجى إدخال سعر رقمي صحيح بالدولار (أرقام فقط).",
                    "Please enter a valid numeric price in USD.",
                    "Veuillez saisir un prix numérique valide en USD."
                )
            );
            return;
        }
        setSaving(true);
        const splitLines = (txt) =>
            String(txt || "")
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean);
        try {
            const payload = {
                category: form.category,
                partner_id: form.partner_id ? Number(form.partner_id) : null,
                title_ar: form.title_ar.trim(),
                title_en: form.title_en.trim(),
                title_fr: form.title_fr.trim(),
                description_ar: form.description_ar.trim() || null,
                description_en: form.description_en.trim() || null,
                description_fr: form.description_fr.trim() || null,
                price_amount: numericPrice,
                price_display: `$${numericPrice.toLocaleString()}`,
                duration_ar: form.duration_ar.trim() || null,
                duration_en: form.duration_en.trim() || null,
                duration_fr: form.duration_fr.trim() || null,
                base_inclusions_ar: splitLines(form.inclusions_ar),
                base_inclusions_en: splitLines(form.inclusions_en),
                base_inclusions_fr: splitLines(form.inclusions_fr),
                is_featured: form.is_featured,
                is_active: form.is_active,
            };
            if (editingId) {
                await apiRequest(`/admin/packages/${editingId}`, {
                    method: "PUT",
                    body: payload,
                });
                toast.success(t("تم تحديث الباقة.", "Package updated successfully.", "Forfait mis à jour."));
            } else {
                await apiRequest("/admin/packages", { method: "POST", body: payload });
                toast.success(t("تم إضافة الباقة.", "Package added successfully.", "Forfait ajouté."));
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
            await apiRequest(`/admin/packages/${id}/toggle`, { method: "PATCH" });
            toast.success(t("تم تحديث حالة الباقة.", "Package status updated.", "Statut du forfait mis à jour."));
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = (id) => {
        setDeleteTargetId(id);
    };

    const confirmDelete = async () => {
        if (!deleteTargetId) return;
        const id = deleteTargetId;
        setBusyId(id);
        try {
            await apiRequest(`/admin/packages/${id}`, { method: "DELETE" });
            toast.success(t("تم حذف الباقة.", "Package deleted successfully.", "Forfait supprimé."));
            setDeleteTargetId(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const pickLoc = (row, base) => {
        if (lang === "en") return row[`${base}_en`] || row[`${base}_ar`] || "—";
        if (lang === "fr") return row[`${base}_fr`] || row[`${base}_en`] || row[`${base}_ar`] || "—";
        return row[`${base}_ar`] || row[`${base}_en`] || "—";
    };

    const columns = [
        { name: "#", selector: (_, idx) => (page - 1) * perPage + idx + 1, width: "65px" },
        { name: t("اسم الباقة", "Package Name", "Nom du forfait"), selector: (r) => pickLoc(r, "title"), wrap: true },
        {
            name: t("مقدم الخدمة", "Provider", "Prestataire"),
            selector: (r) =>
                r.partner
                    ? lang === "en"
                        ? r.partner.name_en || r.partner.name_ar
                        : lang === "fr"
                          ? r.partner.name_fr || r.partner.name_en || r.partner.name_ar
                          : r.partner.name_ar
                    : t("غير محدد", "Unassigned", "Non assigné"),
            wrap: true,
        },
        { name: t("التصنيف", "Category", "Catégorie"), selector: (r) => r.category, width: "120px" },
        { name: t("السعر", "Price", "Prix"), selector: (r) => r.price_display || r.price_amount || "—", width: "120px" },
        { name: t("المدة", "Duration", "Durée"), selector: (r) => pickLoc(r, "duration"), wrap: true },
        {
            name: t("الحالة", "Status", "Statut"),
            cell: (r) => (
                <span className={`mt-badge ${r.is_active ? "active" : "inactive"}`}>
                    {r.is_active ? t("مفعّلة", "Active", "Actif") : t("موقوفة", "Inactive", "Inactif")}
                </span>
            ),
            width: "100px",
        },
        {
            name: t("التحكم", "Actions", "Actions"),
            cell: (r) => (
                <div className="control">
                    {busyId === r.id ? (
                        <SmallLoad />
                    ) : (
                        <div className="list-more">
                            <button className="show" title={t("تفعيل/إيقاف", "Toggle Status", "Activer/Désactiver")} onClick={() => handleToggle(r.id)}>
                                <Power />
                            </button>
                            <button className="edit" title={t("تعديل", "Edit", "Modifier")} onClick={() => openEdit(r)}>
                                <Edit />
                            </button>
                            <button className="del" title={t("حذف", "Delete", "Supprimer")} onClick={() => handleDelete(r.id)}>
                                <Trash />
                            </button>
                        </div>
                    )}
                </div>
            ),
            width: "150px",
        },
    ];

    return (
        <div className="packages-page">
            <div className="head-page">
                <h2>{t("الباقات العلاجية", "Treatment Packages", "Forfaits Médicaux")} ({items.length})</h2>
                <button onClick={openCreate}>{t("إضافة باقة", "Add Package", "Ajouter un forfait")}</button>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent={t("لا توجد باقات حالياً", "No packages available", "Aucun forfait disponible")}
                    columns={columns}
                    data={items}
                    pagination
                    paginationPerPage={perPage}
                    customStyles={customStyles}
                    onChangePage={setPage}
                />
            </div>

            {showPopup && (
                <PopupModel closePopup={setShowPopup}>
                    <form className="mt-modal-form" onSubmit={handleSave}>
                        <h2>{editingId ? t("تعديل الباقة", "Edit Package", "Modifier le forfait") : t("إضافة باقة جديدة", "Add New Package", "Ajouter un forfait")}</h2>
                        <div className="grid-2">
                            <label>
                                التصنيف
                                <select
                                    value={form.category}
                                    onChange={(e) =>
                                        setForm({ ...form, category: e.target.value })
                                    }
                                >
                                    <option value="checkup">فحص شامل واستجمام (checkup)</option>
                                    <option value="dental">طب وتجميل الأسنان (dental)</option>
                                    <option value="eco">استشفاء بيئي وسياحي (eco)</option>
                                    <option value="eyes">جراحة العيون والليزك (eyes)</option>
                                    <option value="ortho">العظام والمفاصل (ortho)</option>
                                    <option value="bariatric">جراحات السمنة (bariatric)</option>
                                </select>
                            </label>
                            <label>
                                مقدم الخدمة / الشريك (اختياري)
                                <select
                                    value={form.partner_id}
                                    onChange={(e) =>
                                        setForm({ ...form, partner_id: e.target.value })
                                    }
                                >
                                    <option value="">— غير محدد —</option>
                                    {partners.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name_ar}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                السعر الرقمي (USD) *
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    required
                                    inputMode="numeric"
                                    placeholder="مثال: 1950"
                                    value={form.price_amount}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            price_amount: e.target.value,
                                        })
                                    }
                                />
                            </label>
                            <label>
                                العنوان (عربي)
                                <input
                                    value={form.title_ar}
                                    onChange={(e) => setForm({ ...form, title_ar: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                العنوان (EN)
                                <input
                                    value={form.title_en}
                                    onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                العنوان (FR)
                                <input
                                    value={form.title_fr}
                                    onChange={(e) => setForm({ ...form, title_fr: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                المدة (عربي)
                                <input
                                    value={form.duration_ar}
                                    onChange={(e) =>
                                        setForm({ ...form, duration_ar: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                المدة (EN)
                                <input
                                    value={form.duration_en}
                                    onChange={(e) =>
                                        setForm({ ...form, duration_en: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                المدة (FR)
                                <input
                                    value={form.duration_fr}
                                    onChange={(e) =>
                                        setForm({ ...form, duration_fr: e.target.value })
                                    }
                                />
                            </label>
                        </div>
                        <label>
                            وصف الباقة (عربي)
                            <textarea
                                rows={2}
                                value={form.description_ar}
                                onChange={(e) =>
                                    setForm({ ...form, description_ar: e.target.value })
                                }
                            />
                        </label>
                        <label>
                            وصف الباقة (EN)
                            <textarea
                                rows={2}
                                value={form.description_en}
                                onChange={(e) =>
                                    setForm({ ...form, description_en: e.target.value })
                                }
                            />
                        </label>
                        <label>
                            وصف الباقة (FR)
                            <textarea
                                rows={2}
                                value={form.description_fr}
                                onChange={(e) =>
                                    setForm({ ...form, description_fr: e.target.value })
                                }
                            />
                        </label>
                        <label>
                            المشمولات (عربي — بند في كل سطر)
                            <textarea
                                rows={3}
                                value={form.inclusions_ar}
                                onChange={(e) => setForm({ ...form, inclusions_ar: e.target.value })}
                            />
                        </label>
                        <label>
                            المشمولات (EN — one per line)
                            <textarea
                                rows={3}
                                value={form.inclusions_en}
                                onChange={(e) => setForm({ ...form, inclusions_en: e.target.value })}
                            />
                        </label>
                        <label>
                            المشمولات (FR — une par ligne)
                            <textarea
                                rows={3}
                                value={form.inclusions_fr}
                                onChange={(e) => setForm({ ...form, inclusions_fr: e.target.value })}
                            />
                        </label>
                        <label className="checkbox-row">
                            <input
                                type="checkbox"
                                checked={form.is_featured}
                                onChange={(e) =>
                                    setForm({ ...form, is_featured: e.target.checked })
                                }
                            />
                            باقة مميزة في الرئيسية
                        </label>
                        <label className="checkbox-row">
                            <input
                                type="checkbox"
                                checked={form.is_active}
                                onChange={(e) =>
                                    setForm({ ...form, is_active: e.target.checked })
                                }
                            />
                            مفعّلة للعرض (أغلقها عند إنشاء باقة TEST)
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? "جاري الحفظ..." : "حفظ"}
                        </button>
                    </form>
                </PopupModel>
            )}

            <ConfirmDialog
                open={Boolean(deleteTargetId)}
                title="تأكيد حذف الباقة"
                message="هل أنت متأكد من حذف هذه الباقة نهائياً؟"
                busy={busyId === deleteTargetId}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTargetId(null)}
            />
        </div>
    );
};

export default Packages;
