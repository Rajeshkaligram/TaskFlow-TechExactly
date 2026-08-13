import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  Auth,
  // RN persistence helper — typed for web in the main entry
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  getReactNativePersistence,
} from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { assertFirebaseConfigured, env } from '../config/env';

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

export function getFirebaseApp() {
  assertFirebaseConfigured();

  if (!getApps().length) {
    app = initializeApp({
      apiKey: env.FIREBASE_API_KEY,
      authDomain: env.FIREBASE_AUTH_DOMAIN,
      projectId: env.FIREBASE_PROJECT_ID,
      storageBucket: env.FIREBASE_STORAGE_BUCKET,
      messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID,
      appId: env.FIREBASE_APP_ID,
    });
  } else {
    app = getApps()[0]!;
  }

  return app;
}

export function getFirebaseAuth() {
  if (auth) {
    return auth;
  }

  const firebaseApp = getFirebaseApp();

  try {
    auth = initializeAuth(firebaseApp, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // already initialized (fast refresh / second call)
    auth = getAuth(firebaseApp);
  }

  return auth;
}

export function getFirestoreDb() {
  if (!db) {
    db = getFirestore(getFirebaseApp());
  }
  return db;
}
