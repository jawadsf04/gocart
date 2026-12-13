'use client'
import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { api } from '@/lib/api'
import { setAddresses } from '@/lib/features/address/addressSlice'
import { setUser } from '@/lib/features/auth/authSlice'
import { setCart } from '@/lib/features/cart/cartSlice'
import { setProduct, setProductError } from '@/lib/features/product/productSlice'

const GUEST_CART = 'gocart_cart'

const readGuestCart = () => {
    try {
        const cart = JSON.parse(localStorage.getItem(GUEST_CART)) || {}
        return Object.fromEntries(Object.entries(cart).filter(([, quantity]) => Number.isInteger(quantity) && quantity > 0))
    } catch {
        return {}
    }
}

// Loads the user, products, cart and addresses, and saves the cart when it changes
const AppData = () => {

    const dispatch = useDispatch()
    const { user, loaded } = useSelector(state => state.auth)
    const cartItems = useSelector(state => state.cart.cartItems)
    const cartReady = useRef(false)
    const userId = user?.id

    useEffect(() => {
        api('/auth/me').then(data => dispatch(setUser(data.user))).catch(() => dispatch(setUser(null)))
        api('/products').then(data => dispatch(setProduct(data.products))).catch(error => dispatch(setProductError(error.message)))
    }, [dispatch])

    // Guests keep their cart in this browser. After login it joins the cart saved in the account.
    useEffect(() => {
        if (!loaded) return
        cartReady.current = false
        if (!userId) {
            cartReady.current = true
            dispatch(setCart(readGuestCart()))
            dispatch(setAddresses([]))
            return
        }
        let cancelled = false
        const load = async () => {
            const [{ cart }, { addresses }] = await Promise.all([api('/cart'), api('/addresses')])
            if (cancelled) return
            for (const [id, quantity] of Object.entries(readGuestCart())) cart[id] = Math.min(99, (cart[id] || 0) + quantity)
            localStorage.removeItem(GUEST_CART)
            cartReady.current = true
            dispatch(setCart(cart))
            dispatch(setAddresses(addresses))
        }
        load().catch(() => { })
        return () => { cancelled = true }
    }, [dispatch, loaded, userId])

    useEffect(() => {
        if (!cartReady.current) return
        if (!userId) {
            localStorage.setItem(GUEST_CART, JSON.stringify(cartItems))
            return
        }
        const timer = setTimeout(() => api('/cart', { method: 'PUT', body: { cart: cartItems } }).catch(() => { }), 300)
        return () => clearTimeout(timer)
    }, [cartItems, userId])

    return null
}

export default AppData
