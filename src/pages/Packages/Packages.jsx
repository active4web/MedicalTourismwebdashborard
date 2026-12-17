import { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Edit, Power, Trash } from "lucide-react";
import { toast } from "react-toastify";
import { customStyles } from "../../utils/CoustomStyle";
import { apiRequest } from "../../api/client";
import PopupModel from "../../components/PopupModel/PopupModel";
import SmallLoad from "../../components/SmallLoad/SmallLoad";

const emptyForm = {
    category: "medical",
    title_ar: "",
    title_en: "",
    title_fr: "",
    price_display: "",
    price_amount: "",
    duration_ar: "",
    duration_en: "",
    is_featured: true,
    is_active: true,
};

const Packages = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [showPopup, setShowPopup] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [page, setPage] = useState(1);
    const perPage = 10;

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await apiRequest("/admin/packages");
            setItems(res.data || []);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const openCreate = () => {
        setEditingId(null);
        setForm(emptyForm);
        setShowPopup(true);
    };

    const openEdit = (row) => {
        setEditingId(row.id);
        setForm({
            category: row.category || "medical",
            title_ar: row.title_ar || "",
            title_en: row.title_en || "",
            title_fr: row.title_fr || "",
            price_display: row.price_display || "",
            price_amount: row.price_amount ?? "",
            duration_ar: row.duration_ar || "",
            duration_en: row.duration_en || "",
            is_featured: Boolean(row.is_featured),
            is_active: Boolean(row.is_active),
        });
        setShowPopup(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                price_amount: form.price_amount === "" ? null : Number(form.price_amount),
            };
            if (editingId) {
                await apiRequest(`/admin/packages/${editingId}`, {
                    method: "PUT",
                    body: payload,
                });
                toast.success("تم تحديث الباقة.");
            } else {
                await apiRequest("/admin/packages", { method: "POST", body: payload });
                toast.success("تم إضافة الباقة.");
            }
            setShowPopup(false);
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = async (id) => {
        setBusyId(id);
        try {
            await apiRequest(`/admin/packages/${id}/toggle`, { method: "PATCH" });
            toast.success("تم تحديث حالة الباقة.");
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("حذف هذه الباقة؟")) return;
        setBusyId(id);
        try {
            await apiRequest(`/admin/packages/${id}`, { method: "DELETE" });
            toast.success("تم حذف الباقة.");
            loadData();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const columns = [
        { name: "م", selector: (_, idx) => (page - 1) * perPage + idx + 1, width: "65px" },
        { name: "اسم الباقة (عربي)", selector: (r) => r.title_ar, wrap: true },
        { name: "التصنيف", selector: (r) => r.category, width: "120px" },
        { name: "السعر", selector: (r) => r.price_display || r.price_amount || "—", width: "120px" },
        { name: "المدة", selector: (r) => r.duration_ar || "—", wrap: true },
        {
            name: "الحالة",
            cell: (r) => (
                <span className={`mt-badge ${r.is_active ? "active" : "inactive"}`}>
                    {r.is_active ? "مفعّلة" : "موقوفة"}
                </span>
            ),
            width: "100px",
        },
        {
            name: "التحكم",
            cell: (r) => (
                <div className="control">
                    {busyId === r.id ? (
                        <SmallLoad />
                    ) : (
                        <div className="list-more">
                            <button className="show" onClick={() => handleToggle(r.id)}>
                                <Power />
                            </button>
                            <button className="edit" onClick={() => openEdit(r)}>
                                <Edit />
                            </button>
                            <button className="del" onClick={() => handleDelete(r.id)}>
                                <Trash />
                            </button>
                        </div>
                    )}
                </div>
            ),
            width: "150px",
        },
    ];

    return (
        <div className="packages-page">
            <div className="head-page">
                <h2>الباقات العلاجية ({items.length})</h2>
                <button onClick={openCreate}>إضافة باقة</button>
            </div>

            <div className="table">
                <DataTable
                    progressPending={loading}
                    noDataComponent="لا توجد باقات حالياً"
                    columns={columns}
                    data={items}
                    pagination
                    paginationPerPage={perPage}
                    customStyles={customStyles}
                    onChangePage={setPage}
                />
            </div>

            {showPopup && (
                <PopupModel closePopup={setShowPopup}>
                    <form className="mt-modal-form" onSubmit={handleSave}>
                        <h2>{editingId ? "تعديل الباقة" : "إضافة باقة جديدة"}</h2>
                        <div className="grid-2">
                            <label>
                                التصنيف
                                <select
                                    value={form.category}
                                    onChange={(e) =>
                                        setForm({ ...form, category: e.target.value })
                                    }
                                >
                                    <option value="medical">علاجي (medical)</option>
                                    <option value="wellness">استشفائي (wellness)</option>
                                    <option value="cosmetic">تجميلي (cosmetic)</option>
                                    <option value="custom">مخصص (custom)</option>
                                </select>
                            </label>
                            <label>
                                عرض السعر (مثل $1,950)
                                <input
                                    value={form.price_display}
                                    onChange={(e) =>
                                        setForm({ ...form, price_display: e.target.value })
                                    }
                                />
                            </label>
                            <label>
                                العنوان (عربي)
                                <input
                                    value={form.title_ar}
                                    onChange={(e) => setForm({ ...form, title_ar: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                العنوان (EN)
                                <input
                                    value={form.title_en}
                                    onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                العنوان (FR)
                                <input
                                    value={form.title_fr}
                                    onChange={(e) => setForm({ ...form, title_fr: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                المدة (عربي)
                                <input
                                    value={form.duration_ar}
                                    onChange={(e) =>
                                        setForm({ ...form, duration_ar: e.target.value })
                                    }
                                />
                            </label>
                        </div>
                        <button type="submit" disabled={saving}>
                            {saving ? "جاري الحفظ..." : "حفظ"}
                        </button>
                    </form>
                </PopupModel>
            )}
        </div>
    );
};

export default Packages;
