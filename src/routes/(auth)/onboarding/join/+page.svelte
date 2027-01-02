<script lang="ts">
  import { goto } from '$app/navigation';
  import { runTransaction, doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
  import { auth, db } from '#lib/firebase';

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
    const userRef = doc(db, 'users', user.uid);

    try {
      // 1. Read and validate the invite before mutating anything.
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

      // 2. Build the user-profile change this invite authorizes.
      //    - instructor invite -> grant the instructor role only (not tied to a section)
      //    - student invite    -> set the section to join
      const updateData: any = { updatedAt: serverTimestamp() };
      let isInstructor = false;
      if (inviteData.type === 'instructor') {
        if (inviteData.sectionId != null) {
          throw new Error('Invalid invite code.');
        }
        updateData.role = 'instructor';
        isInstructor = true;
      } else if (inviteData.type === 'student') {
        if (!inviteData.sectionId || inviteData.sectionId.length === 0) {
          throw new Error('Invalid invite code.');
        }
        updateData.sectionId = inviteData.sectionId;
      } else {
        throw new Error('Invalid invite code.');
      }

      // 3. Atomically grant the role/section AND consume the invite.
      //    Both writes commit or neither: an invite is never "used up" before the
      //    profile is actually updated, and a failed role/section change never
      //    consumes an invite.
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(inviteRef);
        if (!snap.exists()) {
          throw new Error('Invalid invite code.');
        }
        const current = snap.data();
        if (current.expiresAt && current.expiresAt.toDate() < new Date()) {
          throw new Error('This invite code has expired.');
        }
        if (current.maxUses && current.currentUses >= current.maxUses) {
          throw new Error('This invite code has reached its maximum uses.');
        }
        tx.update(inviteRef, { currentUses: current.currentUses + 1 });
        tx.update(userRef, updateData);
      });

      goto(isInstructor ? '/instructor/dashboard' : '/student/dashboard');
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