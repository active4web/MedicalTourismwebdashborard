import "./Home.scss";
import { Link } from "react-router-dom";

const Home = () => {

    const quickLinks = [
        { title: "الخدمات", icon: "", path: "/services" },
        { title: "العملاء", icon: "", path: "/projects" },
        { title: "المقالات", icon: "", path: "/blogs" },
    ];

    return (
        <div className="home">
            <div className="head">
                <img src="/logo.png" alt="logo" />
            </div>

            <div className="statistics">
                <div className="box">
                    <span>0</span>
                    <p>الخدمات</p>
                </div>
                <div className="box">
                    <span>0</span>
                    <p>العملاء</p>
                </div>
                <div className="box">
                    <span>0</span>
                    <p>زوار الموقع</p>
                </div>
            </div>

            <div className="quick-links">
                <h2>روابط سريعة</h2>

                <div className="links">
                    {quickLinks.map((el, idx) => (
                        <Link key={idx} to={el.path}>
                            <span>{el.icon}</span>
                            <span>{el.title}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Home;