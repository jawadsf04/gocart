'use client'
import Loading from "@/components/Loading";
import Message from "@/components/Message";
import PageTitle from "@/components/PageTitle"
import RequireLogin from "@/components/RequireLogin";
import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import OrderItem from "@/components/OrderItem";
import { api, notify } from "@/lib/api";
import { clearCart } from "@/lib/features/cart/cartSlice";

function OrderList() {

    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const dispatch = useDispatch();

    const loadOrders = useCallback(() => api('/orders').then(setData).catch(error => setError(error.message)), []);

    useEffect(() => {
        // Stripe sends the customer back here with the payment id
        const sessionId = new URLSearchParams(window.location.search).get('session_id');
        if (!sessionId) {
            loadOrders();
            return;
        }
        const confirm = async () => {
            await api('/payments/verify', { method: 'POST', body: { sessionId } });
            dispatch(clearCart());
            return 'Payment received. Thank you!';
        }
        window.history.replaceState(null, '', '/orders');
        notify(confirm(), 'Confirming your payment...').finally(loadOrders);
    }, [dispatch, loadOrders]);

    if (error) return <Message title="We could not load your orders" text={error} />
    if (!data) return <Loading />
    if (!data.orders.length) return <Message title="You have no orders" linkText="Start shopping" href="/shop" />

    return (
        <div className="min-h-[70vh] mx-6">
            <div className="my-20 max-w-7xl mx-auto">
                <PageTitle heading="My Orders" text={`Showing total ${data.orders.length} orders`} path="/shop" linkText={'Continue shopping'} />

                <table className="w-full max-w-5xl text-slate-500 table-auto border-separate border-spacing-y-12 border-spacing-x-4">
                    <thead>
                        <tr className="max-sm:text-sm text-slate-600 max-md:hidden">
                            <th className="text-left">Product</th>
                            <th className="text-center">Total Price</th>
                            <th className="text-left">Address</th>
                            <th className="text-left">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.orders.map((order) => (
                            <OrderItem order={order} ratings={data.ratings} onChange={loadOrders} key={order.id} />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default function Orders() {
    return <RequireLogin><OrderList /></RequireLogin>
}
