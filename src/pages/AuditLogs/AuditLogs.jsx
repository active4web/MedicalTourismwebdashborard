import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { RefreshCw, ShieldAlert } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";

const ACTION_OPTIONS = [
    { value: "", label: "كل العمليات" },
    { value: "upload", label: "رفع ملف طبي" },
    { value: "download", label: "تحميل ملف طبي" },
    { value: "delete", label: "حذف ملف طبي" },
    { value: "share_created", label: "إنشاء رابط مشاركة" },
    { value: "share_viewed", label: "استعراض رابط مشاركة" },
];

const RESOURCE_OPTIONS = [
    { value: "", label: "كل الموارد" },
    { value: "patient_document", label: "مستندات المريض" },
    { value: "consultation_report", label: "تقارير الاستشارات" },
    { value: "medical_profile", label: "الملف الطبي" },
];

const ACTION_BADGE = {
    upload: { label: "رفع", bg: "#e0f2fe", color: "#0369a1" },
    download: { label: "تحميل", bg: "#dcfce7", color: "#15803d" },
    delete: { label: "حذف", bg: "#fee2e2", color: "#b91c1c" },
    share_created: { label: "رابط مشاركة", bg: "#fef3c7", color: "#b45309" },
    share_viewed: { label: "عرض مشاركة", bg: "#ede9fe", color: "#6d28d9" },
};

const RESOURCE_LABELS = {
    patient_document: "مستند مريض خاص",
    consultation_report: "تقرير استشارة/عرض سعر",
    medical_profile: "ملف طبي",
};

const AuditLogs = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionFilter, setActionFilter] = useState("");
    const [resourceFilter, setResourceFilter] = useState("");
    const [search, setSearch] = useState("");
    const [total, setTotal] = useState(0);

    const loadLogs = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ per_page: "50" });
            if (actionFilter) params.set("action", actionFilter);
            if (resourceFilter) params.set("resource_type", resourceFilter);
            if (search.trim()) params.set("search", search.trim());
            const res = await apiRequest(`/admin/document-audit-logs?${params.toString()}`);
            setItems(res.data?.items || []);
            setTotal(res.data?.pagination?.total || 0);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [actionFilter, resourceFilter, search]);

    useEffect(() => {
        loadLogs();
    }, [loadLogs]);

    const columns = [
        { name: "#", selector: (r) => r.id, width: "65px" },
        {
            name: "العملية",
            width: "130px",
            cell: (r) => {
                const badge = ACTION_BADGE[r.action] || {
                    label: r.action,
                    bg: "#f1f5f9",
                    color: "#334155",
                };
                return (
                    <span
                        style={{
                            padding: "4px 10px",
                            borderRadius: "999px",
                            fontSize: "12px",
                            fontWeight: 700,
                            background: badge.bg,
                            color: badge.color,
                        }}
                    >
                        {badge.label}
                    </span>
                );
            },
        },
        {
            name: "نوع المورد",
            minWidth: "165px",
            selector: (r) =>
                `${RESOURCE_LABELS[r.resource_type] || r.resource_type}${
                    r.resource_id ? ` #${r.resource_id}` : ""
                }`,
        },
        {
            name: "المستخدم",
            minWidth: "170px",
            wrap: true,
            cell: (r) => (
                <div>
                    <div style={{ fontWeight: 600 }}>
                        {r.actor?.name || (r.actor_role === "guest" ? "زائر (نموذج عام)" : "—")}
                    </div>
                    {r.actor?.email && (
                        <div style={{ fontSize: "12px", color: "#64748b", direction: "ltr" }}>
                            {r.actor.email}
                        </div>
                    )}
                </div>
            ),
        },
        {
            name: "الدور",
            width: "105px",
            selector: (r) => r.actor_role || "—",
        },
        {
            name: "اسم الملف / التفاصيل",
            minWidth: "170px",
            wrap: true,
            selector: (r) => r.meta?.original_name || r.meta?.category || "—",
        },
        {
            name: "عنوان IP",
            width: "130px",
            cell: (r) => <span style={{ direction: "ltr" }}>{r.ip_address || "—"}</span>,
        },
        {
            name: "التوقيت",
            minWidth: "155px",
            selector: (r) =>
                r.created_at ? new Date(r.created_at).toLocaleString("ar-EG") : "—",
        },
    ];

    return (
        <div className="services-page">
            <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "18px" }}>
                <div>
                    <h2 style={{ display: "flex", alignItems: "center", gap: "8px", margin: 0 }}>
                        <ShieldAlert size={22} />
                        سجل تدقيق الملفات الطبية
                    </h2>
                    <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "13px" }}>
                        تتبع فوري لكل عمليات الرفع والتحميل والحذف والمشاركة للتقارير الطبية الخاصة (الإجمالي: {total})
                    </p>
                </div>
                <button
                    type="button"
                    className="btn-primary"
                    onClick={loadLogs}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "8px", cursor: "pointer" }}
                >
                    <RefreshCw size={15} />
                    تحديث السجل
                </button>
            </div>

            <div className="filters-bar" style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "16px" }}>
                <input
                    type="text"
                    placeholder="بحث بالبريد، الاسم، أو IP..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ flex: "1 1 220px", padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
                <select
                    value={actionFilter}
                    onChange={(e) => setActionFilter(e.target.value)}
                    style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", minWidth: "160px" }}
                >
                    {ACTION_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                </select>
                <select
                    value={resourceFilter}
                    onChange={(e) => setResourceFilter(e.target.value)}
                    style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", minWidth: "170px" }}
                >
                    {RESOURCE_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                </select>
            </div>

            <div className="table-wrap">
                <DataTable
                    columns={columns}
                    data={items}
                    progressPending={loading}
                    pagination
                    highlightOnHover
                    responsive
                    customStyles={customStyles}
                    noDataComponent="لا توجد عمليات مسجلة في سجل تدقيق الملفات الطبية حتى الآن."
                />
            </div>
        </div>
    );
};

export default AuditLogs;
