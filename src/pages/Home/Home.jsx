import "./Home.scss";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { apiRequest } from "../../api/client";

const Home = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiRequest("/admin/dashboard-stats")
            .then((res) => setStats(res.data))
            .catch((err) => toast.error(err.message))
            .finally(() => setLoading(false));
    }, []);

    const counts = stats?.counts || {};
    const quickLinks = [
        { title: "الخدمات الطبية", path: "/services" },
        { title: "الشركاء والمستشفيات", path: "/partners" },
        { title: "الباقات العلاجية", path: "/packages" },
        { title: "استشارات العملاء", path: "/customer-consulting" },
        { title: "رسائل التواصل", path: "/communication-clients" },
        { title: "المستخدمين والصلاحيات", path: "/users-permissions" },
    ];

    return (
        <div className="home">
            <div className="head">
                <img src={`${import.meta.env.BASE_URL}logo.png`} alt="سياحة علاجية مصر" />
            </div>

            <div className="statistics">
                <div className="box">
                    <span>{loading ? "..." : counts.services ?? 0}</span>
                    <p>الخدمات الطبية</p>
                </div>
                <div className="box">
                    <span>{loading ? "..." : counts.partners ?? 0}</span>
                    <p>الشركاء والمستشفيات</p>
                </div>
                <div className="box">
                    <span>{loading ? "..." : counts.packages ?? 0}</span>
                    <p>الباقات العلاجية</p>
                </div>
                <div className="box">
                    <span>{loading ? "..." : counts.consultations ?? 0}</span>
                    <p>الاستشارات ({counts.pending_consultations ?? 0} جديد)</p>
                </div>
                <div className="box">
                    <span>{loading ? "..." : counts.contact_messages ?? 0}</span>
                    <p>رسائل التواصل ({counts.unread_messages ?? 0} جديد)</p>
                </div>
                <div className="box">
                    <span>{loading ? "..." : counts.users ?? 0}</span>
                    <p>المستخدمين</p>
                </div>
            </div>

            <div className="quick-links">
                <h2>روابط سريعة</h2>
                <div className="links">
                    {quickLinks.map((el) => (
                        <Link key={el.path} to={el.path}>
                            <span>{el.title}</span>
                        </Link>
                    ))}
                </div>
            </div>

            <div className="mt-recent-grid">
                <div className="card">
                    <h3>أحدث الاستشارات والطلبات</h3>
                    {(stats?.recent_consultations || []).length === 0 ? (
                        <p>لا توجد استشارات حتى الآن.</p>
                    ) : (
                        stats.recent_consultations.map((c) => (
                            <div className="row-item" key={c.id}>
                                <div>
                                    <strong>{c.full_name}</strong>
                                    <div style={{ fontSize: 12, color: "#64748b" }}>
                                        {c.email} • {c.type}
                                    </div>
                                </div>
                                <span className={`mt-badge ${c.status}`}>{c.status}</span>
                            </div>
                        ))
                    )}
                </div>

                <div className="card">
                    <h3>أحدث رسائل التواصل</h3>
                    {(stats?.recent_messages || []).length === 0 ? (
                        <p>لا توجد رسائل حتى الآن.</p>
                    ) : (
                        stats.recent_messages.map((m) => (
                            <div className="row-item" key={m.id}>
                                <div>
                                    <strong>{m.full_name}</strong>
                                    <div style={{ fontSize: 12, color: "#64748b" }}>
                                        {m.subject || m.email}
                                    </div>
                                </div>
                                <span className={`mt-badge ${m.status}`}>{m.status}</span>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Home;
