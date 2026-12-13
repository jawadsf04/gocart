import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { HttpError } from './http'
import { Store, User } from './models.mjs'

const COOKIE = 'gocart_token'
const WEEK = 60 * 60 * 24 * 7

const secret = () => {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing. Copy .env.example to .env')
    return process.env.JWT_SECRET
}

export async function startSession(user) {
    const token = jwt.sign({ id: user.id }, secret(), { expiresIn: WEEK })
    const jar = await cookies()
    jar.set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: WEEK })
}

export async function endSession() {
    (await cookies()).delete(COOKIE)
}

export async function currentUser() {
    const token = (await cookies()).get(COOKIE)?.value
    if (!token) return null
    let id
    try {
        id = jwt.verify(token, secret(), { algorithms: ['HS256'] }).id
    } catch {
        return null
    }
    return User.findById(id)
}

export async function requireUser() {
    const user = await currentUser()
    if (!user) throw new HttpError(401, 'Please log in first')
    return user
}

export async function requireAdmin() {
    const user = await requireUser()
    if (user.role !== 'admin') throw new HttpError(403, 'Only admins can do this')
    return user
}

// Returns the seller's own store, only when it is approved and active
export async function requireSeller() {
    const user = await requireUser()
    const store = await Store.findOne({ user: user._id })
    if (!store || store.status !== 'approved' || !store.isActive) throw new HttpError(403, 'You need an active store to do this')
    return store
}

// What the browser may know about the logged-in user
export async function publicUser(user) {
    if (!user) return null
    const store = await Store.findOne({ user: user._id })
    return {
        id: user.id, name: user.name, email: user.email, image: user.image, role: user.role,
        isMember: user.isMember, memberUntil: user.memberUntil,
        store: store && { username: store.username, status: store.status, isActive: store.isActive },
    }
}
