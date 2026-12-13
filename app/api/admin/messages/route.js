import { requireAdmin } from '@/lib/server/auth'
import { route } from '@/lib/server/http'
import { Message, Subscriber } from '@/lib/server/models.mjs'

export const GET = route(async () => {
    await requireAdmin()
    return { messages: await Message.find().sort('-createdAt'), subscribers: await Subscriber.countDocuments() }
})
