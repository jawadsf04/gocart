'use client'

import { usePathname } from "next/navigation"
import { HomeIcon, MessageSquareIcon, ShieldCheckIcon, StoreIcon, TicketPercentIcon, UsersIcon } from "lucide-react"
import Link from "next/link"
import { useSelector } from "react-redux"
import Avatar from "../Avatar"

const AdminSidebar = () => {

    const pathname = usePathname()
    const user = useSelector(state => state.auth.user)

    const sidebarLinks = [
        { name: 'Dashboard', href: '/admin', icon: HomeIcon },
        { name: 'Stores', href: '/admin/stores', icon: StoreIcon },
        { name: 'Approve Store', href: '/admin/approve', icon: ShieldCheckIcon },
        { name: 'Coupons', href: '/admin/coupons', icon: TicketPercentIcon },
        { name: 'Users', href: '/admin/users', icon: UsersIcon },
        { name: 'Messages', href: '/admin/messages', icon: MessageSquareIcon },
    ]

    return (
        <div className="inline-flex h-full flex-col gap-5 border-r border-slate-200 sm:min-w-60">
            <div className="flex flex-col gap-3 justify-center items-center pt-8 max-sm:hidden">
                <Avatar user={user} className="size-14 text-xl" />
                <p className="text-slate-700">Hi, {user?.name}</p>
            </div>

            <div className="max-sm:mt-6">
                {
                    sidebarLinks.map((link) => (
                        <Link key={link.href} href={link.href} aria-label={link.name} className={`relative flex items-center gap-3 text-slate-500 hover:bg-slate-50 p-2.5 transition ${pathname === link.href && 'bg-slate-100 sm:text-slate-600'}`}>
                            <link.icon size={18} className="sm:ml-5" />
                            <p className="max-sm:hidden">{link.name}</p>
                            {pathname === link.href && <span className="absolute bg-green-500 right-0 top-1.5 bottom-1.5 w-1 sm:w-1.5 rounded-l"></span>}
                        </Link>
                    ))
                }
            </div>
        </div>
    )
}

export default AdminSidebar