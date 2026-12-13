import { createSlice } from '@reduxjs/toolkit'

const MAX_QUANTITY = 99

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        total: 0,
        cartItems: {},
    },
    reducers: {
        setCart: (state, action) => {
            state.cartItems = action.payload
            state.total = Object.values(action.payload).reduce((sum, quantity) => sum + quantity, 0)
        },
        addToCart: (state, action) => {
            const { productId } = action.payload
            const quantity = state.cartItems[productId] || 0
            if (quantity >= MAX_QUANTITY) return
            state.cartItems[productId] = quantity + 1
            state.total += 1
        },
        removeFromCart: (state, action) => {
            const { productId } = action.payload
            if (!state.cartItems[productId]) return
            state.cartItems[productId]--
            state.total -= 1
            if (state.cartItems[productId] === 0) delete state.cartItems[productId]
        },
        deleteItemFromCart: (state, action) => {
            const { productId } = action.payload
            state.total -= state.cartItems[productId] || 0
            delete state.cartItems[productId]
        },
        clearCart: (state) => {
            state.cartItems = {}
            state.total = 0
        },
    }
})

export const { setCart, addToCart, removeFromCart, clearCart, deleteItemFromCart } = cartSlice.actions

export default cartSlice.reducer
