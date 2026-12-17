import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
    getAuthUser,
    getUserToken,
    removeUserToken,
    setAuthUser,
} from "../../utils/CookisAuth";
import { apiRequest } from "../../api/client";

const ProtectedLogin = ({ children }) => {
    const token = getUserToken();
    const [status, setStatus] = useState(token ? "checking" : "guest");

    useEffect(() => {
        if (!token) return;

        let active = true;
        apiRequest("/auth/me", { skipAuthRedirect: true })
            .then((res) => {
                if (!active) return;
                const user = res?.data;
                if (!user || !["admin", "manager", "editor", "coordinator"].includes(user.role)) {
                    removeUserToken();
                    setStatus("guest");
                    return;
                }
                setAuthUser(user);
                setStatus("authed");
            })
            .catch(() => {
                if (!active) return;
                removeUserToken();
                setStatus("guest");
            });

        return () => {
            active = false;
        };
    }, [token]);

    if (!token || status === "guest") {
        return <Navigate to="/login" replace />;
    }

    if (status === "checking" && !getAuthUser()) {
        return (
            <div className="mt-fullscreen-loader">
                <p>جاري التحقق من الصلاحيات...</p>
            </div>
        );
    }

    return children;
};

export default ProtectedLogin;
