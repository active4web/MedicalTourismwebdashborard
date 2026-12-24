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
    sub_category_id: "",
    name_ar: "",
    name_en: "",
    name_fr: "",
    location_ar: "",
    location_en: "",
    location_fr: "",
    accreditation: "",
    short_desc_ar: "",
    short_desc_en: "",
    short_desc_fr: "",
    is_featured: false,
    is_active: true,
};

const Partners = () => {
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
            const [res, subRes] = await Promise.all([
                apiRequest(`/admin/partners${qs}`),
                apiRequest("/admin/sub-categories").catch(() => ({ data: [] })),
            ]);
            setItems(res.data || []);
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
        setForm({ ...emptyForm, sub_category_id: subCategories[0]?.id || "" });
        setShowPopup(true);
    };

    const openEdit = (row) => {
        setEditingId(row.id);
        setForm({
            sub_category_id: row.sub_category_id || "",
            name_ar: row.name_ar || "",
            name_en: row.name_en || "",
            name_fr: row.name_fr || "",
            location_ar: row.location_ar || "",
            location_en: row.location_en || "",
            location_fr: row.location_fr || "",
            accreditation: row.accreditation || "",
            short_desc_ar: row.short_desc_ar || "",
            short_desc_en: row.short_desc_en || "",
            short_desc_fr: row.short_desc_fr || "",
            is_featured: Boolean(row.is_featured),
            is_active: Boolean(row.is_active),
        });
        setShowPopup(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form, sub_category_id: Number(form.sub_category_id) };
            if (editingId) {
                await apiRequest(`/admin/partners/${editingId}`, {
                    method: "PUT",
                    body: payload,
                });
                toast.success("تم تحديث بيانات الشريك.");
            } else {
                await apiRequest("/admin/partners", { method: "POST", body: payload });
                toast.success("تم إضافة الشريك بنجاح.");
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
            await apiRequest(`/admin/partners/${id}/toggle`, { method: "PATCH" });
            toast.success("تم تحديث الحالة.");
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
            await apiRequest(`/admin/partners/${id}`, { method: "DELETE" });
            toast.success("تم حذف الشريك.");
            setDeleteTargetId(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const columns = [
        { name: "#", selector: (_, idx) => (page - 1) * perPage + idx + 1, width: "65px" },
        {
            name: t("اسم الشريك", "Partner Name", "Nom du partenaire"),
            selector: (r) => (lang === "en" ? r.name_en || r.name_ar : lang === "fr" ? r.name_fr || r.name_en || r.name_ar : r.name_ar),
            wrap: true,
        },
        {
            name: t("الموقع", "Location", "Lieu"),
            selector: (r) => (lang === "en" ? r.location_en || r.location_ar : lang === "fr" ? r.location_fr || r.location_en || r.location_ar : r.location_ar || r.location_en) || "—",
            wrap: true,
        },
        { name: t("الاعتماد", "Accreditation", "Accréditation"), selector: (r) => r.accreditation || "—", wrap: true },
        {
            name: t("الحالة", "Status", "Statut"),
            cell: (r) => (
                <span className={`mt-badge ${r.is_active ? "active" : "inactive"}`}>
                    {r.is_active ? t("مفعّل", "Active", "Actif") : t("موقوف", "Inactive", "Inactif")}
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
                            <button className="show" title={t("تفعيل/إيقاف", "Toggle", "Activer/Désactiver")} onClick={() => handleToggle(r.id)}>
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
        <div className="partners-page">
            <div className="head-page">
                <h2>
                    {t("الشركاء والمستشفيات", "Partners & Hospitals", "Partenaires & Hôpitaux")} ({items.length} —{" "}
                    {items.filter((i) => i.is_active).length} {t("مفعّل", "Active", "Actifs")})
                </h2>
                <button onClick={openCreate}>{t("إضافة شريك", "Add Partner", "Ajouter un partenaire")}</button>
            </div>

            <div className="mt-filters">
                <input
                    type="text"
                    placeholder={t("بحث باسم المستشفى أو الشريك...", "Search hospital or partner...", "Rechercher un partenaire...")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent={t("لا يوجد شركاء متاحون", "No partners found", "Aucun partenaire trouvé")}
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
                        <h2>{editingId ? "تعديل الشريك" : "إضافة شريك جديد"}</h2>
                        <label>
                            القسم الفرعي
                            <select
                                value={form.sub_category_id}
                                onChange={(e) =>
                                    setForm({ ...form, sub_category_id: e.target.value })
                                }
                                required
                            >
                                <option value="">اختر القسم</option>
                                {subCategories.map((sc) => (
                                    <option key={sc.id} value={sc.id}>
                                        {sc.name_ar}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <div className="grid-2">
                            <label>
                                الاسم (عربي)
                                <input
                                    value={form.name_ar}
                                    onChange={(e) => setForm({ ...form, name_ar: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                الاسم (EN)
                                <input
                                    value={form.name_en}
                                    onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                الاسم (FR)
                                <input
                                    value={form.name_fr}
                                    onChange={(e) => setForm({ ...form, name_fr: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                الاعتماد (مثل JCI)
                                <input
                                    value={form.accreditation}
                                    onChange={(e) =>
                                        setForm({ ...form, accreditation: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                الموقع (عربي)
                                <input
                                    value={form.location_ar}
                                    onChange={(e) =>
                                        setForm({ ...form, location_ar: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                الموقع (EN)
                                <input
                                    value={form.location_en}
                                    onChange={(e) =>
                                        setForm({ ...form, location_en: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                الموقع (FR)
                                <input
                                    value={form.location_fr || ""}
                                    onChange={(e) =>
                                        setForm({ ...form, location_fr: e.target.value })
                                    }
                                />
                            </label>
                        </div>
                        <label>
                            نبذة مختصرة (عربي)
                            <textarea
                                value={form.short_desc_ar}
                                onChange={(e) =>
                                    setForm({ ...form, short_desc_ar: e.target.value })
                                }
                            />
                        </label>
                        <label>
                            نبذة مختصرة (EN)
                            <textarea
                                value={form.short_desc_en || ""}
                                onChange={(e) =>
                                    setForm({ ...form, short_desc_en: e.target.value })
                                }
                            />
                        </label>
                        <label>
                            نبذة مختصرة (FR)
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
                            شريك مميز
                        </label>
                        <label className="checkbox-row">
                            <input
                                type="checkbox"
                                checked={Boolean(form.is_active)}
                                onChange={(e) =>
                                    setForm({ ...form, is_active: e.target.checked })
                                }
                            />
                            مفعّل للعرض (أغلقه عند إنشاء شريك TEST)
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? "جاري الحفظ..." : "حفظ"}
                        </button>
                    </form>
                </PopupModel>
            )}

            <ConfirmDialog
                open={Boolean(deleteTargetId)}
                title={t("تأكيد حذف الشريك", "Confirm Delete Partner", "Confirmer la suppression")}
                message={t(
                    "هل أنت متأكد من حذف هذا الشريك نهائياً؟",
                    "Are you sure you want to permanently delete this partner?",
                    "Voulez-vous vraiment supprimer définitivement ce partenaire ?"
                )}
                busy={busyId === deleteTargetId}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTargetId(null)}
            />
        </div>
    );
};

export default Partners;
