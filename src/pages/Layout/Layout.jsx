import "./Layout.scss";
import { Outlet } from "react-router-dom";
import SideBar from "../../components/SideBar/SideBar";
import Header from "../../components/Header/Header";

const Layout = () => {
    return (
        <div className="layout">
            <div className="side">
                <SideBar />
            </div>

            <div className="page">
                <Header />

                <main>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default Layout;