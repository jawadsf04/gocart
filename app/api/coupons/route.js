import { requireUser } from '@/lib/server/auth'
import { checkCoupon } from '@/lib/server/coupons'
import { readJson, route } from '@/lib/server/http'
import { Coupon } from '@/lib/server/models.mjs'

// Coupons the admin chose to show in the cart
export const GET = route(async () => ({
    coupons: await Coupon.find({ isPublic: true, expiresAt: { $gt: new Date() } }).sort('-discount'),
}))

export const POST = route(async (request) => {
    const user = await requireUser()
    const { code } = await readJson(request)
    const coupon = await checkCoupon(code, user)
    return { coupon: { code: coupon.code, description: coupon.description, discount: coupon.discount } }
})
