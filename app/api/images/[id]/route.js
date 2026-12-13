import { HttpError, objectId, route } from '@/lib/server/http'
import { Upload } from '@/lib/server/models.mjs'

export const GET = route(async (_, { id }) => {
    const image = await Upload.findById(objectId(id, 'Image'))
    if (!image) throw new HttpError(404, 'Image not found')
    return new Response(image.data, {
        headers: {
            'Content-Type': image.contentType,
            'X-Content-Type-Options': 'nosniff',
            'Cache-Control': 'public, max-age=31536000, immutable',
        },
    })
})
