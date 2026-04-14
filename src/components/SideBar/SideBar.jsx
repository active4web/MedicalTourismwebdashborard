import "./SideBar.scss";
import { Link, useLocation } from "react-router-dom";
import { Sidebar, Menu, MenuItem, SubMenu } from 'react-pro-sidebar';
import { useEffect, useState } from "react";
import { Briefcase, ChevronDown, Home, Mail, Users } from "lucide-react";

const SideBar = () => {
    const location = useLocation();
    const [openSubMenu, setOpenSubMenu] = useState(null);

    useEffect(() => {
        const found = SidebarRow.find(item =>
            item.sub && item.sub.some(sub => sub.path === location.pathname)
        );
        if (found) {
            setOpenSubMenu(found.id);
        } else {
            setOpenSubMenu(null);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.pathname]);

    const SidebarRow = [
        {
            id: 1,
            title: "الرئيسية",
            icon: <Home />,
            path: "/",
            permission: true,
        },
        {
            id: 2,
            title: "الخدمات",
            icon: <Briefcase />,
            path: "/services",
            permission: true,
        },
        {
            id: 3,
            title: "استشارات العملاء",
            icon: <Users />,
            path: "/customer-consulting",
            permission: true,
        },
        {
            id: 4,
            title: "عملاء التواصل",
            icon: <Mail />,
            path: "/communication-clients",
            permission: true,
        },
    ];

    return (
        <div className="side-bar">
            <div className="head">
                <h2>لوحة التحكم</h2>
            </div>

            <Sidebar className="sidebar-links" width="100%">
                <Menu accordion>
                    {SidebarRow.map((ele) =>
                        ele.permission && (
                            !ele.sub ? (
                                <MenuItem
                                    key={ele.id}
                                    icon={ele.icon}
                                    active={
                                        ele.path === "/"
                                            ? location.pathname === "/"
                                            : location.pathname.startsWith(ele.path)
                                    }
                                    component={<Link to={ele.path} />}
                                    onClick={() => setOpenSubMenu(null)}
                                >
                                    {ele.title}
                                </MenuItem>
                            ) : (
                                <SubMenu
                                    key={ele.id}
                                    label={<span>{ele.title}</span>}
                                    prefix={<span className="menu-icon">{ele.icon}</span>}
                                    suffix={<ChevronDown className="submenu-arrow" />}
                                    open={
                                        openSubMenu === ele.id ||
                                        ele.sub.some((item) =>
                                            location.pathname.startsWith(`${ele.path}/${item.path}`)
                                        )
                                    }
                                    onOpenChange={(isOpen) =>
                                        setOpenSubMenu(isOpen ? ele.id : null)
                                    }
                                >
                                    {ele.sub.map(
                                        (el) =>
                                            el.permission && (
                                                <MenuItem
                                                    key={el.id}
                                                    icon={el.icon}
                                                    active={location.pathname.includes(`${ele.path}/${el.path}`)}
                                                    component={<Link to={`${ele.path}/${el.path}`} />}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setOpenSubMenu(ele.id);
                                                    }}
                                                >
                                                    {el.title}
                                                </MenuItem>
                                            )
                                    )}
                                </SubMenu>
                            )
                        )
                    )}
                </Menu>
            </Sidebar>
        </div>
    );
}

export default SideBar;