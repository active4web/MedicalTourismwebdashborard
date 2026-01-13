import "./Header.scss";
import PopupModel from "../PopupModel/PopupModel";
import { useState } from "react";
import { removeUserToken } from "../../utils/CookisAuth";
import { useNavigate } from "react-router-dom";

const Header = () => {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault()
    }

    const handleLogout = () => {
        removeUserToken()
        navigate("/login")
    }

    return (
        <div className="header">
            <h3>
                <span>مستخدم: </span>
                <span>Admin</span>
            </h3>

            <button className="logout" onClick={() => setProfile(true)}>الحساب</button>
            <button className="logout" onClick={handleLogout}>خروج</button>

            {profile &&
                <PopupModel closePopup={setProfile}>
                    <div className="profile">
                        <h2>الحساب الشخصى</h2>

                        <form onSubmit={handleSubmit}>
                            <input
                                type="text"
                                name="name"
                                placeholder="الاسم كامل"
                            />
                            <input
                                type="text"
                                name="email"
                                placeholder="البريد الالكترونى"
                            />
                            <input
                                type="text"
                                name="current_password"
                                placeholder="كلمة السر الحالية"
                            />
                            <input
                                type="text"
                                name="password"
                                placeholder="كلمة السر الجديدة"
                            />
                            <button type="submit">
                                تحديث
                            </button>
                        </form>
                    </div>
                </PopupModel>
            }
        </div>
    );
}

export default Header;