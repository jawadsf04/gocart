import mongoose from 'mongoose'
import connectDB from './db'

export class HttpError extends Error {
    constructor(status, message) {
        super(message)
        this.status = status
    }
}

// Wraps an API handler: connects to the database, returns JSON and turns errors into clear messages
export const route = (handler) => async (request, context) => {
    try {
        await connectDB()
        const result = await handler(request, (await context?.params) ?? {})
        return result instanceof Response ? result : Response.json(result)
    } catch (error) {
        if (error instanceof HttpError) return Response.json({ message: error.message }, { status: error.status })
        if (error?.code === 11000) return Response.json({ message: 'This already exists' }, { status: 409 })
        if (error instanceof mongoose.Error.CastError || error instanceof mongoose.Error.ValidationError) {
            return Response.json({ message: 'Some of the information sent is not valid' }, { status: 400 })
        }
        console.error(error)
        return Response.json({ message: 'Something went wrong on our side. Please try again.' }, { status: 500 })
    }
}

export async function readJson(request) {
    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Invalid request')
    return body
}

// Only plain strings and numbers are accepted, never objects, so nobody can inject database queries
export function text(value, label, { min = 1, max = 200 } = {}) {
    const s = typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''
    if (s.length < min) throw new HttpError(400, min > 1 ? `${label} must be at least ${min} characters` : `${label} is required`)
    if (s.length > max) throw new HttpError(400, `${label} must be at most ${max} characters`)
    return s
}

export function email(value) {
    const s = text(value, 'Email').toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw new HttpError(400, 'Please enter a valid email')
    return s
}

export function objectId(value, label = 'Item') {
    if (typeof value !== 'string' || !/^[a-f\d]{24}$/i.test(value)) throw new HttpError(404, `${label} not found`)
    return value
}
