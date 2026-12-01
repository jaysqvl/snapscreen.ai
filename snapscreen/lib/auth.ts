import { getFirebaseAuth } from "./firebase";

function getAuthErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export async function createAccount(email: string, password: string) {
  try {
    const { sdk, auth } = await getFirebaseAuth();
    const { user } = await sdk.createUserWithEmailAndPassword(auth, email, password);
    return { user, error: null };
  } catch (error: unknown) {
    return { user: null, error: getAuthErrorMessage(error) };
  }
}

export async function signInWithEmail(email: string, password: string) {
  try {
    const { sdk, auth } = await getFirebaseAuth();
    const { user } = await sdk.signInWithEmailAndPassword(auth, email, password);
    return { user, error: null };
  } catch (error: unknown) {
    return { user: null, error: getAuthErrorMessage(error) };
  }
}

export async function signInWithGoogle() {
  try {
    const { sdk, auth } = await getFirebaseAuth();
    const { user } = await sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider());
    return { user, error: null };
  } catch (error: unknown) {
    return { user: null, error: getAuthErrorMessage(error) };
  }
}

export async function signOut() {
  try {
    const { sdk, auth } = await getFirebaseAuth();
    await sdk.signOut(auth);
    return { success: true, error: null };
  } catch (error: unknown) {
    return { success: false, error: getAuthErrorMessage(error) };
  }
}
