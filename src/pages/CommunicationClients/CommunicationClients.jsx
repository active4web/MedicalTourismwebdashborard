import "./CommunicationClients.scss";
import { Eye, Trash } from "lucide-react";
import { customStyles } from "../../utils/CoustomStyle";
import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { toast } from "react-toastify";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import SmallLoad from "../../components/SmallLoad/SmallLoad";
import { useDashboardLang } from "../../context/DashboardLangContext";

const CommunicationClients = () => {
    const { t } = useDashboardLang();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [statusFilter, setStatusFilter] = useState("");
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);
    const [nextStatus, setNextStatus] = useState("read");
    const [adminNotes, setAdminNotes] = useState("");
    const [saving, setSaving] = useState(false);
    const [page, setPage] = useState(1);
    const perPage = 10;

    const getStatusLabel = (status) => {
        const map = {
            new: t("جديدة", "New", "Nouveau"),
            read: t("مقروءة", "Read", "Lu"),
            replied: t("تم الرد", "Replied", "Répondu"),
            archived: t("مؤرشفة", "Archived", "Archivé"),
        };
        return map[status] || status;
    };

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (statusFilter) params.set("status", statusFilter);
            if (search.trim()) params.set("search", search.trim());
            const qs = params.toString() ? `?${params.toString()}` : "";
            const res = await apiRequest(`/admin/messages${qs}`);
            setItems(res.data || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [statusFilter, search]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const openDetails = (row) => {
        setSelected(row);
        setNextStatus(row.status === "new" ? "read" : row.status);
        setAdminNotes(row.admin_notes || "");
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        if (!selected) return;
        setSaving(true);
        try {
            await apiRequest(`/admin/messages/${selected.id}/status`, {
                method: "PATCH",
                body: { status: nextStatus, admin_notes: adminNotes },
            });
            toast.success(
                t("تم تحديث حالة الرسالة.", "Message status updated.", "Statut du message mis à jour.")
            );
            setSelected(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTargetId) return;
        const id = deleteTargetId;
        setBusyId(id);
        try {
            await apiRequest(`/admin/messages/${id}`, { method: "DELETE" });
            toast.success(
                t("تم حذف الرسالة.", "Message deleted.", "Message supprimé.")
            );
            setDeleteTargetId(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const columns = [
        { name: "#", selector: (_, idx) => (page - 1) * perPage + idx + 1, width: "60px" },
        { name: t("اسم العميل", "Client Name", "Nom du client"), selector: (r) => r.full_name, wrap: true },
        { name: t("رقم الهاتف", "Phone", "Téléphone"), selector: (r) => r.phone || "—", wrap: true },
        { name: t("البريد الإلكتروني", "Email", "E-mail"), selector: (r) => r.email, wrap: true },
        { name: t("الموضوع", "Subject", "Objet"), selector: (r) => r.subject || "—", wrap: true },
        {
            name: t("الحالة", "Status", "Statut"),
            cell: (r) => <span className={`mt-badge ${r.status}`}>{getStatusLabel(r.status)}</span>,
            width: "110px",
        },
        {
            name: t("التحكم", "Actions", "Actions"),
            cell: (r) => (
                <div className="control">
                    {busyId === r.id ? (
                        <SmallLoad />
                    ) : (
                        <div className="list-more">
                            <button className="show" title={t("عرض التفاصيل", "View Details", "Voir détails")} onClick={() => openDetails(r)}>
                                <Eye />
                            </button>
                            <button className="del" title={t("حذف", "Delete", "Supprimer")} onClick={() => setDeleteTargetId(r.id)}>
                                <Trash />
                            </button>
                        </div>
                    )}
                </div>
            ),
            width: "120px",
        },
    ];

    return (
        <div className="communication-clients">
            <div className="head-page">
                <h2>{t("رسائل التواصل", "Contact Messages", "Messages de Contact")} ({items.length})</h2>
            </div>

            <div className="mt-filters">
                <input
                    type="text"
                    placeholder={t("بحث بالاسم أو البريد أو الموضوع...", "Search by name, email, or subject...", "Rechercher par nom, e-mail ou objet...")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">{t("كل الحالات", "All Statuses", "Tous les statuts")}</option>
                    <option value="new">{t("جديدة (new)", "New", "Nouveau")}</option>
                    <option value="read">{t("مقروءة (read)", "Read", "Lu")}</option>
                    <option value="replied">{t("تم الرد (replied)", "Replied", "Répondu")}</option>
                    <option value="archived">{t("مؤرشفة (archived)", "Archived", "Archivé")}</option>
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent={t("لا توجد رسائل متاحة حالياً", "No messages available", "Aucun message disponible")}
                    columns={columns}
                    data={items}
                    pagination
                    paginationPerPage={perPage}
                    customStyles={customStyles}
                    onChangePage={setPage}
                />
            </div>

            {selected && (
                <PopupModel closePopup={() => setSelected(null)}>
                    <form className="mt-modal-form" onSubmit={handleUpdate}>
                        <h2>{t("رسالة من", "Message from", "Message de")} {selected.full_name}</h2>
                        <p>
                            <strong>{t("البريد:", "Email:", "E-mail :")}</strong> {selected.email} |{" "}
                            <strong>{t("الهاتف:", "Phone:", "Téléphone :")}</strong> {selected.phone || "—"}
                        </p>
                        <p>
                            <strong>{t("الموضوع:", "Subject:", "Objet :")}</strong> {selected.subject || "—"}
                        </p>
                        <p>
                            <strong>{t("الرسالة:", "Message:", "Message :")}</strong> {selected.message}
                        </p>
                        <label>
                            {t("الحالة", "Status", "Statut")}
                            <select
                                value={nextStatus}
                                onChange={(e) => setNextStatus(e.target.value)}
                            >
                                <option value="new">{t("جديدة", "New", "Nouveau")}</option>
                                <option value="read">{t("مقروءة", "Read", "Lu")}</option>
                                <option value="replied">{t("تم الرد", "Replied", "Répondu")}</option>
                                <option value="archived">{t("مؤرشفة", "Archived", "Archivé")}</option>
                            </select>
                        </label>
                        <label>
                            {t("ملاحظات الإدارة", "Admin Notes", "Notes administratives")}
                            <textarea
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                            />
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? t("جاري الحفظ...", "Saving...", "Enregistrement...") : t("حفظ", "Save", "Enregistrer")}
                        </button>
                    </form>
                </PopupModel>
            )}

            <ConfirmDialog
                open={Boolean(deleteTargetId)}
                title={t("تأكيد حذف الرسالة", "Confirm Delete Message", "Confirmer la suppression")}
                message={t(
                    "هل أنت متأكد من حذف رسالة التواصل هذه نهائياً؟",
                    "Are you sure you want to permanently delete this contact message?",
                    "Voulez-vous vraiment supprimer définitivement ce message ?"
                )}
                busy={busyId === deleteTargetId}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTargetId(null)}
            />
        </div>
    );
};

export default CommunicationClients;
