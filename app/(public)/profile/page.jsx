'use client'
import AddressModal from "@/components/AddressModal"
import Avatar from "@/components/Avatar"
import RequireLogin from "@/components/RequireLogin"
import { api, notify } from "@/lib/api"
import { removeAddress } from "@/lib/features/address/addressSlice"
import { setUser } from "@/lib/features/auth/authSlice"
import { PlusIcon, Trash2Icon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useDispatch, useSelector } from "react-redux"

const inputClass = 'border border-slate-300 outline-slate-400 w-full p-2 px-4 rounded'
const buttonClass = 'bg-slate-800 text-white px-8 py-2 rounded hover:bg-slate-900 active:scale-95 transition self-start'
const cardClass = 'border border-slate-200 rounded-xl p-6 flex flex-col gap-4'

function ProfileContent() {

    const user = useSelector(state => state.auth.user)
    const addresses = useSelector(state => state.address.list)
    const dispatch = useDispatch()

    const [name, setName] = useState(user.name)
    const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' })
    const [showAddressModal, setShowAddressModal] = useState(false)

    const save = async (body, message) => {
        const data = await api('/auth/me', { method: 'PATCH', body })
        dispatch(setUser(data.user))
        setPasswords({ currentPassword: '', newPassword: '' })
        return message
    }

    const deleteAddress = async (id) => {
        const { message } = await api(`/addresses/${id}`, { method: 'DELETE' })
        dispatch(removeAddress(id))
        return message
    }

    return (
        <div className="mx-6 min-h-[70vh]">
            <div className="max-w-4xl mx-auto my-12 text-sm text-slate-500">
                <div className="flex items-center gap-4 mb-8">
                    <Avatar user={user} className="size-16 text-2xl" />
                    <div>
                        <h1 className="text-2xl font-medium text-slate-800">{user.name}</h1>
                        <p>{user.email}</p>
                        {user.isMember
                            ? <p className="text-green-600">Plus member until {new Date(user.memberUntil).toLocaleDateString()}</p>
                            : <Link href="/pricing" className="text-green-600 hover:underline">Get Plus</Link>}
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <form onSubmit={e => { e.preventDefault(); notify(save({ name }, 'Name updated'), 'Saving...') }} className={cardClass}>
                        <h2 className="text-lg font-medium text-slate-700">Your name</h2>
                        <input aria-label="Name" value={name} onChange={e => setName(e.target.value)} minLength={2} maxLength={60} required className={inputClass} />
                        <button className={buttonClass}>Save</button>
                    </form>

                    <form onSubmit={e => { e.preventDefault(); notify(save(passwords, 'Password changed'), 'Saving...') }} className={cardClass}>
                        <h2 className="text-lg font-medium text-slate-700">Change password</h2>
                        <input type="password" aria-label="Current password" placeholder="Current password" autoComplete="current-password" value={passwords.currentPassword} onChange={e => setPasswords({ ...passwords, currentPassword: e.target.value })} required className={inputClass} />
                        <input type="password" aria-label="New password" placeholder="New password (at least 8 characters)" autoComplete="new-password" minLength={8} value={passwords.newPassword} onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })} required className={inputClass} />
                        <button className={buttonClass}>Change password</button>
                    </form>

                    <div className={`${cardClass} md:col-span-2`}>
                        <div className="flex justify-between items-center">
                            <h2 className="text-lg font-medium text-slate-700">Your addresses</h2>
                            <button onClick={() => setShowAddressModal(true)} className="flex items-center gap-1 text-green-600 hover:underline"><PlusIcon size={16} /> Add address</button>
                        </div>
                        {addresses.length === 0 && <p>You have no saved addresses.</p>}
                        {addresses.map(address => (
                            <div key={address.id} className="flex justify-between items-center gap-4 border-t border-slate-100 pt-4">
                                <p><span className="text-slate-700">{address.name}</span>, {address.street}, {address.city}, {address.state} {address.zip}, {address.country}, {address.phone}</p>
                                <button aria-label="Remove address" onClick={() => notify(deleteAddress(address.id), 'Removing...')} className="text-red-500 hover:bg-red-50 p-2 rounded-full"><Trash2Icon size={16} /></button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} />}
        </div>
    )
}

export default function Profile() {
    return <RequireLogin><ProfileContent /></RequireLogin>
}
