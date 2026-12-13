'use client'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import Loading from './Loading'

// Shows its children only to logged-in users and sends everyone else to the login page
const RequireLogin = ({ children }) => {

    const { user, loaded } = useSelector(state => state.auth)
    const router = useRouter()
    const pathname = usePathname()

    useEffect(() => {
        if (loaded && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`)
    }, [loaded, user, router, pathname])

    return user ? children : <Loading />
}

export default RequireLogin
