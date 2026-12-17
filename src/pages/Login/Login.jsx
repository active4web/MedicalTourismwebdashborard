import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { setAuthUser, setUserToken } from "../../utils/CookisAuth";
import { apiRequest } from "../../api/client";
import "./Login.scss";

const Login = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [requires2fa, setRequires2fa] = useState(false);
    const [twoFactorCode, setTwoFactorCode] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim() || !password) {
            toast.error("برجاء إدخال البريد الإلكتروني وكلمة المرور.");
            return;
        }

        setLoading(true);
        try {
            const res = await apiRequest("/auth/login", {
                method: "POST",
                skipAuthRedirect: true,
                body: {
                    email: email.trim(),
                    password,
                    panel: "admin",
                    ...(requires2fa ? { two_factor_code: twoFactorCode.trim() } : {}),
                },
            });

            if (res.data?.requires_2fa) {
                setRequires2fa(true);
                toast.info("تم إصدار رمز التحقق بخطوتين (6 أرقام)، برجاء إدخاله للمتابعة.");
                return;
            }

            setUserToken(res.data.token);
            setAuthUser(res.data.user);
            toast.success("تم تسجيل الدخول بنجاح.");
            navigate("/");
        } catch (err) {
            toast.error(err.message || "بيانات الدخول غير صحيحة.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login">
            <div className="form">
                <h2>لوحة تحكم منصة سياحة علاجية</h2>
                <p>تسجيل دخول الإدارة</p>

                <form onSubmit={handleSubmit}>
                    <input
                        type="email"
                        placeholder="البريد الإلكتروني"
                        name="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="username"
                        required
                    />
                    <input
                        type="password"
                        placeholder="كلمة السر"
                        name="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />
                    {requires2fa && (
                        <input
                            type="text"
                            placeholder="رمز التحقق بخطوتين (6 أرقام)"
                            value={twoFactorCode}
                            onChange={(e) => setTwoFactorCode(e.target.value)}
                            maxLength={6}
                            required
                        />
                    )}
                    <button type="submit" disabled={loading}>
                        {loading ? "جاري الدخول..." : requires2fa ? "تأكيد رمز التحقق" : "دخول"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
