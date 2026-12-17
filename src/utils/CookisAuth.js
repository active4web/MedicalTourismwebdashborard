import Cookies from "js-cookie";
import CryptoJS from "crypto-js";

const SECRET_KEY = import.meta.env.VITE_KEY || "medical_tourism_2026";
const TOKEN_COOKIE = "mt_admin_token";
const USER_STORAGE = "mt_admin_user";

export const encryptData = (data) => {
    return CryptoJS.AES.encrypt(JSON.stringify(data), SECRET_KEY).toString();
};

export const decryptData = (encryptedData) => {
    try {
        const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
        const text = bytes.toString(CryptoJS.enc.Utf8);
        return text ? JSON.parse(text) : null;
    } catch {
        return null;
    }
};

export const setUserToken = (token) => {
    const encryptedData = encryptData(token);
    Cookies.set(TOKEN_COOKIE, encryptedData, { path: "/", sameSite: "Lax" });
};

export const getUserToken = () => {
    const encryptedData = Cookies.get(TOKEN_COOKIE);
    return encryptedData ? decryptData(encryptedData) : null;
};

export const setAuthUser = (user) => {
    if (!user) {
        localStorage.removeItem(USER_STORAGE);
        return;
    }
    localStorage.setItem(USER_STORAGE, JSON.stringify(user));
};

export const getAuthUser = () => {
    try {
        const raw = localStorage.getItem(USER_STORAGE);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

export const removeUserToken = () => {
    Cookies.remove(TOKEN_COOKIE, { path: "/" });
    Cookies.remove("token", { path: "/" });
    localStorage.removeItem(USER_STORAGE);
};

export const hasPermission = (user, permission) => {
    if (!user) return false;
    if (!permission) return true;
    if (user.role === "admin") return true;
    const perms = user.effective_permissions || user.permissions || [];
    if (Array.isArray(permission)) {
        return permission.some((p) => perms.includes(p));
    }
    return perms.includes(permission);
};
