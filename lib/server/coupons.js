import { HttpError } from './http'
import { Coupon, Order } from './models.mjs'
import { visibleOrders } from './orders'

// Returns the coupon when this user may use it, otherwise explains why not
export async function checkCoupon(code, user) {
    const coupon = await Coupon.findOne({ code: String(code ?? '').trim().toUpperCase() })
    if (!coupon) throw new HttpError(404, 'This coupon does not exist')
    if (coupon.expiresAt < new Date()) throw new HttpError(400, 'This coupon has expired')
    if (coupon.forMember && !user.isMember) throw new HttpError(403, 'This coupon is for Plus members only')
    if (coupon.forNewUser && await Order.exists({ user: user._id, status: { $ne: 'CANCELLED' }, ...visibleOrders })) {
        throw new HttpError(403, 'This coupon is for your first order only')
    }
    return coupon
}
