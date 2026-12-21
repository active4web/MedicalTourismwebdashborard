export const customStyles = {
    table: {
        style: {
            backgroundColor: "#ffffff",
        },
    },
    headRow: {
        style: {
            backgroundColor: "#f8fafc",
            borderBottomWidth: "1px",
            borderBottomColor: "#e2e8f0",
            minHeight: "48px",
        },
    },
    headCells: {
        style: {
            color: "#334155",
            fontWeight: "800",
            fontSize: "13.5px",
            justifyContent: "center",
            textAlign: "center",
            paddingInline: "12px",
        },
    },
    rows: {
        style: {
            minHeight: "54px",
            fontSize: "14px",
            color: "#0f172a",
            borderBottomColor: "#f1f5f9",
            transition: "background-color 0.15s ease",
            "&:hover": {
                backgroundColor: "#f8fafc",
            },
        },
    },
    cells: {
        style: {
            justifyContent: "center",
            textAlign: "center",
            fontSize: "14px",
            paddingInline: "12px",
            paddingBlock: "10px",
        },
    },
    pagination: {
        style: {
            borderTopColor: "#eef2f6",
            fontSize: "13px",
            color: "#475569",
        },
    },
};
