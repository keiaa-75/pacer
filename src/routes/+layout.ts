import { auth } from '#lib/firebase';
import { browser } from '$app/environment';

export async function load() {
  if (!browser) {
    return { user: null };
  }

  return new Promise((resolve) => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      unsubscribe();
      resolve({ user: user ? { uid: user.uid, email: user.email } : null });
    });
  });
}