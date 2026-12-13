import mongoose from 'mongoose'

const { Schema } = mongoose
const ref = (model) => ({ type: Schema.Types.ObjectId, ref: model, required: true, index: true })

// Send `id` to the browser instead of Mongo's `_id`
const options = {
    timestamps: true,
    toJSON: {
        virtuals: true,
        versionKey: false,
        transform: (_, out) => { delete out._id; delete out.passwordHash; return out },
    },
}
const define = (name, fields, setup) => {
    if (mongoose.models[name]) return mongoose.models[name]
    const schema = new Schema(fields, options)
    setup?.(schema)
    return mongoose.model(name, schema)
}

export const ORDER_STATUSES = ['ORDER_PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

export const User = define('User', {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    image: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    cart: { type: Map, of: Number, default: {} },
    memberUntil: { type: Date, default: null },
    plusSessionId: { type: String, default: '' },
}, (schema) => {
    schema.virtual('isMember').get(function () { return Boolean(this.memberUntil && this.memberUntil > new Date()) })
})

export const Store = define('Store', {
    user: { ...ref('User'), unique: true },
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    address: { type: String, required: true },
    email: { type: String, required: true },
    contact: { type: String, required: true },
    logo: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    isActive: { type: Boolean, default: false },
})

export const Product = define('Product', {
    store: ref('Store'),
    name: { type: String, required: true },
    description: { type: String, required: true },
    mrp: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    images: { type: [String], required: true },
    category: { type: String, required: true },
    inStock: { type: Boolean, default: true },
    sold: { type: Number, default: 0 },
})

const addressFields = {
    name: { type: String, required: true },
    email: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true },
    country: { type: String, required: true },
    phone: { type: String, required: true },
}
export const Address = define('Address', { user: ref('User'), ...addressFields })

export const Order = define('Order', {
    user: ref('User'),
    store: ref('Store'),
    // Orders placed together share a checkoutId (one order per store)
    checkoutId: { type: String, required: true, index: true },
    // Names, prices and the address are copied, so later edits never change old orders
    orderItems: [{
        _id: false,
        productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        image: String,
        quantity: { type: Number, min: 1 },
        price: Number,
    }],
    address: { type: new Schema(addressFields, { _id: false }), required: true },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    total: { type: Number, required: true },
    coupon: { type: new Schema({ code: String, discount: Number }, { _id: false }), default: null },
    status: { type: String, enum: ORDER_STATUSES, default: 'ORDER_PLACED' },
    paymentMethod: { type: String, enum: ['COD', 'STRIPE'], required: true },
    isPaid: { type: Boolean, default: false },
})

export const Rating = define('Rating', {
    user: ref('User'),
    productId: ref('Product'),
    orderId: ref('Order'),
    rating: { type: Number, required: true, min: 1, max: 5 },
    review: { type: String, required: true },
}, (schema) => schema.index({ user: 1, productId: 1, orderId: 1 }, { unique: true }))

export const Coupon = define('Coupon', {
    code: { type: String, required: true, unique: true, uppercase: true },
    description: { type: String, required: true },
    discount: { type: Number, required: true, min: 1, max: 100 },
    forNewUser: { type: Boolean, default: false },
    forMember: { type: Boolean, default: false },
    isPublic: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true },
})

export const Upload = define('Upload', {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
})

export const Subscriber = define('Subscriber', { email: { type: String, required: true, unique: true, lowercase: true } })

export const Message = define('Message', {
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
})
