import { requireAdmin } from '@/lib/server/auth'
import { HttpError, readJson, route, text } from '@/lib/server/http'
import { Coupon } from '@/lib/server/models.mjs'

export const GET = route(async () => {
    await requireAdmin()
    return { coupons: await Coupon.find().sort('-createdAt') }
})

export const POST = route(async (request) => {
    await requireAdmin()
    const body = await readJson(request)
    const code = text(body.code, 'Code', { min: 3, max: 20 }).toUpperCase()
    const discount = Number(body.discount)
    if (!(discount >= 1 && discount <= 100)) throw new HttpError(400, 'The discount must be between 1 and 100')
    // Valid until the end of the chosen day
    const expiresAt = new Date(`${text(body.expiresAt, 'Expiry date')}T23:59:59`)
    if (!(expiresAt > new Date())) throw new HttpError(400, 'The expiry date must be in the future')
    if (await Coupon.exists({ code })) throw new HttpError(409, 'This code already exists')
    const coupon = await Coupon.create({
        code, discount, expiresAt, description: text(body.description, 'Description'),
        forNewUser: Boolean(body.forNewUser), forMember: Boolean(body.forMember), isPublic: Boolean(body.isPublic),
    })
    return { coupon }
})
