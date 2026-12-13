import { requireSeller } from '@/lib/server/auth'
import { route } from '@/lib/server/http'
import { Order } from '@/lib/server/models.mjs'
import { visibleOrders } from '@/lib/server/orders'

export const GET = route(async () => {
    const store = await requireSeller()
    return { orders: await Order.find({ store: store._id, ...visibleOrders }).sort('-createdAt').populate('user', 'name email') }
})
