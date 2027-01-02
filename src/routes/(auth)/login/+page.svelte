<script lang="ts">
  import { goto } from '$app/navigation';
  import { auth, googleProvider, isCvsuEmail } from '#lib/firebase';
  import { signInWithPopup } from 'firebase/auth';

  let error = $state('');
  let isLoading = $state(false);

  async function handleLogin() {
    isLoading = true;
    error = '';
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (!isCvsuEmail(result.user.email)) {
        await auth.signOut();
        error = 'Access denied. Only @cvsu.edu.ph accounts are allowed.';
      } else {
        goto('/onboarding');
      }
    } catch (err: any) {
      error = err.message || 'An error occurred during sign-in.';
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
 a   </div>
</main>