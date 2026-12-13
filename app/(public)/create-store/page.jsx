'use client'
import { assets } from "@/assets/assets"
import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useDispatch, useSelector } from "react-redux"
import Loading from "@/components/Loading"
import RequireLogin from "@/components/RequireLogin"
import { api, notify, orToast } from "@/lib/api"
import { setUser } from "@/lib/features/auth/authSlice"

const messages = {
    pending: 'Your application was sent. An admin will review it soon.',
    approved: 'Your store is approved. You can start selling!',
    rejected: 'Your application was not approved. You can correct the details and send it again.',
}

function CreateStoreForm() {

    const dispatch = useDispatch()
    const user = useSelector(state => state.auth.user)

    const [status, setStatus] = useState("")
    const [loading, setLoading] = useState(true)

    const [storeInfo, setStoreInfo] = useState({
        name: "",
        username: "",
        description: "",
        email: "",
        contact: "",
        address: "",
        image: ""
    })

    const onChangeHandler = (e) => {
        setStoreInfo({ ...storeInfo, [e.target.name]: e.target.value })
    }

    const showStatus = (store) => {
        setStatus(store?.status ?? "")
        // Keeps the account menu in step with the application
        dispatch(setUser({ ...user, store: store && { username: store.username, status: store.status, isActive: store.isActive } }))
    }

    const onSubmitHandler = async () => {
        if (!storeInfo.image) throw new Error('Please choose a logo')
        const body = new FormData()
        for (const [key, value] of Object.entries(storeInfo)) body.append(key, value)
        const { store } = await api('/store', { method: 'POST', body })
        showStatus(store)
        return 'Application sent'
    }

    useEffect(() => {
        orToast(api('/store').then(({ store }) => {
            if (store?.status === 'rejected') setStoreInfo(info => ({ ...info, name: store.name, username: store.username, description: store.description, email: store.email, contact: store.contact, address: store.address }))
            showStatus(store)
        })).finally(() => setLoading(false))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return !loading ? (
        <>
            {status !== 'pending' && status !== 'approved' ? (
                <div className="mx-6 min-h-[70vh] my-16">
                    <form onSubmit={e => { e.preventDefault(); notify(onSubmitHandler(), 'Submitting data...') }} className="max-w-7xl mx-auto flex flex-col items-start gap-3 text-slate-500">
                        {status === 'rejected' && <p className="bg-red-50 text-red-600 text-sm p-4 rounded mb-4">{messages.rejected}</p>}
                        {/* Title */}
                        <div>
                            <h1 className="text-3xl ">Add Your <span className="text-slate-800 font-medium">Store</span></h1>
                            <p className="max-w-lg">To become a seller on GoCart, submit your store details for review. Your store will be activated after admin verification.</p>
                        </div>

                        <label className="mt-10 cursor-pointer">
                            Store Logo
                            <Image src={storeInfo.image ? URL.createObjectURL(storeInfo.image) : assets.upload_area} className="rounded-lg mt-2 h-16 w-auto" alt="" width={150} height={100} />
                            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => setStoreInfo({ ...storeInfo, image: e.target.files[0] ?? "" })} className="sr-only" />
                        </label>

                        <p>Username</p>
                        <input name="username" required pattern="[A-Za-z0-9\-]{3,30}" title="3 to 30 letters, numbers or dashes" aria-label="username" onChange={onChangeHandler} value={storeInfo.username} type="text" placeholder="Enter your store username" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" />

                        <p>Name</p>
                        <input name="name" required maxLength={60} aria-label="name" onChange={onChangeHandler} value={storeInfo.name} type="text" placeholder="Enter your store name" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" />

                        <p>Description</p>
                        <textarea name="description" required minLength={10} aria-label="description" onChange={onChangeHandler} value={storeInfo.description} rows={5} placeholder="Enter your store description" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded resize-none" />

                        <p>Email</p>
                        <input name="email" required aria-label="email" onChange={onChangeHandler} value={storeInfo.email} type="email" placeholder="Enter your store email" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" />

                        <p>Contact Number</p>
                        <input name="contact" required minLength={5} aria-label="contact" onChange={onChangeHandler} value={storeInfo.contact} type="text" placeholder="Enter your store contact number" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" />

                        <p>Address</p>
                        <textarea name="address" required aria-label="address" onChange={onChangeHandler} value={storeInfo.address} rows={5} placeholder="Enter your store address" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded resize-none" />

                        <button className="bg-slate-800 text-white px-12 py-2 rounded mt-10 mb-40 active:scale-95 hover:bg-slate-900 transition ">Submit</button>
                    </form>
                </div>
            ) : (
                <div className="min-h-[80vh] flex flex-col items-center justify-center">
                    <p className="sm:text-2xl lg:text-3xl mx-5 font-semibold text-slate-500 text-center max-w-2xl">{messages[status]}</p>
                    {status === "approved" && <Link href="/store" className="bg-slate-800 hover:bg-slate-900 text-white px-8 py-2.5 rounded-full mt-8">Open my store</Link>}
                </div>
            )}
        </>
    ) : (<Loading />)
}

export default function CreateStore() {
    return <RequireLogin><CreateStoreForm /></RequireLogin>
}
