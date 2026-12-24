import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Plus, Power } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";

const SECTORS = [
    { value: "medical", label: "طبي" },
    { value: "hospitality", label: "فندقي وإقامة" },
    { value: "logistics", label: "لوجستي وانتقالات" },
    { value: "tourism", label: "سياحي" },
    { value: "language", label: "لغوي ومرافقة" },
    { value: "insurance", label: "التأمين والتعاقدات الدولية" },
];

const emptyForm = {
    sector: "medical",
    code: "",
    name_ar: "",
    name_en: "",
    name_fr: "",
    requires_specialty: false,
    requires_license: true,
    sort_order: 20,
};

const ProviderTypes = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sectorFilter, setSectorFilter] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const qs = sectorFilter ? `?sector=${encodeURIComponent(sectorFilter)}` : "";
            const res = await apiRequest(`/admin/provider-types${qs}`);
            setItems(res.data || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [sectorFilter]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleCreate = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await apiRequest("/admin/provider-types", { method: "POST", body: form });
            toast.success("تم إضافة تصنيف مقدم الخدمة بنجاح.");
            setShowModal(false);
            setForm(emptyForm);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = async (id) => {
        try {
            await apiRequest(`/admin/provider-types/${id}/toggle`, { method: "PATCH" });
            toast.success("تم تحديث حالة التصنيف.");
            loadData();
        } catch (err) {
            toast.error(err.message);
        }
    };

    const columns = [
        { name: "الكود", selector: (r) => r.code, width: "160px" },
        { name: "القطاع", selector: (r) => SECTORS.find((s) => s.value === r.sector)?.label || r.sector, width: "130px" },
        { name: "الاسم بالعربية", selector: (r) => r.name_ar, minWidth: "165px", wrap: true },
        { name: "الاسم بالإنجليزية", selector: (r) => r.name_en, minWidth: "165px", wrap: true },
        { name: "تخصص مطلوب", selector: (r) => (r.requires_specialty ? "نعم" : "لا"), width: "110px", center: true },
        { name: "ترخيص مطلوب", selector: (r) => (r.requires_license ? "نعم" : "لا"), width: "110px", center: true },
        {
            name: "الحالة",
            cell: (r) => <span className={`mt-badge ${r.is_active ? "active" : "inactive"}`}>{r.is_active ? "نشط" : "موقوف"}</span>,
            width: "90px",
        },
        {
            name: "تحكم",
            cell: (r) => (
                <button className="show" title="تفعيل / إيقاف" onClick={() => handleToggle(r.id)} style={{ padding: 6, cursor: "pointer" }}>
                    <Power size={16} />
                </button>
            ),
            width: "80px",
        },
    ];

    return (
        <div className="services-page">
            <div className="head-page">
                <h2>تصنيفات وأنواع مقدمي الخدمة ({items.length})</h2>
                <button onClick={() => setShowModal(true)} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Plus size={16} /> إضافة نوع جديد
                </button>
            </div>

            <div className="mt-filters">
                <select value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)}>
                    <option value="">كل القطاعات</option>
                    {SECTORS.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    columns={columns}
                    data={items}
                    pagination
                    customStyles={customStyles}
                    noDataComponent="لا توجد تصنيفات"
                />
            </div>

            {showModal && (
                <PopupModel closePopup={setShowModal}>
                    <form className="mt-modal-form" onSubmit={handleCreate}>
                        <h2>إضافة نوع مقدم خدمة جديد</h2>
                        <div className="grid-2">
                            <label>
                                القطاع
                                <select value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })}>
                                    {SECTORS.map((s) => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                الكود (إنجليزي بدون مسافات)
                                <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. dental_lab" />
                            </label>
                            <label>
                                الاسم بالعربية
                                <input required value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} />
                            </label>
                            <label>
                                الاسم بالإنجليزية
                                <input required value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} />
                            </label>
                            <label>
                                الاسم بالفرنسية
                                <input required value={form.name_fr} onChange={(e) => setForm({ ...form, name_fr: e.target.value })} />
                            </label>
                            <label>
                                الترتيب
                                <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
                            </label>
                        </div>
                        <div style={{ display: "flex", gap: 18, margin: "8px 0" }}>
                            <label className="checkbox-row">
                                <input type="checkbox" checked={form.requires_specialty} onChange={(e) => setForm({ ...form, requires_specialty: e.target.checked })} />
                                يتطلب تحديد تخصص
                            </label>
                            <label className="checkbox-row">
                                <input type="checkbox" checked={form.requires_license} onChange={(e) => setForm({ ...form, requires_license: e.target.checked })} />
                                يتطلب ترخيصًا رسميًا
                            </label>
                        </div>
                        <button type="submit" disabled={saving}>{saving ? "جاري الحفظ..." : "حفظ التصنيف"}</button>
                    </form>
                </PopupModel>
            )}
        </div>
    );
};

export default ProviderTypes;
