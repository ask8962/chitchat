import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";
import { getMessaging, isSupported } from "firebase/messaging";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

type FirebaseSingleton = {
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Firestore | null;
};

const globalFirebase = globalThis as typeof globalThis & {
  __chitchatFirebase?: FirebaseSingleton;
};

const singleton =
  globalFirebase.__chitchatFirebase ??
  (globalFirebase.__chitchatFirebase = {
    app: null,
    auth: null,
    db: null,
  });

const hasFirebaseKeys = [
  firebaseConfig.apiKey,
  firebaseConfig.authDomain,
  firebaseConfig.projectId,
  firebaseConfig.appId,
].every(Boolean);

if (hasFirebaseKeys && !singleton.app) {
  singleton.app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

if (singleton.app && !singleton.auth) {
  singleton.auth = getAuth(singleton.app);
}

if (singleton.app && !singleton.db) {
  singleton.db = initializeFirestore(singleton.app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
}

const app = singleton.app;
const auth = singleton.auth;
const db = singleton.db;

const getMessagingInstance = async () => {
  if (
    app &&
    hasFirebaseKeys &&
    typeof window !== "undefined" &&
    (await isSupported())
  ) {
    return getMessaging(app);
  }
  return null;
};

export { app, auth, db, getMessagingInstance };
