import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCVKzatEpxgRTIgga-ZyH7P0T1yDkAh0Gc",
  authDomain: "study-notes-app-bd401.firebaseapp.com",
  projectId: "study-notes-app-bd401",
  storageBucket: "study-notes-app-bd401.firebasestorage.app",
  messagingSenderId: "115392279817",
  appId: "1:115392279817:web:3c5f1edab594c484728fd8",
  measurementId: "G-SXPV16Y3SM"
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;