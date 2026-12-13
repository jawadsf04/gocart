import { requireSeller } from '@/lib/server/auth'
import { HttpError, route } from '@/lib/server/http'
import { Product } from '@/lib/server/models.mjs'
import { readProduct } from '@/lib/server/product-form'
import { saveImage } from '@/lib/server/uploads'

export const GET = route(async () => {
    const store = await requireSeller()
    return { products: await Product.find({ store: store._id }).sort('-createdAt') }
})

export const POST = route(async (request) => {
    const store = await requireSeller()
    const { data, files } = readProduct(await request.formData())
    if (!files.length) throw new HttpError(400, 'Please add at least one image')
    const images = []
    for (const file of files) images.push(await saveImage(file))
    return { product: await Product.create({ ...data, images, store: store._id }) }
})
