import { useCallback, useEffect, useState } from "react";
import { customStyles } from "../../utils/CoustomStyle";
import "./Services.scss";
import DataTable from "react-data-table-component";
import { Edit, Power, Trash } from "lucide-react";
import { toast } from "react-toastify";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import SmallLoad from "../../components/SmallLoad/SmallLoad";
import { useDashboardLang } from "../../context/DashboardLangContext";

const emptyForm = {
    sub_category_id: "",
    title_ar: "",
    title_en: "",
    title_fr: "",
    short_desc_ar: "",
    short_desc_en: "",
    short_desc_fr: "",
    price_from: "",
    is_featured: false,
    is_active: true,
};

const Services = () => {
    const { lang, t } = useDashboardLang();
    const [items, setItems] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [search, setSearch] = useState("");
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
            const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
            const [srvRes, subRes] = await Promise.all([
                apiRequest(`/admin/services${qs}`),
                apiRequest("/admin/sub-categories").catch(() => ({ data: [] })),
            ]);
            setItems(srvRes.data || []);
            if (subRes.data?.length) setSubCategories(subRes.data);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const openCreate = () => {
        setEditingId(null);
        setForm({
            ...emptyForm,
            sub_category_id: subCategories[0]?.id || "",
        });
        setShowPopup(true);
    };

    const openEdit = (row) => {
        setEditingId(row.id);
        setForm({
            sub_category_id: row.sub_category_id || "",
            title_ar: row.title_ar || "",
            title_en: row.title_en || "",
            title_fr: row.title_fr || "",
            short_desc_ar: row.short_desc_ar || "",
            short_desc_en: row.short_desc_en || "",
            short_desc_fr: row.short_desc_fr || "",
            price_from: row.price_from ?? "",
            is_featured: Boolean(row.is_featured),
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
                sub_category_id: Number(form.sub_category_id),
                price_from: form.price_from === "" ? null : Number(form.price_from),
            };
            if (editingId) {
                await apiRequest(`/admin/services/${editingId}`, {
                    method: "PUT",
                    body: payload,
                });
                toast.success(t("تم تحديث الخدمة بنجاح.", "Service updated successfully.", "Service mis à jour."));
            } else {
                await apiRequest("/admin/services", { method: "POST", body: payload });
                toast.success(t("تم إضافة الخدمة بنجاح.", "Service added successfully.", "Service ajouté."));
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
            await apiRequest(`/admin/services/${id}/toggle`, { method: "PATCH" });
            toast.success(t("تم تحديث حالة الخدمة.", "Service status updated.", "Statut du service mis à jour."));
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
            await apiRequest(`/admin/services/${id}`, { method: "DELETE" });
            toast.success(t("تم حذف الخدمة.", "Service deleted successfully.", "Service supprimé."));
            setDeleteTargetId(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const columns = [
        {
            name: "#",
            selector: (_, idx) => (page - 1) * perPage + idx + 1,
            width: "65px",
        },
        {
            name: t("اسم الخدمة (عربي)", "Service Name (AR)", "Nom du service (AR)"),
            selector: (row) => row.title_ar,
            wrap: true,
        },
        {
            name: t("اسم الخدمة (EN)", "Service Name (EN)", "Nom du service (EN)"),
            selector: (row) => row.title_en,
            wrap: true,
        },
        {
            name: t("القسم الفرعي", "Sub-Category", "Sous-catégorie"),
            selector: (row) =>
                row.sub_category
                    ? lang === "en"
                        ? row.sub_category.name_en || row.sub_category.name_ar
                        : lang === "fr"
                          ? row.sub_category.name_fr || row.sub_category.name_en || row.sub_category.name_ar
                          : row.sub_category.name_ar
                    : "—",
            wrap: true,
        },
        {
            name: t("الحالة", "Status", "Statut"),
            cell: (row) => (
                <span className={`mt-badge ${row.is_active ? "active" : "inactive"}`}>
                    {row.is_active ? t("مفعّل", "Active", "Actif") : t("موقوف", "Inactive", "Inactif")}
                </span>
            ),
            width: "100px",
        },
        {
            name: t("التحكم", "Actions", "Actions"),
            cell: (row) => (
                <div className="control">
                    {busyId === row.id ? (
                        <SmallLoad />
                    ) : (
                        <div className="list-more">
                            <button
                                className="show"
                                title={t("تبديل الحالة", "Toggle Status", "Activer/Désactiver")}
                                onClick={() => handleToggle(row.id)}
                            >
                                <Power />
                            </button>
                            <button
                                className="edit"
                                title={t("تعديل", "Edit", "Modifier")}
                                onClick={() => openEdit(row)}
                            >
                                <Edit />
                            </button>
                            <button
                                className="del"
                                title={t("حذف", "Delete", "Supprimer")}
                                onClick={() => handleDelete(row.id)}
                            >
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
        <div className="services">
            <div className="head-page">
                <h2>{t("الخدمات الطبية", "Medical Services", "Services Médicaux")} ({items.length})</h2>
                <button onClick={openCreate}>{t("إضافة خدمة", "Add Service", "Ajouter un service")}</button>
            </div>

            <div className="mt-filters">
                <input
                    type="text"
                    placeholder={t("بحث باسم الخدمة...", "Search service name...", "Rechercher un service...")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent={t("لا توجد خدمات متاحة حالياً", "No services available", "Aucun service disponible")}
                    columns={columns}
                    data={items}
                    pagination
                    paginationPerPage={perPage}
                    customStyles={customStyles}
                    onChangePage={(p) => setPage(p)}
                />
            </div>

            {showPopup && (
                <PopupModel closePopup={setShowPopup}>
                    <form className="mt-modal-form" onSubmit={handleSave}>
                        <h2>{editingId ? t("تعديل الخدمة", "Edit Service", "Modifier le service") : t("إضافة خدمة جديدة", "Add New Service", "Ajouter un service")}</h2>

                        <label>
                            القسم الفرعي
                            <select
                                value={form.sub_category_id}
                                onChange={(e) =>
                                    setForm({ ...form, sub_category_id: e.target.value })
                                }
                                required
                            >
                                <option value="">اختر القسم الفرعي</option>
                                {subCategories.map((sc) => (
                                    <option key={sc.id} value={sc.id}>
                                        {sc.master_category?.name_ar
                                            ? `${sc.master_category.name_ar} — `
                                            : ""}
                                        {sc.name_ar}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <div className="grid-2">
                            <label>
                                الاسم بالعربية
                                <input
                                    value={form.title_ar}
                                    onChange={(e) =>
                                        setForm({ ...form, title_ar: e.target.value })
                                    }
                                    required
                                />
                            </label>
                            <label>
                                الاسم بالإنجليزية
                                <input
                                    value={form.title_en}
                                    onChange={(e) =>
                                        setForm({ ...form, title_en: e.target.value })
                                    }
                                    required
                                />
                            </label>
                            <label>
                                الاسم بالفرنسية
                                <input
                                    value={form.title_fr}
                                    onChange={(e) =>
                                        setForm({ ...form, title_fr: e.target.value })
                                    }
                                    required
                                />
                            </label>
                            <label>
                                يبدأ السعر من (USD)
                                <input
                                    type="number"
                                    min="0"
                                    value={form.price_from}
                                    onChange={(e) =>
                                        setForm({ ...form, price_from: e.target.value })
                                    }
                                />
                            </label>
                        </div>

                        <label>
                            وصف مختصر (عربي)
                            <textarea
                                value={form.short_desc_ar}
                                onChange={(e) =>
                                    setForm({ ...form, short_desc_ar: e.target.value })
                                }
                            />
                        </label>
                        <label>
                            وصف مختصر (إنجليزي)
                            <textarea
                                value={form.short_desc_en}
                                onChange={(e) =>
                                    setForm({ ...form, short_desc_en: e.target.value })
                                }
                            />
                        </label>
                        <label>
                            وصف مختصر (فرنسي)
                            <textarea
                                value={form.short_desc_fr || ""}
                                onChange={(e) =>
                                    setForm({ ...form, short_desc_fr: e.target.value })
                                }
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
                            خدمة مميزة في الرئيسية
                        </label>
                        <label className="checkbox-row">
                            <input
                                type="checkbox"
                                checked={form.is_active}
                                onChange={(e) =>
                                    setForm({ ...form, is_active: e.target.checked })
                                }
                            />
                            مفعّلة للعرض
                        </label>

                        <button type="submit" disabled={saving}>
                            {saving ? "جاري الحفظ..." : "حفظ"}
                        </button>
                    </form>
                </PopupModel>
            )}

            <ConfirmDialog
                open={Boolean(deleteTargetId)}
                title="تأكيد حذف الخدمة"
                message="هل أنت متأكد من حذف هذه الخدمة نهائياً؟"
                busy={busyId === deleteTargetId}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTargetId(null)}
            />
        </div>
    );
};

export default Services;
