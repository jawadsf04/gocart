'use client'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { money } from '@/lib/pricing'
import { averageRating } from '@/lib/products'
import Rating from './Rating'

const ProductCard = ({ product }) => {

    return (
        <Link href={`/product/${product.id}`} className=' group max-xl:mx-auto max-sm:w-full'>
            <div className='relative bg-[#F5F5F5] h-40  sm:w-60 sm:h-68 rounded-lg flex items-center justify-center overflow-hidden'>
                <Image width={500} height={500} className={`max-h-30 sm:max-h-40 w-auto group-hover:scale-115 transition duration-300 ${!product.inStock && 'opacity-40'}`} src={product.images[0]} alt={product.name} />
                {!product.inStock && <span className='absolute top-3 left-3 bg-white text-slate-600 text-xs px-2.5 py-1 rounded-full'>Out of stock</span>}
            </div>
            <div className='flex justify-between gap-3 text-sm text-slate-800 pt-2 max-w-60'>
                <div>
                    <p>{product.name}</p>
                    {product.rating.length > 0 ? <Rating value={Math.round(averageRating(product))} /> : <p className='text-xs text-slate-400'>No reviews yet</p>}
                </div>
                <p>{money(product.price)}</p>
            </div>
        </Link>
    )
}

export default ProductCard
