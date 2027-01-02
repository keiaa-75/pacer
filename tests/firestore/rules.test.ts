import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { 
  initializeTestEnvironment, 
  RulesTestEnvironment, 
  assertSucceeds, 
  assertFails 
} from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'cspear-pacer',
    firestore: {
      rules: require('fs').readFileSync('firestore.rules', 'utf8'),
      host: 'localhost',
      port: 8080,
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe('Firestore Security Rules', () => {
  it('should deny unauthenticated read access to users collection', async () => {
    const unauthDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(unauthDb, 'users', 'user1')));
  });

  it('should allow student to read their own profile', async () => {
    const studentDb = testEnv.authenticatedContext('student1', { email: 'student1@cvsu.edu.ph' }).firestore();
    await assertSucceeds(setDoc(doc(studentDb, 'users', 'student1'), {
      role: 'student',
      name: 'Test Student',
      sex: 'male',
      dob: new Date('2000-01-01'),
      program: 'BSIT',
      consentGiven: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    await assertSucceeds(getDoc(doc(studentDb, 'users', 'student1')));
  });

  it('should allow role elevation to instructor (invite redemption path) and keep sex immutable', async () => {
    const studentDb = testEnv.authenticatedContext('student1', { email: 'student1@cvsu.edu.ph' }).firestore();
    // First create a valid student doc (sectionId unset, to be set via invite join)
    await setDoc(doc(studentDb, 'users', 'student1'), {
      role: 'student',
      studentId: 'S-0001',
      name: 'Test',
      sex: 'male',
      dob: new Date(),
      program: 'BSIT',
      consentGiven: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Sex is immutable for non-admins.
    await assertFails(updateDoc(doc(studentDb, 'users', 'student1'), { sex: 'female' }));

    // Role elevation student -> instructor is the invite-code redemption path.
    // The client validates a live, unredeemed instructor invite before this write.
    await assertSucceeds(updateDoc(doc(studentDb, 'users', 'student1'), { role: 'instructor' }));
  });

  it('should deny non-cvsu email from creating a student account', async () => {
    const outsiderDb = testEnv.authenticatedContext('outsider1', { email: 'outsider@gmail.com' }).firestore();
        await assertFails(setDoc(doc(outsiderDb, 'users', 'outsider1'), {
          role: 'student', name: 'Outsider', sex: 'male', dob: new Date(), program: 'BSIT',
          consentGiven: true, createdAt: new Date(), updatedAt: new Date()
        }));
      });

      it('should allow setting sectionId once when unset (section join via invite)', async () => {
        const studentDb = testEnv.authenticatedContext('student2', { email: 'student2@cvsu.edu.ph' }).firestore();
        await setDoc(doc(studentDb, 'users', 'student2'), {
          role: 'student', studentId: 'S-0002', name: 'Test Two', sex: 'female', dob: new Date(),
          program: 'BSIT', consentGiven: true, createdAt: new Date(), updatedAt: new Date()
        });
        // A student with no section can join exactly one section via a valid invite.
        await assertSucceeds(updateDoc(doc(studentDb, 'users', 'student2'), { sectionId: 'SEC-A' }));
      });

      it('should prevent changing sectionId once it is set', async () => {
        const studentDb = testEnv.authenticatedContext('student3', { email: 'student3@cvsu.edu.ph' }).firestore();
        await setDoc(doc(studentDb, 'users', 'student3'), {
          role: 'student', studentId: 'S-0003', name: 'Test Three', sex: 'male', dob: new Date(),
          program: 'BSIT', sectionId: 'SEC-B', consentGiven: true, createdAt: new Date(), updatedAt: new Date()
        });
        // Students belong to exactly one section: sectionId is immutable after it is set.
        await assertFails(updateDoc(doc(studentDb, 'users', 'student3'), { sectionId: 'SEC-C' }));
      });
    });