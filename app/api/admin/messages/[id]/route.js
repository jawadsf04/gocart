import { requireAdmin } from '@/lib/server/auth'
import { objectId, readJson, route } from '@/lib/server/http'
import { Message } from '@/lib/server/models.mjs'

export const PATCH = route(async (request, { id }) => {
    await requireAdmin()
    const { isRead } = await readJson(request)
    await Message.updateOne({ _id: objectId(id, 'Message') }, { isRead: Boolean(isRead) })
    return { message: 'Updated' }
})

export const DELETE = route(async (_, { id }) => {
    await requireAdmin()
    await Message.deleteOne({ _id: objectId(id, 'Message') })
    return { message: 'Message deleted' }
})
