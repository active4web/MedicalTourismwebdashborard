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
    Home,
    Layers,
    LifeBuoy,
    Mail,
    Package,
    PackageCheck,
    Settings as SettingsIcon,
    ShieldCheck,
    Users,
    Video,
    Wallet,
} from "lucide-react";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";

const SideBar = ({ onNavigate }) => {
    const location = useLocation();
    const user = getAuthUser();

    const sidebarGroups = [
        {
            key: "overview",
            label: "لوحة القيادة",
            items: [
                {
                    id: 1,
                    title: "الرئيسية",
                    icon: <Home size={18} />,
                    path: "/",
                    permission: hasPermission(user, "view_overview"),
                },
                {
                    id: 17,
                    title: "التقارير التنفيذية",
                    icon: <BarChart3 size={18} />,
                    path: "/reports",
                    permission: hasPermission(user, "view_overview"),
                },
            ],
        },
        {
            key: "catalog",
            label: "المحتوى والكتالوج",
            items: [
                {
                    id: 2,
                    title: "الخدمات الطبية",
                    icon: <Briefcase size={18} />,
                    path: "/services",
                    permission: hasPermission(user, "manage_services"),
                },
                {
                    id: 3,
                    title: "الشركاء والمستشفيات",
                    icon: <Building2 size={18} />,
                    path: "/partners",
                    permission: hasPermission(user, "manage_partners"),
                },
                {
                    id: 4,
                    title: "الباقات العلاجية",
                    icon: <Package size={18} />,
                    path: "/packages",
                    permission: hasPermission(user, "manage_packages"),
                },
                {
                    id: 11,
                    title: "أسعار حاسبة الباقات",
                    icon: <Calculator size={18} />,
                    path: "/pricing-rules",
                    permission: hasPermission(user, "manage_packages"),
                },
            ],
        },
        {
            key: "patients",
            label: "المرضى والحالات",
            items: [
                {
                    id: 5,
                    title: "استشارات العملاء",
                    icon: <Users size={18} />,
                    path: "/customer-consulting",
                    permission: hasPermission(user, "manage_consultations"),
                },
                {
                    id: 9,
                    title: "الحالات وعروض الأسعار",
                    icon: <ClipboardList size={18} />,
                    path: "/medical-cases",
                    permission: hasPermission(user, "manage_consultations"),
                },
                {
                    id: 18,
                    title: "التطبيب عن بُعد والعمليات",
                    icon: <Video size={18} />,
                    path: "/operations",
                    permission: hasPermission(user, "manage_consultations"),
                },
                {
                    id: 6,
                    title: "رسائل التواصل",
                    icon: <Mail size={18} />,
                    path: "/communication-clients",
                    permission: hasPermission(user, "manage_messages"),
                },
            ],
        },
        {
            key: "providers",
            label: "مقدمو الخدمات",
            items: [
                {
                    id: 10,
                    title: "اعتماد مقدمي الخدمة",
                    icon: <BadgeCheck size={18} />,
                    path: "/provider-approvals",
                    permission: hasPermission(user, "view_providers"),
                },
                {
                    id: 13,
                    title: "تصنيفات مقدمي الخدمة",
                    icon: <Layers size={18} />,
                    path: "/provider-types",
                    permission: hasPermission(user, "manage_provider_types"),
                },
                {
                    id: 14,
                    title: "اعتماد باقات المقدمين",
                    icon: <PackageCheck size={18} />,
                    path: "/provider-packages",
                    permission: hasPermission(user, "approve_packages"),
                },
            ],
        },
        {
            key: "finance_support",
            label: "المالية والدعم",
            items: [
                {
                    id: 15,
                    title: "المحاسبة والتسويات",
                    icon: <Wallet size={18} />,
                    path: "/finance",
                    permission: hasPermission(user, "view_finance"),
                },
                {
                    id: 16,
                    title: "تذاكر الدعم الفني",
                    icon: <LifeBuoy size={18} />,
                    path: "/support-tickets",
                    permission: hasPermission(user, "manage_support_tickets"),
                },
            ],
        },
        {
            key: "system",
            label: "الإدارة والنظام",
            items: [
                {
                    id: 7,
                    title: "الإشعارات والأسئلة",
                    icon: <Bell size={18} />,
                    path: "/notifications-faqs",
                    permission: hasPermission(user, ["manage_notifications", "manage_faqs"]),
                },
                {
                    id: 8,
                    title: "المستخدمين والصلاحيات",
                    icon: <ShieldCheck size={18} />,
                    path: "/users-permissions",
                    permission: hasPermission(user, "manage_users"),
                },
                {
                    id: 12,
                    title: "سجل التدقيق الشامل",
                    icon: <FileLock2 size={18} />,
                    path: "/audit-logs",
                    permission: hasPermission(user, ["view_audit_logs", "manage_consultations"]),
                },
                {
                    id: 19,
                    title: "إعدادات المنصة",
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
                    <h2>سياحة علاجية مصر</h2>
                    <span>بوابة الإدارة المركزية</span>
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
