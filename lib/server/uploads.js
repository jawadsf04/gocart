import { HttpError } from './http'
import { Upload } from './models.mjs'

const MAX_SIZE = 3 * 1024 * 1024

// Look at the file's first bytes instead of trusting its name
function detectType(b) {
    if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg'
    if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp'
    if (b.toString('latin1', 0, 4) === 'GIF8') return 'image/gif'
    return null
}

// Images live in the database, so no extra storage service is needed
export async function saveImage(file) {
    if (!file || typeof file === 'string' || !file.size) throw new HttpError(400, 'Please choose an image')
    if (file.size > MAX_SIZE) throw new HttpError(400, 'Images must be smaller than 3 MB')
    const data = Buffer.from(await file.arrayBuffer())
    const contentType = detectType(data)
    if (!contentType) throw new HttpError(400, 'Images must be PNG, JPG, WEBP or GIF')
    const upload = await Upload.create({ data, contentType })
    return `/api/images/${upload.id}`
}

export async function deleteImages(paths) {
    const ids = paths.map((p) => p.match(/^\/api\/images\/([a-f\d]{24})$/)?.[1]).filter(Boolean)
    if (ids.length) await Upload.deleteMany({ _id: ids })
}
