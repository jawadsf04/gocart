import { Product, Rating, Store } from './models.mjs'

// Products with their store and reviews, newest first. Hidden stores are left out.
export async function listProducts(storeFilter = {}) {
    const stores = await Store.find({ ...storeFilter, status: 'approved', isActive: true })
    const products = await Product.find({ store: { $in: stores.map((s) => s._id) } }).sort('-createdAt')
    const ratings = await Rating.find({ productId: { $in: products.map((p) => p._id) } }).sort('-createdAt').populate('user', 'name image')

    const storeById = new Map(stores.map((s) => [s.id, { id: s.id, name: s.name, username: s.username, logo: s.logo }]))
    const ratingsById = groupByProduct(ratings)
    return products.map((p) => ({
        ...p.toJSON(),
        store: storeById.get(String(p.store)),
        rating: (ratingsById.get(p.id) ?? []).map((r) => ({
            id: r.id, rating: r.rating, review: r.review, createdAt: r.createdAt,
            user: { name: r.user?.name ?? 'Deleted user', image: r.user?.image ?? '' },
        })),
    }))
}

function groupByProduct(ratings) {
    const map = new Map()
    for (const r of ratings) {
        const id = String(r.productId)
        if (!map.has(id)) map.set(id, [])
        map.get(id).push(r)
    }
    return map
}
