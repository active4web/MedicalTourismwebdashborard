import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { AlertTriangle, Car, CreditCard, ExternalLink, FilePlus2, Plus, Video } from "lucide-react";
import { toast } from "react-toastify";
import { apiRequest } from "../../api/client";
import { customStyles } from "../../utils/CoustomStyle";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";
import PopupModel from "../../components/PopupModel/PopupModel";

const OperationsCenter = () => {
    const user = getAuthUser();
    const canFinance = hasPermission(user, "view_finance");
    const canManageFinance = hasPermission(user, "manage_finance");

    const [activeTab, setActiveTab] = useState("telemedicine");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [sessions, setSessions] = useState([]);
    const [missions, setMissions] = useState([]);
    const [sosAlerts, setSosAlerts] = useState([]);
    const [txSummary, setTxSummary] = useState({});
    const [transactions, setTransactions] = useState([]);

    // Modals
    const [rxSession, setRxSession] = useState(null);
    const [rxForm, setRxForm] = useState({ diagnosis: "", medName: "", dosage: "", frequency: "", duration: "", partner_pharmacy: "" });
    const [newMissionOpen, setNewMissionOpen] = useState(false);
    const [missionForm, setMissionForm] = useState({
        mission_type: "airport_pickup",
        flight_number: "",
        hotel_name: "",
        pickup_location: "Cairo International Airport",
        dropoff_location: "",
        trip_bonus_amount: "20",
    });

    const loadTab = useCallback(async () => {
        setLoading(true);
        try {
            if (activeTab === "telemedicine") {
                const res = await apiRequest("/admin/telemedicine/sessions");
                setSessions(res.data || []);
            } else if (activeTab === "missions") {
                const res = await apiRequest("/admin/field-missions");
                setMissions(res.data || []);
            } else if (activeTab === "sos") {
                const res = await apiRequest("/admin/sos-alerts");
                setSosAlerts(res.data || []);
            } else if (activeTab === "payments" && canFinance) {
                const res = await apiRequest("/admin/payment-transactions");
                setTxSummary(res.data?.summary || {});
                setTransactions(res.data?.items || []);
            }
        } catch (err) {
            toast.error(err.message || "تعذر تحميل البيانات.");
        } finally {
            setLoading(false);
        }
    }, [activeTab, canFinance]);

    useEffect(() => {
        loadTab();
    }, [loadTab]);

    const handleIssueRx = async (e) => {
        e.preventDefault();
        if (!rxSession) return;
        setSaving(true);
        try {
            await apiRequest(`/admin/telemedicine/sessions/${rxSession.id}/prescriptions`, {
                method: "POST",
                body: {
                    diagnosis: rxForm.diagnosis,
                    medications: [
                        {
                            name: rxForm.medName,
                            dosage: rxForm.dosage,
                            frequency: rxForm.frequency,
                            duration: rxForm.duration,
                        },
                    ],
                    partner_pharmacy: rxForm.partner_pharmacy || null,
                },
            });
            toast.success("تم إصدار الوصفة الطبية الرقمية (E-Rx) بنجاح.");
            setRxSession(null);
            setRxForm({ diagnosis: "", medName: "", dosage: "", frequency: "", duration: "", partner_pharmacy: "" });
            loadTab();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleCreateMission = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await apiRequest("/admin/field-missions", {
                method: "POST",
                body: {
                    ...missionForm,
                    trip_bonus_amount: Number(missionForm.trip_bonus_amount || 0),
                },
            });
            toast.success("تم إنشاء مهمة الفريق الميداني وإصدار كود PIN للتحقق.");
            setNewMissionOpen(false);
            loadTab();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateSos = async (alert, status) => {
        setSaving(true);
        try {
            await apiRequest(`/admin/sos-alerts/${alert.id}`, {
                method: "PATCH",
                body: { status, resolution_notes: status === "resolved" ? "تمت الاستجابة وحل البلاغ" : "تم توجيه الفريق الميداني" },
            });
            toast.success("تم تحديث حالة نداء الطوارئ.");
            loadTab();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateTx = async (tx, status) => {
        setSaving(true);
        try {
            await apiRequest(`/admin/payment-transactions/${tx.id}/refund`, {
                method: "PATCH",
                body: { status, refund_reason: status === "refunded" ? "استرداد معتمد من الإدارة المالية" : null },
            });
            toast.success(`تم تحديث حالة المعاملة إلى ${status}.`);
            loadTab();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const sessionCols = [
        { name: "الكود", selector: (r) => r.session_code, width: "160px" },
        { name: "المريض", selector: (r) => r.patient?.name || "—", minWidth: "145px" },
        { name: "التخصص", selector: (r) => r.specialty, minWidth: "130px" },
        { name: "النوع", selector: (r) => r.mode, width: "85px" },
        {
            name: "الغرفة",
            cell: (r) =>
                r.room_url ? (
                    <a href={r.room_url} target="_blank" rel="noreferrer" style={{ color: "#0f766e", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}>
                        فتح الغرفة <ExternalLink size={14} />
                    </a>
                ) : (
                    "—"
                ),
            width: "120px",
        },
        {
            name: "الحالة",
            cell: (r) => <span className={`mt-badge ${r.status === "completed" ? "active" : "reviewing"}`}>{r.status}</span>,
            width: "110px",
        },
        {
            name: "وصفة رقمية",
            cell: (r) => (
                <button type="button" onClick={() => setRxSession(r)} style={{ padding: "5px 10px", borderRadius: 8, border: "1px solid #99f6e4", background: "#f0fdfa", color: "#0f766e", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <FilePlus2 size={14} /> E-Rx
                </button>
            ),
            width: "105px",
        },
    ];

    const missionCols = [
        { name: "كود المهمة", selector: (r) => r.mission_code, width: "155px" },
        { name: "النوع", selector: (r) => r.mission_type, width: "135px" },
        { name: "رقم الرحلة", selector: (r) => r.flight_number || "—", width: "105px" },
        { name: "الفندق / الوجهة", selector: (r) => r.hotel_name || r.dropoff_location || "—", minWidth: "150px", wrap: true },
        { name: "PIN الاستلام", cell: (r) => <code>{r.pickup_pin || "—"}</code>, width: "105px" },
        { name: "مكافأة", selector: (r) => `$${r.trip_bonus_amount || 0}`, width: "85px" },
        {
            name: "الحالة",
            cell: (r) => <span className={`mt-badge ${r.status === "completed" ? "active" : r.status === "incident" ? "inactive" : "pending"}`}>{r.status}</span>,
            width: "110px",
        },
    ];

    const sosCols = [
        { name: "كود الطوارئ", selector: (r) => r.alert_code, width: "130px" },
        { name: "المريض", selector: (r) => r.patient?.name || "—", minWidth: "140px" },
        { name: "الموقع", selector: (r) => r.location_text || "—", minWidth: "150px" },
        { name: "التفاصيل", selector: (r) => r.message || "—", minWidth: "200px", wrap: true },
        {
            name: "الحالة",
            cell: (r) => <span className={`mt-badge ${r.status === "resolved" ? "active" : r.status === "open" ? "inactive" : "pending"}`}>{r.status}</span>,
            width: "110px",
        },
        {
            name: "استجابة",
            cell: (r) =>
                r.status !== "resolved" ? (
                    <div style={{ display: "flex", gap: 6 }}>
                        {r.status === "open" && (
                            <button type="button" disabled={saving} onClick={() => handleUpdateSos(r, "dispatched")} style={{ padding: "5px 9px", borderRadius: 7, border: "none", background: "#d97706", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                                توجيه فريق
                            </button>
                        )}
                        <button type="button" disabled={saving} onClick={() => handleUpdateSos(r, "resolved")} style={{ padding: "5px 9px", borderRadius: 7, border: "none", background: "#16a34a", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                            تم الحل
                        </button>
                    </div>
                ) : (
                    "—"
                ),
            width: "170px",
        },
    ];

    const txCols = [
        { name: "رقم المعاملة", selector: (r) => r.transaction_code, width: "175px" },
        { name: "البوابة", selector: (r) => r.gateway, width: "115px" },
        { name: "المريض", selector: (r) => r.patient?.name || "—", minWidth: "140px" },
        { name: "المبلغ", selector: (r) => `${r.currency} ${r.amount}`, width: "110px" },
        {
            name: "الحالة",
            cell: (r) => <span className={`mt-badge ${r.status === "paid" ? "active" : r.status === "refunded" || r.status === "disputed" ? "inactive" : "pending"}`}>{r.status}</span>,
            width: "105px",
        },
        ...(canManageFinance
            ? [
                  {
                      name: "إجراء مالي",
                      cell: (r) => (
                          <div style={{ display: "flex", gap: 6 }}>
                              {r.status === "pending" && (
                                  <button type="button" disabled={saving} onClick={() => handleUpdateTx(r, "paid")} style={{ padding: "5px 9px", borderRadius: 7, border: "none", background: "#0f766e", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                                      تأكيد الدفع
                                  </button>
                              )}
                              {r.status !== "refunded" && (
                                  <button type="button" disabled={saving} onClick={() => handleUpdateTx(r, "refunded")} style={{ padding: "5px 9px", borderRadius: 7, border: "none", background: "#dc2626", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                                      استرداد
                                  </button>
                              )}
                          </div>
                      ),
                      width: "170px",
                  },
              ]
            : []),
    ];

    return (
        <div className="operations-center-page">
            <div className="head-page">
                <h2>مركز العمليات والتطبيب عن بُعد والطوارئ</h2>
                {activeTab === "missions" && (
                    <button type="button" onClick={() => setNewMissionOpen(true)}>
                        <Plus size={16} /> إضافة مهمة ميدانية
                    </button>
                )}
            </div>

            <div className="mt-tabs">
                <button className={activeTab === "telemedicine" ? "active" : ""} onClick={() => setActiveTab("telemedicine")}>
                    <Video size={15} style={{ verticalAlign: "middle", marginLeft: 6 }} />
                    التطبيب عن بُعد والوصفات (E-Rx)
                </button>
                <button className={activeTab === "missions" ? "active" : ""} onClick={() => setActiveTab("missions")}>
                    <Car size={15} style={{ verticalAlign: "middle", marginLeft: 6 }} />
                    الفريق الميداني (Ground Force)
                </button>
                <button className={activeTab === "sos" ? "active" : ""} onClick={() => setActiveTab("sos")}>
                    <AlertTriangle size={15} style={{ verticalAlign: "middle", marginLeft: 6 }} />
                    نداءات الطوارئ (SOS)
                </button>
                {canFinance && (
                    <button className={activeTab === "payments" ? "active" : ""} onClick={() => setActiveTab("payments")}>
                        <CreditCard size={15} style={{ verticalAlign: "middle", marginLeft: 6 }} />
                        بوابات الدفع والمرتجعات
                    </button>
                )}
            </div>

            {activeTab === "payments" && canFinance && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 12, marginBottom: 16 }}>
                    {[
                        { label: "إجمالي المدفوع", val: `$${txSummary.paid_total || 0}`, bg: "#dcfce7", color: "#166534" },
                        { label: "بانتظار السداد", val: `$${txSummary.pending_total || 0}`, bg: "#fef3c7", color: "#92400e" },
                        { label: "المسترد / المرتجعات", val: `$${txSummary.refunded_total || 0}`, bg: "#fee2e2", color: "#991b1b" },
                        { label: "نزاعات مفتوحة", val: txSummary.disputed_count || 0, bg: "#e0f2fe", color: "#075985" },
                    ].map((k) => (
                        <div key={k.label} style={{ background: k.bg, color: k.color, padding: 14, borderRadius: 12 }}>
                            <div style={{ fontSize: 12.5, fontWeight: 600 }}>{k.label}</div>
                            <strong style={{ fontSize: 22 }}>{k.val}</strong>
                        </div>
                    ))}
                </div>
            )}

            <div className="table">
                {activeTab === "telemedicine" && (
                    <DataTable progressPending={loading} columns={sessionCols} data={sessions} pagination customStyles={customStyles} noDataComponent="لا توجد جلسات تطبيب عن بُعد مجدولة بعد." />
                )}
                {activeTab === "missions" && (
                    <DataTable progressPending={loading} columns={missionCols} data={missions} pagination customStyles={customStyles} noDataComponent="لا توجد مهام ميدانية مسجلة بعد." />
                )}
                {activeTab === "sos" && (
                    <DataTable progressPending={loading} columns={sosCols} data={sosAlerts} pagination customStyles={customStyles} noDataComponent="لا توجد نداءات طوارئ مفتوحة." />
                )}
                {activeTab === "payments" && canFinance && (
                    <DataTable progressPending={loading} columns={txCols} data={transactions} pagination customStyles={customStyles} noDataComponent="لا توجد معاملات بوابات دفع حتى الآن." />
                )}
            </div>

            {rxSession && (
                <PopupModel closePopup={() => setRxSession(null)}>
                    <form className="mt-modal-form" onSubmit={handleIssueRx}>
                        <h2>إصدار وصفة طبية رقمية (E-Rx) — {rxSession.session_code}</h2>
                        <label>
                            التشخيص الطبي
                            <textarea required value={rxForm.diagnosis} onChange={(e) => setRxForm({ ...rxForm, diagnosis: e.target.value })} />
                        </label>
                        <div className="grid-2">
                            <label>
                                اسم الدواء
                                <input required value={rxForm.medName} onChange={(e) => setRxForm({ ...rxForm, medName: e.target.value })} />
                            </label>
                            <label>
                                الجرعة
                                <input required value={rxForm.dosage} onChange={(e) => setRxForm({ ...rxForm, dosage: e.target.value })} placeholder="قرص واحد" />
                            </label>
                            <label>
                                التكرار
                                <input value={rxForm.frequency} onChange={(e) => setRxForm({ ...rxForm, frequency: e.target.value })} placeholder="مرتين يومياً" />
                            </label>
                            <label>
                                المدة
                                <input value={rxForm.duration} onChange={(e) => setRxForm({ ...rxForm, duration: e.target.value })} placeholder="14 يوماً" />
                            </label>
                        </div>
                        <label>
                            الصيدلية الشريكة (اختياري)
                            <input value={rxForm.partner_pharmacy} onChange={(e) => setRxForm({ ...rxForm, partner_pharmacy: e.target.value })} />
                        </label>
                        <button type="submit" disabled={saving}>{saving ? "جاري الإصدار..." : "إصدار الوصفة للمريض"}</button>
                    </form>
                </PopupModel>
            )}

            {newMissionOpen && (
                <PopupModel closePopup={() => setNewMissionOpen(false)}>
                    <form className="mt-modal-form" onSubmit={handleCreateMission}>
                        <h2>إنشاء مهمة ميدانية جديدة (Ground Force)</h2>
                        <div className="grid-2">
                            <label>
                                نوع المهمة
                                <select value={missionForm.mission_type} onChange={(e) => setMissionForm({ ...missionForm, mission_type: e.target.value })}>
                                    <option value="airport_pickup">استقبال مطار (airport_pickup)</option>
                                    <option value="hotel_transfer">توصيل فندق (hotel_transfer)</option>
                                    <option value="hospital_escort">مرافقة مستشفى (hospital_escort)</option>
                                    <option value="airport_dropoff">توصيل للمغادرة (airport_dropoff)</option>
                                </select>
                            </label>
                            <label>
                                رقم الرحلة الجوية
                                <input value={missionForm.flight_number} onChange={(e) => setMissionForm({ ...missionForm, flight_number: e.target.value })} placeholder="MS985" />
                            </label>
                            <label>
                                اسم الفندق
                                <input value={missionForm.hotel_name} onChange={(e) => setMissionForm({ ...missionForm, hotel_name: e.target.value })} />
                            </label>
                            <label>
                                مكافأة المشوار (USD)
                                <input type="number" min="0" value={missionForm.trip_bonus_amount} onChange={(e) => setMissionForm({ ...missionForm, trip_bonus_amount: e.target.value })} />
                            </label>
                        </div>
                        <label>
                            موقع الاستلام
                            <input value={missionForm.pickup_location} onChange={(e) => setMissionForm({ ...missionForm, pickup_location: e.target.value })} />
                        </label>
                        <label>
                            موقع التوصيل
                            <input value={missionForm.dropoff_location} onChange={(e) => setMissionForm({ ...missionForm, dropoff_location: e.target.value })} />
                        </label>
                        <button type="submit" disabled={saving}>{saving ? "جاري الحفظ..." : "إنشاء المهمة وإصدار PIN"}</button>
                    </form>
                </PopupModel>
            )}
        </div>
    );
};

export default OperationsCenter;
