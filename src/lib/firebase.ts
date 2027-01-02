import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, type User } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Restrict the Google account picker to CvSU accounts.
// `hd` is only a hint to Google's UI — not a security boundary.
// Real enforcement happens via isAllowedUser() after sign-in and in Firestore rules.
export const ALLOWED_DOMAIN = 'cvsu.edu.ph';

googleProvider.setCustomParameters({
  hd: ALLOWED_DOMAIN,
  prompt: 'select_account',
});

// Helper to enforce CvSU domain restriction (email suffix only).
export function isCvsuEmail(email: string | null | undefined): boolean {
  return !!email && email.toLowerCase().endsWith(`@${ALLOWED_DOMAIN}`);
}

// Full eligibility check: domain + verified email.
// Mirrors Justify's isAllowedUser() — UI-level check; Firestore rules do real enforcement.
export function isAllowedUser(user: User | null | undefined): boolean {
  return !!user
    && !!user.email
    && !!user.emailVerified
    && user.email.toLowerCase().endsWith(`@${ALLOWED_DOMAIN}`);
}