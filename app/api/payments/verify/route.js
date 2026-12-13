import { publicUser, requireUser } from '@/lib/server/auth'
import { HttpError, readJson, route, text } from '@/lib/server/http'
import { User } from '@/lib/server/models.mjs'
import { getStripe, settlePayment } from '@/lib/server/stripe'

// The page Stripe returns to asks us to confirm the payment with Stripe itself
export const POST = route(async (request) => {
    const user = await requireUser()
    const id = text((await readJson(request)).sessionId, 'Payment')
    const session = await getStripe().checkout.sessions.retrieve(id).catch(() => null)
    if (!session || session.metadata?.userId !== user.id) throw new HttpError(404, 'Payment not found')
    await settlePayment(session)
    return { user: await publicUser(await User.findById(user._id)) }
})
