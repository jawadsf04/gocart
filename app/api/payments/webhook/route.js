import { HttpError, route } from '@/lib/server/http'
import { getStripe, settlePayment } from '@/lib/server/stripe'

// Stripe calls this too, so a payment counts even if the customer closes the page early
export const POST = route(async (request) => {
    let event
    try {
        event = getStripe().webhooks.constructEvent(await request.text(), request.headers.get('stripe-signature') ?? '', process.env.STRIPE_WEBHOOK_SECRET ?? '')
    } catch {
        throw new HttpError(400, 'Invalid signature')
    }
    const session = event.data.object
    if (event.type === 'checkout.session.completed' && session.payment_status === 'paid' && session.metadata?.userId) await settlePayment(session)
    return { received: true }
})
