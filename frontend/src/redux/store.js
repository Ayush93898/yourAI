import { configureStore } from '@reduxjs/toolkit'
import userReducer from "./userSlice.js"
import conversationReducer from "./conversationSlice.js"
import messageReducer from "./messageSlice.js"

export const store = configureStore({ // Redux ka centralized store create karta hai.
  reducer: {
    user:userReducer,
    conversation:conversationReducer,
    message:messageReducer
  }
})