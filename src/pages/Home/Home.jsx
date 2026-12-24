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
import { useDashboardLang } from "../../context/DashboardLangContext";

const Home = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const user = getAuthUser();
    const { t } = useDashboardLang();

    useEffect(() => {
        apiRequest("/admin/dashboard-stats")
            .then((res) => setStats(res.data))
            .catch((err) => toast.error(err.message))
            .finally(() => setLoading(false));
    }, []);

    const STATUS_AR = {
        pending: t("قيد الانتظار", "Pending", "En attente"),
        reviewing: t("قيد المراجعة", "Reviewing", "En révision"),
        scheduled: t("مجدولة", "Scheduled", "Planifié"),
        completed: t("مكتملة", "Completed", "Terminé"),
        cancelled: t("ملغاة", "Cancelled", "Annulé"),
        new: t("جديدة", "New", "Nouveau"),
        read: t("مقروءة", "Read", "Lu"),
        replied: t("تم الرد", "Replied", "Répondu"),
    };

    const TYPE_AR = {
        consultation: t("استشارة طبية", "Medical Consultation", "Consultation médicale"),
        service_inquiry: t("استفسار خدمة", "Service Inquiry", "Demande de service"),
        package_booking: t("حجز باقة", "Package Booking", "Réservation forfait"),
        custom_package: t("باقة مخصصة", "Custom Package", "Forfait sur-mesure"),
        general: t("عام", "General", "Général"),
    };

    const counts = stats?.counts || {};

    const kpiCards = [
        {
            key: "services",
            label: t("الخدمات الطبية", "Medical Services", "Services Médicaux"),
            value: counts.services ?? 0,
            sub: `${counts.active_services ?? counts.services ?? 0} ${t("مفعّلة من الإجمالي", "active of total", "actifs au total")}`,
            icon: <Briefcase size={22} />,
            tone: "teal",
            path: "/services",
        },
        {
            key: "partners",
            label: t("الشركاء والمستشفيات", "Partners & Hospitals", "Partenaires & Hôpitaux"),
            value: counts.partners ?? 0,
            sub: `${counts.active_partners ?? counts.partners ?? 0} ${t("مفعّل من الإجمالي", "active of total", "actifs au total")}`,
            icon: <Building2 size={22} />,
            tone: "sky",
            path: "/partners",
        },
        {
            key: "packages",
            label: t("الباقات العلاجية", "Treatment Packages", "Forfaits Médicaux"),
            value: counts.packages ?? 0,
            sub: `${counts.active_packages ?? counts.packages ?? 0} ${t("مفعّلة من الإجمالي", "active of total", "actifs au total")}`,
            icon: <Package size={22} />,
            tone: "amber",
            path: "/packages",
        },
        {
            key: "cases",
            label: t("الحالات الطبية", "Medical Cases", "Dossiers Médicaux"),
            value: counts.medical_cases ?? 0,
            sub: `${counts.active_cases ?? 0} ${t("حالة نشطة", "active cases", "dossiers actifs")}`,
            icon: <ClipboardList size={22} />,
            tone: "indigo",
            path: "/medical-cases",
        },
        {
            key: "consultations",
            label: t("استشارات العملاء", "Client Consultations", "Consultations"),
            value: counts.consultations ?? 0,
            sub: `${counts.pending_consultations ?? 0} ${t("قيد الانتظار", "pending", "en attente")}`,
            icon: <ClipboardList size={22} />,
            tone: "indigo",
            path: "/customer-consulting",
        },
        {
            key: "messages",
            label: t("رسائل التواصل", "Contact Messages", "Messages Contact"),
            value: counts.contact_messages ?? 0,
            sub: `${counts.unread_messages ?? 0} ${t("غير مقروءة", "unread", "non lus")}`,
            icon: <Mail size={22} />,
            tone: "rose",
            path: "/communication-clients",
        },
        {
            key: "users",
            label: t("المستخدمين", "Users", "Utilisateurs"),
            value: counts.users ?? 0,
            sub: t("الحسابات المسجلة بالنظام", "Registered accounts", "Comptes enregistrés"),
            icon: <Users size={22} />,
            tone: "emerald",
            path: "/users-permissions",
        },
    ];

    const quickLinks = [
        { title: t("الخدمات الطبية", "Medical Services", "Services Médicaux"), desc: t("إضافة وتعديل التخصصات والخدمات", "Manage medical specialties & services", "Gérer les services médicaux"), path: "/services", icon: <Briefcase size={18} /> },
        { title: t("الشركاء والمستشفيات", "Partners & Hospitals", "Partenaires & Hôpitaux"), desc: t("إدارة المستشفيات والمراكز المعتمدة", "Manage accredited hospitals & centers", "Gérer les hôpitaux agréés"), path: "/partners", icon: <Building2 size={18} /> },
        { title: t("الباقات العلاجية", "Treatment Packages", "Forfaits Médicaux"), desc: t("تحديث الباقات والأسعار والمحتوى", "Update packages, pricing & inclusions", "Gérer les forfaits et tarifs"), path: "/packages", icon: <Package size={18} /> },
        { title: t("اعتماد مقدمي الخدمة", "Provider Approvals", "Validation Prestataires"), desc: t("مراجعة طلبات الانضمام الجديدة", "Review provider applications", "Examiner les candidatures"), path: "/provider-approvals", icon: <BadgeCheck size={18} /> },
        { title: t("المحاسبة والتسويات", "Accounting & Payouts", "Comptabilité"), desc: t("متابعة العمولات والفواتير المالية", "Track commissions, invoices & payouts", "Suivre les commissions"), path: "/finance", icon: <Wallet size={18} /> },
        { title: t("المستخدمين والصلاحيات", "Users & Permissions", "Utilisateurs & Rôles"), desc: t("إدارة فرق العمل والأدوار", "Manage team members & roles", "Gérer l'équipe et les rôles"), path: "/users-permissions", icon: <ShieldCheck size={18} /> },
    ];

    return (
        <div className="home">
            <section className="hero-banner">
                <div className="hero-content">
                    <span className="hero-eyebrow">{t("البوابة الإلكترونية للسياحة العلاجية المصرية", "Egypt Medical Tourism Gateway", "Portail du Tourisme Médical en Égypte")}</span>
                    <h2>{t("مرحباً،", "Welcome,", "Bienvenue,")} {user?.name || t("فريق الإدارة", "Admin Team", "Équipe Admin")}</h2>
                    <p>
                        {t(
                            "متابعة فورية للخدمات الطبية، الشركاء والمستشفيات، الباقات العلاجية، وطلبات المرضى الدوليين من مكان واحد.",
                            "Real-time overview of medical services, accredited partners, treatment packages, and international patient requests.",
                            "Vue d'ensemble en temps réel des services médicaux, partenaires agréés, forfaits et demandes des patients."
                        )}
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
                    <h2>{t("الوصول السريع", "Quick Access", "Accès Rapide")}</h2>
                    <span>{t("اختصارات لأهم أقسام الإدارة اليومية", "Shortcuts to core daily admin modules", "Raccourcis de gestion quotidienne")}</span>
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
                            {t("أحدث الاستشارات والطلبات", "Latest Consultations & Requests", "Dernières Consultations")}
                        </span>
                        <Link to="/customer-consulting" className="view-all-link">
                            {t("عرض الكل", "View All", "Voir tout")}
                        </Link>
                    </h3>
                    {(stats?.recent_consultations || []).length === 0 ? (
                        <div className="empty-state">
                            <Inbox size={32} />
                            <p>{t("لا توجد استشارات مسجلة حتى الآن.", "No consultations recorded yet.", "Aucune consultation pour le moment.")}</p>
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
                            {t("أحدث رسائل التواصل", "Latest Contact Messages", "Derniers Messages")}
                        </span>
                        <Link to="/communication-clients" className="view-all-link">
                            {t("عرض الكل", "View All", "Voir tout")}
                        </Link>
                    </h3>
                    {(stats?.recent_messages || []).length === 0 ? (
                        <div className="empty-state">
                            <Mail size={32} />
                            <p>{t("لا توجد رسائل تواصل حتى الآن.", "No contact messages yet.", "Aucun message de contact.")}</p>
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
