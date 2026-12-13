// Usage: npm run make-admin -- someone@example.com
import mongoose from 'mongoose'
import { User } from '../lib/server/models.mjs'

const email = process.argv[2]?.toLowerCase()
if (!email) {
    console.error('Usage: npm run make-admin -- someone@example.com')
    process.exit(1)
}
await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
const user = await User.findOneAndUpdate({ email }, { role: 'admin' })
console.log(user ? `${email} is now an admin.` : `No account uses ${email}. Register it first.`)
await mongoose.disconnect()
