import { redirect } from '@sveltejs/kit';
import { auth, db } from '#lib/firebase';
import { browser } from '$app/environment';
import { doc, getDoc } from 'firebase/firestore';

export async function load() {
  if (!browser) return {};

  const user = auth.currentUser;
  if (!user) throw redirect(302, '/login');

  const userDoc = await getDoc(doc(db, 'users', user.uid));
  if (!userDoc.exists() || !userDoc.data().consentGiven) {
    throw redirect(302, '/onboarding');
  }

  if (userDoc.data().role !== 'student') {
    throw redirect(302, userDoc.data().role === 'instructor' ? '/instructor/dashboard' : '/');
  }

  return { userData: userDoc.data() };
}