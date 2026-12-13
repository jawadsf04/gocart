import { requireAdmin } from '@/lib/server/auth'
import { HttpError, route } from '@/lib/server/http'
import { Coupon } from '@/lib/server/models.mjs'

export const DELETE = route(async (_, { code }) => {
    await requireAdmin()
    const { deletedCount } = await Coupon.deleteOne({ code: code.toUpperCase() })
    if (!deletedCount) throw new HttpError(404, 'Coupon not found')
    return { message: 'Coupon deleted' }
})
