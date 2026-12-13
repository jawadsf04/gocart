'use client'
import { useEffect, useState } from "react"
import Loading from "../Loading"
import Message from "../Message"
import RequireLogin from "../RequireLogin"
import SellerNavbar from "./StoreNavbar"
import SellerSidebar from "./StoreSidebar"
import { api } from "@/lib/api"

const SellerArea = ({ children }) => {

    const [storeInfo, setStoreInfo] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api('/store').then(data => setStoreInfo(data.store)).catch(() => { }).finally(() => setLoading(false))
    }, [])

    if (loading) return <Loading />
    if (!storeInfo || storeInfo.status !== 'approved') return <Message title="You do not have a store yet" text="Apply for a store, or check your application." linkText="Open a store" href="/create-store" />
    if (!storeInfo.isActive) return <Message title="Your store is switched off" text="An admin paused this store. Please contact us to turn it on again." linkText="Contact us" href="/contact" />

    return (
        <div className="flex flex-col h-screen">
            <SellerNavbar />
            <div className="flex flex-1 items-start h-full overflow-y-scroll no-scrollbar">
                <SellerSidebar storeInfo={storeInfo} />
                <div className="flex-1 min-w-0 h-full p-5 lg:pl-12 lg:pt-12 overflow-y-scroll">
                    {children}
                </div>
            </div>
        </div>
    )
}

const StoreLayout = ({ children }) => <RequireLogin><SellerArea>{children}</SellerArea></RequireLogin>

export default StoreLayout
