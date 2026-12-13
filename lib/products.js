export const averageRating = (product) =>
    product.rating.length ? product.rating.reduce((sum, item) => sum + item.rating, 0) / product.rating.length : 0
