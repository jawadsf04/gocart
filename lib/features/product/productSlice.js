import { createSlice } from '@reduxjs/toolkit'

const productSlice = createSlice({
    name: 'product',
    initialState: {
        list: [],
        loaded: false,
        error: '',
    },
    reducers: {
        setProduct: (state, action) => {
            state.list = action.payload
            state.loaded = true
            state.error = ''
        },
        setProductError: (state, action) => {
            state.error = action.payload
            state.loaded = true
        },
    }
})

export const { setProduct, setProductError } = productSlice.actions

export default productSlice.reducer
