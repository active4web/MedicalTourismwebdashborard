import "./SideBar.scss";
import { Link, useLocation } from "react-router-dom";
import { Sidebar, Menu, MenuItem } from "react-pro-sidebar";
import {
    BadgeCheck,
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
    ShieldCheck,
    Users,
    Wallet,
} from "lucide-react";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";

const SideBar = ({ onNavigate }) => {
    const location = useLocation();
    const user = getAuthUser();

    const sidebarRows = [
        {
            id: 1,
            title: "الرئيسية",
            icon: <Home size={18} />,
            path: "/",
            permission: hasPermission(user, "view_overview"),
        },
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
            id: 12,
            title: "سجل التدقيق الشامل",
            icon: <FileLock2 size={18} />,
            path: "/audit-logs",
            permission: hasPermission(user, ["view_audit_logs", "manage_consultations"]),
        },
        {
            id: 10,
            title: "إدارة واعتماد مقدمي الخدمة",
            icon: <BadgeCheck size={18} />,
            path: "/provider-approvals",
            permission: hasPermission(user, "view_providers"),
        },
        {
            id: 13,
            title: "أنواع وتصنيفات مقدمي الخدمة",
            icon: <Layers size={18} />,
            path: "/provider-types",
            permission: hasPermission(user, "manage_provider_types"),
        },
        {
            id: 14,
            title: "اعتماد باقات مقدمي الخدمة",
            icon: <PackageCheck size={18} />,
            path: "/provider-packages",
            permission: hasPermission(user, "approve_packages"),
        },
        {
            id: 15,
            title: "المحاسبة والعمولات والتسويات",
            icon: <Wallet size={18} />,
            path: "/finance",
            permission: hasPermission(user, "view_finance"),
        },
        {
            id: 16,
            title: "تذاكر الدعم الفني والمالي",
            icon: <LifeBuoy size={18} />,
            path: "/support-tickets",
            permission: hasPermission(user, "manage_support_tickets"),
        },
        {
            id: 11,
            title: "أسعار حاسبة الباقات",
            icon: <Calculator size={18} />,
            path: "/pricing-rules",
            permission: hasPermission(user, "manage_packages"),
        },
        {
            id: 6,
            title: "رسائل التواصل",
            icon: <Mail size={18} />,
            path: "/communication-clients",
            permission: hasPermission(user, "manage_messages"),
        },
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
    ];

    return (
        <div className="side-bar">
            <div className="head">
                <h2>سياحة علاجية مصر</h2>
            </div>

            <Sidebar className="sidebar-links" width="100%">
                <Menu>
                    {sidebarRows.map(
                        (ele) =>
                            ele.permission && (
                                <MenuItem
                                    key={ele.id}
                                    icon={ele.icon}
                                    active={
                                        ele.path === "/"
                                            ? location.pathname === "/"
                                            : location.pathname.startsWith(ele.path)
                                    }
                                    component={<Link to={ele.path} onClick={() => onNavigate?.()} />}
                                >
                                    {ele.title}
                                </MenuItem>
                            )
                    )}
                </Menu>
            </Sidebar>
        </div>
    );
};

export default SideBar;
