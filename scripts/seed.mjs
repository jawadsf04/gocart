// Fills an empty database with demo data. Use `npm run seed -- --reset` to erase everything and start over.
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { randomUUID } from 'node:crypto'
import { Address, Coupon, Order, Product, Rating, Store, User } from '../lib/server/models.mjs'

if (process.env.NODE_ENV === 'production') {
    console.error('The demo accounts have a public password, so this script does not run in production.')
    process.exit(1)
}
await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
if (process.argv.includes('--reset')) await mongoose.connection.dropDatabase()
else if (await User.exists({})) {
    console.log('The database already has data, so nothing was changed. Use "npm run seed -- --reset" to erase it and start over.')
    await mongoose.disconnect()
    process.exit(0)
}
await Promise.all([User, Store, Product, Order, Rating, Coupon, Address].map((m) => m.init()))

const DAY = 24 * 60 * 60 * 1000
const daysAgo = (n) => new Date(Date.now() - n * DAY)
const passwordHash = await bcrypt.hash('Demo1234', 10)
const person = (name, email, extra) => ({ name, email, passwordHash, ...extra })

const [, seller, seller2, kristin, jenny, bessie] = await User.create([
    person('Demo Admin', 'admin@gocart.test', { role: 'admin' }),
    person('Demo Seller', 'seller@gocart.test'),
    person('Second Seller', 'seller2@gocart.test'),
    person('Kristin Watson', 'customer@gocart.test', { image: '/images/profile_pic1.jpg' }),
    person('Jenny Wilson', 'plus@gocart.test', { image: '/images/profile_pic2.jpg', memberUntil: new Date(Date.now() + 365 * DAY) }),
    person('Bessie Cooper', 'bessie@gocart.test', { image: '/images/profile_pic3.jpg' }),
    person('New Customer', 'new@gocart.test'),
], { ordered: true })

const [happy, tech] = await Store.create([
    {
        user: seller._id, name: 'Happy Shop', username: 'happyshop', logo: '/images/happy_store.webp', status: 'approved', isActive: true,
        description: 'Simple, smart and satisfying shopping. We pick useful gadgets and home essentials that are built to last.',
        address: '123 Market Street, New York, NY, USA', email: 'happyshop@example.com', contact: '+1 212 555 0100',
    },
    {
        user: seller2._id, name: 'Tech Corner', username: 'techcorner', logo: '/images/gs_logo.jpg', status: 'approved', isActive: true,
        description: 'Audio, gaming and entertainment gear for people who love technology.',
        address: '123 Maplewood Drive, Springfield, IL, USA', email: 'techcorner@example.com', contact: '+1 217 555 0100',
    },
], { ordered: true })

// [image number, store, name, category, full price, offer price, description]
const catalog = [
    [1, happy, 'Modern Table Lamp', 'Decoration', 40, 29, 'A slim table lamp with a warm, soft light. It suits a desk, a bedside table or a reading corner, and its simple shape fits any room.'],
    [2, tech, 'Smart Speaker Gray', 'Speakers', 79, 59, 'A compact speaker with clear, full sound. Play music, set timers and control your smart home with your voice.'],
    [3, happy, 'Smart Watch White', 'Watches', 149, 119, 'Track your steps, sleep and heart rate, and see your messages at a glance. A light design that is comfortable all day.'],
    [4, tech, 'Wireless Headphones', 'Headphones', 129, 89, 'Over-ear wireless headphones with soft cushions and rich sound, made for long listening sessions.'],
    [5, happy, 'Portable Bluetooth Speaker', 'Speakers', 69, 49, 'Big sound in a small body. The handy strap and tough build make it easy to take to the beach, the park or a party.'],
    [6, happy, 'Security Camera', 'Cameras', 89, 64, 'Keep an eye on your home from your phone. A clear picture by day and by night, and alerts when something moves.'],
    [7, tech, 'Smart Pen for Tablet', 'Accessories', 69, 45, 'Write, sketch and take notes with precision. The balanced shape feels like a real pen.'],
    [8, tech, 'Home Theater System', 'Home Theater', 399, 319, 'Bring the cinema home with powerful surround sound and deep bass for films, sports and games.'],
    [9, tech, 'Wireless Earbuds', 'Earbuds', 119, 84, 'Pocket-sized earbuds with balanced sound and a charging case that keeps them ready all day.'],
    [10, happy, 'Fitness Smart Watch', 'Watches', 249, 199, 'A sharp screen, workout modes and health insights in a premium design.'],
    [11, tech, 'Wireless Mouse', 'Accessories', 49, 35, 'An accurate wireless mouse with a comfortable shape, quiet buttons and a smooth scroll wheel for long work days.'],
    [12, happy, 'Smart Home Cleaner', 'Smart Home', 299, 229, 'Let it clean while you do something better. It handles dust and crumbs on hard floors and carpets.'],
    [13, happy, 'GPS Sports Watch', 'Watches', 279, 239, 'Made for training: GPS tracking, heart rate and energy monitoring, with a tough strap and long battery life.'],
    [14, tech, 'Game Console with Controller', 'Gaming', 549, 499, 'Fast loading, detailed graphics and a responsive wireless controller. Everything you need to start playing.'],
    [15, tech, 'Noise Cancelling Headphones', 'Headphones', 279, 219, 'Block out the world and enjoy your music. Soft ear cushions and long battery life make them ideal for travel.'],
    [16, tech, 'Portable Projector', 'Home Theater', 649, 549, 'Turn any wall into a big screen. It is small enough to carry and rotates to point exactly where you want.'],
]
const products = await Product.insertMany(catalog.map(([n, store, name, category, mrp, price, description], i) => ({
    store: store._id, name, category, mrp, price, description, images: [`/products/product_img${n}.png`], createdAt: daysAgo(30 - i),
})))

