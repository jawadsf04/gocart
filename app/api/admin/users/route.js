import { requireAdmin } from '@/lib/server/auth'
import { route } from '@/lib/server/http'
import { User } from '@/lib/server/models.mjs'

export const GET = route(async () => {
    await requireAdmin()
    return { users: await User.find({}, 'name email image role memberUntil createdAt').sort('-createdAt') }
})
