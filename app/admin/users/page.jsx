'use client'
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import { api, notify, orToast } from "@/lib/api"
import { useEffect, useState } from "react"

export default function AdminUsers() {

    const [users, setUsers] = useState(null)

    useEffect(() => {
        orToast(api('/admin/users').then(data => setUsers(data.users)), () => setUsers([]))
    }, [])

    const togglePlus = async (user) => {
        const data = await api(`/admin/users/${user.id}`, { method: 'PATCH', body: { isMember: !user.isMember } })
        setUsers(list => list.map(item => item.id === user.id ? { ...item, ...data } : item))
        return data.isMember ? 'Plus added for one year' : 'Plus removed'
    }

    if (!users) return <Loading />

    return (
        <div className="text-slate-500 mb-28">
            <h1 className="text-2xl mb-5">All <span className="text-slate-800 font-medium">Users</span></h1>
            <div className="overflow-x-auto max-w-4xl rounded-lg border border-slate-200">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600">
                        <tr>{['User', 'Role', 'Joined', 'Plus'].map(heading => <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {users.map(user => (
                            <tr key={user.id}>
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <Avatar user={user} className="size-9" />
                                        <div><p className="text-slate-800">{user.name}</p><p className="text-xs">{user.email}</p></div>
                                    </div>
                                </td>
                                <td className="px-4 py-3">{user.role}</td>
                                <td className="px-4 py-3">{new Date(user.createdAt).toLocaleDateString()}</td>
                                <td className="px-4 py-3">
                                    <input type="checkbox" aria-label={`Plus for ${user.name}`} className="size-4 accent-green-600 cursor-pointer" checked={user.isMember} onChange={() => notify(togglePlus(user), 'Updating...')} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
