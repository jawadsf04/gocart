'use client'
import { assets, categories } from "@/assets/assets"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import toast from "react-hot-toast"
import { api } from "@/lib/api"
import { setProduct } from "@/lib/features/product/productSlice"

const inputClass = 'w-full max-w-sm p-2 px-4 outline-slate-400 border border-slate-200 rounded'

// Used to add a product, and to edit one when `product` is given
const ProductForm = ({ product }) => {

    const router = useRouter()
    const dispatch = useDispatch()

    const [images, setImages] = useState([null, null, null, null])
    const [previews, setPreviews] = useState([])
    const [productInfo, setProductInfo] = useState({
        name: product?.name ?? "",
        description: product?.description ?? "",
        mrp: product?.mrp ?? "",
        price: product?.price ?? "",
        category: product?.category ?? "",
    })
    const [loading, setLoading] = useState(false)

    const hasNewImages = images.some(Boolean)

    useEffect(() => {
        const urls = images.map(image => image && URL.createObjectURL(image))
        setPreviews(urls)
        return () => urls.forEach(url => url && URL.revokeObjectURL(url))
    }, [images])

    const onChangeHandler = (e) => {
        setProductInfo({ ...productInfo, [e.target.name]: e.target.value })
    }

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        if (!product && !hasNewImages) return toast.error('Please add at least one image')
        if (Number(productInfo.price) > Number(productInfo.mrp)) return toast.error('The offer price cannot be higher than the actual price')
        setLoading(true)
        try {
            const body = new FormData()
            for (const [key, value] of Object.entries(productInfo)) body.append(key, value)
            for (const image of images) if (image) body.append('images', image)
            await api(product ? `/store/products/${product.id}` : '/store/products', { method: product ? 'PUT' : 'POST', body })
            toast.success(product ? 'Product updated' : 'Product added')
            router.push('/store/manage-product')
            api('/products').then(data => dispatch(setProduct(data.products))).catch(() => { })
        } catch (error) {
            toast.error(error.message)
            setLoading(false)
        }
    }

    return (
        <form onSubmit={onSubmitHandler} className="text-slate-500 mb-28">
            <h1 className="text-2xl">{product ? 'Edit' : 'Add New'} <span className="text-slate-800 font-medium">Product</span></h1>
            <p className="mt-7">Product Images</p>
            <p className="text-xs text-slate-400 mt-1">Up to 4 images, 3 MB each.{product && ' New images replace the current ones.'}</p>

            <div className="flex flex-wrap gap-3 mt-4">
                {images.map((_, index) => (
                    <label key={index} aria-label={`Image ${index + 1}`}>
                        <Image width={300} height={300} className='h-15 w-auto border border-slate-200 rounded cursor-pointer' src={previews[index] || (!hasNewImages && product?.images[index]) || assets.upload_area} alt="" />
                        <input type="file" accept='image/png,image/jpeg,image/webp,image/gif' onChange={e => setImages(images.map((image, i) => i === index ? e.target.files[0] ?? null : image))} className="sr-only" />
                    </label>
                ))}
            </div>

            <label className="flex flex-col gap-2 my-6 ">
                Name
                <input type="text" name="name" onChange={onChangeHandler} value={productInfo.name} placeholder="Enter product name" maxLength={120} className={inputClass} required />
            </label>

            <label className="flex flex-col gap-2 my-6 ">
                Description
                <textarea name="description" onChange={onChangeHandler} value={productInfo.description} placeholder="Enter product description" rows={5} minLength={10} maxLength={3000} className={`${inputClass} resize-none`} required />
            </label>

            <div className="flex gap-5 max-w-sm">
                <label className="flex-1 min-w-0 flex flex-col gap-2 ">
                    Actual Price ($)
                    <input type="number" name="mrp" min="0.01" step="0.01" onChange={onChangeHandler} value={productInfo.mrp} placeholder="0" className={inputClass} required />
                </label>
                <label className="flex-1 min-w-0 flex flex-col gap-2 ">
                    Offer Price ($)
                    <input type="number" name="price" min="0.01" step="0.01" onChange={onChangeHandler} value={productInfo.price} placeholder="0" className={inputClass} required />
                </label>
            </div>

            <label className="flex flex-col gap-2 my-6 ">
                Category
                <select name="category" onChange={onChangeHandler} value={productInfo.category} className={inputClass} required>
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                        <option key={category} value={category}>{category}</option>
                    ))}
                </select>
            </label>

            <button disabled={loading} className="bg-slate-800 text-white px-6 mt-4 py-2 hover:bg-slate-900 rounded transition disabled:opacity-60">{loading ? 'Saving...' : product ? 'Save changes' : 'Add Product'}</button>
        </form>
    )
}

export default ProductForm
