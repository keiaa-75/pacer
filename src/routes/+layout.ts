import { auth, isAllowedUser } from '#lib/firebase';
import { browser } from '$app/env';

export async function load() {
  if (!browser) {
    return { user: null };
  }

  return new Promise((resolve) => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      unsubscribe();
      if (user && !isAllowedUser(user)) {
        // Signed in but not on the allowed domain — reject the session.
        await auth.signOut();
        resolve({ user: null });
        return;
      }
      resolve({ user: user ? { uid: user.uid, email: user.email } : null });
    });
  });
}