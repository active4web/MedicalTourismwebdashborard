import { createBrowserRouter } from "react-router-dom";
import Layout from "../pages/Layout/Layout";
import Home from "../pages/Home/Home";
import Page404 from "../pages/Page404/Page404";
import Login from "../pages/Login/Login";
import ProtectedLogin from "../components/ProtectedLogin/ProtectedLogin";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import Services from "../pages/Services/Services";
import CustomerConsulting from "../pages/CustomerConsulting/CustomerConsulting";
import CommunicationClients from "../pages/CommunicationClients/CommunicationClients";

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
            {
                path: "/services",
                element: (
                    <ProtectedRoute namePerm="active">
                        <Services />
                    </ProtectedRoute>
                )
            },
            {
                path: "/customer-consulting",
                element: (
                    <ProtectedRoute namePerm="active">
                        <CustomerConsulting />
                    </ProtectedRoute>
                )
            },
            {
                path: "/communication-clients",
                element: (
                    <ProtectedRoute namePerm="active">
                        <CommunicationClients />
                    </ProtectedRoute>
                )
            },
        ]
    }
])

export default routes;