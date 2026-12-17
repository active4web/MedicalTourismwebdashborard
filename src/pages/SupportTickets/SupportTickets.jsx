import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { MessageSquare } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";

const SupportTickets = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");
    const [selected, setSelected] = useState(null);
    const [replyForm, setReplyForm] = useState({ status: "in_progress", admin_reply: "" });
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
            const res = await apiRequest(`/admin/support-tickets${qs}`);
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

    const handleReply = async (e) => {
        e.preventDefault();
        if (!selected) return;
        setSaving(true);
        try {
            await apiRequest(`/admin/support-tickets/${selected.id}`, {
                method: "PATCH",
                body: replyForm,
            });
            toast.success("تم إرسال رد الدعم وتحديث التذكرة.");
            setSelected(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { name: "الكود", selector: (r) => r.ticket_code, width: "140px" },
        { name: "مقدم التذكرة", selector: (r) => r.user?.organization_name || r.user?.name || "—", minWidth: "150px", wrap: true },
        { name: "التصنيف", selector: (r) => r.category, width: "105px" },
        { name: "الموضوع", selector: (r) => r.subject, minWidth: "180px", wrap: true },
        { name: "الحالة", cell: (r) => <span className={`mt-badge ${r.status === "resolved" || r.status === "closed" ? "active" : "pending"}`}>{r.status}</span>, width: "110px" },
        {
            name: "رد",
            cell: (r) => (
                <button
                    className="edit"
                    title="الرد على التذكرة"
                    onClick={() => {
                        setSelected(r);
                        setReplyForm({ status: r.status === "open" ? "in_progress" : r.status, admin_reply: r.admin_reply || "" });
                    }}
                    style={{ padding: 6, cursor: "pointer" }}
                >
                    <MessageSquare size={16} />
                </button>
            ),
            width: "80px",
        },
    ];

    return (
        <div className="services-page">
            <div className="head-page">
                <h2>تذاكر الدعم الفني والمالي ({items.length})</h2>
            </div>

            <div className="mt-filters">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">كل الحالات</option>
                    <option value="open">مفتوحة</option>
                    <option value="in_progress">قيد المعالجة</option>
                    <option value="resolved">تم الحل</option>
                    <option value="closed">مغلقة</option>
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    columns={columns}
                    data={items}
                    pagination
                    customStyles={customStyles}
                    noDataComponent="لا توجد تذاكر دعم حالياً."
                />
            </div>

            {selected && (
                <PopupModel closePopup={() => setSelected(null)}>
                    <form className="mt-modal-form" onSubmit={handleReply}>
                        <h2>تذكرة {selected.ticket_code}: {selected.subject}</h2>
                        <p style={{ background: "#f8fafc", padding: 12, borderRadius: 8 }}>{selected.message}</p>
                        <label>
                            الحالة
                            <select value={replyForm.status} onChange={(e) => setReplyForm({ ...replyForm, status: e.target.value })}>
                                <option value="open">مفتوحة</option>
                                <option value="in_progress">قيد المعالجة</option>
                                <option value="resolved">تم الحل</option>
                                <option value="closed">مغلقة</option>
                            </select>
                        </label>
                        <label>
                            رد فريق الدعم
                            <textarea required value={replyForm.admin_reply} onChange={(e) => setReplyForm({ ...replyForm, admin_reply: e.target.value })} />
                        </label>
                        <button type="submit" disabled={saving}>{saving ? "جاري الإرسال..." : "حفظ الرد"}</button>
                    </form>
                </PopupModel>
            )}
        </div>
    );
};

export default SupportTickets;
