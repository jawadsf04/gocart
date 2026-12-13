import { requireUser } from '@/lib/server/auth'
import { HttpError, objectId, route } from '@/lib/server/http'
import { Address } from '@/lib/server/models.mjs'

export const DELETE = route(async (_, { id }) => {
    const user = await requireUser()
    const { deletedCount } = await Address.deleteOne({ _id: objectId(id, 'Address'), user: user._id })
    if (!deletedCount) throw new HttpError(404, 'Address not found')
    return { message: 'Address removed' }
})
