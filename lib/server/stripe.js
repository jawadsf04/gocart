import Stripe from 'stripe'
import { HttpError } from './http'
import { Order, User } from './models.mjs'
import { countSold } from './orders'

const YEAR = 365 * 24 * 60 * 60 * 1000

export const stripeReady = () => Boolean(process.env.STRIPE_SECRET_KEY)

export function getStripe() {
    if (!stripeReady()) throw new HttpError(503, 'Card payment is not set up yet. Please use cash on delivery.')
    // STRIPE_API_HOST lets tests use a local stand-in for Stripe
    const host = process.env.STRIPE_API_HOST
    return new Stripe(process.env.STRIPE_SECRET_KEY, host ? { host: host.split(':')[0], port: host.split(':')[1], protocol: 'http' } : {})
}

export const appUrl = (request) => process.env.APP_URL || new URL(request.url).origin

export async function createCheckout({ amount, name, email, metadata, successUrl, cancelUrl }) {
    try {
        return await getStripe().checkout.sessions.create({
            mode: 'payment',
            customer_email: email,
            line_items: [{
                quantity: 1,
                price_data: { currency: process.env.STRIPE_CURRENCY || 'usd', unit_amount: Math.round(amount * 100), product_data: { name } },
            }],
            metadata,
            success_url: successUrl,
            cancel_url: cancelUrl,
        })
    } catch (error) {
        if (error instanceof HttpError) throw error
        console.error('Stripe:', error.message)
        throw new HttpError(502, 'Could not start the card payment. Please try again.')
    }
}

// Called by the return page and by the webhook. Safe to run twice for the same payment.
export async function settlePayment(session) {
    if (session.payment_status !== 'paid') throw new HttpError(402, 'The payment is not completed')
    const { type, userId, checkoutId } = session.metadata
    if (type === 'plus') {
        await User.updateOne(
            { _id: userId, plusSessionId: { $ne: session.id } },
            { plusSessionId: session.id, memberUntil: new Date(Date.now() + YEAR) },
        )
        return
    }
    for (const { _id } of await Order.find({ checkoutId, user: userId, isPaid: false }, '_id')) {
        const order = await Order.findOneAndUpdate({ _id, isPaid: false }, { isPaid: true })
        if (order) await countSold(order)
    }
    await User.updateOne({ _id: userId }, { cart: {} })
}
