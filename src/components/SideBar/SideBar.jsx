import "./SideBar.scss";
import { Link, useLocation } from "react-router-dom";
import {
    BadgeCheck,
    BarChart3,
    Bell,
    Briefcase,
    Building2,
    Calculator,
    ClipboardList,
    FileLock2,
    Globe2,
    Home,
    Layers,
    LifeBuoy,
    Mail,
    Package,
    PackageCheck,
    Settings as SettingsIcon,
    ShieldCheck,
    TrendingUp,
    Users,
    Video,
    Wallet,
} from "lucide-react";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";
import { useDashboardLang } from "../../context/DashboardLangContext";

const SideBar = ({ onNavigate }) => {
    const location = useLocation();
    const user = getAuthUser();
    const { t } = useDashboardLang();

    const sidebarGroups = [
        {
            key: "overview",
            label: t("لوحة القيادة", "Overview", "Vue d'ensemble"),
            items: [
                {
                    id: 1,
                    title: t("الرئيسية", "Dashboard", "Accueil"),
                    icon: <Home size={18} />,
                    path: "/",
                    permission: hasPermission(user, "view_overview"),
                },
                {
                    id: 17,
                    title: t("التقارير التنفيذية", "Executive Reports", "Rapports Exécutifs"),
                    icon: <BarChart3 size={18} />,
                    path: "/reports",
                    permission: hasPermission(user, "view_overview"),
                },
            ],
        },
        {
            key: "catalog",
            label: t("المحتوى والكتالوج", "Catalog & Content", "Catalogue & Contenu"),
            items: [
                {
                    id: 2,
                    title: t("الخدمات الطبية", "Medical Services", "Services Médicaux"),
                    icon: <Briefcase size={18} />,
                    path: "/services",
                    permission: hasPermission(user, "manage_services"),
                },
                {
                    id: 3,
                    title: t("الشركاء والمستشفيات", "Partners & Hospitals", "Partenaires & Hôpitaux"),
                    icon: <Building2 size={18} />,
                    path: "/partners",
                    permission: hasPermission(user, "manage_partners"),
                },
                {
                    id: 21,
                    title: t("القوى البشرية الطبية", "Medical Staff & Doctors", "Personnel Médical"),
                    icon: <Users size={18} />,
                    path: "/medical-staff",
                    permission: hasPermission(user, "manage_partners"),
                },
                {
                    id: 22,
                    title: t("تعاقدات خارج مصر ومكاتب التمثيل", "Intl. Contracts & Offices", "Contrats Internationaux"),
                    icon: <Globe2 size={18} />,
                    path: "/international-contracts",
                    permission: hasPermission(user, "manage_partners"),
                },
                {
                    id: 4,
                    title: t("الباقات العلاجية", "Treatment Packages", "Forfaits Médicaux"),
                    icon: <Package size={18} />,
                    path: "/packages",
                    permission: hasPermission(user, "manage_packages"),
                },
                {
                    id: 11,
                    title: t("أسعار حاسبة الباقات", "Calculator Pricing", "Tarifs Calculateur"),
                    icon: <Calculator size={18} />,
                    path: "/pricing-rules",
                    permission: hasPermission(user, "manage_packages"),
                },
            ],
        },
        {
            key: "patients",
            label: t("المرضى والحالات", "Patients & Cases", "Patients & Dossiers"),
            items: [
                {
                    id: 5,
                    title: t("استشارات العملاء", "Consultations", "Consultations"),
                    icon: <Users size={18} />,
                    path: "/customer-consulting",
                    permission: hasPermission(user, "manage_consultations"),
                },
                {
                    id: 9,
                    title: t("الحالات وعروض الأسعار", "Cases & Quotes", "Dossiers & Devis"),
                    icon: <ClipboardList size={18} />,
                    path: "/medical-cases",
                    permission: hasPermission(user, "manage_consultations"),
                },
                {
                    id: 23,
                    title: t("إدارة المبيعات والمتابعة (CRM)", "CRM & Sales Pipeline", "CRM & Suivi"),
                    icon: <TrendingUp size={18} />,
                    path: "/crm",
                    permission: hasPermission(user, "manage_consultations"),
                },
                {
                    id: 18,
                    title: t("التطبيب عن بُعد والعمليات", "Telemedicine & Ops", "Télémédecine & Ops"),
                    icon: <Video size={18} />,
                    path: "/operations",
                    permission: hasPermission(user, "manage_consultations"),
                },
                {
                    id: 6,
                    title: t("رسائل التواصل", "Contact Messages", "Messages Contact"),
                    icon: <Mail size={18} />,
                    path: "/communication-clients",
                    permission: hasPermission(user, "manage_messages"),
                },
            ],
        },
        {
            key: "providers",
            label: t("مقدمو الخدمات", "Service Providers", "Prestataires"),
            items: [
                {
                    id: 10,
                    title: t("اعتماد مقدمي الخدمة", "Provider Approvals", "Validation Prestataires"),
                    icon: <BadgeCheck size={18} />,
                    path: "/provider-approvals",
                    permission: hasPermission(user, "view_providers"),
                },
                {
                    id: 13,
                    title: t("تصنيفات مقدمي الخدمة", "Provider Sectors", "Secteurs Prestataires"),
                    icon: <Layers size={18} />,
                    path: "/provider-types",
                    permission: hasPermission(user, "manage_provider_types"),
                },
                {
                    id: 14,
                    title: t("اعتماد باقات المقدمين", "Provider Packages", "Forfaits Prestataires"),
                    icon: <PackageCheck size={18} />,
                    path: "/provider-packages",
                    permission: hasPermission(user, "approve_packages"),
                },
            ],
        },
        {
            key: "finance_support",
            label: t("المالية والدعم", "Finance & Support", "Finances & Support"),
            items: [
                {
                    id: 15,
                    title: t("المحاسبة والتسويات", "Accounting & Payouts", "Comptabilité"),
                    icon: <Wallet size={18} />,
                    path: "/finance",
                    permission: hasPermission(user, "view_finance"),
                },
                {
                    id: 16,
                    title: t("تذاكر الدعم الفني", "Support Tickets", "Tickets Support"),
                    icon: <LifeBuoy size={18} />,
                    path: "/support-tickets",
                    permission: hasPermission(user, "manage_support_tickets"),
                },
            ],
        },
        {
            key: "system",
            label: t("الإدارة والنظام", "System & Admin", "Administration"),
            items: [
                {
                    id: 7,
                    title: t("الإشعارات والأسئلة", "Notifications & FAQs", "Notifications & FAQ"),
                    icon: <Bell size={18} />,
                    path: "/notifications-faqs",
                    permission: hasPermission(user, ["manage_notifications", "manage_faqs"]),
                },
                {
                    id: 8,
                    title: t("المستخدمون", "Users", "Utilisateurs"),
                    icon: <Users size={18} />,
                    path: "/users-permissions",
                    permission: hasPermission(user, "manage_users"),
                },
                {
                    id: 24,
                    title: t("مجموعات الصلاحيات", "Permission Groups", "Groupes de Permissions"),
                    icon: <ShieldCheck size={18} />,
                    path: "/permissions",
                    permission: hasPermission(user, "manage_users"),
                },
                {
                    id: 12,
                    title: t("سجل التدقيق الشامل", "Audit Logs", "Journal d'Audit"),
                    icon: <FileLock2 size={18} />,
                    path: "/audit-logs",
                    permission: hasPermission(user, ["view_audit_logs", "manage_consultations"]),
                },
                {
                    id: 19,
                    title: t("إعدادات المنصة", "Platform Settings", "Paramètres"),
                    icon: <SettingsIcon size={18} />,
                    path: "/settings",
                    permission: hasPermission(user, "manage_settings"),
                },
            ],
        },
    ];

    const isActivePath = (path) =>
        path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

    return (
        <aside className="side-bar">
            <div className="sidebar-brand">
                <div className="brand-logo-wrap">
                    <img
                        src={`${import.meta.env.BASE_URL}logo_eye.png`}
                        alt="MadiBooking"
                        onError={(e) => {
                            e.currentTarget.style.display = "none";
                        }}
                    />
                </div>
                <div className="brand-text">
                    <h2>{t("سياحة علاجية مصر", "MadiBooking Egypt", "MadiBooking Égypte")}</h2>
                    <span>{t("بوابة الإدارة المركزية", "Central Admin Portal", "Portail d'Administration")}</span>
                </div>
            </div>

            <nav className="sidebar-nav" aria-label="القائمة الرئيسية">
                {sidebarGroups.map((group) => {
                    const visibleItems = group.items.filter((item) => item.permission);
                    if (visibleItems.length === 0) return null;

                    return (
                        <div className="nav-group" key={group.key}>
                            <div className="nav-group-label">{group.label}</div>
                            <ul className="nav-list">
                                {visibleItems.map((ele) => {
                                    const active = isActivePath(ele.path);
                                    return (
                                        <li key={ele.id}>
                                            <Link
                                                to={ele.path}
                                                className={`nav-link ${active ? "is-active" : ""}`}
                                                onClick={() => onNavigate?.()}
                                            >
                                                <span className="nav-icon">{ele.icon}</span>
                                                <span className="nav-title">{ele.title}</span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    );
                })}
            </nav>
        </aside>
    );
};

export default SideBar;
