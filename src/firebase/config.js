import { initializeApp } from "firebase/app";
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
// Storage commented out - requires billing upgrade
// import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAXDxboNKQIDWEF7NR1V0N5unCDOtMeknQ",
  authDomain: "rebox-platform.firebaseapp.com",
  projectId: "rebox-platform",
  storageBucket: "rebox-platform.firebasestorage.app",
  messagingSenderId: "606483168769",
  appId: "1:606483168769:web:34a6017f65232adfb80a00"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
// export const storage = getStorage(app);

export default app;