import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { CheckCircle, Eye, XCircle } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";

const SECTORS = {
    medical: "طبي (مستشفى/مركز)",
    hospitality: "فندقي وإقامة",
    logistics: "لوجستي وانتقالات",
    tourism: "سياحي وترفيهي",
    language: "ترجمة ومرافقة لغوية",
};

const ProviderApprovals = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sectorFilter, setSectorFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [selected, setSelected] = useState(null);
    const [reviewNotes, setReviewNotes] = useState("");
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (sectorFilter) params.set("sector", sectorFilter);
            if (statusFilter) params.set("status", statusFilter);
            const qs = params.toString() ? `?${params.toString()}` : "";
            const res = await apiRequest(`/admin/provider-applications${qs}`);
            setItems(res.data || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [sectorFilter, statusFilter]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const review = async (id, status, notes = "") => {
        setSaving(true);
        try {
            await apiRequest(`/admin/provider-applications/${id}/review`, {
                method: "PATCH",
                body: { status, review_notes: notes },
            });
            toast.success(status === "approved" ? "تم اعتماد مقدم الخدمة." : "تم تحديث حالة الطلب.");
            setSelected(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { name: "المؤسسة / المزود", selector: (r) => r.organization_name, minWidth: "170px", wrap: true },
        { name: "القطاع", selector: (r) => SECTORS[r.sector] || r.sector, minWidth: "145px", wrap: true },
        { name: "المدينة / التصنيف", selector: (r) => `${r.city || "—"} ${r.medical_tier ? `(${r.medical_tier})` : ""}`, minWidth: "130px" },
        { name: "رقم الترخيص", selector: (r) => r.license_number || "—", width: "140px" },
        {
            name: "الحالة",
            cell: (r) => (
                <span className={`mt-badge ${r.status === "approved" ? "active" : r.status === "rejected" ? "inactive" : "pending"}`}>
                    {r.status}
                </span>
            ),
            width: "100px",
        },
        {
            name: "مراجعة الجودة",
            cell: (r) => (
                <div className="control">
                    <div className="list-more">
                        <button
                            className="show"
                            title="عرض"
                            onClick={() => {
                                setSelected(r);
                                setReviewNotes(r.review_notes || "");
                            }}
                        >
                            <Eye />
                        </button>
                        <button
                            className="edit"
                            title="اعتماد"
                            onClick={() => review(r.id, "approved", "تم اعتماد التراخيص")}
                        >
                            <CheckCircle />
                        </button>
                        <button
                            className="del"
                            title="رفض"
                            onClick={() => review(r.id, "rejected", "مطلوب استكمال التراخيص")}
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
        <div className="provider-approvals-page">
            <div className="head-page">
                <h2>اعتماد مقدمي الخدمات (5 قطاعات) ({items.length})</h2>
            </div>

            <div className="mt-filters">
                <select value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)}>
                    <option value="">كل القطاعات</option>
                    {Object.entries(SECTORS).map(([k, v]) => (
                        <option key={k} value={k}>
                            {v}
                        </option>
                    ))}
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">كل الحالات</option>
                    <option value="pending">بانتظار المراجعة</option>
                    <option value="approved">معتمد</option>
                    <option value="rejected">مرفوض</option>
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent="لا توجد طلبات اعتماد حالياً"
                    columns={columns}
                    data={items}
                    pagination
                    customStyles={customStyles}
                />
            </div>

            {selected && (
                <PopupModel closePopup={() => setSelected(null)}>
                    <div className="mt-modal-form">
                        <h2>مراجعة طلب اعتماد: {selected.organization_name}</h2>
                        <p>
                            <strong>القطاع:</strong> {SECTORS[selected.sector] || selected.sector} |{" "}
                            <strong>الترخيص:</strong> {selected.license_number || "—"}
                        </p>
                        <p>
                            <strong>التخصص:</strong> {selected.specialty || "—"} |{" "}
                            <strong>المستوى الطبي:</strong> {selected.medical_tier || "—"} |{" "}
                            <strong>فندقي:</strong> {selected.hotel_stars || "—"} نجوم
                        </p>
                        <p>
                            <strong>نبذة:</strong> {selected.about || "—"}
                        </p>
                        <label>
                            ملاحظات لجنة الجودة
                            <textarea
                                value={reviewNotes}
                                onChange={(e) => setReviewNotes(e.target.value)}
                            />
                        </label>
                        <div style={{ display: "flex", gap: 10 }}>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => review(selected.id, "approved", reviewNotes)}
                                style={{
                                    flex: 1,
                                    padding: "10px",
                                    background: "#16a34a",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: 8,
                                    cursor: "pointer",
                                    fontWeight: 700,
                                }}
                            >
                                اعتماد المزود
                            </button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => review(selected.id, "rejected", reviewNotes)}
                                style={{
                                    flex: 1,
                                    padding: "10px",
                                    background: "#dc2626",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: 8,
                                    cursor: "pointer",
                                    fontWeight: 700,
                                }}
                            >
                                رفض / طلب استكمال
                            </button>
                        </div>
                    </div>
                </PopupModel>
            )}
        </div>
    );
};

export default ProviderApprovals;
