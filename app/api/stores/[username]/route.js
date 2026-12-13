import { listProducts } from '@/lib/server/catalog'
import { HttpError, route } from '@/lib/server/http'
import { Store } from '@/lib/server/models.mjs'

export const GET = route(async (_, { username }) => {
    const store = await Store.findOne({ username: username.toLowerCase(), status: 'approved', isActive: true })
    if (!store) throw new HttpError(404, 'Store not found')
    const { id, name, description, address, email, logo } = store
    return { store: { id, name, username: store.username, description, address, email, logo }, products: await listProducts({ _id: store._id }) }
})
