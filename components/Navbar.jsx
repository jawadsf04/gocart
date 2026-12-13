'use client'
import { Search, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSelector } from "react-redux";
import UserMenu from "./UserMenu";

const Navbar = () => {

    const router = useRouter();

    const [search, setSearch] = useState('')
    const cartCount = useSelector(state => state.cart.total)
    const isMember = useSelector(state => state.auth.user?.isMember)

    const handleSearch = (e) => {
        e.preventDefault()
        router.push(`/shop?search=${encodeURIComponent(search.trim())}`)
    }

    const searchForm = (className) => (
        <form onSubmit={handleSearch} className={`items-center text-sm gap-2 bg-slate-100 px-4 py-3 rounded-full ${className}`}>
            <Search size={18} className="text-slate-600" />
            <input className="w-full bg-transparent outline-none placeholder-slate-600" type="search" aria-label="Search products" placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} required />
        </form>
    )

    return (
        <nav className="relative bg-white">
            <div className="mx-6">
                <div className="flex items-center justify-between max-w-7xl mx-auto py-4  transition-all">

                    <Link href="/" className="relative text-4xl font-semibold text-slate-700">
                        <span className="text-green-600">go</span>cart<span className="text-green-600 text-5xl leading-0">.</span>
                        {isMember && (
                            <span className="absolute text-xs font-semibold -top-1 -right-8 px-3 p-0.5 rounded-full flex items-center gap-2 text-white bg-green-500">
                                plus
                            </span>
                        )}
                    </Link>

                    <div className="flex items-center gap-4 lg:gap-8 text-slate-600">
                        <Link href="/" className="max-md:hidden">Home</Link>
                        <Link href="/shop" className="max-sm:hidden">Shop</Link>
                        <Link href="/about" className="max-md:hidden">About</Link>
                        <Link href="/contact" className="max-md:hidden">Contact</Link>

                        {searchForm('hidden xl:flex w-xs')}

                        <Link href="/cart" aria-label={`Cart, ${cartCount} items`} className="relative flex items-center gap-2 text-slate-600">
                            <ShoppingCart size={18} />
                            <span className="max-sm:hidden">Cart</span>
                            <span className="absolute -top-1 left-3 text-[8px] text-white bg-slate-600 min-w-3.5 h-3.5 px-0.5 flex items-center justify-center rounded-full">{cartCount}</span>
                        </Link>

                        <UserMenu />
                    </div>
                </div>

                {searchForm('flex xl:hidden mb-4')}
            </div>
            <hr className="border-gray-300" />
        </nav>
    )
}

export default Navbar
