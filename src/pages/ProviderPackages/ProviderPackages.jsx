import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { CheckCircle, Eye, XCircle } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";

const ProviderPackages = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");
    const [selected, setSelected] = useState(null);
    const [adminNotes, setAdminNotes] = useState("");
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
            const res = await apiRequest(`/admin/provider-packages${qs}`);
            setItems(res.data || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const review = async (id, status, notes = "") => {
        if (status === "rejected" && !notes.trim()) {
            toast.error("برجاء كتابة سبب الرفض في الملاحظات.");
            return;
        }
        setSaving(true);
        try {
            await apiRequest(`/admin/provider-packages/${id}/review`, {
                method: "PATCH",
                body: { status, admin_notes: notes },
            });
            toast.success(status === "approved" ? "تم اعتماد الباقة ونشرها." : "تم تحديث حالة الباقة.");
            setSelected(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { name: "عنوان الباقة", selector: (r) => r.title_ar || r.title_en, minWidth: "180px", wrap: true },
        { name: "مقدم الخدمة", selector: (r) => r.application?.organization_name || r.provider?.name || "—", minWidth: "160px", wrap: true },
        { name: "السعر", selector: (r) => `${r.currency} ${r.price}`, width: "110px" },
        { name: "المدة / الإقامة", selector: (r) => `${r.procedure_duration_days} يوم / ${r.stay_nights} ليالي`, width: "135px" },
        {
            name: "الحالة",
            cell: (r) => (
                <span className={`mt-badge ${r.status === "approved" ? "active" : r.status === "rejected" ? "inactive" : "pending"}`}>
                    {r.status}
                </span>
            ),
            width: "125px",
        },
        {
            name: "مراجعة",
            cell: (r) => (
                <div className="control">
                    <div className="list-more">
                        <button
                            className="show"
                            title="تفاصيل ومراجعة"
                            onClick={() => {
                                setSelected(r);
                                setAdminNotes(r.admin_notes || "");
                            }}
                        >
                            <Eye />
                        </button>
                        <button className="edit" title="اعتماد" onClick={() => review(r.id, "approved", "معتمدة للنشر")}>
                            <CheckCircle />
                        </button>
                        <button
                            className="del"
                            title="رفض"
                            onClick={() => {
                                setSelected(r);
                                setAdminNotes(r.admin_notes || "");
                            }}
                        >
                            <XCircle />
                        </button>
                    </div>
                </div>
            ),
            width: "130px",
        },
    ];

    return (
        <div className="services-page">
            <div className="head-page">
                <h2>اعتماد باقات وأسعار مقدمي الخدمة ({items.length})</h2>
            </div>

            <div className="mt-filters">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">كل الحالات</option>
                    <option value="pending_approval">بانتظار الاعتماد</option>
                    <option value="approved">معتمدة ومنشورة</option>
                    <option value="rejected">مرفوضة</option>
                    <option value="paused">موقوفة مؤقتًا</option>
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    columns={columns}
                    data={items}
                    pagination
                    customStyles={customStyles}
                    noDataComponent="لا توجد باقات مقدمي خدمة للمراجعة حالياً."
                />
            </div>

            {selected && (
                <PopupModel closePopup={() => setSelected(null)}>
                    <div className="mt-modal-form">
                        <h2>مراجعة باقة: {selected.title_ar}</h2>
                        <p><strong>مقدم الخدمة:</strong> {selected.application?.organization_name} | <strong>السعر:</strong> {selected.currency} {selected.price}</p>
                        <p><strong>يشمل:</strong> {(selected.inclusions || []).join(" • ") || "—"}</p>
                        <p><strong>لا يشمل:</strong> {(selected.exclusions || []).join(" • ") || "—"}</p>
                        <p><strong>الإلغاء والاسترداد:</strong> {selected.cancellation_policy || "—"} / {selected.refund_policy || "—"}</p>
                        <label>
                            ملاحظات الاعتماد / سبب الرفض
                            <textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
                        </label>
                        <div style={{ display: "flex", gap: 10 }}>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => review(selected.id, "approved", adminNotes)}
                                style={{ flex: 1, padding: 10, background: "#16a34a", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                            >
                                اعتماد ونشر
                            </button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => review(selected.id, "rejected", adminNotes)}
                                style={{ flex: 1, padding: 10, background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                            >
                                رفض مع سبب
                            </button>
                        </div>
                    </div>
                </PopupModel>
            )}
        </div>
    );
};

export default ProviderPackages;
