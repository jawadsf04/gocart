import { requireAdmin } from '@/lib/server/auth'
import { route } from '@/lib/server/http'
import { Store } from '@/lib/server/models.mjs'

export const GET = route(async () => {
    await requireAdmin()
    return { stores: await Store.find().sort('-createdAt').populate('user', 'name email image') }
})
