'use client'
import Loading from "@/components/Loading"
import Message from "@/components/Message"
import ProductForm from "@/components/store/ProductForm"
import { api } from "@/lib/api"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

export default function StoreEditProduct() {

    const { id } = useParams()
    const [product, setProduct] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        api(`/store/products/${id}`).then(data => setProduct(data.product)).catch(error => setError(error.message))
    }, [id])

    if (error) return <Message title={error} linkText="Back to products" href="/store/manage-product" />
    return product ? <ProductForm product={product} /> : <Loading />
}
