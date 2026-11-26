// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "sincewhenai.firebaseapp.com",
  projectId: "sincewhenai",
  storageBucket: "sincewhenai.firebasestorage.app",
  messagingSenderId: "905542125158",
  appId: "1:905542125158:web:d5f76486eb34a1a1ab4fa7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// auth ka kaam getAuth
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()