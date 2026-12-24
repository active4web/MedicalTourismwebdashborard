import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { CheckCircle, Download, Edit, FileSpreadsheet, Landmark, Receipt, Users } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest, downloadProtectedFile } from "../../api/client";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";
import PopupModel from "../../components/PopupModel/PopupModel";
import { useDashboardLang } from "../../context/DashboardLangContext";

const FinanceSettlements = () => {
    const { t } = useDashboardLang();
    const user = getAuthUser();
    const canManage = hasPermission(user, "manage_finance");
    const canExport = hasPermission(user, "export_data");

    const [activeTab, setActiveTab] = useState("settlements");

    const [summary, setSummary] = useState({});
    const [items, setItems] = useState([]);
    const [statusFilter, setStatusFilter] = useState("");
    const [selected, setSelected] = useState(null);
    const [editForm, setEditForm] = useState({ status: "invoiced", commission_rate: "", payout_reference: "", notes: "" });

    const [brokerSummary, setBrokerSummary] = useState({});
    const [brokerItems, setBrokerItems] = useState([]);
    const [brokerStatusFilter, setBrokerStatusFilter] = useState("");

    const [clientSummary, setClientSummary] = useState({});
    const [clientItems, setClientItems] = useState([]);

    const [vatRate, setVatRate] = useState("14");
    const [incomeTaxRate, setIncomeTaxRate] = useState("22.5");
    const [taxSummary, setTaxSummary] = useState({});
    const [taxItems, setTaxItems] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const getSettlementStatus = (s) => {
        const map = {
            pending: t("معلقة", "Pending", "En attente"),
            invoiced: t("مفوترة", "Invoiced", "Facturé"),
            paid: t("مدفوعة", "Paid", "Payé"),
            refunded: t("مستردة", "Refunded", "Remboursé"),
            approved: t("معتمدة", "Approved", "Approuvé"),
        };
        return map[s] || s;
    };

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
            toast.success(
                t(
                    "تم تصدير التقرير المالي (مسجّل في سجل التدقيق).",
                    "Financial report exported (recorded in audit log).",
                    "Rapport financier exporté (enregistré dans l'audit)."
                )
            );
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
            toast.success(
                t(
                    "تم تحديث التسوية المالية وتسجيلها في سجل التدقيق.",
                    "Financial settlement updated and logged.",
                    "Règlement financier mis à jour et enregistré."
                )
            );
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
            toast.success(
                t(
                    `تم تحديث حالة عمولة الوسيط إلى ${status}.`,
                    `Broker commission status updated to ${status}.`,
                    `Statut de la commission courtier mis à jour (${status}).`
                )
            );
            loadBrokerCommissions();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const settlementColumns = [
        { name: t("رقم الفاتورة", "Invoice #", "Facture #"), selector: (r) => r.invoice_number || `#${r.id}`, width: "160px" },
        { name: t("الشهر", "Month", "Mois"), selector: (r) => r.invoice_month || "—", width: "95px" },
        { name: t("مقدم الخدمة", "Provider", "Prestataire"), selector: (r) => r.provider?.organization_name || r.provider?.name || "—", minWidth: "160px", wrap: true },
        { name: t("الإجمالي", "Gross", "Brut"), selector: (r) => `${r.currency} ${r.gross_amount}`, width: "110px" },
        { name: t("العمولة", "Commission", "Commission"), selector: (r) => `${r.commission_rate}% (${r.commission_amount})`, width: "130px" },
        { name: t("مستحق المزود", "Provider Net", "Net prestataire"), selector: (r) => `${r.currency} ${r.net_provider_amount}`, width: "125px" },
        {
            name: t("الحالة", "Status", "Statut"),
            cell: (r) => (
                <span className={`mt-badge ${r.status === "paid" ? "active" : r.status === "refunded" ? "inactive" : "pending"}`}>
                    {getSettlementStatus(r.status)}
                </span>
            ),
            width: "110px",
        },
        ...(canManage
            ? [
                  {
                      name: t("تسوية", "Settle", "Régler"),
                      cell: (r) => (
                          <div className="control">
                              <div className="list-more">
                                  <button
                                      className="edit"
                                      title={t("تحديث التسوية", "Update Settlement", "Modifier le règlement")}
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
        { name: t("الوسيط / الوكالة", "Broker / Agency", "Courtier / Agence"), selector: (r) => r.broker?.organization_name || r.broker?.name || "—", minWidth: "170px", wrap: true },
        { name: t("كود الحالة", "Case Code", "Code dossier"), selector: (r) => r.medical_case?.case_code || `#${r.medical_case_id}`, width: "145px" },
        { name: t("المبلغ الأساسي", "Base Amount", "Montant de base"), selector: (r) => `${r.currency} ${r.base_amount}`, width: "125px" },
        { name: t("نسبة الوسيط", "Markup %", "Taux %"), selector: (r) => `${r.markup_percent}%`, width: "105px" },
        { name: t("قيمة العمولة", "Commission", "Commission"), selector: (r) => `${r.currency} ${r.commission_amount}`, width: "125px" },
        {
            name: t("الحالة", "Status", "Statut"),
            cell: (r) => (
                <span className={`mt-badge ${r.status === "paid" ? "active" : r.status === "approved" ? "reviewing" : "pending"}`}>
                    {getSettlementStatus(r.status)}
                </span>
            ),
            width: "110px",
        },
        ...(canManage
            ? [
                  {
                      name: t("اعتماد / صرف", "Approve / Pay", "Valider / Payer"),
                      cell: (r) => (
                          <div className="control">
                              <div className="list-more">
                                  {r.status === "pending" && (
                                      <button className="show" title={t("اعتماد العمولة", "Approve Commission", "Approuver")} disabled={saving} onClick={() => updateBrokerStatus(r, "approved")}>
                                          <CheckCircle size={16} />
                                      </button>
                                  )}
                                  {r.status !== "paid" && (
                                      <button className="edit" title={t("تأكيد الصرف", "Mark as Paid", "Marquer payé")} disabled={saving} onClick={() => updateBrokerStatus(r, "paid")}>
                                          <Landmark size={16} />
                                      </button>
                                  )}
                              </div>
                          </div>
                      ),
                      width: "115px",
                  },
              ]
            : []),
    ];

    const clientColumns = [
        { name: t("كود الحالة", "Case Code", "Code dossier"), selector: (r) => r.case_code, width: "145px" },
        { name: t("المريض", "Patient", "Patient"), selector: (r) => r.patient_name, minWidth: "155px", wrap: true },
        { name: t("الدولة", "Country", "Pays"), selector: (r) => r.country || "—", width: "120px" },
        { name: t("التخصص", "Specialty", "Spécialité"), selector: (r) => r.specialty, minWidth: "140px", wrap: true },
        { name: t("تقديري", "Estimated", "Estimé"), selector: (r) => `$${r.estimated_total}`, width: "105px" },
        { name: t("مفوتر", "Billed", "Facturé"), selector: (r) => `$${r.billed_amount}`, width: "105px" },
        { name: t("مدفوع", "Paid", "Payé"), selector: (r) => `$${r.paid_amount}`, width: "105px" },
        {
            name: t("المتبقي", "Balance Due", "Solde dû"),
            cell: (r) => (
                <span className={`mt-badge ${r.balance_due > 0 ? "pending" : "active"}`}>
                    ${r.balance_due}
                </span>
            ),
            width: "110px",
        },
    ];

    const taxColumns = [
        { name: t("الشهر", "Month", "Mois"), selector: (r) => r.invoice_month, width: "110px" },
        { name: t("الدولة الضريبية", "Tax Country", "Pays fiscal"), selector: (r) => r.tax_country, width: "130px" },
        { name: t("عدد التسويات", "Settlements", "Règlements"), selector: (r) => r.settlements_count, width: "115px" },
        { name: t("حجم العمليات", "Gross Volume", "Volume brut"), selector: (r) => `$${r.gross_volume}`, width: "125px" },
        { name: t("إيراد العمولة", "Commission Rev.", "Revenus comm."), selector: (r) => `$${r.commission_revenue}`, width: "130px" },
        { name: `${t("ضريبة القيمة المضافة", "VAT", "TVA")} (${vatRate}%)`, selector: (r) => `$${r.vat_on_commission}`, minWidth: "145px" },
        { name: `${t("ضريبة الدخل", "Income Tax", "Impôt")} (${incomeTaxRate}%)`, selector: (r) => `$${r.income_tax_estimate}`, minWidth: "145px" },
        { name: t("صافي بعد الضريبة", "Net After Tax", "Net après impôt"), selector: (r) => `$${r.net_after_tax}`, minWidth: "135px" },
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
                <h2>
                    {t(
                        "المحاسبة المركزية والعمولات والتسويات",
                        "Central Accounting, Commissions & Settlements",
                        "Comptabilité Centrale, Commissions & Règlements"
                    )}
                </h2>
                {canExport && activeTab === "settlements" && (
                    <button onClick={handleExport}>
                        <Download size={16} /> {t("تصدير CSV", "Export CSV", "Exporter CSV")}
                    </button>
                )}
            </div>

            <div className="mt-tabs">
                <button className={activeTab === "settlements" ? "active" : ""} onClick={() => setActiveTab("settlements")}>
                    <Receipt size={15} style={{ verticalAlign: "middle", marginInlineEnd: 6 }} />
                    {t("تسويات مقدمي الخدمة", "Provider Settlements", "Règlements prestataires")}
                </button>
                <button className={activeTab === "brokers" ? "active" : ""} onClick={() => setActiveTab("brokers")}>
                    <Users size={15} style={{ verticalAlign: "middle", marginInlineEnd: 6 }} />
                    {t("عمولات الوسطاء", "Broker Commissions", "Commissions courtiers")}
                </button>
                <button className={activeTab === "clients" ? "active" : ""} onClick={() => setActiveTab("clients")}>
                    <Landmark size={15} style={{ verticalAlign: "middle", marginInlineEnd: 6 }} />
                    {t("حسابات وفواتير العملاء", "Client Ledger & Invoices", "Comptes clients")}
                </button>
                <button className={activeTab === "taxes" ? "active" : ""} onClick={() => setActiveTab("taxes")}>
                    <FileSpreadsheet size={15} style={{ verticalAlign: "middle", marginInlineEnd: 6 }} />
                    {t("التقارير الضريبية", "Tax Reports", "Rapports fiscaux")}
                </button>
            </div>

            {activeTab === "settlements" && (
                <>
                    {renderSummaryStrip([
                        { label: t("إجمالي العمليات", "Gross Volume", "Volume brut"), val: `$${summary.gross_total || 0}`, bg: "#0b1f3a", color: "#fff" },
                        { label: t("عمولات المنصة", "Platform Commissions", "Commissions plateforme"), val: `$${summary.platform_commission_total || 0}`, bg: "#fef3c7", color: "#92400e" },
                        { label: t("مستحق لمقدمي الخدمة", "Pending to Providers", "Dû aux prestataires"), val: `$${summary.pending_total || 0}`, bg: "#e0f2fe", color: "#075985" },
                        { label: t("مدفوع ومسوى", "Paid & Settled", "Payé & réglé"), val: `$${summary.paid_total || 0}`, bg: "#dcfce7", color: "#166534" },
                        { label: t("مرتجعات واسترداد", "Refunds", "Remboursements"), val: `$${summary.refunded_total || 0}`, bg: "#fee2e2", color: "#991b1b" },
                    ])}

                    <div className="mt-filters">
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="">{t("كل الحالات", "All Statuses", "Tous les statuts")}</option>
                            <option value="pending">{t("معلقة", "Pending", "En attente")}</option>
                            <option value="invoiced">{t("مفوترة", "Invoiced", "Facturé")}</option>
                            <option value="paid">{t("مدفوعة", "Paid", "Payé")}</option>
                            <option value="refunded">{t("مستردة / مرتجع", "Refunded", "Remboursé")}</option>
                        </select>
                    </div>

                    <div className="table">
                        <DataTable
                            progressPending={loading}
                            columns={settlementColumns}
                            data={items}
                            pagination
                            customStyles={customStyles}
                            noDataComponent={t("لا توجد تسويات مالية مسجلة حتى الآن.", "No financial settlements recorded yet.", "Aucun règlement financier enregistré.")}
                        />
                    </div>
                </>
            )}

            {activeTab === "brokers" && (
                <>
                    {renderSummaryStrip([
                        { label: t("إجمالي عمولات الوسطاء", "Total Broker Commissions", "Total commissions"), val: `$${brokerSummary.total_commission || 0}`, bg: "#0b1f3a", color: "#fff" },
                        { label: t("عمولات معلقة", "Pending Commissions", "En attente"), val: `$${brokerSummary.pending_commission || 0}`, bg: "#fef3c7", color: "#92400e" },
                        { label: t("عمولات معتمدة", "Approved Commissions", "Approuvées"), val: `$${brokerSummary.approved_commission || 0}`, bg: "#e0f2fe", color: "#075985" },
                        { label: t("عمولات مصروفة", "Paid Commissions", "Payées"), val: `$${brokerSummary.paid_commission || 0}`, bg: "#dcfce7", color: "#166534" },
                    ])}

                    <div className="mt-filters">
                        <select value={brokerStatusFilter} onChange={(e) => setBrokerStatusFilter(e.target.value)}>
                            <option value="">{t("كل حالات عمولات الوسطاء", "All Commission Statuses", "Tous les statuts")}</option>
                            <option value="pending">{t("معلقة (pending)", "Pending", "En attente")}</option>
                            <option value="approved">{t("معتمدة (approved)", "Approved", "Approuvé")}</option>
                            <option value="paid">{t("مصروفة (paid)", "Paid", "Payé")}</option>
                        </select>
                    </div>

                    <div className="table">
                        <DataTable
                            progressPending={loading}
                            columns={brokerColumns}
                            data={brokerItems}
                            pagination
                            customStyles={customStyles}
                            noDataComponent={t("لا توجد عمولات وسطاء مسجلة حتى الآن.", "No broker commissions recorded yet.", "Aucune commission courtier enregistrée.")}
                        />
                    </div>
                </>
            )}

            {activeTab === "clients" && (
                <>
                    {renderSummaryStrip([
                        { label: t("إجمالي ملفات العملاء", "Total Client Cases", "Total dossiers"), val: clientSummary.total_cases || 0, bg: "#0b1f3a", color: "#fff" },
                        { label: t("القيمة التقديرية", "Estimated Value", "Valeur estimée"), val: `$${clientSummary.total_estimated || 0}`, bg: "#f1f5f9", color: "#0f172a" },
                        { label: t("إجمالي المفوتر", "Total Billed", "Total facturé"), val: `$${clientSummary.total_billed || 0}`, bg: "#e0f2fe", color: "#075985" },
                        { label: t("المدفوع فعلياً", "Total Paid", "Total payé"), val: `$${clientSummary.total_paid || 0}`, bg: "#dcfce7", color: "#166534" },
                        { label: t("المستحق للتحصيل", "Balance Due", "Solde à percevoir"), val: `$${clientSummary.total_balance_due || 0}`, bg: "#fef3c7", color: "#92400e" },
                    ])}

                    <div className="table">
                        <DataTable
                            progressPending={loading}
                            columns={clientColumns}
                            data={clientItems}
                            pagination
                            customStyles={customStyles}
                            noDataComponent={t("لا توجد حسابات عملاء مسجلة حتى الآن.", "No client accounts recorded yet.", "Aucun compte client enregistré.")}
                        />
                    </div>
                </>
            )}

            {activeTab === "taxes" && (
                <>
                    {renderSummaryStrip([
                        { label: t("إيراد عمولات المنصة", "Platform Commission Revenue", "Revenus commissions"), val: `$${taxSummary.commission_revenue || 0}`, bg: "#0b1f3a", color: "#fff" },
                        { label: `${t("ضريبة القيمة المضافة", "VAT", "TVA")} (${vatRate}%)`, val: `$${taxSummary.total_vat || 0}`, bg: "#fef3c7", color: "#92400e" },
                        { label: `${t("ضريبة الدخل التقديرية", "Est. Income Tax", "Impôt estimé")} (${incomeTaxRate}%)`, val: `$${taxSummary.total_income_tax || 0}`, bg: "#fee2e2", color: "#991b1b" },
                        { label: t("صافي الربح بعد الضريبة", "Net Profit After Tax", "Bénéfice net"), val: `$${taxSummary.net_after_tax || 0}`, bg: "#dcfce7", color: "#166534" },
                    ])}

                    <div className="mt-filters">
                        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700 }}>
                            {t("نسبة القيمة المضافة VAT (%):", "VAT Rate (%):", "Taux TVA (%) :")}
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
                            {t("ضريبة الدخل (%):", "Income Tax (%):", "Impôt sur le revenu (%) :")}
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
                            {t("إعادة الحساب", "Recalculate", "Recalculer")}
                        </button>
                    </div>

                    <div className="table">
                        <DataTable
                            progressPending={loading}
                            columns={taxColumns}
                            data={taxItems}
                            pagination
                            customStyles={customStyles}
                            noDataComponent={t("لا توجد تسويات خاضعة للضريبة حتى الآن.", "No taxable settlements recorded yet.", "Aucun règlement imposable enregistré.")}
                        />
                    </div>
                </>
            )}

            {selected && (
                <PopupModel closePopup={() => setSelected(null)}>
                    <form className="mt-modal-form" onSubmit={handleSaveSettlement}>
                        <h2>{t("تحديث التسوية:", "Update Settlement:", "Modifier le règlement :")} {selected.invoice_number}</h2>
                        <div className="grid-2">
                            <label>
                                {t("حالة التسوية", "Settlement Status", "Statut du règlement")}
                                <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                                    <option value="pending">{t("معلقة (pending)", "Pending", "En attente")}</option>
                                    <option value="invoiced">{t("مفوترة (invoiced)", "Invoiced", "Facturé")}</option>
                                    <option value="paid">{t("مدفوعة (paid)", "Paid", "Payé")}</option>
                                    <option value="refunded">{t("مرتجع/استرداد (refunded)", "Refunded", "Remboursé")}</option>
                                </select>
                            </label>
                            <label>
                                {t("نسبة عمولة المنصة (%)", "Platform Commission Rate (%)", "Taux de commission (%)")}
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
                            {t("مرجع التحويل البنكي / الإيصال", "Bank Transfer / Receipt Reference", "Référence bancaire / reçu")}
                            <input value={editForm.payout_reference} onChange={(e) => setEditForm({ ...editForm, payout_reference: e.target.value })} />
                        </label>
                        <label>
                            {t("ملاحظات محاسبية", "Accounting Notes", "Notes comptables")}
                            <textarea value={editForm.notes} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} />
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? t("جاري التحديث...", "Updating...", "Mise à jour...") : t("اعتماد التحديث المالي", "Save Financial Update", "Enregistrer")}
                        </button>
                    </form>
                </PopupModel>
            )}
        </div>
    );
};

export default FinanceSettlements;
