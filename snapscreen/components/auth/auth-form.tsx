"use client"

import { useEffect, useState } from "react"
import { getFirebaseAuth, type AuthUser } from "@/lib/firebase"
import { useRouter } from "next/navigation"
import { createAccount, signInWithEmail, signInWithGoogle } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.72.5.09.68-.22.68-.49 0-.24-.01-.89-.01-1.75-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.29 9.29 0 0 1 12 6.98c.85 0 1.71.12 2.51.35 1.9-1.33 2.74-1.05 2.74-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.1 10.1 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z" />
    </svg>
  )
}

export function AuthForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loadingStates, setLoadingStates] = useState({
    emailAuth: false,
    googleAuth: false,
    githubAuth: false
  })
  const [error, setError] = useState<string | null>(null)
  const [isSignUp, setIsSignUp] = useState(true)

  useEffect(() => {
    void getFirebaseAuth().catch(() => {})
  }, [])

  const handleAuthSuccess = (user: AuthUser) => {
    // Redirect to dashboard after successful authentication
    if (user) {
      router.push("/dashboard")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoadingStates(prev => ({ ...prev, emailAuth: true }))
    setError(null)

    try {
      const { user, error } = isSignUp 
        ? await createAccount(email, password)
        : await signInWithEmail(email, password)
        
      if (error && !error.includes("auth/popup-closed-by-user")) {
        setError(error)
      } else if (user) {
        handleAuthSuccess(user)
      }
    } catch (err) {
      // Don't show error for closed popups
      const errorMessage = String(err)
      if (!errorMessage.includes("auth/popup-closed-by-user")) {
        setError("An unexpected error occurred")
      }
    } finally {
      setLoadingStates(prev => ({ ...prev, emailAuth: false }))
    }
  }

  const handleGoogleSignIn = async () => {
    setLoadingStates(prev => ({ ...prev, googleAuth: true }))
    setError(null)

    try {
      const { user, error } = await signInWithGoogle()
      if (error && !error.includes("auth/popup-closed-by-user")) {
        setError(error)
      } else if (user) {
        handleAuthSuccess(user)
      }
    } catch (err) {
      // Don't show error for closed popups
      const errorMessage = String(err)
      if (!errorMessage.includes("auth/popup-closed-by-user")) {
        setError("An unexpected error occurred")
      }
    } finally {
      setLoadingStates(prev => ({ ...prev, googleAuth: false }))
    }
  }

  const handleGithubSignIn = async () => {
    setLoadingStates(prev => ({ ...prev, githubAuth: true }))
    setError(null)

    try {
      // This will be implemented later for GitHub auth
      // For now, just simulate a delay and set loading state back to false
      await new Promise(resolve => setTimeout(resolve, 1000))
      // We've removed the error message for GitHub auth not implemented
    } catch (err) {
      // Don't show error for closed popups
      const errorMessage = String(err)
      if (!errorMessage.includes("auth/popup-closed-by-user")) {
        setError("An unexpected error occurred")
      }
    } finally {
      setLoadingStates(prev => ({ ...prev, githubAuth: false }))
    }
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold">{isSignUp ? "Create an account" : "Sign in"}</h1>
        <p className="text-gray-500 dark:text-gray-400">
          {isSignUp 
            ? "Enter your email below to create your account" 
            : "Enter your credentials to sign in to your account"}
        </p>
      </div>
      {error && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-500">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loadingStates.emailAuth}
        />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loadingStates.emailAuth}
        />
        <Button type="submit" className="w-full" disabled={loadingStates.emailAuth}>
          {loadingStates.emailAuth ? (
            <>
              <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              {isSignUp ? "Signing Up..." : "Signing In..."}
            </>
          ) : (
            isSignUp ? "Sign Up with Email" : "Sign In with Email"
          )}
        </Button>
      </form>
      <Button 
        variant="link" 
        onClick={() => setIsSignUp(!isSignUp)} 
        className="w-full"
      >
        {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
      </Button>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300 dark:border-gray-700"></div>
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Or continue with
          </span>
        </div>
      </div>
      <div className="grid gap-2">
        <Button
          variant="outline"
          type="button"
          disabled={loadingStates.googleAuth}
          onClick={handleGoogleSignIn}
          className="flex items-center justify-center"
        >
          {loadingStates.googleAuth ? (
            <>
              <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Google
            </>
          ) : (
            <>
              <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
                <path d="M1 1h22v22H1z" fill="none" />
              </svg>
              Google
            </>
          )}
        </Button>
        <Button
          variant="outline"
          type="button"
          disabled={loadingStates.githubAuth}
          onClick={handleGithubSignIn}
        >
          {loadingStates.githubAuth ? (
            <>
              <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              GitHub
            </>
          ) : (
            <>
              <GitHubIcon className="mr-2 h-4 w-4" />
              GitHub
            </>
          )}
        </Button>
      </div>
      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        By clicking continue, you agree to our{" "}
        <a href="#" className="underline underline-offset-4">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="#" className="underline underline-offset-4">
          Privacy Policy
        </a>
        .
      </p>
    </div>
  )
} 
