import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Power, Trash } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import { getAuthUser, hasPermission } from "../../utils/CookisAuth";

const NotificationsFaqs = () => {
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
            toast.success("تم إرسال الإشعار بنجاح.");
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
            toast.success("تم إضافة السؤال الشائع.");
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
            toast.success("تم تحديث حالة السؤال.");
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
            toast.success("تم حذف الإشعار.");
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
            toast.success("تم الحذف.");
            setDeleteFaqId(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        }
    };

    return (
        <div className="notifications-faqs-page">
            <div className="head-page">
                <h2>الإشعارات والأسئلة الشائعة</h2>
                <button onClick={() => setShowModal(true)}>
                    {tab === "notifications" ? "إرسال إشعار للتطبيق" : "إضافة سؤال شائع"}
                </button>
            </div>

            <div className="mt-tabs">
                {canNotif && (
                    <button
                        className={tab === "notifications" ? "active" : ""}
                        onClick={() => setTab("notifications")}
                    >
                        إشعارات التطبيق ({notifications.length})
                    </button>
                )}
                {canFaq && (
                    <button
                        className={tab === "faqs" ? "active" : ""}
                        onClick={() => setTab("faqs")}
                    >
                        الأسئلة الشائعة ({faqs.length})
                    </button>
                )}
            </div>

            <div className="table">
                {tab === "notifications" ? (
                    <DataTable
                        progressPending={loading}
                        noDataComponent="لا توجد إشعارات"
                        columns={[
                            { name: "العنوان (عربي)", selector: (r) => r.title_ar, wrap: true },
                            { name: "المحتوى", selector: (r) => r.body_ar, wrap: true },
                            { name: "النوع", selector: (r) => r.type, width: "120px" },
                            {
                                name: "حذف",
                                cell: (r) => (
                                    <div className="control">
                                        <div className="list-more">
                                            <button
                                                className="del"
                                                title="حذف الإشعار"
                                                onClick={() => setDeleteNotifId(r.id)}
                                            >
                                                <Trash />
                                            </button>
                                        </div>
                                    </div>
                                ),
                                width: "80px",
                            },
                        ]}
                        data={notifications}
                        pagination
                        customStyles={customStyles}
                    />
                ) : (
                    <DataTable
                        progressPending={loading}
                        noDataComponent="لا توجد أسئلة"
                        columns={[
                            { name: "السؤال (عربي)", selector: (r) => r.question_ar, wrap: true },
                            { name: "التصنيف", selector: (r) => r.category, width: "120px" },
                            {
                                name: "الحالة",
                                cell: (r) => (
                                    <span
                                        className={`mt-badge ${r.is_active ? "active" : "inactive"}`}
                                    >
                                        {r.is_active ? "مفعّل" : "موقوف"}
                                    </span>
                                ),
                                width: "100px",
                            },
                            {
                                name: "التحكم",
                                cell: (r) => (
                                    <div className="control">
                                        <div className="list-more">
                                            <button
                                                className="show"
                                                title="تفعيل / إيقاف"
                                                onClick={() => handleToggleFaq(r.id)}
                                            >
                                                <Power />
                                            </button>
                                            <button
                                                className="del"
                                                title="حذف"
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
                        <h2>إرسال إشعار عام لمستخدمي التطبيق</h2>
                        <div className="grid-2">
                            <label>
                                العنوان (عربي)
                                <input
                                    value={notifForm.title_ar}
                                    onChange={(e) =>
                                        setNotifForm({ ...notifForm, title_ar: e.target.value })
                                    }
                                    required
                                />
                            </label>
                            <label>
                                العنوان (EN)
                                <input
                                    value={notifForm.title_en}
                                    onChange={(e) =>
                                        setNotifForm({ ...notifForm, title_en: e.target.value })
                                    }
                                    required
                                />
                            </label>
                            <label>
                                العنوان (FR)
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
                            نص الإشعار (عربي)
                            <textarea
                                value={notifForm.body_ar}
                                onChange={(e) =>
                                    setNotifForm({ ...notifForm, body_ar: e.target.value })
                                }
                                required
                            />
                        </label>
                        <label>
                            نص الإشعار (EN)
                            <textarea
                                value={notifForm.body_en}
                                onChange={(e) =>
                                    setNotifForm({ ...notifForm, body_en: e.target.value })
                                }
                                required
                            />
                        </label>
                        <label>
                            نص الإشعار (FR)
                            <textarea
                                value={notifForm.body_fr}
                                onChange={(e) =>
                                    setNotifForm({ ...notifForm, body_fr: e.target.value })
                                }
                                required
                            />
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? "جاري الإرسال..." : "إرسال"}
                        </button>
                    </form>
                </PopupModel>
            )}

            {showModal && tab === "faqs" && (
                <PopupModel closePopup={setShowModal}>
                    <form className="mt-modal-form" onSubmit={handleSaveFaq}>
                        <h2>إضافة سؤال شائع</h2>
                        <div className="grid-2">
                            <label>
                                السؤال (عربي)
                                <input
                                    value={faqForm.question_ar}
                                    onChange={(e) =>
                                        setFaqForm({ ...faqForm, question_ar: e.target.value })
                                    }
                                    required
                                />
                            </label>
                            <label>
                                السؤال (EN)
                                <input
                                    value={faqForm.question_en}
                                    onChange={(e) =>
                                        setFaqForm({ ...faqForm, question_en: e.target.value })
                                    }
                                    required
                                />
                            </label>
                            <label>
                                السؤال (FR)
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
                            الإجابة (عربي)
                            <textarea
                                value={faqForm.answer_ar}
                                onChange={(e) =>
                                    setFaqForm({ ...faqForm, answer_ar: e.target.value })
                                }
                                required
                            />
                        </label>
                        <label>
                            الإجابة (EN)
                            <textarea
                                value={faqForm.answer_en}
                                onChange={(e) =>
                                    setFaqForm({ ...faqForm, answer_en: e.target.value })
                                }
                                required
                            />
                        </label>
                        <label>
                            الإجابة (FR)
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
                            مفعّل للعرض في الموقع
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? "جاري الحفظ..." : "حفظ"}
                        </button>
                    </form>
                </PopupModel>
            )}

            <ConfirmDialog
                open={Boolean(deleteFaqId)}
                title="تأكيد حذف السؤال"
                message="هل أنت متأكد من حذف هذا السؤال الشائع؟"
                onConfirm={confirmDeleteFaq}
                onCancel={() => setDeleteFaqId(null)}
            />

            <ConfirmDialog
                open={Boolean(deleteNotifId)}
                title="تأكيد حذف الإشعار"
                message="هل أنت متأكد من حذف هذا الإشعار نهائياً؟"
                onConfirm={confirmDeleteNotif}
                onCancel={() => setDeleteNotifId(null)}
            />
        </div>
    );
};

export default NotificationsFaqs;
