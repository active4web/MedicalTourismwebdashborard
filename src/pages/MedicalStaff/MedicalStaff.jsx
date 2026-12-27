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

const ROLE_CATEGORIES = [
    { value: "expert", ar: "خبير", en: "Expert", fr: "Expert" },
    { value: "consultant", ar: "استشاري", en: "Consultant", fr: "Consultant" },
    { value: "specialist", ar: "أخصائي", en: "Specialist", fr: "Spécialiste" },
    { value: "general_practitioner", ar: "ممارس عام", en: "General Practitioner", fr: "Médecin généraliste" },
    { value: "intern", ar: "طبيب امتياز", en: "Intern", fr: "Interne" },
    { value: "technician", ar: "فني طبي", en: "Medical Technician", fr: "Technicien médical" },
    { value: "nursing", ar: "تمريض", en: "Nursing", fr: "Infirmier(ère)" },
    { value: "biomedical_engineer", ar: "مهندس أجهزة طبية", en: "Biomedical Engineer", fr: "Ingénieur biomédical" },
    { value: "administrative", ar: "وظيفة إدارية طبية", en: "Medical Administration", fr: "Administration médicale" },
];

const emptyForm = {
    partner_id: "",
    name_ar: "",
    name_en: "",
    name_fr: "",
    role_category: "consultant",
    administrative_title_ar: "",
    administrative_title_en: "",
    administrative_title_fr: "",
    academic_degree_ar: "",
    academic_degree_en: "",
    academic_degree_fr: "",
    is_independent: false,
    specialties_text: "",
    featured_case_types_text: "",
    country: "Egypt",
    governorate: "",
    district: "",
    village: "",
    street: "",
    building_number: "",
    map_url: "",
    languages_text: "ar, en",
    experience_years: "",
    successful_procedures_count: "",
    recommendation_rate: "",
    platform_rating: "",
    telemedicine_enabled: true,
    consultation_price: "",
    pricing_unit: "per_session",
    photo_url: "",
    video_url: "",
    bio_ar: "",
    bio_en: "",
    bio_fr: "",
    is_active: true,
};

