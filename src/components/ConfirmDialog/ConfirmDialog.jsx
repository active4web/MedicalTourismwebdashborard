import PopupModel from "../PopupModel/PopupModel";

const ConfirmDialog = ({
    open,
    title = "تأكيد الحذف",
    message = "هل أنت متأكد من تنفيذ هذا الإجراء؟",
    confirmLabel = "تأكيد الحذف",
    cancelLabel = "إلغاء",
    busy = false,
    onConfirm,
    onCancel,
}) => {
    if (!open) return null;

    return (
        <PopupModel closePopup={onCancel}>
            <div className="mt-modal-form" style={{ gap: "14px" }}>
                <h2 style={{ margin: 0 }}>{title}</h2>
                <p style={{ margin: 0, color: "#475569", lineHeight: 1.6 }}>{message}</p>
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
                        {cancelLabel}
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
                        {busy ? "جاري التنفيذ..." : confirmLabel}
                    </button>
                </div>
            </div>
        </PopupModel>
    );
};

export default ConfirmDialog;
