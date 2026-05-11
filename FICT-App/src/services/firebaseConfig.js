import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBexdgisF0G4M6EYrYqWh1p3rsSK3gdm-U",
  authDomain: "fict-report.firebaseapp.com",
  projectId: "fict-report",
  storageBucket: "fict-report.firebasestorage.app",
  messagingSenderId: "339111716348",
  appId: "1:339111716348:web:26003b4dc919fc5c94be79"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);