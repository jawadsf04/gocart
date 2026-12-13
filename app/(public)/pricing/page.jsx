'use client'
import { api, notify } from "@/lib/api"
import { setUser } from "@/lib/features/auth/authSlice"
import { FREE_SHIPPING_FROM, money, PLUS_PRICE, SHIPPING_FEE } from "@/lib/pricing"
import { CheckIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"

const plans = [
    { name: 'Free', price: money(0), period: 'forever', features: ['Shop from every store', 'Order tracking and reviews', `Free shipping over ${money(FREE_SHIPPING_FROM)}`, `${money(SHIPPING_FEE)} shipping on smaller orders`] },
    { name: 'Plus', price: money(PLUS_PRICE), period: 'per year', features: ['Everything in Free', 'Free shipping on every order', 'Coupons only for Plus members', 'One payment, no automatic renewal'] },
]

export default function PricingPage() {

    const user = useSelector(state => state.auth.user)
    const dispatch = useDispatch()
    const router = useRouter()
    const [cardPayments, setCardPayments] = useState(null)

    useEffect(() => {
        api('/plus').then(data => setCardPayments(data.cardPayments)).catch(() => setCardPayments(false))

        // Stripe sends the customer back here with the payment id
        const sessionId = new URLSearchParams(window.location.search).get('session_id')
        if (!sessionId) return
        window.history.replaceState(null, '', '/pricing')
        const confirm = async () => {
            const data = await api('/payments/verify', { method: 'POST', body: { sessionId } })
            dispatch(setUser(data.user))
            return 'Welcome to GoCart Plus!'
        }
        notify(confirm(), 'Confirming your payment...')
    }, [dispatch])

    const joinPlus = async () => {
        const { url } = await api('/plus', { method: 'POST' })
        window.location.href = url
        return 'Opening the payment page...'
    }

    return (
        <div className='mx-6'>
            <div className='mx-auto max-w-[760px] my-20 text-slate-500'>
                <h1 className='text-3xl text-center'>GoCart <span className='text-slate-800 font-medium'>Plus</span></h1>
                <p className='text-center text-sm mt-2'>Free shipping and better deals for a full year.</p>
                <div className='grid sm:grid-cols-2 gap-6 mt-10'>
                    {plans.map(plan => {
                        const isPlus = plan.name === 'Plus'
                        return (
                            <div key={plan.name} className={`rounded-2xl border p-8 flex flex-col ${isPlus ? 'border-green-500 bg-green-50/50' : 'border-slate-200'}`}>
                                <h2 className='text-lg font-medium text-slate-700'>{plan.name}</h2>
                                <p className='mt-2'><span className='text-4xl font-semibold text-slate-800'>{plan.price}</span> {plan.period}</p>
                                <ul className='my-6 space-y-3 text-sm flex-1'>
                                    {plan.features.map(feature => <li key={feature} className='flex gap-2'><CheckIcon size={18} className='text-green-600 shrink-0' /> {feature}</li>)}
                                </ul>
                                {isPlus && (user?.isMember ? (
                                    <p className='text-center text-green-700 font-medium py-2.5'>Active until {new Date(user.memberUntil).toLocaleDateString()}</p>
                                ) : cardPayments === false ? (
                                    <p className='text-center text-sm py-2.5'>Online payment is not available yet. <Link href='/contact' className='text-green-600 hover:underline'>Contact us</Link> to join.</p>
                                ) : (
                                    <button onClick={() => user ? notify(joinPlus(), 'Please wait...') : router.push('/login?next=/pricing')} className='bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-md active:scale-95 transition'>Join Plus</button>
                                ))}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
