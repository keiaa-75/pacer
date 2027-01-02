import { redirect } from '@sveltejs/kit';
import { auth, db } from '#lib/firebase';
import { browser } from '$app/environment';
import { doc, getDoc } from 'firebase/firestore';

export async function load() {
  if (!browser) return {};

  const user = auth.currentUser;
  if (user) {
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (userDoc.exists() && userDoc.data().consentGiven) {
      // Already onboarded, redirect to appropriate dashboard
      const role = userDoc.data().role;
      throw redirect(302, role === 'instructor' ? '/instructor/dashboard' : '/student/dashboard');
    }
  }
  return {};
}