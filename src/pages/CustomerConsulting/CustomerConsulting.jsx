import "./CustomerConsulting.scss";
import { Download, Eye, Trash } from "lucide-react";
import { customStyles } from "../../utils/CoustomStyle";
import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { toast } from "react-toastify";
import { apiRequest, downloadProtectedFile } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import SmallLoad from "../../components/SmallLoad/SmallLoad";

const STATUS_OPTIONS = [
    { value: "", label: "كل الحالات" },
    { value: "pending", label: "جديد (Pending)" },
    { value: "reviewing", label: "قيد المراجعة" },
    { value: "scheduled", label: "تمت الجدولة" },
    { value: "completed", label: "مكتمل" },
    { value: "cancelled", label: "ملغي" },
];

const TYPE_OPTIONS = [
    { value: "", label: "كل الأنواع" },
    { value: "consultation", label: "استشارة طبية" },
    { value: "service_inquiry", label: "طلب خدمة" },
    { value: "partner_booking", label: "حجز شريك/مستشفى" },
    { value: "package_booking", label: "حجز باقة" },
    { value: "custom_package", label: "باقة مخصصة" },
];

const CustomerConsulting = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [statusFilter, setStatusFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);
    const [nextStatus, setNextStatus] = useState("pending");
    const [adminNotes, setAdminNotes] = useState("");
    const [saving, setSaving] = useState(false);
    const [page, setPage] = useState(1);
    const perPage = 10;

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ per_page: "50" });
            if (statusFilter) params.set("status", statusFilter);
            if (typeFilter) params.set("type", typeFilter);
            if (search.trim()) params.set("search", search.trim());
            const res = await apiRequest(`/admin/consultations?${params.toString()}`);
            setItems(res.data?.items || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [statusFilter, typeFilter, search]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const openDetails = (row) => {
        setSelected(row);
        setNextStatus(row.status || "pending");
        setAdminNotes(row.admin_notes || "");
    };

    const handleUpdateStatus = async (e) => {
        e.preventDefault();
        if (!selected) return;
        setSaving(true);
        try {
            await apiRequest(`/admin/consultations/${selected.id}/status`, {
                method: "PATCH",
                body: { status: nextStatus, admin_notes: adminNotes },
            });
            toast.success("تم تحديث حالة الاستشارة.");
            setSelected(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDownloadReport = async (row) => {
        try {
            await downloadProtectedFile(
                `/admin/consultations/${row.id}/report`,
                row.medical_report_original_name || `report-${row.id}.pdf`
            );
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("هل تريد حذف هذه الاستشارة؟")) return;
        setBusyId(id);
        try {
            await apiRequest(`/admin/consultations/${id}`, { method: "DELETE" });
            toast.success("تم حذف الاستشارة.");
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const columns = [
        { name: "م", selector: (_, idx) => (page - 1) * perPage + idx + 1, width: "60px" },
        { name: "اسم العميل", selector: (r) => r.full_name, wrap: true },
        { name: "الهاتف", selector: (r) => r.phone, wrap: true },
        { name: "البريد", selector: (r) => r.email, wrap: true },
        { name: "النوع", selector: (r) => r.type, width: "130px" },
        {
            name: "الحالة",
            cell: (r) => <span className={`mt-badge ${r.status}`}>{r.status}</span>,
            width: "110px",
        },
        {
            name: "التحكم",
            cell: (r) => (
                <div className="control">
                    {busyId === r.id ? (
                        <SmallLoad />
                    ) : (
                        <div className="list-more">
                            <button className="show" title="التفاصيل" onClick={() => openDetails(r)}>
                                <Eye />
                            </button>
                            {r.medical_report_path && (
                                <button
                                    className="edit"
                                    title="تحميل التقرير الطبي"
                                    onClick={() => handleDownloadReport(r)}
                                >
                                    <Download />
                                </button>
                            )}
                            <button className="del" title="حذف" onClick={() => handleDelete(r.id)}>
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
        <div className="customer-consulting">
            <div className="head-page">
                <h2>استشارات وطلبات العملاء ({items.length})</h2>
            </div>

            <div className="mt-filters">
                <input
                    type="text"
                    placeholder="بحث بالاسم أو الهاتف أو البريد..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    {STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </select>
                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                    {TYPE_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent="لا توجد استشارات متاحة حالياً"
                    columns={columns}
                    data={items}
                    pagination
                    paginationPerPage={perPage}
                    customStyles={customStyles}
                    onChangePage={setPage}
                />
            </div>

            {selected && (
                <PopupModel closePopup={() => setSelected(null)}>
                    <form className="mt-modal-form" onSubmit={handleUpdateStatus}>
                        <h2>تفاصيل الاستشارة #{selected.id}</h2>
                        <p>
                            <strong>العميل:</strong> {selected.full_name} ({selected.country || "—"})
                        </p>
                        <p>
                            <strong>التواصل:</strong> {selected.phone} — {selected.email}
                        </p>
                        <p>
                            <strong>المصدر:</strong> {selected.source} | <strong>النوع:</strong>{" "}
                            {selected.type}
                        </p>
                        <p>
                            <strong>الرسالة:</strong> {selected.message}
                        </p>
                        {selected.details && (
                            <p style={{ fontSize: 12, color: "#475569" }}>
                                <strong>تفاصيل إضافية:</strong>{" "}
                                {JSON.stringify(selected.details)}
                            </p>
                        )}
                        <label>
                            تحديث الحالة
                            <select
                                value={nextStatus}
                                onChange={(e) => setNextStatus(e.target.value)}
                            >
                                {STATUS_OPTIONS.filter((o) => o.value).map((o) => (
                                    <option key={o.value} value={o.value}>
                                        {o.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            ملاحظات الفريق الطبي / الإداري
                            <textarea
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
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

export default CustomerConsulting;
