import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Download, Edit } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest, downloadProtectedFile } from "../../api/client";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";
import PopupModel from "../../components/PopupModel/PopupModel";

const FinanceSettlements = () => {
    const user = getAuthUser();
    const canManage = hasPermission(user, "manage_finance");
    const canExport = hasPermission(user, "export_data");

    const [summary, setSummary] = useState({
        gross_total: 0,
        platform_commission_total: 0,
        net_provider_total: 0,
        paid_total: 0,
        pending_total: 0,
        refunded_total: 0,
    });
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");
    const [selected, setSelected] = useState(null);
    const [editForm, setEditForm] = useState({ status: "invoiced", commission_rate: "", payout_reference: "", notes: "" });
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
            const res = await apiRequest(`/admin/finance/settlements${qs}`);
            setSummary(res.data?.summary || {});
            setItems(res.data?.items || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleExport = async () => {
        try {
            await downloadProtectedFile("/admin/finance/export", "madibooking-finance-settlements.csv");
            toast.success("تم تصدير التقرير المالي (مسجّل في سجل التدقيق).");
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!selected) return;
        setSaving(true);
        try {
            const payload = {
                status: editForm.status,
                payout_reference: editForm.payout_reference,
                notes: editForm.notes,
            };
            if (editForm.commission_rate !== "") {
                payload.commission_rate = Number(editForm.commission_rate);
            }
            await apiRequest(`/admin/finance/settlements/${selected.id}`, {
                method: "PATCH",
                body: payload,
            });
            toast.success("تم تحديث التسوية المالية وتسجيلها في سجل التدقيق.");
            setSelected(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { name: "رقم الفاتورة", selector: (r) => r.invoice_number || `#${r.id}`, width: "160px" },
        { name: "الشهر", selector: (r) => r.invoice_month || "—", width: "95px" },
        { name: "مقدم الخدمة", selector: (r) => r.provider?.organization_name || r.provider?.name || "—", minWidth: "160px", wrap: true },
        { name: "الإجمالي", selector: (r) => `${r.currency} ${r.gross_amount}`, width: "110px" },
        { name: "العمولة", selector: (r) => `${r.commission_rate}% (${r.commission_amount})`, width: "130px" },
        { name: "مستحق المزود", selector: (r) => `${r.currency} ${r.net_provider_amount}`, width: "120px" },
        {
            name: "الحالة",
            cell: (r) => (
                <span className={`mt-badge ${r.status === "paid" ? "active" : r.status === "refunded" ? "inactive" : "pending"}`}>
                    {r.status}
                </span>
            ),
            width: "100px",
        },
        ...(canManage
            ? [
                  {
                      name: "تسوية",
                      cell: (r) => (
                          <button
                              className="edit"
                              title="تحديث التسوية"
                              onClick={() => {
                                  setSelected(r);
                                  setEditForm({
                                      status: r.status || "invoiced",
                                      commission_rate: String(r.commission_rate ?? ""),
                                      payout_reference: r.payout_reference || "",
                                      notes: r.notes || "",
                                  });
                              }}
                              style={{ padding: 6, cursor: "pointer" }}
                          >
                              <Edit size={16} />
                          </button>
                      ),
                      width: "80px",
                  },
              ]
            : []),
    ];

    return (
        <div className="services-page">
            <div className="head-page">
                <h2>المحاسبة والعمولات والتسويات المالية</h2>
                {canExport && (
                    <button onClick={handleExport} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <Download size={16} /> تصدير CSV
                    </button>
                )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 18 }}>
                {[
                    { label: "إجمالي العمليات", val: `$${summary.gross_total || 0}`, bg: "#00204a", color: "#fff" },
                    { label: "عمولات المنصة", val: `$${summary.platform_commission_total || 0}`, bg: "#d6a30b", color: "#001a3a" },
                    { label: "مستحق لمقدمي الخدمة", val: `$${summary.pending_total || 0}`, bg: "#e0f2fe", color: "#0369a1" },
                    { label: "مدفوع ومسوى", val: `$${summary.paid_total || 0}`, bg: "#dcfce7", color: "#15803d" },
                    { label: "مرتجعات واسترداد", val: `$${summary.refunded_total || 0}`, bg: "#fee2e2", color: "#b91c1c" },
                ].map((k) => (
                    <div key={k.label} style={{ background: k.bg, color: k.color, padding: 14, borderRadius: 12 }}>
                        <div style={{ fontSize: 12, opacity: 0.9 }}>{k.label}</div>
                        <strong style={{ fontSize: 20 }}>{k.val}</strong>
                    </div>
                ))}
            </div>

            <div className="mt-filters">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">كل الحالات</option>
                    <option value="pending">معلقة</option>
                    <option value="invoiced">مفوترة</option>
                    <option value="paid">مدفوعة</option>
                    <option value="refunded">مستردة / مرتجع</option>
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    columns={columns}
                    data={items}
                    pagination
                    customStyles={customStyles}
                    noDataComponent="لا توجد تسويات مالية مسجلة حتى الآن."
                />
            </div>

            {selected && (
                <PopupModel closePopup={() => setSelected(null)}>
                    <form className="mt-modal-form" onSubmit={handleSave}>
                        <h2>تحديث التسوية: {selected.invoice_number}</h2>
                        <div className="grid-2">
                            <label>
                                حالة التسوية
                                <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                                    <option value="pending">معلقة (pending)</option>
                                    <option value="invoiced">مفوترة (invoiced)</option>
                                    <option value="paid">مدفوعة (paid)</option>
                                    <option value="refunded">مرتجع/استرداد (refunded)</option>
                                </select>
                            </label>
                            <label>
                                نسبة عمولة المنصة (%)
                                <input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    max="50"
                                    value={editForm.commission_rate}
                                    onChange={(e) => setEditForm({ ...editForm, commission_rate: e.target.value })}
                                />
                            </label>
                        </div>
                        <label>
                            مرجع التحويل البنكي / الإيصال
                            <input value={editForm.payout_reference} onChange={(e) => setEditForm({ ...editForm, payout_reference: e.target.value })} />
                        </label>
                        <label>
                            ملاحظات محاسبية
                            <textarea value={editForm.notes} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} />
                        </label>
                        <button type="submit" disabled={saving}>{saving ? "جاري التحديث..." : "اعتماد التحديث المالي"}</button>
                    </form>
                </PopupModel>
            )}
        </div>
    );
};

export default FinanceSettlements;
