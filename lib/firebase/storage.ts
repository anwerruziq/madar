"use client";

import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { getFirebaseApp } from "./config";

export interface UploadImageOptions {
  folder: "projects" | "services" | "team" | "partners" | "articles" | "general";
  file: File;
  onProgress?: (percent: number) => void;
}

export async function uploadImageToStorage({
  folder,
  file,
  onProgress,
}: UploadImageOptions): Promise<string> {
  const app = getFirebaseApp();
  if (!app) {
    throw new Error("Firebase Storage is not configured. Add NEXT_PUBLIC_FIREBASE_* env vars.");
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storage = getStorage(app);
  const storageRef = ref(storage, `madarec/${folder}/${Date.now()}-${safeName}`);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    });

    task.on(
      "state_changed",
      (snapshot) => {
        if (snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress?.(pct);
        }
      },
      (error) => reject(error),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function deleteImageFromStorage(downloadUrl: string): Promise<void> {
  const app = getFirebaseApp();
  if (!app || !downloadUrl.includes("firebasestorage.googleapis.com")) return;
  try {
    const storage = getStorage(app);
    const fileRef = ref(storage, downloadUrl);
    await deleteObject(fileRef);
  } catch {
    // Ignore if already deleted or external URL
  }
}
