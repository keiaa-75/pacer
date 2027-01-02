<script lang="ts">
  import { goto } from '$app/navigation';
  import { auth, db } from '#lib/firebase';
  import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

  let studentId = $state('');
  let name = $state('');
  let sex = $state<'male' | 'female'>('male');
  let dob = $state('');
  let program = $state('');
  let consentGiven = $state(false);
  
  let error = $state('');
  let isLoading = $state(false);

  async function handleSubmit(e: Event) {
    e.preventDefault();
    if (!consentGiven) {
      error = 'You must agree to the privacy policy to continue.';
      return;
    }

    isLoading = true;
    error = '';
    const user = auth.currentUser;
    if (!user) {
      goto('/login');
      return;
    }

    try {
      await setDoc(doc(db, 'users', user.uid), {
        role: 'student', // Default role, can be elevated via invite code
        studentId: studentId.trim(),
        name: name.trim(),
        sex,
        dob: new Date(dob),
        program: program.trim(),
        consentGiven: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      goto('/onboarding/join');
    } catch (err: any) {
      error = err.message || 'Failed to save profile.';
    } finally {
      isLoading = false;
    }
  }
</script>

<svelte:head>
  <title>Complete Profile - Pacer</title>
</svelte:head>

<main class="min-h-screen bg-gray-50 p-4 py-8">
  <div class="mx-auto max-w-lg rounded-lg bg-white p-6 shadow-md">
    <h1 class="mb-6 text-xl font-bold text-gray-800">Complete Your Profile</h1>
    
    {#if error}
      <div class="mb-4 rounded bg-red-100 p-3 text-sm text-red-700">{error}</div>
    {/if}

    <form onsubmit={handleSubmit} class="space-y-4">
      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700">Student ID</label>
        <input type="text" bind:value={studentId} required class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
      </div>

      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700">Full Name</label>
        <input type="text" bind:value={name} required class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
      </div>

      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700">Sex</label>
        <select bind:value={sex} required class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none">
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <p class="mt-1 text-xs text-gray-500">This cannot be changed later without admin assistance.</p>
      </div>

      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700">Date of Birth</label>
        <input type="date" bind:value={dob} required class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
      </div>

      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700">Program</label>
        <input type="text" bind:value={program} placeholder="e.g., BS Computer Science" required class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
      </div>

      <div class="flex items-start gap-2 pt-2">
        <input type="checkbox" bind:checked={consentGiven} id="consent" required class="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
        <label for="consent" class="text-sm text-gray-700">
          I agree to the <a href="/privacy" target="_blank" class="text-blue-600 underline">Privacy Policy</a> and consent to the collection and processing of my fitness data.
        </label>
      </div>

      <button type="submit" disabled={isLoading} class="mt-4 w-full rounded bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50">
        {isLoading ? 'Saving...' : 'Continue'}
      </button>
    </form>
  </div>
</main>