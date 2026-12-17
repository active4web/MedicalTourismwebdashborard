import routes from "./utils/routes";
import { RouterProvider } from "react-router-dom";
import { ToastContainer } from "react-toastify";

function App() {
    return (
        <div>
            <ToastContainer
                position="top-left"
                rtl
                autoClose={3500}
                style={{ zIndex: 9999 }}
            />
            <RouterProvider router={routes} />
        </div>
    );
}

export default App;
