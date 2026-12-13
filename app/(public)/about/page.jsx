import Link from "next/link"

export const metadata = { title: 'About | GoCart' }

const points = [
    { title: 'Many stores, one cart', text: 'Order from different sellers at the same time. Each store prepares and ships its own part.' },
    { title: 'Checked sellers', text: 'Our team reviews every store before it can sell.' },
    { title: 'Honest reviews', text: 'Only customers who received a product can review it.' },
]

export default function About() {
    return (
        <div className="mx-6">
            <div className="max-w-4xl mx-auto my-20 text-slate-500">
                <h1 className="text-3xl">About <span className="text-slate-800 font-medium">GoCart</span></h1>
                <p className="mt-4 max-w-2xl leading-7">GoCart is a marketplace for gadgets and home essentials. Independent stores sell their products here, and you get one simple place to compare, order and follow everything.</p>
                <div className="grid sm:grid-cols-3 gap-6 mt-12">
                    {points.map(point => (
                        <div key={point.title} className="bg-slate-50 rounded-xl p-6">
                            <h2 className="font-medium text-slate-700">{point.title}</h2>
                            <p className="text-sm mt-2 leading-6">{point.text}</p>
                        </div>
                    ))}
                </div>
                <div className="flex flex-wrap gap-4 mt-12 text-sm">
                    <Link href="/shop" className="bg-slate-800 hover:bg-slate-900 text-white px-8 py-2.5 rounded-full">Start shopping</Link>
                    <Link href="/create-store" className="border border-slate-300 hover:bg-slate-50 px-8 py-2.5 rounded-full">Open your store</Link>
                </div>
            </div>
        </div>
    )
}
