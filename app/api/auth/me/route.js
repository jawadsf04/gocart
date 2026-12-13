import bcrypt from 'bcryptjs'
import { currentUser, publicUser, requireUser } from '@/lib/server/auth'
import { HttpError, readJson, route, text } from '@/lib/server/http'
import { User } from '@/lib/server/models.mjs'

export const GET = route(async () => ({ user: await publicUser(await currentUser()) }))

// Change the name, or the password when currentPassword and newPassword are sent
export const PATCH = route(async (request) => {
    const me = await requireUser()
    const body = await readJson(request)
    const user = await User.findById(me._id).select('+passwordHash')
    if (body.name !== undefined) user.name = text(body.name, 'Name', { min: 2, max: 60 })
    if (body.newPassword !== undefined) {
        const next = text(body.newPassword, 'New password', { min: 8, max: 72 })
        if (!await bcrypt.compare(String(body.currentPassword ?? ''), user.passwordHash)) throw new HttpError(400, 'Your current password is wrong')
        user.passwordHash = await bcrypt.hash(next, 10)
    }
    await user.save()
    return { user: await publicUser(user) }
})
