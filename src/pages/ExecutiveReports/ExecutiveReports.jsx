import "./ExecutiveReports.scss";
import { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Award, BarChart3, Globe2, RefreshCw, Stethoscope, TrendingUp, Wallet } from "lucide-react";
import { toast } from "react-toastify";
import { apiRequest } from "../../api/client";
import { customStyles } from "../../utils/CoustomStyle";

const ExecutiveReports = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadReport = async () => {
        setLoading(true);
        try {
            const res = await apiRequest("/admin/reports/executive");
            setData(res.data || null);
        } catch (err) {
            toast.error(err.message || "تعذر تحميل التقارير التنفيذية.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReport();
    }, []);

    const kpis = data?.kpis || {};
    const monthly = data?.monthly_revenue || [];
    const topProviders = data?.top_providers || [];
    const countries = data?.demand_by_country || [];
    const specialties = data?.demand_by_specialty || [];
    const maxGross = Math.max(1, ...monthly.map((m) => Number(m.gross_amount || 0)));

    const providerCols = [
        { name: "#", cell: (_, i) => <strong>{i + 1}</strong>, width: "55px" },
        {
            name: "مقدم الخدمة",
            minWidth: "180px",
            wrap: true,
            cell: (r) => (
                <div>
                    <strong>{r.organization_name}</strong>
                    <div style={{ fontSize: 12, color: "#64748b" }}>
                        {r.provider_type} • {r.city || r.country}
                    </div>
                </div>
            ),
        },
        { name: "التخصص", selector: (r) => r.specialty || "—", minWidth: "130px", wrap: true },
        {
            name: "سنوات الخبرة",
            selector: (r) => (r.experience_years != null ? `${r.experience_years} سنة` : "—"),
            width: "110px",
        },
        {
            name: "عمليات ناجحة",
            selector: (r) => r.successful_procedures_count ?? 0,
            width: "115px",
        },
        {
            name: "نسبة التوصية",
            cell: (r) =>
                r.recommendation_rate != null ? (
                    <span className="mt-badge active">{r.recommendation_rate}%</span>
                ) : (
                    "—"
                ),
            width: "115px",
        },
        {
            name: "الإيرادات",
            selector: (r) => `$${Number(r.gross_revenue || 0).toLocaleString()}`,
            width: "120px",
        },
        {
            name: "عمولة المنصة",
            selector: (r) => `$${Number(r.platform_commission || 0).toLocaleString()}`,
            width: "120px",
        },
    ];

    return (
        <div className="executive-reports">
            <div className="head-page">
                <h2>
                    <BarChart3 size={22} />
                    التقارير التنفيذية وتحليلات الأداء
                </h2>
                <button type="button" onClick={loadReport} disabled={loading}>
                    <RefreshCw size={15} className={loading ? "spin" : ""} />
                    تحديث البيانات
                </button>
            </div>

            <div className="report-kpis">
                <div className="kpi-box tone-navy">
                    <div className="kpi-head">
                        <span>إجمالي حجم العمليات</span>
                        <Wallet size={20} />
                    </div>
                    <strong>${Number(kpis.gross_revenue || 0).toLocaleString()}</strong>
                </div>
                <div className="kpi-box tone-teal">
                    <div className="kpi-head">
                        <span>أرباح وعمولات المنصة</span>
                        <TrendingUp size={20} />
                    </div>
                    <strong>${Number(kpis.platform_commission || 0).toLocaleString()}</strong>
                </div>
                <div className="kpi-box tone-sky">
                    <div className="kpi-head">
                        <span>إجمالي الحالات الطبية</span>
                        <Stethoscope size={20} />
                    </div>
                    <strong>{kpis.total_cases ?? 0}</strong>
                </div>
                <div className="kpi-box tone-gold">
                    <div className="kpi-head">
                        <span>مقدمو الخدمة المعتمدون</span>
                        <Award size={20} />
                    </div>
                    <strong>{kpis.approved_providers_count ?? 0}</strong>
                </div>
                <div className="kpi-box tone-indigo">
                    <div className="kpi-head">
                        <span>الدول الأكثر طلباً</span>
                        <Globe2 size={20} />
                    </div>
                    <strong>{kpis.countries_count ?? 0}</strong>
                </div>
            </div>

            <div className="reports-grid">
                <section className="report-card">
                    <div className="card-head">
                        <h3>تقرير الأرباح والإيرادات الشهرية</h3>
                        <span>الإجمالي مقابل عمولة المنصة (USD)</span>
                    </div>
                    {monthly.length === 0 ? (
                        <p className="empty-note">لا توجد بيانات شهرية مسجلة حتى الآن.</p>
                    ) : (
                        <div className="monthly-bars">
                            {monthly.map((m) => {
                                const grossPct = Math.max(6, Math.round((Number(m.gross_amount || 0) / maxGross) * 100));
                                const commPct = Math.max(4, Math.round((Number(m.commission_amount || 0) / maxGross) * 100));
                                return (
                                    <div className="month-row" key={m.month}>
                                        <div className="month-label">
                                            <strong>{m.month}</strong>
                                            <span>{m.cases_count} حالة</span>
                                        </div>
                                        <div className="bars-track">
                                            <div className="bar gross" style={{ width: `${grossPct}%` }}>
                                                <span>إجمالي: ${Number(m.gross_amount).toLocaleString()}</span>
                                            </div>
                                            <div className="bar comm" style={{ width: `${commPct}%` }}>
                                                <span>عمولة: ${Number(m.commission_amount).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                <section className="report-card">
                    <div className="card-head">
                        <h3>خريطة الطلب حسب الدول (Heatmap)</h3>
                        <span>توزيع الحالات والاستشارات جغرافياً</span>
                    </div>
                    {countries.length === 0 ? (
                        <p className="empty-note">لا توجد طلبات مسجلة بعد.</p>
                    ) : (
                        <div className="heatmap-list">
                            {countries.map((c) => (
                                <div className="heat-row" key={c.country}>
                                    <div className="heat-top">
                                        <strong>{c.country}</strong>
                                        <span>
                                            {c.requests_count} طلب ({c.share_percent}%)
                                        </span>
                                    </div>
                                    <div className="heat-track">
                                        <div
                                            className="heat-fill"
                                            style={{ width: `${Math.max(8, c.share_percent)}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {specialties.length > 0 && (
                        <div className="specialty-pills">
                            <h4>أكثر التخصصات طلباً</h4>
                            <div className="pills-wrap">
                                {specialties.map((s) => (
                                    <span className="spec-pill" key={s.specialty}>
                                        {s.specialty} <strong>({s.cases_count})</strong>
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </div>

            <section className="report-card">
                <div className="card-head">
                    <h3>أعلى 10 مقدمي خدمات (Top 10 Providers)</h3>
                    <span>مرتّبون حسب الإيرادات والعمليات الناجحة</span>
                </div>
                <div className="table" style={{ border: "none", boxShadow: "none", padding: 0 }}>
                    <DataTable
                        progressPending={loading}
                        columns={providerCols}
                        data={topProviders}
                        customStyles={customStyles}
                        noDataComponent="لا يوجد مقدمو خدمة معتمدون حتى الآن."
                    />
                </div>
            </section>
        </div>
    );
};

export default ExecutiveReports;
