import "./Header.scss";
import PopupModel from "../PopupModel/PopupModel";
import { useEffect, useState } from "react";
import { Globe, LogOut, Menu, User } from "lucide-react";
import { toast } from "react-toastify";
import {
    getAuthUser,
    removeUserToken,
    setAuthUser,
} from "../../utils/CookisAuth";
import { apiRequest } from "../../api/client";
import { useLocation, useNavigate } from "react-router-dom";

const ROLE_LABELS = {
    admin: "مدير عام",
    manager: "مدير عمليات",
    editor: "محرر محتوى",
    coordinator: "منسق طبي",
    accountant: "محاسب مالي",
    provider_reviewer: "مراجع مقدمي الخدمة",
    support: "دعم فني",
};

const PAGE_TITLES = [
    { path: "/", title: "لوحة القيادة والملخص التنفيذي" },
    { path: "/reports", title: "التقارير التنفيذية وتحليلات الأداء" },
    { path: "/services", title: "إدارة الخدمات الطبية" },
    { path: "/partners", title: "إدارة الشركاء والمستشفيات" },
    { path: "/packages", title: "إدارة الباقات العلاجية" },
    { path: "/pricing-rules", title: "أسعار حاسبة الباقات" },
    { path: "/customer-consulting", title: "استشارات وطلبات العملاء" },
    { path: "/medical-cases", title: "الحالات الطبية وعروض الأسعار" },
    { path: "/operations", title: "مركز العمليات والتطبيب عن بُعد والطوارئ" },
    { path: "/communication-clients", title: "رسائل التواصل" },
    { path: "/provider-approvals", title: "إدارة واعتماد مقدمي الخدمة" },
    { path: "/provider-types", title: "تصنيفات مقدمي الخدمة" },
    { path: "/provider-packages", title: "اعتماد باقات مقدمي الخدمة" },
    { path: "/finance", title: "المحاسبة والعمولات والتسويات" },
    { path: "/support-tickets", title: "تذاكر الدعم الفني والمالي" },
    { path: "/notifications-faqs", title: "الإشعارات والأسئلة الشائعة" },
    { path: "/users-permissions", title: "المستخدمين والصلاحيات", title_en: "Users & Permissions", title_fr: "Utilisateurs & Permissions" },
    { path: "/audit-logs", title: "سجل التدقيق الشامل", title_en: "System Audit Logs", title_fr: "Journal d'audit" },
    { path: "/settings", title: "إعدادات المنصة والتواصل", title_en: "Platform Settings", title_fr: "Paramètres de la plateforme" },
];

const DASH_LANG_KEY = "mt_dashboard_lang";

