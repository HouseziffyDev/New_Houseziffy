"use client";

import { auth } from "@/lib/firebase";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import CurrentYear from "@/components/CurrentYear";
import PublicHeader from "@/components/PublicHeader";

export default function LoginPage() {
  const router = useRouter();

  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    try {
      if (isSignup) {
        if (password.length < 6) {
          throw new Error("Password must be at least 6 characters.");
        }

        const result = await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );

        await sendEmailVerification(result.user);
        await signOut(auth);

        setMessage(
          "Account created successfully! Please check your email and verify your account before logging in."
        );

        setIsSignup(false);
        setPassword("");
        setShowPassword(false);
      } else {
        const result = await signInWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );

        if (!result.user.emailVerified) {
          await signOut(auth);

          throw new Error(
            "Please verify your email before logging in. Check your inbox."
          );
        }

        router.push("/");
      }
    } catch (err: unknown) {
      const firebaseError = err as {
        code?: string;
        message?: string;
      };

      const errorMessages: Record<string, string> = {
        "auth/email-already-in-use": "This email is already registered.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/invalid-credential": "Incorrect email or password.",
        "auth/user-not-found": "No account found with this email.",
        "auth/wrong-password": "Incorrect password.",
        "auth/weak-password": "Please choose a stronger password.",
        "auth/too-many-requests":
          "Too many attempts. Please try again later.",
        "auth/network-request-failed":
          "Network error. Check your internet connection.",
        "auth/operation-not-allowed":
          "This authentication method is currently unavailable.",
      };

      setError(
        errorMessages[firebaseError.code || ""] ||
          firebaseError.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    setError("");
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Please enter your email address first.");
      return;
    }

    setResetLoading(true);

    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setMessage(
        "Password reset link sent successfully. Please check your email."
      );
    } catch (err: unknown) {
      const firebaseError = err as { code?: string };

      setError(
        firebaseError.code === "auth/invalid-email"
          ? "Please enter a valid email address."
          : firebaseError.code === "auth/too-many-requests"
          ? "Too many attempts. Please try again later."
          : "Unable to send reset email. Please check the email address."
      );
    } finally {
      setResetLoading(false);
    }
  }

  function switchMode() {
    setIsSignup((current) => !current);
    setError("");
    setMessage("");
    setPassword("");
    setShowPassword(false);
  }

  return (
    <>
    <PublicHeader />
    <main className="flex min-h-[calc(100svh-72px)] items-center justify-center bg-[#f5f6f8] px-4 py-8 sm:px-6">
      <div className="w-full max-w-[440px]">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_12px_45px_rgba(23,44,66,0.08)] sm:p-9">

          {/* Brand */}
          <div className="text-center">
            <Link
              href="/"
              aria-label="Houseziffy home"
              className="inline-block text-3xl font-extrabold tracking-tight text-[#172c42] sm:text-4xl"
            >
              Houseziffy<span className="text-[#d6a85f]">.</span>
            </Link>

            <div className="mx-auto mt-5 h-1 w-12 rounded-full bg-[#d6a85f]" />
          </div>

          {/* Heading */}
          <div className="mt-7 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-[#172c42] sm:text-[28px]">
              {isSignup ? "Create Your Account" : "Welcome Back"}
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {isSignup
                ? "Join Houseziffy and discover your perfect home."
                : "Login to your Houseziffy account to continue."}
            </p>
          </div>

          {/* Feedback */}
          {message && (
            <div
              role="status"
              aria-live="polite"
              className="mt-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-800"
            >
              {message}
            </div>
          )}

          {error && (
            <div
              role="alert"
              aria-live="assertive"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
            >
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-sm font-semibold text-[#26384a]"
              >
                Email Address
              </label>

              <input
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="Enter your email"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-base text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#d6a85f] focus:ring-4 focus:ring-[#d6a85f]/15"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-[#26384a]"
                >
                  Password
                </label>
              </div>

              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={
                    isSignup ? "new-password" : "current-password"
                  }
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 pr-16 text-base text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#d6a85f] focus:ring-4 focus:ring-[#d6a85f]/15"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#172c42] transition hover:text-[#b88b48]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            {!isSignup && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={resetLoading || loading}
                  className="text-sm font-semibold text-[#172c42] transition hover:text-[#b88b48] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {resetLoading ? "Sending link..." : "Forgot Password?"}
                </button>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || resetLoading}
              className="flex w-full items-center justify-center rounded-xl bg-[#172c42] px-5 py-3.5 text-base font-semibold text-white shadow-sm transition duration-200 hover:bg-[#243e58] hover:shadow-md active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : isSignup
                ? "Create Account"
                : "Login"}
            </button>
          </form>

          {/* Switch Login / Signup */}
          <div className="mt-7 border-t border-gray-100 pt-6 text-center">
            <p className="text-sm text-gray-500">
              {isSignup
                ? "Already have an account?"
                : "Don't have an account?"}{" "}
              <button
                type="button"
                onClick={switchMode}
                disabled={loading}
                className="font-bold text-[#172c42] transition hover:text-[#b88b48] disabled:opacity-50"
              >
                {isSignup ? "Login" : "Create Account"}
              </button>
            </p>
          </div>

          {/* Back to Home */}
          <Link
            href="/"
            className="mt-5 flex items-center justify-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#172c42]"
          >
            <span aria-hidden="true">←</span>
            Back to Home
          </Link>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs leading-5 text-gray-400">
          © <CurrentYear /> Houseziffy. All rights reserved.
        </p>
      </div>
    </main>
    </>
  );
}