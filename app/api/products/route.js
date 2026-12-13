import { listProducts } from '@/lib/server/catalog'
import { route } from '@/lib/server/http'

export const GET = route(async () => ({ products: await listProducts() }))