const MedicalStaff = () => {
    const { t, lang } = useDashboardLang();
    const [items, setItems] = useState([]);
    const [partners, setPartners] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [showPopup, setShowPopup] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
            const [res, pRes] = await Promise.all([
                apiRequest(`/admin/medical-staff${qs}`),
                apiRequest("/admin/partners").catch(() => ({ data: [] })),
            ]);
            setItems(res.data || []);
            setPartners(pRes.data || []);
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
        setForm(emptyForm);
        setShowPopup(true);
    };

    const openEdit = (row) => {
        setEditingId(row.id);
        setForm({
            partner_id: row.partner_id ? String(row.partner_id) : "",
            name_ar: row.name_ar || "",
            name_en: row.name_en || "",
            name_fr: row.name_fr || "",
            role_category: row.role_category || "consultant",
            administrative_title_ar: row.administrative_title_ar || "",
            administrative_title_en: row.administrative_title_en || "",
            administrative_title_fr: row.administrative_title_fr || "",
            academic_degree_ar: row.academic_degree_ar || "",
            academic_degree_en: row.academic_degree_en || "",
            academic_degree_fr: row.academic_degree_fr || "",
            is_independent: Boolean(row.is_independent),
            specialties_text: Array.isArray(row.specialties) ? row.specialties.join(", ") : "",
            featured_case_types_text: Array.isArray(row.featured_case_types) ? row.featured_case_types.join(", ") : "",
            country: row.country || "Egypt",
            governorate: row.governorate || "",
            district: row.district || "",
            village: row.village || "",
            street: row.street || "",
            building_number: row.building_number || "",
            map_url: row.map_url || "",
            languages_text: Array.isArray(row.languages) ? row.languages.join(", ") : "",
            experience_years: row.experience_years ?? "",
            successful_procedures_count: row.successful_procedures_count ?? "",
            recommendation_rate: row.recommendation_rate ?? "",
            platform_rating: row.platform_rating ?? "",
            telemedicine_enabled: Boolean(row.telemedicine_enabled),
            consultation_price: row.consultation_price ?? "",
            pricing_unit: row.pricing_unit || "per_session",
            photo_url: row.photo_url || "",
            video_url: row.video_url || "",
            bio_ar: row.bio_ar || "",
            bio_en: row.bio_en || "",
            bio_fr: row.bio_fr || "",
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
                partner_id: form.partner_id ? Number(form.partner_id) : null,
                name_ar: form.name_ar.trim(),
                name_en: form.name_en.trim(),
                name_fr: form.name_fr.trim(),
                role_category: form.role_category,
                administrative_title_ar: form.administrative_title_ar.trim() || null,
                administrative_title_en: form.administrative_title_en.trim() || null,
                administrative_title_fr: form.administrative_title_fr.trim() || null,
                academic_degree_ar: form.academic_degree_ar.trim() || null,
                academic_degree_en: form.academic_degree_en.trim() || null,
                academic_degree_fr: form.academic_degree_fr.trim() || null,
                is_independent: Boolean(form.is_independent),
                specialties: splitCsv(form.specialties_text),
                featured_case_types: splitCsv(form.featured_case_types_text),
                country: form.country.trim() || "Egypt",
                governorate: form.governorate.trim() || null,
                district: form.district.trim() || null,
                village: form.village.trim() || null,
                street: form.street.trim() || null,
                building_number: form.building_number.trim() || null,
                map_url: form.map_url.trim() || null,
                languages: splitCsv(form.languages_text),
                experience_years: form.experience_years === "" ? null : Number(form.experience_years),
                successful_procedures_count:
                    form.successful_procedures_count === "" ? 0 : Number(form.successful_procedures_count),
                recommendation_rate: form.recommendation_rate === "" ? null : Number(form.recommendation_rate),
                platform_rating: form.platform_rating === "" ? null : Number(form.platform_rating),
                telemedicine_enabled: Boolean(form.telemedicine_enabled),
                consultation_price: form.consultation_price === "" ? null : Number(form.consultation_price),
                pricing_unit: form.pricing_unit,
                photo_url: form.photo_url.trim() || null,
                video_url: form.video_url.trim() || null,
                bio_ar: form.bio_ar.trim() || null,
                bio_en: form.bio_en.trim() || null,
                bio_fr: form.bio_fr.trim() || null,
                is_active: Boolean(form.is_active),
            };
            if (editingId) {
                await apiRequest(`/admin/medical-staff/${editingId}`, { method: "PUT", body: payload });
                toast.success(t("تم تحديث بيانات الكادر الطبي.", "Medical staff updated.", "Profil mis à jour."));
            } else {
                await apiRequest("/admin/medical-staff", { method: "POST", body: payload });
                toast.success(t("تم إضافة الكادر الطبي بنجاح.", "Medical staff created.", "Profil créé avec succès."));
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
            await apiRequest(`/admin/medical-staff/${id}/toggle`, { method: "PATCH" });
            toast.success(t("تم تحديث الحالة.", "Status updated.", "Statut mis à jour."));
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTargetId) return;
        setBusyId(deleteTargetId);
        try {
            await apiRequest(`/admin/medical-staff/${deleteTargetId}`, { method: "DELETE" });
            toast.success(t("تم حذف السجل.", "Record deleted.", "Supprimé."));
            setDeleteTargetId(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const roleLabel = (code) => {
        const opt = ROLE_CATEGORIES.find((r) => r.value === code);
        if (!opt) return code || "—";
        return lang === "en" ? opt.en : lang === "fr" ? opt.fr : opt.ar;
    };

    const columns = [
        {
            name: t("الاسم", "Name", "Nom"),
            selector: (r) => (lang === "en" ? r.name_en || r.name_ar : lang === "fr" ? r.name_fr || r.name_en : r.name_ar),
            wrap: true,
        },
        { name: t("الفئة / المستوى", "Role / Level", "Niveau"), selector: (r) => roleLabel(r.role_category), width: "145px" },
        {
            name: t("طبيب حر / المنشأة", "Independent / Facility", "Indépendant / Étab."),
            selector: (r) => (r.is_independent ? t("طبيب حر", "Independent", "Indépendant") : r.partner?.name_ar || "—"),
            wrap: true,
        },
        { name: t("المحافظة", "Governorate", "Gouvernorat"), selector: (r) => r.governorate || r.country || "—", width: "120px" },
        {
            name: t("تطبيب عن بُعد", "Telemedicine", "Télémédecine"),
            selector: (r) => (r.telemedicine_enabled ? t("متاح", "Yes", "Oui") : t("لا", "No", "Non")),
            width: "105px",
        },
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
                    {busyId === r.id ? (
                        <SmallLoad />
                    ) : (
                        <div className="list-more">
                            <button className="show" onClick={() => handleToggle(r.id)}>
                                <Power />
                            </button>
                            <button className="edit" onClick={() => openEdit(r)}>
                                <Edit />
                            </button>
                            <button className="del" onClick={() => setDeleteTargetId(r.id)}>
                                <Trash />
                            </button>
                        </div>
                    )}
                </div>
            ),
            width: "145px",
        },
    ];

    return (
        <div className="medical-staff-page">
            <div className="head-page">
                <h2>
                    {t("القوى البشرية الطبية والأطباء", "Medical Staff & Doctors", "Personnel Médical & Médecins")} (
                    {items.length})
                </h2>
                <button onClick={openCreate}>
                    {t("إضافة طبيب / كادر طبي", "Add Medical Staff", "Ajouter un praticien")}
                </button>
            </div>

            <div className="mt-filters">
                <input
                    type="text"
                    placeholder={t("بحث بالاسم...", "Search by name...", "Rechercher par nom...")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent={t("لا توجد سجلات قوى بشرية طبية بعد", "No medical staff records yet", "Aucun praticien enregistré")}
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
                                ? t("تعديل بيانات الكادر الطبي", "Edit Medical Staff", "Modifier le praticien")
                                : t("إضافة كادر طبي جديد", "Add Medical Staff", "Nouveau praticien")}
                        </h2>
                        <div className="grid-2">
                            <label>
                                الاسم (عربي) *
                                <input value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} required />
                            </label>
                            <label>
                                Name (EN) *
                                <input value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} required />
                            </label>
                            <label>
                                Nom (FR) *
                                <input value={form.name_fr} onChange={(e) => setForm({ ...form, name_fr: e.target.value })} required />
                            </label>
                            <label>
                                الفئة / المستوى الطبي
                                <select value={form.role_category} onChange={(e) => setForm({ ...form, role_category: e.target.value })}>
                                    {ROLE_CATEGORIES.map((r) => (
                                        <option key={r.value} value={r.value}>
                                            {r.ar} ({r.en})
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                المنشأة / العيادة المرتبطة (اختياري)
                                <select value={form.partner_id} onChange={(e) => setForm({ ...form, partner_id: e.target.value })}>
                                    <option value="">— مستقل / غير مرتبط بمنشأة —</option>
                                    {partners.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name_ar}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                الدرجة العلمية (عربي)
                                <input placeholder="أستاذ دكتور / دكتوراه / ماجستير" value={form.academic_degree_ar} onChange={(e) => setForm({ ...form, academic_degree_ar: e.target.value })} />
                            </label>
                            <label>
                                Academic Degree (EN)
                                <input value={form.academic_degree_en} onChange={(e) => setForm({ ...form, academic_degree_en: e.target.value })} />
                            </label>
                            <label>
                                Diplôme (FR)
                                <input value={form.academic_degree_fr} onChange={(e) => setForm({ ...form, academic_degree_fr: e.target.value })} />
                            </label>
                            <label>
                                الوظيفة الإدارية (عربي)
                                <input placeholder="رئيس قسم / مدير طبي..." value={form.administrative_title_ar} onChange={(e) => setForm({ ...form, administrative_title_ar: e.target.value })} />
                            </label>
                            <label>
                                Administrative Title (EN)
                                <input value={form.administrative_title_en} onChange={(e) => setForm({ ...form, administrative_title_en: e.target.value })} />
                            </label>
                            <label>
                                Fonction administrative (FR)
                                <input value={form.administrative_title_fr} onChange={(e) => setForm({ ...form, administrative_title_fr: e.target.value })} />
                            </label>
                            <label>
                                التخصصات المتعددة (مفصولة بفاصلة)
                                <input placeholder="جراحة قلب، قسطرة، صمامات" value={form.specialties_text} onChange={(e) => setForm({ ...form, specialties_text: e.target.value })} />
                            </label>
                            <label>
                                أنواع الحالات المتميز بها (مفصولة بفاصلة)
                                <input placeholder="تغيير صمام أورطي، جراحة مناظير..." value={form.featured_case_types_text} onChange={(e) => setForm({ ...form, featured_case_types_text: e.target.value })} />
                            </label>
                            <label>
                                اللغات (مفصولة بفاصلة)
                                <input placeholder="ar, en, fr" value={form.languages_text} onChange={(e) => setForm({ ...form, languages_text: e.target.value })} />
                            </label>
                            <label>
                                الدولة
                                <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
                            </label>
                            <label>
                                المحافظة
                                <input value={form.governorate} onChange={(e) => setForm({ ...form, governorate: e.target.value })} />
                            </label>
                            <label>
                                المركز / الحي
                                <input value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
                            </label>
                            <label>
                                القرية
                                <input value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} />
                            </label>
                            <label>
                                الشارع
                                <input value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} />
                            </label>
                            <label>
                                رقم المبنى
                                <input value={form.building_number} onChange={(e) => setForm({ ...form, building_number: e.target.value })} />
                            </label>
                            <label>
                                رابط الخريطة (Maps URL)
                                <input type="url" value={form.map_url} onChange={(e) => setForm({ ...form, map_url: e.target.value })} />
                            </label>
                            <label>
                                سنوات الخبرة
                                <input type="number" min="0" value={form.experience_years} onChange={(e) => setForm({ ...form, experience_years: e.target.value })} />
                            </label>
                            <label>
                                عدد العمليات الناجحة
                                <input type="number" min="0" value={form.successful_procedures_count} onChange={(e) => setForm({ ...form, successful_procedures_count: e.target.value })} />
                            </label>
                            <label>
                                نسبة التوصية (%)
                                <input type="number" min="0" max="100" step="0.1" value={form.recommendation_rate} onChange={(e) => setForm({ ...form, recommendation_rate: e.target.value })} />
                            </label>
                            <label>
                                تقييم المنصة (0-5)
                                <input type="number" min="0" max="5" step="0.1" value={form.platform_rating} onChange={(e) => setForm({ ...form, platform_rating: e.target.value })} />
                            </label>
                            <label>
                                سعر الاستشارة (USD)
                                <input type="number" min="0" step="1" value={form.consultation_price} onChange={(e) => setForm({ ...form, consultation_price: e.target.value })} />
                            </label>
                            <label>
                                وحدة التسعير
                                <select value={form.pricing_unit} onChange={(e) => setForm({ ...form, pricing_unit: e.target.value })}>
                                    <option value="per_session">لكل جلسة (per_session)</option>
                                    <option value="per_minute">لكل دقيقة (per_minute)</option>
                                </select>
                            </label>
                            <label>
                                رابط الصورة الشخصية
                                <input type="url" value={form.photo_url} onChange={(e) => setForm({ ...form, photo_url: e.target.value })} />
                            </label>
                            <label>
                                رابط الفيديو التعريفي
                                <input type="url" value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} />
                            </label>
                        </div>
                        <label>
                            نبذة تعريفية (عربي)
                            <textarea rows={2} value={form.bio_ar} onChange={(e) => setForm({ ...form, bio_ar: e.target.value })} />
                        </label>
                        <label>
                            Bio (EN)
                            <textarea rows={2} value={form.bio_en} onChange={(e) => setForm({ ...form, bio_en: e.target.value })} />
                        </label>
                        <label>
                            Biographie (FR)
                            <textarea rows={2} value={form.bio_fr} onChange={(e) => setForm({ ...form, bio_fr: e.target.value })} />
                        </label>
                        <div className="grid-2">
                            <label className="checkbox-row">
                                <input type="checkbox" checked={form.is_independent} onChange={(e) => setForm({ ...form, is_independent: e.target.checked })} />
                                طبيب حر / ممارس مستقل
                            </label>
                            <label className="checkbox-row">
                                <input type="checkbox" checked={form.telemedicine_enabled} onChange={(e) => setForm({ ...form, telemedicine_enabled: e.target.checked })} />
                                متاح للتطبيب عن بُعد
                            </label>
                        </div>
                        <label className="checkbox-row">
                            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                            مفعّل للعرض في صفحة القوى البشرية
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? "جاري الحفظ..." : "حفظ"}
                        </button>
                    </form>
                </PopupModel>
            )}

            <ConfirmDialog
                open={Boolean(deleteTargetId)}
                title={t("تأكيد حذف السجل", "Confirm Delete", "Confirmer la suppression")}
                message={t("هل أنت متأكد من حذف هذا السجل نهائياً؟", "Delete this record permanently?", "Supprimer définitivement ce profil ?")}
                busy={busyId === deleteTargetId}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTargetId(null)}
            />
        </div>
    );
};

export default MedicalStaff;
