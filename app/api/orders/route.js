import { randomUUID } from 'node:crypto'
import { calcTotals, round2 } from '@/lib/pricing'
import { requireUser } from '@/lib/server/auth'
import { checkCoupon } from '@/lib/server/coupons'
import { HttpError, objectId, readJson, route } from '@/lib/server/http'
import { Address, Order, Product, Rating, Store } from '@/lib/server/models.mjs'
import { countSold, visibleOrders } from '@/lib/server/orders'
import { appUrl, createCheckout, getStripe } from '@/lib/server/stripe'

export const GET = route(async () => {
    const user = await requireUser()
    const orders = await Order.find({ user: user._id, ...visibleOrders }).sort('-createdAt').populate('store', 'name username')
    const ratings = await Rating.find({ user: user._id })
    return { orders, ratings }
})

// Prices, discount and shipping are always calculated here, never taken from the browser
export const POST = route(async (request) => {
    const user = await requireUser()
    const body = await readJson(request)

    const paymentMethod = body.paymentMethod === 'STRIPE' ? 'STRIPE' : 'COD'
    if (paymentMethod === 'STRIPE') getStripe()

    const wanted = Object.entries(body.items ?? {})
    if (!wanted.length) throw new HttpError(400, 'Your cart is empty')
    if (wanted.length > 100 || wanted.some(([, qty]) => !Number.isInteger(qty) || qty < 1 || qty > 99)) throw new HttpError(400, 'Invalid quantity')

    if (!body.addressId) throw new HttpError(400, 'Please select an address')
    const address = await Address.findOne({ _id: objectId(body.addressId, 'Address'), user: user._id })
    if (!address) throw new HttpError(404, 'Address not found')

    const products = await Product.find({ _id: wanted.map(([id]) => objectId(id, 'Product')) })
    const stores = await Store.find({ _id: products.map((p) => p.store), status: 'approved', isActive: true })
    const storeById = new Map(stores.map((s) => [s.id, s]))
    const lines = wanted.map(([id, quantity]) => {
        const product = products.find((p) => p.id === id)
        if (!product || !storeById.has(String(product.store))) throw new HttpError(400, 'A product in your cart is no longer available. Please remove it.')
        if (!product.inStock) throw new HttpError(400, `${product.name} is out of stock`)
        if (storeById.get(String(product.store)).user.equals(user._id)) throw new HttpError(400, 'You cannot order from your own store')
        return { product, quantity }
    })

    const coupon = body.couponCode ? await checkCoupon(body.couponCode, user) : null
    const sum = (list) => round2(list.reduce((total, l) => total + l.product.price * l.quantity, 0))
    const totals = calcTotals({ subtotal: sum(lines), discountPercent: coupon?.discount, isMember: user.isMember })

    // One order per store. The last one takes the rounding difference, so the parts add up exactly.
    const checkoutId = randomUUID()
    const storeIds = [...new Set(lines.map((l) => String(l.product.store)))]
    let discountLeft = totals.discount
    const drafts = storeIds.map((storeId, i) => {
        const own = lines.filter((l) => String(l.product.store) === storeId)
        const subtotal = sum(own)
        const discount = i === storeIds.length - 1 ? round2(discountLeft) : round2(subtotal * (coupon?.discount ?? 0) / 100)
        discountLeft -= discount
        const shipping = i === 0 ? totals.shipping : 0
        const { name, email, street, city, state, zip, country, phone } = address
        return {
            user: user._id, store: storeId, checkoutId, paymentMethod,
            orderItems: own.map(({ product, quantity }) => ({ productId: product._id, name: product.name, image: product.images[0], quantity, price: product.price })),
            address: { name, email, street, city, state, zip, country, phone },
            subtotal, discount, shipping, total: round2(subtotal - discount + shipping),
            coupon: coupon && { code: coupon.code, discount: coupon.discount },
            // A 100% coupon leaves nothing to pay
            isPaid: totals.total === 0,
        }
    })
    const orders = await Order.insertMany(drafts)

    if (paymentMethod === 'STRIPE' && totals.total > 0) {
        try {
            const session = await createCheckout({
                amount: totals.total,
                name: `GoCart order (${lines.length} ${lines.length === 1 ? 'product' : 'products'})`,
                email: user.email,
                metadata: { type: 'order', userId: user.id, checkoutId },
                successUrl: `${appUrl(request)}/orders?session_id={CHECKOUT_SESSION_ID}`,
                cancelUrl: `${appUrl(request)}/cart`,
            })
            return { url: session.url }
        } catch (error) {
            await Order.deleteMany({ checkoutId })
            throw error
        }
    }

    for (const order of orders) await countSold(order)
    user.cart = new Map()
    await user.save()
    return { orders }
})
