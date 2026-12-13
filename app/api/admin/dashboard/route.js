import { round2 } from '@/lib/pricing'
import { requireAdmin } from '@/lib/server/auth'
import { route } from '@/lib/server/http'
import { Order, Product, Store, User } from '@/lib/server/models.mjs'
import { visibleOrders } from '@/lib/server/orders'

export const GET = route(async () => {
    await requireAdmin()
    const orders = await Order.find({ status: { $ne: 'CANCELLED' }, ...visibleOrders }, 'total createdAt')
    return {
        products: await Product.countDocuments(),
        stores: await Store.countDocuments({ status: 'approved' }),
        users: await User.countDocuments(),
        orders: orders.length,
        revenue: round2(orders.reduce((sum, o) => sum + o.total, 0)),
        allOrders: orders,
    }
})
