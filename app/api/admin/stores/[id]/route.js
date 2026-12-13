import { requireAdmin } from '@/lib/server/auth'
import { HttpError, objectId, readJson, route } from '@/lib/server/http'
import { Store } from '@/lib/server/models.mjs'

// Approve or reject an application, or switch a live store on and off
export const PATCH = route(async (request, { id }) => {
    await requireAdmin()
    const body = await readJson(request)
    const store = await Store.findById(objectId(id, 'Store'))
    if (!store) throw new HttpError(404, 'Store not found')
    if (body.status !== undefined) {
        if (!['approved', 'rejected'].includes(body.status)) throw new HttpError(400, 'Unknown status')
        store.status = body.status
        store.isActive = body.status === 'approved'
    } else {
        if (store.status !== 'approved') throw new HttpError(400, 'Approve the store first')
        store.isActive = Boolean(body.isActive)
    }
    await store.save()
    return { store }
})