const address = {
    name: 'Kristin Watson', email: 'customer@gocart.test', street: '123 Main St', city: 'New York', state: 'NY', zip: '10001', country: 'USA', phone: '+1 212 555 0111',
}
await Address.create({ ...address, user: kristin._id })

// [days ago, customer, product numbers, status]
const history = [
    [12, kristin, [1], 'DELIVERED'], [11, jenny, [4], 'DELIVERED'], [11, bessie, [9], 'DELIVERED'], [10, kristin, [3], 'DELIVERED'],
    [9, jenny, [12], 'DELIVERED'], [9, bessie, [15], 'DELIVERED'], [8, jenny, [10], 'DELIVERED'], [7, kristin, [15], 'DELIVERED'],
    [6, bessie, [1, 5], 'DELIVERED'], [5, jenny, [11, 14], 'DELIVERED'], [4, kristin, [9], 'DELIVERED'],
    [3, jenny, [2], 'SHIPPED'], [2, bessie, [8], 'PROCESSING'], [1, kristin, [6], 'SHIPPED'], [0, bessie, [13], 'ORDER_PLACED'],
]
const reviews = [
    [5, 'Better than I expected. The quality feels premium and it works exactly as described.'],
    [4, 'Very happy with this purchase. Delivery took a little longer than I hoped, but it was worth it.'],
    [5, 'I love it! Simple to use and it looks great.'],
    [4, 'Good value for the price. I would buy from this store again.'],
]
let reviewIndex = 0
for (const [ago, user, numbers, status] of history) {
    const items = numbers.map((n) => products[n - 1])
    const subtotal = items.reduce((sum, p) => sum + p.price, 0)
    const shipping = subtotal >= 50 || user === jenny ? 0 : 5
    const createdAt = new Date(daysAgo(ago).getTime() - 60 * 60 * 1000)
    const order = await Order.create({
        user: user._id, store: items[0].store, checkoutId: randomUUID(), createdAt, status, paymentMethod: 'COD', isPaid: status === 'DELIVERED',
        orderItems: items.map((p) => ({ productId: p._id, name: p.name, image: p.images[0], quantity: 1, price: p.price })),
        address: { ...address, name: user.name, email: user.email }, subtotal, shipping, total: subtotal + shipping,
    })
    for (const p of items) {
        await Product.updateOne({ _id: p._id }, { $inc: { sold: 1 } })
        // Kristin's newest delivered order is left without a review, to try the review form
        if (status !== 'DELIVERED' || (user === kristin && ago === 4)) continue
        const [rating, review] = reviews[reviewIndex++ % reviews.length]
        await Rating.create({ user: user._id, productId: p._id, orderId: order._id, rating, review, createdAt: new Date(createdAt.getTime() + 2 * DAY) })
    }
}

const expiresAt = new Date(Date.now() + 365 * DAY)
await Coupon.create([
    { code: 'NEW20', description: '20% off your first order', discount: 20, forNewUser: true, isPublic: true, expiresAt },
    { code: 'OFF10', description: '10% off for everyone', discount: 10, isPublic: true, expiresAt },
    { code: 'PLUS15', description: '15% off for Plus members', discount: 15, forMember: true, isPublic: true, expiresAt },
])

console.log(`Demo data created: ${products.length} products, 2 stores, ${history.length} orders, 3 coupons.
All demo accounts use the password Demo1234:
  admin@gocart.test      admin
  seller@gocart.test     owner of Happy Shop
  seller2@gocart.test    owner of Tech Corner
  customer@gocart.test   customer with past orders
  plus@gocart.test       Plus member
  new@gocart.test        customer with no orders yet`)
await mongoose.disconnect()
