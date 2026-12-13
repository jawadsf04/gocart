import { requireSeller } from '@/lib/server/auth'
import { HttpError, objectId, readJson, route } from '@/lib/server/http'
import { Product, Rating } from '@/lib/server/models.mjs'
import { readProduct } from '@/lib/server/product-form'
import { saveImage } from '@/lib/server/uploads'

async function ownProduct(id) {
    const store = await requireSeller()
    const product = await Product.findOne({ _id: objectId(id, 'Product'), store: store._id })
    if (!product) throw new HttpError(404, 'Product not found')
    return product
}

export const GET = route(async (_, { id }) => ({ product: await ownProduct(id) }))

// Edit the product. New images replace the current ones. The old files are kept, because past orders show them.
export const PUT = route(async (request, { id }) => {
    const product = await ownProduct(id)
    const { data, files } = readProduct(await request.formData())
    product.set(data)
    if (files.length) {
        const images = []
        for (const file of files) images.push(await saveImage(file))
        product.images = images
    }
    await product.save()
    return { product }
})

export const PATCH = route(async (request, { id }) => {
    const product = await ownProduct(id)
    const { inStock } = await readJson(request)
    product.inStock = Boolean(inStock)
    await product.save()
    return { product }
})

export const DELETE = route(async (_, { id }) => {
    const product = await ownProduct(id)
    await Rating.deleteMany({ productId: product._id })
    await product.deleteOne()
    return { message: 'Product deleted' }
})
