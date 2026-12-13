'use client'
import Loading from "@/components/Loading";
import Message from "@/components/Message";
import ProductCard from "@/components/ProductCard";
import ProductDescription from "@/components/ProductDescription";
import ProductDetails from "@/components/ProductDetails";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useSelector } from "react-redux";

export default function Product() {

    const { productId } = useParams();
    const { list: products, loaded, error } = useSelector(state => state.product);
    const product = products.find((product) => product.id === productId);
    const similar = product ? products.filter(p => p.category === product.category && p.id !== productId).slice(0, 4) : [];

    useEffect(() => {
        scrollTo(0, 0)
    }, [productId]);

    if (!loaded) return <Loading />
    if (!product) return <Message title={error || 'This product is not available'} linkText="See all products" href="/shop" />

    return (
        <div className="mx-6">
            <div className="max-w-7xl mx-auto">

                {/* Breadcrumbs */}
                <div className="  text-gray-600 text-sm mt-8 mb-5">
                    <Link href="/" className="hover:underline">Home</Link> / <Link href="/shop" className="hover:underline">Products</Link> / <Link href={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:underline">{product.category}</Link>
                </div>

                {/* Product Details */}
                <ProductDetails key={product.id} product={product} />

                {/* Description & Reviews */}
                <ProductDescription product={product} />

                {similar.length > 0 && (
                    <div className="mb-32">
                        <h2 className="text-2xl text-slate-500 mb-6">You may also <span className="text-slate-700 font-medium">like</span></h2>
                        <div className="grid grid-cols-2 sm:flex flex-wrap gap-6 xl:gap-12">
                            {similar.map(item => <ProductCard key={item.id} product={item} />)}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
