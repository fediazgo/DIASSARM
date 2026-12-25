import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAy4yUg6ZA6Jzbk_lafEq26ebVCVLRkdQo",
  authDomain: "dissarm-cca10.firebaseapp.com",
  projectId: "dissarm-cca10",
  storageBucket: "dissarm-cca10.firebasestorage.app",
  messagingSenderId: "62282473841",
  appId: "1:62282473841:web:dc079ea9261238bad496d0",
  measurementId: "G-EZ981MP20J"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
