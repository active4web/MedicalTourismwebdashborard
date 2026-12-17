import "./Header.scss";
import PopupModel from "../PopupModel/PopupModel";
import { useState } from "react";
import { Menu } from "lucide-react";
import { toast } from "react-toastify";
import {
    getAuthUser,
    removeUserToken,
    setAuthUser,
} from "../../utils/CookisAuth";
import { apiRequest } from "../../api/client";
import { useNavigate } from "react-router-dom";

const ROLE_LABELS = {
    admin: "مدير عام",
    manager: "مدير عمليات",
    editor: "محرر محتوى",
    coordinator: "منسق طبي",
};

const Header = ({ onToggleSidebar }) => {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(false);
    const [saving, setSaving] = useState(false);
    const user = getAuthUser();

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
        <div className="header">
            <button
                type="button"
                className="menu-toggle"
                onClick={onToggleSidebar}
                aria-label="القائمة"
            >
                <Menu size={20} />
            </button>

            <h3>
                <span>مستخدم: </span>
                <span>{user?.name || "Admin"}</span>
                {user?.role && (
                    <span className="mt-role-chip">
                        {ROLE_LABELS[user.role] || user.role}
                    </span>
                )}
            </h3>

            <div className="header-actions">
                <button
                    className="logout"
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
                    الحساب
                </button>
                <button className="logout" onClick={handleLogout}>
                    خروج
                </button>
            </div>

            {profile && (
                <PopupModel closePopup={setProfile}>
                    <div className="profile">
                        <h2>الحساب الشخصي</h2>

                        <form onSubmit={handleSubmit}>
                            <input
                                type="text"
                                name="name"
                                placeholder="الاسم كامل"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                            />
                            <input
                                type="tel"
                                dir="ltr"
                                style={{ textAlign: "right" }}
                                name="phone"
                                placeholder="رقم الهاتف"
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            />
                            <input
                                type="password"
                                name="current_password"
                                placeholder="كلمة السر الحالية (اختياري للتغيير)"
                                value={form.current_password}
                                onChange={(e) =>
                                    setForm({ ...form, current_password: e.target.value })
                                }
                            />
                            <input
                                type="password"
                                name="password"
                                placeholder="كلمة السر الجديدة (اختياري)"
                                value={form.password}
                                onChange={(e) =>
                                    setForm({ ...form, password: e.target.value })
                                }
                            />
                            <input
                                type="password"
                                name="password_confirmation"
                                placeholder="تأكيد كلمة السر الجديدة"
                                value={form.password_confirmation}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        password_confirmation: e.target.value,
                                    })
                                }
                            />
                            <button type="submit" disabled={saving}>
                                {saving ? "جاري الحفظ..." : "تحديث"}
                            </button>
                        </form>
                    </div>
                </PopupModel>
            )}
        </div>
    );
};

export default Header;
