import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Power, Trash } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";
import { useDashboardLang } from "../../context/DashboardLangContext";

const NotificationsFaqs = () => {
    const { lang, t } = useDashboardLang();
    const user = getAuthUser();
    const canNotif = hasPermission(user, "manage_notifications");
    const canFaq = hasPermission(user, "manage_faqs");

    const [tab, setTab] = useState(canNotif ? "notifications" : "faqs");
    const [notifications, setNotifications] = useState([]);
    const [faqs, setFaqs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleteFaqId, setDeleteFaqId] = useState(null);
    const [deleteNotifId, setDeleteNotifId] = useState(null);

    const [notifForm, setNotifForm] = useState({
        type: "announcement",
        title_ar: "",
        title_en: "",
        title_fr: "",
        body_ar: "",
        body_en: "",
        body_fr: "",
    });

    const [faqForm, setFaqForm] = useState({
        category: "general",
        question_ar: "",
        question_en: "",
        question_fr: "",
        answer_ar: "",
        answer_en: "",
        answer_fr: "",
        is_active: true,
    });

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [nRes, fRes] = await Promise.all([
                canNotif ? apiRequest("/admin/notifications") : Promise.resolve({ data: [] }),
                canFaq ? apiRequest("/admin/faqs") : Promise.resolve({ data: [] }),
            ]);
            setNotifications(nRes.data || []);
            setFaqs(fRes.data || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [canNotif, canFaq]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSaveNotif = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await apiRequest("/admin/notifications", { method: "POST", body: notifForm });
            toast.success(
                t("تم إرسال الإشعار بنجاح.", "Notification sent successfully.", "Notification envoyée avec succès.")
            );
            setShowModal(false);
            setNotifForm({
                type: "announcement",
                title_ar: "",
                title_en: "",
                title_fr: "",
                body_ar: "",
                body_en: "",
                body_fr: "",
            });
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleSaveFaq = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await apiRequest("/admin/faqs", { method: "POST", body: faqForm });
            toast.success(
                t("تم إضافة السؤال الشائع.", "FAQ added successfully.", "FAQ ajoutée avec succès.")
            );
            setShowModal(false);
            setFaqForm({
                category: "general",
                question_ar: "",
                question_en: "",
                question_fr: "",
                answer_ar: "",
                answer_en: "",
                answer_fr: "",
                is_active: true,
            });
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggleFaq = async (id) => {
        try {
            await apiRequest(`/admin/faqs/${id}/toggle`, { method: "PATCH" });
            toast.success(
                t("تم تحديث حالة السؤال.", "FAQ status updated.", "Statut de la FAQ mis à jour.")
            );
            loadData();
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleDeleteFaq = (id) => {
        setDeleteFaqId(id);
    };

    const confirmDeleteNotif = async () => {
        if (!deleteNotifId) return;
        try {
            await apiRequest(`/admin/notifications/${deleteNotifId}`, { method: "DELETE" });
            toast.success(
                t("تم حذف الإشعار.", "Notification deleted.", "Notification supprimée.")
            );
            setDeleteNotifId(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        }
    };

    const confirmDeleteFaq = async () => {
        if (!deleteFaqId) return;
        try {
            await apiRequest(`/admin/faqs/${deleteFaqId}`, { method: "DELETE" });
            toast.success(
                t("تم حذف السؤال الشائع.", "FAQ deleted successfully.", "FAQ supprimée avec succès.")
            );
            setDeleteFaqId(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        }
    };

    const pickLoc = (row, base) => {
        if (lang === "en") return row[`${base}_en`] || row[`${base}_ar`] || "—";
        if (lang === "fr") return row[`${base}_fr`] || row[`${base}_en`] || row[`${base}_ar`] || "—";
        return row[`${base}_ar`] || row[`${base}_en`] || "—";
    };

    return (
        <div className="notifications-faqs-page">
            <div className="head-page">
                <h2>{t("الإشعارات والأسئلة الشائعة", "Notifications & FAQs", "Notifications & FAQ")}</h2>
                <button onClick={() => setShowModal(true)}>
                    {tab === "notifications"
                        ? t("إرسال إشعار للتطبيق", "Send App Notification", "Envoyer une notification")
                        : t("إضافة سؤال شائع", "Add FAQ", "Ajouter une FAQ")}
                </button>
            </div>

            <div className="mt-tabs">
                {canNotif && (
                    <button
                        className={tab === "notifications" ? "active" : ""}
                        onClick={() => setTab("notifications")}
                    >
                        {t("إشعارات التطبيق", "App Notifications", "Notifications")} ({notifications.length})
                    </button>
                )}
                {canFaq && (
                    <button
                        className={tab === "faqs" ? "active" : ""}
                        onClick={() => setTab("faqs")}
                    >
                        {t("الأسئلة الشائعة", "FAQs", "FAQ")} ({faqs.length})
                    </button>
                )}
            </div>

            <div className="table">
                {tab === "notifications" ? (
                    <DataTable
                        progressPending={loading}
                        noDataComponent={t("لا توجد إشعارات", "No notifications found", "Aucune notification")}
                        columns={[
                            { name: t("العنوان", "Title", "Titre"), selector: (r) => pickLoc(r, "title"), wrap: true },
                            { name: t("المحتوى", "Message", "Contenu"), selector: (r) => pickLoc(r, "body"), wrap: true },
                            { name: t("النوع", "Type", "Type"), selector: (r) => r.type, width: "130px" },
                            {
                                name: t("حذف", "Delete", "Supprimer"),
                                cell: (r) => (
                                    <div className="control">
                                        <div className="list-more">
                                            <button
                                                className="del"
                                                title={t("حذف الإشعار", "Delete Notification", "Supprimer")}
                                                onClick={() => setDeleteNotifId(r.id)}
                                            >
                                                <Trash />
                                            </button>
                                        </div>
                                    </div>
                                ),
                                width: "85px",
                            },
                        ]}
                        data={notifications}
                        pagination
                        customStyles={customStyles}
                    />
                ) : (
                    <DataTable
                        progressPending={loading}
                        noDataComponent={t("لا توجد أسئلة", "No FAQs found", "Aucune FAQ")}
                        columns={[
                            { name: t("السؤال", "Question", "Question"), selector: (r) => pickLoc(r, "question"), wrap: true },
                            { name: t("التصنيف", "Category", "Catégorie"), selector: (r) => r.category, width: "120px" },
                            {
                                name: t("الحالة", "Status", "Statut"),
                                cell: (r) => (
                                    <span
                                        className={`mt-badge ${r.is_active ? "active" : "inactive"}`}
                                    >
                                        {r.is_active ? t("مفعّل", "Active", "Actif") : t("موقوف", "Inactive", "Inactif")}
                                    </span>
                                ),
                                width: "100px",
                            },
                            {
                                name: t("التحكم", "Actions", "Actions"),
                                cell: (r) => (
                                    <div className="control">
                                        <div className="list-more">
                                            <button
                                                className="show"
                                                title={t("تفعيل / إيقاف", "Toggle Active", "Activer / Désactiver")}
                                                onClick={() => handleToggleFaq(r.id)}
                                            >
                                                <Power />
                                            </button>
                                            <button
                                                className="del"
                                                title={t("حذف", "Delete", "Supprimer")}
                                                onClick={() => handleDeleteFaq(r.id)}
                                            >
                                                <Trash />
                                            </button>
                                        </div>
                                    </div>
                                ),
                                width: "120px",
                            },
                        ]}
                        data={faqs}
                        pagination
                        customStyles={customStyles}
                    />
                )}
            </div>

            {showModal && tab === "notifications" && (
                <PopupModel closePopup={setShowModal}>
                    <form className="mt-modal-form" onSubmit={handleSaveNotif}>
                        <h2>{t("إرسال إشعار عام لمستخدمي التطبيق", "Send Broadcast App Notification", "Envoyer une notification globale")}</h2>
                        <div className="grid-2">
                            <label>
                                {t("العنوان (عربي)", "Title (AR)", "Titre (AR)")}
                                <input
                                    value={notifForm.title_ar}
                                    onChange={(e) =>
                                        setNotifForm({ ...notifForm, title_ar: e.target.value })
                                    }
                                    required
                                />
                            </label>
                            <label>
                                {t("العنوان (EN)", "Title (EN)", "Titre (EN)")}
                                <input
                                    value={notifForm.title_en}
                                    onChange={(e) =>
                                        setNotifForm({ ...notifForm, title_en: e.target.value })
                                    }
                                    required
                                />
                            </label>
                            <label>
                                {t("العنوان (FR)", "Title (FR)", "Titre (FR)")}
                                <input
                                    value={notifForm.title_fr}
                                    onChange={(e) =>
                                        setNotifForm({ ...notifForm, title_fr: e.target.value })
                                    }
                                    required
                                />
                            </label>
                        </div>
                        <label>
                            {t("نص الإشعار (عربي)", "Notification Body (AR)", "Contenu (AR)")}
                            <textarea
                                value={notifForm.body_ar}
                                onChange={(e) =>
                                    setNotifForm({ ...notifForm, body_ar: e.target.value })
                                }
                                required
                            />
                        </label>
                        <label>
                            {t("نص الإشعار (EN)", "Notification Body (EN)", "Contenu (EN)")}
                            <textarea
                                value={notifForm.body_en}
                                onChange={(e) =>
                                    setNotifForm({ ...notifForm, body_en: e.target.value })
                                }
                                required
                            />
                        </label>
                        <label>
                            {t("نص الإشعار (FR)", "Notification Body (FR)", "Contenu (FR)")}
                            <textarea
                                value={notifForm.body_fr}
                                onChange={(e) =>
                                    setNotifForm({ ...notifForm, body_fr: e.target.value })
                                }
                                required
                            />
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? t("جاري الإرسال...", "Sending...", "Envoi...") : t("إرسال", "Send", "Envoyer")}
                        </button>
                    </form>
                </PopupModel>
            )}

            {showModal && tab === "faqs" && (
                <PopupModel closePopup={setShowModal}>
                    <form className="mt-modal-form" onSubmit={handleSaveFaq}>
                        <h2>{t("إضافة سؤال شائع", "Add New FAQ", "Ajouter une FAQ")}</h2>
                        <div className="grid-2">
                            <label>
                                {t("السؤال (عربي)", "Question (AR)", "Question (AR)")}
                                <input
                                    value={faqForm.question_ar}
                                    onChange={(e) =>
                                        setFaqForm({ ...faqForm, question_ar: e.target.value })
                                    }
                                    required
                                />
                            </label>
                            <label>
                                {t("السؤال (EN)", "Question (EN)", "Question (EN)")}
                                <input
                                    value={faqForm.question_en}
                                    onChange={(e) =>
                                        setFaqForm({ ...faqForm, question_en: e.target.value })
                                    }
                                    required
                                />
                            </label>
                            <label>
                                {t("السؤال (FR)", "Question (FR)", "Question (FR)")}
                                <input
                                    value={faqForm.question_fr}
                                    onChange={(e) =>
                                        setFaqForm({ ...faqForm, question_fr: e.target.value })
                                    }
                                    required
                                />
                            </label>
                        </div>
                        <label>
                            {t("الإجابة (عربي)", "Answer (AR)", "Réponse (AR)")}
                            <textarea
                                value={faqForm.answer_ar}
                                onChange={(e) =>
                                    setFaqForm({ ...faqForm, answer_ar: e.target.value })
                                }
                                required
                            />
                        </label>
                        <label>
                            {t("الإجابة (EN)", "Answer (EN)", "Réponse (EN)")}
                            <textarea
                                value={faqForm.answer_en}
                                onChange={(e) =>
                                    setFaqForm({ ...faqForm, answer_en: e.target.value })
                                }
                                required
                            />
                        </label>
                        <label>
                            {t("الإجابة (FR)", "Answer (FR)", "Réponse (FR)")}
                            <textarea
                                value={faqForm.answer_fr}
                                onChange={(e) =>
                                    setFaqForm({ ...faqForm, answer_fr: e.target.value })
                                }
                                required
                            />
                        </label>
                        <label className="checkbox-row">
                            <input
                                type="checkbox"
                                checked={faqForm.is_active !== false}
                                onChange={(e) =>
                                    setFaqForm({ ...faqForm, is_active: e.target.checked })
                                }
                            />
                            {t("مفعّل للعرض في الموقع", "Active on website", "Actif sur le site")}
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? t("جاري الحفظ...", "Saving...", "Enregistrement...") : t("حفظ", "Save", "Enregistrer")}
                        </button>
                    </form>
                </PopupModel>
            )}

            <ConfirmDialog
                open={Boolean(deleteFaqId)}
                title={t("تأكيد حذف السؤال", "Confirm Delete FAQ", "Confirmer la suppression")}
                message={t(
                    "هل أنت متأكد من حذف هذا السؤال الشائع؟",
                    "Are you sure you want to delete this FAQ?",
                    "Voulez-vous vraiment supprimer cette FAQ ?"
                )}
                onConfirm={confirmDeleteFaq}
                onCancel={() => setDeleteFaqId(null)}
            />

            <ConfirmDialog
                open={Boolean(deleteNotifId)}
                title={t("تأكيد حذف الإشعار", "Confirm Delete Notification", "Confirmer la suppression")}
                message={t(
                    "هل أنت متأكد من حذف هذا الإشعار نهائياً؟",
                    "Are you sure you want to permanently delete this notification?",
                    "Voulez-vous vraiment supprimer définitivement cette notification ?"
                )}
                onConfirm={confirmDeleteNotif}
                onCancel={() => setDeleteNotifId(null)}
            />
        </div>
    );
};

export default NotificationsFaqs;
