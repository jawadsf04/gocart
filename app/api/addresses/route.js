import { requireUser } from '@/lib/server/auth'
import { email, readJson, route, text } from '@/lib/server/http'
import { Address } from '@/lib/server/models.mjs'

export const GET = route(async () => {
    const user = await requireUser()
    return { addresses: await Address.find({ user: user._id }).sort('-createdAt') }
})

export const POST = route(async (request) => {
    const user = await requireUser()
    const body = await readJson(request)
    const address = await Address.create({
        user: user._id,
        name: text(body.name, 'Name'),
        email: email(body.email),
        street: text(body.street, 'Street'),
        city: text(body.city, 'City'),
        state: text(body.state, 'State'),
        zip: text(body.zip, 'Zip code', { max: 20 }),
        country: text(body.country, 'Country'),
        phone: text(body.phone, 'Phone', { min: 5, max: 30 }),
    })
    return { address }
})
