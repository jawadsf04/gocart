import { requireUser } from '@/lib/server/auth'
import { HttpError, objectId, route } from '@/lib/server/http'
import { Order } from '@/lib/server/models.mjs'
import { countSold } from '@/lib/server/orders'

// Cancel an order before the store starts preparing it
export const DELETE = route(async (_, { id }) => {
    const user = await requireUser()
    const order = await Order.findOneAndUpdate(
        { _id: objectId(id, 'Order'), user: user._id, status: 'ORDER_PLACED', paymentMethod: 'COD' },
        { status: 'CANCELLED' },
        { returnDocument: 'after' },
    )
    if (!order) throw new HttpError(400, 'This order can no longer be cancelled. Please contact the store.')
    await countSold(order, -1)
    return { message: 'Order cancelled' }
})
