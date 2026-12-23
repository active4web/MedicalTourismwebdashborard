import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Edit } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";

const CAT_LABELS = {
    procedure: "إجراء طبي",
    hotel: "إقامة فندقية",
    transport: "انتقالات ومطار",
    addon: "خدمات إضافية",
};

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
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyRule);
    const [saving, setSaving] = useState(false);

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
                toast.success("تم تحديث السعر المرجعي للحاسبة.");
            } else {
                await apiRequest("/admin/pricing-rules", {
                    method: "POST",
                    body: payload,
                });
                toast.success("تم إضافة بند التسعير بنجاح.");
            }
            setShowModal(false);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { name: "الفئة", selector: (r) => CAT_LABELS[r.category] || r.category, width: "130px" },
        { name: "البند (عربي)", selector: (r) => r.label_ar, minWidth: "180px", wrap: true },
        { name: "البند (EN)", selector: (r) => r.label_en || "—", minWidth: "150px", wrap: true },
        { name: "البند (FR)", selector: (r) => r.label_fr || "—", minWidth: "150px", wrap: true },
        { name: "السعر المرجعي (USD)", selector: (r) => `$${r.unit_price_usd}`, width: "145px" },
        { name: "وحدة التسعير", selector: (r) => r.unit_type, width: "110px" },
        {
            name: "الحالة",
            cell: (r) => (
                <span className={`mt-badge ${r.is_active ? "active" : "inactive"}`}>
                    {r.is_active ? "مفعّل" : "موقوف"}
                </span>
            ),
            width: "90px",
        },
        {
            name: "تعديل",
            cell: (r) => (
                <div className="control">
                    <div className="list-more">
                        <button className="edit" onClick={() => openEdit(r)}>
                            <Edit />
                        </button>
                    </div>
                </div>
            ),
            width: "80px",
        },
    ];

    return (
        <div className="pricing-rules-page">
            <div className="head-page">
                <h2>أسعار حاسبة الباقة المخصصة ({items.length})</h2>
                <button onClick={openCreate}>إضافة بند تسعير</button>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent="لا توجد قواعد تسعير"
                    columns={columns}
                    data={items}
                    pagination
                    customStyles={customStyles}
                />
            </div>

            {showModal && (
                <PopupModel closePopup={() => setShowModal(false)}>
                    <form className="mt-modal-form" onSubmit={handleSave}>
                        <h2>{editingId ? "تحديث السعر المرجعي" : "إضافة بند تسعير جديد"}</h2>
                        <div className="grid-2">
                            <label>
                                الفئة
                                <select
                                    value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    disabled={Boolean(editingId)}
                                >
                                    <option value="procedure">إجراء طبي (procedure)</option>
                                    <option value="hotel">إقامة فندقية (hotel)</option>
                                    <option value="transport">انتقالات ومطار (transport)</option>
                                    <option value="addon">خدمات إضافية (addon)</option>
                                </select>
                            </label>
                            <label>
                                الكود الفريد (مثل proc_cardio)
                                <input
                                    value={form.code}
                                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                                    disabled={Boolean(editingId)}
                                    required
                                />
                            </label>
                            <label>
                                اسم البند (عربي)
                                <input
                                    value={form.label_ar}
                                    onChange={(e) => setForm({ ...form, label_ar: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                اسم البند (EN)
                                <input
                                    value={form.label_en}
                                    onChange={(e) => setForm({ ...form, label_en: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                اسم البند (FR)
                                <input
                                    value={form.label_fr}
                                    onChange={(e) => setForm({ ...form, label_fr: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                السعر بالدولار (USD)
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
                                وحدة التسعير
                                <select
                                    value={form.unit_type}
                                    onChange={(e) => setForm({ ...form, unit_type: e.target.value })}
                                >
                                    <option value="fixed">مبلغ ثابت (fixed)</option>
                                    <option value="per_night">لكل ليلة (per_night)</option>
                                    <option value="per_person">لكل شخص (per_person)</option>
                                </select>
                            </label>
                        </div>
                        <label className="checkbox-row">
                            <input
                                type="checkbox"
                                checked={form.is_active}
                                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                            />
                            مفعّل داخل حاسبة الموقع
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? "جاري الحفظ..." : "حفظ"}
                        </button>
                    </form>
                </PopupModel>
            )}
        </div>
    );
};

export default PricingRules;
