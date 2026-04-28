import firebase from '@react-native-firebase/app';
import '@react-native-firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyADLVAfuzMoElNE4Mt-XZYpNCP-YBt34Dc",
  authDomain: "speedbreaker-alert-system.firebaseapp.com",
  projectId: "speedbreaker-alert-system",
  storageBucket: "speedbreaker-alert-system.firebasestorage.app",
  messagingSenderId: "999730742441",
  appId: "1:999730742441:web:776a2430313d11257f95b8"
};

// Initialize Firebase
if (firebase.apps.length === 0) {
  firebase.initializeApp(firebaseConfig);
}

export const db = firebase.firestore();
