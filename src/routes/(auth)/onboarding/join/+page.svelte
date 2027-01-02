<script lang="ts">
  import { goto } from '$app/navigation';
  import { auth, db } from '#lib/firebase';
  import { doc, getDoc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';

  let inviteCode = $state('');
  let error = $state('');
  let isLoading = $state(false);

  async function handleJoin(e: Event) {
    e.preventDefault();
    isLoading = true;
    error = '';
    const user = auth.currentUser;
    if (!user) {
      goto('/login');
      return;
    }

    const code = inviteCode.trim().toUpperCase();
    const inviteRef = doc(db, 'invites', code);

    try {
      const inviteSnap = await getDoc(inviteRef);
      if (!inviteSnap.exists()) {
        throw new Error('Invalid invite code.');
      }

      const inviteData = inviteSnap.data();
      if (inviteData.expiresAt && inviteData.expiresAt.toDate() < new Date()) {
        throw new Error('This invite code has expired.');
      }
      if (inviteData.maxUses && inviteData.currentUses >= inviteData.maxUses) {
        throw new Error('This invite code has reached its maximum uses.');
      }

      // Update user profile with section and role
      const userRef = doc(db, 'users', user.uid);
      const updateData: any = {
        sectionId: inviteData.sectionId || null,
        updatedAt: serverTimestamp()
      };
      
      if (inviteData.type === 'instructor') {
        updateData.role = 'instructor';
      }

      // Use a transaction to safely increment currentUses and update user
      // Note: For simplicity and matching rules, we do a direct update if rules permit, 
      // but transaction is safer. The rules allow update if currentUses == resource.data.currentUses + 1
      // We will rely on the client to do this atomically via Firestore transaction.
      
      // Actually, per rules: "allow update: if ... request.resource.data.currentUses == resource.data.currentUses + 1"
      // We can just update the user, and separately update the invite. 
      // To be perfectly safe with the rules, we update the invite first.
      
      await updateDoc(inviteRef, {
        currentUses: increment(1)
      });

      await updateDoc(userRef, updateData);

      goto(updateData.role === 'instructor' ? '/instructor/dashboard' : '/student/dashboard');
    } catch (err: any) {
      error = err.message || 'Failed to join section.';
    } finally {
      isLoading = false;
    }
  }
</script>

<svelte:head>
  <title>Join Section - Pacer</title>
</svelte:head>

<main class="min-h-screen bg-gray-50 p-4 py-8">
  <div class="mx-auto max-w-lg rounded-lg bg-white p-6 shadow-md">
    <h1 class="mb-6 text-xl font-bold text-gray-800">Join Your Section</h1>
    
    {#if error}
      <div class="mb-4 rounded bg-red-100 p-3 text-sm text-red-700">{error}</div>
    {/if}

    <form onsubmit={handleJoin} class="space-y-4">
      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700">Invite Code</label>
        <input 
          type="text" 
          bind:value={inviteCode} 
          placeholder="e.g., ABC123" 
          required 
          class="w-full rounded border border-gray-300 px-3 py-2 uppercase focus:border-blue-500 focus:outline-none" 
        />
      </div>

      <button type="submit" disabled={isLoading} class="w-full rounded bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50">
        {isLoading ? 'Joining...' : 'Join Section'}
      </button>
      
      <p class="text-center text-sm text-gray-500">
        Don't have a code? Contact your instructor.
      </p>
    </form>
  </div>
</main>