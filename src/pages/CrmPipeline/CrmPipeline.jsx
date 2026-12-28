import { useCallback, useEffect, useMemo, useState } from "react";
import DataTable from "react-data-table-component";
import { CalendarClock, Edit, Kanban, List, PhoneCall, TrendingUp } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import { useDashboardLang } from "../../context/DashboardLangContext";
import { getCrmStageOptions } from "../../constants/platformTaxonomy";

const CrmPipeline = () => {
    const { lang, t } = useDashboardLang();
    const stages = useMemo(() => getCrmStageOptions(t), [t]);
    const dateLocale = lang === "ar" ? "ar-EG" : lang === "fr" ? "fr-FR" : "en-US";

    const [cases, setCases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState("board"); // board | table
    const [stageFilter, setStageFilter] = useState("");
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);
    const [saving, setSaving] = useState(false);

    const [crmForm, setCrmForm] = useState({
        crm_stage: "lead",
        assigned_sales_name: "",
        next_followup_at: "",
        crm_notes: "",
        followup_30d_status: "not_started",
        followup_30d_start_date: "",
        followup_30d_end_date: "",
        followup_30d_notes: "",
    });

    const loadCases = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (stageFilter) params.set("crm_stage", stageFilter);
            if (search.trim()) params.set("search", search.trim());
            const qs = params.toString() ? `?${params.toString()}` : "";
            const res = await apiRequest(`/admin/cases${qs}`);
            setCases(res.data || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [stageFilter, search]);

    useEffect(() => {
        loadCases();
    }, [loadCases]);

    const openEditCrm = (row) => {
        setSelected(row);
        setCrmForm({
            crm_stage: row.crm_stage || "lead",
            assigned_sales_name: row.assigned_sales_name || "",
            next_followup_at: row.next_followup_at ? String(row.next_followup_at).slice(0, 16) : "",
            crm_notes: row.crm_notes || "",
            followup_30d_status: row.followup_30d_status || "not_started",
            followup_30d_start_date: row.followup_30d_start_date ? String(row.followup_30d_start_date).slice(0, 10) : "",
            followup_30d_end_date: row.followup_30d_end_date ? String(row.followup_30d_end_date).slice(0, 10) : "",
            followup_30d_notes: row.followup_30d_notes || "",
        });
    };

    const handleQuickMoveStage = async (row, nextStage) => {
        setSaving(true);
        try {
            await apiRequest(`/admin/cases/${row.id}`, {
                method: "PATCH",
                body: {
                    status: row.status || "submitted",
                    crm_stage: nextStage,
                },
            });
            toast.success(t("تم تحديث مرحلة CRM بنجاح.", "CRM stage updated.", "Étape CRM mise à jour."));
            loadCases();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleSaveCrm = async (e) => {
        e.preventDefault();
        if (!selected) return;
        setSaving(true);
        try {
            await apiRequest(`/admin/cases/${selected.id}`, {
                method: "PATCH",
                body: {
                    status: selected.status || "submitted",
                    crm_stage: crmForm.crm_stage,
                    assigned_sales_name: crmForm.assigned_sales_name || null,
                    next_followup_at: crmForm.next_followup_at || null,
                    crm_notes: crmForm.crm_notes || null,
                    followup_30d_status: crmForm.followup_30d_status,
                    followup_30d_start_date: crmForm.followup_30d_start_date || null,
                    followup_30d_end_date: crmForm.followup_30d_end_date || null,
                    followup_30d_notes: crmForm.followup_30d_notes || null,
                },
            });
            toast.success(
                t(
                    "تم حفظ تحديثات CRM والمتابعة بنجاح.",
                    "CRM pipeline & follow-up saved successfully.",
                    "Suivi CRM enregistré avec succès."
                )
            );
            setSelected(null);
            loadCases();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const stats = useMemo(() => {
        const now = Date.now();
        const dueFollowups = cases.filter(
            (c) => c.next_followup_at && new Date(c.next_followup_at).getTime() <= now && !["won", "lost"].includes(c.crm_stage)
        ).length;
        const active30d = cases.filter((c) => c.followup_30d_status === "active").length;
        const wonValue = cases
            .filter((c) => c.crm_stage === "won")
            .reduce((sum, c) => sum + Number(c.estimated_total || 0), 0);
        return {
            total: cases.length,
            dueFollowups,
            active30d,
            wonValue,
        };
    }, [cases]);

    const getStageObj = (code) => stages.find((s) => s.value === code) || stages[0];

    const columns = [
        { name: t("كود الحالة", "Case Code", "Code"), selector: (r) => r.case_code, width: "145px" },
        { name: t("المريض / العميل", "Patient / Lead", "Patient / Prospect"), selector: (r) => r.patient_name, minWidth: "150px", wrap: true },
        { name: t("التخصص", "Specialty", "Spécialité"), selector: (r) => r.specialty, minWidth: "140px", wrap: true },
        {
            name: t("مرحلة CRM", "CRM Stage", "Étape CRM"),
            cell: (r) => {
                const st = getStageObj(r.crm_stage || "lead");
                return (
                    <span style={{ padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, background: st.bg, color: st.color }}>
                        {st.label}
                    </span>
                );
            },
            width: "165px",
        },
        { name: t("مسؤول المتابعة", "Sales Rep", "Responsable"), selector: (r) => r.assigned_sales_name || "—", width: "135px", wrap: true },
        {
            name: t("المتابعة القادمة", "Next Follow-Up", "Prochain suivi"),
            selector: (r) => (r.next_followup_at ? new Date(r.next_followup_at).toLocaleString(dateLocale) : "—"),
            minWidth: "155px",
        },
        {
            name: t("متابعة 30 يوم", "30-Day Follow-Up", "Suivi 30j"),
            selector: (r) => r.followup_30d_status || "not_started",
            width: "120px",
        },
        {
            name: t("التحكم", "Actions", "Actions"),
            cell: (r) => (
                <div className="control">
                    <div className="list-more">
                        <button className="edit" title={t("تحديث CRM", "Update CRM", "Modifier CRM")} onClick={() => openEditCrm(r)}>
                            <Edit size={16} />
                        </button>
                    </div>
                </div>
            ),
            width: "90px",
        },
    ];

    return (
        <div className="crm-pipeline-page">
            <div className="head-page">
                <h2>
                    <TrendingUp size={20} style={{ verticalAlign: "middle", marginInlineEnd: 8 }} />
                    {t("إدارة المبيعات والمتابعة (CRM)", "CRM & Sales Pipeline", "CRM & Suivi Commercial")} ({cases.length})
                </h2>
                <div style={{ display: "flex", gap: 8 }}>
                    <button
                        type="button"
                        onClick={() => setViewMode("board")}
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            background: viewMode === "board" ? "#00204a" : "#e2e8f0",
                            color: viewMode === "board" ? "#fff" : "#1e293b",
                        }}
                    >
                        <Kanban size={16} /> {t("لوحة المراحل", "Pipeline Board", "Tableau Kanban")}
                    </button>
                    <button
                        type="button"
                        onClick={() => setViewMode("table")}
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            background: viewMode === "table" ? "#00204a" : "#e2e8f0",
                            color: viewMode === "table" ? "#fff" : "#1e293b",
                        }}
                    >
                        <List size={16} /> {t("جدول المتابعة", "Table View", "Vue Tableau")}
                    </button>
                </div>
            </div>

            {/* KPI Strip */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12, marginBottom: 18 }}>
                <div style={{ background: "#0b1f3a", color: "#fff", padding: "14px 16px", borderRadius: 14 }}>
                    <div style={{ fontSize: 12.5, opacity: 0.85 }}>{t("إجمالي الفرص والحالات", "Total CRM Leads & Cases", "Total prospects")}</div>
                    <strong style={{ fontSize: 22, display: "block", marginTop: 4 }}>{stats.total}</strong>
                </div>
                <div style={{ background: "#fef3c7", color: "#92400e", padding: "14px 16px", borderRadius: 14 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700 }}>{t("متابعات مستحقة الآن", "Due Follow-Ups", "Suivis en retard")}</div>
                    <strong style={{ fontSize: 22, display: "block", marginTop: 4 }}>{stats.dueFollowups}</strong>
                </div>
                <div style={{ background: "#e0f2fe", color: "#075985", padding: "14px 16px", borderRadius: 14 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700 }}>{t("متابعة 30 يوم نشطة", "Active 30-Day Follow-Ups", "Suivis 30j actifs")}</div>
                    <strong style={{ fontSize: 22, display: "block", marginTop: 4 }}>{stats.active30d}</strong>
                </div>
                <div style={{ background: "#dcfce7", color: "#166534", padding: "14px 16px", borderRadius: 14 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700 }}>{t("قيمة الصفقات المغلقة (Won)", "Closed Won Value", "Valeur gagnée")}</div>
                    <strong style={{ fontSize: 22, display: "block", marginTop: 4 }}>${stats.wonValue.toLocaleString()}</strong>
                </div>
            </div>

            <div className="mt-filters">
                <input
                    type="text"
                    placeholder={t("بحث بكود الحالة أو اسم المريض أو التخصص...", "Search by case code, patient, or specialty...", "Rechercher...")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
                    <option value="">{t("كل مراحل CRM", "All CRM Stages", "Toutes étapes CRM")}</option>
                    {stages.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                </select>
            </div>

            {loading ? (
                <p style={{ color: "#64748b", padding: 20 }}>{t("جاري تحميل مسار CRM...", "Loading CRM pipeline...", "Chargement du CRM...")}</p>
            ) : viewMode === "board" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14, alignItems: "start" }}>
                    {stages.map((st) => {
                        const colItems = cases.filter((c) => (c.crm_stage || "lead") === st.value);
                        return (
                            <div
                                key={st.value}
                                style={{
                                    background: "#ffffff",
                                    borderRadius: 14,
                                    border: "1px solid #e2e8f0",
                                    padding: 12,
                                    minHeight: 220,
                                }}
                            >
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, paddingBottom: 8, borderBottom: "1px solid #f1f5f9" }}>
                                    <span style={{ fontSize: 13, fontWeight: 800, color: st.color, background: st.bg, padding: "4px 10px", borderRadius: 999 }}>
                                        {st.label}
                                    </span>
                                    <strong style={{ fontSize: 13, color: "#475569" }}>{colItems.length}</strong>
                                </div>

                                {colItems.length === 0 ? (
                                    <p style={{ fontSize: 12.5, color: "#94a3b8", textAlign: "center", paddingBlock: 18 }}>
                                        {t("لا توجد حالات في هذه المرحلة", "No cases in this stage", "Aucun dossier")}
                                    </p>
                                ) : (
                                    <div style={{ display: "grid", gap: 10 }}>
                                        {colItems.map((c) => (
                                            <div
                                                key={c.id}
                                                style={{
                                                    border: "1px solid #e2e8f0",
                                                    borderRadius: 10,
                                                    padding: 10,
                                                    background: "#f8fafc",
                                                    display: "grid",
                                                    gap: 6,
                                                }}
                                            >
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                    <strong style={{ fontSize: 12.5, color: "#00204a" }}>{c.case_code}</strong>
                                                    <span style={{ fontSize: 12, fontWeight: 700, color: "#0f766e" }}>
                                                        ${c.estimated_total || 0}
                                                    </span>
                                                </div>
                                                <div style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>{c.patient_name}</div>
                                                <div style={{ fontSize: 12, color: "#64748b" }}>{c.specialty}</div>
                                                {c.next_followup_at && (
                                                    <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11.5, color: "#b45309", fontWeight: 600 }}>
                                                        <CalendarClock size={13} />
                                                        <span>{new Date(c.next_followup_at).toLocaleString(dateLocale)}</span>
                                                    </div>
                                                )}
                                                <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                                                    <select
                                                        value={c.crm_stage || "lead"}
                                                        disabled={saving}
                                                        onChange={(e) => handleQuickMoveStage(c, e.target.value)}
                                                        style={{ flex: 1, fontSize: 11.5, padding: "4px 6px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff" }}
                                                    >
                                                        {stages.map((opt) => (
                                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                                        ))}
                                                    </select>
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditCrm(c)}
                                                        title={t("تفاصيل المتابعة", "Follow-Up Details", "Détails")}
                                                        style={{ padding: "4px 8px", borderRadius: 6, border: "none", background: "#00204a", color: "#fff", cursor: "pointer" }}
                                                    >
                                                        <PhoneCall size={13} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="table">
                    <DataTable
                        progressPending={loading}
                        noDataComponent={t("لا توجد حالات في مسار CRM", "No CRM leads found", "Aucun dossier CRM")}
                        columns={columns}
                        data={cases}
                        pagination
                        customStyles={customStyles}
                    />
                </div>
            )}

            {selected && (
                <PopupModel closePopup={() => setSelected(null)}>
                    <form className="mt-modal-form" onSubmit={handleSaveCrm}>
                        <h2>
                            {t("إدارة متابعة CRM:", "Manage CRM Follow-Up:", "Suivi CRM :")} {selected.case_code}
                        </h2>
                        <p style={{ margin: "0 0 8px", fontSize: 13.5, color: "#475569" }}>
                            <strong>{selected.patient_name}</strong> — {selected.specialty} ({selected.patient_phone || selected.patient_email || "—"})
                        </p>
                        <div className="grid-2">
                            <label>
                                {t("مرحلة المبيعات (CRM)", "CRM Pipeline Stage", "Étape CRM")}
                                <select value={crmForm.crm_stage} onChange={(e) => setCrmForm({ ...crmForm, crm_stage: e.target.value })}>
                                    {stages.map((s) => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                {t("مسؤول المبيعات / المنسق", "Assigned Sales / Coordinator", "Responsable CRM")}
                                <input value={crmForm.assigned_sales_name} onChange={(e) => setCrmForm({ ...crmForm, assigned_sales_name: e.target.value })} />
                            </label>
                            <label>
                                {t("موعد المتابعة القادم", "Next Scheduled Follow-Up", "Prochain suivi")}
                                <input type="datetime-local" value={crmForm.next_followup_at} onChange={(e) => setCrmForm({ ...crmForm, next_followup_at: e.target.value })} />
                            </label>
                            <label>
                                {t("حالة متابعة 30 يوم بعد العودة", "30-Day Post-Return Follow-Up", "Suivi 30 jours")}
                                <select value={crmForm.followup_30d_status} onChange={(e) => setCrmForm({ ...crmForm, followup_30d_status: e.target.value })}>
                                    <option value="not_started">{t("لم تبدأ", "Not Started", "Non démarré")}</option>
                                    <option value="active">{t("نشطة (30 يوم)", "Active (30-Day Window)", "Actif (30j)")}</option>
                                    <option value="completed">{t("مكتملة", "Completed", "Terminé")}</option>
                                </select>
                            </label>
                            <label>
                                {t("بداية متابعة 30 يوم", "30-Day Start Date", "Début 30j")}
                                <input type="date" value={crmForm.followup_30d_start_date} onChange={(e) => setCrmForm({ ...crmForm, followup_30d_start_date: e.target.value })} />
                            </label>
                            <label>
                                {t("نهاية متابعة 30 يوم", "30-Day End Date", "Fin 30j")}
                                <input type="date" value={crmForm.followup_30d_end_date} onChange={(e) => setCrmForm({ ...crmForm, followup_30d_end_date: e.target.value })} />
                            </label>
                        </div>
                        <label>
                            {t("ملاحظات CRM والمتابعة", "CRM & Sales Follow-Up Notes", "Notes CRM")}
                            <textarea value={crmForm.crm_notes} onChange={(e) => setCrmForm({ ...crmForm, crm_notes: e.target.value })} />
                        </label>
                        <label>
                            {t("ملاحظات متابعة 30 يوم الطبية", "30-Day Post-Return Notes", "Notes suivi 30 jours")}
                            <textarea value={crmForm.followup_30d_notes} onChange={(e) => setCrmForm({ ...crmForm, followup_30d_notes: e.target.value })} />
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? t("جاري الحفظ...", "Saving...", "Enregistrement...") : t("حفظ تحديث CRM", "Save CRM Update", "Enregistrer")}
                        </button>
                    </form>
                </PopupModel>
            )}
        </div>
    );
};

export default CrmPipeline;
