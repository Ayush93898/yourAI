import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user", // name of the slice
  // const[d,setD] = useState("1") --> "1" - initialState
  initialState: {
    userData: null,
  },
  reducers: {
    // isme functions likhte hai...jisse state ko manipulate kar sake
    // state --> access all the states inside initialStates, action --> setUserData("data") --> is data ko us state me set kar dega
    setUserdata: (state, action) => {
      state.userData = action.payload;
    },
  },
});

export const { setUserdata } = userSlice.actions;  // Components mein state update karne ke liye , 
export default userSlice.reducer // Redux store mein state manage karne ke liye
// Ye reducer hai jo Redux store mein aane wale action ko process karke centralized state update karta hai.

/**
 * userSlice kya return karta hai?
 * 1.userSlice.actions - Action creators, jaise setUserdata()
 * 2.userSlice.reducer - State ko update karne wala reducer function
 * 3.userSlice.name - Slice ka naam: "user"
 */