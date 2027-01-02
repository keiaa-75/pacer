<script lang="ts">
  import { goto } from '$app/navigation';
  import { auth, googleProvider, isAllowedUser, ALLOWED_DOMAIN } from '#lib/firebase';
  import { signInWithPopup, signOut } from 'firebase/auth';

  let error = $state('');
  let isLoading = $state(false);

  function describeError(err: any): string | null {
    switch (err.code) {
      case 'auth/popup-closed-by-user':
        return 'The sign-in window was closed before you finished.';
      case 'auth/cancelled-popup-request':
        return null;
      case 'auth/popup-blocked':
        return 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.';
      case 'auth/network-request-failed':
        return 'Network error. Check your connection and try again.';
      case 'auth/unauthorized-domain':
        return "This site's address isn't authorized in Firebase yet.";
      case 'auth/operation-not-allowed':
        return 'Google sign-in isn\'t enabled yet.';
      default:
        return err.message || 'An error occurred during sign-in.';
    }
  }

  async function handleLogin() {
    isLoading = true;
    error = '';
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (!isAllowedUser(result.user)) {
        await signOut(auth);
        error = `${result.user.email || 'That account'} isn't a CvSU account. Please sign in with your @${ALLOWED_DOMAIN} Google account.`;
        return;
      }
      goto('/onboarding');
    } catch (err: any) {
      const message = describeError(err);
      if (message) error = message;
    } finally {
      isLoading = false;
    }
  }
</script>

<svelte:head>
  <title>Login - Pacer</title>
</svelte:head>

<main class="flex min-h-screen items-center justify-center bg-gray-50 p-4">
  <div class="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
    <h1 class="mb-6 text-center text-2xl font-bold text-gray-800">Welcome to Pacer</h1>

    {#if error}
      <div class="mb-4 rounded bg-red-100 p-3 text-sm text-red-700">{error}</div>
    {/if}

    <button
      onclick={handleLogin}
      disabled={isLoading}
      class="w-full rounded bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
    >
      {isLoading ? 'Signing in...' : 'Sign in with Google'}
    </button>

    <p class="mt-4 text-center text-sm text-gray-600">
      You must use your official <strong>@cvsu.edu.ph</strong> account.
    </p>
  </div>
</main>