const Header = ({ onToggleSidebar }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [profile, setProfile] = useState(false);
    const [saving, setSaving] = useState(false);
    const [uiLang, setUiLang] = useState(() => localStorage.getItem(DASH_LANG_KEY) || "ar");
    const user = getAuthUser();

    useEffect(() => {
        document.documentElement.lang = uiLang;
        document.documentElement.dir = uiLang === "ar" ? "rtl" : "ltr";
        localStorage.setItem(DASH_LANG_KEY, uiLang);
    }, [uiLang]);

    const matchedPage = PAGE_TITLES.find((item) =>
        item.path === "/"
            ? location.pathname === "/"
            : location.pathname.startsWith(item.path)
    );
    const currentPageTitle =
        (uiLang === "en" && matchedPage?.title_en) ||
        (uiLang === "fr" && matchedPage?.title_fr) ||
        matchedPage?.title ||
        (uiLang === "en" ? "Admin Dashboard" : uiLang === "fr" ? "Tableau de bord" : "لوحة التحكم");

    const userInitial = (user?.name || "A").trim().charAt(0).toUpperCase();

    const [form, setForm] = useState({
        name: user?.name || "",
        phone: user?.phone || "",
        current_password: "",
        password: "",
        password_confirmation: "",
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (form.name.trim()) {
                const updated = await apiRequest("/auth/profile", {
                    method: "PUT",
                    body: { name: form.name.trim(), phone: form.phone.trim() || null },
                });
                setAuthUser(updated.data);
            }
            if (form.current_password && form.password) {
                await apiRequest("/auth/change-password", {
                    method: "POST",
                    body: {
                        current_password: form.current_password,
                        password: form.password,
                        password_confirmation: form.password_confirmation || form.password,
                    },
                });
            }
            toast.success("تم تحديث بيانات الحساب بنجاح.");
            setProfile(false);
        } catch (err) {
            toast.error(err.message || "تعذر تحديث الحساب.");
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        try {
            await apiRequest("/auth/logout", { method: "POST", skipAuthRedirect: true });
        } catch {
            // Proceed to clear local session
        } finally {
            removeUserToken();
            navigate("/login");
        }
    };

    return (
        <header className="header">
            <div className="header-right">
                <button
                    type="button"
                    className="menu-toggle"
                    onClick={onToggleSidebar}
                    aria-label="القائمة"
                >
                    <Menu size={20} />
                </button>
                <div className="page-context">
                    <h1>{currentPageTitle}</h1>
                </div>
            </div>

            <div className="header-left">
                <div className="user-pill">
                    <div className="user-avatar" aria-hidden="true">
                        {userInitial}
                    </div>
                    <div className="user-meta">
                        <span className="user-name">{user?.name || "Admin"}</span>
                        {user?.role && (
                            <span className="mt-role-chip">
                                {ROLE_LABELS[user.role] || user.role}
                            </span>
                        )}
                    </div>
                </div>

                <div className="header-actions">
                    <label
                        aria-label="Dashboard Language"
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            background: "#f1f5f9",
                            border: "1px solid #cbd5e1",
                            borderRadius: 9,
                            padding: "4px 8px",
                            fontSize: 12.5,
                            fontWeight: 700,
                            color: "#0b1f3a",
                        }}
                    >
                        <Globe size={14} />
                        <select
                            value={uiLang}
                            onChange={(e) => setUiLang(e.target.value)}
                            style={{
                                border: "none",
                                background: "transparent",
                                fontWeight: 700,
                                fontSize: 12.5,
                                color: "#0b1f3a",
                                cursor: "pointer",
                                outline: "none",
                            }}
                        >
                            <option value="ar">AR</option>
                            <option value="en">EN</option>
                            <option value="fr">FR</option>
                        </select>
                    </label>
                    <button
                        type="button"
                        className="header-btn profile-btn"
                        onClick={() => {
                            setForm({
                                name: user?.name || "",
                                phone: user?.phone || "",
                                current_password: "",
                                password: "",
                                password_confirmation: "",
                            });
                            setProfile(true);
                        }}
                    >
                        <User size={16} />
                        <span>{uiLang === "en" ? "Account" : uiLang === "fr" ? "Compte" : "الحساب"}</span>
                    </button>
                    <button
                        type="button"
                        className="header-btn logout-btn"
                        onClick={handleLogout}
                    >
                        <LogOut size={16} />
                        <span>{uiLang === "en" ? "Logout" : uiLang === "fr" ? "Déconnexion" : "خروج"}</span>
                    </button>
                </div>
            </div>

            {profile && (
                <PopupModel closePopup={setProfile}>
                    <div className="profile">
                        <h2>الحساب الشخصي</h2>

                        <form onSubmit={handleSubmit}>
                            <label>
                                الاسم الكامل
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="الاسم كامل"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                رقم الهاتف
                                <input
                                    type="tel"
                                    dir="ltr"
                                    style={{ textAlign: "right" }}
                                    name="phone"
                                    placeholder="رقم الهاتف"
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                />
                            </label>
                            <label>
                                كلمة السر الحالية (اختياري للتغيير)
                                <input
                                    type="password"
                                    name="current_password"
                                    placeholder="••••••••"
                                    value={form.current_password}
                                    onChange={(e) =>
                                        setForm({ ...form, current_password: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                كلمة السر الجديدة (اختياري)
                                <input
                                    type="password"
                                    name="password"
                                    placeholder="••••••••"
                                    value={form.password}
                                    onChange={(e) =>
                                        setForm({ ...form, password: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                تأكيد كلمة السر الجديدة
                                <input
                                    type="password"
                                    name="password_confirmation"
                                    placeholder="••••••••"
                                    value={form.password_confirmation}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            password_confirmation: e.target.value,
                                        })
                                    }
                                />
                            </label>
                            <button type="submit" disabled={saving}>
                                {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
                            </button>
                        </form>
                    </div>
                </PopupModel>
            )}
        </header>
    );
};

export default Header;
