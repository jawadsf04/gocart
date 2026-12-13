import { requireSeller } from '@/lib/server/auth'
import { HttpError, objectId, readJson, route } from '@/lib/server/http'
import { Order } from '@/lib/server/models.mjs'
import { countSold, visibleOrders } from '@/lib/server/orders'

export const PATCH = route(async (request, { id }) => {
    const store = await requireSeller()
    const { status } = await readJson(request)
    if (!['ORDER_PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].includes(status)) throw new HttpError(400, 'Unknown status')
    const order = await Order.findOne({ _id: objectId(id, 'Order'), store: store._id, ...visibleOrders })
    if (!order) throw new HttpError(404, 'Order not found')
    if (['DELIVERED', 'CANCELLED'].includes(order.status)) throw new HttpError(400, 'This order is already closed')
    if (status === 'CANCELLED' && order.paymentMethod === 'STRIPE') throw new HttpError(400, 'Refund this paid order in Stripe first')
    order.status = status
    // Cash is collected at the door
    if (status === 'DELIVERED') order.isPaid = true
    await order.save()
    if (status === 'CANCELLED') await countSold(order, -1)
    return { status: order.status, isPaid: order.isPaid }
})
