import bcrypt from 'bcryptjs'
import { publicUser, startSession } from '@/lib/server/auth'
import { email, HttpError, readJson, route, text } from '@/lib/server/http'
import { User } from '@/lib/server/models.mjs'

export const POST = route(async (request) => {
    const body = await readJson(request)
    const data = { name: text(body.name, 'Name', { min: 2, max: 60 }), email: email(body.email) }
    const password = text(body.password, 'Password', { min: 8, max: 72 })
    if (await User.exists({ email: data.email })) throw new HttpError(409, 'An account with this email already exists')
    // The role is never taken from the request: new accounts are always customers
    const user = await User.create({ ...data, passwordHash: await bcrypt.hash(password, 10) })
    await startSession(user)
    return { user: await publicUser(user) }
})
