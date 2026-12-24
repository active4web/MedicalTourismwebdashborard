import PopupModel from "../PopupModel/PopupModel";
import { useDashboardLang } from "../../context/DashboardLangContext";

const ConfirmDialog = ({
    open,
    title,
    message,
    confirmLabel,
    cancelLabel,
    busy = false,
    onConfirm,
    onCancel,
}) => {
    const { t } = useDashboardLang();
    if (!open) return null;

    const resolvedTitle = title || t("تأكيد الحذف", "Confirm Deletion", "Confirmer la suppression");
    const resolvedMessage =
        message ||
        t(
            "هل أنت متأكد من تنفيذ هذا الإجراء؟",
            "Are you sure you want to perform this action?",
            "Voulez-vous vraiment effectuer cette action ?"
        );
    const resolvedConfirm = confirmLabel || t("تأكيد الحذف", "Confirm Delete", "Confirmer");
    const resolvedCancel = cancelLabel || t("إلغاء", "Cancel", "Annuler");

    return (
        <PopupModel closePopup={onCancel}>
            <div className="mt-modal-form" style={{ gap: "14px" }}>
                <h2 style={{ margin: 0 }}>{resolvedTitle}</h2>
                <p style={{ margin: 0, color: "#475569", lineHeight: 1.6 }}>{resolvedMessage}</p>
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "8px" }}>
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={busy}
                        style={{
                            background: "#f1f5f9",
                            color: "#334155",
                            border: "1px solid #cbd5e1",
                            padding: "10px 18px",
                            borderRadius: "10px",
                            cursor: "pointer",
                            fontWeight: 700,
                        }}
                    >
                        {resolvedCancel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busy}
                        style={{
                            background: "#dc2626",
                            color: "#ffffff",
                            border: "none",
                            padding: "10px 18px",
                            borderRadius: "10px",
                            cursor: "pointer",
                            fontWeight: 700,
                        }}
                    >
                        {busy ? t("جاري التنفيذ...", "Processing...", "Traitement...") : resolvedConfirm}
                    </button>
                </div>
            </div>
        </PopupModel>
    );
};

export default ConfirmDialog;
