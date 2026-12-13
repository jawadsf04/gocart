'use client'

import { Star } from 'lucide-react';
import React, { useState } from 'react'
import { XIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { api, notify } from '@/lib/api';
import { setProduct } from '@/lib/features/product/productSlice';

const RatingModal = ({ ratingModal, setRatingModal, onSaved }) => {

    const dispatch = useDispatch();
    const [rating, setRating] = useState(0);
    const [review, setReview] = useState('');

    const save = async () => {
        await api('/ratings', { method: 'POST', body: { ...ratingModal, rating, review } });
        setRatingModal(null);
        await onSaved();
        // Show the new review on the product page too
        api('/products').then(data => dispatch(setProduct(data.products))).catch(() => { });
        return 'Thanks for your review!';
    }

    const handleSubmit = () => {
        if (rating < 1) return toast.error('Please select a rating');
        if (review.trim().length < 5) return toast.error('Please write a short review');
        notify(save(), 'Submitting...');
    }

    return (
        <div className='fixed inset-0 z-120 flex items-center justify-center bg-black/10'>
            <div className='bg-white p-8 rounded-lg shadow-lg w-96 max-w-[90vw] relative'>
                <button aria-label='Close' onClick={() => setRatingModal(null)} className='absolute top-3 right-3 text-gray-500 hover:text-gray-700'>
                    <XIcon size={20} />
                </button>
                <h2 className='text-xl font-medium text-slate-600 mb-4'>Rate Product</h2>
                <div className='flex items-center justify-center mb-4'>
                    {Array.from({ length: 5 }, (_, i) => (
                        <button key={i} aria-label={`${i + 1} stars`} onClick={() => setRating(i + 1)}>
                            <Star className={`size-8 ${rating > i ? "text-green-400 fill-current" : "text-gray-300"}`} />
                        </button>
                    ))}
                </div>
                <textarea
                    className='w-full p-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-green-400'
                    placeholder='Write your review'
                    rows='4'
                    maxLength={1000}
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                ></textarea>
                <button onClick={handleSubmit} className='w-full bg-green-500 text-white py-2 rounded-md hover:bg-green-600 transition'>
                    Submit Rating
                </button>
            </div>
        </div>
    )
}

export default RatingModal
