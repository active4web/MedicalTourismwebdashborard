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

const PricingRules = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);
    const [price, setPrice] = useState("");
    const [labelAr, setLabelAr] = useState("");
    const [isActive, setIsActive] = useState(true);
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

    const openEdit = (row) => {
        setEditing(row);
        setPrice(String(row.unit_price_usd));
        setLabelAr(row.label_ar);
        setIsActive(Boolean(row.is_active));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!editing) return;
        setSaving(true);
        try {
            await apiRequest(`/admin/pricing-rules/${editing.id}`, {
                method: "PUT",
                body: {
                    label_ar: labelAr,
                    unit_price_usd: Number(price),
                    is_active: isActive,
                },
            });
            toast.success("تم تحديث السعر المرجعي للحاسبة.");
            setEditing(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { name: "الفئة", selector: (r) => CAT_LABELS[r.category] || r.category, width: "130px" },
        { name: "البند (عربي)", selector: (r) => r.label_ar, minWidth: "210px", wrap: true },
        { name: "السعر المرجعي (USD)", selector: (r) => `$${r.unit_price_usd}`, width: "155px" },
        { name: "وحدة التسعير", selector: (r) => r.unit_type, width: "120px" },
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

            {editing && (
                <PopupModel closePopup={() => setEditing(null)}>
                    <form className="mt-modal-form" onSubmit={handleSave}>
                        <h2>تحديث السعر المرجعي</h2>
                        <label>
                            اسم البند (عربي)
                            <input
                                value={labelAr}
                                onChange={(e) => setLabelAr(e.target.value)}
                                required
                            />
                        </label>
                        <label>
                            السعر بالدولار (USD)
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                required
                            />
                        </label>
                        <label className="checkbox-row">
                            <input
                                type="checkbox"
                                checked={isActive}
                                onChange={(e) => setIsActive(e.target.checked)}
                            />
                            مفعّل داخل حاسبة الموقع
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? "جاري الحفظ..." : "حفظ السعر"}
                        </button>
                    </form>
                </PopupModel>
            )}
        </div>
    );
};

export default PricingRules;
