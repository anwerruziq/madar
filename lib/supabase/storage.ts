"use client";

import { getAuth } from "firebase/auth";
import { getFirebaseApp } from "@/lib/firebase/config";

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
  if (!app) throw new Error("FIREBASE_NOT_CONFIGURED");
  const token = await getAuth(app).currentUser?.getIdToken();
  if (!token) throw new Error("ADMIN_AUTH_REQUIRED");

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/admin/storage/upload");
    request.setRequestHeader("Authorization", `Bearer ${token}`);
    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
    });
    request.addEventListener("error", () => reject(new Error("UPLOAD_NETWORK_FAILED")));
    request.addEventListener("abort", () => reject(new Error("UPLOAD_ABORTED")));
    request.addEventListener("load", () => {
      let body: { url?: string; error?: string } = {};
      try {
        body = JSON.parse(request.responseText) as typeof body;
      } catch {
        // Use the status below when the server did not return JSON.
      }
      if (request.status >= 200 && request.status < 300 && body.url) resolve(body.url);
      else reject(new Error(body.error || `UPLOAD_FAILED_${request.status}`));
    });
    const formData = new FormData();
    formData.append("folder", folder);
    formData.append("file", file, file.name);
    request.send(formData);
  });
}

export async function deleteImageFromStorage(downloadUrl: string): Promise<void> {
  if (!downloadUrl.includes("/storage/v1/object/public/")) return;
  const app = getFirebaseApp();
  if (!app) throw new Error("FIREBASE_NOT_CONFIGURED");
  const token = await getAuth(app).currentUser?.getIdToken();
  if (!token) throw new Error("ADMIN_AUTH_REQUIRED");
  const response = await fetch("/api/admin/storage/delete", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url: downloadUrl }),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || `DELETE_FAILED_${response.status}`);
  }
}
