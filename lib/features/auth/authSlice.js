import { createSlice } from '@reduxjs/toolkit'

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: null,
        loaded: false, // false until we know whether someone is logged in
    },
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload
            state.loaded = true
        },
    }
})

export const { setUser } = authSlice.actions

export default authSlice.reducer
