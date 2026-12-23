import "./Home.scss";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
    ArrowLeft,
    BadgeCheck,
    Briefcase,
    Building2,
    ClipboardList,
    Inbox,
    Mail,
    MessageSquareText,
    Package,
    ShieldCheck,
    Users,
    Wallet,
} from "lucide-react";
import { apiRequest } from "../../api/client";
import { getAuthUser } from "../../utils/CookisAuth";

const Home = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const user = getAuthUser();

    useEffect(() => {
        apiRequest("/admin/dashboard-stats")
            .then((res) => setStats(res.data))
            .catch((err) => toast.error(err.message))
            .finally(() => setLoading(false));
    }, []);

    const STATUS_AR = {
        pending: "قيد الانتظار",
        reviewing: "قيد المراجعة",
        scheduled: "مجدولة",
        completed: "مكتملة",
        cancelled: "ملغاة",
        new: "جديدة",
        read: "مقروءة",
        replied: "تم الرد",
    };

    const TYPE_AR = {
        consultation: "استشارة طبية",
        service_inquiry: "استفسار خدمة",
        package_booking: "حجز باقة",
        custom_package: "باقة مخصصة",
        general: "عام",
    };

    const counts = stats?.counts || {};

    const kpiCards = [
        {
            key: "services",
            label: "الخدمات الطبية",
            value: counts.services ?? 0,
            sub: `${counts.active_services ?? counts.services ?? 0} مفعّلة من الإجمالي`,
            icon: <Briefcase size={22} />,
            tone: "teal",
            path: "/services",
        },
        {
            key: "partners",
            label: "الشركاء والمستشفيات",
            value: counts.partners ?? 0,
            sub: `${counts.active_partners ?? counts.partners ?? 0} مفعّل من الإجمالي`,
            icon: <Building2 size={22} />,
            tone: "sky",
            path: "/partners",
        },
        {
            key: "packages",
            label: "الباقات العلاجية",
            value: counts.packages ?? 0,
            sub: `${counts.active_packages ?? counts.packages ?? 0} مفعّلة من الإجمالي`,
            icon: <Package size={22} />,
            tone: "amber",
            path: "/packages",
        },
        {
            key: "cases",
            label: "الحالات الطبية",
            value: counts.medical_cases ?? 0,
            sub: `${counts.active_cases ?? 0} حالة نشطة`,
            icon: <ClipboardList size={22} />,
            tone: "indigo",
            path: "/medical-cases",
        },
        {
            key: "consultations",
            label: "استشارات العملاء",
            value: counts.consultations ?? 0,
            sub: `${counts.pending_consultations ?? 0} قيد الانتظار`,
            icon: <ClipboardList size={22} />,
            tone: "indigo",
            path: "/customer-consulting",
        },
        {
            key: "messages",
            label: "رسائل التواصل",
            value: counts.contact_messages ?? 0,
            sub: `${counts.unread_messages ?? 0} غير مقروءة`,
            icon: <Mail size={22} />,
            tone: "rose",
            path: "/communication-clients",
        },
        {
            key: "users",
            label: "المستخدمين",
            value: counts.users ?? 0,
            sub: "الحسابات المسجلة بالنظام",
            icon: <Users size={22} />,
            tone: "emerald",
            path: "/users-permissions",
        },
    ];

    const quickLinks = [
        { title: "الخدمات الطبية", desc: "إضافة وتعديل التخصصات والخدمات", path: "/services", icon: <Briefcase size={18} /> },
        { title: "الشركاء والمستشفيات", desc: "إدارة المستشفيات والمراكز المعتمدة", path: "/partners", icon: <Building2 size={18} /> },
        { title: "الباقات العلاجية", desc: "تحديث الباقات والأسعار والمحتوى", path: "/packages", icon: <Package size={18} /> },
        { title: "اعتماد مقدمي الخدمة", desc: "مراجعة طلبات الانضمام الجديدة", path: "/provider-approvals", icon: <BadgeCheck size={18} /> },
        { title: "المحاسبة والتسويات", desc: "متابعة العمولات والفواتير المالية", path: "/finance", icon: <Wallet size={18} /> },
        { title: "المستخدمين والصلاحيات", desc: "إدارة فرق العمل والأدوار", path: "/users-permissions", icon: <ShieldCheck size={18} /> },
    ];

    return (
        <div className="home">
            <section className="hero-banner">
                <div className="hero-content">
                    <span className="hero-eyebrow">البوابة الإلكترونية للسياحة العلاجية المصرية</span>
                    <h2>مرحباً، {user?.name || "فريق الإدارة"}</h2>
                    <p>
                        متابعة فورية للخدمات الطبية، الشركاء والمستشفيات، الباقات العلاجية، وطلبات
                        المرضى الدوليين من مكان واحد.
                    </p>
                </div>
                <div className="hero-logo-card">
                    <img src={`${import.meta.env.BASE_URL}logo.png`} alt="سياحة علاجية مصر" />
                </div>
            </section>

            <section className="statistics" aria-label="الإحصائيات الرئيسية">
                {kpiCards.map((card) => (
                    <Link key={card.key} to={card.path} className={`kpi-card tone-${card.tone}`}>
                        <div className="kpi-top">
                            <span className="kpi-label">{card.label}</span>
                            <div className="kpi-icon">{card.icon}</div>
                        </div>
                        <div className="kpi-value">{loading ? "..." : card.value}</div>
                        <div className="kpi-sub">
                            <span>{card.sub}</span>
                            <ArrowLeft size={14} className="kpi-arrow" />
                        </div>
                    </Link>
                ))}
            </section>

            <section className="quick-links">
                <div className="section-head">
                    <h2>الوصول السريع</h2>
                    <span>اختصارات لأهم أقسام الإدارة اليومية</span>
                </div>
                <div className="links-grid">
                    {quickLinks.map((el) => (
                        <Link key={el.path} to={el.path} className="quick-card">
                            <div className="quick-icon">{el.icon}</div>
                            <div className="quick-text">
                                <strong>{el.title}</strong>
                                <span>{el.desc}</span>
                            </div>
                            <ArrowLeft size={16} className="quick-arrow" />
                        </Link>
                    ))}
                </div>
            </section>

            <section className="mt-recent-grid">
                <div className="card">
                    <h3>
                        <span className="card-title-with-icon">
                            <ClipboardList size={18} />
                            أحدث الاستشارات والطلبات
                        </span>
                        <Link to="/customer-consulting" className="view-all-link">
                            عرض الكل
                        </Link>
                    </h3>
                    {(stats?.recent_consultations || []).length === 0 ? (
                        <div className="empty-state">
                            <Inbox size={32} />
                            <p>لا توجد استشارات مسجلة حتى الآن.</p>
                        </div>
                    ) : (
                        stats.recent_consultations.map((c) => (
                            <div className="row-item" key={c.id}>
                                <div className="row-main">
                                    <strong>{c.full_name}</strong>
                                    <div className="row-sub">
                                        {c.email} • {TYPE_AR[c.type] || c.type}
                                    </div>
                                </div>
                                <span className={`mt-badge ${c.status}`}>{STATUS_AR[c.status] || c.status}</span>
                            </div>
                        ))
                    )}
                </div>

                <div className="card">
                    <h3>
                        <span className="card-title-with-icon">
                            <MessageSquareText size={18} />
                            أحدث رسائل التواصل
                        </span>
                        <Link to="/communication-clients" className="view-all-link">
                            عرض الكل
                        </Link>
                    </h3>
                    {(stats?.recent_messages || []).length === 0 ? (
                        <div className="empty-state">
                            <Mail size={32} />
                            <p>لا توجد رسائل تواصل حتى الآن.</p>
                        </div>
                    ) : (
                        stats.recent_messages.map((m) => (
                            <div className="row-item" key={m.id}>
                                <div className="row-main">
                                    <strong>{m.full_name}</strong>
                                    <div className="row-sub">
                                        {m.subject || m.email}
                                    </div>
                                </div>
                                <span className={`mt-badge ${m.status}`}>{STATUS_AR[m.status] || m.status}</span>
                            </div>
                        ))
                    )}
                </div>
            </section>
        </div>
    );
};

export default Home;
