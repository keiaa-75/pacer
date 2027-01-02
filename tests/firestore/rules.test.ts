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

  it('should prevent student from changing their sex or role', async () => {
    const studentDb = testEnv.authenticatedContext('student1', { email: 'student1@cvsu.edu.ph' }).firestore();
    // First create valid doc
    await setDoc(doc(studentDb, 'users', 'student1'), {
      role: 'student', name: 'Test', sex: 'male', dob: new Date(), program: 'BSIT',
      consentGiven: true, createdAt: new Date(), updatedAt: new Date()
    });
    
    // Attempt to change role to instructor
    await assertFails(updateDoc(doc(studentDb, 'users', 'student1'), { role: 'instructor' }));
    // Attempt to change sex
    await assertFails(updateDoc(doc(studentDb, 'users', 'student1'), { sex: 'female' }));
  });

  it('should deny non-cvsu email from creating a student account', async () => {
    const outsiderDb = testEnv.authenticatedContext('outsider1', { email: 'outsider@gmail.com' }).firestore();
    await assertFails(setDoc(doc(outsiderDb, 'users', 'outsider1'), {
      role: 'student', name: 'Outsider', sex: 'male', dob: new Date(), program: 'BSIT',
      consentGiven: true, createdAt: new Date(), updatedAt: new Date()
    }));
  });
});