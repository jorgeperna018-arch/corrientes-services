// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  PASO 1: Pegá acá tus datos de Firebase
//  (los conseguís en console.firebase.google.com)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey:            "AIzaSyC1NuZOpedTD0P1rDqfUHzDG3VNDNx-QSQ",
  authDomain:        "corrientes-services.firebaseapp.com",
  projectId:         "corrientes-services",
  storageBucket:     "corrientes-services.firebasestorage.app",
  messagingSenderId: "347576598645",
  appId:             "1:347576598645:web:39c75266de88b6b6d5b83c",
  measurementId:     "G-06MVM2D7Y7",
};

const app = initializeApp(firebaseConfig);
export const db  = getFirestore(app);
export const auth = getAuth(app);
