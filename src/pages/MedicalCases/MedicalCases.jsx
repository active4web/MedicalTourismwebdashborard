import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Archive, Eye, Share2, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";
import PopupModel from "../../components/PopupModel/PopupModel";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import { useDashboardLang } from "../../context/DashboardLangContext";

const MedicalCases = () => {
    const { lang, t } = useDashboardLang();
    const user = getAuthUser();
    const canAssign = hasPermission(user, "assign_cases");

    const caseStatuses = [
        { value: "", label: t("كل الحالات", "All Statuses", "Tous les statuts") },
        { value: "submitted", label: t("تم التقديم", "Submitted", "Soumis") },
        { value: "coordinator_review", label: t("مراجعة المنسق", "Coordinator Review", "Révision coordinateur") },
        { value: "sent_to_providers", label: t("مُرسلة للمستشفيات", "Sent to Providers", "Envoyé aux prestataires") },
        { value: "quoted", label: t("تم استلام عروض أسعار", "Quoted", "Devis reçu") },
        { value: "approved", label: t("معتمدة من المريض", "Approved by Patient", "Approuvé par le patient") },
        { value: "visa_flight", label: t("تأشيرة وطيران", "Visa & Flight", "Visa & Vol") },
        { value: "in_egypt", label: t("داخل مصر (العلاج)", "In Egypt (Treatment)", "En Égypte (Traitement)") },
        { value: "completed", label: t("مكتملة", "Completed", "Terminé") },
        { value: "cancelled", label: t("ملغاة", "Cancelled", "Annulé") },
    ];

    const shareDurations = [
        { value: 12, label: t("12 ساعة", "12 Hours", "12 heures") },
        { value: 24, label: t("24 ساعة", "24 Hours", "24 heures") },
        { value: 48, label: t("48 ساعة", "48 Hours", "48 heures") },
        { value: 72, label: t("72 ساعة (3 أيام)", "72 Hours (3 Days)", "72 heures (3 jours)") },
        { value: 168, label: t("168 ساعة (أسبوع)", "168 Hours (1 Week)", "168 heures (1 semaine)") },
    ];

    const getStatusLabel = (v) => caseStatuses.find((s) => s.value === v)?.label || v;
    const dateLocale = lang === "ar" ? "ar-EG" : lang === "fr" ? "fr-FR" : "en-US";

    const [items, setItems] = useState([]);
    const [approvedProviders, setApprovedProviders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");
    const [crmFilter, setCrmFilter] = useState("");
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);
    const [confirmArchiveOpen, setConfirmArchiveOpen] = useState(false);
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
        days_before: 0,
        days_during: 0,
        days_after: 0,
        accommodation_tier: "",
        visa_status: "",
        visa_type: "",
        flight_details: "",
        flight_class: "",
        trip_type: "individual",
        hotel_details: "",
        coordinator_notes: "",
        crm_stage: "lead",
        next_followup_at: "",
        assigned_sales_name: "",
        crm_notes: "",
        followup_30d_start_date: "",
        followup_30d_end_date: "",
        followup_30d_status: "not_started",
        followup_30d_notes: "",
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
            if (crmFilter) params.set("crm_stage", crmFilter);
            if (search.trim()) params.set("search", search.trim());
            const qs = params.toString() ? `?${params.toString()}` : "";
            const res = await apiRequest(`/admin/cases${qs}`);
            setItems(res.data || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [statusFilter, crmFilter, search]);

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
            days_before: row.days_before ?? 0,
            days_during: row.days_during ?? 0,
            days_after: row.days_after ?? 0,
            accommodation_tier: row.accommodation_tier || "",
            visa_status: row.visa_status || "",
            visa_type: row.visa_type || "",
            flight_details: row.flight_details || "",
            flight_class: row.flight_class || "",
            trip_type: row.trip_type || "individual",
            hotel_details: row.hotel_details || "",
            coordinator_notes: row.coordinator_notes || "",
            crm_stage: row.crm_stage || "lead",
            next_followup_at: row.next_followup_at ? String(row.next_followup_at).slice(0, 16) : "",
            assigned_sales_name: row.assigned_sales_name || "",
            crm_notes: row.crm_notes || "",
            followup_30d_start_date: row.followup_30d_start_date ? String(row.followup_30d_start_date).slice(0, 10) : "",
            followup_30d_end_date: row.followup_30d_end_date ? String(row.followup_30d_end_date).slice(0, 10) : "",
            followup_30d_status: row.followup_30d_status || "not_started",
            followup_30d_notes: row.followup_30d_notes || "",
        });
        loadCaseDetails(row.id);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!selected) return;
        setSaving(true);
        try {
            const payload = {
                ...form,
                days_before: Number(form.days_before || 0),
                days_during: Number(form.days_during || 0),
                days_after: Number(form.days_after || 0),
                next_followup_at: form.next_followup_at || null,
                followup_30d_start_date: form.followup_30d_start_date || null,
                followup_30d_end_date: form.followup_30d_end_date || null,
            };
            await apiRequest(`/admin/cases/${selected.id}`, {
                method: "PATCH",
                body: payload,
            });
            toast.success(
                t(
                    "تم تحديث مسار الحالة الطبية بنجاح.",
                    "Medical case workflow updated successfully.",
                    "Suivi du dossier médical mis à jour avec succès."
                )
            );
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
            toast.error(
                t(
                    "برجاء اختيار مقدم خدمة معتمد أولاً.",
                    "Please select an approved provider first.",
                    "Veuillez d'abord sélectionner un prestataire agréé."
                )
            );
            return;
        }
        setSaving(true);
        try {
            await apiRequest(`/admin/cases/${selected.id}/assign`, {
                method: "POST",
                body: { provider_user_id: Number(assignProviderId) },
            });
            toast.success(
                t(
                    "تم توزيع الحالة على مقدم الخدمة وتسجيلها في سجل التدقيق.",
                    "Case assigned to provider and logged in audit trail.",
                    "Dossier attribué au prestataire et enregistré dans l'audit."
                )
            );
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
            toast.error(
                t(
                    "برجاء اختيار الملف الطبي ومقدم الخدمة المعتمد.",
                    "Please select both a medical document and an approved provider.",
                    "Veuillez sélectionner un document médical et un prestataire agréé."
                )
            );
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
            toast.success(
                t(
                    "تمت مشاركة الملف الطبي بصلاحية مؤقتة ومسجّلة في التدقيق.",
                    "Medical document shared with temporary access and logged.",
                    "Document médical partagé temporairement et enregistré."
                )
            );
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
            toast.success(
                t(
                    "تم إلغاء مشاركة الملف الطبي فورًا.",
                    "Document share revoked immediately.",
                    "Partage du document révoqué immédiatement."
                )
            );
            if (selected) loadCaseDetails(selected.id);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const confirmArchiveCase = async () => {
        if (!selected) return;
        setSaving(true);
        try {
            await apiRequest(`/admin/cases/${selected.id}/archive`, {
                method: "PATCH",
                body: { reason: "Archived from Medical Cases screen" },
            });
            toast.success(
                t(
                    "تمت أرشفة الحالة بنجاح.",
                    "Case archived successfully.",
                    "Dossier archivé avec succès."
                )
            );
            setConfirmArchiveOpen(false);
            setSelected(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { name: t("كود الحالة", "Case Code", "Code dossier"), selector: (r) => r.case_code, width: "155px" },
        { name: t("المريض", "Patient", "Patient"), selector: (r) => r.patient_name, minWidth: "150px", wrap: true },
        { name: t("التخصص", "Specialty", "Spécialité"), selector: (r) => r.specialty, minWidth: "160px", wrap: true },
        {
            name: t("التقدير", "Estimate", "Estimation"),
            selector: (r) => `${r.currency || "USD"} ${r.estimated_total || 0}`,
            width: "120px",
        },
        {
            name: t("العروض", "Quotes", "Devis"),
            selector: (r) => r.quotations?.length || 0,
            width: "85px",
            center: true,
        },
        {
            name: t("المرحلة", "Stage", "Étape"),
            cell: (r) => <span className={`mt-badge ${r.status}`}>{getStatusLabel(r.status)}</span>,
            width: "155px",
        },
        {
            name: t("إدارة وتوزيع", "Manage", "Gérer"),
            cell: (r) => (
                <div className="control">
                    <div className="list-more">
                        <button
                            className="show"
                            title={t("إدارة وتوزيع ومشاركة ملفات", "Manage, Assign & Share Files", "Gérer, attribuer et partager")}
                            onClick={() => openCase(r)}
                        >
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
                <h2>
                    {t(
                        "إدارة الحالات وتوزيعها ومشاركة الملفات",
                        "Medical Cases, Assignment & File Sharing",
                        "Dossiers Médicaux, Attribution & Partage"
                    )}{" "}
                    ({items.length})
                </h2>
            </div>

            <div className="mt-filters">
                <input
                    type="text"
                    placeholder={t(
                        "بحث بكود الحالة أو اسم المريض أو التخصص...",
                        "Search by case code, patient name, or specialty...",
                        "Rechercher par code, patient ou spécialité..."
                    )}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    {caseStatuses.map((s) => (
                        <option key={s.value} value={s.value}>
                            {s.label}
                        </option>
                    ))}
                </select>
                <select value={crmFilter} onChange={(e) => setCrmFilter(e.target.value)}>
                    <option value="">{t("كل مراحل CRM", "All CRM Stages", "Toutes étapes CRM")}</option>
                    <option value="lead">{t("عميل محتمل (Lead)", "Lead", "Prospect")}</option>
                    <option value="qualified">{t("مؤهل (Qualified)", "Qualified", "Qualifié")}</option>
                    <option value="proposal">{t("عرض سعر (Proposal)", "Proposal", "Proposition")}</option>
                    <option value="negotiation">{t("تفاوض (Negotiation)", "Negotiation", "Négociation")}</option>
                    <option value="won">{t("تم الإغلاق بنجاح (Won)", "Won", "Gagné")}</option>
                    <option value="lost">{t("مغلق بدون إتمام (Lost)", "Lost", "Perdu")}</option>
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent={t("لا توجد حالات طبية حالياً", "No medical cases available", "Aucun dossier médical")}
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
                            <h2 style={{ margin: 0 }}>
                                {t("الحالة الطبية", "Medical Case", "Dossier médical")} {selected.case_code}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setConfirmArchiveOpen(true)}
                                disabled={saving}
                                style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "6px 12px", borderRadius: 8, background: "#f1f5f9", color: "#334155", border: "1px solid #cbd5e1", cursor: "pointer", fontSize: 12.5, fontWeight: 700 }}
                            >
                                <Archive size={14} /> {t("أرشفة الحالة", "Archive Case", "Archiver")}
                            </button>
                        </div>

                        <p style={{ margin: "8px 0" }}>
                            <strong>{t("المريض:", "Patient:", "Patient :")}</strong> {selected.patient_name} ({selected.country || "—"}) •{" "}
                            <strong>{t("التخصص:", "Specialty:", "Spécialité :")}</strong> {selected.specialty} •{" "}
                            <strong>{t("الإقامة:", "Stay:", "Séjour :")}</strong> {selected.stay_nights} {t("ليالٍ", "nights", "nuits")}
                        </p>
                        <p style={{ fontSize: 13, color: "#475569", marginTop: 0 }}>
                            <strong>{t("الملخص الطبي:", "Medical Summary:", "Résumé médical :")}</strong> {selected.medical_summary}
                        </p>

                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14, borderBottom: "1px solid #e2e8f0", paddingBottom: 10 }}>
                            {[
                                { id: "status", label: t("مسار الحالة والعروض", "Status & Quotes", "Statut & Devis") },
                                ...(canAssign ? [{ id: "assign", label: `${t("توزيع مقدمي الخدمة", "Assign Providers", "Prestataires")} (${caseDetails.assignments.length})` }] : []),
                                ...(canAssign ? [{ id: "shares", label: `${t("مشاركة الملفات", "File Shares", "Partage fichiers")} (${caseDetails.patient_documents.length})` }] : []),
                                { id: "audit", label: `${t("سجل التدقيق", "Audit Trail", "Journal d'audit")} (${caseDetails.audit_logs.length + caseDetails.document_audit_logs.length})` },
                            ].map((tabItem) => (
                                <button
                                    key={tabItem.id}
                                    type="button"
                                    onClick={() => setModalTab(tabItem.id)}
                                    style={{
                                        padding: "7px 12px",
                                        borderRadius: 999,
                                        border: "1px solid #00204a",
                                        background: modalTab === tabItem.id ? "#00204a" : "#ffffff",
                                        color: modalTab === tabItem.id ? "#ffffff" : "#00204a",
                                        fontWeight: 700,
                                        fontSize: 12.5,
                                        cursor: "pointer",
                                    }}
                                >
                                    {tabItem.label}
                                </button>
                            ))}
                        </div>

                        {modalTab === "status" && (
                            <form onSubmit={handleSave}>
                                {(selected.quotations || []).length > 0 && (
                                    <div className="perm-group">
                                        <h4>{t("عروض الأسعار المستلمة", "Received Quotations", "Devis reçus")} ({selected.quotations.length})</h4>
                                        {selected.quotations.map((q) => (
                                            <div key={q.id} style={{ padding: "8px 0", borderBottom: "1px solid #e2e8f0", fontSize: 13 }}>
                                                <strong>{q.provider_name}</strong> — {q.procedure_type} |{" "}
                                                <strong>{q.currency} {q.procedure_cost}</strong> ({q.days_before}+{q.days_during}+{q.days_after} {t("أيام", "days", "jours")}) —{" "}
                                                <span className={`mt-badge ${q.status}`}>{q.status}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="grid-2">
                                    <label>
                                        {t("مرحلة الرحلة الطبية", "Medical Journey Stage", "Étape du parcours")}
                                        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                                            {caseStatuses.filter((s) => s.value).map((s) => (
                                                <option key={s.value} value={s.value}>{s.label}</option>
                                            ))}
                                        </select>
                                    </label>
                                    <label>
                                        {t("حالة التأشيرة الطبية", "Medical Visa Status", "Statut du visa médical")}
                                        <input
                                            value={form.visa_status}
                                            placeholder={t("مثل: قيد الاستخراج / صدرت", "e.g., Processing / Issued", "ex. En cours / Délivré")}
                                            onChange={(e) => setForm({ ...form, visa_status: e.target.value })}
                                        />
                                    </label>
                                    <label>
                                        {t("تفاصيل الطيران والاستقبال", "Flight & Airport Transfer", "Vol & Accueil aéroport")}
                                        <input value={form.flight_details} onChange={(e) => setForm({ ...form, flight_details: e.target.value })} />
                                    </label>
                                    <label>
                                        {t("تفاصيل الفندق / الإقامة", "Hotel / Accommodation Details", "Détails hôtel / séjour")}
                                        <input value={form.hotel_details} onChange={(e) => setForm({ ...form, hotel_details: e.target.value })} />
                                    </label>
                                    <label>
                                        {t("أيام قبل الإجراء", "Days Before Procedure", "Jours avant")}
                                        <input type="number" min="0" value={form.days_before} onChange={(e) => setForm({ ...form, days_before: e.target.value })} />
                                    </label>
                                    <label>
                                        {t("أيام أثناء العلاج", "Days During Treatment", "Jours pendant")}
                                        <input type="number" min="0" value={form.days_during} onChange={(e) => setForm({ ...form, days_during: e.target.value })} />
                                    </label>
                                    <label>
                                        {t("أيام النقاهة بعد الإجراء", "Days After (Recovery)", "Jours après")}
                                        <input type="number" min="0" value={form.days_after} onChange={(e) => setForm({ ...form, days_after: e.target.value })} />
                                    </label>
                                    <label>
                                        {t("نوع الرحلة / القافلة", "Trip / Convoy Type", "Type de voyage")}
                                        <select value={form.trip_type} onChange={(e) => setForm({ ...form, trip_type: e.target.value })}>
                                            <option value="individual">{t("مريض فردي", "Individual Patient", "Patient individuel")}</option>
                                            <option value="group_trip">{t("رحلة علاجية جماعية", "Group Medical Trip", "Voyage de groupe")}</option>
                                            <option value="medical_convoy">{t("قافلة طبية", "Medical Convoy", "Convoi médical")}</option>
                                        </select>
                                    </label>
                                    <label>
                                        {t("نوع التأشيرة", "Visa Type", "Type de visa")}
                                        <select value={form.visa_type} onChange={(e) => setForm({ ...form, visa_type: e.target.value })}>
                                            <option value="">—</option>
                                            <option value="medical_visa">{t("تأشيرة علاجية", "Medical Visa", "Visa médical")}</option>
                                            <option value="e_visa">{t("تأشيرة إلكترونية (e-Visa)", "e-Visa", "e-Visa")}</option>
                                            <option value="visa_on_arrival">{t("تأشيرة عند الوصول", "Visa on Arrival", "Visa à l'arrivée")}</option>
                                            <option value="embassy_sponsored">{t("تأشيرة بعثة/سفارة", "Embassy Sponsored", "Visa ambassade")}</option>
                                        </select>
                                    </label>
                                    <label>
                                        {t("درجة الطيران", "Flight Class", "Classe de vol")}
                                        <select value={form.flight_class} onChange={(e) => setForm({ ...form, flight_class: e.target.value })}>
                                            <option value="">—</option>
                                            <option value="economy">{t("اقتصادية", "Economy", "Économique")}</option>
                                            <option value="business">{t("رجال أعمال", "Business", "Affaires")}</option>
                                            <option value="first">{t("أولى", "First Class", "Première")}</option>
                                            <option value="air_ambulance">{t("إسعاف جوي", "Air Ambulance", "Avion sanitaire")}</option>
                                        </select>
                                    </label>
                                    <label>
                                        {t("مرحلة مبيعات CRM", "CRM Pipeline Stage", "Étape CRM")}
                                        <select value={form.crm_stage} onChange={(e) => setForm({ ...form, crm_stage: e.target.value })}>
                                            <option value="lead">{t("عميل محتمل (Lead)", "Lead", "Prospect")}</option>
                                            <option value="qualified">{t("مؤهل (Qualified)", "Qualified", "Qualifié")}</option>
                                            <option value="proposal">{t("عرض سعر (Proposal)", "Proposal", "Proposition")}</option>
                                            <option value="negotiation">{t("تفاوض (Negotiation)", "Negotiation", "Négociation")}</option>
                                            <option value="won">{t("تم الإغلاق بنجاح (Won)", "Won", "Gagné")}</option>
                                            <option value="lost">{t("مغلق بدون إتمام (Lost)", "Lost", "Perdu")}</option>
                                        </select>
                                    </label>
                                    <label>
                                        {t("موعد المتابعة القادم (CRM)", "Next CRM Follow-up", "Prochain suivi CRM")}
                                        <input type="datetime-local" value={form.next_followup_at} onChange={(e) => setForm({ ...form, next_followup_at: e.target.value })} />
                                    </label>
                                    <label>
                                        {t("مسؤول المبيعات / CRM", "Assigned Sales Rep", "Responsable CRM")}
                                        <input value={form.assigned_sales_name} onChange={(e) => setForm({ ...form, assigned_sales_name: e.target.value })} />
                                    </label>
                                    <label>
                                        {t("حالة متابعة 30 يوم بعد العودة", "30-Day Post-Return Follow-up", "Suivi 30 jours post-retour")}
                                        <select value={form.followup_30d_status} onChange={(e) => setForm({ ...form, followup_30d_status: e.target.value })}>
                                            <option value="not_started">{t("لم تبدأ بعد", "Not Started", "Non démarré")}</option>
                                            <option value="active">{t("نشطة (خلال 30 يوم)", "Active (30-Day Window)", "Actif (30 jours)")}</option>
                                            <option value="completed">{t("مكتملة", "Completed", "Terminé")}</option>
                                        </select>
                                    </label>
                                    <label>
                                        {t("تاريخ بدء متابعة 30 يوم", "30-Day Follow-up Start", "Début suivi 30j")}
                                        <input type="date" value={form.followup_30d_start_date} onChange={(e) => setForm({ ...form, followup_30d_start_date: e.target.value })} />
                                    </label>
                                    <label>
                                        {t("تاريخ نهاية متابعة 30 يوم", "30-Day Follow-up End", "Fin suivi 30j")}
                                        <input type="date" value={form.followup_30d_end_date} onChange={(e) => setForm({ ...form, followup_30d_end_date: e.target.value })} />
                                    </label>
                                </div>

                                <label>
                                    {t("ملاحظات متابعة 30 يوم / CRM", "30-Day Follow-up & CRM Notes", "Notes CRM & suivi 30j")}
                                    <textarea value={form.followup_30d_notes} onChange={(e) => setForm({ ...form, followup_30d_notes: e.target.value })} />
                                </label>

                                <label>
                                    {t("ملاحظات المنسق العام", "Coordinator Notes", "Notes du coordinateur")}
                                    <textarea value={form.coordinator_notes} onChange={(e) => setForm({ ...form, coordinator_notes: e.target.value })} />
                                </label>

                                <button type="submit" disabled={saving}>
                                    {saving ? t("جاري الحفظ...", "Saving...", "Enregistrement...") : t("حفظ التحديث", "Save Update", "Enregistrer")}
                                </button>
                            </form>
                        )}

                        {modalTab === "assign" && canAssign && (
                            <div>
                                <form onSubmit={handleAssignProvider} style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end", marginBottom: 16 }}>
                                    <label style={{ flex: "1 1 240px" }}>
                                        {t("اختيار مقدم خدمة معتمد لتوزيع الحالة", "Select Approved Provider", "Sélectionner un prestataire agréé")}
                                        <select value={assignProviderId} onChange={(e) => setAssignProviderId(e.target.value)} required>
                                            <option value="">{t("— اختر مقدم خدمة معتمد —", "— Select Approved Provider —", "— Choisir un prestataire —")}</option>
                                            {approvedProviders.map((p) => (
                                                <option key={p.user_id} value={p.user_id}>
                                                    {p.is_test_account ? "[TEST] " : ""}{p.organization_name} ({p.city || p.sector})
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                    <button type="submit" disabled={saving} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 16px" }}>
                                        <UserPlus size={16} /> {t("توزيع الحالة", "Assign Case", "Attribuer")}
                                    </button>
                                </form>

                                <h4>{t("مقدمو الخدمة المُسند إليهم هذه الحالة", "Assigned Providers", "Prestataires attribués")}</h4>
                                {detailsLoading ? (
                                    <p>{t("جاري التحميل...", "Loading...", "Chargement...")}</p>
                                ) : caseDetails.assignments.length === 0 ? (
                                    <p style={{ color: "#64748b", fontSize: 13 }}>
                                        {t("لم يتم توزيع هذه الحالة على أي مقدم خدمة بعد.", "This case has not been assigned to any provider yet.", "Aucun prestataire attribué pour le moment.")}
                                    </p>
                                ) : (
                                    caseDetails.assignments.map((a) => (
                                        <div key={a.id} style={{ padding: 10, border: "1px solid #e2e8f0", borderRadius: 10, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                                            <div>
                                                <strong>{a.provider?.organization_name || a.provider?.name}</strong>
                                                {a.rejection_reason && <div style={{ fontSize: 12, color: "#b91c1c" }}>{t("سبب الرفض:", "Rejection reason:", "Motif du refus :")} {a.rejection_reason}</div>}
                                                {a.info_request_note && <div style={{ fontSize: 12, color: "#92400e" }}>{t("طلب معلومات:", "Info request:", "Demande d'infos :")} {a.info_request_note}</div>}
                                            </div>
                                            <span className={`mt-badge ${a.status}`}>{a.status}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {modalTab === "shares" && canAssign && (
                            <div>
                                <p style={{ fontSize: 12.5, color: "#0369a1", background: "#e0f2fe", padding: "8px 12px", borderRadius: 8, marginTop: 0 }}>
                                    {t(
                                        "لا يرى مقدم الخدمة إلا الملفات التي تُشارك معه هنا وخلال مدة الصلاحية المحددة فقط، ويمكن إلغاء المشاركة في أي لحظة.",
                                        "Providers can only access files explicitly shared here within the allowed duration, and access can be revoked anytime.",
                                        "Les prestataires ne voient que les fichiers partagés ici pendant la durée définie, révocables à tout moment."
                                    )}
                                </p>

                                {caseDetails.patient_documents.length === 0 ? (
                                    <p style={{ color: "#64748b", fontSize: 13 }}>
                                        {t("لم يرفع المريض أي ملفات طبية في حسابه حتى الآن.", "The patient has not uploaded any medical documents yet.", "Aucun document médical téléversé.")}
                                    </p>
                                ) : (
                                    <>
                                        <form onSubmit={handleShareDocument} style={{ display: "grid", gap: 10, background: "#f8fafc", padding: 12, borderRadius: 10, marginBottom: 14 }}>
                                            <div className="grid-2">
                                                <label>
                                                    {t("الملف الطبي للمريض", "Patient Medical Document", "Document médical")}
                                                    <select value={shareDocId} onChange={(e) => setShareDocId(e.target.value)} required>
                                                        <option value="">{t("— اختر ملفًا —", "— Select File —", "— Choisir un fichier —")}</option>
                                                        {caseDetails.patient_documents.map((d) => (
                                                            <option key={d.id} value={d.id}>
                                                                {d.title} ({d.original_name || d.category})
                                                            </option>
                                                        ))}
                                                    </select>
                                                </label>
                                                <label>
                                                    {t("مقدم الخدمة المعتمد", "Approved Provider", "Prestataire agréé")}
                                                    <select value={shareProviderId} onChange={(e) => setShareProviderId(e.target.value)} required>
                                                        <option value="">{t("— اختر مقدم خدمة —", "— Select Provider —", "— Choisir un prestataire —")}</option>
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
                                                    {t("مدة صلاحية المشاركة", "Share Expiry Duration", "Durée de validité")}
                                                    <select value={shareHours} onChange={(e) => setShareHours(Number(e.target.value))}>
                                                        {shareDurations.map((d) => (
                                                            <option key={d.value} value={d.value}>{d.label}</option>
                                                        ))}
                                                    </select>
                                                </label>
                                                <button type="submit" disabled={saving} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 16px" }}>
                                                    <Share2 size={16} /> {t("مشاركة مؤقتة", "Share Temporarily", "Partager")}
                                                </button>
                                            </div>
                                        </form>

                                        <h4>{t("المشاركات الحالية والسابقة", "Active & Past Shares", "Partages actifs et passés")}</h4>
                                        {caseDetails.patient_documents.map((d) => (
                                            <div key={d.id} style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 10, marginBottom: 10 }}>
                                                <div style={{ fontWeight: 700, marginBottom: 6 }}>
                                                    {d.title} <span style={{ fontSize: 12, color: "#64748b" }}>({d.original_name})</span>
                                                </div>
                                                {(d.shares || []).length === 0 ? (
                                                    <div style={{ fontSize: 12, color: "#64748b" }}>
                                                        {t("غير مشارك مع أي مقدم خدمة.", "Not shared with any provider.", "Non partagé.")}
                                                    </div>
                                                ) : (
                                                    d.shares.map((s) => (
                                                        <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, padding: "6px 0", borderTop: "1px dashed #e2e8f0", fontSize: 12.5 }}>
                                                            <div>
                                                                <strong>{s.provider_name}</strong> —{" "}
                                                                {s.is_active ? (
                                                                    <span style={{ color: "#15803d", fontWeight: 700 }}>
                                                                        {t("نشطة حتى", "Active until", "Actif jusqu'au")} {new Date(s.expires_at).toLocaleString(dateLocale)}
                                                                    </span>
                                                                ) : (
                                                                    <span style={{ color: "#b91c1c" }}>
                                                                        {s.revoked_at ? t("ملغاة", "Revoked", "Révoqué") : t("منتهية الصلاحية", "Expired", "Expiré")}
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
                                                                    <Trash2 size={13} /> {t("إلغاء المشاركة", "Revoke", "Révoquer")}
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

                        {modalTab === "audit" && (
                            <div>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                                    <h4 style={{ margin: 0, display: "flex", alignItems: "center", gap: 6 }}>
                                        <ShieldCheck size={17} /> {t("سجل تدقيق الحالة والملفات الطبية", "Case & Document Audit Log", "Journal d'audit")}
                                    </h4>
                                    <Link to="/audit-logs" style={{ fontSize: 12.5, fontWeight: 700, color: "#00204a" }}>
                                        {t("فتح السجل الشامل ↗", "Open Full Audit Log ↗", "Journal complet ↗")}
                                    </Link>
                                </div>
                                {caseDetails.audit_logs.length === 0 && caseDetails.document_audit_logs.length === 0 ? (
                                    <p style={{ color: "#64748b", fontSize: 13 }}>
                                        {t("لا توجد أحداث تدقيق مسجلة لهذه الحالة بعد.", "No audit events recorded for this case yet.", "Aucun événement d'audit enregistré.")}
                                    </p>
                                ) : (
                                    <div style={{ maxHeight: 260, overflowY: "auto", display: "grid", gap: 6 }}>
                                        {caseDetails.document_audit_logs.map((l) => (
                                            <div key={`doc-${l.id}`} style={{ padding: 8, background: "#f8fafc", borderRadius: 8, fontSize: 12.5 }}>
                                                <strong>[{t("ملف طبي", "Document", "Document")}: {l.action}]</strong> {t("بواسطة", "by", "par")} {l.actor?.name || l.actor_role} —{" "}
                                                {l.created_at ? new Date(l.created_at).toLocaleString(dateLocale) : ""}
                                            </div>
                                        ))}
                                        {caseDetails.audit_logs.map((l) => (
                                            <div key={`sys-${l.id}`} style={{ padding: 8, background: "#f8fafc", borderRadius: 8, fontSize: 12.5 }}>
                                                <strong>[{l.action}]</strong> {t("بواسطة", "by", "par")} {l.actor?.name || l.actor_role} —{" "}
                                                {l.created_at ? new Date(l.created_at).toLocaleString(dateLocale) : ""}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </PopupModel>
            )}

            <ConfirmDialog
                open={confirmArchiveOpen}
                title={t("تأكيد أرشفة الحالة", "Confirm Archive Case", "Confirmer l'archivage")}
                message={t(
                    "هل تريد أرشفة هذه الحالة؟ (لا يتم حذف البيانات الطبية نهائياً)",
                    "Archive this medical case? (Medical records are never permanently deleted.)",
                    "Archiver ce dossier médical ? (Les données médicales ne sont jamais supprimées définitivement.)"
                )}
                confirmLabel={t("أرشفة الحالة", "Archive Case", "Archiver")}
                busy={saving}
                onConfirm={confirmArchiveCase}
                onCancel={() => setConfirmArchiveOpen(false)}
            />
        </div>
    );
};

export default MedicalCases;
