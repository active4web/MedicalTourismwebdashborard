import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { CheckCircle, Download, Edit, FileSpreadsheet, Landmark, Receipt, Users } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest, downloadProtectedFile } from "../../api/client";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";
import PopupModel from "../../components/PopupModel/PopupModel";

const FinanceSettlements = () => {
    const user = getAuthUser();
    const canManage = hasPermission(user, "manage_finance");
    const canExport = hasPermission(user, "export_data");

    const [activeTab, setActiveTab] = useState("settlements");

    // Tab 1: Provider Settlements
    const [summary, setSummary] = useState({});
    const [items, setItems] = useState([]);
    const [statusFilter, setStatusFilter] = useState("");
    const [selected, setSelected] = useState(null);
    const [editForm, setEditForm] = useState({ status: "invoiced", commission_rate: "", payout_reference: "", notes: "" });

    // Tab 2: Broker Commissions
    const [brokerSummary, setBrokerSummary] = useState({});
    const [brokerItems, setBrokerItems] = useState([]);
    const [brokerStatusFilter, setBrokerStatusFilter] = useState("");

    // Tab 3: Client Ledger
    const [clientSummary, setClientSummary] = useState({});
    const [clientItems, setClientItems] = useState([]);

    // Tab 4: Tax Summary
    const [vatRate, setVatRate] = useState("14");
    const [incomeTaxRate, setIncomeTaxRate] = useState("22.5");
    const [taxSummary, setTaxSummary] = useState({});
    const [taxItems, setTaxItems] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadSettlements = useCallback(async () => {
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

    const loadBrokerCommissions = useCallback(async () => {
        setLoading(true);
        try {
            const qs = brokerStatusFilter ? `?status=${encodeURIComponent(brokerStatusFilter)}` : "";
            const res = await apiRequest(`/admin/finance/broker-commissions${qs}`);
            setBrokerSummary(res.data?.summary || {});
            setBrokerItems(res.data?.items || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [brokerStatusFilter]);

    const loadClientLedger = useCallback(async () => {
        setLoading(true);
        try {
            const res = await apiRequest("/admin/finance/client-ledger");
            setClientSummary(res.data?.summary || {});
            setClientItems(res.data?.items || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const loadTaxSummary = useCallback(async () => {
        setLoading(true);
        try {
            const qs = `?vat_rate=${encodeURIComponent(vatRate || "14")}&income_tax_rate=${encodeURIComponent(incomeTaxRate || "22.5")}`;
            const res = await apiRequest(`/admin/finance/tax-summary${qs}`);
            setTaxSummary(res.data?.summary || {});
            setTaxItems(res.data?.items || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [vatRate, incomeTaxRate]);

    useEffect(() => {
        if (activeTab === "settlements") loadSettlements();
        else if (activeTab === "brokers") loadBrokerCommissions();
        else if (activeTab === "clients") loadClientLedger();
        else if (activeTab === "taxes") loadTaxSummary();
    }, [activeTab, loadSettlements, loadBrokerCommissions, loadClientLedger, loadTaxSummary]);

    const handleExport = async () => {
        try {
            await downloadProtectedFile("/admin/finance/export", "madibooking-finance-settlements.csv");
            toast.success("تم تصدير التقرير المالي (مسجّل في سجل التدقيق).");
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleSaveSettlement = async (e) => {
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
            loadSettlements();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const updateBrokerStatus = async (commission, status) => {
        setSaving(true);
        try {
            await apiRequest(`/admin/finance/broker-commissions/${commission.id}`, {
                method: "PATCH",
                body: { status },
            });
            toast.success(`تم تحديث حالة عمولة الوسيط إلى ${status}.`);
            loadBrokerCommissions();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const settlementColumns = [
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
                          <div className="control">
                              <div className="list-more">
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
                                  >
                                      <Edit size={16} />
                                  </button>
                              </div>
                          </div>
                      ),
                      width: "80px",
                  },
              ]
            : []),
    ];

    const brokerColumns = [
        { name: "الوسيط / الوكالة", selector: (r) => r.broker?.organization_name || r.broker?.name || "—", minWidth: "170px", wrap: true },
        { name: "كود الحالة", selector: (r) => r.medical_case?.case_code || `#${r.medical_case_id}`, width: "145px" },
        { name: "المبلغ الأساسي", selector: (r) => `${r.currency} ${r.base_amount}`, width: "125px" },
        { name: "نسبة الوسيط", selector: (r) => `${r.markup_percent}%`, width: "105px" },
        { name: "قيمة العمولة", selector: (r) => `${r.currency} ${r.commission_amount}`, width: "125px" },
        {
            name: "الحالة",
            cell: (r) => <span className={`mt-badge ${r.status === "paid" ? "active" : r.status === "approved" ? "reviewing" : "pending"}`}>{r.status}</span>,
            width: "105px",
        },
        ...(canManage
            ? [
                  {
                      name: "اعتماد / صرف",
                      cell: (r) => (
                          <div className="control">
                              <div className="list-more">
                                  {r.status === "pending" && (
                                      <button className="show" title="اعتماد العمولة" disabled={saving} onClick={() => updateBrokerStatus(r, "approved")}>
                                          <CheckCircle size={16} />
                                      </button>
                                  )}
                                  {r.status !== "paid" && (
                                      <button className="edit" title="تأكيد الصرف" disabled={saving} onClick={() => updateBrokerStatus(r, "paid")}>
                                          <Landmark size={16} />
                                      </button>
                                  )}
                              </div>
                          </div>
                      ),
                      width: "110px",
                  },
              ]
            : []),
    ];

    const clientColumns = [
        { name: "كود الحالة", selector: (r) => r.case_code, width: "145px" },
        { name: "المريض", selector: (r) => r.patient_name, minWidth: "155px", wrap: true },
        { name: "الدولة", selector: (r) => r.country || "—", width: "120px" },
        { name: "التخصص", selector: (r) => r.specialty, minWidth: "140px", wrap: true },
        { name: "تقديري", selector: (r) => `$${r.estimated_total}`, width: "105px" },
        { name: "مفوتر", selector: (r) => `$${r.billed_amount}`, width: "105px" },
        { name: "مدفوع", selector: (r) => `$${r.paid_amount}`, width: "105px" },
        {
            name: "المتبقي",
            cell: (r) => (
                <span className={`mt-badge ${r.balance_due > 0 ? "pending" : "active"}`}>
                    ${r.balance_due}
                </span>
            ),
            width: "105px",
        },
    ];

    const taxColumns = [
        { name: "الشهر", selector: (r) => r.invoice_month, width: "110px" },
        { name: "الدولة الضريبية", selector: (r) => r.tax_country, width: "130px" },
        { name: "عدد التسويات", selector: (r) => r.settlements_count, width: "115px" },
        { name: "حجم العمليات", selector: (r) => `$${r.gross_volume}`, width: "125px" },
        { name: "إيراد العمولة", selector: (r) => `$${r.commission_revenue}`, width: "125px" },
        { name: `ضريبة القيمة المضافة (${vatRate}%)`, selector: (r) => `$${r.vat_on_commission}`, minWidth: "155px" },
        { name: `ضريبة الدخل (${incomeTaxRate}%)`, selector: (r) => `$${r.income_tax_estimate}`, minWidth: "145px" },
        { name: "صافي بعد الضريبة", selector: (r) => `$${r.net_after_tax}`, minWidth: "135px" },
    ];

    const renderSummaryStrip = (cards) => (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 12, marginBottom: 18 }}>
            {cards.map((k) => (
                <div key={k.label} style={{ background: k.bg, color: k.color, padding: "15px 16px", borderRadius: 14, border: "1px solid rgba(15,23,42,0.06)" }}>
                    <div style={{ fontSize: 12.5, opacity: 0.9, fontWeight: 600 }}>{k.label}</div>
                    <strong style={{ fontSize: 22, display: "block", marginTop: 4 }}>{k.val}</strong>
                </div>
            ))}
        </div>
    );

    return (
        <div className="services-page">
            <div className="head-page">
                <h2>المحاسبة المركزية والعمولات والتسويات</h2>
                {canExport && activeTab === "settlements" && (
                    <button onClick={handleExport}>
                        <Download size={16} /> تصدير CSV
                    </button>
                )}
            </div>

            <div className="mt-tabs">
                <button className={activeTab === "settlements" ? "active" : ""} onClick={() => setActiveTab("settlements")}>
                    <Receipt size={15} style={{ verticalAlign: "middle", marginLeft: 6 }} />
                    تسويات مقدمي الخدمة
                </button>
                <button className={activeTab === "brokers" ? "active" : ""} onClick={() => setActiveTab("brokers")}>
                    <Users size={15} style={{ verticalAlign: "middle", marginLeft: 6 }} />
                    عمولات الوسطاء
                </button>
                <button className={activeTab === "clients" ? "active" : ""} onClick={() => setActiveTab("clients")}>
                    <Landmark size={15} style={{ verticalAlign: "middle", marginLeft: 6 }} />
                    حسابات وفواتير العملاء
                </button>
                <button className={activeTab === "taxes" ? "active" : ""} onClick={() => setActiveTab("taxes")}>
                    <FileSpreadsheet size={15} style={{ verticalAlign: "middle", marginLeft: 6 }} />
                    التقارير الضريبية
                </button>
            </div>

            {activeTab === "settlements" && (
                <>
                    {renderSummaryStrip([
                        { label: "إجمالي العمليات", val: `$${summary.gross_total || 0}`, bg: "#0b1f3a", color: "#fff" },
                        { label: "عمولات المنصة", val: `$${summary.platform_commission_total || 0}`, bg: "#fef3c7", color: "#92400e" },
                        { label: "مستحق لمقدمي الخدمة", val: `$${summary.pending_total || 0}`, bg: "#e0f2fe", color: "#075985" },
                        { label: "مدفوع ومسوى", val: `$${summary.paid_total || 0}`, bg: "#dcfce7", color: "#166534" },
                        { label: "مرتجعات واسترداد", val: `$${summary.refunded_total || 0}`, bg: "#fee2e2", color: "#991b1b" },
                    ])}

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
                            columns={settlementColumns}
                            data={items}
                            pagination
                            customStyles={customStyles}
                            noDataComponent="لا توجد تسويات مالية مسجلة حتى الآن."
                        />
                    </div>
                </>
            )}

            {activeTab === "brokers" && (
                <>
                    {renderSummaryStrip([
                        { label: "إجمالي عمولات الوسطاء", val: `$${brokerSummary.total_commission || 0}`, bg: "#0b1f3a", color: "#fff" },
                        { label: "عمولات معلقة", val: `$${brokerSummary.pending_commission || 0}`, bg: "#fef3c7", color: "#92400e" },
                        { label: "عمولات معتمدة", val: `$${brokerSummary.approved_commission || 0}`, bg: "#e0f2fe", color: "#075985" },
                        { label: "عمولات مصروفة", val: `$${brokerSummary.paid_commission || 0}`, bg: "#dcfce7", color: "#166534" },
                    ])}

                    <div className="mt-filters">
                        <select value={brokerStatusFilter} onChange={(e) => setBrokerStatusFilter(e.target.value)}>
                            <option value="">كل حالات عمولات الوسطاء</option>
                            <option value="pending">معلقة (pending)</option>
                            <option value="approved">معتمدة (approved)</option>
                            <option value="paid">مصروفة (paid)</option>
                        </select>
                    </div>

                    <div className="table">
                        <DataTable
                            progressPending={loading}
                            columns={brokerColumns}
                            data={brokerItems}
                            pagination
                            customStyles={customStyles}
                            noDataComponent="لا توجد عمولات وسطاء مسجلة حتى الآن."
                        />
                    </div>
                </>
            )}

            {activeTab === "clients" && (
                <>
                    {renderSummaryStrip([
                        { label: "إجمالي ملفات العملاء", val: clientSummary.total_cases || 0, bg: "#0b1f3a", color: "#fff" },
                        { label: "القيمة التقديرية", val: `$${clientSummary.total_estimated || 0}`, bg: "#f1f5f9", color: "#0f172a" },
                        { label: "إجمالي المفوتر", val: `$${clientSummary.total_billed || 0}`, bg: "#e0f2fe", color: "#075985" },
                        { label: "المدفوع فعلياً", val: `$${clientSummary.total_paid || 0}`, bg: "#dcfce7", color: "#166534" },
                        { label: "المستحق للتحصيل", val: `$${clientSummary.total_balance_due || 0}`, bg: "#fef3c7", color: "#92400e" },
                    ])}

                    <div className="table">
                        <DataTable
                            progressPending={loading}
                            columns={clientColumns}
                            data={clientItems}
                            pagination
                            customStyles={customStyles}
                            noDataComponent="لا توجد حسابات عملاء مسجلة حتى الآن."
                        />
                    </div>
                </>
            )}

            {activeTab === "taxes" && (
                <>
                    {renderSummaryStrip([
                        { label: "إيراد عمولات المنصة", val: `$${taxSummary.commission_revenue || 0}`, bg: "#0b1f3a", color: "#fff" },
                        { label: `ضريبة القيمة المضافة (${vatRate}%)`, val: `$${taxSummary.total_vat || 0}`, bg: "#fef3c7", color: "#92400e" },
                        { label: `ضريبة الدخل التقديرية (${incomeTaxRate}%)`, val: `$${taxSummary.total_income_tax || 0}`, bg: "#fee2e2", color: "#991b1b" },
                        { label: "صافي الربح بعد الضريبة", val: `$${taxSummary.net_after_tax || 0}`, bg: "#dcfce7", color: "#166534" },
                    ])}

                    <div className="mt-filters">
                        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700 }}>
                            نسبة القيمة المضافة VAT (%):
                            <input
                                type="number"
                                step="0.5"
                                min="0"
                                max="50"
                                value={vatRate}
                                onChange={(e) => setVatRate(e.target.value)}
                                style={{ minWidth: 90, width: 90 }}
                            />
                        </label>
                        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700 }}>
                            ضريبة الدخل (%):
                            <input
                                type="number"
                                step="0.5"
                                min="0"
                                max="50"
                                value={incomeTaxRate}
                                onChange={(e) => setIncomeTaxRate(e.target.value)}
                                style={{ minWidth: 90, width: 90 }}
                            />
                        </label>
                        <button type="button" onClick={loadTaxSummary}>
                            إعادة الحساب
                        </button>
                    </div>

                    <div className="table">
                        <DataTable
                            progressPending={loading}
                            columns={taxColumns}
                            data={taxItems}
                            pagination
                            customStyles={customStyles}
                            noDataComponent="لا توجد تسويات خاضعة للضريبة حتى الآن."
                        />
                    </div>
                </>
            )}

            {selected && (
                <PopupModel closePopup={() => setSelected(null)}>
                    <form className="mt-modal-form" onSubmit={handleSaveSettlement}>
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
