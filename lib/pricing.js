// Shared by the cart page and the order API so both always show the same numbers
export const SHIPPING_FEE = 5
export const FREE_SHIPPING_FROM = 50
export const PLUS_PRICE = 29

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100

export function calcTotals({ subtotal, discountPercent = 0, isMember = false }) {
    const discount = round2(subtotal * discountPercent / 100)
    const shipping = subtotal === 0 || isMember || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE
    return { subtotal: round2(subtotal), discount, shipping, total: round2(subtotal - discount + shipping) }
}

export function money(value) {
    const n = Number(value) || 0
    const symbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '$'
    return symbol + n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })
}
