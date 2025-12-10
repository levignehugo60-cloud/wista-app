// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
const firebaseConfig = {
  apiKey: "AIzaSyABeqqcRyXnEYsh1GEc22ftdUkIiqPGYfE",
  authDomain: "messagerie-caf0e.firebaseapp.com",
  projectId: "messagerie-caf0e",
  storageBucket: "messagerie-caf0e.appspot.com", // ✅ surtout pas .firebasestorage.app
  messagingSenderId: "344899748425",
  appId: "1:344899748425:web:84759711368288b34ab598"
};
// 🔥 Initialisation Firebase
const app = initializeApp(firebaseConfig);

// ✅ Exports des services utilisés dans ton app
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);
