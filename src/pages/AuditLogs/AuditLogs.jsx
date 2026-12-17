import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { RefreshCw, ShieldAlert } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";

const AuditLogs = () => {
    const user = getAuthUser();
    const canViewSystem = hasPermission(user, "view_audit_logs");
    const canViewDocs = hasPermission(user, "manage_consultations");

    const [tab, setTab] = useState(canViewSystem ? "system" : "documents");
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [total, setTotal] = useState(0);

    const loadLogs = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ per_page: "50" });
            if (search.trim()) params.set("search", search.trim());
            const endpoint =
                tab === "system"
                    ? `/admin/system-audit-logs?${params.toString()}`
                    : `/admin/document-audit-logs?${params.toString()}`;
            const res = await apiRequest(endpoint);
            setItems(res.data?.items || []);
            setTotal(res.data?.pagination?.total || 0);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [tab, search]);

    useEffect(() => {
        loadLogs();
    }, [loadLogs]);

    const columns =
        tab === "system"
            ? [
                  { name: "#", selector: (r) => r.id, width: "65px" },
                  { name: "الإجراء", selector: (r) => r.action, minWidth: "175px", wrap: true },
                  { name: "الكيان", selector: (r) => `${r.entity_type}${r.entity_id ? ` #${r.entity_id}` : ""}`, minWidth: "165px" },
                  { name: "المنفّذ", selector: (r) => `${r.actor?.name || "—"} (${r.actor_role || "—"})`, minWidth: "160px", wrap: true },
                  { name: "السبب / الملاحظة", selector: (r) => r.reason || "—", minWidth: "170px", wrap: true },
                  { name: "IP", cell: (r) => <span dir="ltr">{r.ip_address || "—"}</span>, width: "120px" },
                  { name: "التوقيت", selector: (r) => (r.created_at ? new Date(r.created_at).toLocaleString("ar-EG") : "—"), minWidth: "150px" },
              ]
            : [
                  { name: "#", selector: (r) => r.id, width: "65px" },
                  { name: "العملية", selector: (r) => r.action, width: "130px" },
                  { name: "المورد", selector: (r) => `${r.resource_type}${r.resource_id ? ` #${r.resource_id}` : ""}`, minWidth: "165px" },
                  { name: "المستخدم", selector: (r) => `${r.actor?.name || "زائر"} (${r.actor_role || "—"})`, minWidth: "160px", wrap: true },
                  { name: "التفاصيل", selector: (r) => r.meta?.original_name || "—", minWidth: "150px", wrap: true },
                  { name: "IP", cell: (r) => <span dir="ltr">{r.ip_address || "—"}</span>, width: "120px" },
                  { name: "التوقيت", selector: (r) => (r.created_at ? new Date(r.created_at).toLocaleString("ar-EG") : "—"), minWidth: "150px" },
              ];

    return (
        <div className="services-page">
            <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
                <div>
                    <h2 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}>
                        <ShieldAlert size={22} /> سجل التدقيق الشامل غير القابل للحذف ({total})
                    </h2>
                </div>
                <button type="button" onClick={loadLogs} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 8, cursor: "pointer" }}>
                    <RefreshCw size={15} /> تحديث
                </button>
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
                {canViewSystem && (
                    <button
                        type="button"
                        onClick={() => setTab("system")}
                        style={{
                            padding: "8px 16px",
                            borderRadius: 999,
                            border: "1px solid #00204a",
                            background: tab === "system" ? "#00204a" : "#fff",
                            color: tab === "system" ? "#fff" : "#00204a",
                            fontWeight: 700,
                            cursor: "pointer",
                        }}
                    >
                        سجل النظام والاعتمادات والمالية
                    </button>
                )}
                {canViewDocs && (
                    <button
                        type="button"
                        onClick={() => setTab("documents")}
                        style={{
                            padding: "8px 16px",
                            borderRadius: 999,
                            border: "1px solid #00204a",
                            background: tab === "documents" ? "#00204a" : "#fff",
                            color: tab === "documents" ? "#fff" : "#00204a",
                            fontWeight: 700,
                            cursor: "pointer",
                        }}
                    >
                        سجل الملفات الطبية
                    </button>
                )}
            </div>

            <div className="mt-filters">
                <input
                    type="text"
                    placeholder="بحث بالإجراء، المستخدم، السبب، أو IP..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ minWidth: 260 }}
                />
            </div>

            <div className="table">
                <DataTable
                    columns={columns}
                    data={items}
                    progressPending={loading}
                    pagination
                    highlightOnHover
                    responsive
                    customStyles={customStyles}
                    noDataComponent="لا توجد سجلات تدقيق حالياً."
                />
            </div>
        </div>
    );
};

export default AuditLogs;
