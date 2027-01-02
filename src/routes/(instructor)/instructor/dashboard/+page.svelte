<script lang="ts">
  import { auth } from '#lib/firebase';
  import { signOut } from 'firebase/auth';
</script>

<main class="p-8">
  <h1 class="text-2xl font-bold text-gray-800">Instructor Dashboard</h1>
  <p class="mt-2 text-gray-600">Logged in as: {auth.currentUser?.email}</p>
  <p class="mt-1 text-sm text-gray-500">(Placeholder for Sub-Phase 7.3+)</p>
  <button onclick={() => signOut(auth)} class="mt-4 rounded bg-red-500 px-4 py-2 text-white hover:bg-red-600">
    Sign Out
  </button>
</main>