import { PLUS_PRICE } from '@/lib/pricing'
import { requireUser } from '@/lib/server/auth'
import { HttpError, route } from '@/lib/server/http'
import { appUrl, createCheckout, stripeReady } from '@/lib/server/stripe'

export const GET = async () => Response.json({ cardPayments: stripeReady() })

export const POST = route(async (request) => {
    const user = await requireUser()
    if (user.isMember) throw new HttpError(400, 'You are already a Plus member')
    const session = await createCheckout({
        amount: PLUS_PRICE,
        name: 'GoCart Plus, 1 year',
        email: user.email,
        metadata: { type: 'plus', userId: user.id },
        successUrl: `${appUrl(request)}/pricing?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${appUrl(request)}/pricing`,
    })
    return { url: session.url }
})
