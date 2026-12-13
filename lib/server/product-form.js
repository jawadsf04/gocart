import { round2 } from '@/lib/pricing'
import { HttpError, text } from './http'

export function readProduct(form) {
    const data = {
        name: text(form.get('name'), 'Name', { max: 120 }),
        description: text(form.get('description'), 'Description', { min: 10, max: 3000 }),
        category: text(form.get('category'), 'Category', { max: 60 }),
        mrp: round2(Number(form.get('mrp'))),
        price: round2(Number(form.get('price'))),
    }
    if (!(data.price > 0) || !(data.mrp > 0) || data.mrp > 1_000_000) throw new HttpError(400, 'Please enter valid prices')
    if (data.price > data.mrp) throw new HttpError(400, 'The offer price cannot be higher than the actual price')
    const files = form.getAll('images').filter((f) => typeof f !== 'string' && f.size)
    if (files.length > 4) throw new HttpError(400, 'You can add up to 4 images')
    return { data, files }
}
