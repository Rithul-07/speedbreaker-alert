// firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyADLVAfuzMoElNE4Mt-XZYpNCP-YBt34Dc",
  authDomain: "speedbreaker-alert-system.firebaseapp.com",
  projectId: "speedbreaker-alert-system",
  storageBucket: "speedbreaker-alert-system.firebasestorage.app",
  messagingSenderId: "999730742441",
  appId: "1:999730742441:web:776a2430313d11257f95b8"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
