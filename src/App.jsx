import routes from "./utils/routes"
import { RouterProvider } from "react-router-dom"
import { ToastContainer } from "react-toastify"

function App() {
    return (
        <div>
            <ToastContainer style={{ zIndex: 9999 }} />
            <RouterProvider router={routes} />
        </div>
    )
}

export default App
