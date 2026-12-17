import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Ban, CheckCircle, Download, Eye, FileWarning, XCircle } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest, downloadProtectedFile } from "../../api/client";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";
import PopupModel from "../../components/PopupModel/PopupModel";

const SECTORS = {
    medical: "طبي",
    hospitality: "فندقي وإقامة",
    logistics: "لوجستي وانتقالات",
    tourism: "سياحي",
    language: "لغوي ومرافقة",
};

const STATUS_LABELS = {
    draft: "مسودة",
    pending: "قيد المراجعة",
    approved: "معتمد",
    rejected: "مرفوض",
    suspended: "موقوف",
    needs_documents: "مطلوب مستندات",
};

const ProviderApprovals = () => {
    const user = getAuthUser();
    const canApprove = hasPermission(user, "approve_providers");
    const canSuspend = hasPermission(user, "suspend_providers");
    const canFinance = hasPermission(user, "manage_finance");

    const [items, setItems] = useState([]);
    const [providerTypes, setProviderTypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [sectorFilter, setSectorFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [countryFilter, setCountryFilter] = useState("");
    const [specialtyFilter, setSpecialtyFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [selected, setSelected] = useState(null);
    const [reviewNotes, setReviewNotes] = useState("");
    const [commissionRate, setCommissionRate] = useState("15");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        apiRequest("/provider-types?lang=ar")
            .then((res) => setProviderTypes(res.data || []))
            .catch(() => setProviderTypes([]));
    }, []);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search.trim()) params.set("search", search.trim());
            if (sectorFilter) params.set("sector", sectorFilter);
            if (typeFilter) params.set("provider_type_id", typeFilter);
            if (countryFilter.trim()) params.set("country", countryFilter.trim());
            if (specialtyFilter.trim()) params.set("specialty", specialtyFilter.trim());
            if (statusFilter) params.set("status", statusFilter);
            const qs = params.toString() ? `?${params.toString()}` : "";
            const res = await apiRequest(`/admin/providers${qs}`);
            setItems(res.data || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [search, sectorFilter, typeFilter, countryFilter, specialtyFilter, statusFilter]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const openDetails = (row) => {
        setSelected(row);
        setReviewNotes(row.review_notes || "");
        setCommissionRate(String(row.commission_rate ?? 15));
    };

    const review = async (id, status, notes = "") => {
        if (["rejected", "suspended", "needs_documents"].includes(status) && !notes.trim()) {
            toast.error("برجاء إدخال سبب واضح في حقل الملاحظات أولاً.");
            return;
        }
        setSaving(true);
        try {
            await apiRequest(`/admin/providers/${id}/review`, {
                method: "PATCH",
                body: { status, review_notes: notes },
            });
            toast.success("تم تحديث حالة مقدم الخدمة وتسجيل العملية في سجل التدقيق.");
            setSelected(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const saveCommission = async () => {
        if (!selected) return;
        setSaving(true);
        try {
            await apiRequest(`/admin/providers/${selected.id}/commission`, {
                method: "PATCH",
                body: { commission_rate: Number(commissionRate), reason: "تحديث نسبة التعاقد من لوحة الأدمن" },
            });
            toast.success("تم تحديث نسبة العمولة التعاقدية.");
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        {
            name: "المؤسسة / مقدم الخدمة",
            minWidth: "185px",
            wrap: true,
            cell: (r) => (
                <div>
                    <strong>{r.organization_name}</strong>
                    {r.is_test_account && (
                        <span style={{ marginRight: 6, padding: "2px 7px", borderRadius: 999, background: "#fef3c7", color: "#92400e", fontSize: 11, fontWeight: 700 }}>
                            TEST معاينة معزولة
                        </span>
                    )}
                </div>
            ),
        },
        { name: "النوع", selector: (r) => r.provider_type?.name_ar || SECTORS[r.sector] || r.sector, minWidth: "130px", wrap: true },
        { name: "الدولة / المدينة", selector: (r) => `${r.country || "—"} / ${r.city || "—"}`, minWidth: "130px" },
        { name: "التخصص", selector: (r) => r.specialty || "—", minWidth: "120px", wrap: true },
        { name: "الترخيص", selector: (r) => r.license_number || "—", width: "125px" },
        {
            name: "الحالة",
            cell: (r) => (
                <span className={`mt-badge ${r.status === "approved" ? "active" : ["rejected", "suspended"].includes(r.status) ? "inactive" : "pending"}`}>
                    {STATUS_LABELS[r.status] || r.status}
                </span>
            ),
            width: "115px",
        },
        {
            name: "تحكم",
            cell: (r) => (
                <div className="control">
                    <div className="list-more">
                        <button className="show" title="مراجعة كاملة" onClick={() => openDetails(r)}>
                            <Eye />
                        </button>
                        {canApprove && (
                            <button className="edit" title="اعتماد" onClick={() => review(r.id, "approved", "تم التحقق والاعتماد")}>
                                <CheckCircle />
                            </button>
                        )}
                        {canSuspend && (
                            <button className="del" title="إيقاف" onClick={() => openDetails(r)}>
                                <Ban />
                            </button>
                        )}
                    </div>
                </div>
            ),
            width: "120px",
        },
    ];

    return (
        <div className="provider-approvals-page">
            <div className="head-page">
                <h2>إدارة واعتماد مقدمي الخدمة ({items.length})</h2>
            </div>

            <div className="mt-filters" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <input
                    type="text"
                    placeholder="بحث بالاسم، الإيميل، الترخيص، المدينة..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)}>
                    <option value="">كل القطاعات</option>
                    {Object.entries(SECTORS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                    ))}
                </select>
                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                    <option value="">كل الأنواع</option>
                    {providerTypes.map((pt) => (
                        <option key={pt.id} value={pt.id}>{pt.name_ar}</option>
                    ))}
                </select>
                <input
                    type="text"
                    placeholder="الدولة (مثلاً Egypt)"
                    value={countryFilter}
                    onChange={(e) => setCountryFilter(e.target.value)}
                    style={{ maxWidth: 150 }}
                />
                <input
                    type="text"
                    placeholder="التخصص"
                    value={specialtyFilter}
                    onChange={(e) => setSpecialtyFilter(e.target.value)}
                    style={{ maxWidth: 150 }}
                />
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">كل الحالات</option>
                    {Object.entries(STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                    ))}
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent="لا يوجد مقدمو خدمة مطابقون للفلتر."
                    columns={columns}
                    data={items}
                    pagination
                    customStyles={customStyles}
                />
            </div>

            {selected && (
                <PopupModel closePopup={() => setSelected(null)}>
                    <div className="mt-modal-form">
                        <h2>مراجعة مقدم الخدمة: {selected.organization_name}</h2>
                        <p>
                            <strong>الحساب:</strong> {selected.user?.name} ({selected.user?.email}) |{" "}
                            <strong>الحالة:</strong> {STATUS_LABELS[selected.status] || selected.status}
                        </p>
                        <p>
                            <strong>النوع:</strong> {selected.provider_type?.name_ar || selected.sector} |{" "}
                            <strong>الدولة/المدينة:</strong> {selected.country} — {selected.city || "—"} |{" "}
                            <strong>التخصص:</strong> {selected.specialty || "—"}
                        </p>
                        <p>
                            <strong>رقم الترخيص:</strong> {selected.license_number || "—"} |{" "}
                            <strong>استقبال مطار:</strong> {selected.airport_pickup ? "متاح" : "غير متاح"}
                        </p>
                        {selected.license_document_path && (
                            <button
                                type="button"
                                onClick={() => downloadProtectedFile(`/admin/providers/${selected.id}/license`, `license-${selected.id}.pdf`)}
                                style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 10, padding: "7px 12px", borderRadius: 8, cursor: "pointer" }}
                            >
                                <Download size={15} /> تحميل مستند الترخيص (مسجل في التدقيق)
                            </button>
                        )}
                        {selected.pending_changes && (
                            <div style={{ background: "#fef3c7", color: "#92400e", padding: 10, borderRadius: 8, marginBottom: 10, fontSize: 13 }}>
                                <strong>تعديلات حساسة بانتظار المراجعة:</strong>{" "}
                                {Object.keys(selected.pending_changes).join("، ")}
                            </div>
                        )}
                        <p><strong>نبذة:</strong> {selected.about || "—"}</p>

                        {canFinance && (
                            <div style={{ display: "flex", gap: 8, alignItems: "flex-end", marginBottom: 12, padding: 10, background: "#f8fafc", borderRadius: 8 }}>
                                <label style={{ flex: 1 }}>
                                    نسبة عمولة التعاقد (%)
                                    <input
                                        type="number"
                                        step="0.5"
                                        min="0"
                                        max="50"
                                        value={commissionRate}
                                        onChange={(e) => setCommissionRate(e.target.value)}
                                    />
                                </label>
                                <button type="button" disabled={saving} onClick={saveCommission} style={{ padding: "10px 14px", cursor: "pointer" }}>
                                    حفظ العمولة
                                </button>
                            </div>
                        )}

                        <label>
                            ملاحظات المراجعة / سبب الرفض أو الإيقاف أو طلب المستندات
                            <textarea value={reviewNotes} onChange={(e) => setReviewNotes(e.target.value)} />
                        </label>

                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                            {canApprove && (
                                <>
                                    <button type="button" disabled={saving} onClick={() => review(selected.id, "approved", reviewNotes)} style={{ flex: 1, padding: 10, background: "#16a34a", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>
                                        اعتماد
                                    </button>
                                    <button type="button" disabled={saving} onClick={() => review(selected.id, "needs_documents", reviewNotes)} style={{ flex: 1, padding: 10, background: "#d97706", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                                        <FileWarning size={15} /> طلب مستندات
                                    </button>
                                    <button type="button" disabled={saving} onClick={() => review(selected.id, "rejected", reviewNotes)} style={{ flex: 1, padding: 10, background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                                        <XCircle size={15} /> رفض
                                    </button>
                                </>
                            )}
                            {canSuspend && (
                                <button type="button" disabled={saving} onClick={() => review(selected.id, "suspended", reviewNotes)} style={{ flex: 1, padding: 10, background: "#334155", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>
                                    إيقاف الحساب
                                </button>
                            )}
                        </div>
                    </div>
                </PopupModel>
            )}
        </div>
    );
};

export default ProviderApprovals;
