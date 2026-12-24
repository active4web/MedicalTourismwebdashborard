import "./Layout.scss";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import SideBar from "../../components/SideBar/SideBar";
import Header from "../../components/Header/Header";
import { DashboardLangProvider } from "../../context/DashboardLangContext";

const Layout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <DashboardLangProvider>
            <div className={`layout ${sidebarOpen ? "sidebar-open" : ""}`}>
                {sidebarOpen && (
                    <div
                        className="sidebar-backdrop"
                        onClick={() => setSidebarOpen(false)}
                        aria-hidden="true"
                    />
                )}

                <div className="side">
                    <SideBar onNavigate={() => setSidebarOpen(false)} />
                </div>

                <div className="page">
                    <Header onToggleSidebar={() => setSidebarOpen((v) => !v)} />

                    <main>
                        <Outlet />
                    </main>
                </div>
            </div>
        </DashboardLangProvider>
    );
};

export default Layout;
