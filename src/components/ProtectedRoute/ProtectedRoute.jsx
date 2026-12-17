import { getAuthUser, hasPermission } from "../../utils/CookisAuth";

const ProtectedRoute = ({ children, namePerm }) => {
    const user = getAuthUser();

    if (!namePerm || hasPermission(user, namePerm)) {
        return children;
    }

    return (
        <div className="mt-access-denied">
            <h2>غير مصرح بالوصول</h2>
            <p>ليس لديك الصلاحية المطلوبة لعرض هذه الصفحة. برجاء التواصل مع مدير النظام.</p>
        </div>
    );
};

export default ProtectedRoute;
