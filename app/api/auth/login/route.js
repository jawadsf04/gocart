import bcrypt from 'bcryptjs'
import { publicUser, startSession } from '@/lib/server/auth'
import { email, HttpError, readJson, route, text } from '@/lib/server/http'
import { User } from '@/lib/server/models.mjs'

export const POST = route(async (request) => {
    const body = await readJson(request)
    const password = text(body.password, 'Password', { max: 72 })
    const user = await User.findOne({ email: email(body.email) }).select('+passwordHash')
    if (!user || !await bcrypt.compare(password, user.passwordHash)) throw new HttpError(401, 'Wrong email or password')
    await startSession(user)
    return { user: await publicUser(user) }
})
