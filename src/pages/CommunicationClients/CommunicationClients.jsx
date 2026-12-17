import "./CommunicationClients.scss";
import { Eye, Trash } from "lucide-react";
import { customStyles } from "../../utils/CoustomStyle";
import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { toast } from "react-toastify";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import SmallLoad from "../../components/SmallLoad/SmallLoad";

const CommunicationClients = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [statusFilter, setStatusFilter] = useState("");
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);
    const [nextStatus, setNextStatus] = useState("read");
    const [adminNotes, setAdminNotes] = useState("");
    const [saving, setSaving] = useState(false);
    const [page, setPage] = useState(1);
    const perPage = 10;

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (statusFilter) params.set("status", statusFilter);
            if (search.trim()) params.set("search", search.trim());
            const qs = params.toString() ? `?${params.toString()}` : "";
            const res = await apiRequest(`/admin/messages${qs}`);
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

    const openDetails = (row) => {
        setSelected(row);
        setNextStatus(row.status === "new" ? "read" : row.status);
        setAdminNotes(row.admin_notes || "");
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        if (!selected) return;
        setSaving(true);
        try {
            await apiRequest(`/admin/messages/${selected.id}/status`, {
                method: "PATCH",
                body: { status: nextStatus, admin_notes: adminNotes },
            });
            toast.success("تم تحديث حالة الرسالة.");
            setSelected(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("حذف رسالة التواصل؟")) return;
        setBusyId(id);
        try {
            await apiRequest(`/admin/messages/${id}`, { method: "DELETE" });
            toast.success("تم حذف الرسالة.");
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
        { name: "رقم الهاتف", selector: (r) => r.phone || "—", wrap: true },
        { name: "البريد الإلكتروني", selector: (r) => r.email, wrap: true },
        { name: "الموضوع", selector: (r) => r.subject || "—", wrap: true },
        {
            name: "الحالة",
            cell: (r) => <span className={`mt-badge ${r.status}`}>{r.status}</span>,
            width: "100px",
        },
        {
            name: "التحكم",
            cell: (r) => (
                <div className="control">
                    {busyId === r.id ? (
                        <SmallLoad />
                    ) : (
                        <div className="list-more">
                            <button className="show" onClick={() => openDetails(r)}>
                                <Eye />
                            </button>
                            <button className="del" onClick={() => handleDelete(r.id)}>
                                <Trash />
                            </button>
                        </div>
                    )}
                </div>
            ),
            width: "120px",
        },
    ];

    return (
        <div className="communication-clients">
            <div className="head-page">
                <h2>رسائل التواصل ({items.length})</h2>
            </div>

            <div className="mt-filters">
                <input
                    type="text"
                    placeholder="بحث بالاسم أو البريد أو الموضوع..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">كل الحالات</option>
                    <option value="new">جديدة (new)</option>
                    <option value="read">مقروءة (read)</option>
                    <option value="replied">تم الرد (replied)</option>
                    <option value="archived">مؤرشفة (archived)</option>
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent="لا توجد رسائل متاحة حالياً"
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
                    <form className="mt-modal-form" onSubmit={handleUpdate}>
                        <h2>رسالة من {selected.full_name}</h2>
                        <p>
                            <strong>البريد:</strong> {selected.email} | <strong>الهاتف:</strong>{" "}
                            {selected.phone || "—"}
                        </p>
                        <p>
                            <strong>الموضوع:</strong> {selected.subject || "—"}
                        </p>
                        <p>
                            <strong>الرسالة:</strong> {selected.message}
                        </p>
                        <label>
                            الحالة
                            <select
                                value={nextStatus}
                                onChange={(e) => setNextStatus(e.target.value)}
                            >
                                <option value="new">جديدة</option>
                                <option value="read">مقروءة</option>
                                <option value="replied">تم الرد</option>
                                <option value="archived">مؤرشفة</option>
                            </select>
                        </label>
                        <label>
                            ملاحظات الإدارة
                            <textarea
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                            />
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

export default CommunicationClients;
