import { initializeApp , getApps , getApp} from "firebase/app";
import {getAuth} from "firebase/auth";
import {getFirestore} from "firebase/firestore";
import {getStorage} from "firebase/storage";


const firebaseConfig = {
  apiKey: "AIzaSyAdDNNOjAqiHRo-7Zh-IPh8ZQRYb5jNibk",
  authDomain: "ai-interview-8410d.firebaseapp.com",
  projectId: "ai-interview-8410d",
  storageBucket: "ai-interview-8410d.firebasestorage.app",
  messagingSenderId: "292348077347",
  appId: "1:292348077347:web:795181b05d39c5f4219896",
  measurementId: "G-SQ6HSSGR7R"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);