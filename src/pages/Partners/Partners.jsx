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

const OWNERSHIP_OPTIONS = [
    { value: "", label: "— غير محدد —" },
    { value: "government", label: "حكومي (Government)" },
    { value: "private", label: "خاص (Private)" },
    { value: "teaching", label: "تعليمي (Teaching)" },
    { value: "university", label: "جامعي (University)" },
    { value: "affiliated", label: "تابع لجهة (Affiliated)" },
    { value: "ministry", label: "وزارة (Ministry)" },
];

const FACILITY_KIND_OPTIONS = [
    { value: "", label: "— غير محدد —" },
    { value: "hospital", label: "مستشفى (Hospital)" },
    { value: "center", label: "مركز طبي (Center)" },
    { value: "clinic", label: "عيادة (Clinic)" },
    { value: "factory", label: "مصنع (Factory)" },
    { value: "workshop", label: "ورشة (Workshop)" },
    { value: "authority", label: "هيئة (Authority)" },
    { value: "company", label: "شركة (Company)" },
];

const OWNERSHIP_LABELS = Object.fromEntries(OWNERSHIP_OPTIONS.filter((o) => o.value).map((o) => [o.value, o.label.split(" ")[0]]));
const FACILITY_LABELS = Object.fromEntries(FACILITY_KIND_OPTIONS.filter((o) => o.value).map((o) => [o.value, o.label.split(" ")[0]]));

