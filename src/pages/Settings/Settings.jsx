import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { apiRequest } from "../../api/client";
import { useDashboardLang } from "../../context/DashboardLangContext";

const SETTING_FIELDS = [
    { key: "contact_phone", group: "contact", label_ar: "رقم الهاتف الرسمي", label_en: "Official Phone", label_fr: "Téléphone officiel" },
    { key: "whatsapp_number", group: "contact", label_ar: "رقم الواتساب الرسمي", label_en: "Official WhatsApp", label_fr: "WhatsApp officiel" },
    { key: "contact_email", group: "contact", label_ar: "البريد الإلكتروني الرسمي", label_en: "Official Email", label_fr: "E-mail officiel" },
    { key: "social_facebook", group: "social", label_ar: "رابط فيسبوك", label_en: "Facebook URL", label_fr: "Lien Facebook" },
    { key: "social_instagram", group: "social", label_ar: "رابط إنستغرام", label_en: "Instagram URL", label_fr: "Lien Instagram" },
    { key: "social_linkedin", group: "social", label_ar: "رابط لينكدإن", label_en: "LinkedIn URL", label_fr: "Lien LinkedIn" },
    { key: "social_twitter", group: "social", label_ar: "رابط X / تويتر", label_en: "X / Twitter URL", label_fr: "Lien X / Twitter" },
];

const Settings = () => {
    const { lang, t } = useDashboardLang();
    const [values, setValues] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadSettings = useCallback(async () => {
        setLoading(true);
        try {
            const res = await apiRequest("/admin/settings");
            const map = {};
            const list = Array.isArray(res.data) ? res.data : [];
            list.forEach((row) => {
                map[row.key] = {
                    value_ar: row.value_ar || "",
                    value_en: row.value_en || "",
                    value_fr: row.value_fr || "",
                    group: row.group || "general",
                };
            });
            setValues(map);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSettings();
    }, [loadSettings]);

    const updateField = (key, group, val) => {
        setValues((prev) => ({
            ...prev,
            [key]: {
                group,
                value_ar: val,
                value_en: val,
                value_fr: val,
            },
        }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const settings = SETTING_FIELDS.map((f) => ({
                key: f.key,
                group: f.group,
                value_ar: values[f.key]?.value_ar || "",
                value_en: values[f.key]?.value_en || "",
                value_fr: values[f.key]?.value_fr || "",
            }));
            await apiRequest("/admin/settings/bulk", {
                method: "PUT",
                body: { settings },
            });
            toast.success(
                t(
                    "تم حفظ إعدادات المنصة بنجاح.",
                    "Platform settings saved successfully.",
                    "Paramètres de la plateforme enregistrés avec succès."
                )
            );
            loadSettings();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="settings-page">
            <div className="head-page">
                <h2>{t("إعدادات المنصة والتواصل", "Platform & Contact Settings", "Paramètres de la Plateforme")}</h2>
            </div>

            <div style={{ background: "#fff", borderRadius: 16, padding: 24, border: "1px solid #e2e8f0", maxWidth: 820 }}>
                <p style={{ color: "#475569", marginBottom: 18, lineHeight: 1.6 }}>
                    {t(
                        "إدارة بيانات التواصل الرسمية وروابط الشبكات الاجتماعية المعتمدة فقط. اترك الحقول فارغة لإبقائها مخفية حتى الاعتماد الرسمي.",
                        "Manage verified official contact details and social media URLs. Leave fields blank to keep them hidden until officially approved.",
                        "Gérez les coordonnées officielles vérifiées et les liens sociaux. Laissez les champs vides pour les masquer jusqu'à validation."
                    )}
                </p>

                {loading ? (
                    <p style={{ color: "#64748b" }}>{t("جاري تحميل الإعدادات...", "Loading settings...", "Chargement...")}</p>
                ) : (
                    <form className="mt-modal-form" onSubmit={handleSave}>
                        <div className="grid-2">
                            {SETTING_FIELDS.map((f) => (
                                <label key={f.key}>
                                    {lang === "en" ? f.label_en : lang === "fr" ? f.label_fr : f.label_ar}
                                    <input
                                        value={values[f.key]?.value_ar || ""}
                                        onChange={(e) => updateField(f.key, f.group, e.target.value)}
                                        placeholder={lang === "en" ? f.label_en : lang === "fr" ? f.label_fr : f.label_ar}
                                    />
                                </label>
                            ))}
                        </div>
                        <button type="submit" disabled={saving} style={{ marginTop: 12, maxWidth: 220 }}>
                            {saving
                                ? t("جاري الحفظ...", "Saving...", "Enregistrement...")
                                : t("حفظ الإعدادات", "Save Settings", "Enregistrer")}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Settings;
