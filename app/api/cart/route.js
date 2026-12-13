import { requireUser } from '@/lib/server/auth'
import { HttpError, readJson, route } from '@/lib/server/http'

export const GET = route(async () => {
    const user = await requireUser()
    return { cart: Object.fromEntries(user.cart) }
})

export const PUT = route(async (request) => {
    const user = await requireUser()
    const { cart } = await readJson(request)
    const entries = Object.entries(cart ?? {})
    if (entries.length > 100 || entries.some(([id, qty]) => !/^[a-f\d]{24}$/.test(id) || !Number.isInteger(qty) || qty < 1 || qty > 99)) {
        throw new HttpError(400, 'Invalid cart')
    }
    user.cart = new Map(entries)
    await user.save()
    return { cart: Object.fromEntries(user.cart) }
})
