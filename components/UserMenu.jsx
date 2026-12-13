'use client'
import { CrownIcon, LogOutIcon, MessageSquareIcon, PackageIcon, ShieldIcon, ShoppingCartIcon, StoreIcon, UserIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { api, notify } from '@/lib/api'
import { setUser } from '@/lib/features/auth/authSlice'
import Avatar from './Avatar'

const UserMenu = () => {

    const { user, loaded } = useSelector(state => state.auth)
    const dispatch = useDispatch()
    const router = useRouter()
    const pathname = usePathname()
    const [open, setOpen] = useState(false)
    const menuRef = useRef(null)

    useEffect(() => setOpen(false), [pathname])

    useEffect(() => {
        const close = (e) => {
            if (e.key === 'Escape' || (e.type === 'mousedown' && !menuRef.current?.contains(e.target))) setOpen(false)
        }
        document.addEventListener('mousedown', close)
        document.addEventListener('keydown', close)
        return () => {
            document.removeEventListener('mousedown', close)
            document.removeEventListener('keydown', close)
        }
    }, [])

    const logout = async () => {
        await api('/auth/logout', { method: 'POST' })
        router.push('/')
        dispatch(setUser(null))
        return 'Logged out'
    }

    if (!loaded) return <span className="size-9 rounded-full bg-slate-100" />

    if (!user) return (
        <Link href="/login" className="px-7 sm:px-8 py-1.5 sm:py-2 max-sm:text-sm bg-indigo-500 hover:bg-indigo-600 transition text-white rounded-full">
            Login
        </Link>
    )

    const links = [
        { text: 'My profile', href: '/profile', icon: UserIcon },
        { text: 'My orders', href: '/orders', icon: PackageIcon },
        { text: 'Cart', href: '/cart', icon: ShoppingCartIcon },
        !user.isMember && { text: 'Get Plus', href: '/pricing', icon: CrownIcon },
        user.store?.status === 'approved'
            ? { text: 'My store', href: '/store', icon: StoreIcon }
            : { text: user.store ? 'Store application' : 'Become a seller', href: '/create-store', icon: StoreIcon },
        user.role === 'admin' && { text: 'Admin panel', href: '/admin', icon: ShieldIcon },
        { text: 'Contact us', href: '/contact', icon: MessageSquareIcon },
    ].filter(Boolean)

    return (
        <div ref={menuRef} className="relative">
            <button onClick={() => setOpen(!open)} aria-label="Account menu" aria-expanded={open} className="flex">
                <Avatar user={user} className="size-9" />
            </button>
            {open && (
                <div className="absolute right-0 top-12 z-50 w-56 bg-white border border-slate-200 rounded-lg shadow-lg py-2 text-sm text-slate-600">
                    <div className="px-4 pb-2 mb-1 border-b border-slate-100">
                        <p className="font-medium text-slate-800 truncate">{user.name}</p>
                        <p className="text-xs text-slate-400 truncate">{user.email}</p>
                    </div>
                    {links.map(link => (
                        <Link key={link.href} href={link.href} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50">
                            <link.icon size={16} /> {link.text}
                        </Link>
                    ))}
                    <button onClick={() => notify(logout(), 'Logging out...')} className="flex items-center gap-3 px-4 py-2 w-full text-red-500 hover:bg-red-50">
                        <LogOutIcon size={16} /> Log out
                    </button>
                </div>
            )}
        </div>
    )
}

export default UserMenu
