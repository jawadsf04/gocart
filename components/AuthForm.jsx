'use client'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useDispatch, useSelector } from 'react-redux'
import { api } from '@/lib/api'
import { setUser } from '@/lib/features/auth/authSlice'

const inputClass = 'border border-slate-300 outline-slate-400 w-full p-2.5 px-4 rounded'

const AuthForm = ({ mode }) => {

    const isLogin = mode === 'login'
    const router = useRouter()
    const dispatch = useDispatch()
    const searchParams = useSearchParams()
    const user = useSelector(state => state.auth.user)

    // Only go to pages of this site after login
    const next = searchParams.get('next')
    const target = next && /^\/(?![/\\])/.test(next) ? next : '/'

    const [form, setForm] = useState({ name: '', email: '', password: '' })
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (user) router.replace(target)
    }, [user, router, target])

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const onSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            const data = await api(isLogin ? '/auth/login' : '/auth/register', { method: 'POST', body: form })
            toast.success(isLogin ? `Welcome back, ${data.user.name}!` : `Welcome to GoCart, ${data.user.name}!`)
            dispatch(setUser(data.user))
        } catch (error) {
            toast.error(error.message)
            setLoading(false)
        }
    }

    return (
        <div className="min-h-[70vh] mx-6 my-16 flex items-center justify-center">
            <form onSubmit={onSubmit} className="w-full max-w-sm flex flex-col gap-4 text-sm text-slate-500">
                <h1 className="text-3xl">{isLogin ? 'Log in to ' : 'Join '}<span className="text-slate-800 font-medium">GoCart</span></h1>
                {!isLogin && (
                    <label className="flex flex-col gap-1.5">Name
                        <input name="name" value={form.name} onChange={onChange} className={inputClass} type="text" placeholder="Your name" autoComplete="name" minLength={2} required />
                    </label>
                )}
                <label className="flex flex-col gap-1.5">Email
                    <input name="email" value={form.email} onChange={onChange} className={inputClass} type="email" placeholder="you@example.com" autoComplete="email" required />
                </label>
                <label className="flex flex-col gap-1.5">Password
                    <input name="password" value={form.password} onChange={onChange} className={inputClass} type="password" placeholder={isLogin ? 'Your password' : 'At least 8 characters'} autoComplete={isLogin ? 'current-password' : 'new-password'} minLength={isLogin ? undefined : 8} required />
                </label>
                <button disabled={loading} className="bg-slate-800 text-white py-2.5 mt-2 rounded hover:bg-slate-900 active:scale-95 transition disabled:opacity-60">
                    {loading ? 'Please wait...' : isLogin ? 'Log in' : 'Create account'}
                </button>
                <p className="text-center">
                    {isLogin ? 'New here? ' : 'Already have an account? '}
                    <Link href={`${isLogin ? '/register' : '/login'}${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="text-green-600 hover:underline">
                        {isLogin ? 'Create an account' : 'Log in'}
                    </Link>
                </p>
            </form>
        </div>
    )
}

export default AuthForm
