import { PlusIcon, SquarePenIcon, XIcon } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import Link from 'next/link';
import AddressModal from './AddressModal';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { api, notify } from '@/lib/api';
import { clearCart } from '@/lib/features/cart/cartSlice';
import { calcTotals, FREE_SHIPPING_FROM, money } from '@/lib/pricing';

const OrderSummary = ({ totalPrice }) => {

    const router = useRouter();
    const dispatch = useDispatch();

    const { user, loaded } = useSelector(state => state.auth);
    const addressList = useSelector(state => state.address.list);
    const cartItems = useSelector(state => state.cart.cartItems);

    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [cardPayments, setCardPayments] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [publicCoupons, setPublicCoupons] = useState([]);
    const [couponCodeInput, setCouponCodeInput] = useState('');
    const [coupon, setCoupon] = useState(null);
    const [placing, setPlacing] = useState(false);

    const totals = calcTotals({ subtotal: totalPrice, discountPercent: coupon?.discount, isMember: user?.isMember });

    useEffect(() => {
        api('/plus').then(data => setCardPayments(data.cardPayments)).catch(() => { });
        api('/coupons').then(data => setPublicCoupons(data.coupons)).catch(() => { });
    }, []);

    const applyCoupon = async (code) => {
        const data = await api('/coupons', { method: 'POST', body: { code } });
        setCoupon(data.coupon);
        return 'Coupon applied';
    }

    const handlePlaceOrder = async () => {
        if (!selectedAddress) return toast.error('Please select an address');
        setPlacing(true);
        try {
            const data = await api('/orders', {
                method: 'POST',
                body: { items: cartItems, addressId: selectedAddress.id, paymentMethod, couponCode: coupon?.code },
            });
            if (data.url) {
                window.location.href = data.url;
                return;
            }
            toast.success('Order placed!');
            router.push('/orders');
            dispatch(clearCart());
        } catch (error) {
            toast.error(error.message);
            setPlacing(false);
        }
    }

    return (
        <div className='w-full max-w-lg lg:max-w-[340px] bg-slate-50/30 border border-slate-200 text-slate-500 text-sm rounded-xl p-7'>
            <h2 className='text-xl font-medium text-slate-600'>Payment Summary</h2>
            {user && (
                <>
                    <p className='text-slate-400 text-xs my-4'>Payment Method</p>
                    <div className='flex gap-2 items-center'>
                        <input type="radio" id="COD" name='payment' onChange={() => setPaymentMethod('COD')} checked={paymentMethod === 'COD'} className='accent-gray-500' />
                        <label htmlFor="COD" className='cursor-pointer'>Cash on delivery</label>
                    </div>
                    {cardPayments && (
                        <div className='flex gap-2 items-center mt-1'>
                            <input type="radio" id="STRIPE" name='payment' onChange={() => setPaymentMethod('STRIPE')} checked={paymentMethod === 'STRIPE'} className='accent-gray-500' />
                            <label htmlFor="STRIPE" className='cursor-pointer'>Card (Stripe)</label>
                        </div>
                    )}
                    <div className='my-4 py-4 border-y border-slate-200 text-slate-400'>
                        <p>Address</p>
                        {
                            selectedAddress ? (
                                <div className='flex gap-2 items-center'>
                                    <p>{selectedAddress.name}, {selectedAddress.city}, {selectedAddress.state}, {selectedAddress.zip}</p>
                                    <button aria-label='Change address' onClick={() => setSelectedAddress(null)}><SquarePenIcon size={18} /></button>
                                </div>
                            ) : (
                                <div>
                                    {
                                        addressList.length > 0 && (
                                            <select aria-label='Select address' value='' className='border border-slate-400 p-2 w-full my-3 outline-none rounded' onChange={(e) => setSelectedAddress(addressList.find(address => address.id === e.target.value))} >
                                                <option value="">Select Address</option>
                                                {
                                                    addressList.map((address) => (
                                                        <option key={address.id} value={address.id}>{address.name}, {address.city}, {address.state}, {address.zip}</option>
                                                    ))
                                                }
                                            </select>
                                        )
                                    }
                                    <button className='flex items-center gap-1 text-slate-600 mt-1' onClick={() => setShowAddressModal(true)} >Add Address <PlusIcon size={18} /></button>
                                </div>
                            )
                        }
                    </div>
                </>
            )}
            <div className={`pb-4 border-b border-slate-200 ${!user && 'mt-5'}`}>
                <div className='space-y-1 text-slate-400'>
                    <p className='flex justify-between'>Subtotal: <span className='font-medium text-slate-500'>{money(totals.subtotal)}</span></p>
                    <p className='flex justify-between'>Shipping: <span className='font-medium text-slate-500'>{totals.shipping ? money(totals.shipping) : 'Free'}</span></p>
                    {coupon && <p className='flex justify-between'>Coupon: <span className='font-medium text-slate-500'>-{money(totals.discount)}</span></p>}
                </div>
                {totals.shipping > 0 && <p className='text-xs mt-2 text-green-600'>Add {money(FREE_SHIPPING_FROM - totals.subtotal)} more for free shipping</p>}
                {
                    user && (!coupon ? (
                        <>
                            <form onSubmit={e => { e.preventDefault(); notify(applyCoupon(couponCodeInput), 'Checking Coupon...') }} className='flex justify-center gap-3 mt-3'>
                                <input onChange={(e) => setCouponCodeInput(e.target.value)} value={couponCodeInput} type="text" placeholder='Coupon Code' aria-label='Coupon code' required className='border border-slate-400 p-1.5 rounded w-full outline-none' />
                                <button className='bg-slate-600 text-white px-3 rounded hover:bg-slate-800 active:scale-95 transition-all'>Apply</button>
                            </form>
                            {publicCoupons.length > 0 && (
                                <div className='flex flex-wrap gap-2 mt-3'>
                                    {publicCoupons.map(item => (
                                        <button key={item.code} title={item.description} onClick={() => notify(applyCoupon(item.code), 'Checking Coupon...')} className='border border-dashed border-green-500 text-green-600 text-xs px-2.5 py-1 rounded hover:bg-green-50'>
                                            {item.code}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </>
                    ) : (
                        <div className='w-full flex items-center justify-center gap-2 text-xs mt-2'>
                            <p>Code: <span className='font-semibold ml-1'>{coupon.code}</span></p>
                            <p>{coupon.description}</p>
                            <button aria-label='Remove coupon' onClick={() => setCoupon(null)} className='hover:text-red-700 transition'><XIcon size={18} /></button>
                        </div>
                    ))
                }
            </div>
            <div className='flex justify-between py-4'>
                <p>Total:</p>
                <p className='font-medium text-right'>{money(totals.total)}</p>
            </div>
            {user || !loaded ? (
                <button disabled={placing || !loaded} onClick={handlePlaceOrder} className='w-full bg-slate-700 text-white py-2.5 rounded hover:bg-slate-900 active:scale-95 transition-all disabled:opacity-60'>{placing ? 'Placing order...' : 'Place Order'}</button>
            ) : (
                <Link href='/login?next=/cart' className='block text-center w-full bg-slate-700 text-white py-2.5 rounded hover:bg-slate-900 active:scale-95 transition-all'>Log in to order</Link>
            )}

            {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} onSaved={setSelectedAddress} />}

        </div>
    )
}

export default OrderSummary
