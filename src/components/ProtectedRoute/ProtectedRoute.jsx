import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, namePerm }) => {
    const permitions = ["active"]

    if (permitions?.includes(namePerm)) {
        return children;
    } else {
        return <Navigate to="/" replace />;
    }
};

export default ProtectedRoute;
