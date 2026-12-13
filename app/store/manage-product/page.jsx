'use client'
import { useEffect, useState } from "react"
import Image from "next/image"
import Loading from "@/components/Loading"
import Link from "next/link"
import { useDispatch } from "react-redux"
import { SquarePenIcon, Trash2Icon } from "lucide-react"
import Message from "@/components/Message"
import { api, notify, orToast } from "@/lib/api"
import { setProduct } from "@/lib/features/product/productSlice"
import { money } from "@/lib/pricing"

export default function StoreManageProducts() {

    const dispatch = useDispatch()

    const [loading, setLoading] = useState(true)
    const [products, setProducts] = useState([])

    // Keep the shop pages in step with the changes made here
    const refreshShop = () => api('/products').then(data => dispatch(setProduct(data.products))).catch(() => { })

    const toggleStock = async (product) => {
        const data = await api(`/store/products/${product.id}`, { method: 'PATCH', body: { inStock: !product.inStock } })
        setProducts(list => list.map(item => item.id === product.id ? data.product : item))
        refreshShop()
        return data.product.inStock ? 'In stock' : 'Marked as out of stock'
    }

    const deleteProduct = async (product) => {
        const { message } = await api(`/store/products/${product.id}`, { method: 'DELETE' })
        setProducts(list => list.filter(item => item.id !== product.id))
        refreshShop()
        return message
    }

    useEffect(() => {
        orToast(api('/store/products').then(data => setProducts(data.products))).finally(() => setLoading(false))
    }, [])

    if (loading) return <Loading />
    if (!products.length) return <Message title="You have no products yet" linkText="Add your first product" href="/store/add-product" />

    return (
        <>
            <h1 className="text-2xl text-slate-500 mb-5">Manage <span className="text-slate-800 font-medium">Products</span></h1>
            <table className="w-full max-w-4xl text-left  ring ring-slate-200  rounded overflow-hidden text-sm">
                <thead className="bg-slate-50 text-gray-700 uppercase tracking-wider">
                    <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3 hidden md:table-cell">Description</th>
                        <th className="px-4 py-3 hidden md:table-cell">MRP</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">In stock</th>
                        <th className="px-4 py-3">Actions</th>
                    </tr>
                </thead>
                <tbody className="text-slate-700">
                    {products.map((product) => (
                        <tr key={product.id} className="border-t border-gray-200 hover:bg-gray-50">
                            <td className="px-4 py-3">
                                <div className="flex gap-2 items-center">
                                    <Image width={40} height={40} className='p-1 shadow rounded size-10 object-contain' src={product.images[0]} alt="" />
                                    {product.name}
                                </div>
                            </td>
                            <td className="px-4 py-3 max-w-md text-slate-600 hidden md:table-cell truncate">{product.description}</td>
                            <td className="px-4 py-3 hidden md:table-cell">{money(product.mrp)}</td>
                            <td className="px-4 py-3">{money(product.price)}</td>
                            <td className="px-4 py-3 text-center">
                                <label className="relative inline-flex items-center cursor-pointer text-gray-900 gap-3">
                                    <input type="checkbox" className="sr-only peer" aria-label={`${product.name} in stock`} onChange={() => notify(toggleStock(product), "Updating data...")} checked={product.inStock} />
                                    <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                                    <span className="dot absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4"></span>
                                </label>
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex gap-1">
                                    <Link href={`/store/edit-product/${product.id}`} aria-label={`Edit ${product.name}`} className="p-2 rounded-full text-slate-500 hover:bg-slate-100"><SquarePenIcon size={16} /></Link>
                                    <button aria-label={`Delete ${product.name}`} onClick={() => window.confirm(`Delete ${product.name} and its reviews?`) && notify(deleteProduct(product), "Deleting...")} className="p-2 rounded-full text-red-500 hover:bg-red-50"><Trash2Icon size={16} /></button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    )
}