import { createSlice } from "@reduxjs/toolkit";

const messageSlice = createSlice({
  name: "conversation", // name of the slice
  initialState: {
    messages: [],
    artifacts:[],
    isLoading:false
  },
  reducers: {
    setMessages: (state, action) => {
      state.messages = action.payload;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    setArtifacts: (state, action) => {
      state.artifacts = action.payload;
    },
    setIsLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

export const { setMessages,addMessage, setArtifacts , setIsLoading} = messageSlice.actions; // Components mein state update karne ke liye ,
export default messageSlice.reducer; // Redux store mein state manage karne ke liye
