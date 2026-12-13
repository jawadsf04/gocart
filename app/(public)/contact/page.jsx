'use client'
import { api, notify } from "@/lib/api"
import { useState } from "react"

const empty = { name: '', email: '', message: '' }
const inputClass = 'border border-slate-300 outline-slate-400 w-full p-2.5 px-4 rounded'

export default function Contact() {

    const [form, setForm] = useState(empty)

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const send = async () => {
        const { message } = await api('/contact', { method: 'POST', body: form })
        setForm(empty)
        return message
    }

    return (
        <div className="mx-6">
            <form onSubmit={e => { e.preventDefault(); notify(send(), 'Sending...') }} className="max-w-lg mx-auto my-20 flex flex-col gap-4 text-sm text-slate-500">
                <h1 className="text-3xl">Contact <span className="text-slate-800 font-medium">Us</span></h1>
                <p>Questions about an order, a store or Plus? Send us a message.</p>
                <label className="flex flex-col gap-1.5">Name
                    <input name="name" value={form.name} onChange={onChange} maxLength={60} autoComplete="name" required className={inputClass} />
                </label>
                <label className="flex flex-col gap-1.5">Email
                    <input name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" required className={inputClass} />
                </label>
                <label className="flex flex-col gap-1.5">Message
                    <textarea name="message" rows={6} minLength={10} maxLength={2000} value={form.message} onChange={onChange} required className={`${inputClass} resize-none`} />
                </label>
                <button className="bg-slate-800 text-white py-2.5 rounded hover:bg-slate-900 active:scale-95 transition">Send message</button>
            </form>
        </div>
    )
}
