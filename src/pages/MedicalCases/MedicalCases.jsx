import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Archive, Eye, Share2, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";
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

const SHARE_DURATIONS = [
    { value: 12, label: "12 ساعة" },
    { value: 24, label: "24 ساعة" },
    { value: 48, label: "48 ساعة" },
    { value: 72, label: "72 ساعة (3 أيام)" },
    { value: 168, label: "168 ساعة (أسبوع)" },
];

const MedicalCases = () => {
    const user = getAuthUser();
    const canAssign = hasPermission(user, "assign_cases");

    const [items, setItems] = useState([]);
    const [approvedProviders, setApprovedProviders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);
    const [modalTab, setModalTab] = useState("status");
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [caseDetails, setCaseDetails] = useState({
        assignments: [],
        patient_documents: [],
        audit_logs: [],
        document_audit_logs: [],
    });

    const [form, setForm] = useState({
        status: "coordinator_review",
        visa_status: "",
        flight_details: "",
        hotel_details: "",
        coordinator_notes: "",
    });
    const [assignProviderId, setAssignProviderId] = useState("");
    const [shareDocId, setShareDocId] = useState("");
    const [shareProviderId, setShareProviderId] = useState("");
    const [shareHours, setShareHours] = useState(48);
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

    useEffect(() => {
        if (!canAssign) return;
        apiRequest("/admin/approved-providers")
            .then((res) => setApprovedProviders(res.data || []))
            .catch(() => setApprovedProviders([]));
    }, [canAssign]);

    const loadCaseDetails = useCallback(async (caseId) => {
        setDetailsLoading(true);
        try {
            const res = await apiRequest(`/admin/cases/${caseId}/details`);
            setCaseDetails({
                assignments: res.data?.assignments || [],
                patient_documents: res.data?.patient_documents || [],
                audit_logs: res.data?.audit_logs || [],
                document_audit_logs: res.data?.document_audit_logs || [],
            });
        } catch (err) {
            toast.error(err.message);
        } finally {
            setDetailsLoading(false);
        }
    }, []);

    const openCase = (row) => {
        setSelected(row);
        setModalTab("status");
        setAssignProviderId("");
        setShareDocId("");
        setShareProviderId("");
        setShareHours(48);
        setForm({
            status: row.status || "submitted",
            visa_status: row.visa_status || "",
            flight_details: row.flight_details || "",
            hotel_details: row.hotel_details || "",
            coordinator_notes: row.coordinator_notes || "",
        });
        loadCaseDetails(row.id);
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
            loadData();
            loadCaseDetails(selected.id);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleAssignProvider = async (e) => {
        e.preventDefault();
        if (!selected || !assignProviderId) {
            toast.error("برجاء اختيار مقدم خدمة معتمد أولاً.");
            return;
        }
        setSaving(true);
        try {
            await apiRequest(`/admin/cases/${selected.id}/assign`, {
                method: "POST",
                body: { provider_user_id: Number(assignProviderId) },
            });
            toast.success("تم توزيع الحالة على مقدم الخدمة وتسجيلها في سجل التدقيق.");
            setAssignProviderId("");
            loadData();
            loadCaseDetails(selected.id);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleShareDocument = async (e) => {
        e.preventDefault();
        if (!shareDocId || !shareProviderId) {
            toast.error("برجاء اختيار الملف الطبي ومقدم الخدمة المعتمد.");
            return;
        }
        setSaving(true);
        try {
            await apiRequest(`/admin/documents/${shareDocId}/shares`, {
                method: "POST",
                body: {
                    provider_user_id: Number(shareProviderId),
                    expires_in_hours: Number(shareHours),
                },
            });
            toast.success("تمت مشاركة الملف الطبي بصلاحية مؤقتة ومسجّلة في التدقيق.");
            setShareDocId("");
            if (selected) loadCaseDetails(selected.id);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleRevokeShare = async (shareId) => {
        setSaving(true);
        try {
            await apiRequest(`/admin/document-shares/${shareId}`, { method: "DELETE" });
            toast.success("تم إلغاء مشاركة الملف الطبي فورًا.");
            if (selected) loadCaseDetails(selected.id);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleArchiveCase = async () => {
        if (!selected) return;
        if (!window.confirm("أرشفة هذه الحالة (لا يتم حذف البيانات الطبية نهائياً)؟")) return;
        setSaving(true);
        try {
            await apiRequest(`/admin/cases/${selected.id}/archive`, {
                method: "PATCH",
                body: { reason: "أرشفة من شاشة إدارة الحالات" },
            });
            toast.success("تمت أرشفة الحالة بنجاح.");
            setSelected(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { name: "كود الحالة", selector: (r) => r.case_code, width: "155px" },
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
            width: "145px",
        },
        {
            name: "إدارة وتوزيع",
            cell: (r) => (
                <div className="control">
                    <div className="list-more">
                        <button className="show" title="إدارة وتوزيع ومشاركة ملفات" onClick={() => openCase(r)}>
                            <Eye />
                        </button>
                    </div>
                </div>
            ),
            width: "105px",
        },
    ];

    return (
        <div className="medical-cases-page">
            <div className="head-page">
                <h2>إدارة الحالات وتوزيعها ومشاركة الملفات ({items.length})</h2>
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
                    <div className="mt-modal-form">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                            <h2 style={{ margin: 0 }}>الحالة الطبية {selected.case_code}</h2>
                            <button
                                type="button"
                                onClick={handleArchiveCase}
                                disabled={saving}
                                style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "6px 12px", borderRadius: 8, background: "#f1f5f9", color: "#334155", border: "1px solid #cbd5e1", cursor: "pointer", fontSize: 12.5, fontWeight: 700 }}
                            >
                                <Archive size={14} /> أرشفة الحالة
                            </button>
                        </div>

                        <p style={{ margin: "8px 0" }}>
                            <strong>المريض:</strong> {selected.patient_name} ({selected.country || "—"}) •{" "}
                            <strong>التخصص:</strong> {selected.specialty} •{" "}
                            <strong>الإقامة:</strong> {selected.stay_nights} ليالٍ
                        </p>
                        <p style={{ fontSize: 13, color: "#475569", marginTop: 0 }}>
                            <strong>الملخص الطبي:</strong> {selected.medical_summary}
                        </p>

                        {/* Modal Sub-Tabs */}
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14, borderBottom: "1px solid #e2e8f0", paddingBottom: 10 }}>
                            {[
                                { id: "status", label: "مسار الحالة والعروض" },
                                ...(canAssign ? [{ id: "assign", label: `توزيع مقدمي الخدمة (${caseDetails.assignments.length})` }] : []),
                                ...(canAssign ? [{ id: "shares", label: `مشاركة الملفات (${caseDetails.patient_documents.length})` }] : []),
                                { id: "audit", label: `سجل التدقيق (${caseDetails.audit_logs.length + caseDetails.document_audit_logs.length})` },
                            ].map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setModalTab(t.id)}
                                    style={{
                                        padding: "7px 12px",
                                        borderRadius: 999,
                                        border: "1px solid #00204a",
                                        background: modalTab === t.id ? "#00204a" : "#ffffff",
                                        color: modalTab === t.id ? "#ffffff" : "#00204a",
                                        fontWeight: 700,
                                        fontSize: 12.5,
                                        cursor: "pointer",
                                    }}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        {/* TAB 1: Status & Quotations */}
                        {modalTab === "status" && (
                            <form onSubmit={handleSave}>
                                {(selected.quotations || []).length > 0 && (
                                    <div className="perm-group">
                                        <h4>عروض الأسعار المستلمة ({selected.quotations.length})</h4>
                                        {selected.quotations.map((q) => (
                                            <div key={q.id} style={{ padding: "8px 0", borderBottom: "1px solid #e2e8f0", fontSize: 13 }}>
                                                <strong>{q.provider_name}</strong> — {q.procedure_type} |{" "}
                                                <strong>{q.currency} {q.procedure_cost}</strong> ({q.days_before}+{q.days_during}+{q.days_after} أيام) —{" "}
                                                <span className={`mt-badge ${q.status}`}>{q.status}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="grid-2">
                                    <label>
                                        مرحلة الرحلة الطبية
                                        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                                            {CASE_STATUSES.filter((s) => s.value).map((s) => (
                                                <option key={s.value} value={s.value}>{s.label}</option>
                                            ))}
                                        </select>
                                    </label>
                                    <label>
                                        حالة التأشيرة الطبية
                                        <input value={form.visa_status} placeholder="مثل: قيد الاستخراج / صدرت" onChange={(e) => setForm({ ...form, visa_status: e.target.value })} />
                                    </label>
                                    <label>
                                        تفاصيل الطيران والاستقبال
                                        <input value={form.flight_details} onChange={(e) => setForm({ ...form, flight_details: e.target.value })} />
                                    </label>
                                    <label>
                                        تفاصيل الفندق / الإقامة
                                        <input value={form.hotel_details} onChange={(e) => setForm({ ...form, hotel_details: e.target.value })} />
                                    </label>
                                </div>

                                <label>
                                    ملاحظات المنسق العام
                                    <textarea value={form.coordinator_notes} onChange={(e) => setForm({ ...form, coordinator_notes: e.target.value })} />
                                </label>

                                <button type="submit" disabled={saving}>
                                    {saving ? "جاري الحفظ..." : "حفظ التحديث"}
                                </button>
                            </form>
                        )}

                        {/* TAB 2: Assign Approved Provider */}
                        {modalTab === "assign" && canAssign && (
                            <div>
                                <form onSubmit={handleAssignProvider} style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end", marginBottom: 16 }}>
                                    <label style={{ flex: "1 1 240px" }}>
                                        اختيار مقدم خدمة معتمد لتوزيع الحالة
                                        <select value={assignProviderId} onChange={(e) => setAssignProviderId(e.target.value)} required>
                                            <option value="">— اختر مقدم خدمة معتمد —</option>
                                            {approvedProviders.map((p) => (
                                                <option key={p.user_id} value={p.user_id}>
                                                    {p.is_test_account ? "[TEST] " : ""}{p.organization_name} ({p.city || p.sector})
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                    <button type="submit" disabled={saving} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 16px" }}>
                                        <UserPlus size={16} /> توزيع الحالة
                                    </button>
                                </form>

                                <h4>مقدمو الخدمة المُسند إليهم هذه الحالة</h4>
                                {detailsLoading ? (
                                    <p>جاري التحميل...</p>
                                ) : caseDetails.assignments.length === 0 ? (
                                    <p style={{ color: "#64748b", fontSize: 13 }}>لم يتم توزيع هذه الحالة على أي مقدم خدمة بعد.</p>
                                ) : (
                                    caseDetails.assignments.map((a) => (
                                        <div key={a.id} style={{ padding: 10, border: "1px solid #e2e8f0", borderRadius: 10, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                                            <div>
                                                <strong>{a.provider?.organization_name || a.provider?.name}</strong>
                                                {a.rejection_reason && <div style={{ fontSize: 12, color: "#b91c1c" }}>سبب الرفض: {a.rejection_reason}</div>}
                                                {a.info_request_note && <div style={{ fontSize: 12, color: "#92400e" }}>طلب معلومات: {a.info_request_note}</div>}
                                            </div>
                                            <span className={`mt-badge ${a.status}`}>{a.status}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {/* TAB 3: Timed Medical Document Sharing & Revocation */}
                        {modalTab === "shares" && canAssign && (
                            <div>
                                <p style={{ fontSize: 12.5, color: "#0369a1", background: "#e0f2fe", padding: "8px 12px", borderRadius: 8, marginTop: 0 }}>
                                    لا يرى مقدم الخدمة إلا الملفات التي تُشارك معه هنا وخلال مدة الصلاحية المحددة فقط، ويمكن إلغاء المشاركة في أي لحظة.
                                </p>

                                {caseDetails.patient_documents.length === 0 ? (
                                    <p style={{ color: "#64748b", fontSize: 13 }}>لم يرفع المريض أي ملفات طبية في حسابه حتى الآن.</p>
                                ) : (
                                    <>
                                        <form onSubmit={handleShareDocument} style={{ display: "grid", gap: 10, background: "#f8fafc", padding: 12, borderRadius: 10, marginBottom: 14 }}>
                                            <div className="grid-2">
                                                <label>
                                                    الملف الطبي للمريض
                                                    <select value={shareDocId} onChange={(e) => setShareDocId(e.target.value)} required>
                                                        <option value="">— اختر ملفًا —</option>
                                                        {caseDetails.patient_documents.map((d) => (
                                                            <option key={d.id} value={d.id}>
                                                                {d.title} ({d.original_name || d.category})
                                                            </option>
                                                        ))}
                                                    </select>
                                                </label>
                                                <label>
                                                    مقدم الخدمة المعتمد
                                                    <select value={shareProviderId} onChange={(e) => setShareProviderId(e.target.value)} required>
                                                        <option value="">— اختر مقدم خدمة —</option>
                                                        {approvedProviders.map((p) => (
                                                            <option key={p.user_id} value={p.user_id}>
                                                                {p.is_test_account ? "[TEST] " : ""}{p.organization_name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </label>
                                            </div>
                                            <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
                                                <label style={{ flex: 1 }}>
                                                    مدة صلاحية المشاركة
                                                    <select value={shareHours} onChange={(e) => setShareHours(Number(e.target.value))}>
                                                        {SHARE_DURATIONS.map((d) => (
                                                            <option key={d.value} value={d.value}>{d.label}</option>
                                                        ))}
                                                    </select>
                                                </label>
                                                <button type="submit" disabled={saving} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 16px" }}>
                                                    <Share2 size={16} /> مشاركة مؤقتة
                                                </button>
                                            </div>
                                        </form>

                                        <h4>المشاركات الحالية والسابقة</h4>
                                        {caseDetails.patient_documents.map((d) => (
                                            <div key={d.id} style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 10, marginBottom: 10 }}>
                                                <div style={{ fontWeight: 700, marginBottom: 6 }}>
                                                    {d.title} <span style={{ fontSize: 12, color: "#64748b" }}>({d.original_name})</span>
                                                </div>
                                                {(d.shares || []).length === 0 ? (
                                                    <div style={{ fontSize: 12, color: "#64748b" }}>غير مشارك مع أي مقدم خدمة.</div>
                                                ) : (
                                                    d.shares.map((s) => (
                                                        <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, padding: "6px 0", borderTop: "1px dashed #e2e8f0", fontSize: 12.5 }}>
                                                            <div>
                                                                <strong>{s.provider_name}</strong> —{" "}
                                                                {s.is_active ? (
                                                                    <span style={{ color: "#15803d", fontWeight: 700 }}>
                                                                        نشطة حتى {new Date(s.expires_at).toLocaleString("ar-EG")}
                                                                    </span>
                                                                ) : (
                                                                    <span style={{ color: "#b91c1c" }}>
                                                                        {s.revoked_at ? "ملغاة" : "منتهية الصلاحية"}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {s.is_active && (
                                                                <button
                                                                    type="button"
                                                                    disabled={saving}
                                                                    onClick={() => handleRevokeShare(s.id)}
                                                                    style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 7, background: "#fee2e2", color: "#991b1b", border: "1px solid #fca5a5", cursor: "pointer", fontSize: 12, fontWeight: 700 }}
                                                                >
                                                                    <Trash2 size={13} /> إلغاء المشاركة
                                                                </button>
                                                            )}
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        ))}
                                    </>
                                )}
                            </div>
                        )}

                        {/* TAB 4: Inline Case & Document Audit Trail */}
                        {modalTab === "audit" && (
                            <div>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                                    <h4 style={{ margin: 0, display: "flex", alignItems: "center", gap: 6 }}>
                                        <ShieldCheck size={17} /> سجل تدقيق الحالة والملفات الطبية
                                    </h4>
                                    <Link to="/audit-logs" style={{ fontSize: 12.5, fontWeight: 700, color: "#00204a" }}>
                                        فتح السجل الشامل ↗
                                    </Link>
                                </div>
                                {caseDetails.audit_logs.length === 0 && caseDetails.document_audit_logs.length === 0 ? (
                                    <p style={{ color: "#64748b", fontSize: 13 }}>لا توجد أحداث تدقيق مسجلة لهذه الحالة بعد.</p>
                                ) : (
                                    <div style={{ maxHeight: 260, overflowY: "auto", display: "grid", gap: 6 }}>
                                        {caseDetails.document_audit_logs.map((l) => (
                                            <div key={`doc-${l.id}`} style={{ padding: 8, background: "#f8fafc", borderRadius: 8, fontSize: 12.5 }}>
                                                <strong>[ملف طبي: {l.action}]</strong> بواسطة {l.actor?.name || l.actor_role} —{" "}
                                                {l.created_at ? new Date(l.created_at).toLocaleString("ar-EG") : ""}
                                            </div>
                                        ))}
                                        {caseDetails.audit_logs.map((l) => (
                                            <div key={`sys-${l.id}`} style={{ padding: 8, background: "#f8fafc", borderRadius: 8, fontSize: 12.5 }}>
                                                <strong>[{l.action}]</strong> بواسطة {l.actor?.name || l.actor_role} —{" "}
                                                {l.created_at ? new Date(l.created_at).toLocaleString("ar-EG") : ""}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </PopupModel>
            )}
        </div>
    );
};

export default MedicalCases;
