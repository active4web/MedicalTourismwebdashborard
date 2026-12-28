import { createBrowserRouter } from "react-router-dom";
import Layout from "../pages/Layout/Layout";
import Home from "../pages/Home/Home";
import Page404 from "../pages/Page404/Page404";
import Login from "../pages/Login/Login";
import ProtectedLogin from "../components/ProtectedLogin/ProtectedLogin";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import Services from "../pages/Services/Services";
import Partners from "../pages/Partners/Partners";
import MedicalStaff from "../pages/MedicalStaff/MedicalStaff";
import InternationalContracts from "../pages/InternationalContracts/InternationalContracts";
import Packages from "../pages/Packages/Packages";
import CustomerConsulting from "../pages/CustomerConsulting/CustomerConsulting";
import CommunicationClients from "../pages/CommunicationClients/CommunicationClients";
import UsersPermissions from "../pages/UsersPermissions/UsersPermissions";
import Permissions from "../pages/Permissions/Permissions";
import NotificationsFaqs from "../pages/NotificationsFaqs/NotificationsFaqs";
import MedicalCases from "../pages/MedicalCases/MedicalCases";
import CrmPipeline from "../pages/CrmPipeline/CrmPipeline";
import ProviderApprovals from "../pages/ProviderApprovals/ProviderApprovals";
import ProviderTypes from "../pages/ProviderTypes/ProviderTypes";
import ProviderPackages from "../pages/ProviderPackages/ProviderPackages";
import FinanceSettlements from "../pages/FinanceSettlements/FinanceSettlements";
import SupportTickets from "../pages/SupportTickets/SupportTickets";
import PricingRules from "../pages/PricingRules/PricingRules";
import AuditLogs from "../pages/AuditLogs/AuditLogs";
import ExecutiveReports from "../pages/ExecutiveReports/ExecutiveReports";
import OperationsCenter from "../pages/OperationsCenter/OperationsCenter";
import Settings from "../pages/Settings/Settings";

const routerBase = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "") || "/";

const routes = createBrowserRouter([
    {
        path: "/login",
        element: <Login />,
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
                    <ProtectedRoute namePerm="view_overview">
                        <Home />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/reports",
                element: (
                    <ProtectedRoute namePerm="view_overview">
                        <ExecutiveReports />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/services",
                element: (
                    <ProtectedRoute namePerm="manage_services">
                        <Services />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/partners",
                element: (
                    <ProtectedRoute namePerm="manage_partners">
                        <Partners />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/medical-staff",
                element: (
                    <ProtectedRoute namePerm="manage_partners">
                        <MedicalStaff />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/international-contracts",
                element: (
                    <ProtectedRoute namePerm="manage_partners">
                        <InternationalContracts />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/packages",
                element: (
                    <ProtectedRoute namePerm="manage_packages">
                        <Packages />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/customer-consulting",
                element: (
                    <ProtectedRoute namePerm="manage_consultations">
                        <CustomerConsulting />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/medical-cases",
                element: (
                    <ProtectedRoute namePerm="manage_consultations">
                        <MedicalCases />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/crm",
                element: (
                    <ProtectedRoute namePerm="manage_consultations">
                        <CrmPipeline />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/operations",
                element: (
                    <ProtectedRoute namePerm="manage_consultations">
                        <OperationsCenter />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/audit-logs",
                element: (
                    <ProtectedRoute namePerm={["view_audit_logs", "manage_consultations"]}>
                        <AuditLogs />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/provider-approvals",
                element: (
                    <ProtectedRoute namePerm="view_providers">
                        <ProviderApprovals />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/provider-types",
                element: (
                    <ProtectedRoute namePerm="manage_provider_types">
                        <ProviderTypes />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/provider-packages",
                element: (
                    <ProtectedRoute namePerm="approve_packages">
                        <ProviderPackages />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/finance",
                element: (
                    <ProtectedRoute namePerm="view_finance">
                        <FinanceSettlements />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/support-tickets",
                element: (
                    <ProtectedRoute namePerm="manage_support_tickets">
                        <SupportTickets />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/pricing-rules",
                element: (
                    <ProtectedRoute namePerm="manage_packages">
                        <PricingRules />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/communication-clients",
                element: (
                    <ProtectedRoute namePerm="manage_messages">
                        <CommunicationClients />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/notifications-faqs",
                element: (
                    <ProtectedRoute namePerm={["manage_notifications", "manage_faqs"]}>
                        <NotificationsFaqs />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/users-permissions",
                element: (
                    <ProtectedRoute namePerm="manage_users">
                        <UsersPermissions />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/permissions",
                element: (
                    <ProtectedRoute namePerm="manage_users">
                        <Permissions />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/settings",
                element: (
                    <ProtectedRoute namePerm="manage_settings">
                        <Settings />
                    </ProtectedRoute>
                ),
            },
            {
                path: "*",
                element: <Page404 />,
            },
        ],
    },
], { basename: routerBase });

export default routes;
