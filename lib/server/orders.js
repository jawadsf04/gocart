import { Product } from './models.mjs'

// Card orders count only once they are paid; abandoned checkouts stay hidden
export const visibleOrders = { $or: [{ paymentMethod: 'COD' }, { isPaid: true }] }

export async function countSold(order, direction = 1) {
    await Product.bulkWrite(order.orderItems.map((item) => ({
        updateOne: { filter: { _id: item.productId }, update: { $inc: { sold: direction * item.quantity } } },
    })))
}
