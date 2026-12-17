import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Eye } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";

const CASE_STATUSES = [
    { value: "", label: "كل الحالات" },
    { value: "submitted", label: "تم التقديم" },
    { value: "coordinator_review", label: "مراجعة المنسق" },
    { value: "sent_to_providers", label: "مُرسلة للمستشفيات" },
    { value: "quoted", label: "تم استلام عروض أسعار" },
    { value: "approved", label: "معتمدة من المريض" },
    { value: "visa_flight", label: "تأشيرة وطيران" },
    { value: "in_egypt", label: "داخل مصر (العلاج)" },
    { value: "completed", label: "مكتملة" },
    { value: "cancelled", label: "ملغاة" },
];

const MedicalCases = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState({
        status: "coordinator_review",
        visa_status: "",
        flight_details: "",
        hotel_details: "",
        coordinator_notes: "",
    });
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (statusFilter) params.set("status", statusFilter);
            if (search.trim()) params.set("search", search.trim());
            const qs = params.toString() ? `?${params.toString()}` : "";
            const res = await apiRequest(`/admin/cases${qs}`);
            setItems(res.data || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [statusFilter, search]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const openCase = (row) => {
        setSelected(row);
        setForm({
            status: row.status || "submitted",
            visa_status: row.visa_status || "",
            flight_details: row.flight_details || "",
            hotel_details: row.hotel_details || "",
            coordinator_notes: row.coordinator_notes || "",
        });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!selected) return;
        setSaving(true);
        try {
            await apiRequest(`/admin/cases/${selected.id}`, {
                method: "PATCH",
                body: form,
            });
            toast.success("تم تحديث مسار الحالة الطبية بنجاح.");
            setSelected(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { name: "كود الحالة", selector: (r) => r.case_code, width: "145px" },
        { name: "المريض", selector: (r) => r.patient_name, minWidth: "150px", wrap: true },
        { name: "التخصص", selector: (r) => r.specialty, minWidth: "160px", wrap: true },
        {
            name: "التقدير",
            selector: (r) => `${r.currency || "USD"} ${r.estimated_total || 0}`,
            width: "120px",
        },
        {
            name: "العروض",
            selector: (r) => r.quotations?.length || 0,
            width: "85px",
            center: true,
        },
        {
            name: "المرحلة",
            cell: (r) => <span className={`mt-badge ${r.status}`}>{r.status}</span>,
            width: "135px",
        },
        {
            name: "إدارة",
            cell: (r) => (
                <div className="control">
                    <div className="list-more">
                        <button className="show" title="إدارة الحالة" onClick={() => openCase(r)}>
                            <Eye />
                        </button>
                    </div>
                </div>
            ),
            width: "80px",
        },
    ];

    return (
        <div className="medical-cases-page">
            <div className="head-page">
                <h2>إدارة الحالات وعروض الأسعار ({items.length})</h2>
            </div>

            <div className="mt-filters">
                <input
                    type="text"
                    placeholder="بحث بكود الحالة أو اسم المريض أو التخصص..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    {CASE_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                            {s.label}
                        </option>
                    ))}
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent="لا توجد حالات طبية حالياً"
                    columns={columns}
                    data={items}
                    pagination
                    customStyles={customStyles}
                />
            </div>

            {selected && (
                <PopupModel closePopup={() => setSelected(null)}>
                    <form className="mt-modal-form" onSubmit={handleSave}>
                        <h2>الحالة الطبية {selected.case_code}</h2>
                        <p>
                            <strong>المريض:</strong> {selected.patient_name} ({selected.country || "—"})
                        </p>
                        <p>
                            <strong>التخصص:</strong> {selected.specialty} •{" "}
                            <strong>الإقامة:</strong> {selected.stay_nights} ليالٍ
                        </p>
                        <p>
                            <strong>الملخص الطبي:</strong> {selected.medical_summary}
                        </p>

                        {(selected.quotations || []).length > 0 && (
                            <div className="perm-group">
                                <h4>عروض الأسعار المستلمة ({selected.quotations.length})</h4>
                                {selected.quotations.map((q) => (
                                    <div
                                        key={q.id}
                                        style={{
                                            padding: "8px 0",
                                            borderBottom: "1px solid #e2e8f0",
                                            fontSize: 13,
                                        }}
                                    >
                                        <strong>{q.provider_name}</strong> — {q.procedure_type} |{" "}
                                        <strong>
                                            {q.currency} {q.procedure_cost}
                                        </strong>{" "}
                                        ({q.days_before}+{q.days_during}+{q.days_after} أيام) —{" "}
                                        <span className={`mt-badge ${q.status}`}>{q.status}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="grid-2">
                            <label>
                                مرحلة الرحلة الطبية
                                <select
                                    value={form.status}
                                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                                >
                                    {CASE_STATUSES.filter((s) => s.value).map((s) => (
                                        <option key={s.value} value={s.value}>
                                            {s.label}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                حالة التأشيرة الطبية
                                <input
                                    value={form.visa_status}
                                    placeholder="مثل: قيد الاستخراج / صدرت"
                                    onChange={(e) =>
                                        setForm({ ...form, visa_status: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                تفاصيل الطيران والاستقبال
                                <input
                                    value={form.flight_details}
                                    onChange={(e) =>
                                        setForm({ ...form, flight_details: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                تفاصيل الفندق / الإقامة
                                <input
                                    value={form.hotel_details}
                                    onChange={(e) =>
                                        setForm({ ...form, hotel_details: e.target.value })
                                    }
                                />
                            </label>
                        </div>

                        <label>
                            ملاحظات المنسق العام
                            <textarea
                                value={form.coordinator_notes}
                                onChange={(e) =>
                                    setForm({ ...form, coordinator_notes: e.target.value })
                                }
                            />
                        </label>

                        <button type="submit" disabled={saving}>
                            {saving ? "جاري الحفظ..." : "حفظ التحديث"}
                        </button>
                    </form>
                </PopupModel>
            )}
        </div>
    );
};

export default MedicalCases;
