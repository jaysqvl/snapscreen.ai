// Firebase publishes versioned browser modules so an app can load only Auth.
// Import them in the browser, outside the Next.js server bundle.
const sdkRoot = "https://www.gstatic.com/firebasejs/13.4.0";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "demo-api-key",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "demo.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:000000000000:web:0000000000000000000000",
};

export type AuthUser = {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
};

type FirebaseApp = object;
type FirebaseAuth = object;
type UserListener = (user: AuthUser | null) => void;
type Credential = Promise<{ user: AuthUser }>;

interface AppModule {
  initializeApp(options: typeof config): FirebaseApp;
  getApps(): FirebaseApp[];
  getApp(): FirebaseApp;
}

interface AuthModule {
  getAuth(app: FirebaseApp): FirebaseAuth;
  GoogleAuthProvider: new () => object;
  createUserWithEmailAndPassword(auth: FirebaseAuth, email: string, password: string): Credential;
  signInWithEmailAndPassword(auth: FirebaseAuth, email: string, password: string): Credential;
  signInWithPopup(auth: FirebaseAuth, provider: object): Credential;
  signOut(auth: FirebaseAuth): Promise<void>;
  onAuthStateChanged(auth: FirebaseAuth, listener: UserListener): () => void;
}

async function loadFirebaseAuth() {
  const appUrl = `${sdkRoot}/firebase-app.js`;
  const authUrl = `${sdkRoot}/firebase-auth.js`;
  const [appSdk, authSdk] = await Promise.all([
    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ appUrl) as Promise<AppModule>,
    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ authUrl) as Promise<AuthModule>,
  ]);
  const app = appSdk.getApps().length ? appSdk.getApp() : appSdk.initializeApp(config);
  return { sdk: authSdk, auth: authSdk.getAuth(app) };
}

let client: ReturnType<typeof loadFirebaseAuth> | undefined;

export function getFirebaseAuth() {
  client ??= loadFirebaseAuth().catch((error: unknown) => {
    client = undefined;
    throw error;
  });
  return client;
}

export function observeAuth(listener: UserListener) {
  let active = true;
  let unsubscribe: (() => void) | undefined;
  void getFirebaseAuth().then(({ sdk, auth }) => {
    if (active) unsubscribe = sdk.onAuthStateChanged(auth, listener);
  }).catch(() => {
    if (active) listener(null);
  });

  return () => {
    active = false;
    unsubscribe?.();
  };
}
