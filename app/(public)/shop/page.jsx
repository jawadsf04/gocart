'use client'
import { Suspense, useState } from "react"
import Loading from "@/components/Loading"
import Message from "@/components/Message"
import ProductCard from "@/components/ProductCard"
import { useRouter, useSearchParams } from "next/navigation"
import { useSelector } from "react-redux"
import { averageRating } from "@/lib/products"

const sorters = {
    newest: { label: 'Newest', compare: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) },
    popular: { label: 'Best selling', compare: (a, b) => b.sold - a.sold },
    rating: { label: 'Best rated', compare: (a, b) => averageRating(b) - averageRating(a) || b.rating.length - a.rating.length },
    cheap: { label: 'Price: low to high', compare: (a, b) => a.price - b.price },
    expensive: { label: 'Price: high to low', compare: (a, b) => b.price - a.price },
}

function ShopContent() {

    // The search, category and sorting are in the URL, so a filtered page can be shared
    const searchParams = useSearchParams()
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const sort = sorters[searchParams.get('sort')] ? searchParams.get('sort') : 'newest'
    const router = useRouter()
    const [onlyInStock, setOnlyInStock] = useState(false)

    const { list: products, loaded, error } = useSelector(state => state.product)

    const setParam = (name, value) => {
        const params = new URLSearchParams(searchParams)
        if (value) params.set(name, value)
        else params.delete(name)
        router.push(`/shop?${params}`, { scroll: false })
    }

    if (!loaded) return <Loading />
    if (error) return <Message title="We could not load the products" text={error} />

    const categories = [...new Set(products.map(product => product.category))].sort()
    const words = search.toLowerCase().split(/\s+/).filter(Boolean)
    const filteredProducts = products
        .filter(product => !category || product.category === category)
        .filter(product => !onlyInStock || product.inStock)
        .filter(product => {
            const text = `${product.name} ${product.category} ${product.store.name}`.toLowerCase()
            return words.every(word => text.includes(word))
        })
        .sort(sorters[sort].compare)

    return (
        <div className="min-h-[70vh] mx-6">
            <div className=" max-w-7xl mx-auto">
                <div className="flex flex-wrap items-center justify-between gap-4 my-6">
                    <h1 className="text-2xl text-slate-500">
                        {search ? <>Results for <span className="text-slate-700 font-medium">“{search}”</span></> : <>{category || 'All'} <span className="text-slate-700 font-medium">Products</span></>}
                        <span className="text-sm ml-3">({filteredProducts.length})</span>
                    </h1>
                    <div className="flex items-center gap-5 text-sm text-slate-600">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" className="accent-green-600" checked={onlyInStock} onChange={e => setOnlyInStock(e.target.checked)} /> In stock
                        </label>
                        <select aria-label="Sort products" value={sort} onChange={e => setParam('sort', e.target.value)} className="border border-slate-300 rounded p-2 outline-slate-400">
                            {Object.entries(sorters).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
                        </select>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-8 text-sm">
                    {['', ...categories].map(name => (
                        <button key={name} onClick={() => setParam('category', name)} className={`px-4 py-1.5 rounded-full transition ${category === name ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                            {name || 'All'}
                        </button>
                    ))}
                </div>

                {filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-2 sm:flex flex-wrap gap-6 xl:gap-12 mx-auto mb-32">
                        {filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
                    </div>
                ) : (
                    <div className="text-center text-slate-400 py-24">
                        <p className="text-xl">No products found</p>
                        <button onClick={() => router.push('/shop')} className="mt-3 text-sm text-green-600 hover:underline">Clear all filters</button>
                    </div>
                )}
            </div>
        </div>
    )
}


export default function Shop() {
  return (
    <Suspense fallback={<Loading />}>
      <ShopContent />
    </Suspense>
  );
}
