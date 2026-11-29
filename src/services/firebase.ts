import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore/lite';
import firebaseAppletConfig from '../../firebase-applet-config.json';

// Configuration from generated applet config with optional Vite env override
const env = (import.meta as { env?: Record<string, string | undefined> }).env || {};

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || firebaseAppletConfig.apiKey,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || firebaseAppletConfig.authDomain,
  projectId: env.VITE_FIREBASE_PROJECT_ID || firebaseAppletConfig.projectId,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || firebaseAppletConfig.storageBucket,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseAppletConfig.messagingSenderId,
  appId: env.VITE_FIREBASE_APP_ID || firebaseAppletConfig.appId,
};

const databaseId =
  env.VITE_FIREBASE_FIRESTORE_DATABASE_ID ||
  firebaseAppletConfig.firestoreDatabaseId;

let appPromise: Promise<FirebaseApp> | null = null;
let authPromise: Promise<Auth> | null = null;
let dbPromise: Promise<Firestore> | null = null;
let cachedAuthInstance: Auth | null = null;

/**
 * Lazily initializes and returns the singleton FirebaseApp instance.
 * Defers loading the Firebase SDK until actually needed so initial homepage paint stays lightweight.
 */
export function getFirebaseApp(): Promise<FirebaseApp> {
  if (!appPromise) {
    appPromise = import('firebase/app').then(({ initializeApp, getApps, getApp }) => {
      return !getApps().length ? initializeApp(firebaseConfig) : getApp();
    });
  }
  return appPromise;
}

/**
 * Lazily loads `firebase/auth` and returns the singleton Auth instance.
 */
export function getFirebaseAuth(): Promise<Auth> {
  if (!authPromise) {
    authPromise = Promise.all([getFirebaseApp(), import('firebase/auth')]).then(
      ([app, { getAuth }]) => {
        const instance = getAuth(app);
        cachedAuthInstance = instance;
        return instance;
      }
    );
  }
  return authPromise;
}

/**
 * Returns the Auth instance synchronously if already initialized, or `null` without triggering SDK loading.
 */
export function getCachedAuth(): Auth | null {
  return cachedAuthInstance;
}

/**
 * Lazily loads `firebase/firestore/lite` (lightweight REST-only SDK) and returns the singleton
 * Firestore instance bound to the configured database ID.
 */
export function getFirebaseDb(): Promise<Firestore> {
  if (!dbPromise) {
    dbPromise = Promise.all([getFirebaseApp(), import('firebase/firestore/lite')]).then(
      ([app, { getFirestore, setLogLevel }]) => {
        // Suppress internal @firebase/firestore console.error spam when client operates in offline fallback mode
        try {
          setLogLevel('silent');
        } catch {
          // ignore
        }

        return getFirestore(app, databaseId);
      }
    );
  }
  return dbPromise;
}

/**
 * Wraps a Firestore operation with a fast timeout so offline/slow connections
 * immediately fall back to local storage without blocking the UI.
 */
export function withFirestoreTimeout<T>(promise: Promise<T>, timeoutMs: number = 3500): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Firestore operation timed out (operating in offline mode)'));
    }, timeoutMs);

    promise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}
