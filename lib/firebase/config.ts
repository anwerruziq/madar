import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";

interface FirebaseClientConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const buildTimeConfig: FirebaseClientConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
};

let runtimeConfig: FirebaseClientConfig | null = null;
let initPromise: Promise<FirebaseApp | null> | null = null;

function hasValidConfig(cfg: FirebaseClientConfig | null | undefined): cfg is FirebaseClientConfig {
  return Boolean(cfg && cfg.apiKey && cfg.projectId && cfg.appId);
}

export function isFirebaseConfigured(): boolean {
  return hasValidConfig(runtimeConfig) || hasValidConfig(buildTimeConfig);
}

export function getFirebaseApp(): FirebaseApp | null {
  const cfg = hasValidConfig(runtimeConfig)
    ? runtimeConfig
    : hasValidConfig(buildTimeConfig)
      ? buildTimeConfig
      : null;

  if (!cfg) return null;
  if (getApps().length > 0) return getApp();
  return initializeApp(cfg);
}

export async function ensureFirebaseApp(): Promise<FirebaseApp | null> {
  const existing = getFirebaseApp();
  if (existing) return existing;

  if (typeof window === "undefined") {
    return null;
  }

  if (!initPromise) {
    initPromise = (async () => {
      try {
        const res = await fetch("/api/firebase-config", { cache: "no-store" });
        if (!res.ok) return null;
        const data = (await res.json()) as {
          configured?: boolean;
          config?: FirebaseClientConfig;
        };
        if (data.configured && hasValidConfig(data.config)) {
          runtimeConfig = data.config;
          return getFirebaseApp();
        }
        return null;
      } catch {
        return null;
      }
    })();
  }

  return initPromise;
}
