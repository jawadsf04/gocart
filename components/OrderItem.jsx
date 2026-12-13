'use client'
import Image from "next/image";
import Link from "next/link";
import { DotIcon } from "lucide-react";
import Rating from "./Rating";
import { useState } from "react";
import RatingModal from "./RatingModal";
import { api, notify } from "@/lib/api";
import { money } from "@/lib/pricing";

const statusColors = {
    ORDER_PLACED: 'text-slate-500 bg-slate-100',
    PROCESSING: 'text-yellow-600 bg-yellow-100',
    SHIPPED: 'text-blue-600 bg-blue-100',
    DELIVERED: 'text-green-600 bg-green-100',
    CANCELLED: 'text-red-600 bg-red-100',
}

const OrderItem = ({ order, ratings, onChange }) => {

    const [ratingModal, setRatingModal] = useState(null);

    const cancelOrder = async () => {
        const { message } = await api(`/orders/${order.id}`, { method: 'DELETE' });
        await onChange();
        return message;
    }

    const handleCancel = () => {
        if (window.confirm('Cancel this order?')) notify(cancelOrder(), 'Cancelling...');
    }

    const canCancel = order.status === 'ORDER_PLACED' && order.paymentMethod === 'COD';

    const status = (
        <>
            <div className={`flex items-center justify-center gap-1 rounded-full p-1 px-3 ${statusColors[order.status]}`}>
                <DotIcon size={10} className="scale-250" />
                {order.status.split('_').join(' ').toLowerCase()}
            </div>
            <p className="text-xs text-center">{order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Card'}{order.isPaid && ', paid'}</p>
            {canCancel && <button onClick={handleCancel} className="block mx-auto text-xs text-red-500 hover:underline">Cancel order</button>}
        </>
    )

    return (
        <>
            <tr className="text-sm">
                <td className="text-left">
                    <div className="flex flex-col gap-6">
                        {order.orderItems.map((item) => {
                            const rating = ratings.find(rating => order.id === rating.orderId && item.productId === rating.productId);
                            return (
                                <div key={item.productId} className="flex items-center gap-4">
                                    <Link href={`/product/${item.productId}`} className="w-20 aspect-square shrink-0 bg-slate-100 flex items-center justify-center rounded-md">
                                        <Image
                                            className="h-14 w-auto object-contain"
                                            src={item.image}
                                            alt=""
                                            width={50}
                                            height={50}
                                        />
                                    </Link>
                                    <div className="flex flex-col justify-center text-sm">
                                        <p className="font-medium text-slate-600 text-base">{item.name}</p>
                                        <p>{money(item.price)} Qty : {item.quantity} </p>
                                        <p className="mb-1">{new Date(order.createdAt).toDateString()}</p>
                                        <div>
                                            {rating
                                                ? <Rating value={rating.rating} />
                                                : order.status === 'DELIVERED' && <button onClick={() => setRatingModal({ orderId: order.id, productId: item.productId })} className="text-green-500 hover:bg-green-50 transition">Rate Product</button>
                                            }</div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                    {ratingModal && <RatingModal ratingModal={ratingModal} setRatingModal={setRatingModal} onSaved={onChange} />}
                </td>

                <td className="text-center max-md:hidden">
                    <p>{money(order.total)}</p>
                    {order.coupon && <p className="text-xs text-green-600">{order.coupon.code}</p>}
                </td>

                <td className="text-left max-md:hidden">
                    <p>{order.address.name}, {order.address.street},</p>
                    <p>{order.address.city}, {order.address.state}, {order.address.zip}, {order.address.country},</p>
                    <p>{order.address.phone}</p>
                </td>

                <td className="text-left space-y-2 text-sm max-md:hidden">{status}</td>
            </tr>
            {/* Mobile */}
            <tr className="md:hidden">
                <td colSpan={5} className="text-sm">
                    <p className="font-medium text-slate-600">Total: {money(order.total)}</p>
                    <p>{order.address.name}, {order.address.street}</p>
                    <p>{order.address.city}, {order.address.state}, {order.address.zip}, {order.address.country}</p>
                    <p>{order.address.phone}</p>
                    <div className="mt-4 space-y-2">{status}</div>
                </td>
            </tr>
            <tr>
                <td colSpan={4}>
                    <div className="border-b border-slate-300 w-6/7 mx-auto" />
                </td>
            </tr>
        </>
    )
}

export default OrderItem
