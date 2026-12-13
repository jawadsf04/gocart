'use client'
import React, { useState } from 'react'
import { api, notify } from '@/lib/api'
import Title from './Title'

const Newsletter = () => {

    const [email, setEmail] = useState('')

    const subscribe = async () => {
        const { message } = await api('/newsletter', { method: 'POST', body: { email } })
        setEmail('')
        return message
    }

    return (
        <div className='flex flex-col items-center mx-4 my-36'>
            <Title title="Join Newsletter" description="Subscribe to get exclusive deals, new arrivals, and insider updates delivered straight to your inbox every week." visibleButton={false} />
            <form onSubmit={e => { e.preventDefault(); notify(subscribe(), 'Subscribing...') }} className='flex bg-slate-100 text-sm p-1 rounded-full w-full max-w-xl my-10 border-2 border-white ring ring-slate-200'>
                <input value={email} onChange={e => setEmail(e.target.value)} className='flex-1 min-w-0 pl-5 outline-none' type="email" aria-label='Email address' placeholder='Enter your email address' required />
                <button className='font-medium bg-green-500 text-white px-7 py-3 rounded-full hover:scale-103 active:scale-95 transition'>Get Updates</button>
            </form>
        </div>
    )
}

export default Newsletter
