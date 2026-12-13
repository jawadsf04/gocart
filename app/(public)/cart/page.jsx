'use client'
import Counter from "@/components/Counter";
import Loading from "@/components/Loading";
import Message from "@/components/Message";
import OrderSummary from "@/components/OrderSummary";
import PageTitle from "@/components/PageTitle";
import { deleteItemFromCart } from "@/lib/features/cart/cartSlice";
import { money, round2 } from "@/lib/pricing";
import { Trash2Icon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function Cart() {

    const { cartItems } = useSelector(state => state.cart);
    const { list: products, loaded, error } = useSelector(state => state.product);

    const dispatch = useDispatch();

    const cartArray = products.filter(product => cartItems[product.id]).map(product => ({ ...product, quantity: cartItems[product.id] }));
    const totalPrice = round2(cartArray.reduce((sum, item) => sum + item.price * item.quantity, 0));

    // Drop products that are no longer sold
    useEffect(() => {
        if (!loaded || error) return;
        for (const id of Object.keys(cartItems)) {
            if (!products.some(product => product.id === id)) dispatch(deleteItemFromCart({ productId: id }));
        }
    }, [cartItems, products, loaded, error, dispatch]);

    if (!loaded) return <Loading />
    if (error) return <Message title="We could not load your cart" text={error} />
    if (!cartArray.length) return <Message title="Your cart is empty" linkText="Start shopping" href="/shop" />

    return (
        <div className="min-h-screen mx-6 text-slate-800">

            <div className="max-w-7xl mx-auto mb-20">
                {/* Title */}
                <PageTitle heading="My Cart" text="items in your cart" path="/shop" linkText="Add more" />

                <div className="flex items-start justify-between gap-5 max-lg:flex-col">

                    <table className="w-full max-w-4xl text-slate-600 table-auto">
                        <thead>
                            <tr className="max-sm:text-sm">
                                <th className="text-left">Product</th>
                                <th>Quantity</th>
                                <th className="max-sm:hidden">Total Price</th>
                                <th className="max-sm:sr-only">Remove</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                cartArray.map((item) => (
                                    <tr key={item.id} className="space-x-2">
                                        <td className="flex gap-3 my-4">
                                            <Link href={`/product/${item.id}`} className="flex gap-3 items-center justify-center bg-slate-100 size-18 shrink-0 rounded-md">
                                                <Image src={item.images[0]} className="h-14 w-auto object-contain" alt="" width={45} height={45} />
                                            </Link>
                                            <div>
                                                <p className="max-sm:text-sm">{item.name}</p>
                                                <p className="text-xs text-slate-500">{item.category}</p>
                                                <p>{money(item.price)}</p>
                                                {!item.inStock && <p className="text-xs text-red-500">Out of stock. Please remove it.</p>}
                                            </div>
                                        </td>
                                        <td className="text-center">
                                            <Counter productId={item.id} />
                                        </td>
                                        <td className="text-center max-sm:hidden">{money(item.price * item.quantity)}</td>
                                        <td className="text-center">
                                            <button aria-label={`Remove ${item.name}`} onClick={() => dispatch(deleteItemFromCart({ productId: item.id }))} className=" text-red-500 hover:bg-red-50 p-2.5 rounded-full active:scale-95 transition-all">
                                                <Trash2Icon size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            }
                        </tbody>
                    </table>
                    <OrderSummary totalPrice={totalPrice} />
                </div>
            </div>
        </div>
    )
}
