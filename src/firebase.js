import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyC1kYlx5hWkZ8O3qboUj0SdZS8CG3QQV4Q",
  authDomain: "muhl-construction---ftg.firebaseapp.com",
  projectId: "muhl-construction---ftg",
  storageBucket: "muhl-construction---ftg.firebasestorage.app",
  messagingSenderId: "1019026888486",
  appId: "1:1019026888486:web:d31a31a12843ccfb8253e7",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);