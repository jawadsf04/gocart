'use client'

import { addToCart } from "@/lib/features/cart/cartSlice";
import { TagIcon, EarthIcon, CreditCardIcon, UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import Counter from "./Counter";
import Rating from "./Rating";
import { useDispatch, useSelector } from "react-redux";
import { FREE_SHIPPING_FROM, money } from "@/lib/pricing";
import { averageRating } from "@/lib/products";

const ProductDetails = ({ product }) => {

    const productId = product.id;

    const cart = useSelector(state => state.cart.cartItems);
    const dispatch = useDispatch();

    const router = useRouter()

    const [mainImage, setMainImage] = useState(product.images[0]);

    const addToCartHandler = () => {
        dispatch(addToCart({ productId }))
        toast.success('Added to cart')
    }

    const saving = Math.round((product.mrp - product.price) / product.mrp * 100)

    return (
        <div className="flex max-lg:flex-col gap-12">
            <div className="flex max-sm:flex-col-reverse gap-3">
                {product.images.length > 1 && (
                    <div className="flex sm:flex-col gap-3">
                        {product.images.map((image, index) => (
                            <button key={image} onClick={() => setMainImage(image)} aria-label={`Show image ${index + 1}`} className="bg-slate-100 flex items-center justify-center size-26 rounded-lg group cursor-pointer">
                                <Image src={image} className="group-hover:scale-103 group-active:scale-95 transition" alt="" width={45} height={45} />
                            </button>
                        ))}
                    </div>
                )}
                <div className="flex justify-center items-center h-100 sm:size-113 bg-slate-100 rounded-lg ">
                    <Image src={mainImage} alt={product.name} width={250} height={250} className="max-h-80 w-auto object-contain" />
                </div>
            </div>
            <div className="flex-1">
                <h1 className="text-3xl font-semibold text-slate-800">{product.name}</h1>
                <div className='flex items-center mt-2'>
                    <Rating value={Math.round(averageRating(product))} />
                    <p className="text-sm ml-3 text-slate-500">{product.rating.length} {product.rating.length === 1 ? 'Review' : 'Reviews'}</p>
                </div>
                <div className="flex items-start my-6 gap-3 text-2xl font-semibold text-slate-800">
                    <p> {money(product.price)} </p>
                    {saving > 0 && <p className="text-xl text-slate-500 line-through">{money(product.mrp)}</p>}
                </div>
                {saving > 0 && (
                    <div className="flex items-center gap-2 text-slate-500">
                        <TagIcon size={14} />
                        <p>Save {saving}% right now</p>
                    </div>
                )}
                <div className="flex items-end gap-5 mt-10">
                    {
                        cart[productId] && (
                            <div className="flex flex-col gap-3">
                                <p className="text-lg text-slate-800 font-semibold">Quantity</p>
                                <Counter productId={productId} />
                            </div>
                        )
                    }
                    {product.inStock || cart[productId] ? (
                        <button onClick={() => !cart[productId] ? addToCartHandler() : router.push('/cart')} className="bg-slate-800 text-white px-10 py-3 text-sm font-medium rounded hover:bg-slate-900 active:scale-95 transition">
                            {!cart[productId] ? 'Add to Cart' : 'View Cart'}
                        </button>
                    ) : (
                        <button disabled className="bg-slate-200 text-slate-500 px-10 py-3 text-sm font-medium rounded">Out of stock</button>
                    )}
                </div>
                <hr className="border-gray-300 my-5" />
                <div className="flex flex-col gap-4 text-slate-500">
                    <p className="flex gap-3"> <EarthIcon className="text-slate-400" /> Free shipping on orders over {money(FREE_SHIPPING_FROM)} </p>
                    <p className="flex gap-3"> <CreditCardIcon className="text-slate-400" /> Pay when it arrives </p>
                    <p className="flex gap-3"> <UserIcon className="text-slate-400" /> Reviews only from real buyers </p>
                </div>

            </div>
        </div>
    )
}

export default ProductDetails
