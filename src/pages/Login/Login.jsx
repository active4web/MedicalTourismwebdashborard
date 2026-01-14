import { useNavigate } from "react-router-dom";
import { setUserToken } from "../../utils/CookisAuth";
import "./Login.scss";

const Login = () => {
    const navigate = useNavigate()

    const handleSubmit = (e) => {
        e.preventDefault();
        setUserToken("12345")
        navigate("/")
    }

    return (
        <div className="login">
            <div className="form">
                <h2>لوحة تحكم منصة سياحة علاجية</h2>
                <p>تسجيل دخول</p>

                <form onSubmit={handleSubmit}>
                    <input type="text" placeholder="المستخدم" name="name" />
                    <input type="password" placeholder="كلمة السر" name="password" />
                    <button type="submit">
                        دخول
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Login;