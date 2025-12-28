import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC65mKucxn-v2I9rYRa8MnaAHO4hFZWp40",
  authDomain: "monappfirebase-f1f6d.firebaseapp.com",
  projectId: "monappfirebase-f1f6d",
  storageBucket: "monappfirebase-f1f6d.firebasestorage.app",
  messagingSenderId: "498018684286",
  appId: "1:498018684286:web:a31a7a98728099d1d7f72f"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);