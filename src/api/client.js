import { getUserToken, removeUserToken } from "../utils/CookisAuth";

export const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "https://api.madibooking.com/api"
).replace(/\/+$/, "");

const APP_BASE_PATH = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
const LOGIN_PATH = `${APP_BASE_PATH}/login`;

export async function apiRequest(path, options = {}) {
    const token = getUserToken();
    const isFormData = options.body instanceof FormData;

    const headers = {
        Accept: "application/json",
        "Accept-Language": "ar",
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
    };

    const response = await fetch(`${API_BASE_URL}${path}`, {
        method: options.method || "GET",
        headers,
        body:
            options.body === undefined
                ? undefined
                : isFormData
                  ? options.body
                  : JSON.stringify(options.body),
    });

    if (response.status === 401 && !options.skipAuthRedirect) {
        removeUserToken();
        if (window.location.pathname !== LOGIN_PATH) {
            window.location.href = LOGIN_PATH;
        }
        throw new Error("انتهت الجلسة، برجاء تسجيل الدخول مجدداً.");
    }

    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
        ? await response.json()
        : null;

    if (!response.ok || (payload && payload.status === false)) {
        const firstValidationError = payload?.errors
            ? Object.values(payload.errors).flat()[0]
            : null;
        throw new Error(
            firstValidationError ||
                payload?.message ||
                `خطأ في الاتصال بالخادم (${response.status})`
        );
    }

    return payload;
}

export async function downloadProtectedFile(path, fallbackFilename = "report.pdf") {
    const token = getUserToken();
    const response = await fetch(`${API_BASE_URL}${path}`, {
        headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });
    if (!response.ok) {
        throw new Error("تعذر تحميل الملف الطبي.");
    }
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fallbackFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
}
