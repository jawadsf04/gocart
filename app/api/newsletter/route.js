import { email, readJson, route } from '@/lib/server/http'
import { Subscriber } from '@/lib/server/models.mjs'

export const POST = route(async (request) => {
    const address = email((await readJson(request)).email)
    await Subscriber.updateOne({ email: address }, { email: address }, { upsert: true })
    return { message: 'You are subscribed!' }
})
