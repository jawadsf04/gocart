'use client'
import Loading from "@/components/Loading"
import { api, notify, orToast } from "@/lib/api"
import { useEffect, useState } from "react"

export default function AdminMessages() {

    const [data, setData] = useState(null)

    useEffect(() => {
        orToast(api('/admin/messages').then(setData), () => setData({ messages: [], subscribers: 0 }))
    }, [])

    const toggleRead = async (message) => {
        await api(`/admin/messages/${message.id}`, { method: 'PATCH', body: { isRead: !message.isRead } })
        setData(data => ({ ...data, messages: data.messages.map(item => item.id === message.id ? { ...item, isRead: !item.isRead } : item) }))
        return message.isRead ? 'Marked as unread' : 'Marked as read'
    }

    const remove = async (id) => {
        const { message } = await api(`/admin/messages/${id}`, { method: 'DELETE' })
        setData(data => ({ ...data, messages: data.messages.filter(item => item.id !== id) }))
        return message
    }

    if (!data) return <Loading />

    return (
        <div className="text-slate-500 mb-28">
            <h1 className="text-2xl">Customer <span className="text-slate-800 font-medium">Messages</span></h1>
            <p className="text-sm mt-1">{data.subscribers} newsletter {data.subscribers === 1 ? 'subscriber' : 'subscribers'}</p>
            {data.messages.length === 0 && <p className="text-2xl text-slate-400 text-center mt-28">No messages yet</p>}
            <div className="flex flex-col gap-4 mt-6 max-w-3xl">
                {data.messages.map(message => (
                    <div key={message.id} className={`border rounded-lg p-5 text-sm ${message.isRead ? 'border-slate-200' : 'border-green-400 bg-green-50/40'}`}>
                        <div className="flex flex-wrap justify-between gap-2">
                            <p><span className="font-medium text-slate-800">{message.name}</span> <a href={`mailto:${message.email}`} className="hover:underline">{message.email}</a></p>
                            <p className="text-xs">{new Date(message.createdAt).toLocaleString()}</p>
                        </div>
                        <p className="mt-3 whitespace-pre-wrap break-words text-slate-600">{message.message}</p>
                        <div className="flex gap-4 mt-4 text-xs">
                            <button onClick={() => notify(toggleRead(message), 'Updating...')} className="text-green-600 hover:underline">{message.isRead ? 'Mark as unread' : 'Mark as read'}</button>
                            <button onClick={() => window.confirm('Delete this message?') && notify(remove(message.id), 'Deleting...')} className="text-red-500 hover:underline">Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
