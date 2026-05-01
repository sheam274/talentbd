/**
 * firebase.js — Firebase configuration for TalentBD
 *
 * Setup steps:
 * 1. Go to https://console.firebase.google.com
 * 2. Create a new project called "talentbd"
 * 3. Enable Authentication → Email/Password
 * 4. Enable Firestore Database (start in test mode)
 * 5. Copy your config values into .env file:
 *
 *    VITE_FIREBASE_API_KEY=...
 *    VITE_FIREBASE_AUTH_DOMAIN=...
 *    VITE_FIREBASE_PROJECT_ID=...
 *    VITE_FIREBASE_STORAGE_BUCKET=...
 *    VITE_FIREBASE_MESSAGING_SENDER_ID=...
 *    VITE_FIREBASE_APP_ID=...
 *
 * Firestore Collections used:
 *  - users        → user profiles + role ("user" | "admin")
 *  - jobs         → job listings (admin-managed)
 *  - videos       → learning hub videos (admin-managed)
 *  - cvAnalyses   → saved CV analysis results per user
 */

import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db   = getFirestore(app)
export default app
