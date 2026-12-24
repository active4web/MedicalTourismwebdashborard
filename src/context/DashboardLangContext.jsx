import { createContext, useContext, useEffect, useState } from "react";

const DASH_LANG_KEY = "mt_dashboard_lang";

const DashboardLangContext = createContext({
    lang: "ar",
    setLang: () => {},
    t: (ar, en, fr) => ar,
});

export const DashboardLangProvider = ({ children }) => {
    const [lang, setLang] = useState(() => localStorage.getItem(DASH_LANG_KEY) || "ar");

    useEffect(() => {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
        localStorage.setItem(DASH_LANG_KEY, lang);
    }, [lang]);

    const t = (ar, en, fr) => {
        if (lang === "en") return en || ar;
        if (lang === "fr") return fr || en || ar;
        return ar;
    };

    return (
        <DashboardLangContext.Provider value={{ lang, setLang, t }}>
            {children}
        </DashboardLangContext.Provider>
    );
};

export const useDashboardLang = () => useContext(DashboardLangContext);
