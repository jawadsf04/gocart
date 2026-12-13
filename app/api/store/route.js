import { requireUser } from '@/lib/server/auth'
import { email, HttpError, route, text } from '@/lib/server/http'
import { Store } from '@/lib/server/models.mjs'
import { deleteImages, saveImage } from '@/lib/server/uploads'

export const GET = route(async () => {
    const user = await requireUser()
    return { store: await Store.findOne({ user: user._id }) }
})

// Apply to become a seller. A rejected application can be sent again.
export const POST = route(async (request) => {
    const user = await requireUser()
    const existing = await Store.findOne({ user: user._id })
    if (existing && existing.status !== 'rejected') throw new HttpError(409, 'You already applied for a store')

    const form = await request.formData()
    const username = text(form.get('username'), 'Username', { min: 3, max: 30 }).toLowerCase()
    if (!/^[a-z0-9-]+$/.test(username)) throw new HttpError(400, 'Username can only use letters, numbers and dashes')
    if (await Store.exists({ username, user: { $ne: user._id } })) throw new HttpError(409, 'This username is already taken')
    const data = {
        username,
        name: text(form.get('name'), 'Name', { max: 60 }),
        description: text(form.get('description'), 'Description', { min: 10, max: 1000 }),
        email: email(form.get('email')),
        contact: text(form.get('contact'), 'Contact number', { min: 5, max: 30 }),
        address: text(form.get('address'), 'Address', { max: 300 }),
        status: 'pending',
        isActive: false,
    }
    data.logo = await saveImage(form.get('image'))
    if (!existing) return { store: await Store.create({ ...data, user: user._id }) }
    await deleteImages([existing.logo])
    return { store: await existing.set(data).save() }
})
