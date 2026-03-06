// src/firebase.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { getFirestore, doc, setDoc, collection, getDocs } from "firebase/firestore";

// 🔥 CONFIGURATION FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyABeqqcRyXnEYsh1GEc22ftdUkIiqPGYfE",
  authDomain: "messagerie-caf0e.firebaseapp.com",
  projectId: "messagerie-caf0e",
  storageBucket: "messagerie-caf0e.appspot.com",
  messagingSenderId: "344899748425",
  appId: "1:344899748425:web:84759711368288b34ab598",
};

// 🔥 INITIALISATION FIREBASE (ANTI DOUBLE INIT)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// 🔥 AUTHENTIFICATION
const auth = getAuth(app);

// 🔥 FIRESTORE (BASE DE DONNÉES)
const db = getFirestore(app);

// 🚨 MODE TEST – reCAPTCHA (UNIQUEMENT SI UTILISÉ)
if (process.env.NODE_ENV === "development") {
  try {
    auth.settings.appVerificationDisabledForTesting = true;
  } catch (error) {
    console.warn("reCAPTCHA test mode non disponible :", error);
  }
}

// 🔥 EXPORTS PROPRES
export { auth, db, onAuthStateChanged };
