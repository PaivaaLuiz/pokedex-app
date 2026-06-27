

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDeVCaUJ8kN1n40-uNWPIWGlUhj4cz5gHQ",
  authDomain: "pokedex-appfav.firebaseapp.com",
  projectId: "pokedex-appfav",
  storageBucket: "pokedex-appfav.firebasestorage.app",
  messagingSenderId: "564998847708",
  appId: "1:564998847708:web:fb328a99459849c3e74819"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
