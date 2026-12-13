import toast from 'react-hot-toast'

// Calls our own API and throws an Error with the server's message when it fails
export async function api(path, { method = 'GET', body } = {}) {
    const isForm = typeof FormData !== 'undefined' && body instanceof FormData
    const response = await fetch(`/api${path}`, {
        method,
        headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
        body: body && !isForm ? JSON.stringify(body) : body,
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.message || 'Something went wrong. Please try again.')
    return data
}

// Shows a loading toast, then the text the promise returned, or the error message
export const notify = (promise, loading) =>
    toast.promise(promise, { loading, success: (message) => message || 'Done', error: (error) => error.message }).catch(() => { })

// For loading data: shows the error message and continues with a fallback
export const orToast = (promise, fallback) =>
    promise.catch((error) => { toast.error(error.message); fallback?.() })
