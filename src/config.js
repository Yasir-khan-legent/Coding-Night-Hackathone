
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// import { collection, addDoc } from "firebase/firestore";
// import { db, auth } from "./config";


const firebaseConfig = {
  apiKey: "AIzaSyDjxXABIny86-ni04H0e4rfPmr2zEvJgNQ",
  authDomain: "smit-hackathone-37b6b.firebaseapp.com",
  projectId: "smit-hackathone-37b6b",
  storageBucket: "smit-hackathone-37b6b.firebasestorage.app",
  messagingSenderId: "175239801677",
  appId: "1:175239801677:web:2486024f5fb1741c6c2504"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);