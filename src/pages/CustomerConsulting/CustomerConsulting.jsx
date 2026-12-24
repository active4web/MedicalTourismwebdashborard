import "./CustomerConsulting.scss";
import { Download, Eye, Trash } from "lucide-react";
import { customStyles } from "../../utils/CoustomStyle";
import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { toast } from "react-toastify";
import { apiRequest, downloadProtectedFile } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import SmallLoad from "../../components/SmallLoad/SmallLoad";
import { useDashboardLang } from "../../context/DashboardLangContext";

const CustomerConsulting = () => {
    const { t } = useDashboardLang();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [statusFilter, setStatusFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);
    const [nextStatus, setNextStatus] = useState("pending");
    const [adminNotes, setAdminNotes] = useState("");
    const [saving, setSaving] = useState(false);
    const [page, setPage] = useState(1);
    const perPage = 10;

    const statusOptions = [
        { value: "", label: t("كل الحالات", "All Statuses", "Tous les statuts") },
        { value: "pending", label: t("جديد (Pending)", "Pending", "En attente") },
        { value: "reviewing", label: t("قيد المراجعة", "Reviewing", "En révision") },
        { value: "scheduled", label: t("تمت الجدولة", "Scheduled", "Planifié") },
        { value: "completed", label: t("مكتمل", "Completed", "Terminé") },
        { value: "cancelled", label: t("ملغي", "Cancelled", "Annulé") },
    ];

    const typeOptions = [
        { value: "", label: t("كل الأنواع", "All Types", "Tous les types") },
        { value: "consultation", label: t("استشارة طبية", "Medical Consultation", "Consultation médicale") },
        { value: "service_inquiry", label: t("طلب خدمة", "Service Inquiry", "Demande de service") },
        { value: "partner_booking", label: t("حجز شريك/مستشفى", "Partner / Hospital Booking", "Réservation partenaire") },
        { value: "package_booking", label: t("حجز باقة", "Package Booking", "Réservation forfait") },
        { value: "custom_package", label: t("باقة مخصصة", "Custom Package", "Forfait sur mesure") },
    ];

    const getStatusLabel = (v) => statusOptions.find((o) => o.value === v)?.label || v;
    const getTypeLabel = (v) => typeOptions.find((o) => o.value === v)?.label || v;

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ per_page: "50" });
            if (statusFilter) params.set("status", statusFilter);
            if (typeFilter) params.set("type", typeFilter);
            if (search.trim()) params.set("search", search.trim());
            const res = await apiRequest(`/admin/consultations?${params.toString()}`);
            setItems(res.data?.items || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [statusFilter, typeFilter, search]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const openDetails = (row) => {
        setSelected(row);
        setNextStatus(row.status || "pending");
        setAdminNotes(row.admin_notes || "");
    };

    const handleUpdateStatus = async (e) => {
        e.preventDefault();
        if (!selected) return;
        setSaving(true);
        try {
            await apiRequest(`/admin/consultations/${selected.id}/status`, {
                method: "PATCH",
                body: { status: nextStatus, admin_notes: adminNotes },
            });
            toast.success(
                t("تم تحديث حالة الاستشارة.", "Consultation status updated.", "Statut de la consultation mis à jour.")
            );
            setSelected(null);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDownloadReport = async (row) => {
        try {
            await downloadProtectedFile(
                `/admin/consultations/${row.id}/report`,
                row.medical_report_original_name || `report-${row.id}.pdf`
            );
        } catch (err) {
            toast.error(err.message);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTargetId) return;
        const id = deleteTargetId;
        setBusyId(id);
        try {
            await apiRequest(`/admin/consultations/${id}`, { method: "DELETE" });
            toast.success(
                t("تم حذف الاستشارة.", "Consultation deleted.", "Consultation supprimée.")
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
        { name: t("الهاتف", "Phone", "Téléphone"), selector: (r) => r.phone, wrap: true },
        { name: t("البريد", "Email", "E-mail"), selector: (r) => r.email, wrap: true },
        { name: t("النوع", "Type", "Type"), selector: (r) => getTypeLabel(r.type), width: "145px", wrap: true },
        {
            name: t("الحالة", "Status", "Statut"),
            cell: (r) => <span className={`mt-badge ${r.status}`}>{getStatusLabel(r.status)}</span>,
            width: "120px",
        },
        {
            name: t("التحكم", "Actions", "Actions"),
            cell: (r) => (
                <div className="control">
                    {busyId === r.id ? (
                        <SmallLoad />
                    ) : (
                        <div className="list-more">
                            <button className="show" title={t("التفاصيل", "Details", "Détails")} onClick={() => openDetails(r)}>
                                <Eye />
                            </button>
                            {r.medical_report_path && (
                                <button
                                    className="edit"
                                    title={t("تحميل التقرير الطبي", "Download Medical Report", "Télécharger le rapport")}
                                    onClick={() => handleDownloadReport(r)}
                                >
                                    <Download />
                                </button>
                            )}
                            <button className="del" title={t("حذف", "Delete", "Supprimer")} onClick={() => setDeleteTargetId(r.id)}>
                                <Trash />
                            </button>
                        </div>
                    )}
                </div>
            ),
            width: "145px",
        },
    ];

    return (
        <div className="customer-consulting">
            <div className="head-page">
                <h2>{t("استشارات وطلبات العملاء", "Client Consultations & Requests", "Consultations & Demandes Clients")} ({items.length})</h2>
            </div>

            <div className="mt-filters">
                <input
                    type="text"
                    placeholder={t("بحث بالاسم أو الهاتف أو البريد...", "Search by name, phone, or email...", "Rechercher par nom, téléphone ou e-mail...")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    {statusOptions.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </select>
                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                    {typeOptions.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </select>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent={t("لا توجد استشارات متاحة حالياً", "No consultations available", "Aucune consultation disponible")}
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
                    <form className="mt-modal-form" onSubmit={handleUpdateStatus}>
                        <h2>{t("تفاصيل الاستشارة", "Consultation Details", "Détails de la consultation")} #{selected.id}</h2>
                        <p>
                            <strong>{t("العميل:", "Client:", "Client :")}</strong> {selected.full_name} ({selected.country || "—"})
                        </p>
                        <p>
                            <strong>{t("التواصل:", "Contact:", "Contact :")}</strong> {selected.phone} — {selected.email}
                        </p>
                        <p>
                            <strong>{t("المصدر:", "Source:", "Source :")}</strong> {selected.source} |{" "}
                            <strong>{t("النوع:", "Type:", "Type :")}</strong> {getTypeLabel(selected.type)}
                        </p>
                        <p>
                            <strong>{t("الرسالة:", "Message:", "Message :")}</strong> {selected.message}
                        </p>
                        {selected.details && (
                            <p style={{ fontSize: 12, color: "#475569" }}>
                                <strong>{t("تفاصيل إضافية:", "Additional Details:", "Détails supplémentaires :")}</strong>{" "}
                                {JSON.stringify(selected.details)}
                            </p>
                        )}
                        <label>
                            {t("تحديث الحالة", "Update Status", "Mettre à jour le statut")}
                            <select
                                value={nextStatus}
                                onChange={(e) => setNextStatus(e.target.value)}
                            >
                                {statusOptions.filter((o) => o.value).map((o) => (
                                    <option key={o.value} value={o.value}>
                                        {o.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            {t("ملاحظات الفريق الطبي / الإداري", "Medical / Admin Notes", "Notes médicales / administratives")}
                            <textarea
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                            />
                        </label>
                        <button type="submit" disabled={saving}>
                            {saving ? t("جاري الحفظ...", "Saving...", "Enregistrement...") : t("حفظ التحديث", "Save Update", "Enregistrer")}
                        </button>
                    </form>
                </PopupModel>
            )}

            <ConfirmDialog
                open={Boolean(deleteTargetId)}
                title={t("تأكيد حذف الاستشارة", "Confirm Delete Consultation", "Confirmer la suppression")}
                message={t(
                    "هل أنت متأكد من حذف هذه الاستشارة نهائياً؟",
                    "Are you sure you want to permanently delete this consultation?",
                    "Voulez-vous vraiment supprimer définitivement cette consultation ?"
                )}
                busy={busyId === deleteTargetId}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTargetId(null)}
            />
        </div>
    );
};

export default CustomerConsulting;
