import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import {
  Auth,
  getAuth,
  initializeAuth,
  // @ts-expect-error — getReactNativePersistence is not in the web type defs but
  // exists in the native firebase/auth bundle.
  getReactNativePersistence,
} from 'firebase/auth';

/**
 * Firebase web config.
 *
 * Fill these in with your project's values. You can either:
 *  1) paste them here directly, or
 *  2) set them via app.json -> expo.extra.firebase (recommended for CI), e.g.
 *     "extra": { "firebase": { "apiKey": "...", "projectId": "...", ... } }
 *
 * The Firestore project must be the SAME one the voice-assistant backend writes
 * to (collections: businesses, reservations, phone_routes).
 */
const fallbackConfig = {
  apiKey: 'AIzaSyBNUD0uODsLDXCnyZ8kOK5RRAW0cEXTcK0',
  authDomain: 'callpi.firebaseapp.com',
  projectId: 'callpi',
  storageBucket: 'callpi.firebasestorage.app',
  messagingSenderId: '632366596305',
  appId: '1:632366596305:web:ebd5d7daab28530ae945f0',
  measurementId: 'G-D5NJQKX8TJ',
};

const firebaseConfig =
  (Constants.expoConfig?.extra as { firebase?: typeof fallbackConfig } | undefined)?.firebase ??
  fallbackConfig;

export const isFirebaseConfigured = firebaseConfig.apiKey !== 'YOUR_API_KEY';

const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Auth needs AsyncStorage persistence on native; the web SDK manages its own.
let auth: Auth;
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Already initialized (fast refresh) — reuse it.
    auth = getAuth(app);
  }
}

let db: ReturnType<typeof getFirestore>;
if (Platform.OS === 'web') {
  try {
    db = initializeFirestore(app, { experimentalForceLongPolling: true });
  } catch {
    db = getFirestore(app);
  }
} else {
  db = getFirestore(app);
}

export { db };

// Analytics only runs in the browser (localhost / web build).
let analytics: ReturnType<typeof import('firebase/analytics').getAnalytics> | undefined;
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  import('firebase/analytics').then(({ getAnalytics, isSupported }) => {
    isSupported().then((supported) => {
      if (supported) analytics = getAnalytics(app);
    });
  });
}

export { app, auth, analytics };
