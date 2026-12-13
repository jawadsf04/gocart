'use client'
import { useSelector } from "react-redux"
import Message from "../Message"
import RequireLogin from "../RequireLogin"
import AdminNavbar from "./AdminNavbar"
import AdminSidebar from "./AdminSidebar"

// The API checks the role again for every request, so this only decides what to show
const AdminArea = ({ children }) => {

    const user = useSelector(state => state.auth.user)

    return user.role === 'admin' ? (
        <div className="flex flex-col h-screen">
            <AdminNavbar />
            <div className="flex flex-1 items-start h-full overflow-y-scroll no-scrollbar">
                <AdminSidebar />
                <div className="flex-1 min-w-0 h-full p-5 lg:pl-12 lg:pt-12 overflow-y-scroll">
                    {children}
                </div>
            </div>
        </div>
    ) : <Message title="You are not authorized to access this page" linkText="Go to home" href="/" />
}

const AdminLayout = ({ children }) => <RequireLogin><AdminArea>{children}</AdminArea></RequireLogin>

export default AdminLayout