const emptyForm = {
    sub_category_id: "",
    name_ar: "",
    name_en: "",
    name_fr: "",
    ownership_type: "",
    facility_kind: "",
    internal_departments_text: "",
    country: "Egypt",
    governorate: "",
    district: "",
    village: "",
    street: "",
    building_number: "",
    map_url: "",
    location_ar: "",
    location_en: "",
    location_fr: "",
    general_specialty: "",
    sub_specialty: "",
    micro_specialty: "",
    accepts_health_insurance: false,
    accepts_universal_health_insurance: false,
    insurance_networks_text: "",
    accreditation: "",
    accreditations_text: "",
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
            ownership_type: row.ownership_type || "",
            facility_kind: row.facility_kind || "",
            internal_departments_text: Array.isArray(row.internal_departments) ? row.internal_departments.join(", ") : "",
            country: row.country || "Egypt",
            governorate: row.governorate || "",
            district: row.district || "",
            village: row.village || "",
            street: row.street || "",
            building_number: row.building_number || "",
            map_url: row.map_url || "",
            location_ar: row.location_ar || "",
            location_en: row.location_en || "",
            location_fr: row.location_fr || "",
            general_specialty: row.general_specialty || "",
            sub_specialty: row.sub_specialty || "",
            micro_specialty: row.micro_specialty || "",
            accepts_health_insurance: Boolean(row.accepts_health_insurance),
            accepts_universal_health_insurance: Boolean(row.accepts_universal_health_insurance),
            insurance_networks_text: Array.isArray(row.insurance_networks) ? row.insurance_networks.join(", ") : "",
            accreditation: row.accreditation || "",
            accreditations_text: Array.isArray(row.accreditations) ? row.accreditations.join(", ") : "",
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
        const splitCsv = (txt) =>
            String(txt || "")
                .split(/[\n,،]+/)
                .map((s) => s.trim())
                .filter(Boolean);
        try {
            const payload = {
                sub_category_id: Number(form.sub_category_id),
                name_ar: form.name_ar.trim(),
                name_en: form.name_en.trim(),
                name_fr: form.name_fr.trim(),
                ownership_type: form.ownership_type || null,
                facility_kind: form.facility_kind || null,
                internal_departments: splitCsv(form.internal_departments_text),
                country: form.country.trim() || null,
                governorate: form.governorate.trim() || null,
                district: form.district.trim() || null,
                village: form.village.trim() || null,
                street: form.street.trim() || null,
                building_number: form.building_number.trim() || null,
                map_url: form.map_url.trim() || null,
                location_ar: form.location_ar.trim() || null,
                location_en: form.location_en.trim() || null,
                location_fr: form.location_fr.trim() || null,
                general_specialty: form.general_specialty.trim() || null,
                sub_specialty: form.sub_specialty.trim() || null,
                micro_specialty: form.micro_specialty.trim() || null,
                accepts_health_insurance: Boolean(form.accepts_health_insurance),
                accepts_universal_health_insurance: Boolean(form.accepts_universal_health_insurance),
                insurance_networks: splitCsv(form.insurance_networks_text),
                accreditation: form.accreditation.trim() || null,
                accreditations: splitCsv(form.accreditations_text),
                short_desc_ar: form.short_desc_ar.trim() || null,
                short_desc_en: form.short_desc_en.trim() || null,
                short_desc_fr: form.short_desc_fr.trim() || null,
                is_featured: Boolean(form.is_featured),
                is_active: Boolean(form.is_active),
            };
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
            name: t("التصنيف / الملكية", "Kind / Ownership", "Type / Statut"),
            selector: (r) =>
                [FACILITY_LABELS[r.facility_kind], OWNERSHIP_LABELS[r.ownership_type]]
                    .filter(Boolean)
                    .join(" • ") || "—",
            width: "145px",
            wrap: true,
        },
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
                                نوع الملكية
                                <select
                                    value={form.ownership_type}
                                    onChange={(e) =>
                                        setForm({ ...form, ownership_type: e.target.value })
                                    }
                                >
                                    {OWNERSHIP_OPTIONS.map((o) => (
                                        <option key={o.value} value={o.value}>
                                            {o.label}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                نوع المنشأة
                                <select
                                    value={form.facility_kind}
                                    onChange={(e) =>
                                        setForm({ ...form, facility_kind: e.target.value })
                                    }
                                >
                                    {FACILITY_KIND_OPTIONS.map((o) => (
                                        <option key={o.value} value={o.value}>
                                            {o.label}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                الاعتمادات المهيكلة (مثل JCI, GAHAR, ISO)
                                <input
                                    placeholder="مفصولة بفاصلة: JCI, GAHAR"
                                    value={form.accreditations_text}
                                    onChange={(e) =>
                                        setForm({ ...form, accreditations_text: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                الأقسام الداخلية (مفصولة بفاصلة)
                                <input
                                    placeholder="طوارئ، عناية مركزة، قسطرة قلب..."
                                    value={form.internal_departments_text}
                                    onChange={(e) =>
                                        setForm({ ...form, internal_departments_text: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                التخصص العام
                                <input
                                    placeholder="مثال: جراحة القلب / العظام"
                                    value={form.general_specialty}
                                    onChange={(e) =>
                                        setForm({ ...form, general_specialty: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                التخصص الدقيق
                                <input
                                    placeholder="مثال: قسطرة القلب التداخلية"
                                    value={form.sub_specialty}
                                    onChange={(e) =>
                                        setForm({ ...form, sub_specialty: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                التخصص الأدق
                                <input
                                    placeholder="مثال: تغيير الصمام الأورطي TAVI"
                                    value={form.micro_specialty}
                                    onChange={(e) =>
                                        setForm({ ...form, micro_specialty: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                الدولة
                                <input
                                    value={form.country}
                                    onChange={(e) =>
                                        setForm({ ...form, country: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                المحافظة
                                <input
                                    placeholder="القاهرة / الجيزة / الإسكندرية"
                                    value={form.governorate}
                                    onChange={(e) =>
                                        setForm({ ...form, governorate: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                المركز / الحي
                                <input
                                    value={form.district}
                                    onChange={(e) =>
                                        setForm({ ...form, district: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                القرية (إن وجدت)
                                <input
                                    value={form.village}
                                    onChange={(e) =>
                                        setForm({ ...form, village: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                الشارع
                                <input
                                    value={form.street}
                                    onChange={(e) =>
                                        setForm({ ...form, street: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                رقم المبنى
                                <input
                                    value={form.building_number}
                                    onChange={(e) =>
                                        setForm({ ...form, building_number: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                رابط الخريطة (Google Maps URL)
                                <input
                                    type="url"
                                    placeholder="https://maps.google.com/..."
                                    value={form.map_url}
                                    onChange={(e) =>
                                        setForm({ ...form, map_url: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                شبكات التعاقد التأميني (مفصولة بفاصلة)
                                <input
                                    placeholder="Bupa, Allianz, AXA, MetLife"
                                    value={form.insurance_networks_text}
                                    onChange={(e) =>
                                        setForm({ ...form, insurance_networks_text: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                الموقع المختصر (عربي)
                                <input
                                    value={form.location_ar}
                                    onChange={(e) =>
                                        setForm({ ...form, location_ar: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                الموقع المختصر (EN)
                                <input
                                    value={form.location_en}
                                    onChange={(e) =>
                                        setForm({ ...form, location_en: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                الموقع المختصر (FR)
                                <input
                                    value={form.location_fr || ""}
                                    onChange={(e) =>
                                        setForm({ ...form, location_fr: e.target.value })
                                    }
                                />
                            </label>
                        </div>
                        <div className="grid-2">
                            <label className="checkbox-row">
                                <input
                                    type="checkbox"
                                    checked={Boolean(form.accepts_health_insurance)}
                                    onChange={(e) =>
                                        setForm({ ...form, accepts_health_insurance: e.target.checked })
                                    }
                                />
                                يقبل التأمين الصحي
                            </label>
                            <label className="checkbox-row">
                                <input
                                    type="checkbox"
                                    checked={Boolean(form.accepts_universal_health_insurance)}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            accepts_universal_health_insurance: e.target.checked,
                                        })
                                    }
                                />
                                يقبل التأمين الصحي الشامل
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
