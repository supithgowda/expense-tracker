import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, doc, onSnapshot, deleteDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "PROJECT_ID.firebaseapp.com",
  projectId: "PROJECT_ID",
  // ...other keys
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// helper exports
export const expensesCollection = () => collection(db, "expenses");
export { addDoc, doc, onSnapshot, deleteDoc };
