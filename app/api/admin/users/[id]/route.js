import { requireAdmin } from '@/lib/server/auth'
import { HttpError, objectId, readJson, route } from '@/lib/server/http'
import { User } from '@/lib/server/models.mjs'

// Give or remove a one-year Plus membership
export const PATCH = route(async (request, { id }) => {
    await requireAdmin()
    const { isMember } = await readJson(request)
    const memberUntil = isMember ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) : null
    const user = await User.findByIdAndUpdate(objectId(id, 'User'), { memberUntil }, { returnDocument: 'after' })
    if (!user) throw new HttpError(404, 'User not found')
    return { isMember: user.isMember, memberUntil }
})
