import { round2 } from '@/lib/pricing'
import { requireSeller } from '@/lib/server/auth'
import { route } from '@/lib/server/http'
import { Order, Product, Rating } from '@/lib/server/models.mjs'
import { visibleOrders } from '@/lib/server/orders'

export const GET = route(async () => {
    const store = await requireSeller()
    const products = await Product.find({ store: store._id }, 'name category')
    const orders = await Order.find({ store: store._id, status: { $ne: 'CANCELLED' }, ...visibleOrders }, 'total createdAt')
    const ratings = await Rating.find({ productId: { $in: products.map((p) => p._id) } }).sort('-createdAt').limit(20)
        .populate('user', 'name image').populate('productId', 'name category')
    return {
        totalProducts: products.length,
        totalOrders: orders.length,
        totalEarnings: round2(orders.reduce((sum, o) => sum + o.total, 0)),
        totalRatings: await Rating.countDocuments({ productId: { $in: products.map((p) => p._id) } }),
        allOrders: orders,
        ratings: ratings.map((r) => ({
            id: r.id, rating: r.rating, review: r.review, createdAt: r.createdAt, product: r.productId,
            user: { name: r.user?.name ?? 'Deleted user', image: r.user?.image ?? '' },
        })),
    }
})
