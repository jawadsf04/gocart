import { email, readJson, route, text } from '@/lib/server/http'
import { Message } from '@/lib/server/models.mjs'

export const POST = route(async (request) => {
    const body = await readJson(request)
    await Message.create({
        name: text(body.name, 'Name', { max: 60 }),
        email: email(body.email),
        message: text(body.message, 'Message', { min: 10, max: 2000 }),
    })
    return { message: 'Thanks! We received your message.' }
})
