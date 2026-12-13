import mongoose from 'mongoose'

// Reuse one connection across hot reloads and requests
const cache = (globalThis.__mongoose ??= { promise: null })

export default async function connectDB() {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing. Copy .env.example to .env')
    cache.promise ??= mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    try {
        await cache.promise
    } catch (error) {
        cache.promise = null
        throw error
    }
}
