import { createBrowserRouter } from "react-router-dom";
import Layout from "../pages/Layout/Layout";
import Home from "../pages/Home/Home";
import Page404 from "../pages/Page404/Page404";
import Login from "../pages/Login/Login";
import ProtectedLogin from "../components/ProtectedLogin/ProtectedLogin";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";

const routes = createBrowserRouter([
    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/",
        element: (
            <ProtectedLogin>
                <Layout />
            </ProtectedLogin>
        ),
        children: [
            {
                index: true,
                element: (
                    <ProtectedRoute namePerm="active">
                        <Home />
                    </ProtectedRoute>
                )
            },
            {
                path: "*",
                element: <Page404 />
            },
        ]
    }
])

export default routes;