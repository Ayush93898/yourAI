import { useEffect } from "react";
import Home from "./pages/Home";
import currentUser from "./features/getCurrentUser.js";
import { useDispatch } from "react-redux";
import { setUserdata } from "./redux/userSlice.js";


function App() {
  const dispatch = useDispatch();
  
  useEffect(() => {
    const getUser = async () => {
      const user = await currentUser();
      dispatch(setUserdata(user));
    }
     getUser();
  }, [dispatch]);
  
 
  return (
    <>
    <Home/>
    </>
  );
}

export default App;
