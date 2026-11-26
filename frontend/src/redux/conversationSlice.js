import { createSlice } from "@reduxjs/toolkit";

const conversationSlice = createSlice({
  name: "conversation", // name of the slice
  initialState: {
    conversations: [],
    selectedConversation: null,
  },
  reducers: {
    // jo getConversation se conv aaygi..i.e total conversation -- to usko purani ko usme change karde
    setConversation: (state, action) => {
      // ye poora override kar dera hai
      state.conversations = action.payload;
    },
    addConversation: (state, action) => {
      // existing conversation me add kardege
      state.conversations.unshift(action.payload); // ye arr ke start me add kardega
    },
    setSelectedConversation: (state, action) => {
      // as there are lots of conversations -- now u are on which conversations
      state.selectedConversation = action.payload;
    },
    setConvTitle: (state, action) => {
      const { title, conversationId } = action.payload;
      state.conversations = state.conversations.map((conv) =>
        conv._id == conversationId ? { ...conv, title } : conv,
      );
      
      // now for selected conversation
      if(state.selectedConversation?._id == conversationId ){
        state.selectedConversation = {...state.selectedConversation, title}
      }
    },
  },
});

export const {
  setConversation,
  addConversation,
  setSelectedConversation,
  setConvTitle,
} = conversationSlice.actions; // Components mein state update karne ke liye ,
export default conversationSlice.reducer; // Redux store mein state manage karne ke liye
