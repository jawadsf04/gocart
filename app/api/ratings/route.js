import { requireUser } from '@/lib/server/auth'
import { HttpError, objectId, readJson, route, text } from '@/lib/server/http'
import { Order, Rating } from '@/lib/server/models.mjs'

// Only people who received the product can review it, once per order
export const POST = route(async (request) => {
    const user = await requireUser()
    const body = await readJson(request)
    const productId = objectId(body.productId, 'Product')
    const orderId = objectId(body.orderId, 'Order')
    if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) throw new HttpError(400, 'Please select a rating')
    const review = text(body.review, 'Review', { min: 5, max: 1000 })
    if (!await Order.exists({ _id: orderId, user: user._id, status: 'DELIVERED', 'orderItems.productId': productId })) {
        throw new HttpError(403, 'You can review a product after it is delivered')
    }
    if (await Rating.exists({ user: user._id, productId, orderId })) throw new HttpError(409, 'You already reviewed this product')
    return { rating: await Rating.create({ user: user._id, productId, orderId, rating: body.rating, review }) }
})
