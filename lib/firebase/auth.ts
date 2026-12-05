"use client";

import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import { doc, getDoc, getFirestore } from "firebase/firestore";
import { getFirebaseApp } from "./config";

export async function loginAdmin(email: string, password: string): Promise<User> {
  const app = getFirebaseApp();
  if (!app) {
    throw new Error("FIREBASE_NOT_CONFIGURED");
  }
  const auth = getAuth(app);
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const authorized = await checkIsAdmin(cred.user);
  if (!authorized) {
    await signOut(auth);
    throw new Error("NOT_AUTHORIZED_ADMIN");
  }
  return cred.user;
}

export async function logoutAdmin(): Promise<void> {
  const app = getFirebaseApp();
  if (!app) return;
  const auth = getAuth(app);
  await signOut(auth);
}

export async function checkIsAdmin(user: User): Promise<boolean> {
  try {
    const tokenResult = await user.getIdTokenResult();
    if (tokenResult.claims.admin === true) {
      return true;
    }
    const app = getFirebaseApp();
    if (!app) return false;
    const db = getFirestore(app);
    const adminSnap = await getDoc(doc(db, "admins", user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export function subscribeAdminAuth(
  callback: (state: { user: User | null; isAdmin: boolean; loading: boolean }) => void
): () => void {
  const app = getFirebaseApp();
  if (!app) {
    callback({ user: null, isAdmin: false, loading: false });
    return () => {};
  }
  const auth = getAuth(app);
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback({ user: null, isAdmin: false, loading: false });
      return;
    }
    const isAdmin = await checkIsAdmin(user);
    callback({ user, isAdmin, loading: false });
  });
}
